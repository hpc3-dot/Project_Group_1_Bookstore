-- =====================================================
-- PURPOSE: Create the book reviews table
-- =====================================================

CREATE TABLE IF NOT EXISTS reviews (
    review_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    book_id INTEGER NOT NULL,

    reviewer_name VARCHAR(100) NOT NULL,

    rating INTEGER NOT NULL,

    review_text TEXT NOT NULL,

    review_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_reviews_book
        FOREIGN KEY (book_id)
        REFERENCES books(book_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_review_rating
        CHECK (rating BETWEEN 1 AND 5),

    CONSTRAINT chk_reviewer_name
        CHECK (LENGTH(TRIM(reviewer_name)) > 0),

    CONSTRAINT chk_review_text
        CHECK (LENGTH(TRIM(review_text)) > 0)
);