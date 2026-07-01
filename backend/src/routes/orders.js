const express = require("express");
const db = require("../lib/db");
const adminAuth = require("../middleware/adminAuth");
const router = express.Router();

const SHIPPING_FEE = 25;
const FREE_SHIPPING_THRESHOLD = 300;
const VALID_PAYMENT_METHODS = ["CASH_ON_DELIVERY", "CARD", "WALLET"];
const VALID_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `NAMA-${rand}`;
}

// POST /api/orders  (صفحة إتمام الشراء)
router.post("/", (req, res, next) => {
  try {
    const { customerName, customerPhone, address, paymentMethod, items, discountCode } = req.body;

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
    const method = VALID_PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : "CASH_ON_DELIVERY";

    let subtotal = 0;
    const orderItemsData = [];
    for (const item of items) {
      const product = db.products.find((p) => p.id === item.productId);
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
        name: product.name,
        quantity,
        price: product.price,
      });
    }

    let discountValue = 0;
    let appliedCode = null;
    if (discountCode) {
      const discount = db.discountCodes.find((d) => d.code === String(discountCode).toUpperCase());
      if (discount && discount.active && (!discount.expiresAt || discount.expiresAt > new Date())) {
        discountValue = Math.round(subtotal * (discount.percentOff / 100) * 100) / 100;
        appliedCode = discount.code;
      }
    }

    const afterDiscount = subtotal - discountValue;
    const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = afterDiscount + shippingFee;

    const order = {
      id: db.id("order"),
      orderNumber: generateOrderNumber(),
      status: "PENDING",
      customerName,
      customerPhone,
      address,
      paymentMethod: method,
      subtotal,
      discountCode: appliedCode,
      discountValue,
      shippingFee,
      total,
      items: orderItemsData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // خصم الكمية من المخزون (في الذاكرة)
    for (const item of orderItemsData) {
      const product = db.products.find((p) => p.id === item.productId);
      product.stock -= item.quantity;
    }

    db.orders.push(order);

    res.status(201).json({ data: order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/track/:orderNumber?phone=  (صفحة تتبع الطلب)
router.get("/track/:orderNumber", (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    const { phone } = req.query;

    const order = db.orders.find((o) => o.orderNumber === orderNumber);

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
router.get("/", adminAuth, (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let items = db.orders.slice().reverse();
    if (status) items = items.filter((o) => o.status === status);

    const total = items.length;
    const take = Math.min(Number(limit) || 20, 100);
    const currentPage = Math.max(Number(page) || 1, 1);
    const skip = (currentPage - 1) * take;

    res.json({ data: items.slice(skip, skip + take), meta: { total, page: currentPage, limit: take } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (أدمن فقط)
router.patch("/:id/status", adminAuth, (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      const err = new Error("حالة غير صالحة");
      err.status = 400;
      err.publicMessage = `الحالة يجب أن تكون واحدة من: ${VALID_STATUSES.join(", ")}`;
      return next(err);
    }
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      const err = new Error("الطلب غير موجود");
      err.status = 404;
      err.publicMessage = "الطلب غير موجود";
      return next(err);
    }
    order.status = status;
    order.updatedAt = new Date();
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
