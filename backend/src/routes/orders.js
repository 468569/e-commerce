const express = require("express");
const prisma = require("../lib/prisma");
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
router.post("/", async (req, res, next) => {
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

    const resultOrder = await prisma.$transaction(async (tx) => {
      const orderItemsData = [];
      let subtotal = 0;

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        if (!product) {
          throw new Error(`PRODUCT_NOT_FOUND:${item.productId}`);
        }
        const quantity = Math.max(1, Number(item.quantity) || 1);
        if (product.stock < quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        }

        // تحديث المخزون
        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: {
              decrement: quantity,
            },
          },
        });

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
        const discount = await tx.discountCode.findUnique({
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

      const orderNumber = generateOrderNumber();

      const order = await tx.order.create({
        data: {
          orderNumber,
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
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return order;
    });

    res.status(201).json({ data: resultOrder });
  } catch (err) {
    if (err.message.startsWith("PRODUCT_NOT_FOUND:")) {
      const pId = err.message.split(":")[1];
      const error = new Error(`منتج غير موجود: ${pId}`);
      error.status = 400;
      error.publicMessage = "أحد المنتجات في السلة غير متوفر";
      return next(error);
    }
    if (err.message.startsWith("INSUFFICIENT_STOCK:")) {
      const pName = err.message.split(":")[1];
      const error = new Error(`الكمية المطلوبة من "${pName}" غير متوفرة حالياً`);
      error.status = 400;
      error.publicMessage = `الكمية المطلوبة من "${pName}" غير متوفرة حالياً`;
      return next(error);
    }
    next(err);
  }
});

// GET /api/orders/track/:orderNumber?phone=  (صفحة تتبع الطلب)
router.get("/track/:orderNumber", async (req, res, next) => {
  try {
    const { orderNumber } = req.params;
    const { phone } = req.query;

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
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
    const currentPage = Math.max(Number(page) || 1, 1);
    const skip = (currentPage - 1) * take;

    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take,
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ data: items, meta: { total, page: currentPage, limit: take } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status (أدمن فقط)
router.patch("/:id/status", adminAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      const err = new Error("حالة غير صالحة");
      err.status = 400;
      err.publicMessage = `الحالة يجب أن تكون واحدة من: ${VALID_STATUSES.join(", ")}`;
      return next(err);
    }

    const orderCheck = await prisma.order.findUnique({
      where: { id: req.params.id },
    });

    if (!orderCheck) {
      const err = new Error("الطلب غير موجود");
      err.status = 404;
      err.publicMessage = "الطلب غير موجود";
      return next(err);
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    res.json({ data: updatedOrder });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
