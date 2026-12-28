import { Link } from "react-router-dom";

function CartPage({ cart, onUpdateQty, onRemove, onClear }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 py-20 text-center">
        <p className="text-lg font-semibold text-slate-600">Your cart is empty.</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Browse Books
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Shopping Cart</h1>
        <button type="button" onClick={onClear} className="text-sm font-semibold text-red-600">
          Clear Cart
        </button>
      </div>

      <div className="space-y-3">
        {cart.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-sm text-slate-500">
                KES {item.price.toLocaleString("en-US")} each
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, item.qty - 1)}
                className="rounded-lg border px-2.5 py-1 font-bold"
              >
                -
              </button>
              <span className="font-bold">{item.qty}</span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, item.qty + 1)}
                className="rounded-lg border px-2.5 py-1 font-bold"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="ml-2 text-sm font-semibold text-red-600"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-slate-900 p-5 text-white">
        <span className="text-lg font-semibold">Total</span>
        <span className="text-2xl font-extrabold text-emerald-400">
          KES {total.toLocaleString("en-US")}
        </span>
      </div>
    </div>
  );
}

export default CartPage;
