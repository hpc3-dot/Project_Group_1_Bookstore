-- =====================================================
-- TEST 1: VERIFY DATABASE RECORD COUNTS
-- Expecting: 20 books, 16 reviews, and 9 reviewed books
-- =====================================================

SELECT
    (SELECT COUNT(*) FROM books) AS total_books,
    (SELECT COUNT(*) FROM reviews) AS total_reviews,
    (SELECT COUNT(DISTINCT book_id) FROM reviews)
        AS books_with_reviews;

-- =====================================================
-- TEST 2: VERIFY REVIEW RATING CONSTRAINTS
-- Expecting: 16 valid ratings, and 0 invalid ratings
-- =====================================================

SELECT
    COUNT(*) AS total_reviews,
    COUNT(*) FILTER (
        WHERE rating BETWEEN 1 AND 5
    ) AS valid_ratings,
    COUNT(*) FILTER (
        WHERE rating NOT BETWEEN 1 AND 5
           OR rating IS NULL
    ) AS invalid_ratings
FROM reviews;

-- =====================================================
-- TEST 3: VERIFY REVIEW FOREIGN KEY RELATIONSHIPS
-- Expecting: 16 valid reviews, and 0 orphaned reviews
-- =====================================================

SELECT
    COUNT(*) AS total_reviews,
    COUNT(b.book_id) AS valid_book_references,
    COUNT(*) FILTER (
        WHERE b.book_id IS NULL
    ) AS orphaned_reviews
FROM reviews r
LEFT JOIN books b
    ON r.book_id = b.book_id;

-- =====================================================
-- TEST 4: VERIFY AVERAGE RATINGS AND REVIEW COUNTS
-- Expecting: 20 books, 9 rated books, and 16 reviews
-- =====================================================

WITH book_ratings AS (
    SELECT
        b.book_id,
        b.title,
        ROUND(AVG(r.rating), 2) AS average_rating,
        COUNT(r.review_id) AS review_count
    FROM books b
    LEFT JOIN reviews r
        ON b.book_id = r.book_id
    GROUP BY b.book_id, b.title
)
SELECT
    COUNT(*) AS total_books,
    COUNT(average_rating) AS rated_books,
    SUM(review_count) AS total_reviews,
    COUNT(*) FILTER (
        WHERE average_rating IS NULL
    ) AS unrated_books
FROM book_ratings;

-- =====================================================
-- TEST 5: VERIFY REVIEW TABLE CONSTRAINTS
-- Expecting: Primary key, foreign key, and CHECK constraints
-- =====================================================

SELECT
    conname AS constraint_name,
    CASE contype
        WHEN 'p' THEN 'PRIMARY KEY'
        WHEN 'f' THEN 'FOREIGN KEY'
        WHEN 'c' THEN 'CHECK'
        WHEN 'u' THEN 'UNIQUE'
    END AS constraint_type,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'reviews'::regclass
ORDER BY conname;

-- =====================================================
-- TEST 6: VERIFY INVALID RATINGS ARE REJECTED
-- Expecting: invalid_rating_rejected = true
-- =====================================================

DO $$
DECLARE
    test_book_id INTEGER;
    invalid_rating_rejected BOOLEAN := FALSE;
BEGIN
    SELECT book_id INTO test_book_id
    FROM books
    WHERE title = 'Dune';

    BEGIN
        INSERT INTO reviews (
            book_id,
            reviewer_name,
            rating,
            review_text
        )
        VALUES (
            test_book_id,
            'Constraint Test',
            6,
            'This rating should be rejected.'
        );

    EXCEPTION WHEN check_violation THEN
        invalid_rating_rejected := TRUE;
    END;

    IF invalid_rating_rejected THEN
        RAISE NOTICE 'PASS: Invalid rating was rejected.';
    ELSE
        RAISE EXCEPTION 'FAIL: Invalid rating was accepted.';
    END IF;
END $$;

-- =====================================================
-- TEST 7: VERIFY EMPTY REVIEW FIELDS ARE REJECTED
-- Expecting: Both tests pass
-- =====================================================

DO $$
DECLARE
    test_book_id INTEGER;
    name_rejected BOOLEAN := FALSE;
    text_rejected BOOLEAN := FALSE;
BEGIN
    SELECT book_id INTO test_book_id
    FROM books
    WHERE title = 'Dune';

    -- Test empty reviewer name
    BEGIN
        INSERT INTO reviews (
            book_id, reviewer_name, rating, review_text
        )
        VALUES (
            test_book_id, '   ', 5, 'Test review'
        );

    EXCEPTION WHEN check_violation THEN
        name_rejected := TRUE;
    END;

    -- Test empty review text
    BEGIN
        INSERT INTO reviews (
            book_id, reviewer_name, rating, review_text
        )
        VALUES (
            test_book_id, 'Test Reviewer', 5, '   '
        );

    EXCEPTION WHEN check_violation THEN
        text_rejected := TRUE;
    END;

    IF name_rejected AND text_rejected THEN
        RAISE NOTICE 'PASS: Empty reviewer name was rejected.';
        RAISE NOTICE 'PASS: Empty review text was rejected.';
    ELSE
        RAISE EXCEPTION
            'FAIL: One or more empty fields were accepted.';
    END IF;
END $$;

-- =====================================================
-- TEST 8: FINAL REVIEW DATA VERIFICATION
-- Expecting: 20 books, 16 reviews, and 9 reviewed books
-- =====================================================

SELECT
    (SELECT COUNT(*) FROM books) AS total_books,
    (SELECT COUNT(*) FROM reviews) AS total_reviews,
    (SELECT COUNT(DISTINCT book_id) FROM reviews)
        AS books_with_reviews,
    (
        SELECT COUNT(*)
        FROM reviews
        WHERE rating NOT BETWEEN 1 AND 5
    ) AS invalid_ratings,
    (
        SELECT COUNT(*)
        FROM reviews
        WHERE TRIM(reviewer_name) = ''
           OR TRIM(review_text) = ''
    ) AS empty_review_fields;