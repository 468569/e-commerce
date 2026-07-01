# متجر نـمـا (Nama) — Backend كامل

فولدر جاهز فيه:
- `backend/` → الـ API الكامل (Node.js + Express + Prisma + PostgreSQL)، جاهز للديبلوي على Vercel.
- `frontend/` → ملفات الفرونت اند الأصلية اللي رفعتها (كما هي، للمرجعية وربطها بالـ API).

> ⚠️ **ملحوظة مهمة:** أنا جهزتلك الكود كامل ومُختبر syntax-wise، لكن **مش قادر أعمل ديبلوي فعلي بنفسي وأديك لينك شغال**، لأن ده محتاج حساب Vercel متصل ببياناتك، وبيئة العمل بتاعتي مالهاش وصول لموقع vercel.com. اتبع الخطوات تحت وهتاخد لينك شغال في أقل من 5 دقايق.

---

## 1) إيه اللي اتعمل بالظبط

بناءً على شاشات الفرونت اند (الرئيسية، المتجر، تفاصيل المنتج، السلة، إتمام الشراء، تتبع الطلب)، الـ API بيغطي:

| Endpoint | الوظيفة |
|---|---|
| `GET /api/products` | كل المنتجات + بحث `?search=` + فلترة `?category=` + مميز `?featured=true` |
| `GET /api/products/:id` | تفاصيل منتج واحد |
| `GET /api/categories` | التصنيفات (أزياء، إلكترونيات، المنزل، جمال، ألعاب) |
| `POST /api/cart/calculate` | حساب إجمالي السلة + التحقق من كود الخصم (شحن مجاني فوق 300 ر.س) |
| `POST /api/orders` | إتمام الشراء (اسم، جوال، عنوان، طريقة دفع) — بينشئ الطلب ويخصم من المخزون |
| `GET /api/orders/track/:orderNumber?phone=` | تتبع الطلب برقم الطلب |
| `GET /api/orders` 🔒 | كل الطلبات (أدمن) |
| `PATCH /api/orders/:id/status` 🔒 | تحديث حالة الطلب (أدمن) |

قاعدة البيانات فيها: منتجات، تصنيفات، أكواد خصم، طلبات وعناصرها — متضمنة بيانات تجريبية (seed) مطابقة للمنتجات الظاهرة في تصميمك (حقيبة جلد، ساعة ذكية، منقي هواء، مجموعة عناية...).

---

## 2) شغّله محلي (اختياري، للتجربة قبل الرفع)

```bash
cd backend
cp .env.example .env
# افتح .env وحط رابط قاعدة بيانات Postgres حقيقي (خطوة 3 تحت)
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```
هيشتغل على `http://localhost:3000/api`

---

## 3) اعمل قاعدة بيانات مجانية (دقيقتين)

الباك اند محتاج PostgreSQL خارجي (لأن Vercel serverless مالوش تخزين ثابت للـ SQLite). أسهل طريقة مجانية:

1. روح [neon.tech](https://neon.tech) → سجل دخول بحساب GitHub/Google.
2. اعمل **New Project** → هيديك رابطين: `DATABASE_URL` و (اختياري) `DIRECT_URL`.
3. انسخهم، هتحتاجهم في الخطوة الجاية.

(بديل: Vercel Postgres أو Supabase — نفس الفكرة بالظبط)

---

## 4) الرفع على Vercel (الطريقة الأسهل — من غير أوامر)

1. ارفع فولدر `backend/` على GitHub (repo جديد).
2. روح [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → اختار الريبو.
3. في **Environment Variables** ضيف:
   - `DATABASE_URL` = الرابط من Neon
   - `DIRECT_URL` = نفس الرابط (أو direct connection لو Neon فرّق بينهم)
   - `ADMIN_API_KEY` = أي كلمة سر تختارها
4. دوس **Deploy**.
5. بعد ما يخلص، روح **Deployments → أحدث Deployment → Functions logs**، وشغّل مرة واحدة فقط من جهازك:
   ```bash
   DATABASE_URL="نفس الرابط" npx prisma migrate deploy
   DATABASE_URL="نفس الرابط" node prisma/seed.js
   ```
   (ده بيجهز الجداول ويحط البيانات التجريبية جوه القاعدة الحقيقية)
6. Vercel هيديك لينك زي: `https://nama-store-backend.vercel.app` — ده الـ API بتاعك، جرب `https://your-link.vercel.app/api/products`.

### أو عن طريق الأوامر مباشرة (Vercel CLI)
```bash
npm install -g vercel
cd backend
vercel login
vercel --prod
# بعد ما يديك الرابط:
vercel env add DATABASE_URL production
vercel env add ADMIN_API_KEY production
vercel --prod   # ديبلوي تاني عشان يقرأ المتغيرات الجديدة
npx prisma migrate deploy
npm run seed
```

---

## 5) ربط الفرونت اند بالـ API

في ملفات `frontend/*/code.html`، غيّر أي fetch/بيانات ثابتة لتنادي على رابط الـ API بتاعك، مثال:
```js
fetch("https://your-link.vercel.app/api/products")
  .then(r => r.json())
  .then(res => console.log(res.data));
```

---

هل تحب أطلع لك نسخة الفرونت اند بعد ربطها فعليًا بالـ API (بدل البيانات الثابتة اللي فيها دلوقتي)؟
