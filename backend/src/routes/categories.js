const express = require("express");
const prisma = require("../lib/prisma");
const router = express.Router();

// GET /api/categories
router.get("/", async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
    res.json({ data: categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
