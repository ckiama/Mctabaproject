const API_KEY = "mctaba-2026-secret-key";

// Protects routes by requiring a valid x-api-key header.
export function authMiddleware(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey) {
    return res.status(401).json({
      error: "API key required. Include x-api-key header.",
    });
  }

  if (apiKey !== API_KEY) {
    return res.status(401).json({
      error: "Invalid API key",
    });
  }

  next();
}
