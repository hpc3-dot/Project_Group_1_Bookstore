-- =====================================================
-- PURPOSE: Calculate average ratings and review counts
-- =====================================================

SELECT
    b.book_id,
    b.title,
    ROUND(AVG(r.rating), 2) AS average_rating,
    COUNT(r.review_id) AS review_count
FROM books b
LEFT JOIN reviews r
    ON b.book_id = r.book_id
GROUP BY
    b.book_id,
    b.title
ORDER BY b.book_id;