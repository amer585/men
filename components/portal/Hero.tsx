'use client';

import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarCheck2,
  Check,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  Lock,
  PhoneCall,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';

interface HeroProps {
  onLogin: () => void;
}

const FEATURES = [
  {
    icon: GraduationCap,
    title: 'الدرجات والتقييمات',
    description: 'سجل درجات كل طالب وفصل، محدَّث لحظة إدخاله من المعلّم أو الإدارة.',
    health: false,
  },
  {
    icon: ClipboardCheck,
    title: 'الحضور والغياب',
    description: 'تسجيل يومي سريع مع متابعة نسب الحضور لكل صف خلال العام الدراسي.',
    health: false,
  },
  {
    icon: HeartPulse,
    title: 'الملف الطبي بالرقم القومي',
    description: 'فصيلة الدم، الحساسية، والأدوية الحالية — بطاقة صحية واحدة لكل طالب.',
    health: true,
  },
  {
    icon: QrCode,
    title: 'بطاقة الطوارئ QR',
    description: 'رمز واحد يفتح صفحة طوارئ فورية لجهات الاتصال وتعليمات الإسعاف.',
    health: true,
  },
  {
    icon: ShieldCheck,
    title: 'وصول حسب الدور',
    description: 'صفحة دخول واحدة توجّه كل مستخدم إلى لوحته — طالب، معلّم، أو إدارة.',
    health: false,
  },
  {
    icon: UserCheck,
    title: 'تفعيل إداري للمعلّمين',
    description: 'حسابات المعلّمين الجديدة تُراجَع وتُفعَّل من إدارة المدرسة قبل الدخول.',
    health: false,
  },
];

const STEPS = [
  {
    n: '01',
    title: 'سجّل الدخول بدورك',
    description: 'الطالب برقم القومي والمعلّم بريده والإدارة باسم المستخدم — من بوابة واحدة.',
    icon: Users,
  },
  {
    n: '02',
    title: 'تابع من لوحتك',
    description: 'درجات، حضور، جدول، إعلانات، وسجل طبي — كل ما يخصّك في مكان واحد.',
    icon: BookOpen,
  },
  {
    n: '03',
    title: 'امسح QR عند الطوارئ',
    description: 'بطاقة صحية فورية عبر رمز واحد: فصيلة الدم، التنبيهات، وجهات الاتصال.',
    icon: ScanLine,
  },
];

const CAPABILITIES = [
  { value: '12', label: 'صفاً دراسياً', hint: 'من الأول للثانوية' },
  { value: '8', label: 'فصائل دم', hint: 'في البطاقة الطبية' },
  { value: '14', label: 'رقماً قومياً', hint: 'بحث فوري ودقيق' },
  { value: '3', label: 'أدوار', hint: 'طالب · معلّم · إدارة' },
];

/* ------------------------------------------------------------------ */
/* Product preview mock — real UI, zero placeholder bars                */
/* ------------------------------------------------------------------ */
function ProductMock() {
  return (
    <div
      className="surface-card overflow-hidden rounded-2xl"
      aria-label="معاينة لوحة تحكم إدارتنا الشاملة"
    >
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ee] dark:bg-[#2a3446]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ee] dark:bg-[#2a3446]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e4e7ee] dark:bg-[#2a3446]" />
        </span>
        <span
          dir="ltr"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-[10.5px] font-medium text-[var(--ink-3)]"
        >
          <Lock className="h-3 w-3" strokeWidth={2} />
          <span className="truncate">edertna-el-shamla.go.altare.global</span>
        </span>
        <span className="hidden sm:block" />
      </div>

      <div className="flex">
        {/* Mini sidebar */}
        <div className="hidden w-14 shrink-0 flex-col items-center gap-2 border-e border-[var(--line)] bg-[var(--surface-2)] py-4 sm:flex">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--nav-active)] text-[var(--nav-active-text)]">
            <HeartPulse className="h-4 w-4" strokeWidth={1.9} />
          </span>
          {[GraduationCap, ClipboardCheck, CalendarCheck2, QrCode].map((Icon, i) => (
            <span
              key={i}
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                i === 0
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_0_0_1px_var(--line)]'
                  : 'text-[var(--ink-3)]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.7} />
            </span>
          ))}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1 bg-[var(--surface)] p-4 sm:p-5">
          {/* Greeting row */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[var(--ink)]">مرحباً، مريم أحمد</p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">
                الصف الثالث الابتدائي · فصل أ
              </p>
            </div>
            <span className="chip chip-health shrink-0">
              <BadgeCheck className="h-3 w-3" />
              طالبة
            </span>
          </div>

          {/* KPI tiles */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { label: 'الحضور', value: '96%', tone: 'health' },
              { label: 'المعدل', value: '91.5', tone: 'ink' },
              { label: 'الغياب', value: '3', tone: 'ink' },
            ].map((k) => (
              <div key={k.label} className="surface-inset rounded-xl px-3 py-2.5">
                <p className="text-[10px] font-semibold text-[var(--ink-3)]">{k.label}</p>
                <p
                  dir="ltr"
                  className={`mt-0.5 text-end text-lg font-bold tabular-nums ${
                    k.tone === 'health' ? 'text-[var(--health-deep)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          {/* Health mini card */}
          <div className="mt-3 rounded-xl border border-[var(--emergency-line)] bg-[var(--emergency-soft)] p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--emergency)] text-white">
                  <HeartPulse className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold text-[var(--ink)]">
                    تنبيه: حساسية بنسلين
                  </p>
                  <p className="text-[10px] text-[var(--ink-2)]">
                    تُستخدم بخاخ الأزرار عند الضيق التنفسي
                  </p>
                </div>
              </div>
              <span
                dir="ltr"
                className="shrink-0 rounded-lg border border-[var(--emergency-line)] bg-[var(--surface)] px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-[var(--emergency-deep)]"
              >
                O+
              </span>
            </div>
          </div>

          {/* Attendance bars */}
          <div className="mt-3 surface-inset rounded-xl p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-[var(--ink-2)]">حضور الأسبوع</p>
              <p className="text-[10px] font-medium text-[var(--ink-3)]">الأحد — الخميس</p>
            </div>
            <div className="mt-2.5 flex h-16 items-end gap-1.5" aria-hidden="true">
              {[64, 78, 70, 84, 58, 74, 66, 88, 72, 80, 62, 90, 76, 84].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-t-[3px] ${
                    i % 3 === 2 ? 'bg-[var(--ink)]' : 'bg-[var(--ink)]/15'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phone mock for the emergency page showcase                           */
/* ------------------------------------------------------------------ */
function EmergencyPhoneMock() {
  return (
    <div
      className="relative mx-auto w-full max-w-[290px] rounded-[2.2rem] border-[7px] border-[var(--ink)] bg-[var(--surface)] p-3 shadow-[0_40px_80px_-40px_rgba(12,20,36,0.45)]"
      aria-label="معاينة بطاقة الطوارئ على الهاتف"
    >
      <span
        className="absolute left-1/2 top-2.5 h-1.5 w-16 -translate-x-1/2 rounded-full bg-[var(--ink)]/15"
        aria-hidden="true"
      />
      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        {/* Phone header */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-3.5 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--emergency)] text-white">
              <HeartPulse className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="text-[11px] font-bold text-[var(--ink)]">بطاقة الطوارئ</span>
          </div>
          <span className="chip chip-emergency">حالة طوارئ</span>
        </div>

        <div className="space-y-2.5 p-3.5">
          {/* Name + blood */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-[var(--ink-3)]">اسم الطالب</p>
              <p className="truncate text-base font-bold text-[var(--ink)]">مريم أحمد محمود</p>
              <p dir="ltr" className="mt-1 font-mono text-[10px] tabular-nums text-[var(--ink-3)]">
                30501011234567
              </p>
            </div>
            <span
              dir="ltr"
              className="shrink-0 rounded-xl border-2 border-[var(--emergency-line)] bg-[var(--emergency-soft)] px-3 py-1.5 font-mono text-xl font-bold tabular-nums text-[var(--emergency-deep)]"
            >
              O+
            </span>
          </div>

          {/* Allergy */}
          <div className="flex items-center gap-2 rounded-xl bg-[var(--emergency)] px-3 py-2.5 text-white">
            <HeartPulse className="h-4 w-4 shrink-0" strokeWidth={2} />
            <p className="text-[11.5px] font-bold leading-snug">حساسية شديدة: بنسلين</p>
          </div>

          {/* Call buttons */}
          <div className="space-y-2">
            {['الأب · 0100 123 4567', 'المدرسة · 022 345 6789'].map((c) => (
              <div
                key={c}
                className="flex items-center justify-between rounded-xl bg-[var(--health)] px-3.5 py-2.5 text-white"
              >
                <span className="flex items-center gap-1.5 text-[11.5px] font-bold">
                  <PhoneCall className="h-3.5 w-3.5" strokeWidth={2} />
                  <span dir="ltr" className="font-mono text-[10.5px] tabular-nums">
                    {c.split('· ')[1]}
                  </span>
                </span>
                <span className="text-[10.5px] font-semibold">{c.split(' ·')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Hero({ onLogin }: HeroProps) {
  return (
    <div className="pb-4">
      {/* ================= HERO ================= */}
      <section className="grid grid-cols-1 items-center gap-12 pt-4 pb-10 lg:grid-cols-12 lg:gap-14 lg:pt-10 lg:pb-16">
        {/* Copy */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-[11.5px] font-semibold text-[var(--ink-2)] shadow-[0_1px_2px_rgba(12,20,36,0.04)]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--health)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--health)]" />
            </span>
            البوابة التعليمية والصحية الموحّدة
          </span>

          <h1 className="mt-6 text-[clamp(2.1rem,3.9vw,3.25rem)] font-bold leading-[1.32] text-[var(--ink)]">
            كل شؤون المدرسة
            <br />
            والرعاية الصحية
            <br />
            في مكان واحد.
          </h1>

          <p className="mt-6 max-w-xl text-[15.5px] leading-[1.95] text-[var(--ink-2)]">
            منصة عربية تجمع المتابعة الأكاديمية مع الملف الطبي بالرقم القومي وبطاقة الطوارئ{' '}
            <span dir="ltr" className="font-semibold text-[var(--ink)]">
              QR
            </span>{' '}
            عبر نظام صحة لينك — وصول آمن ودقيق لكل حساب.
          </p>

          {/* CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLogin}
              className="btn-primary h-13 rounded-xl px-8 py-3.5 text-[15px]"
            >
              <span>تسجيل الدخول</span>
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <a
              href="#features"
              className="btn-ghost h-13 rounded-xl px-5 py-3.5 text-[14px] font-semibold text-[var(--ink-2)] hover:text-[var(--ink)]"
            >
              استعرض المزايا
            </a>
          </div>

          {/* Trust row */}
          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5">
            {['دخول موحّد للأدوار الثلاثة', 'ملف طبي برقم قومي واحد', 'رمز QR جاهز للطوارئ'].map(
              (t) => (
                <li key={t} className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--ink-2)]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--health-soft)] text-[var(--health-deep)] ring-1 ring-[var(--health-line)]">
                    <Check className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                  {t}
                </li>
              ),
            )}
          </ul>
        </div>

        {/* Product mock */}
        <div className="animate-rise lg:col-span-6">
          <ProductMock />
        </div>
      </section>

      {/* ================= CAPABILITIES STRIP ================= */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] shadow-[0_1px_2px_rgba(12,20,36,0.04)] md:grid-cols-4">
        {CAPABILITIES.map((c) => (
          <div key={c.label} className="bg-[var(--surface)] px-5 py-5 text-center">
            <p
              dir="ltr"
              className="text-3xl font-bold tabular-nums leading-none text-[var(--ink)]"
            >
              {c.value}
            </p>
            <p className="mt-2 text-[13px] font-semibold text-[var(--ink)]">{c.label}</p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-3)]">{c.hint}</p>
          </div>
        ))}
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">المزايا</span>
          <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.3rem)] font-bold leading-snug text-[var(--ink)]">
            كل ما تحتاجه المدرسة — في واجهة واحدة هادئة
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-[var(--ink-2)]">
            من الدرجات والحضور إلى السجل الطبي وبطاقة الطوارئ، صُمّمت كل شاشة لتكون واضحة وسريعة.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className={`group rounded-2xl border bg-[var(--surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 ${
                  f.health
                    ? 'border-[var(--health-line)] shadow-[0_1px_2px_rgba(12,20,36,0.04)] hover:shadow-[0_16px_40px_-24px_rgba(5,150,105,0.35)]'
                    : 'border-[var(--line)] shadow-[0_1px_2px_rgba(12,20,36,0.04)] hover:shadow-[0_16px_40px_-24px_rgba(12,20,36,0.3)]'
                }`}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    f.health
                      ? 'bg-[var(--health-soft)] text-[var(--health-deep)] ring-1 ring-[var(--health-line)]'
                      : 'bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-[14.5px] font-bold text-[var(--ink)]">{f.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">كيف تعمل</span>
          <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.3rem)] font-bold leading-snug text-[var(--ink)]">
            ثلاث خطوات فقط
          </h2>
        </div>

        <div className="relative mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.n}
                className="relative rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_1px_2px_rgba(12,20,36,0.04)]"
              >
                <div className="flex items-center justify-between">
                  <span
                    dir="ltr"
                    className="font-mono text-[13px] font-semibold tabular-nums text-[var(--ink-3)]"
                  >
                    {s.n}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </span>
                </div>
                <h3 className="mt-4 text-[15px] font-bold text-[var(--ink)]">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  {s.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= EMERGENCY SHOWCASE ================= */}
      <section id="emergency" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_1px_2px_rgba(12,20,36,0.04)] md:p-10 lg:grid-cols-2 lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--emergency-soft)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--emergency-deep)] ring-1 ring-[var(--emergency-line)]">
              <HeartPulse className="h-3.5 w-3.5" strokeWidth={2.2} />
              صفحة الطوارئ
            </span>
            <h2 className="mt-5 text-[clamp(1.5rem,2.8vw,2.1rem)] font-bold leading-snug text-[var(--ink)]">
              مسح واحد… وتصلك بيانات الطوارئ كاملة
            </h2>
            <p className="mt-4 text-[15px] leading-[1.9] text-[var(--ink-2)]">
              رمز
              <span dir="ltr" className="mx-1.5 font-semibold text-[var(--ink)]">
                QR
              </span>
              يفتح صفحة مهيّأة للهاتف تعرض فصيلة الدم، تنبيهات الحساسية، والأدوية — مع أزرار اتصال
              كبيرة بجهات الطوارئ.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'قراءة واضحة تحت ضوء النهار وبدون تسجيل دخول',
                'أزرار اتصال فورية بأرقام ولي الأمر والإدارة',
                'تعليمات الإسعاف الأولي الخاصة بالطالب',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[14px] text-[var(--ink-2)]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--health-soft)] text-[var(--health-deep)] ring-1 ring-[var(--health-line)]">
                    <Check className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <EmergencyPhoneMock />
        </div>
      </section>

      {/* ================= SECURITY ================= */}
      <section id="security" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'وصول حسب الدور',
              text: 'كل دور يرى ما يخصّه فقط — لا بيانات مشتركة بين الأدوار.',
            },
            {
              icon: Lock,
              title: 'جلسات مؤمّنة',
              text: 'رموز دخول موقّعة وصلاحيات محدَّدة لكل جلسة استخدام.',
            },
            {
              icon: UserCheck,
              title: 'تفعيل إداري',
              text: 'حسابات المعلّمين تُراجَع وتُفعَّل من إدارة المدرسة قبل الدخول.',
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="flex items-start gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="text-[14px] font-bold text-[var(--ink)]">{s.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-2)]">{s.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="pt-16 md:pt-24">
        <div className="relative overflow-hidden rounded-3xl bg-[#0c1424] px-6 py-12 text-center shadow-[0_32px_64px_-32px_rgba(12,20,36,0.55)] md:px-12 md:py-16">
          <span
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[420px] -translate-x-1/2 rounded-full bg-[var(--health)]/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11.5px] font-semibold text-white/80">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              جاهز للبدء
            </span>
            <h2 className="mx-auto mt-5 max-w-xl text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-snug text-white">
              افتح بوابتك الموحّدة اليوم
            </h2>
            <p className="mx-auto mt-3.5 max-w-md text-[14.5px] leading-relaxed text-white/65">
              سجّل الدخول بدورك — طالب، معلّم، أو إدارة — وتابع كل شيء من مكان واحد.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-8 text-[15px] font-bold text-[var(--ink)] transition-all hover:bg-white/90 active:translate-y-px"
              >
                <span>تسجيل الدخول</span>
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              </button>
              <span className="text-[12.5px] font-medium text-white/50">
                دخول موحّد لجميع الحسابات المعتمدة
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
