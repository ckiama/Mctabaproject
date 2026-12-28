import { Link } from "react-router-dom";
import MovieGrid from "../components/MovieGrid";

function FavouritesPage({ favourites, onToggleFavourite }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">
          Your <span className="text-emerald-400">Favourites</span>
        </h1>
        <span className="text-sm text-neutral-400">
          {favourites.length} saved
        </span>
      </div>

      {favourites.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-500/30 bg-neutral-900/40 py-20 text-center">
          <p className="text-lg font-semibold text-neutral-300">
            No favourites yet. Start searching and save movies you love!
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-neutral-950 hover:bg-emerald-400"
          >
            Browse Movies
          </Link>
        </div>
      ) : (
        <MovieGrid
          movies={favourites}
          favourites={favourites}
          onToggleFavourite={onToggleFavourite}
        />
      )}
    </div>
  );
}

export default FavouritesPage;
