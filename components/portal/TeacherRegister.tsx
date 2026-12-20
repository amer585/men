'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
} from 'lucide-react';
import { checkTeacherVerification, teacherRegister } from '@/lib/portalApi';
import { SUBJECT_OPTIONS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

interface Props {
  onBack: () => void;
  onGoLogin: () => void;
}

export function TeacherRegister({ onBack, onGoLogin }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState<{ kind: 'info' | 'success' | 'warning'; text: string } | null>(null);

  async function pollStatus() {
    setChecking(true);
    setStatusNote(null);
    try {
      const res = await checkTeacherVerification(email.trim(), password);
      setStatusNote(
        res.is_verified
          ? {
              kind: 'success',
              text: 'تم تفعيل حسابك من الإدارة. يمكنك تسجيل الدخول الآن.',
            }
          : {
              kind: 'warning',
              text: 'حسابك ما زال قيد المراجعة — حاول مرة أخرى لاحقًا.',
            },
      );
    } catch (err) {
      setStatusNote({
        kind: 'info',
        text: err instanceof Error ? err.message : 'تعذّر التحقق من الحالة.',
      });
    } finally {
      setChecking(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('الاسم الكامل مطلوب.');
      return;
    }
    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
      return;
    }
    setLoading(true);
    try {
      await teacherRegister({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        subject: subject || undefined,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إنشاء الحساب.');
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
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
            <UserPlus className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            تسجيل معلّم جديد
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            ستتم مراجعة طلبك من إدارة المدرسة قبل تفعيل الحساب
          </p>
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-5 dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200/80 bg-white text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                تم استلام طلب التسجيل بنجاح
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/80 dark:text-emerald-300/80">
                حسابك الآن قيد المراجعة من قِبل الإدارة.
              </p>
            </div>

            {statusNote && <NoticeBanner kind={statusNote.kind} message={statusNote.text} />}

            <button
              type="button"
              onClick={pollStatus}
              disabled={checking}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{checking ? 'جارٍ التحقق…' : 'التحقق من حالة التفعيل'}</span>
            </button>

            <button
              type="button"
              onClick={onGoLogin}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
            >
              <span>الذهاب لتسجيل الدخول</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  الاسم الكامل
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  dir="rtl"
                  autoComplete="name"
                  required
                  placeholder="مثال: أ. محمد علي"
                  className="field-input"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  البريد الإلكتروني
                </span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  placeholder="teacher@school.edu.eg"
                  className="field-input"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    رقم الهاتف
                  </span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="01000000000"
                    className="field-input tabular-nums"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    المادة الدراسية
                  </span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="field-input"
                  >
                    <option value="">— اختر —</option>
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  كلمة المرور (8 أحرف على الأقل)
                </span>
                <div className="relative">
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="••••••••"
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

              {error && <NoticeBanner kind="error" message={error} />}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>جارٍ الإرسال…</span>
                  </>
                ) : (
                  <>
                    <span>إنشاء الحساب</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-200/80 pt-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              لديك حساب بالفعل؟{' '}
              <button
                type="button"
                onClick={onGoLogin}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900 dark:text-slate-100 dark:decoration-slate-600 dark:hover:decoration-slate-100"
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
