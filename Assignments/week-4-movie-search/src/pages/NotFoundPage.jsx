import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-5xl font-extrabold text-emerald-400">404</h1>
      <p className="mt-3 text-neutral-300">Page not found.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-neutral-950 hover:bg-emerald-400"
      >
        Back to Search
      </Link>
    </div>
  );
}

export default NotFoundPage;
