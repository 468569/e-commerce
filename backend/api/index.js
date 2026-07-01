// نقطة الدخول لـ Vercel Serverless Functions
// كل الطلبات على /api/* هتتوجه هنا وتتعامل معاها بواسطة Express app
const app = require("../src/app");

module.exports = app;
