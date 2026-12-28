import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function AdminPage() {
  const [form, setForm] = useState({
    title: "",
    author: "",
    price: "",
    category: "Fiction",
    description: "",
  });
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");
    try {
      const res = await fetch(`${API_URL}/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Failed to add book");
      setStatus(`✅ Added "${data.data.title}" to the catalogue!`);
      setForm({ title: "", author: "", price: "", category: "Fiction", description: "" });
    } catch (err) {
      setStatus(`⚠️ ${err.message}`);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6">
      <h1 className="mb-4 text-2xl font-extrabold">Add a New Book</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Book Title"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
        />
        <input
          type="text"
          placeholder="Author"
          required
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Price (KES)"
            required
            min="1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
          >
            <option>Fiction</option>
            <option>Non-Fiction</option>
            <option>Technology</option>
            <option>Business</option>
            <option>Self-Help</option>
            <option>Academic</option>
          </select>
        </div>
        <textarea
          placeholder="Short description"
          rows="3"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          Add Book
        </button>
      </form>
      {status && <p className="mt-4 text-sm font-semibold">{status}</p>}
    </div>
  );
}

export default AdminPage;
