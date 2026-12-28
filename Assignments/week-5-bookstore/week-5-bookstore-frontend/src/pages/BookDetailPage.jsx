import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function BookDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/books/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Book not found");
        return r.json();
      })
      .then((json) => setBook(json.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="py-16 text-center text-slate-500">Loading book...</p>;
  if (error) return <p className="py-16 text-center text-red-600">⚠️ {error}</p>;
  if (!book) return null;

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-block text-sm font-semibold text-emerald-700 hover:underline">
        ← Back to Catalogue
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-[280px_1fr]">
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-full rounded-xl object-cover"
        />
        <div className="flex flex-col gap-3">
          <span className="w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            {book.category}
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">{book.title}</h1>
          <p className="text-base font-medium text-slate-600">by {book.author}</p>
          <p className="text-sm text-slate-500">ISBN: {book.isbn}</p>
          <p className="mt-2 leading-relaxed text-slate-700">{book.description}</p>

          <div className="mt-auto flex items-center gap-4 pt-4">
            <span className="text-2xl font-extrabold text-emerald-700">
              KES {book.price.toLocaleString("en-US")}
            </span>
            <button
              type="button"
              disabled={!book.inStock}
              onClick={() => onAddToCart(book)}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold ${
                book.inStock
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "cursor-not-allowed bg-slate-200 text-slate-500"
              }`}
            >
              {book.inStock ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookDetailPage;
