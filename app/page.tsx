'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Hero } from '@/components/portal/Hero';
import { Header } from '@/components/portal/Header';
import { Footer } from '@/components/portal/Footer';
import { UnifiedLogin, type LoginTab } from '@/components/portal/UnifiedLogin';
import { StudentDashboard } from '@/components/portal/StudentDashboard';
import { TeacherRegister } from '@/components/portal/TeacherRegister';
import { TeacherDashboard } from '@/components/portal/TeacherDashboard';
import { AdminRegister } from '@/components/portal/AdminRegister';
import { StaffDashboard } from '@/components/portal/StaffDashboard';
import type { StaffUser, StudentProfile, TeacherAccount } from '@/lib/portalApi';
import {
  clearHealthToken,
  clearStaffToken,
  clearStudentToken,
  clearTeacherToken,
  setStudentToken,
} from '@/lib/portalConfig';

type View =
  | 'landing'
  | 'login'
  | 'student'
  | 'teacher-register'
  | 'teacher'
  | 'staff'
  | 'admin-register';

type Theme = 'light' | 'dark';

const STUDENT_KEY = 'intlaqa_student';
const TEACHER_KEY = 'intlaqa_teacher_account';
const STAFF_KEY = 'intlaqa_staff_user';
const THEME_KEY = 'idaratuna_theme';

function safeLoad<T>(key: string, validate: (v: Record<string, unknown>) => boolean): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && validate(parsed as Record<string, unknown>)
      ? (parsed as T)
      : null;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [teacher, setTeacher] = useState<TeacherAccount | null>(null);
  const [staff, setStaff] = useState<StaffUser | null>(null);
  const [view, setView] = useState<View>('landing');
  const [loginTab, setLoginTab] = useState<LoginTab>('student');
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_KEY);
    const nextTheme: Theme = savedTheme === 'dark' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');

    const savedStudent = safeLoad<StudentProfile>(
      STUDENT_KEY,
      (p) => Boolean(p.ssn_encrypted && p.grade_level),
    );
    const savedTeacher = safeLoad<TeacherAccount>(
      TEACHER_KEY,
      (p) => Boolean(p.id && p.email),
    );

    let savedStaff: StaffUser | null = null;
    try {
      const rawStaff = window.localStorage.getItem(STAFF_KEY);
      if (rawStaff) {
        const parsed = JSON.parse(rawStaff) as Partial<StaffUser> | null;
        if (parsed && (parsed.role === 'nurse' || parsed.role === 'health_admin')) {
          window.localStorage.removeItem(STAFF_KEY);
          clearStaffToken();
          clearHealthToken();
        } else if (parsed && typeof parsed.role === 'string' && parsed.role.length > 0) {
          savedStaff = parsed as StaffUser;
        }
      }
    } catch {
      try {
        window.localStorage.removeItem(STAFF_KEY);
      } catch {
        /* ignore */
      }
    }

    setStudent(savedStudent);
    setTeacher(savedTeacher);
    setStaff(savedStaff);

    if (savedStudent) setView('student');
    else if (savedTeacher) setView('teacher');
    else if (savedStaff) setView('staff');
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme, hydrated]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [view]);

  // Footer deep links: land on the public view, then scroll / open the right login tab.
  useEffect(() => {
    function handleHash() {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      if (hash.startsWith('login-')) {
        const tab = hash.replace('login-', '') as LoginTab;
        if (tab === 'student' || tab === 'teacher' || tab === 'staff') {
          openLogin(tab);
          window.history.replaceState(null, '', window.location.pathname);
        }
        return;
      }
      setView('landing');
      window.history.replaceState(null, '', window.location.pathname);
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openLogin(tab: LoginTab = 'student') {
    setLoginTab(tab);
    setView('login');
  }

  function onStudentLogin(profile: StudentProfile, token?: string) {
    try {
      window.localStorage.setItem(STUDENT_KEY, JSON.stringify(profile));
    } catch {
      /* ignore */
    }
    if (token) setStudentToken(token);
    setStudent(profile);
    setView('student');
  }

  function logoutStudent() {
    try {
      window.localStorage.removeItem(STUDENT_KEY);
    } catch {
      /* ignore */
    }
    clearStudentToken();
    setStudent(null);
    setView('landing');
  }

  function onTeacherLogin(account: TeacherAccount) {
    try {
      window.localStorage.setItem(TEACHER_KEY, JSON.stringify(account));
    } catch {
      /* ignore */
    }
    setTeacher(account);
    setView('teacher');
  }

  function logoutTeacher() {
    try {
      window.localStorage.removeItem(TEACHER_KEY);
    } catch {
      /* ignore */
    }
    clearTeacherToken();
    setTeacher(null);
    setView('landing');
  }

  function onStaffLogin(user: StaffUser) {
    try {
      window.localStorage.setItem(STAFF_KEY, JSON.stringify(user));
    } catch {
      /* ignore */
    }
    setStaff(user);
    setView('staff');
  }

  function logoutStaff() {
    try {
      window.localStorage.removeItem(STAFF_KEY);
    } catch {
      /* ignore */
    }
    clearStaffToken();
    clearHealthToken();
    setStaff(null);
    setView('landing');
  }

  const identity =
    view === 'student'
      ? student?.student_name_ar
      : view === 'teacher'
        ? teacher?.name
        : view === 'staff'
          ? staff?.teacher_name_ar || staff?.name
          : undefined;

  const roleBadge =
    view === 'student'
      ? 'طالب'
      : view === 'teacher'
        ? 'معلّم'
        : view === 'staff'
          ? 'إدارة'
          : undefined;

  let body: ReactNode;
  if (!hydrated) {
    body = (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900 dark:border-slate-800 dark:border-t-slate-100" />
      </div>
    );
  } else if (view === 'login') {
    body = (
      <UnifiedLogin
        initialTab={loginTab}
        onStudentSuccess={onStudentLogin}
        onTeacherSuccess={onTeacherLogin}
        onStaffSuccess={onStaffLogin}
        onTeacherRegister={() => setView('teacher-register')}
        onAdminRegister={() => setView('admin-register')}
        onBack={() => setView('landing')}
      />
    );
  } else if (view === 'student' && student) {
    body = (
      <StudentDashboard
        student={student}
        onLogout={logoutStudent}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />
    );
  } else if (view === 'teacher-register') {
    body = (
      <TeacherRegister
        onBack={() => setView('landing')}
        onGoLogin={() => openLogin('teacher')}
      />
    );
  } else if (view === 'teacher' && teacher) {
    body = (
      <TeacherDashboard
        account={teacher}
        onLogout={logoutTeacher}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />
    );
  } else if (view === 'admin-register') {
    body = (
      <AdminRegister
        onBack={() => setView('landing')}
        onGoLogin={() => openLogin('staff')}
      />
    );
  } else if (view === 'staff' && staff) {
    body = (
      <StaffDashboard
        user={staff}
        onLogout={logoutStaff}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />
    );
  } else {
    body = <Hero onLogin={() => openLogin('student')} />;
  }

  // Dashboards render their own app shell (sidebar + topbar).
  const isDashboardView = view === 'student' || view === 'teacher' || view === 'staff';

  return (
    <div className="portal-backdrop flex min-h-screen flex-col">
      {!isDashboardView && (
        <Header
          view={view}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onHome={() =>
            student
              ? setView('student')
              : teacher
                ? setView('teacher')
                : staff
                  ? setView('staff')
                  : setView('landing')
          }
          onLogin={() => openLogin('student')}
          identity={identity}
          roleBadge={roleBadge}
        />
      )}
      <main
        className={
          isDashboardView
            ? 'flex-1'
            : 'mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-6 md:py-10'
        }
      >
        {body}
      </main>
      {!isDashboardView && <Footer />}
    </div>
  );
}
