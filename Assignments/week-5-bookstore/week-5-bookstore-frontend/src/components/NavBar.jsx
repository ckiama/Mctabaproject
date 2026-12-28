import { NavLink } from "react-router-dom";

function NavBar({ cartCount }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <NavLink to="/" className="text-xl font-extrabold tracking-tight text-slate-900">
          📚 Mctaba<span className="text-emerald-600">Books</span>
        </NavLink>

        <div className="flex items-center gap-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-lg px-3 py-1.5 text-sm font-semibold ${
                isActive ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            Catalogue
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `rounded-lg px-3 py-1.5 text-sm font-semibold ${
                isActive ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            Admin
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                isActive ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            <span>Cart</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
              {cartCount}
            </span>
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
