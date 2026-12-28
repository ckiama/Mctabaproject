import { Link } from "react-router-dom";

function BookCard({ book, onAddToCart }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <Link to={`/books/${book.id}`} className="relative aspect-[3/4] bg-slate-100">
        <img
          src={book.coverImage}
          alt={book.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-800">
          {book.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to={`/books/${book.id}`} className="line-clamp-1 font-bold text-slate-900 hover:text-emerald-600">
          {book.title}
        </Link>
        <p className="text-sm text-slate-500">{book.author}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-extrabold text-emerald-700">
            KES {book.price.toLocaleString("en-US")}
          </span>
          <button
            type="button"
            disabled={!book.inStock}
            onClick={() => onAddToCart(book)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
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
  );
}

export default BookCard;
