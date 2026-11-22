-- =====================================================
-- TEST 1: INSERT FIVE SAMPLE REVIEWS
-- =====================================================

INSERT INTO reviews (
    book_id,
    reviewer_name,
    rating,
    review_text
)
SELECT
    b.book_id,
    r.reviewer_name,
    r.rating,
    r.review_text
FROM (
    VALUES
        ('Dune', 'Alex Johnson', 5,
         'Excellent science fiction with detailed worldbuilding.'),

        ('Dune', 'Sarah Miller', 4,
         'Great characters and an interesting story.'),

        ('Neuromancer', 'James Wilson', 5,
         'A fascinating cyberpunk novel with creative ideas.'),

        ('American Gods', 'Emily Davis', 4,
         'An imaginative story with memorable characters.'),

        ('Frankenstein', 'Michael Brown', 3,
         'A classic novel with interesting themes.')
) AS r(title, reviewer_name, rating, review_text)
JOIN books b
    ON b.title = r.title;

	-- =====================================================
-- TEST 2: SIMULATE A NEW REVIEW SUBMISSION
-- =====================================================

INSERT INTO reviews (
    book_id,
    reviewer_name,
    rating,
    review_text
)
SELECT
    b.book_id,
    'Taylor Morgan',
    3,
    'Interesting story, but some sections felt slow.'
FROM books b
WHERE b.title = 'Dune';

-- =====================================================
-- TEST 3: VERIFY RATING AFTER NEW SUBMISSION
-- =====================================================

SELECT
    b.title,
    ROUND(AVG(r.rating), 2) AS average_rating,
    COUNT(r.review_id) AS review_count
FROM books b
JOIN reviews r
    ON b.book_id = r.book_id
WHERE b.title = 'Dune'
GROUP BY b.book_id, b.title;

-- =====================================================
-- TEST 4: INSERT ADDITIONAL SAMPLE REVIEWS
-- =====================================================

INSERT INTO reviews (
    book_id,
    reviewer_name,
    rating,
    review_text
)
SELECT
    b.book_id,
    r.reviewer_name,
    r.rating,
    r.review_text
FROM (
    VALUES
        ('Annihilation', 'Olivia Parker', 5,
         'A mysterious and atmospheric science fiction story.'),

        ('Annihilation', 'Daniel Lee', 4,
         'Creative storytelling with an unsettling atmosphere.'),

        ('The Book Thief', 'Sophia Martinez', 5,
         'An emotional and beautifully written novel.'),

        ('The Book Thief', 'Noah Thompson', 5,
         'A powerful story with unforgettable characters.'),

        ('Beloved', 'Emma Wilson', 4,
         'A moving and thought-provoking novel.'),

        ('Beloved', 'Liam Harris', 5,
         'Beautiful writing and powerful themes.'),

        ('The Left Hand of Darkness', 'Ava Robinson', 4,
         'An imaginative exploration of society and identity.'),

        ('The Left Hand of Darkness', 'Ethan Clark', 5,
         'Excellent worldbuilding and interesting characters.'),

        ('Middlemarch', 'Mia Anderson', 3,
         'Detailed characters and an interesting historical setting.'),

        ('Middlemarch', 'Lucas White', 4,
         'A thoughtful novel with complex relationships.')
) AS r(title, reviewer_name, rating, review_text)
JOIN books b
    ON b.title = r.title;