import express from "express";
import { seedBooks, CATEGORIES } from "../data/books.js";
import { AppError } from "../middleware/errorHandler.js";

const router = express.Router();
let books = [...seedBooks];

// GET /api/books — list with search, category, sorting, and pagination
router.get("/books", (req, res) => {
  const { search, category, sort = "createdAt", order = "desc", page = 1, limit = 9 } = req.query;

  let filtered = [...books];

  if (category && category !== "All") {
    filtered = filtered.filter((b) => b.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
  }

  filtered.sort((a, b) => {
    const dir = order === "asc" ? 1 : -1;
    if (sort === "price") return (a.price - b.price) * dir;
    if (sort === "title") return a.title.localeCompare(b.title) * dir;
    return (new Date(a.createdAt) - new Date(b.createdAt)) * dir;
  });

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, parseInt(limit, 10) || 9);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const start = (pageNum - 1) * limitNum;
  const data = filtered.slice(start, start + limitNum);

  res.json({
    success: true,
    data,
    pagination: { page: pageNum, limit: limitNum, total, totalPages },
  });
});

// GET /api/books/:id
router.get("/books/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const book = books.find((b) => b.id === id);
  if (!book) throw new AppError("Book not found", 404);
  res.json({ success: true, data: book });
});

// POST /api/books
router.post("/books", (req, res) => {
  const { title, author, isbn, price, category, description, coverImage, inStock } = req.body;

  if (!title || !author || !category || typeof price !== "number" || price <= 0) {
    throw new AppError("Title, author, category, and a positive price are required", 400);
  }

  const newId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;
  const newBook = {
    id: newId,
    title: title.trim(),
    author: author.trim(),
    isbn: isbn || `978-0-00-${String(newId).padStart(6, "0")}-0`,
    price,
    category,
    description: description || "No description provided.",
    coverImage: coverImage || `https://picsum.photos/300/420?random=${newId}`,
    inStock: inStock !== undefined ? Boolean(inStock) : true,
    createdAt: new Date().toISOString(),
  };

  books.unshift(newBook);
  res.status(201).json({ success: true, data: newBook });
});

// PUT /api/books/:id
router.put("/books/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) throw new AppError("Book not found", 404);

  const updated = { ...books[index], ...req.body, id };
  books[index] = updated;
  res.json({ success: true, data: updated });
});

// DELETE /api/books/:id
router.delete("/books/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) throw new AppError("Book not found", 404);

  const [deleted] = books.splice(index, 1);
  res.json({ success: true, message: "Book deleted", data: deleted });
});

// GET /api/categories
router.get("/categories", (req, res) => {
  res.json({ success: true, data: CATEGORIES });
});

// GET /api/authors
router.get("/authors", (req, res) => {
  const authors = [...new Set(books.map((b) => b.author))];
  res.json({ success: true, data: authors });
});

export default router;
