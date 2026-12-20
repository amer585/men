'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  ACTION_TYPES,
  ApiError,
  checkTeacherVerification,
  logAction,
  staffLogin,
  studentLogin,
  teacherLogin,
  type StaffUser,
  type StudentProfile,
  type TeacherAccount,
} from '@/lib/portalApi';
import { setStaffToken, setStudentToken, setTeacherToken } from '@/lib/portalConfig';
import { GRADE_LABELS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

export type LoginTab = 'student' | 'teacher' | 'staff';

interface UnifiedLoginProps {
  initialTab?: LoginTab;
  onStudentSuccess: (profile: StudentProfile, token?: string) => void;
  onTeacherSuccess: (account: TeacherAccount) => void;
  onStaffSuccess: (user: StaffUser) => void;
  onTeacherRegister: () => void;
  onAdminRegister: () => void;
  onBack: () => void;
}

const TABS: Array<{
  id: LoginTab;
  label: string;
  subtitle: string;
  icon: typeof GraduationCap;
}> = [
  {
    id: 'student',
    label: 'طالب',
    subtitle: 'أدخل الرقم القومي والصف الدراسي لعرض درجاتك وبطاقتك الصحية',
    icon: GraduationCap,
  },
  {
    id: 'teacher',
    label: 'معلّم',
    subtitle: 'سجّل دخولك لمتابعة طلابك والدرجات والسجل الطبي',
    icon: BookOpen,
  },
  {
    id: 'staff',
    label: 'إدارة',
    subtitle: 'بوابة إدارة المدرسة والإشراف ومتابعة السجلات الأكاديمية والطبية',
    icon: ShieldCheck,
  },
];

export function UnifiedLogin({
  initialTab = 'student',
  onStudentSuccess,
  onTeacherSuccess,
  onStaffSuccess,
  onTeacherRegister,
  onAdminRegister,
  onBack,
}: UnifiedLoginProps) {
  const [tab, setTab] = useState<LoginTab>(initialTab);

  // Student form
  const [ssn, setSsn] = useState('');
  const [grade, setGrade] = useState('3');

  // Teacher form
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showTeacherPassword, setShowTeacherPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);

  // Staff form
  const [username, setUsername] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [showStaffPassword, setShowStaffPassword] = useState(false);

  // Shared UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0];
  const ActiveIcon = activeMeta.icon;

  function switchTab(next: LoginTab) {
    if (next === tab) return;
    setTab(next);
    setError(null);
    setStatusNote(null);
    setPending(false);
    setApproved(false);
  }

  async function submitStudent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{14}$/.test(ssn)) {
      setError('الرقم القومي يجب أن يتكون من 14 رقمًا بالضبط.');
      return;
    }
    setLoading(true);
    try {
      const { student, token } = await studentLogin(ssn, Number(grade));
      if (token) setStudentToken(token);
      onStudentSuccess(student, token);
      void logAction({
        ssn_encrypted: student.ssn_encrypted,
        grade_level: student.grade_level,
        action_type: ACTION_TYPES.LOGIN,
      }).catch(() => {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  }

  async function submitTeacher(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusNote(null);
    setLoading(true);
    try {
      const { token, account } = await teacherLogin(teacherEmail.trim(), teacherPassword);
      setTeacherToken(token);
      onTeacherSuccess(account);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setPending(true);
        setApproved(false);
      } else {
        setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function pollTeacherStatus() {
    setChecking(true);
    setStatusNote(null);
    try {
      const res = await checkTeacherVerification(teacherEmail.trim(), teacherPassword);
      if (res.is_verified) {
        setApproved(true);
        setPending(false);
        setStatusNote(null);
      } else {
        setStatusNote('حسابك ما زال قيد المراجعة — حاول مرة أخرى لاحقًا.');
      }
    } catch (err) {
      setStatusNote(err instanceof Error ? err.message : 'تعذّر التحقق من الحالة.');
    } finally {
      setChecking(false);
    }
  }

  async function submitStaff(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, user } = await staffLogin(username.trim(), staffPassword);
      setStaffToken(token);
      onStaffSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[440px] animate-rise py-4 sm:py-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        <span>العودة للرئيسية</span>
      </button>

      <div className="surface-card rounded-2xl p-6 sm:p-8">
        {/* Heading */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
            <ActiveIcon className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            تسجيل الدخول
          </h1>
          <p className="mt-1.5 max-w-[32ch] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {activeMeta.subtitle}
          </p>
        </div>

        {/* Segmented Tabs */}
        <div
          role="tablist"
          aria-label="نوع الحساب"
          className="surface-subtle mb-6 grid grid-cols-3 gap-1 rounded-xl p-1"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                id={`login-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`login-panel-${id}`}
                disabled={loading}
                onClick={() => switchTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition disabled:opacity-60 ${
                  active
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700/80'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={active ? 2 : 1.75} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Student Panel */}
        {tab === 'student' && (
          <form
            id="login-panel-student"
            role="tabpanel"
            aria-labelledby="login-tab-student"
            onSubmit={submitStudent}
            className="animate-tab-rise space-y-4"
          >
            <label className="block">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  الرقم القومي للطالب (14 رقمًا)
                </span>
                <span
                  dir="ltr"
                  className={`tabular-nums text-[11px] font-medium ${
                    ssn.length === 14
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {ssn.length}/14
                </span>
              </div>
              <input
                value={ssn}
                onChange={(e) => setSsn(e.target.value.replace(/\D/g, '').slice(0, 14))}
                inputMode="numeric"
                autoComplete="off"
                dir="ltr"
                maxLength={14}
                required
                placeholder="00000000000000"
                className="field-input text-center font-mono text-[15px] tracking-[0.16em] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                الصف الدراسي
              </span>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="field-input"
              >
                {Object.entries(GRADE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            {error && <NoticeBanner kind="error" message={error} />}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جارٍ التحقق…</span>
                </>
              ) : (
                <>
                  <span>دخول الطالب</span>
                  <ArrowLeft className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Teacher Panel */}
        {tab === 'teacher' && (
          <div
            id="login-panel-teacher"
            role="tabpanel"
            aria-labelledby="login-tab-teacher"
            className="animate-tab-rise"
          >
            {pending && !approved ? (
              <div className="space-y-4 text-center">
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/10">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200/80 bg-white text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
                    حسابك بانتظار موافقة الإدارة
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-800/80 dark:text-amber-300/80">
                    تم التحقق من بياناتك بنجاح. سيتاح لك الدخول فور تفعيل الحساب من لوحة الإدارة.
                  </p>
                </div>

                {statusNote && <NoticeBanner kind="warning" message={statusNote} />}

                <button
                  type="button"
                  onClick={pollTeacherStatus}
                  disabled={checking}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {checking && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{checking ? 'جارٍ التحقق…' : 'التحقق من حالة التفعيل'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPending(false);
                    setStatusNote(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  العودة لنموذج الدخول
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={submitTeacher} className="space-y-4">
                  {approved && (
                    <NoticeBanner
                      kind="success"
                      message="تم تفعيل حسابك من الإدارة — يمكنك تسجيل الدخول الآن."
                    />
                  )}

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      البريد الإلكتروني
                    </span>
                    <input
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      required
                      placeholder="teacher@school.edu.eg"
                      className="field-input"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      كلمة المرور
                    </span>
                    <div className="relative">
                      <input
                        value={teacherPassword}
                        onChange={(e) => setTeacherPassword(e.target.value)}
                        type={showTeacherPassword ? 'text' : 'password'}
                        dir="ltr"
                        autoComplete="current-password"
                        required
                        placeholder="••••••••"
                        className="field-input pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowTeacherPassword((v) => !v)}
                        aria-label={showTeacherPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {showTeacherPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </label>

                  {error && <NoticeBanner kind="error" message={error} />}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>جارٍ التحقق…</span>
                      </>
                    ) : (
                      <>
                        <span>دخول المعلّم</span>
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 border-t border-slate-200/80 pt-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  ليس لديك حساب معلّم؟{' '}
                  <button
                    type="button"
                    onClick={onTeacherRegister}
                    className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900 dark:text-slate-100 dark:decoration-slate-600 dark:hover:decoration-slate-100"
                  >
                    إنشاء حساب جديد
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Staff Panel */}
        {tab === 'staff' && (
          <div
            id="login-panel-staff"
            role="tabpanel"
            aria-labelledby="login-tab-staff"
            className="animate-tab-rise"
          >
            <form onSubmit={submitStaff} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  اسم المستخدم
                </span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  dir="ltr"
                  autoComplete="username"
                  required
                  placeholder="admin"
                  className="field-input"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  كلمة المرور
                </span>
                <div className="relative">
                  <input
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    type={showStaffPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    className="field-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStaffPassword((v) => !v)}
                    aria-label={showStaffPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showStaffPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              {error && <NoticeBanner kind="error" message={error} />}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ التحقق…</span>
                  </>
                ) : (
                  <>
                    <span>دخول الإدارة</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-200/80 pt-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              لا يوجد حساب إدارة بعد؟{' '}
              <button
                type="button"
                onClick={onAdminRegister}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900 dark:text-slate-100 dark:decoration-slate-600 dark:hover:decoration-slate-100"
              >
                إنشاء حساب الإدارة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
