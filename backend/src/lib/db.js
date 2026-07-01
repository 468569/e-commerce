// قاعدة بيانات في الذاكرة (In-Memory) — مفيش أي اعتماد على قاعدة بيانات خارجية
// كده الباك اند يشتغل فورًا على Vercel من غير أي إعداد إضافي (DATABASE_URL, migrate, seed...)
// ملحوظة: البيانات بتتصفّر لو السيرفر "برد" (cold start) أو عملت ديبلوي جديد.
// ده مناسب للتجربة والعرض. لو محتاج تخزين دائم للطلبات لاحقًا، سهل نضيف قاعدة بيانات حقيقية.

function id(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

const categories = [
  { id: "cat_apparel", name: "أزياء", slug: "apparel", icon: "apparel" },
  { id: "cat_electronics", name: "إلكترونيات", slug: "electronics", icon: "devices" },
  { id: "cat_home", name: "المنزل", slug: "home", icon: "home" },
  { id: "cat_beauty", name: "جمال", slug: "beauty", icon: "auto_awesome" },
  { id: "cat_games", name: "ألعاب", slug: "games", icon: "sports_esports" },
];

const products = [
  {
    id: "prod_bag",
    name: "حقيبة جلد كلاسيك",
    description: "حقيبة جلد طبيعي فاخرة، تصميم كلاسيكي يناسب كل الإطلالات.",
    price: 350,
    compareAtPrice: null,
    images: ["https://placehold.co/600x600?text=Leather+Bag"],
    stock: 25,
    rating: 4.7,
    isFeatured: true,
    categoryId: "cat_apparel",
  },
  {
    id: "prod_watch",
    name: "ساعة ذكية برو X",
    description: "ساعة ذكية بمواصفات متقدمة: تتبع صحي، إشعارات، بطارية تدوم أسبوع.",
    price: 890,
    compareAtPrice: null,
    images: ["https://placehold.co/600x600?text=Smart+Watch"],
    stock: 15,
    rating: 4.8,
    isFeatured: true,
    categoryId: "cat_electronics",
  },
  {
    id: "prod_purifier",
    name: "منقي هواء ذكي",
    description: "منقي هواء منزلي بفلتر HEPA وتحكم عبر التطبيق.",
    price: 450,
    compareAtPrice: null,
    images: ["https://placehold.co/600x600?text=Air+Purifier"],
    stock: 10,
    rating: 4.5,
    isFeatured: true,
    categoryId: "cat_home",
  },
  {
    id: "prod_beauty_set",
    name: "مجموعة العناية الفائقة",
    description: "مجموعة عناية بالبشرة متكاملة، خصم موسمي 20%.",
    price: 280,
    compareAtPrice: 350,
    images: ["https://placehold.co/600x600?text=Beauty+Set"],
    stock: 30,
    rating: 4.6,
    isFeatured: true,
    categoryId: "cat_beauty",
  },
  {
    id: "prod_toys",
    name: "طقم ألعاب تركيب إبداعي",
    description: "طقم مكعبات تركيب لتنمية مهارات الإبداع لدى الأطفال.",
    price: 120,
    compareAtPrice: null,
    images: ["https://placehold.co/600x600?text=Building+Set"],
    stock: 40,
    rating: 4.3,
    isFeatured: false,
    categoryId: "cat_games",
  },
  {
    id: "prod_headphones",
    name: "سماعات لاسلكية عزل ضوضاء",
    description: "صوت نقي وعزل ضوضاء فعّال، بطارية تدوم 30 ساعة.",
    price: 399,
    compareAtPrice: 480,
    images: ["https://placehold.co/600x600?text=Headphones"],
    stock: 20,
    rating: 4.6,
    isFeatured: false,
    categoryId: "cat_electronics",
  },
];

const discountCodes = [
  { code: "NAMA20", percentOff: 20, active: true, expiresAt: null },
  { code: "WELCOME10", percentOff: 10, active: true, expiresAt: null },
];

// الطلبات هتتخزن هنا وقت التشغيل (in-memory)
const orders = [];

function withCategory(product) {
  return { ...product, category: categories.find((c) => c.id === product.categoryId) || null };
}

module.exports = {
  id,
  categories,
  products,
  discountCodes,
  orders,
  withCategory,
};
