
import Book from './Book';
import { useState, useEffect } from 'react';

function BookCase({ books =[], setPage, searchValues, sortOrder }) {
    const [errorMessage, setErrorMessage] = useState('');

    const filteredBooks = books.filter((book) => {
        const matchesSearch = book.title.toLowerCase().includes(searchValues.searchText.toLowerCase()) ||book.author.toLowerCase().includes(searchValues.searchText.toLowerCase());
        const matchesGenre = searchValues.genre === '' || book.genres.includes(searchValues.genre);
        const matchesYear = searchValues.year === '' || Number(book.year) === Number(searchValues.year);
        // const matchesRating =searchValues.rating === '' || Number(book.rating) >= Number(searchValues.rating);
        return matchesSearch && matchesGenre && matchesYear/*  && matchesRating */;});
        const sortedBooks = [...filteredBooks].sort((a, b) => {
            if (sortOrder === 'newest') {return Number(b.year) - Number(a.year);}
            if (sortOrder === 'oldest') {return Number(a.year) - Number(b.year);} return 0;});
    return (
        <div className="bookCase">
            <h4>Featured books</h4>
            <div className="bookCaseGrid">
            {errorMessage && <p className="error">{errorMessage}</p>}
            {sortedBooks.length === 0 && !errorMessage && <p>No books available.</p>}
            {sortedBooks.map((book) => (
                <Book
                    key={book.book_id}
                    title={book.title}
                    author={book.author}
                    isbn={book.isbn}
                    description={book.description}
                    year={book.year}
                    setPage={setPage}
                    book_id={book.book_id}
                />
            ))}
            </div>
        </div>
    )
}

export default BookCase;