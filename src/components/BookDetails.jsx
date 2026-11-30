import { useEffect, useState } from "react";
import StarRating from "./StarRating";

function Details({ setPage, selectedBook }) {
    const coverArt = `https://covers.openlibrary.org/b/isbn/${selectedBook.isbn}-L.jpg`;
    const [displayForm, setDisplayForm] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] =   useState('');
    const [rating, setRating] = useState(0);
    const [name, setName] = useState("");
    const [body, setBody] = useState("");
    const [reviews, setReviews] = useState([]);

    function displayReviewForm (){
        if(displayForm){
            setDisplayForm(false);
        } else {
            setDisplayForm(true);
        }
    }
    async function handleSubmit() {
    setError('');
    setMessage('');
        try {
            const response = await fetch(`/api/books/${selectedBook.book_id}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    reviewer_name: name,
                    review_text: body,
                    rating
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Error Posting Review');
                return;
            }

            setMessage('Review created successfully!');

            setName('');
            setBody('');
            setRating(0);
            await fetchReviews();
            setDisplayForm(false);
        } catch (error) {
            console.error(error);
            setError('Unable to connect to the server');
        }
}
    useEffect (()=> {
        
        if (selectedBook?.book_id) {
            fetchReviews();
        }
        

    },[selectedBook?.book_id]);
    
async function fetchReviews() {
            try {
                console.log('im trying to fetch');
                const response = await fetch(`/api/books/${selectedBook.book_id}/reviews`);
                const data = await response.json();
                setReviews(data.reviews);
                console.log(data.reviews);
            } catch(err){
                setError('Error Finding review');
            }    
        }
    return (
        <>
        <div className="bookDetails">
            {error && <p className="error">{error}</p>}
            {message && <p className="success">{message}</p>}
            {selectedBook && (
                <>
                <div className="bookContent">
                    <img src={coverArt} alt={selectedBook.title} />
                    <div className="bookDetailsInfo">
                        <h4>{selectedBook.title}</h4>
                        <p><strong>Author:</strong> {selectedBook.author}</p>
                        <p><strong>Description:</strong> {selectedBook.description}</p>
                        <p><strong>Published:</strong> {selectedBook.year}</p> 
                        <p><strong>Rating:</strong></p>{reviews.length > 0 ? (<StarRating rating={reviews.reduce((total, review) => total + Number(review.rating), 0) / reviews.length} />) : (<p>No ratings yet</p>)}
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
                <input type="text" placeholder="Your name?" value={name} onChange={(e) => setName(e.target.value)} required/>
                <textarea placeholder="What is your review?" value={body} onChange={(e) => setBody(e.target.value)} rows="4"/>
                <div className="ratingSubmit">
                    <p><strong>Your Rating:</strong></p>
                    <StarRating rating={rating}setRating={setRating} />
                    <a href="#" className="navStyle" onClick={(e) => {e.preventDefault();handleSubmit()}}>Submit</a>
                    
                </div>
            </div>
         
        ) : (
            <>
            <h2>Reader Reviews</h2>
            <div className="reviewsSection">
                
                {reviews.length > 0 ? (
                    reviews.map(review => (
                        <div className="reviewCard" key={review.review_id}>
                            <div className="reviewHeader">
                                <h3>{review.reviewer_name}</h3>
                                <span>
                                    {new Date(review.review_date).toLocaleDateString()}
                                </span>
                            </div>

                            <StarRating rating={review.rating} />

                            <p>{review.review_text}</p>
                        </div>
                        
                    ))
                ) : (
                    <p className="noReviews">No reviews yet. Be the first to review!</p>
                )}
        </div>
        </>
        )}  
        </>
    )
}

export default Details;