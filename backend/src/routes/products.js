const express = require("express");
const prisma = require("../lib/prisma");
const router = express.Router();

// GET /api/products?search=&category=&featured=&page=&limit=
router.get("/", async (req, res, next) => {
  try {
    const { search, category, featured, page = 1, limit = 20 } = req.query;

    const take = Math.min(Number(limit) || 20, 100);
    const currentPage = Math.max(Number(page) || 1, 1);
    const skip = (currentPage - 1) * take;

    const where = {};

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = { slug: String(category) };
    }

    if (featured === "true") {
      where.isFeatured = true;
    }

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true },
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: items,
      meta: { total, page: currentPage, limit: take, pages: Math.ceil(total / take) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });
    if (!product) {
      const err = new Error("المنتج غير موجود");
      err.status = 404;
      err.publicMessage = "المنتج غير موجود";
      return next(err);
    }
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
