const express = require("express");
const prisma = require("../lib/prisma");
const adminAuth = require("../middleware/adminAuth");
const router = express.Router();

const SHIPPING_FEE = 25;
const FREE_SHIPPING_THRESHOLD = 300;
const VALID_PAYMENT_METHODS = ["CASH_ON_DELIVERY", "CARD", "WALLET"];
const VALID_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `NAMA-${rand}`;
}

// POST /api/orders  (صفحة إتمام الشراء)
// body: { customerName, customerPhone, address, paymentMethod, items: [{productId, quantity}], discountCode? }
router.post("/", async (req, res, next) => {
  try {
    const { customerName, customerPhone, address, paymentMethod, items, discountCode } =
      req.body;

    if (!customerName || !customerPhone || !address) {
      const err = new Error("الاسم ورقم الجوال والعنوان مطلوبين");
      err.status = 400;
      err.publicMessage = "الاسم ورقم الجوال والعنوان مطلوبين";
      return next(err);
    }
    if (!Array.isArray(items) || items.length === 0) {
      const err = new Error("السلة فارغة");
      err.status = 400;
      err.publicMessage = "السلة فارغة";
      return next(err);
    }
    const method = VALID_PAYMENT_METHODS.includes(paymentMethod)
      ? paymentMethod
      : "CASH_ON_DELIVERY";

    const products = await prisma.product.findMany({
      where: { id: { in: items.map((i) => i.productId) } },
    });

    let subtotal = 0;
    const orderItemsData = [];
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        const err = new Error(`منتج غير موجود: ${item.productId}`);
        err.status = 400;
        err.publicMessage = "أحد المنتجات في السلة غير متوفر";
        return next(err);
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < quantity) {
        const err = new Error(`الكمية غير متوفرة لمنتج: ${product.name}`);
        err.status = 400;
        err.publicMessage = `الكمية المطلوبة من "${product.name}" غير متوفرة حالياً`;
        return next(err);
      }
      subtotal += product.price * quantity;
      orderItemsData.push({
        productId: product.id,
        quantity,
        price: product.price,
      });
    }

    let discountValue = 0;
    let appliedCode = null;
    if (discountCode) {
      const discount = await prisma.discountCode.findUnique({
        where: { code: String(discountCode).toUpperCase() },
      });
      if (discount && discount.active && (!discount.expiresAt || discount.expiresAt > new Date())) {
        discountValue = Math.round(subtotal * (discount.percentOff / 100) * 100) / 100;
        appliedCode = discount.code;
      }
    }

    const afterDiscount = subtotal - discountValue;
    const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shippingFee;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerName,
          customerPhone,
          address,
          paymentMethod: method,
          subtotal,
          discountCode: appliedCode,
          discountValue,
          shippingFee,
          total,
          items: { create: orderItemsData },
        },
        include: { items: { include: { product: true } } },
      });

      // خصم الكمية من المخزون
      for (const item of orderItemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return created;
    });

    res.status(201).json({ data: order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/track/:orderNumber  (صفحة تتبع الطلب — بحث برقم الطلب + رقم الجوال)
router.get("/track/:orderNumber", async (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    const { phone } = req.query;

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: { include: { product: true } } },
    });

    if (!order || (phone && order.customerPhone !== phone)) {
      const err = new Error("الطلب غير موجود");
      err.status = 404;
      err.publicMessage = "لم يتم العثور على طلب بهذا الرقم";
      return next(err);
    }

    res.json({ data: order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (أدمن فقط — كل الطلبات)
router.get("/", adminAuth, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const take = Math.min(Number(limit) || 20, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where = status ? { status: String(status) } : {};

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true },
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ data: orders, meta: { total, page: Number(page), limit: take } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (أدمن فقط — تحديث حالة الطلب)
router.patch("/:id/status", adminAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      const err = new Error("حالة غير صالحة");
      err.status = 400;
      err.publicMessage = `الحالة يجب أن تكون واحدة من: ${VALID_STATUSES.join(", ")}`;
      return next(err);
    }
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
