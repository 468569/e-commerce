const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const cartRouter = require("./routes/cart");
const ordersRouter = require("./routes/orders");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

app.get("/api", (req, res) => {
  res.json({
    name: "Nama Store API — نـمـا",
    status: "ok",
    endpoints: [
      "GET  /api/products",
      "GET  /api/products/:id",
      "GET  /api/categories",
      "POST /api/cart/calculate",
      "POST /api/orders",
      "GET  /api/orders/track/:orderNumber",
      "GET  /api/orders (admin)",
      "PATCH /api/orders/:id/status (admin)",
    ],
  });
});

app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
