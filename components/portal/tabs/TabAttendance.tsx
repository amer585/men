'use client';

import { AlertTriangle, Check, Clock, FileCheck2, X } from 'lucide-react';
import type { PortalData } from '@/lib/portalApi';

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    dot: string;
    cell: string;
    badge: string;
    icon: typeof Check;
  }
> = {
  present: {
    label: 'حاضر',
    dot: 'bg-emerald-500',
    cell: 'border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-300',
    badge: 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-400',
    icon: Check,
  },
  absent: {
    label: 'غائب',
    dot: 'bg-rose-500',
    cell: 'border-rose-200/80 bg-rose-50/80 text-rose-800 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-300',
    badge: 'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-400',
    icon: X,
  },
  late: {
    label: 'متأخر',
    dot: 'bg-amber-500',
    cell: 'border-amber-200/80 bg-amber-50/80 text-amber-800 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-300',
    badge: 'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-400',
    icon: Clock,
  },
  excused: {
    label: 'بعذر',
    dot: 'bg-sky-500',
    cell: 'border-sky-200/80 bg-sky-50/80 text-sky-800 dark:border-sky-900/60 dark:bg-sky-500/10 dark:text-sky-300',
    badge: 'border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-500/10 dark:text-sky-400',
    icon: FileCheck2,
  },
};

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
    ];
    return `${days[d.getDay()]}، ${d.getDate()} ${months[d.getMonth()]}`;
  } catch {
    return iso;
  }
}

const WEEKDAYS = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
const MONTH_NAMES = [
  '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export function TabAttendance({ data }: { data: PortalData }) {
  const s = data.attendanceStats;
  const limit = data.absenceLimit;
  const absencePct = limit.limit > 0 ? (limit.used / limit.limit) * 100 : 0;
  const highAbsence = absencePct > 80;
  const circumference = 2 * Math.PI * 30;

  const byMonth: Record<string, { date: string; status: string; note: string | null }[]> = {};
  for (const a of data.attendance) {
    const key = a.date.slice(0, 7);
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(a);
  }

  const summary = [
    { key: 'present', label: 'حاضر', value: s.present, dot: 'bg-emerald-500' },
    { key: 'absent', label: 'غائب', value: s.absent, dot: 'bg-rose-500' },
    { key: 'late', label: 'متأخر', value: s.late, dot: 'bg-amber-500' },
    { key: 'excused', label: 'بعذر', value: s.excused, dot: 'bg-sky-500' },
  ];

  const monthEntries = Object.entries(byMonth);

  return (
    <div className="space-y-5">
      {/* Top Row: Rate + Absence Limit */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="surface-card flex items-center gap-5 rounded-2xl p-5 md:p-6">
          <div className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center">
            <svg className="h-[74px] w-[74px] -rotate-90" viewBox="0 0 74 74" aria-hidden="true">
              <circle
                cx="37"
                cy="37"
                r="30"
                fill="none"
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="5"
              />
              <circle
                cx="37"
                cy="37"
                r="30"
                fill="none"
                className="stroke-emerald-600 transition-all duration-700 dark:stroke-emerald-500"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${(Math.min(Math.max(s.percentage, 0), 100) / 100) * circumference} ${circumference}`}
              />
            </svg>
            <span className="absolute text-sm font-bold tabular-nums text-slate-950 dark:text-white">
              {s.percentage}%
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">نسبة الحضور الكلية</p>
            <p className="mt-1 text-lg font-bold text-slate-950 dark:text-white">
              {s.percentage >= 90 ? 'التزام ممتاز' : s.percentage >= 75 ? 'التزام جيد' : 'يحتاج متابعة'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              من إجمالي <span className="tabular-nums font-semibold">{s.total}</span> يوم دراسي مسجّل
            </p>
          </div>
        </section>

        <section
          className={`surface-card flex flex-col justify-center rounded-2xl p-5 md:p-6 ${
            highAbsence ? 'border-rose-200 dark:border-rose-900/70' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertTriangle
                className={`h-4 w-4 shrink-0 ${
                  highAbsence ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                }`}
                strokeWidth={1.75}
              />
              <div>
                <p className="text-sm font-bold text-slate-950 dark:text-white">حد الغياب المسموح</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums font-semibold">{limit.used}</span> من{' '}
                  <span className="tabular-nums">{limit.limit}</span> يوم بدون عذر
                </p>
              </div>
            </div>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                highAbsence
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-400'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {limit.remaining} متبقٍ
            </span>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`animate-fill h-full rounded-full ${
                highAbsence ? 'bg-rose-600 dark:bg-rose-500' : 'bg-slate-900 dark:bg-slate-100'
              }`}
              style={{ width: `${Math.min(absencePct, 100)}%` }}
            />
          </div>

          {highAbsence && (
            <p className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              تنبيه: اقتربت من الحد الأقصى المسموح به للغياب بدون عذر.
            </p>
          )}
        </section>
      </div>

      {/* Unified Summary Strip */}
      <section className="surface-card grid grid-cols-2 divide-y divide-slate-100 overflow-hidden rounded-2xl dark:divide-slate-800/80 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
        {summary.map((item) => (
          <div key={item.key} className="px-5 py-4 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className={`h-2 w-2 rounded-full ${item.dot}`} />
              <span>{item.label}</span>
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Calendar Grid */}
      {monthEntries.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              التقويم الشهري
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                  <span>{cfg.label}</span>
                </span>
              ))}
            </div>
          </div>

          <div className={`grid gap-4 ${monthEntries.length > 1 ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
            {monthEntries.map(([monthKey, days]) => {
              const [year, month] = monthKey.split('-').map(Number);
              const dayMap: Record<number, string> = {};
              for (const d of days) dayMap[parseInt(d.date.slice(8, 10), 10)] = d.status;
              const firstDay = new Date(year, month - 1, 1);
              const startCol = (firstDay.getDay() + 1) % 7;
              const daysInMonth = new Date(year, month, 0).getDate();

              return (
                <div key={monthKey} className="surface-card rounded-2xl p-5">
                  <div className="mb-3.5 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                      {MONTH_NAMES[month]} <span className="tabular-nums">{year}</span>
                    </h3>
                    <span className="text-[11px] tabular-nums text-slate-400">
                      {days.length} يوم مسجّل
                    </span>
                  </div>
                  <div className="mb-2 grid grid-cols-7 gap-1.5 text-center">
                    {WEEKDAYS.map((wd) => (
                      <div key={wd} className="text-[11px] font-medium text-slate-400">
                        {wd}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5" dir="rtl">
                    {Array.from({ length: startCol }).map((_, i) => (
                      <div key={`e${i}`} />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const day = i + 1;
                      const status = dayMap[day];
                      const cfg = status ? STATUS_CONFIG[status.toLowerCase()] : null;
                      return (
                        <div
                          key={day}
                          title={cfg ? `${day} ${MONTH_NAMES[month]}: ${cfg.label}` : undefined}
                          className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition ${
                            cfg
                              ? cfg.cell
                              : 'border-transparent bg-slate-50/80 text-slate-400 dark:bg-slate-800/30 dark:text-slate-600'
                          }`}
                        >
                          {day}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Detailed Log Hairline List */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
            سجل الحضور التفصيلي
          </h2>
          <span className="text-[11px] tabular-nums text-slate-400">
            أحدث {Math.min(data.attendance.length, 20)} سجل
          </span>
        </header>

        {data.attendance.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            لا توجد سجلات حضور حتى الآن.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {data.attendance.slice(0, 20).map((a, i) => {
              const cfg = STATUS_CONFIG[String(a.status).toLowerCase()] || STATUS_CONFIG.present;
              const Icon = cfg.icon;
              return (
                <div
                  key={`${a.date}-${i}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold tabular-nums text-slate-900 dark:text-white sm:text-sm">
                        {formatDate(a.date)}
                      </p>
                      {a.note && (
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {a.note}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${cfg.badge}`}
                  >
                    <Icon className="h-3 w-3" strokeWidth={2} />
                    <span>{cfg.label}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
