// حماية بسيطة لمسارات الأدمن (تحديث حالة الطلب مثلاً) باستخدام مفتاح سري في الهيدر
// أرسل الهيدر: x-admin-key: <ADMIN_API_KEY>

function adminAuth(req, res, next) {
  const key = req.header("x-admin-key");
  if (!process.env.ADMIN_API_KEY) {
    const err = new Error("ADMIN_API_KEY غير معرف في متغيرات البيئة");
    err.status = 500;
    return next(err);
  }
  if (!key || key !== process.env.ADMIN_API_KEY) {
    const err = new Error("غير مصرح لك بالدخول");
    err.status = 401;
    err.publicMessage = "غير مصرح لك بالدخول";
    return next(err);
  }
  next();
}

module.exports = adminAuth;
