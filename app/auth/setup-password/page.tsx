'use client';

import React, { Suspense, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { NoticeBanner } from '@/components/portal/NoticeBanner';

function SetupPasswordForm() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';

  const [token, setToken] = useState(tokenFromUrl);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (tokenFromUrl) setToken(tokenFromUrl);
  }, [tokenFromUrl]);

  async function handleValidate(e: React.FormEvent) {
    e.preventDefault();
    if (!token.trim()) return;
    setIsValidating(true);
    setErrorMessage(null);
    setUserProfile(null);
    try {
      const res = await fetch('/api/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'validate_token', token: token.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) setUserProfile(data.user);
      else setErrorMessage(data.error || 'رمز الدعوة غير صالح أو منتهي الصلاحية.');
    } catch {
      setErrorMessage('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsValidating(false);
    }
  }

  async function handleSubmitPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    if (password.length < 6) {
      setErrorMessage('كلمة المرور يجب أن لا تقل عن 6 أحرف.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('كلمتا المرور غير متطابقتين.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setup_password', token: token.trim(), password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMessage(data.message || 'تم إعداد كلمة المرور بنجاح.');
        setUserProfile(null);
        setPassword('');
        setConfirmPassword('');
        setToken('');
      } else {
        setErrorMessage(data.error || 'تعذّر إتمام إعداد كلمة المرور.');
      }
    } catch {
      setErrorMessage('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="portal-backdrop flex min-h-screen flex-col items-center justify-center p-4">
      <div className="surface-card w-full max-w-md rounded-2xl p-7 md:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            إعداد كلمة المرور
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            إدارتنا الشاملة · صحة لينك
          </p>
        </div>

        {successMessage ? (
          <div className="space-y-4 text-center">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <CheckCircle2 className="mx-auto mb-2 h-7 w-7 text-emerald-600 dark:text-emerald-400" />
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                {successMessage}
              </p>
            </div>
            <Link
              href="/"
              className="btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة لتسجيل الدخول</span>
            </Link>
          </div>
        ) : !userProfile ? (
          <form onSubmit={handleValidate} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                رمز الدعوة
              </span>
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                dir="ltr"
                required
                placeholder="moe_token_..."
                className="field-input text-left font-mono"
              />
            </label>
            {errorMessage && <NoticeBanner kind="error" message={errorMessage} />}
            <button
              type="submit"
              disabled={isValidating}
              className="btn-primary flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              {isValidating ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>{isValidating ? 'جارٍ التحقق…' : 'التحقق من الرمز'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitPassword} className="space-y-4">
            <div className="surface-subtle space-y-0.5 rounded-xl border border-slate-200/80 p-3.5 text-xs dark:border-slate-800">
              <p className="font-bold text-slate-900 dark:text-slate-50">{userProfile.name}</p>
              <p dir="ltr" className="text-left font-mono text-slate-500 dark:text-slate-400">
                {userProfile.email}
              </p>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                كلمة المرور الجديدة
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  required
                  className="field-input pl-10 text-left"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                تأكيد كلمة المرور
              </span>
              <input
                type="password"
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور"
                required
                className="field-input text-left"
              />
            </label>

            {errorMessage && <NoticeBanner kind="error" message={errorMessage} />}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setUserProfile(null)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                رجوع
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-health flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-50"
              >
                {isSubmitting && <RefreshCw className="h-4 w-4 animate-spin" />}
                <span>{isSubmitting ? 'جارٍ الحفظ…' : 'تفعيل الحساب'}</span>
              </button>
            </div>
          </form>
        )}

        {!successMessage && (
          <div className="mt-6 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة إلى الصفحة الرئيسية</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SetupPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f7f8fa]">
          <RefreshCw className="h-6 w-6 animate-spin text-emerald-600" />
        </div>
      }
    >
      <SetupPasswordForm />
    </Suspense>
  );
}
