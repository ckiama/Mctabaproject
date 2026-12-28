import { Link } from "react-router-dom";
import FavouriteButton from "./FavouriteButton";

const FALLBACK_POSTER =
  "https://via.placeholder.com/300x445/0a0a0a/10b981?text=No+Poster";

function MovieCard({ movie, isFavourite, onToggleFavourite }) {
  const poster = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;

  return (
    <Link
      to={`/movie/${movie.imdbID}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald-500/20 bg-neutral-900 transition hover:-translate-y-1 hover:border-emerald-400/60"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-950">
        <img
          src={poster}
          alt={movie.Title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <FavouriteButton
          isFavourite={isFavourite}
          onToggle={() => onToggleFavourite(movie)}
          className="absolute top-3 right-3"
        />
        <span className="absolute bottom-3 left-3 rounded-md bg-neutral-950/85 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
          {movie.Type}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <h3 className="line-clamp-2 text-base font-bold text-neutral-100 group-hover:text-emerald-400">
          {movie.Title}
        </h3>
        <p className="mt-2 text-sm text-neutral-400">{movie.Year}</p>
      </div>
    </Link>
  );
}

export default MovieCard;
