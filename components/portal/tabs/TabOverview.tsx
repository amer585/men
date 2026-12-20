'use client';

import {
  ArrowLeft,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  HeartPulse,
  IdCard,
  UserX,
} from 'lucide-react';
import type { StudentProfile, PortalData } from '@/lib/portalApi';
import type { StudentTabId } from '../StudentDashboard';

interface Props {
  student: StudentProfile;
  data: PortalData;
  setTab: (t: StudentTabId) => void;
}

export function TabOverview({ student, data, setTab }: Props) {
  const avg = data.average ? parseFloat(data.average) : 0;
  const att = data.attendanceStats;
  const totalAbsent = att.absent + att.excused;

  const stats = [
    {
      label: 'المعدل العام',
      value: data.average ? data.average : '—',
      suffix: data.average ? '/ 50' : '',
      icon: Award,
      pct: data.average ? (avg / 50) * 100 : 0,
      bar: 'bg-slate-900 dark:bg-slate-100',
    },
    {
      label: 'نسبة الحضور',
      value: `${att.percentage}%`,
      suffix: '',
      icon: CheckCircle2,
      pct: att.percentage,
      bar: 'bg-emerald-600 dark:bg-emerald-500',
    },
    {
      label: 'المواد الدراسية',
      value: String(data.grades.length),
      suffix: '',
      icon: BookOpen,
      pct: Math.min((data.grades.length / 10) * 100, 100),
      bar: 'bg-slate-700 dark:bg-slate-300',
    },
    {
      label: 'أيام الغياب',
      value: String(totalAbsent),
      suffix: att.total > 0 ? `/ ${att.total}` : '',
      icon: UserX,
      pct: att.total > 0 ? (totalAbsent / att.total) * 100 : 0,
      bar: totalAbsent > 5 ? 'bg-rose-600 dark:bg-rose-500' : 'bg-slate-400 dark:bg-slate-500',
    },
  ];

  const schoolRows = [
    { label: 'المدرسة', value: student.school_name || '—' },
    { label: 'الفصل', value: student.class_name || '—' },
    { label: 'الإدارة التعليمية', value: student.admin_zone || '—' },
    { label: 'كود المحافظة', value: student.gov_code || '—', mono: true },
    { label: 'الرقم التعريفي للطالب', value: student.ssn_encrypted, mono: true },
  ];

  const latestAnn = data.announcements[0];

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
                <Icon className="h-4 w-4 text-slate-400 dark:text-slate-500" strokeWidth={1.75} />
              </div>
              <div className="mt-2.5 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">
                  {s.value}
                </span>
                {s.suffix && (
                  <span className="text-xs font-medium tabular-nums text-slate-400" dir="ltr">
                    {s.suffix}
                  </span>
                )}
              </div>
              <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`animate-fill h-full rounded-full ${s.bar}`}
                  style={{ width: `${Math.min(Math.max(s.pct, 0), 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Health Passport Callout — surgical emerald accent */}
      <div className="surface-card flex flex-col items-start justify-between gap-4 rounded-2xl border-emerald-200/80 p-5 dark:border-emerald-900/60 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-500/10 dark:text-emerald-400">
            <HeartPulse className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">
              بطاقتك الصحية ورمز الطوارئ QR
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              اعرض فصيلة الدم، الحساسية، الأدوية، وبطاقة الطوارئ القابلة للطباعة من صحة لينك.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setTab('health')}
          className="btn-health inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
        >
          <span>فتح البطاقة الصحية</span>
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Two-Column Details & Actions */}
      <div className="grid gap-5 lg:grid-cols-5">
        {/* School Info Definition Card */}
        <section className="surface-card overflow-hidden rounded-2xl lg:col-span-3">
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <IdCard className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
              <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
                بيانات القيد المدرسي
              </h2>
            </div>
          </header>
          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {schoolRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 px-5 py-3 text-xs sm:text-sm"
              >
                <dt className="shrink-0 text-slate-500 dark:text-slate-400">{row.label}</dt>
                <dd
                  dir={row.mono ? 'ltr' : 'rtl'}
                  className={`truncate font-semibold text-slate-900 dark:text-slate-100 ${
                    row.mono ? 'font-mono tabular-nums tracking-wide' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Quick Navigation & Latest Announcement */}
        <div className="space-y-5 lg:col-span-2">
          <section className="surface-card overflow-hidden rounded-2xl">
            <header className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
              <h2 className="text-xs font-semibold text-slate-900 dark:text-white">وصول سريع</h2>
            </header>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <QuickLinkRow
                icon={Award}
                label="استعراض الدرجات"
                meta={`${data.grades.length} مواد`}
                onClick={() => setTab('grades')}
              />
              <QuickLinkRow
                icon={CalendarDays}
                label="الجدول الدراسي"
                meta="الحصص الأسبوعية"
                onClick={() => setTab('schedule')}
              />
              <QuickLinkRow
                icon={Bell}
                label="الإعلانات المدرسية"
                meta={`${data.announcements.length} إعلان`}
                onClick={() => setTab('announcements')}
              />
            </div>
          </section>

          {latestAnn && (
            <button
              type="button"
              onClick={() => setTab('announcements')}
              className="surface-card group block w-full rounded-2xl p-5 text-right transition hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      latestAnn.importance === 'high' ? 'bg-rose-500' : 'bg-slate-400 dark:bg-slate-500'
                    }`}
                  />
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    أحدث إعلان
                  </span>
                </div>
                <ArrowLeft
                  className="h-3.5 w-3.5 text-slate-400 transition group-hover:-translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                  strokeWidth={1.75}
                />
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-slate-950 dark:text-white">
                {latestAnn.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {latestAnn.content}
              </p>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickLinkRow({
  icon: Icon,
  label,
  meta,
  onClick,
}: {
  icon: typeof Award;
  label: string;
  meta: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 px-5 py-3.5 text-right transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
    >
      <Icon className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-slate-900 dark:group-hover:text-white" strokeWidth={1.75} />
      <span className="flex-1 text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
        {label}
      </span>
      <span className="text-[11px] tabular-nums text-slate-400">{meta}</span>
      <ArrowLeft
        className="h-3.5 w-3.5 text-slate-300 transition group-hover:-translate-x-0.5 group-hover:text-slate-600 dark:text-slate-600 dark:group-hover:text-slate-300"
        strokeWidth={1.75}
      />
    </button>
  );
}
