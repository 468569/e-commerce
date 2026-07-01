const express = require("express");
const db = require("../lib/db");
const router = express.Router();

// GET /api/products?search=&category=&featured=&page=&limit=
router.get("/", (req, res, next) => {
  try {
    const { search, category, featured, page = 1, limit = 20 } = req.query;

    let items = db.products.slice();

    if (search) {
      const q = String(search).trim().toLowerCase();
      items = items.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (category) {
      const cat = db.categories.find((c) => c.slug === String(category));
      items = items.filter((p) => p.categoryId === (cat && cat.id));
    }
    if (featured === "true") {
      items = items.filter((p) => p.isFeatured);
    }

    const total = items.length;
    const take = Math.min(Number(limit) || 20, 100);
    const currentPage = Math.max(Number(page) || 1, 1);
    const skip = (currentPage - 1) * take;
    const paginated = items.slice(skip, skip + take).map(db.withCategory);

    res.json({
      data: paginated,
      meta: { total, page: currentPage, limit: take, pages: Math.ceil(total / take) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get("/:id", (req, res, next) => {
  try {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      const err = new Error("المنتج غير موجود");
      err.status = 404;
      err.publicMessage = "المنتج غير موجود";
      return next(err);
    }
    res.json({ data: db.withCategory(product) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
