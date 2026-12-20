'use client';

import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BookOpen, Table2, TrendingUp } from 'lucide-react';
import type { PortalData } from '@/lib/portalApi';

const CHART_COLORS = [
  '#2563eb',
  '#059669',
  '#7c3aed',
  '#0891b2',
  '#d97706',
  '#e11d48',
  '#64748b',
];

function gradeMeta(value: number): { label: string; text: string; bar: string; badge: string } {
  if (value >= 45) {
    return {
      label: 'ممتاز',
      text: 'text-emerald-700 dark:text-emerald-400',
      bar: 'bg-emerald-600 dark:bg-emerald-500',
      badge: 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-400',
    };
  }
  if (value >= 38) {
    return {
      label: 'جيد جداً',
      text: 'text-slate-900 dark:text-white',
      bar: 'bg-slate-800 dark:bg-slate-200',
      badge: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };
  }
  if (value >= 25) {
    return {
      label: 'مقبول',
      text: 'text-amber-700 dark:text-amber-400',
      bar: 'bg-amber-500',
      badge: 'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-400',
    };
  }
  return {
    label: 'يحتاج متابعة',
    text: 'text-rose-700 dark:text-rose-400',
    bar: 'bg-rose-600 dark:bg-rose-500',
    badge: 'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-400',
  };
}

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      dir="rtl"
      className="min-w-[160px] rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95"
    >
      <p className="mb-2 border-b border-slate-100 pb-1.5 font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
        {label}
      </p>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-950 dark:text-white" dir="ltr">
              {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TabGrades({ data }: { data: PortalData }) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const subjects = Object.keys(data.weeklyAssessments || {});

  const maxWeek = Math.max(
    0,
    ...subjects.flatMap((s) => (data.weeklyAssessments[s] || []).map((w) => w.week)),
  );
  const chartData = Array.from({ length: maxWeek }, (_, i) => {
    const week = i + 1;
    const row: Record<string, number | string> = { week: `أسبوع ${week}` };
    for (const subj of subjects) {
      const wa = (data.weeklyAssessments[subj] || []).find((w) => w.week === week);
      if (wa) row[subj] = wa.score;
    }
    return row;
  });

  const avgNum = data.average ? parseFloat(data.average) : 0;
  const avgPct = Math.round((avgNum / 50) * 100);
  const circumference = 2 * Math.PI * 26;

  return (
    <div className="space-y-5">
      {/* Average Summary */}
      {data.average && (
        <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 md:p-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">المعدل العام التراكمي</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">
                {data.average}
              </span>
              <span className="text-sm font-medium tabular-nums text-slate-400" dir="ltr">
                / 50
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              بناءً على <span className="tabular-nums font-semibold text-slate-700 dark:text-slate-300">{data.grades.length}</span> مواد مسجّلة
            </p>
          </div>
          <div className="relative flex h-16 w-16 items-center justify-center">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="4.5"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                className="stroke-slate-900 transition-all duration-700 dark:stroke-slate-100"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={`${(Math.min(avgPct, 100) / 100) * circumference} ${circumference}`}
              />
            </svg>
            <span className="absolute text-xs font-bold tabular-nums text-slate-950 dark:text-white">
              {avgPct}%
            </span>
          </div>
        </section>
      )}

      {/* Weekly Assessments Chart / Table */}
      {subjects.length > 0 && (
        <section className="surface-card overflow-hidden rounded-2xl">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
            <div>
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                التقييمات الأسبوعية
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                تطور مستوى الأداء الأسبوعي عبر المواد
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/60">
              <button
                type="button"
                onClick={() => setViewMode('chart')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'chart'
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>رسم بياني</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>جدول</span>
              </button>
            </div>
          </header>

          {viewMode === 'chart' ? (
            <div className="p-5">
              <div className="h-72 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
                    <CartesianGrid
                      vertical={false}
                      stroke="#94a3b8"
                      strokeOpacity={0.22}
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="week"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      dy={8}
                    />
                    <YAxis
                      domain={[0, 10]}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ stroke: '#94a3b8', strokeOpacity: 0.35, strokeWidth: 1 }}
                      content={<CustomTooltip />}
                    />
                    {subjects.map((subj, i) => (
                      <Line
                        key={subj}
                        type="monotone"
                        dataKey={subj}
                        stroke={CHART_COLORS[i % CHART_COLORS.length]}
                        strokeWidth={2}
                        dot={{ r: 2.5, strokeWidth: 0, fill: CHART_COLORS[i % CHART_COLORS.length] }}
                        activeDot={{ r: 4.5, strokeWidth: 2, stroke: '#ffffff' }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Clean Legend */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                {subjects.map((subj, i) => (
                  <span
                    key={subj}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                    <span>{subj}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto" dir="rtl">
              <table className="w-full min-w-[560px] text-right text-xs">
                <thead className="bg-slate-50/80 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
                  <tr className="border-b border-slate-200/80 dark:border-slate-800">
                    <th className="sticky right-0 bg-slate-50 px-4 py-3 font-semibold dark:bg-slate-800/80">
                      المادة
                    </th>
                    {Array.from({ length: maxWeek }, (_, i) => (
                      <th key={i} className="px-3 py-3 text-center font-semibold tabular-nums">
                        أسبوع {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {subjects.map((subj) => (
                    <tr
                      key={subj}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <td className="sticky right-0 bg-white px-4 py-3 font-semibold text-slate-900 dark:bg-[#111622] dark:text-white">
                        {subj}
                      </td>
                      {Array.from({ length: maxWeek }, (_, i) => {
                        const wa = (data.weeklyAssessments[subj] || []).find((w) => w.week === i + 1);
                        return (
                          <td
                            key={i}
                            dir="ltr"
                            className="px-3 py-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300"
                          >
                            {wa ? wa.score.toFixed(1) : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Final Grades Hairline Table Card */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">الدرجات النهائية</h2>
          </div>
          <span className="text-xs tabular-nums text-slate-400">من 50</span>
        </header>

        {data.grades.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            لا توجد درجات مسجّلة حتى الآن.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {data.grades.map((g) => {
              const val = parseFloat(g.grade_value);
              const numVal = Number.isNaN(val) ? 0 : val;
              const pct = Math.min(Math.max((numVal / 50) * 100, 0), 100);
              const meta = gradeMeta(numVal);
              return (
                <div
                  key={g.subject_name}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30 sm:grid-cols-12"
                >
                  <div className="flex items-center justify-between gap-2 sm:col-span-5 sm:justify-start">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {g.subject_name}
                    </span>
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="sm:col-span-5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`animate-fill h-full rounded-full ${meta.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-baseline justify-end gap-1 sm:col-span-2" dir="ltr">
                    <span className={`font-mono text-base font-bold tabular-nums ${meta.text}`}>
                      {g.grade_value}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-400">/ 50</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
