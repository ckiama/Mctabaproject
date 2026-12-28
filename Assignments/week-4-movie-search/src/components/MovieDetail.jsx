import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FavouriteButton from "./FavouriteButton";

const FALLBACK_POSTER =
  "https://via.placeholder.com/400x600/0a0a0a/10b981?text=No+Poster";

function MovieDetail({ movie, isFavourite, onToggleFavourite, nextEpisode }) {
  const navigate = useNavigate();
  const [autoPlay, setAutoPlay] = useState(true);
  const [countdown, setCountdown] = useState(5);

  const poster = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : FALLBACK_POSTER;
  const genres = movie.Genre ? movie.Genre.split(",").map((g) => g.trim()) : [];
  const rtRating = movie.Ratings?.find((r) => r.Source === "Rotten Tomatoes")?.Value;

  // Auto-play countdown to next episode/item in queue
  useEffect(() => {
    setCountdown(5);
    if (!autoPlay || !nextEpisode) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate(`/movie/${nextEpisode.imdbID}`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoPlay, nextEpisode, navigate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-emerald-500/20 bg-neutral-900 p-6 md:grid-cols-[300px_1fr]">
        <img
          src={poster}
          alt={movie.Title}
          className="w-full rounded-xl object-cover shadow-lg"
        />

        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                {movie.Title}
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                {movie.Year} • {movie.Rated} • {movie.Runtime}
              </p>
            </div>
            <FavouriteButton
              isFavourite={isFavourite}
              onToggle={() => onToggleFavourite(movie)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300"
              >
                {genre}
              </span>
            ))}
          </div>

          <p className="leading-relaxed text-neutral-300">{movie.Plot}</p>

          <div className="grid grid-cols-1 gap-3 border-t border-neutral-800 pt-4 text-sm sm:grid-cols-2">
            <div>
              <span className="font-semibold text-emerald-400">Director:</span>{" "}
              <span className="text-neutral-200">{movie.Director}</span>
            </div>
            <div>
              <span className="font-semibold text-emerald-400">Actors:</span>{" "}
              <span className="text-neutral-200">{movie.Actors}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            {movie.imdbRating && movie.imdbRating !== "N/A" && (
              <div className="rounded-xl border border-emerald-500/30 bg-neutral-950 px-4 py-2">
                <div className="text-xs text-neutral-400">IMDb Rating</div>
                <div className="text-lg font-extrabold text-emerald-400">
                  ⭐ {movie.imdbRating}/10
                </div>
              </div>
            )}
            {rtRating && (
              <div className="rounded-xl border border-emerald-500/30 bg-neutral-950 px-4 py-2">
                <div className="text-xs text-neutral-400">Rotten Tomatoes</div>
                <div className="text-lg font-extrabold text-emerald-400">
                  🍅 {rtRating}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto-Play Next Episode Bar */}
      {nextEpisode && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-neutral-900 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {autoPlay
                ? `Auto-playing next in ${countdown}s...`
                : "Up Next"}
            </p>
            <p className="font-semibold text-white">
              {nextEpisode.Title} ({nextEpisode.Year})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay((prev) => !prev)}
              className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10"
            >
              {autoPlay ? "Pause Auto-Play" : "Enable Auto-Play"}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/movie/${nextEpisode.imdbID}`)}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-neutral-950 hover:bg-emerald-400"
            >
              Play Next ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieDetail;
