// متجر نـمـا الإلكتروني (Nama Store) - ملف JavaScript المشترك لإدارة السلة والاتصال بالـ API

// 1. تحديد رابط الـ API تلقائياً بناءً على البيئة التشغيلية
const API_URL = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
  ? "http://localhost:3000/api"
  : "/api";

// 2. إدارة سلة المشتريات باستخدام LocalStorage
const CART_KEY = "nama_cart_items";

// جلب عناصر السلة
function getCart() {
  try {
    const items = localStorage.getItem(CART_KEY);
    return items ? JSON.parse(items) : [];
  } catch (e) {
    console.error("خطأ في قراءة السلة من localStorage", e);
    return [];
  }
}

// حفظ عناصر السلة
function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    // تحديث شارات العدد في الصفحة تلقائياً
    updateCartBadges();
    // إرسال حدث مخصص لإعلام الصفحات الأخرى بالتغيير
    window.dispatchEvent(new Event("cartUpdated"));
  } catch (e) {
    console.error("خطأ في حفظ السلة في localStorage", e);
  }
}

// إضافة منتج للسلة
function addToCart(productId, quantity = 1, showToast = true) {
  let cart = getCart();
  const existingIndex = cart.findIndex((item) => item.productId === productId);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  saveCart(cart);

  if (showToast) {
    showNotification("تم إضافة المنتج إلى السلة بنجاح! 🛒");
  }
}

// تعديل كمية منتج في السلة
function updateCartQuantity(productId, quantity) {
  let cart = getCart();
  const index = cart.findIndex((item) => item.productId === productId);
  
  if (index > -1) {
    if (quantity <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = quantity;
    }
    saveCart(cart);
  }
}

// حذف منتج من السلة
function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter((item) => item.productId !== productId);
  saveCart(cart);
  showNotification("تمت إزالة المنتج من السلة. 🗑️");
}

// تفريغ السلة بالكامل
function clearCart() {
  saveCart([]);
}

// الحصول على العدد الإجمالي للقطع في السلة
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

// تحديث شارات أعداد المنتجات في الصفحة (Badge)
function updateCartBadges() {
  const count = getCartCount();
  const badges = document.querySelectorAll(".cart-count-badge");
  badges.forEach((badge) => {
    badge.textContent = count;
    if (count === 0) {
      badge.classList.add("hidden");
    } else {
      badge.classList.remove("hidden");
    }
  });
}

// 3. إشعار منبثق للمستخدم (Toast Notification)
function showNotification(message, type = "success") {
  // إزالة أي إشعار سابق إن وجد
  const existingToast = document.getElementById("nama-toast");
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement("div");
  toast.id = "nama-toast";
  toast.className = `fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 px-lg py-md rounded-xl text-white font-bold shadow-lg transition-all duration-300 transform translate-y-4 opacity-0 flex items-center gap-sm ${
    type === "error" ? "bg-error" : "bg-secondary-container text-on-secondary-container"
  }`;
  
  toast.innerHTML = `
    <span class="material-symbols-outlined">${type === "error" ? "error" : "check_circle"}</span>
    <span>${message}</span>
  `;

  document.body.appendChild(toast);

  // أنيميشن الدخول
  setTimeout(() => {
    toast.classList.remove("translate-y-4", "opacity-0");
  }, 50);

  // الخروج والاختفاء
  setTimeout(() => {
    toast.classList.add("translate-y-4", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// 4. تهيئة الصفحة العامة (تحديث شارات السلة) عند تحميل الـ DOM
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadges();
  
  // تهيئة زر تراجع الخلفية (للصفحات الفرعية) إن وجد
  const backBtn = document.querySelector(".back-button");
  if (backBtn) {
    backBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (document.referrer.includes(window.location.host)) {
        window.history.back();
      } else {
        window.location.href = "index.html";
      }
    });
  }
});
