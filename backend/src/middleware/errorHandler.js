function notFound(req, res, next) {
  res.status(404).json({ error: "المسار غير موجود", path: req.originalUrl });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.publicMessage || "حدث خطأ في السيرفر",
    ...(process.env.NODE_ENV === "development" && { details: err.message }),
  });
}

module.exports = { notFound, errorHandler };
