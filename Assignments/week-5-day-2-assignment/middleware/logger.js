// Logs every HTTP request with ISO timestamp, method, path, status, and duration.
// For POST/PUT/PATCH requests, also logs the body with any password field masked.
export function logger(req, res, next) {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  res.on("finish", () => {
    const duration = Date.now() - start;
    let bodyLog = "";

    if (["POST", "PUT", "PATCH"].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
      const sanitized = { ...req.body };
      if ("password" in sanitized) {
        sanitized.password = "***";
      }
      bodyLog = ` ${JSON.stringify(sanitized)}`;
    }

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms${bodyLog}`
    );
  });

  next();
}
