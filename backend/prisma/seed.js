const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 بدء تعبئة البيانات...");

  const categories = [
    { name: "أزياء", slug: "apparel", icon: "apparel" },
    { name: "إلكترونيات", slug: "electronics", icon: "devices" },
    { name: "المنزل", slug: "home", icon: "home" },
    { name: "جمال", slug: "beauty", icon: "auto_awesome" },
    { name: "ألعاب", slug: "games", icon: "sports_esports" },
  ];

  const createdCategories = {};
  for (const c of categories) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    createdCategories[c.slug] = cat;
  }

  const products = [
    {
      name: "حقيبة جلد كلاسيك",
      description: "حقيبة جلد طبيعي فاخرة، تصميم كلاسيكي يناسب كل الإطلالات.",
      price: 350,
      compareAtPrice: null,
      images: ["https://placehold.co/600x600?text=Leather+Bag"],
      stock: 25,
      rating: 4.7,
      isFeatured: true,
      categorySlug: "apparel",
    },
    {
      name: "ساعة ذكية برو X",
      description: "ساعة ذكية بمواصفات متقدمة: تتبع صحي، إشعارات، بطارية تدوم أسبوع.",
      price: 890,
      compareAtPrice: null,
      images: ["https://placehold.co/600x600?text=Smart+Watch"],
      stock: 15,
      rating: 4.8,
      isFeatured: true,
      categorySlug: "electronics",
    },
    {
      name: "منقي هواء ذكي",
      description: "منقي هواء منزلي بفلتر HEPA وتحكم عبر التطبيق.",
      price: 450,
      compareAtPrice: null,
      images: ["https://placehold.co/600x600?text=Air+Purifier"],
      stock: 10,
      rating: 4.5,
      isFeatured: true,
      categorySlug: "home",
    },
    {
      name: "مجموعة العناية الفائقة",
      description: "مجموعة عناية بالبشرة متكاملة، خصم موسمي 20%.",
      price: 280,
      compareAtPrice: 350,
      images: ["https://placehold.co/600x600?text=Beauty+Set"],
      stock: 30,
      rating: 4.6,
      isFeatured: true,
      categorySlug: "beauty",
    },
    {
      name: "طقم ألعاب تركيب إبداعي",
      description: "طقم مكعبات تركيب لتنمية مهارات الإبداع لدى الأطفال.",
      price: 120,
      compareAtPrice: null,
      images: ["https://placehold.co/600x600?text=Building+Set"],
      stock: 40,
      rating: 4.3,
      isFeatured: false,
      categorySlug: "games",
    },
    {
      name: "سماعات لاسلكية عزل ضوضاء",
      description: "صوت نقي وعزل ضوضاء فعّال، بطارية تدوم 30 ساعة.",
      price: 399,
      compareAtPrice: 480,
      images: ["https://placehold.co/600x600?text=Headphones"],
      stock: 20,
      rating: 4.6,
      isFeatured: false,
      categorySlug: "electronics",
    },
  ];

  for (const p of products) {
    const { categorySlug, ...data } = p;
    await prisma.product.create({
      data: { ...data, categoryId: createdCategories[categorySlug].id },
    });
  }

  await prisma.discountCode.upsert({
    where: { code: "NAMA20" },
    update: {},
    create: { code: "NAMA20", percentOff: 20, active: true },
  });
  await prisma.discountCode.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", percentOff: 10, active: true },
  });

  console.log("✅ تم تعبئة البيانات بنجاح");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
