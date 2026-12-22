import { useState } from "react";

// Supports both static display (rating prop) and interactive mode (interactive + initialRating)
function StarRating({ rating, initialRating = 0, maxStars = 5, interactive = false }) {
  const [selected, setSelected] = useState(rating ?? initialRating);
  const [hovered, setHovered] = useState(0);

  const activeRating = interactive ? (hovered || selected) : (rating ?? 0);

  return (
    <div
      className={`star-rating ${interactive ? "star-interactive" : ""}`}
      aria-label={`Rating: ${activeRating} out of ${maxStars}`}
      onMouseLeave={() => interactive && setHovered(0)}
    >
      {Array.from({ length: maxStars }, (_, idx) => {
        const starValue = idx + 1;
        const filled = starValue <= activeRating;
        return (
          <span
            key={starValue}
            className={`star ${filled ? "star-filled" : "star-empty"}`}
            onClick={() => interactive && setSelected(starValue)}
            onMouseEnter={() => interactive && setHovered(starValue)}
            role={interactive ? "button" : undefined}
          >
            {filled ? "★" : "☆"}
          </span>
        );
      })}
      {interactive && <span className="star-label">({selected}/{maxStars})</span>}
    </div>
  );
}

export default StarRating;
