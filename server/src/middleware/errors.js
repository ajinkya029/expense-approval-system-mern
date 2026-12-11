export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}
export function errorHandler(err, _req, res, _next) {
  const status =
    res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "An account with this email already exists." });
  if (err.name === "ValidationError")
    return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(status).json({ message: err.message || "Server error" });
}
