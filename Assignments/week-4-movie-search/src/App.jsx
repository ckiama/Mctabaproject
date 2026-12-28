import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import SearchPage from "./pages/SearchPage";
import DetailPage from "./pages/DetailPage";
import FavouritesPage from "./pages/FavouritesPage";
import NotFoundPage from "./pages/NotFoundPage";

const FAV_KEY = "moviefinder_favourites_v1";

function App() {
  const [results, setResults] = useState([]);
  const [favourites, setFavourites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favourites));
  }, [favourites]);

  const toggleFavourite = (movie) => {
    setFavourites((prev) => {
      const exists = prev.some((f) => f.imdbID === movie.imdbID);
      if (exists) return prev.filter((f) => f.imdbID !== movie.imdbID);
      return [movie, ...prev];
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <NavBar favouritesCount={favourites.length} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route
            path="/"
            element={
              <SearchPage
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                results={results}
                setResults={setResults}
              />
            }
          />
          <Route
            path="/movie/:imdbID"
            element={
              <DetailPage
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
                results={results}
              />
            }
          />
          <Route
            path="/favourites"
            element={
              <FavouritesPage
                favourites={favourites}
                onToggleFavourite={toggleFavourite}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
