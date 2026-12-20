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
  Lock,
  ShieldCheck,
  User,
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
import { Logo } from './Logo';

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

const BRAND_BENEFITS = [
  {
    icon: GraduationCap,
    text: 'الطالب — درجاتك وحضورك وبطاقتك الصحية',
  },
  {
    icon: BookOpen,
    text: 'المعلّم — طلابك ودرجاتك وسجلهم الطبي',
  },
  {
    icon: ShieldCheck,
    text: 'الإدارة — الإشراف الكامل والسجل الطبي',
  },
];

/* Dark brand panel — stays dark in both themes (deliberate design island) */
function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[#0c1424] p-8 lg:col-span-2 lg:flex lg:flex-col lg:justify-between">
      <span
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#059669]/25 blur-3xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#059669]/12 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5">
            <Logo size={34} className="!bg-transparent !ring-0" />
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className="text-[14px] font-bold text-white">إدارتنا الشاملة</span>
            <span className="mt-1.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" aria-hidden="true" />
              <span className="text-[10.5px] font-semibold text-white/55">صحة لينك</span>
            </span>
          </span>
        </div>

        <h2 className="mt-9 text-[26px] font-bold leading-[1.45] text-white">
          بوابة واحدة
          <br />
          لكل الأدوار.
        </h2>
        <p className="mt-3 text-[13.5px] leading-relaxed text-white/60">
          سجّل الدخول بدورك وصولاً مباشرةً إلى لوحتك — بلا خطوات إضافية.
        </p>

        <ul className="mt-8 space-y-3.5">
          {BRAND_BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <li key={b.text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/8 text-[#6ee7b7] ring-1 ring-white/10">
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="text-[12.5px] leading-relaxed text-white/75">{b.text}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="relative flex items-center gap-2 text-[11.5px] font-medium text-white/40">
        <Lock className="h-3.5 w-3.5" strokeWidth={2} />
        وصول مؤمّن ومحسوب حسب الدور
      </p>
    </div>
  );
}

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
    <div className="mx-auto w-full max-w-5xl animate-rise py-2 sm:py-6">
      <button
        type="button"
        onClick={onBack}
        className="btn-ghost mb-4 h-10 rounded-full px-4 text-xs"
      >
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.9} />
        <span>العودة للرئيسية</span>
      </button>

      <div className="surface-card grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-5">
        {/* Form panel (start side in RTL) */}
        <div className="p-6 sm:p-9 lg:col-span-3">
          {/* Heading */}
          <div className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-3)] px-3 py-1.5 text-[11px] font-bold text-[var(--ink-2)] ring-1 ring-[var(--line)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--health)]" aria-hidden="true" />
              {activeMeta.label === 'طالب'
                ? 'دخول الطالب'
                : activeMeta.label === 'معلّم'
                  ? 'دخول المعلّم'
                  : 'دخول الإدارة'}
            </span>
            <h1 className="mt-4 text-[24px] font-bold leading-snug text-[var(--ink)]">
              تسجيل الدخول
            </h1>
            <p className="mt-1.5 max-w-[46ch] text-[13px] leading-relaxed text-[var(--ink-2)]">
              {activeMeta.subtitle}
            </p>
          </div>

          {/* Segmented Tabs */}
          <div
            role="tablist"
            aria-label="نوع الحساب"
            className="seg-track mb-6"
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
                  className="seg-btn disabled:opacity-60"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={active ? 2.1 : 1.8} />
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
                  <span className="field-label !mb-0">الرقم القومي للطالب (14 رقمًا)</span>
                  <span
                    dir="ltr"
                    className={`tabular-nums text-[11px] font-semibold ${
                      ssn.length === 14
                        ? 'text-[var(--health-deep)]'
                        : 'text-[var(--ink-3)]'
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
                  className="field-input h-13 text-center font-mono text-[17px] font-semibold tracking-[0.18em] tabular-nums"
                />
              </label>

              <label className="block">
                <span className="field-label">الصف الدراسي</span>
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
                className="btn-primary mt-1 h-13 w-full rounded-xl py-3.5 text-[14.5px] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ التحقق…</span>
                  </>
                ) : (
                  <>
                    <span>دخول الطالب</span>
                    <ArrowLeft className="h-4 w-4" strokeWidth={2} />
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
                  <div className="rounded-2xl border border-[var(--amber-line)] bg-[var(--amber-soft)] p-5">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--amber)] ring-1 ring-[var(--amber-line)]">
                      <Clock className="h-5 w-5" strokeWidth={1.9} />
                    </div>
                    <p className="text-sm font-bold text-[var(--ink)]">
                      حسابك بانتظار موافقة الإدارة
                    </p>
                    <p className="mx-auto mt-1.5 max-w-[38ch] text-xs leading-relaxed text-[var(--ink-2)]">
                      تم التحقق من بياناتك بنجاح. سيتاح لك الدخول فور تفعيل الحساب من لوحة الإدارة.
                    </p>
                  </div>

                  {statusNote && <NoticeBanner kind="warning" message={statusNote} />}

                  <button
                    type="button"
                    onClick={pollTeacherStatus}
                    disabled={checking}
                    className="btn-primary h-12 w-full rounded-xl text-sm disabled:opacity-50"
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
                    className="btn-ghost h-10 w-full rounded-xl text-xs"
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
                      <span className="field-label">البريد الإلكتروني</span>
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
                      <span className="field-label">كلمة المرور</span>
                      <div className="relative">
                        <input
                          value={teacherPassword}
                          onChange={(e) => setTeacherPassword(e.target.value)}
                          type={showTeacherPassword ? 'text' : 'password'}
                          dir="ltr"
                          autoComplete="current-password"
                          required
                          placeholder="••••••••"
                          className="field-input ps-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowTeacherPassword((v) => !v)}
                          aria-label={showTeacherPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                          className="absolute inset-y-0 left-0 flex items-center px-3 text-[var(--ink-3)] transition hover:text-[var(--ink)]"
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
                      className="btn-primary mt-1 h-13 w-full rounded-xl py-3.5 text-[14.5px] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>جارٍ التحقق…</span>
                        </>
                      ) : (
                        <>
                          <span>دخول المعلّم</span>
                          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-6 border-t border-[var(--line)] pt-5 text-center text-xs text-[var(--ink-2)]">
                    ليس لديك حساب معلّم؟{' '}
                    <button
                      type="button"
                      onClick={onTeacherRegister}
                      className="font-bold text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4 transition hover:decoration-[var(--ink)]"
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
                  <span className="field-label">اسم المستخدم</span>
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
                  <span className="field-label">كلمة المرور</span>
                  <div className="relative">
                    <input
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      type={showStaffPassword ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete="current-password"
                      required
                      placeholder="••••••••"
                      className="field-input ps-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStaffPassword((v) => !v)}
                      aria-label={showStaffPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute inset-y-0 left-0 flex items-center px-3 text-[var(--ink-3)] transition hover:text-[var(--ink)]"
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
                  className="btn-primary mt-1 h-13 w-full rounded-xl py-3.5 text-[14.5px] disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>جارٍ التحقق…</span>
                    </>
                  ) : (
                    <>
                      <span>دخول الإدارة</span>
                      <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 border-t border-[var(--line)] pt-5 text-center text-xs text-[var(--ink-2)]">
                لا يوجد حساب إدارة بعد؟{' '}
                <button
                  type="button"
                  onClick={onAdminRegister}
                  className="font-bold text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4 transition hover:decoration-[var(--ink)]"
                >
                  إنشاء حساب الإدارة
                </button>
              </div>
            </div>
          )}

          {/* Footnote */}
          <p className="mt-7 flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-3)]">
            <User className="h-3.5 w-3.5" strokeWidth={1.9} />
            دخول موحّد لجميع الحسابات المعتمدة
          </p>
        </div>

        {/* Brand panel */}
        <BrandPanel />
      </div>
    </div>
  );
}
