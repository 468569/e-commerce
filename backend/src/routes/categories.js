const express = require("express");
const db = require("../lib/db");
const router = express.Router();

// GET /api/categories
router.get("/", (req, res, next) => {
  try {
    const data = db.categories.map((c) => ({
      ...c,
      _count: { products: db.products.filter((p) => p.categoryId === c.id).length },
    }));
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
