import { useState, useEffect } from "react";
import SearchBar from "../components/SearchBar";
import MovieGrid from "../components/MovieGrid";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

// Replace with your free OMDB API key from https://www.omdbapi.com/apikey.aspx
const API_KEY = "YOUR_OMDB_API_KEY";
const RECENT_KEY = "moviefinder_recent_v1";

// Sort so latest episodes appear first, then other shows/movies by newest year
function sortLatestEpisodesFirst(list) {
  return [...list].sort((a, b) => {
    const aIsEp = a.Type === "episode" ? 1 : 0;
    const bIsEp = b.Type === "episode" ? 1 : 0;
    if (aIsEp !== bIsEp) return bIsEp - aIsEp;

    const aYear = parseInt(a.Year, 10) || 0;
    const bYear = parseInt(b.Year, 10) || 0;
    return bYear - aYear;
  });
}

function SearchPage({
  favourites,
  onToggleFavourite,
  results,
  setResults,
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(results.length > 0);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 5)
    );
  };

  const fetchMovies = async (searchTerm, pageNum = 1, append = false) => {
    const clean = searchTerm.trim();
    if (!clean) return;

    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        apikey: API_KEY,
        s: clean,
        page: String(pageNum),
      });
      if (typeFilter) params.append("type", typeFilter);
      if (yearFilter) params.append("y", yearFilter);

      const res = await fetch(`https://www.omdbapi.com/?${params.toString()}`);
      if (!res.ok) throw new Error("Network error while contacting OMDB.");

      const data = await res.json();
      if (data.Response === "False") {
        if (!append) setResults([]);
        setTotalResults(0);
        setError(data.Error || "No results found.");
      } else {
        const combined = append ? [...results, ...data.Search] : data.Search;
        setResults(sortLatestEpisodesFirst(combined));
        setTotalResults(Number(data.totalResults) || 0);
        setPage(pageNum);
        saveRecent(clean);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    fetchMovies(term, 1, false);
  };

  const handleSelectRecent = (term) => {
    setQuery(term);
    fetchMovies(term, 1, false);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-emerald-500/20 bg-neutral-900/70 p-6">
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          yearFilter={yearFilter}
          onYearChange={setYearFilter}
          recentSearches={recentSearches}
          onSelectRecent={handleSelectRecent}
        />
      </section>

      {error && <ErrorMessage message={error} />}

      {!hasSearched && !loading && (
        <div className="rounded-2xl border border-dashed border-emerald-500/30 bg-neutral-900/40 py-20 text-center">
          <p className="text-xl font-bold text-emerald-400">
            Search for any movie, series, or episode
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            Latest episodes appear first, followed by other shows.
          </p>
        </div>
      )}

      {results.length > 0 && (
        <MovieGrid
          movies={results}
          favourites={favourites}
          onToggleFavourite={onToggleFavourite}
        />
      )}

      {loading && <LoadingSpinner label="Searching OMDB..." />}

      {results.length > 0 && results.length < totalResults && !loading && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => fetchMovies(query || recentSearches[0], page + 1, true)}
            className="rounded-xl border border-emerald-500/40 bg-neutral-900 px-6 py-3 text-sm font-bold text-emerald-400 transition hover:bg-emerald-500 hover:text-neutral-950"
          >
            Load More ({results.length} of {totalResults})
          </button>
        </div>
      )}
    </div>
  );
}

export default SearchPage;
