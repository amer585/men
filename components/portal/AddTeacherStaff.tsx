'use client';

import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { addTeacherStaff, type AddTeacherPayload } from '@/lib/portalApi';
import { NoticeBanner } from './NoticeBanner';

export function AddTeacherStaff() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [teacherNameAr, setTeacherNameAr] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (password.length < 8) {
      setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
      return;
    }
    setLoading(true);
    try {
      const payload: AddTeacherPayload = {
        username: username.trim(),
        password,
        teacher_name_ar: teacherNameAr.trim() || undefined,
      };
      const { teacherId } = await addTeacherStaff(payload);
      setResult(`تمت إضافة المعلّم بنجاح (المعرّف: ${teacherId}).`);
      setUsername('');
      setPassword('');
      setTeacherNameAr('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل إضافة المعلّم.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <header className="border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          إضافة معلّم جديد
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          متاح لمدير المدرسة فقط. يُنشأ الحساب ضمن نفس مدرستك تلقائيًا.
        </p>
      </header>

      <form onSubmit={submit} className="space-y-4 p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              اسم المستخدم *
            </span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              dir="ltr"
              placeholder="teacher_sara"
              required
              className="field-input font-mono"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              كلمة المرور *
            </span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              dir="ltr"
              placeholder="8 أحرف على الأقل"
              required
              className="field-input"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الاسم المعروض (اختياري)
          </span>
          <input
            value={teacherNameAr}
            onChange={(e) => setTeacherNameAr(e.target.value)}
            dir="rtl"
            placeholder="أستاذة سارة محمد"
            className="field-input"
          />
        </label>

        {error && <NoticeBanner kind="error" message={error} />}
        {result && <NoticeBanner kind="success" message={result} />}

        <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{loading ? 'جارٍ الإضافة…' : 'إضافة المعلّم'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
