import express from "express";
import cors from "cors";
import booksRouter from "./routes/books.js";
import { logger } from "./middleware/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(logger);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "week-5-bookstore-api" });
});

app.use("/api", booksRouter);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Bookstore API running on http://localhost:${PORT}`);
});
