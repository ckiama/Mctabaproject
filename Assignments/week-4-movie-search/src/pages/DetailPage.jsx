import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import MovieDetail from "../components/MovieDetail";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const API_KEY = "YOUR_OMDB_API_KEY";

function DetailPage({ favourites, onToggleFavourite, results }) {
  const { imdbID } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`
        );
        if (!res.ok) throw new Error("Failed to fetch movie details.");
        const data = await res.json();
        if (data.Response === "False") {
          throw new Error(data.Error || "Movie not found.");
        }
        if (!ignore) setMovie(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      ignore = true;
    };
  }, [imdbID]);

  const currentIdx = results.findIndex((r) => r.imdbID === imdbID);
  const nextEpisode =
    currentIdx >= 0 && currentIdx + 1 < results.length
      ? results[currentIdx + 1]
      : null;

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-neutral-900 px-4 py-2 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/10"
      >
        ← Back to Results
      </Link>

      {loading && <LoadingSpinner label="Loading details..." />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && movie && (
        <MovieDetail
          movie={movie}
          isFavourite={favourites.some((f) => f.imdbID === movie.imdbID)}
          onToggleFavourite={onToggleFavourite}
          nextEpisode={nextEpisode}
        />
      )}
    </div>
  );
}

export default DetailPage;
