import MovieCard from "./MovieCard";

function MovieGrid({ movies, favourites, onToggleFavourite }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {movies.map((movie) => (
        <MovieCard
          key={movie.imdbID}
          movie={movie}
          isFavourite={favourites.some((f) => f.imdbID === movie.imdbID)}
          onToggleFavourite={onToggleFavourite}
        />
      ))}
    </div>
  );
}

export default MovieGrid;
