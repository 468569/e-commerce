const express = require("express");
const prisma = require("../lib/prisma");
const router = express.Router();

const SHIPPING_FEE = 25; // ر.س - رسوم شحن ثابتة (عدّلها حسب سياستك)
const FREE_SHIPPING_THRESHOLD = 300;

// POST /api/cart/calculate  { items: [{ productId, quantity }], discountCode? }
// السلة نفسها بتتخزن في الفرونت اند (localStorage) — هنا بس بنحسب الإجمالي بأمان من السيرفر
router.post("/calculate", async (req, res, next) => {
  try {
    const { items = [], discountCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      const err = new Error("السلة فارغة");
      err.status = 400;
      err.publicMessage = "السلة فارغة";
      return next(err);
    }

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const lineItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        const err = new Error(`منتج غير موجود: ${item.productId}`);
        err.status = 400;
        throw err;
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        lineTotal: product.price * quantity,
      };
    });

    const subtotal = lineItems.reduce((sum, i) => sum + i.lineTotal, 0);

    let discountValue = 0;
    let appliedCode = null;
    if (discountCode) {
      const discount = await prisma.discountCode.findUnique({
        where: { code: String(discountCode).toUpperCase() },
      });
      if (
        discount &&
        discount.active &&
        (!discount.expiresAt || discount.expiresAt > new Date())
      ) {
        discountValue = Math.round(subtotal * (discount.percentOff / 100) * 100) / 100;
        appliedCode = discount.code;
      } else {
        const err = new Error("كود الخصم غير صالح أو منتهي");
        err.status = 400;
        err.publicMessage = "كود الخصم غير صالح أو منتهي";
        return next(err);
      }
    }

    const afterDiscount = subtotal - discountValue;
    const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shippingFee;

    res.json({
      data: {
        items: lineItems,
        subtotal,
        discountCode: appliedCode,
        discountValue,
        shippingFee,
        total,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
