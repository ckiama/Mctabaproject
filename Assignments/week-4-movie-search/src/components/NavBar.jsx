import { NavLink } from "react-router-dom";

function NavBar({ favouritesCount }) {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-500/20 bg-neutral-950/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <NavLink to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-neutral-950">
            🎬
          </span>
          <span>
            Movie<span className="text-emerald-400">Finder</span>
          </span>
        </NavLink>

        <div className="flex items-center gap-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-emerald-500 text-neutral-950"
                  : "text-neutral-300 hover:bg-neutral-900 hover:text-emerald-400"
              }`
            }
          >
            Search
          </NavLink>
          <NavLink
            to="/favourites"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-emerald-500 text-neutral-950"
                  : "text-neutral-300 hover:bg-neutral-900 hover:text-emerald-400"
              }`
            }
          >
            <span>Favourites</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">
              {favouritesCount}
            </span>
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
