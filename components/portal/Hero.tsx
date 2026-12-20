'use client';

import {
  ArrowLeft,
  CalendarCheck2,
  ClipboardList,
  Clock,
  GraduationCap,
  HeartPulse,
  IdCard,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface HeroProps {
  onLogin: () => void;
}

const FEATURES = [
  {
    icon: GraduationCap,
    title: 'إدارة دراسية متكاملة',
    description: 'الدرجات وسجل الحضور والجدول الدراسي لجميع الصفوف ضمن واجهة هادئة ومنظمة.',
    iconClass: 'text-slate-700 dark:text-slate-200',
  },
  {
    icon: HeartPulse,
    title: 'ملف طبي بالرقم القومي',
    description: 'ربط مباشر مع نظام صحة لينك للاطلاع الآمن على البيانات الصحية وحالات الطوارئ.',
    iconClass: 'text-[#059669] dark:text-emerald-400',
  },
  {
    icon: ShieldCheck,
    title: 'وصول موحّد حسب الصلاحية',
    description: 'صفحة تسجيل دخول واحدة توجّه كل مستخدم تلقائيًا إلى لوحة العمل المخصصة لدوره.',
    iconClass: 'text-slate-700 dark:text-slate-200',
  },
];

const ACADEMIC_ROWS = [
  { icon: ClipboardList, label: 'الدرجات والتقييمات', barWidth: 'w-20' },
  { icon: CalendarCheck2, label: 'الحضور والغياب', barWidth: 'w-16' },
  { icon: Clock, label: 'الجدول الدراسي', barWidth: 'w-12' },
];

export function Hero({ onLogin }: HeroProps) {
  return (
    <section className="animate-rise py-6 md:py-14 lg:py-16">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Editorial copy + single primary CTA */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
            <span>البوابة التعليمية والصحية الموحّدة</span>
          </div>

          <h1 className="mt-4 text-[clamp(2rem,4.1vw,3.35rem)] font-extrabold leading-[1.18] tracking-tight text-slate-900 dark:text-slate-50">
            كل شؤون المدرسة
            <br />
            <span className="text-slate-500 dark:text-slate-400">والرعاية الصحية في مكان واحد.</span>
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-[1.85] text-slate-600 md:text-base dark:text-slate-400">
            منصة عربية هادئة تجمع المتابعة الأكاديمية مع الملف الطبي بالرقم القومي وبطاقة الطوارئ{' '}
            <span dir="ltr" className="font-semibold text-slate-800 dark:text-slate-200">
              QR
            </span>{' '}
            عبر نظام صحة لينك — بوصول آمن ودقيق لكل حساب.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLogin}
              className="btn-primary inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-7 text-[15px] font-semibold"
            >
              <span>تسجيل الدخول</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              دخول موحّد لجميع الحسابات المعتمدة
            </span>
          </div>
        </div>

        {/* Sleek static product preview bento — zero fake stats, zero emojis */}
        <div className="lg:col-span-6" aria-label="معاينة مكونات منصة إدارتنا الشاملة وصحة لينك">
          <div className="surface-card overflow-hidden rounded-2xl">
            {/* Minimal frame header */}
            <div className="flex items-center justify-between border-b border-[#e6e8ec] px-4 py-3 sm:px-5 dark:border-[#1f2937]">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                <HeartPulse className="h-3.5 w-3.5 text-[#059669]" />
                <span>إدارتنا الشاملة · صحة لينك</span>
              </div>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                معاينة البنية
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-12 sm:p-5">
              {/* Medical Record by National ID */}
              <div className="surface-subtle rounded-xl p-4 sm:col-span-12">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200/70 bg-emerald-50 text-[#059669] dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                      <IdCard className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold text-slate-900 dark:text-slate-50">
                        الملف الطبي بالرقم القومي
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        بحث فوري وموثّق في السجل الصحي الموحّد
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#059669] dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <ShieldCheck className="h-3 w-3" />
                    <span>موثّق</span>
                  </span>
                </div>

                {/* Conceptual lookup field (no fake ID number) */}
                <div className="mt-3.5 flex items-center justify-between gap-3 rounded-lg border border-[#e6e8ec] bg-white px-3 py-2.5 dark:border-[#1f2937] dark:bg-[#111622]">
                  <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                    <Search className="h-3.5 w-3.5 shrink-0" />
                    <span>الرقم القومي (<span className="tabular-nums">14</span> رقمًا)</span>
                  </div>
                  <span className="h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  <span className="rounded-md border border-[#e6e8ec] bg-white px-2.5 py-1 dark:border-[#1f2937] dark:bg-[#111622]">
                    فصيلة الدم
                  </span>
                  <span className="rounded-md border border-[#e6e8ec] bg-white px-2.5 py-1 dark:border-[#1f2937] dark:bg-[#111622]">
                    الحساسية
                  </span>
                  <span className="rounded-md border border-[#e6e8ec] bg-white px-2.5 py-1 dark:border-[#1f2937] dark:bg-[#111622]">
                    الأمراض المزمنة
                  </span>
                </div>
              </div>

              {/* Academics card */}
              <div className="surface-subtle flex flex-col justify-between rounded-xl p-4 sm:col-span-7">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e6e8ec] bg-white text-slate-700 dark:border-[#1f2937] dark:bg-[#111622] dark:text-slate-200">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <p className="text-[13px] font-bold text-slate-900 dark:text-slate-50">
                    المتابعة الأكاديمية
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  {ACADEMIC_ROWS.map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#e6e8ec] bg-white px-3 py-2 dark:border-[#1f2937] dark:bg-[#111622]"
                      >
                        <span className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <Icon className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          <span>{row.label}</span>
                        </span>
                        <span
                          className={`h-1.5 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700 ${row.barWidth}`}
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Instant QR Emergency Card */}
              <div className="surface-subtle flex flex-col items-center justify-between rounded-xl p-4 text-center sm:col-span-5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-50">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48]" aria-hidden="true" />
                  <span>بطاقة الطوارئ QR</span>
                </div>

                <div className="my-3 flex items-center justify-center rounded-xl border border-[#e6e8ec] bg-white p-3.5 dark:border-[#2a3446]">
                  <QrCode className="h-14 w-14 stroke-[1.5] text-slate-900" aria-hidden="true" />
                </div>

                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    وصول فوري عند المسح
                  </p>
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    بيانات الطوارئ · جهات الاتصال
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal 3-column feature strip */}
      <div className="mt-14 border-t border-[#e6e8ec] pt-8 md:mt-20 md:pt-10 dark:border-[#1f2937]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex flex-col gap-2.5">
                <Icon className={`h-5 w-5 ${feature.iconClass}`} strokeWidth={1.75} />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  {feature.title}
                </h2>
                <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
