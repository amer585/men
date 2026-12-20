'use client';

import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { getStudentPortal, type StudentProfile, type PortalData } from '@/lib/portalApi';
import { gradeLabel } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';
import { TabOverview } from './tabs/TabOverview';
import { TabGrades } from './tabs/TabGrades';
import { TabAttendance } from './tabs/TabAttendance';
import { TabSchedule } from './tabs/TabSchedule';
import { TabAnnouncements } from './tabs/TabAnnouncements';
import { TabStudentHealth } from './tabs/TabStudentHealth';

interface Props {
  student: StudentProfile;
  onLogout: () => void;
}

export type StudentTabId = 'overview' | 'grades' | 'attendance' | 'schedule' | 'announcements' | 'health';

const TABS: { id: StudentTabId; label: string; icon: typeof LayoutDashboard; health?: boolean }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'grades', label: 'الدرجات', icon: GraduationCap },
  { id: 'attendance', label: 'الحضور', icon: ClipboardCheck },
  { id: 'schedule', label: 'الجدول', icon: CalendarDays },
  { id: 'announcements', label: 'الإعلانات', icon: Bell },
  { id: 'health', label: 'بطاقتي الصحية', icon: HeartPulse, health: true },
];

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ط';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

export function StudentDashboard({ student, onLogout }: Props) {
  const [tab, setTab] = useState<StudentTabId>('overview');
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchPortal(ssn: string, grade: number, isCancelled?: () => boolean) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const d = await getStudentPortal(ssn, grade);
        if (isCancelled?.()) return;
        setData(d);
        setError(null);
        setLoading(false);
        return;
      } catch (e) {
        if (attempt === 2) {
          if (isCancelled?.()) return;
          setError(e instanceof Error ? e.message : 'فشل تحميل بيانات الطالب.');
          setLoading(false);
          return;
        }
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }

  function loadPortal() {
    setLoading(true);
    setError(null);
    void fetchPortal(student.ssn_encrypted, student.grade_level);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const d = await getStudentPortal(student.ssn_encrypted, student.grade_level);
          if (cancelled) return;
          setData(d);
          setError(null);
          setLoading(false);
          return;
        } catch (e) {
          if (attempt === 2) {
            if (cancelled) return;
            setError(e instanceof Error ? e.message : 'فشل تحميل بيانات الطالب.');
            setLoading(false);
            return;
          }
          await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [student.ssn_encrypted, student.grade_level]);

  return (
    <div className="animate-rise space-y-6">
      {/* Executive Identity Header */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100">
              {getInitials(student.student_name_ar)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  بوابة الطالب
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400" dir="ltr">
                  {student.ssn_encrypted}
                </span>
              </div>
              <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white md:text-2xl">
                {student.student_name_ar || 'عزيزي الطالب'}
              </h1>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {gradeLabel(student.grade_level)}
                {student.school_name ? ` · ${student.school_name}` : ''}
                {student.class_name ? ` · فصل ${student.class_name}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="no-print inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 sm:self-center"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>خروج</span>
          </button>
        </div>

        {/* Minimal Underline Tab Bar */}
        <nav
          aria-label="أقسام بوابة الطالب"
          className="no-print overflow-x-auto border-t border-slate-200/80 px-3 dark:border-slate-800 md:px-5"
        >
          <div className="flex min-w-max items-center gap-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-semibold transition sm:text-[13px] ${
                    active
                      ? t.health
                        ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                        : 'border-slate-900 text-slate-950 dark:border-white dark:text-white'
                      : t.health
                        ? 'border-transparent text-emerald-700/80 hover:border-emerald-200 hover:text-emerald-700 dark:text-emerald-400/80 dark:hover:border-emerald-800 dark:hover:text-emerald-300'
                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.75} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      {/* Content */}
      {tab === 'health' ? (
        <div key="health" className="animate-tab-rise">
          <TabStudentHealth student={student} />
        </div>
      ) : loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="surface-card rounded-2xl p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-7 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-4 h-1 w-full animate-pulse rounded-full bg-slate-100 dark:bg-slate-800/70" />
              </div>
            ))}
          </div>
          <div className="surface-card flex min-h-[180px] flex-col items-center justify-center gap-2.5 rounded-2xl p-8">
            <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              جارٍ تحميل بياناتك الدراسية…
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="surface-card space-y-5 rounded-2xl p-6 text-center md:p-8">
          <NoticeBanner kind="error" message={error} />
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadPortal()}
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>إعادة المحاولة</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('health')}
              className="btn-health inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <HeartPulse className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>فتح بطاقتي الصحية</span>
            </button>
          </div>
        </div>
      ) : data ? (
        <div key={tab} className="animate-tab-rise">
          {tab === 'overview' && <TabOverview student={student} data={data} setTab={setTab} />}
          {tab === 'grades' && <TabGrades data={data} />}
          {tab === 'attendance' && <TabAttendance data={data} />}
          {tab === 'schedule' && <TabSchedule data={data} />}
          {tab === 'announcements' && <TabAnnouncements data={data} />}
        </div>
      ) : null}
    </div>
  );
}
