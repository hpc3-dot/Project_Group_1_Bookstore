import { useState } from 'react';

function StarRating({ rating, setRating, readOnly = false }) {
    const [hoverRating, setHoverRating] = useState(0);
    const displayedRating = hoverRating || rating;

    return (
        <div className="starRating">
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    className={`star ${star <= displayedRating ? 'active' : ''}`}
                    onClick={() => !readOnly && setRating(star)}
                    onMouseEnter={() => !readOnly && setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                >
                    ★
                </span>
            ))}

            <span className="ratingNumber">
                {rating}/5
            </span>
        </div>
    );
}

export default StarRating;