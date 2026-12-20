'use client';

import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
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
import { DashboardShell, type ShellNavItem } from './DashboardShell';

interface Props {
  student: StudentProfile;
  onLogout: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

export type StudentTabId = 'overview' | 'grades' | 'attendance' | 'schedule' | 'announcements' | 'health';

const TABS: ShellNavItem[] = [
  { id: 'overview', label: 'نظرة عامة', desc: 'ملخص أدائك اليومي', icon: LayoutDashboard },
  { id: 'grades', label: 'الدرجات', desc: 'درجاتك واختباراتك', icon: GraduationCap },
  { id: 'attendance', label: 'الحضور', desc: 'سجل حضورك وغيابك', icon: ClipboardCheck },
  { id: 'schedule', label: 'الجدول', desc: 'جدول الحصص الأسبوعي', icon: CalendarDays },
  { id: 'announcements', label: 'الإعلانات', desc: 'إعلانات المدرسة والفصل', icon: Bell },
  { id: 'health', label: 'بطاقتي الصحية', desc: 'فصيلة الدم وبيانات الطوارئ', icon: HeartPulse, health: true },
];

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ط';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

export function StudentDashboard({ student, onLogout, theme, onToggleTheme }: Props) {
  const [tab, setTab] = useState<StudentTabId>('overview');
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function loadPortal() {
    setLoading(true);
    setError(null);
    void fetchPortal(student.ssn_encrypted, student.grade_level);
  }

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
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      }
    }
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
          await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [student.ssn_encrypted, student.grade_level]);

  return (
    <DashboardShell
      nav={TABS}
      active={tab}
      onNav={(id) => setTab(id as StudentTabId)}
      title="بوابة الطالب"
      user={{
        name: student.student_name_ar || 'عزيزي الطالب',
        role: gradeLabel(student.grade_level),
        sub: student.school_name || undefined,
        initials: getInitials(student.student_name_ar),
      }}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={onToggleTheme}
    >
      {/* Content */}
      {tab === 'health' ? (
        <div key="health" className="animate-tab-rise">
          <TabStudentHealth student={student} />
        </div>
      ) : loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="surface-card rounded-xl p-5">
                <div className="skel h-3 w-20" />
                <div className="skel mt-3 h-7 w-24" />
                <div className="skel mt-4 h-1 w-full" />
              </div>
            ))}
          </div>
          <div className="surface-card flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-2xl p-8">
            <RefreshCw className="h-6 w-6 animate-spin text-[var(--ink-3)]" strokeWidth={1.8} />
            <p className="text-[13px] font-medium text-[var(--ink-2)]">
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
              className="btn-primary h-10 rounded-xl px-4 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>إعادة المحاولة</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('health')}
              className="btn-health h-10 rounded-xl px-4 text-xs"
            >
              <HeartPulse className="h-3.5 w-3.5" strokeWidth={1.8} />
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
    </DashboardShell>
  );
}
