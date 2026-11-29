import { Router } from 'express';
import { pool } from '../db.js';
import { shapeBook } from '../utils/shape.js';
import { asyncHandler } from '../middleware/errors.js';

const router = Router();

const ALLOWED_SORTS = [
  'default',
  'title',
  'author',
  'year',
  'newest',
  'oldest',
  'highest_rating',
];

const SORTS = {
  default: 'b.book_id ASC',
  title: 'b.title ASC',
  author: 'a.author_name ASC',
  year: 'b.published_year DESC, b.title ASC',
  newest: 'b.published_year DESC, b.title ASC',
  oldest: 'b.published_year ASC, b.title ASC',
  highest_rating: 'br.rating DESC NULLS LAST, br.rating_count DESC, b.title ASC',
};

function validateQueryParams(query) {
  const { q, genre, year, rating, sort, limit, offset } = query;
  const errors = [];

  let sortValue = 'default';
  if (sort !== undefined && sort !== '') {
    if (!ALLOWED_SORTS.includes(sort)) {
      errors.push(`Invalid sort. Allowed: ${ALLOWED_SORTS.join(', ')}.`);
    } else {
      sortValue = sort;
    }
  }

  let limitValue = 100;
  if (limit !== undefined && limit !== '') {
    const n = Number(limit);
    if (!Number.isInteger(n) || n < 1 || n > 200) {
      errors.push('Invalid limit. Must be an integer between 1 and 200.');
    } else {
      limitValue = n;
    }
  }

  let offsetValue = 0;
  if (offset !== undefined && offset !== '') {
    const n = Number(offset);
    if (!Number.isInteger(n) || n < 0) {
      errors.push('Invalid offset. Must be a non-negative integer.');
    } else {
      offsetValue = n;
    }
  }

  let yearValue = null;
  if (year !== undefined && year !== '') {
    const n = Number(year);
    if (!Number.isInteger(n) || n < 1000 || n > 2100) {
      errors.push('Invalid year. Must be an integer between 1000 and 2100.');
    } else {
      yearValue = n;
    }
  }

  let ratingValue = null;
  if (rating !== undefined && rating !== '') {
    const n = Number(rating);
    if (!Number.isFinite(n) || n < 0 || n > 5) {
      errors.push('Invalid rating. Must be a number between 0 and 5.');
    } else {
      ratingValue = n;
    }
  }

  let genreValue = null;
  if (genre !== undefined && genre !== '') {
    const g = String(genre).trim();
    if (g.length === 0) {
      errors.push('Genre cannot be empty.');
    } else if (g.length > 100) {
      errors.push('Genre must be 100 characters or fewer.');
    } else {
      genreValue = g;
    }
  }

  let qValue = null;
  if (q !== undefined && q !== '') {
    const s = String(q).trim();
    if (s.length > 100) {
      errors.push('Search query must be 100 characters or fewer.');
    } else {
      qValue = s;
    }
  }

  if (errors.length > 0) {
    const err = new Error(errors.join(' '));
    err.status = 400;
    throw err;
  }

  return {
    q: qValue,
    genre: genreValue,
    year: yearValue,
    rating: ratingValue,
    sort: sortValue,
    limit: limitValue,
    offset: offsetValue,
  };
}

function buildBookQuery({ q, genre, year, rating, sort, id, limit = 100, offset = 0 }) {  const params = [];
  const conditions = [];

  if (id != null) {
    params.push(id);
    conditions.push(`b.book_id = $${params.length}`);
  }

  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(b.title ILIKE $${params.length} OR a.author_name ILIKE $${params.length})`,
    );
  }

  if (year != null) {
    params.push(year);
    conditions.push(`b.published_year >= $${params.length}`);
  }

  if (rating != null) {
    params.push(rating);
    conditions.push(`br.rating >= $${params.length}`);
  }

  let having = '';
  if (genre) {
    params.push(genre);
    having = `HAVING bool_or(g.genre_name = $${params.length})`;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = SORTS[sort] || SORTS.default;

  params.push(limit);
  const limitIdx = params.length;

  params.push(offset);
  const offsetIdx = params.length;

  const sql = `
    WITH book_ratings AS (
      SELECT
        book_id,
        AVG(rating)::float AS rating,
        COUNT(*)::int AS rating_count
      FROM reviews
      GROUP BY book_id
    )
    SELECT
      b.book_id,
      b.title,
      a.author_name AS author,
      b.published_year,
      b.description,
      b.isbn,
      COALESCE(br.rating, 0) AS rating,
      COALESCE(br.rating_count, 0) AS rating_count,
      COALESCE(
        ARRAY_AGG(g.genre_name ORDER BY g.genre_name)
          FILTER (WHERE g.genre_name IS NOT NULL),
        '{}'
      ) AS genres
    FROM books b
    JOIN authors a ON a.author_id = b.author_id
    LEFT JOIN book_genres bg ON bg.book_id = b.book_id
    LEFT JOIN genres g ON g.genre_id = bg.genre_id
    LEFT JOIN book_ratings br ON br.book_id = b.book_id
    ${where}
    GROUP BY
      b.book_id,
      b.title,
      a.author_name,
      b.published_year,
      b.description,
      b.isbn,
      br.rating,
      br.rating_count
    ${having}
    ORDER BY ${orderBy}
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  return { sql, params };
}

// GET /books
router.get('/', asyncHandler(async (req, res) => {
  const query = validateQueryParams(req.query);
  const { sql, params } = buildBookQuery(query);
  const { rows } = await pool.query(sql, params);
  res.json({ books: rows.map(shapeBook) });
}));

// GET /books/:id/reviews
router.get('/:id/reviews', asyncHandler(async (req, res) => {
  const bookId = Number(req.params.id);
  if (!Number.isInteger(bookId) || bookId < 1) {
    const err = new Error('Invalid book id');
    err.status = 400;
    throw err;
  }

  const { rows } = await pool.query(
    `SELECT
       review_id,
       reviewer_name,
       rating,
       review_text,
       review_date
     FROM reviews
     WHERE book_id = $1
     ORDER BY review_date DESC`,
    [bookId],
  );

  res.json({ reviews: rows });
}));

// POST /books/:id/reviews
// Also exported as createReviewHandler so /createReview can reuse it.
export const createReviewHandler = asyncHandler(async (req, res) => {
  const bookId = Number(req.params.id || req.body.book_id);
  const rating = Number(req.body.rating);
  const reviewerName = (req.body.reviewer_name || 'Anonymous').trim();
  const reviewText = (req.body.review_text || req.body.body || '').trim();

  const errors = [];

  if (!Number.isInteger(bookId) || bookId < 1) {
    errors.push('Invalid book_id.');
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('Rating must be an integer between 1 and 5.');
  }

  if (!reviewerName) {
    errors.push('Reviewer name is required.');
  } else if (reviewerName.length > 100) {
    errors.push('Reviewer name must be 100 characters or fewer.');
  }

  if (!reviewText) {
    errors.push('Review text is required.');
  } else if (reviewText.length > 2000) {
    errors.push('Review text must be 2000 characters or fewer.');
  }

  if (errors.length > 0) {
    const err = new Error(errors.join(' '));
    err.status = 400;
    throw err;
  }

  const bookCheck = await pool.query(
    'SELECT 1 FROM books WHERE book_id = $1',
    [bookId],
  );

  if (bookCheck.rowCount === 0) {
    const err = new Error('Book not found');
    err.status = 404;
    throw err;
  }

  const { rows } = await pool.query(
    `INSERT INTO reviews (book_id, reviewer_name, rating, review_text)
     VALUES ($1, $2, $3, $4)
     RETURNING
       review_id,
       book_id,
       reviewer_name,
       rating,
       review_text,
       review_date`,
    [bookId, reviewerName, rating, reviewText],
  );

  res.status(201).json({ review: rows[0] });
});

router.post('/:id/reviews', createReviewHandler);

// GET /books/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    const err = new Error('Invalid book id');
    err.status = 400;
    throw err;
  }

  const { sql, params } = buildBookQuery({ id });
  const { rows } = await pool.query(sql, params);

  if (rows.length === 0) {
    const err = new Error('Book not found');
    err.status = 404;
    throw err;
  }

  res.json({ book: shapeBook(rows[0]) });
}));

export default router;