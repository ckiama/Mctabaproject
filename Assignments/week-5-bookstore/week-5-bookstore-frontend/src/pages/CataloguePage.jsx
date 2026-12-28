import { useEffect, useState } from "react";
import BookCard from "../components/BookCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function CataloguePage({ onAddToCart }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCategories(["All", ...res.data]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ignore = false;
    async function loadBooks() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "9",
          sort,
          order,
        });
        if (selectedCategory !== "All") params.append("category", selectedCategory);
        if (search.trim()) params.append("search", search.trim());

        const res = await fetch(`${API_URL}/books?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to load books from API.");
        const json = await res.json();
        if (!ignore) {
          setBooks(json.data);
          setPagination(json.pagination);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadBooks();
    return () => {
      ignore = true;
    };
  }, [selectedCategory, search, sort, order, page]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
      {/* Category Sidebar */}
      <aside className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Categories
        </h2>
        <div className="flex flex-wrap gap-2 lg:flex-col">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                selectedCategory === cat
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or author (e.g., Ngugi)..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <select
            value={`${sort}-${order}`}
            onChange={(e) => {
              const [s, o] = e.target.value.split("-");
              setSort(s);
              setOrder(o);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="title-asc">Title: A–Z</option>
          </select>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            ⚠️ {error} Make sure the backend API is running on port 3000.
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm font-medium text-slate-500">
            Loading books...
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center text-slate-500">
            No books found matching your criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onAddToCart={onAddToCart} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default CataloguePage;
