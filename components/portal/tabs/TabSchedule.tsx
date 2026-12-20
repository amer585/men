'use client';

import { CalendarX } from 'lucide-react';
import type { PortalData } from '@/lib/portalApi';

const DAY_ORDER = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

const SUBJECT_DOTS: Record<string, string> = {
  'اللغة العربية': 'bg-blue-500',
  'اللغة الإنجليزية': 'bg-indigo-500',
  'الرياضيات': 'bg-violet-500',
  'العلوم': 'bg-emerald-500',
  'الدراسات الاجتماعية': 'bg-amber-500',
  'التربية الدينية': 'bg-teal-500',
  'الحاسب الآلي': 'bg-sky-500',
};

function subjectDot(s: string) {
  return SUBJECT_DOTS[s] || 'bg-slate-400';
}

export function TabSchedule({ data }: { data: PortalData }) {
  const days = Object.keys(data.schedule).sort((a, b) => {
    const ia = DAY_ORDER.indexOf(a);
    const ib = DAY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  if (days.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center gap-2.5 rounded-2xl px-6 py-16 text-center">
        <CalendarX className="h-8 w-8 text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          لا يوجد جدول دراسي متاح حالياً
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          سيظهر جدول الحصص الأسبوعية هنا فور اعتماده من المدرسة.
        </p>
      </div>
    );
  }

  const allPeriods = Array.from(
    new Set(days.flatMap((d) => (data.schedule[d] || []).map((p) => p.period))),
  ).sort((a, b) => a - b);

  const lookup: Record<string, (typeof data.schedule)[string][0]> = {};
  for (const day of days) {
    for (const item of data.schedule[day] || []) {
      lookup[`${day}-${item.period}`] = item;
    }
  }

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
        <div>
          <h2 className="text-sm font-bold text-slate-950 dark:text-white">الجدول الدراسي الأسبوعي</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums font-semibold">{allPeriods.length}</span> حصص يومياً على مدار{' '}
            <span className="tabular-nums font-semibold">{days.length}</span> أيام
          </p>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-right">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-800/40">
              <th className="sticky right-0 z-10 w-28 border-l border-slate-200/80 bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
                الحصة / الوقت
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  className="border-l border-slate-200/60 px-3 py-3 text-center text-xs font-semibold text-slate-800 last:border-l-0 dark:border-slate-800/70 dark:text-slate-200"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {allPeriods.map((period) => {
              const firstItem = days.map((d) => lookup[`${d}-${period}`]).find(Boolean);
              return (
                <tr key={period}>
                  <td className="sticky right-0 z-10 border-l border-slate-200/80 bg-white px-3 py-3.5 text-center dark:border-slate-800 dark:bg-[#111622]">
                    <div
                      dir="ltr"
                      className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white"
                    >
                      {firstItem?.start_time || '—'}
                    </div>
                    <div className="mt-0.5 text-[10px] font-medium text-slate-400">
                      حصة <span className="tabular-nums">{period}</span>
                    </div>
                  </td>
                  {days.map((day) => {
                    const item = lookup[`${day}-${period}`];
                    if (!item) {
                      return (
                        <td
                          key={day}
                          className="border-l border-slate-100 bg-slate-50/40 p-2 text-center text-[11px] text-slate-300 last:border-l-0 dark:border-slate-800/60 dark:bg-slate-900/20 dark:text-slate-700"
                        >
                          —
                        </td>
                      );
                    }
                    return (
                      <td
                        key={day}
                        className="border-l border-slate-100 p-2.5 align-top transition last:border-l-0 hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/30"
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${subjectDot(item.subject_name)}`}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                              {item.subject_name}
                            </div>
                            {item.teacher_name && (
                              <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                {item.teacher_name}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
