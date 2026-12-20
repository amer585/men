'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldPlus,
} from 'lucide-react';
import { adminRegister, type RegisterStaffPayload } from '@/lib/portalApi';
import { NoticeBanner } from './NoticeBanner';

interface Props {
  onBack: () => void;
  onGoLogin: () => void;
}

const ROLE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'admin', label: 'مدير عام (admin)' },
  { value: 'principal', label: 'مدير مدرسة (principal)' },
  { value: 'directorate', label: 'إدارة تعليمية' },
  { value: 'directorate_manager', label: 'مدير إدارة تعليمية' },
  { value: 'district', label: 'حي / منطقة' },
  { value: 'district_manager', label: 'مدير حي / منطقة' },
  { value: 'teacher', label: 'معلّم (teacher)' },
];

export function AdminRegister({ onBack, onGoLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('admin');
  const [teacherNameAr, setTeacherNameAr] = useState('');
  const [govCode, setGovCode] = useState('');
  const [adminZone, setAdminZone] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ message: string; userId: number } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
      return;
    }
    setLoading(true);
    try {
      const payload: RegisterStaffPayload = {
        username: username.trim(),
        password,
        role,
        teacher_name_ar: teacherNameAr.trim() || undefined,
        gov_code: govCode.trim() || undefined,
        admin_zone: adminZone.trim() || undefined,
        school_name: schoolName.trim() || undefined,
      };
      const { message, userId } = await adminRegister(payload);
      setDone({ message, userId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إنشاء الحساب.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[480px] animate-rise py-4 sm:py-8">
      <button
        type="button"
        onClick={onBack}
        className="btn-ghost mb-4 h-10 rounded-full px-4 text-xs"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        <span>العودة للرئيسية</span>
      </button>

      <div className="surface-card rounded-3xl p-6 sm:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]">
            <ShieldPlus className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--ink)]">
            إنشاء حساب الإدارة
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-2)]">
            بوابة التهيئة الأولى لإنشاء حساب الإدارة الأساسي
          </p>
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border border-[var(--health-line)] bg-[var(--health-soft)] p-5">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--health-deep)] ring-1 ring-[var(--health-line)]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="text-sm font-bold text-[var(--ink)]">
                {done.message}
              </p>
              <p className="mt-1.5 tabular-nums text-xs text-[var(--ink-2)]">
                المعرّف: {done.userId}
              </p>
            </div>
            <button
              type="button"
              onClick={onGoLogin}
              className="btn-primary h-12 w-full rounded-xl text-sm"
            >
              <span>الانتقال لتسجيل الدخول</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">
                    اسم المستخدم *
                  </span>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    dir="ltr"
                    autoComplete="username"
                    placeholder="admin"
                    required
                    className="field-input"
                  />
                </label>

                <label className="block">
                  <span className="field-label">
                    كلمة المرور *
                  </span>
                  <div className="relative">
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      required
                      minLength={8}
                      className="field-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>
              </div>

              <label className="block">
                <span className="field-label">
                  الدور الوظيفي *
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="field-input"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="field-label">
                  الاسم المعروض (اختياري)
                </span>
                <input
                  value={teacherNameAr}
                  onChange={(e) => setTeacherNameAr(e.target.value)}
                  dir="rtl"
                  placeholder="مثال: أ. سارة محمد"
                  className="field-input"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">
                    كود المحافظة
                  </span>
                  <input
                    value={govCode}
                    onChange={(e) => setGovCode(e.target.value)}
                    dir="ltr"
                    placeholder="01"
                    className="field-input tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="field-label">
                    الإدارة التعليمية
                  </span>
                  <input
                    value={adminZone}
                    onChange={(e) => setAdminZone(e.target.value)}
                    dir="rtl"
                    placeholder="شمال القاهرة"
                    className="field-input"
                  />
                </label>
              </div>

              <label className="block">
                <span className="field-label">
                  المدرسة
                </span>
                <input
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  dir="rtl"
                  placeholder="مدرسة النيل التجريبية"
                  className="field-input"
                />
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
                    <span>جارٍ الإنشاء…</span>
                  </>
                ) : (
                  <>
                    <span>إنشاء الحساب</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-[var(--line)] pt-5 text-center text-xs text-[var(--ink-2)]">
              لديك حساب إدارة بالفعل؟{' '}
              <button
                type="button"
                onClick={onGoLogin}
                className="font-bold text-[var(--ink)] underline decoration-[var(--line-strong)] underline-offset-4 transition hover:decoration-[var(--ink)]"
              >
                تسجيل الدخول
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
