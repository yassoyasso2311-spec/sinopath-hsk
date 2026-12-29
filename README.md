# داو سينو (DaoSino) — طريق الصينية · HSK 3.0

منصة عربية متكاملة لتعلم اللغة الصينية وفق المعيار العالمي الرسمي **HSK 3.0 (GF0025-2021)** بهوية شعار **داو سينو (DaoSino)**، مع مركز التهيئة والتركيز ومؤقت بومودورو العائم ومنع التشتت، والوضع الداكن، والخريطة العامة للمستويات (HSK 1–9)، و500 كلمة و300 رمز و48 قاعدة رسمية في المستوى الأول، ودروس منهجية مصورة بشرح متعمق لأساتذة مصريين متخصصين في اللغة الصينية وتدريبات وكتب قراءة متدرّجة.

منصة عربية متكاملة (`RTL`) لتعلّم اللغة الصينية بدءاً من **HSK 1 على النظام الجديد (HSK 3.0)**، مبنية بـ **Next.js (App Router, TypeScript, Tailwind CSS v4)** و**Supabase (PostgreSQL + RLS + SSR Auth)** وجاهزة للنشر الفوري على **Vercel**.

تجمع المنصة أفضل ميزة من **17 تطبيقاً** عالمياً لتعلّم الصينية (راجع [PROJECT_SPEC.md](./PROJECT_SPEC.md) للتفاصيل الكاملة).

---

## المزايا والصفحات الرئيسية

| المسار | الوحدة | التطبيقات المرجعية المدمجة |
|---|---|---|
| `/` | مسار التعلّم (6 وحدات × 18 درساً) + خريطة HSK 3.0 (1–9) | HelloChinese · Taleek · ChineseSkill · Chinesia · Chinesimple HSK 1 |
| `/learn/[lessonId]` | مشغّل الدروس (شرح قواعد بالعربي + استماع + بناء جمل + رسم) | Taleek · HelloChinese · ChineseSkill · Skritter |
| `/pinyin` | مختبر البينيين والنغمات + منحنيات SVG + نصائح نطق للعرب | Pinyin lite · ChineseSkill |
| `/characters` | استوديو الكتابة بالحركات (`hanzi-writer` محلي) + 24 رمزاً مصوراً + لعبة الكاتب | Skritter · Chineasy · zzHanzi · Writer · ترتيب الحركات الصينية |
| `/immersion` | الانغماس التدريجي `i+1` + المحادثات اليومية مع إخفاء Pinyin والترجمة | Immersive Chinese · Talk Chineasy |
| `/flashcards` | بطاقات SM-2 ذكية + مجموعات مخصصة + مطابقة + أدوات العد | Lexilize · trainchinese · LuvLingua |
| `/exam` | محاكاة اختبار HSK 1 (3.0) — استماع وقراءة ورموز (من 300) | Chinesimple HSK 1 |
| `/dictionary` | قاموس فوري ذكي (هانزي / Pinyin / عربي / إنجليزي) + Popup عالمي | Pleco · trainchinese |
| `/auth` | تسجيل الدخول، المزامنة السحابية، وإعدادات الهدف اليومي | Supabase Auth + RLS |

---

## التشغيل محلياً

```bash
npm install
cp .env.example .env.local   # اختياري — يعمل التطبيق فوراً في وضع الضيف المحلي أيضاً
npm run dev
```

لإعادة توليد ملفات حركات الرموز المحلية (`public/hanzi-data/`):

```bash
node scripts/copy-hanzi-data.mjs
```

---

## قاعدة بيانات Supabase (RLS)

يحتوي الملف [`supabase/migrations/20261226000001_initial_schema.sql`](./supabase/migrations/20261226000001_initial_schema.sql) على كامل المخطط المؤمّن بسياسات **Row Level Security (`auth.uid()`)** لجميع الجداول:

- `profiles` (بيانات المتعلم، XP، سلسلة الأيام، الهدف اليومي) + Trigger `handle_new_user()`
- `lesson_progress`
- `srs_cards`
- `custom_decks`
- `character_mastery`
- `exam_attempts`

المتغيرات المطلوبة في `.env.local` وفي إعدادات **Vercel Environment Variables**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## النشر على Vercel

1. اربط المستودع `yassoyasso2311-spec/sinopath-hsk` بمشروع جديد على Vercel.
2. أضف متغيري البيئة `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` لبيئتي Production وPreview.
3. طبّق ملف الـ SQL migration على مشروع Supabase.
4. أي Push إلى فرع `main` سيشغّل النشر التلقائي مباشرةً.
