function FavouriteButton({ isFavourite, onToggle, className = "" }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
      className={`inline-flex items-center justify-center rounded-full border border-emerald-500/30 bg-neutral-950/80 p-2 text-lg transition hover:scale-110 hover:border-emerald-400 ${className}`}
    >
      {isFavourite ? "💚" : "🤍"}
    </button>
  );
}

export default FavouriteButton;
