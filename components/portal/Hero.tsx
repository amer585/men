'use client';

import { useEffect, useRef, useState } from 'react';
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
  UserCheck,
  Users,
} from 'lucide-react';

interface HeroProps {
  onLogin: () => void;
}

const FEATURES = [
  { icon: GraduationCap, title: 'الدرجات', description: 'كل فصل وكل طالب — لحظة بلحظة.', health: false },
  { icon: ClipboardCheck, title: 'الحضور', description: 'تسجيل يومي بنقرة واحدة.', health: false },
  { icon: HeartPulse, title: 'الملف الطبي', description: 'فصيلة الدم والحساسية والأدوية.', health: true },
  { icon: QrCode, title: 'بطاقة QR', description: 'مسح واحد يفتح بيانات الطوارئ فوراً.', health: true },
  { icon: ShieldCheck, title: 'وصول حسب الدور', description: 'كل دور يرى ما يخصّه فقط.', health: false },
  { icon: UserCheck, title: 'تفعيل إداري', description: 'حسابات تُنشأ وتُراجع من الإدارة.', health: false },
];

const STEPS = [
  { n: '01', title: 'سجّل الدخول بدورك', description: 'طالب، معلّم، أو إدارة.', icon: Users },
  { n: '02', title: 'تابع من لوحتك', description: 'درجات وحضور وسجل طبي.', icon: BookOpen },
  { n: '03', title: 'امسح QR عند الطوارئ', description: 'بيانات فورية بلا تسجيل دخول.', icon: ScanLine },
];

const CAPABILITIES = [
  { value: 12, label: 'صفاً دراسياً' },
  { value: 8, label: 'فصائل دم' },
  { value: 14, label: 'رقماً قومياً' },
  { value: 3, label: 'أدوار' },
];

/* ------------------------------------------------------------------ */
/* Count-up number                                                     */
/* ------------------------------------------------------------------ */
function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? to
      : 0,
  );
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1100;
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / dur);
          setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);

  return (
    <span ref={ref} dir="ltr" className="tabular-nums">
      {n}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll reveal                                                       */
/* ------------------------------------------------------------------ */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in-view');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ------------------------------------------------------------------ */
/* Product preview mock — real UI                                      */
/* ------------------------------------------------------------------ */
function ProductMock() {
  return (
    <div
      className="surface-card overflow-hidden rounded-2xl"
      aria-label="معاينة لوحة تحكم إدارتنا الشاملة"
    >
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

        <div className="min-w-0 flex-1 bg-[var(--surface)] p-4 sm:p-5">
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
/* Phone mock for the emergency showcase                               */
/* ------------------------------------------------------------------ */
function EmergencyPhoneMock() {
  return (
    <div
      className="relative mx-auto w-full max-w-[290px] animate-float rounded-[2.2rem] border-[7px] border-[#1a2233] bg-[var(--surface)] p-3 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.7)]"
      aria-label="معاينة بطاقة الطوارئ على الهاتف"
    >
      <span
        className="absolute left-1/2 top-2.5 h-1.5 w-16 -translate-x-1/2 rounded-full bg-[#1a2233]"
        aria-hidden="true"
      />
      <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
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

          <div className="flex items-center gap-2 rounded-xl bg-[var(--emergency)] px-3 py-2.5 text-white">
            <HeartPulse className="h-4 w-4 shrink-0" strokeWidth={2} />
            <p className="text-[11.5px] font-bold leading-snug">حساسية شديدة: بنسلين</p>
          </div>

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
/* Bento image card                                                    */
/* ------------------------------------------------------------------ */
function BentoImageCard({
  img,
  icon: Icon,
  title,
  description,
  span,
}: {
  img: string;
  icon: typeof GraduationCap;
  title: string;
  description: string;
  span: string;
}) {
  return (
    <div className={`group relative min-h-[280px] overflow-hidden rounded-3xl ${span}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <span
        className="absolute inset-0 bg-gradient-to-t from-[#0a0e17] via-[#0a0e17]/50 to-[#0a0e17]/10"
        aria-hidden="true"
      />
      <div className="relative flex h-full flex-col justify-end p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-sm">
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <h3 className="mt-4 text-[17px] font-bold text-white">{title}</h3>
        <p className="mt-1.5 max-w-[36ch] text-[13px] leading-relaxed text-white/70">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function Hero({ onLogin }: HeroProps) {
  useReveal();

  return (
    <div>
      {/* ================= DARK HERO STAGE ================= */}
      <section className="hero-stage -mt-16 rounded-b-[2.5rem] pb-px">
        {/* aurora + grain */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[2.5rem]"
          aria-hidden="true"
        >
          <div className="hero-aurora hero-aurora-a" />
          <div className="hero-aurora hero-aurora-b" />
          <div className="hero-grain" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-0 pt-28 text-center md:pt-32">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[12px] font-semibold text-white/75 backdrop-blur-sm">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
            </span>
            البوابة التعليمية والصحية الموحّدة
          </span>

          <h1 className="mx-auto mt-7 max-w-[18ch] text-[clamp(2.35rem,5.5vw,4rem)] font-bold leading-[1.25] text-white">
            كل شؤون المدرسة
            <br />
            والرعاية الصحية
            <br />
            <span className="text-gradient">في مكان واحد.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-[16px] font-medium leading-relaxed text-white/60 md:text-[17.5px]">
            درجاتك وحضورك وملفك الطبي — بوصول واحد آمن.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onLogin}
              className="flex h-13 items-center justify-center gap-2.5 rounded-xl bg-white px-8 text-[15px] font-bold text-[#0c1424] shadow-[0_12px_40px_-14px_rgba(255,255,255,0.55)] transition-all hover:-translate-y-0.5 hover:bg-white/90 active:translate-y-0"
            >
              <span>تسجيل الدخول</span>
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <a
              href="#features"
              className="flex h-13 items-center justify-center rounded-xl border border-white/20 px-6 text-[14.5px] font-semibold text-white/85 transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.08]"
            >
              استعرض المزايا
            </a>
          </div>
        </div>

        {/* product mock — hangs over the stage edge */}
        <div className="relative z-10 mx-auto mb-[-96px] mt-14 w-full max-w-4xl px-4">
          <div className="hero-ring animate-float">
            <ProductMock />
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="mx-auto max-w-6xl px-4 pt-36 md:px-6 md:pt-40">
        <div className="reveal grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] shadow-[0_1px_2px_rgba(12,20,36,0.04)] md:grid-cols-4">
          {CAPABILITIES.map((c) => (
            <div key={c.label} className="bg-[var(--surface)] px-5 py-6 text-center">
              <p className="text-[clamp(2rem,4vw,2.75rem)] font-bold leading-none text-[var(--ink)]">
                <CountUp to={c.value} />
              </p>
              <p className="mt-2.5 text-[13px] font-semibold text-[var(--ink)]">{c.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= BENTO FEATURES ================= */}
      <section id="features" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-xl text-center">
            <span className="eyebrow">المزايا</span>
            <h2 className="mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-snug text-[var(--ink)]">
              كل ما تحتاجه المدرسة
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="reveal md:col-span-2 lg:col-span-2" style={{ transitionDelay: '0ms' }}>
              <BentoImageCard
                img="/bento-grades.jpg"
                icon={GraduationCap}
                title="الدرجات"
                description="كل فصل وكل طالب — لحظة بلحظة."
                span="h-full"
              />
            </div>
            <div className="reveal lg:col-span-1" style={{ transitionDelay: '70ms' }}>
              <div className="surface-card flex h-full min-h-[280px] flex-col rounded-3xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_-30px_rgba(12,20,36,0.35)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                  <ClipboardCheck className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-[16px] font-bold text-[var(--ink)]">الحضور</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  تسجيل يومي بنقرة واحدة.
                </p>
              </div>
            </div>
            <div className="reveal lg:col-span-1" style={{ transitionDelay: '140ms' }}>
              <BentoImageCard
                img="/bento-medical.jpg"
                icon={HeartPulse}
                title="الملف الطبي"
                description="فصيلة الدم والحساسية والأدوية."
                span="h-full"
              />
            </div>

            <div className="reveal lg:col-span-1" style={{ transitionDelay: '0ms' }}>
              <div className="surface-card flex h-full min-h-[280px] flex-col rounded-3xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_-30px_rgba(12,20,36,0.35)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-[16px] font-bold text-[var(--ink)]">وصول حسب الدور</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  كل دور يرى ما يخصّه فقط.
                </p>
              </div>
            </div>
            <div className="reveal md:col-span-1 lg:col-span-2" style={{ transitionDelay: '70ms' }}>
              <BentoImageCard
                img="/bento-qr.jpg"
                icon={QrCode}
                title="بطاقة QR"
                description="مسح واحد يفتح بيانات الطوارئ فوراً."
                span="h-full"
              />
            </div>
            <div className="reveal lg:col-span-1" style={{ transitionDelay: '140ms' }}>
              <div className="surface-card flex h-full min-h-[280px] flex-col rounded-3xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_-30px_rgba(12,20,36,0.35)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                  <UserCheck className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-[16px] font-bold text-[var(--ink)]">تفعيل إداري</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  حسابات تُنشأ وتُراجع من الإدارة.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-xl text-center">
            <span className="eyebrow">كيف تعمل</span>
            <h2 className="mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-snug text-[var(--ink)]">
              ثلاث خطوات فقط
            </h2>
          </div>

          <div className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            <span
              className="absolute inset-x-[16%] top-[40px] hidden border-t border-dashed border-[var(--line-strong)] md:block"
              aria-hidden="true"
            />
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.n}
                  className="reveal relative text-center"
                  style={{ transitionDelay: `${i * 90}ms` }}
                >
                  <span className="relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--surface)] shadow-[0_8px_30px_-16px_rgba(12,20,36,0.3)] ring-1 ring-[var(--line)]">
                    <Icon className="h-7 w-7 text-[var(--ink)]" strokeWidth={1.7} />
                  </span>
                  <p
                    dir="ltr"
                    className="text-gradient mt-4 font-mono text-[15px] font-bold tabular-nums"
                  >
                    {s.n}
                  </p>
                  <h3 className="mt-1.5 text-[16px] font-bold text-[var(--ink)]">{s.title}</h3>
                  <p className="mx-auto mt-1.5 max-w-[28ch] text-[13px] text-[var(--ink-2)]">
                    {s.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= EMERGENCY — DARK BAND ================= */}
      <section id="emergency" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="reveal relative overflow-hidden rounded-[2rem] bg-[#0a0e17]">
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="hero-aurora hero-aurora-a" />
              <div className="hero-aurora hero-aurora-b" />
              <div className="hero-grain" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/health-glow.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
            />

            <div className="relative grid items-center gap-10 p-8 md:p-12 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[var(--emergency)] px-3.5 py-1.5 text-[12px] font-bold text-white">
                  <HeartPulse className="h-3.5 w-3.5" strokeWidth={2.2} />
                  صفحة الطوارئ
                </span>
                <h2 className="mt-5 text-[clamp(1.6rem,3vw,2.3rem)] font-bold leading-snug text-white">
                  مسح واحد وتصلك كل بيانات الطوارئ
                </h2>
                <p className="mt-4 text-[15px] font-medium text-white/60">
                  فصيلة الدم، التنبيهات، والأدوية — مع أزرار اتصال فورية.
                </p>
                <ul className="mt-6 space-y-3">
                  {[
                    'قراءة واضحة تحت ضوء النهار',
                    'أزرار اتصال فورية',
                    'تعليمات الإسعاف الخاصة بالطالب',
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2.5 text-[14px] font-medium text-white/80">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34d399]/15 text-[#34d399] ring-1 ring-[#34d399]/40">
                        <Check className="h-3 w-3" strokeWidth={2.6} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <EmergencyPhoneMock />
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECURITY STRIP ================= */}
      <section id="security" className="scroll-mt-24 pt-16 md:pt-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="reveal surface-card grid divide-y divide-[var(--line)] overflow-hidden rounded-3xl md:grid-cols-3 md:divide-x md:divide-y-0">
            {[
              { icon: ShieldCheck, title: 'وصول حسب الدور', text: 'لا بيانات مشتركة بين الأدوار.' },
              { icon: Lock, title: 'جلسات مؤمّنة', text: 'رموز موقّعة وصلاحيات محدَّدة.' },
              { icon: UserCheck, title: 'تفعيل إداري', text: 'مراجعة قبل فتح الحساب.' },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="flex items-start gap-4 p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-bold text-[var(--ink)]">{s.title}</h3>
                    <p className="mt-1 text-[12.5px] text-[var(--ink-2)]">{s.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="pt-16 md:pt-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="reveal relative overflow-hidden rounded-[2rem] bg-[#0c1424] px-6 py-14 text-center shadow-[0_32px_64px_-32px_rgba(12,20,36,0.55)] md:px-12 md:py-16">
            <span className="gradient-bar absolute inset-x-0 top-0 h-1" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/cta-aurora.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <span
              className="pointer-events-none absolute inset-0 bg-[#0c1424]/55"
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-xl text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-snug text-white">
                افتح بوابتك الموحّدة اليوم
              </h2>
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={onLogin}
                  className="flex h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-8 text-[15px] font-bold text-[#0c1424] transition-all hover:-translate-y-0.5 hover:bg-white/90 active:translate-y-0"
                >
                  <span>تسجيل الدخول</span>
                  <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
