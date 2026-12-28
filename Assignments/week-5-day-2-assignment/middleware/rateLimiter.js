const requestCounts = new Map();
const MAX_REQUESTS = 10;
const WINDOW_MS = 60 * 1000;

// Limits each IP to 10 requests per minute, returning 429 with Retry-After when exceeded.
export function rateLimiter(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now - record.firstRequest >= WINDOW_MS) {
    requestCounts.set(ip, { count: 1, firstRequest: now });
    return next();
  }

  if (record.count >= MAX_REQUESTS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - record.firstRequest)) / 1000);
    res.set("Retry-After", String(retryAfter));
    return res.status(429).json({
      error: `Too many requests. Try again in ${retryAfter} seconds.`,
      retryAfter,
    });
  }

  record.count += 1;
  next();
}
