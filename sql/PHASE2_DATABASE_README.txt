# CS 312 Online Bookstore — Phase 2 Database Documentation

**Adalynn Lafayette: PostgreSQL Database Development**

## Overview

Phase 2 extends the existing PostgreSQL bookstore database by adding customer reviews, average book ratings, and support for filtering and sorting books.

## Database Requirements

- PostgreSQL 17
- pgAdmin 4
- Existing Phase 1 bookstore database

## Database Setup Instructions

1. Create a PostgreSQL database.
2. Run the Phase 1 scripts in order:
   - `01_schema.sql`
   - `02_seed.sql`
   - `03_queries.sql`
   - `04_search.sql`
   - `05_verify.sql`
3. Run `06_reviews_schema.sql` to create the reviews table.
4. Run `09_reviews_seed.sql` to insert sample reviews.
5. Run `07_rating_aggregates.sql` to calculate average ratings and review counts.
6. Run `08_filter_sort.sql` to test filtering and sorting.
7. Run `10_verify.sql` to verify the Phase 2 database.

## Phase 2 SQL Files

**06_reviews_schema.sql**

Creates the reviews table with a primary key, book foreign key, reviewer name, rating, review text, and submission date.

**07_rating_aggregates.sql**

Calculates each book's average rating and total review count, including books that have not received reviews.

**08_filter_sort.sql**

Tests filtering books by genre, publication year, and average rating. Supports approved sorting options for newest publication, oldest publication, and highest average rating.

**09_reviews_seed.sql**

Inserts 16 sample reviews across 9 books, including a simulated new review submission to demonstrate that average ratings update automatically.

**10_verify.sql**

Contains eight verification tests covering record counts, valid ratings, foreign key relationships, average ratings, database constraints, invalid rating rejection, empty field rejection, and final data quality.

## Verified Results

- Total books: 20
- Total reviews: 16
- Books with reviews: 9
- Books without reviews: 11
- Invalid ratings: 0
- Orphaned reviews: 0
- Empty review fields: 0
- Database verification tests passed: 8

## Backend Integration Notes

The Express backend should use parameterized SQL queries when accepting filters or review submissions.

Approved sorting options:

- `newest`: Publication year descending
- `oldest`: Publication year ascending
- `highest_rating`: Average rating descending, with unrated books last

The backend should validate review ratings between 1 and 5 and require nonempty reviewer names and review text.

## Important Notes

The Phase 1 database must be created before running Phase 2 scripts because the reviews table references the existing books table.

The sample review INSERT statements are intended for initial database setup. Do not execute them repeatedly on the same database, as this will create duplicate sample reviews.