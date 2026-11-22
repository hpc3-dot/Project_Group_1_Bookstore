-- =====================================================
-- TEST 2: SCIENCE FICTION BOOKS, NEWEST FIRST
-- =====================================================

SELECT
    b.book_id,
    b.title,
    b.published_year,
    g.genre_name
FROM books b
INNER JOIN book_genres bg
    ON b.book_id = bg.book_id
INNER JOIN genres g
    ON bg.genre_id = g.genre_id
WHERE g.genre_name = 'Science Fiction'
ORDER BY b.published_year DESC, b.title ASC;

-- =====================================================
-- TEST 3: SCIENCE FICTION BOOKS FROM 1960 ONWARD
-- SORTED BY PUBLICATION YEAR (NEWEST FIRST)
-- =====================================================

SELECT
    b.book_id,
    b.title,
    b.published_year,
    g.genre_name
FROM books b
INNER JOIN book_genres bg
    ON b.book_id = bg.book_id
INNER JOIN genres g
    ON bg.genre_id = g.genre_id
WHERE g.genre_name = 'Science Fiction'
  AND b.published_year >= 1960
ORDER BY b.published_year DESC, b.title ASC;

-- =====================================================
-- TEST 4: SORT BOOKS BY OLDEST PUBLICATION YEAR FIRST
-- =====================================================

SELECT
    book_id,
    title,
    published_year
FROM books
ORDER BY published_year ASC, title ASC;

-- =====================================================
-- TEST 5: SORT BOOKS BY HIGHEST AVERAGE RATING
-- =====================================================

SELECT
    b.book_id,
    b.title,
    b.published_year,
    ROUND(AVG(r.rating), 2) AS average_rating,
    COUNT(r.review_id) AS review_count
FROM books b
LEFT JOIN reviews r
    ON b.book_id = r.book_id
GROUP BY
    b.book_id,
    b.title,
    b.published_year
ORDER BY
    average_rating DESC NULLS LAST,
    review_count DESC,
    b.title ASC;

	-- =====================================================
-- TEST 6: SAFE SORTING OPTIONS
-- Allowed: newest, oldest, and highest_rating
-- =====================================================

WITH sort_settings AS (
    SELECT 'oldest'::TEXT AS sort_option
),
book_ratings AS (
    SELECT
        b.book_id,
        b.title,
        b.published_year,
        ROUND(AVG(r.rating), 2) AS average_rating,
        COUNT(r.review_id) AS review_count
    FROM books b
    LEFT JOIN reviews r
        ON b.book_id = r.book_id
    GROUP BY b.book_id, b.title, b.published_year
)
SELECT
    br.book_id,
    br.title,
    br.published_year,
    br.average_rating,
    br.review_count
FROM book_ratings br
CROSS JOIN sort_settings s
ORDER BY
    CASE WHEN s.sort_option = 'newest'
        THEN br.published_year END DESC NULLS LAST,
    CASE WHEN s.sort_option = 'oldest'
        THEN br.published_year END ASC NULLS LAST,
    CASE WHEN s.sort_option = 'highest_rating'
        THEN br.average_rating END DESC NULLS LAST,
    CASE WHEN s.sort_option = 'highest_rating'
        THEN br.review_count END DESC,
    br.title ASC;

-- =====================================================
-- TEST 7: COMBINED GENRE, YEAR, AND RATING FILTERS
-- =====================================================

WITH book_ratings AS (
    SELECT
        b.book_id,
        b.title,
        b.published_year,
        ROUND(AVG(r.rating), 2) AS average_rating,
        COUNT(r.review_id) AS review_count
    FROM books b
    LEFT JOIN reviews r
        ON b.book_id = r.book_id
    GROUP BY b.book_id, b.title, b.published_year
)
SELECT
    br.book_id,
    br.title,
    br.published_year,
    br.average_rating,
    br.review_count
FROM book_ratings br
WHERE br.published_year >= 1960
  AND br.average_rating >= 4.00
  AND EXISTS (
      SELECT 1
      FROM book_genres bg
      JOIN genres g
          ON bg.genre_id = g.genre_id
      WHERE bg.book_id = br.book_id
        AND g.genre_name = 'Science Fiction'
  )
ORDER BY
    br.average_rating DESC,
    br.review_count DESC,
    br.title ASC;

-- =====================================================
-- TEST 8: COMBINED KEYWORD SEARCH, FILTERS, AND SORTING
-- =====================================================

WITH settings AS (
    SELECT
        'Harry Potter'::TEXT AS search_term,
        NULL::TEXT AS genre_filter,
        NULL::INTEGER AS min_year,
        NULL::NUMERIC AS min_rating,
        'highest_rating'::TEXT AS sort_option
),
book_ratings AS (
    SELECT
        b.book_id,
        b.title,
        a.author_name,
        b.published_year,
        ROUND(AVG(r.rating), 2) AS average_rating,
        COUNT(r.review_id) AS review_count
    FROM books b
    JOIN authors a ON b.author_id = a.author_id
    LEFT JOIN reviews r ON b.book_id = r.book_id
    GROUP BY
        b.book_id,
        b.title,
        a.author_name,
        b.published_year
)
SELECT
    br.*
FROM book_ratings br
CROSS JOIN settings s
WHERE
    (
        s.search_term IS NULL
        OR br.title ILIKE '%' || s.search_term || '%'
        OR br.author_name ILIKE '%' || s.search_term || '%'
    )
    AND (
        s.min_year IS NULL
        OR br.published_year >= s.min_year
    )
    AND (
        s.min_rating IS NULL
        OR br.average_rating >= s.min_rating
    )
    AND (
        s.genre_filter IS NULL
        OR EXISTS (
            SELECT 1
            FROM book_genres bg
            JOIN genres g ON bg.genre_id = g.genre_id
            WHERE bg.book_id = br.book_id
              AND g.genre_name = s.genre_filter
        )
    )
ORDER BY
    CASE WHEN s.sort_option = 'newest'
        THEN br.published_year END DESC NULLS LAST,
    CASE WHEN s.sort_option = 'oldest'
        THEN br.published_year END ASC NULLS LAST,
    CASE WHEN s.sort_option = 'highest_rating'
        THEN br.average_rating END DESC NULLS LAST,
    CASE WHEN s.sort_option = 'highest_rating'
        THEN br.review_count END DESC,
    br.title ASC;