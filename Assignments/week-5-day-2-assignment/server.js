import express from "express";
import { logger } from "./middleware/logger.js";
import { authMiddleware } from "./middleware/auth.js";
import { AppError, errorHandler } from "./middleware/errorHandler.js";
import { rateLimiter } from "./middleware/rateLimiter.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(rateLimiter);
app.use(logger);

let cities = [
  { id: 1, name: "Nairobi", county: "Nairobi", population: 4397073 },
  { id: 2, name: "Mombasa", county: "Mombasa", population: 1208333 },
  { id: 3, name: "Kisumu", county: "Kisumu", population: 610082 },
  { id: 4, name: "Nakuru", county: "Nakuru", population: 570674 },
];

// Public health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Public: get all cities
app.get("/api/cities", (req, res) => {
  res.json({ success: true, count: cities.length, data: cities });
});

// Public: get single city (throws AppError 404 if not found)
app.get("/api/cities/:id", (req, res) => {
  const city = cities.find((c) => c.id === parseInt(req.params.id, 10));
  if (!city) throw new AppError("City not found", 404);
  res.json({ success: true, data: city });
});

// Protected: create city
app.post("/api/cities", authMiddleware, (req, res) => {
  const { name, county, population } = req.body;
  if (!name || !county) {
    throw new AppError("Name and county are required", 400);
  }
  const newId = cities.length > 0 ? Math.max(...cities.map((c) => c.id)) + 1 : 1;
  const newCity = { id: newId, name, county, population: population || 0 };
  cities.push(newCity);
  res.status(201).json({ success: true, data: newCity });
});

// Protected: delete city
app.delete("/api/cities/:id", authMiddleware, (req, res) => {
  const index = cities.findIndex((c) => c.id === parseInt(req.params.id, 10));
  if (index === -1) throw new AppError("City not found", 404);
  const [deleted] = cities.splice(index, 1);
  res.json({ success: true, message: "City deleted", data: deleted });
});

// Demo login route to verify password masking in logger
app.post("/api/auth/login", (req, res) => {
  const { email } = req.body;
  res.json({ success: true, message: `Logged in as ${email || "user"}` });
});

// Demo broken route to test 500 error handling
app.get("/api/broken-route", () => {
  throw new Error("Unexpected internal database crash");
});

// Centralized error handler (must be registered last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
