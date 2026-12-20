# إدارتنا الشاملة × صحة لينك

منصة موحّدة (Next.js 15 + React 19 + Tailwind CSS v4 + TypeScript) تجمع بين:
- **إدارتنا الشاملة**: بوابات الطلاب والمعلمين والإدارة، الدرجات والتقييمات الأسبوعية، الحضور والغياب، الجدول الدراسي، الإعلانات، وتكليف/اعتماد المعلمين.
- **صحة لينك (الرعاية الصحية والطوارئ)**: السجلات الطبية للطلاب (فصيلة الدم، الحساسية، الأمراض المزمنة، الأدوية، تعليمات الإسعاف الأولي)، جهات اتصال الطوارئ، وجواز السفر الصحي برمز **QR** وصفحة الطوارئ العامة `/emergency/[student_uuid]`.

## متغيرات البيئة المطلوبة (`.env.local`)

```env
TURSO_URL="libsql://<your-db>.aws-eu-west-1.turso.io"
TURSO_AUTH_TOKEN="<your-turso-db-token>"
# اختياري: تغيير رابط الباك-إند المدرسي
# NEXT_PUBLIC_API_BASE_URL="https://amer585-intlaqa-backend.hf.space/api"
# اختياري: مفتاح توقيع جلسات العيادة المدرسية
# SEHALINK_SESSION_SECRET="<random-secret>"
```

## التشغيل محلياً

```bash
npm install
npm run dev
```

## البناء والنشر (Altare / Node.js)

- **Install command:** `npm install`
- **Build command:** `npm run build`
- **Start command:** `npx next start -H 0.0.0.0 -p $PORT`
