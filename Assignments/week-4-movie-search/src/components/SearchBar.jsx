function SearchBar({
  query,
  onQueryChange,
  onSearch,
  typeFilter,
  onTypeChange,
  yearFilter,
  onYearChange,
  recentSearches,
  onSelectRecent,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search movies, series, or episodes (e.g., Batman, Stranger Things)..."
          className="flex-1 rounded-xl border border-emerald-500/30 bg-neutral-900 px-4 py-3 text-neutral-100 placeholder-neutral-500 focus:border-emerald-400 focus:outline-none"
        />
        <select
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
          className="rounded-xl border border-emerald-500/30 bg-neutral-900 px-3 py-3 text-sm text-neutral-200 focus:border-emerald-400 focus:outline-none"
        >
          <option value="">All Types</option>
          <option value="episode">Episode</option>
          <option value="series">Series</option>
          <option value="movie">Movie</option>
        </select>
        <input
          type="number"
          value={yearFilter}
          onChange={(e) => onYearChange(e.target.value)}
          placeholder="Year"
          min="1900"
          max="2027"
          className="w-full rounded-xl border border-emerald-500/30 bg-neutral-900 px-3 py-3 text-sm text-neutral-200 placeholder-neutral-500 focus:border-emerald-400 focus:outline-none sm:w-28"
        />
        <button
          type="submit"
          className="rounded-xl bg-emerald-500 px-6 py-3 font-bold text-neutral-950 transition hover:bg-emerald-400"
        >
          Search
        </button>
      </form>

      {recentSearches.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Recent:
          </span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onSelectRecent(term)}
              className="rounded-full border border-emerald-500/30 bg-neutral-900 px-3 py-1 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
