import { useState } from "react";
import StarRating from "./StarRating";

function Details({ setPage, selectedBook }) {
    const coverArt = `https://covers.openlibrary.org/b/isbn/${selectedBook.isbn}-L.jpg`;
    const [displayForm, setDisplayForm] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] =   useState('');
    const [rating, setRating] = useState(0);
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    
    function displayReviewForm (){
        if(displayForm){
            setDisplayForm(false);
        } else {
            setDisplayForm(true);
        }
    }
    async function handleSubmit(e) {
        setError('');
        setMessage('');
        

        try {
            const response = await fetch('/createReview', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    book_id: selectedBook.book_id,
                    book_title: selectedBook.title,
                    book_author: selectedBook.author,
                    book_isbn: selectedBook.isbn,
                    book_year: selectedBook.year,
                    title,
                    body,
                    rating

                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Error Posting Review');
                return;
            }

            setMessage('Review created successfully!');

            setTitle('');
            setBody('');

        } catch (error) {
            console.error('Posting error:', error);
            setError('Unable to connect to the server');
        } 
    }

    return (
        <>
        <div className="bookDetails">
            {selectedBook && (
                <>
                <div className="bookContent">
                    <img src={coverArt} alt={selectedBook.title} />
                    <div className="bookDetailsInfo">
                        <h4>{selectedBook.title}</h4>
                        <p><strong>Author:</strong> {selectedBook.author}</p>
                        <p><strong>Description:</strong> {selectedBook.description}</p>
                        <p><strong>Published:</strong> {selectedBook.year}</p> 
                        <p><strong>Rating:</strong> {selectedBook.rating}</p>
                        
                    </div>
                    <div className="bookDetailsButtons">
                        <a href="#" className="navStyle" onClick={() => setPage('home')}>Back to Home</a>
                        <a href="#" className="navStyle" onClick={() => displayReviewForm()}>Add a Review</a>
                    </div>
                </div>
                </>)}  
        </div>
        {displayForm ? (
            <div className="ratingForm">
                <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required/>
                <textarea placeholder="What is your review?" value={body} onChange={(e) => setBody(e.target.value)} rows="4"/>
                <div className="ratingSubmit">
                    <p><strong>Your Rating:</strong></p>
                    <StarRating rating={rating}setRating={setRating} />
                    <a href="#" className="navStyle" onClick={() => handleSubmit()}>Submit</a>
                    {error && <p className="error">{error}</p>}
                    {message && <p className="success">{message}</p>}
                </div>
            </div>
         
        ) : (
            <div className="bookDetailsRating">
            <h2>Reviews:</h2>
        </div>
        )}  
        </>
    )
}

export default Details;