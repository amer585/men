'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, Save, Users } from 'lucide-react';
import {
  assignTeacherClass,
  listTeacherClasses,
  type TeacherClassAssignment,
} from '@/lib/portalApi';
import { GRADE_LABELS, SUBJECT_OPTIONS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

export function TeacherClassAssigner() {
  const [assignments, setAssignments] = useState<TeacherClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const [teacherId, setTeacherId] = useState('');
  const [gradeLevel, setGradeLevel] = useState(7);
  const [className, setClassName] = useState('');
  const [subjectName, setSubjectName] = useState(SUBJECT_OPTIONS[0]);

  async function fetchAssignments(isCancelled?: () => boolean) {
    try {
      const { assignments: list } = await listTeacherClasses();
      if (isCancelled?.()) return;
      setAssignments(list ?? []);
      setError(null);
    } catch (e) {
      if (isCancelled?.()) return;
      setError(e instanceof Error ? e.message : 'فشل تحميل التكليفات.');
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }

  function load() {
    setLoading(true);
    setError(null);
    return fetchAssignments();
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { assignments: list } = await listTeacherClasses();
        if (cancelled) return;
        setAssignments(list ?? []);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'فشل تحميل التكليفات.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    const tid = Number(teacherId);
    if (!Number.isInteger(tid) || tid < 1) {
      setError('معرّف المعلّم يجب أن يكون رقمًا صحيحًا.');
      return;
    }
    if (!className.trim()) {
      setError('اسم الفصل مطلوب.');
      return;
    }
    setSubmitting(true);
    try {
      await assignTeacherClass({
        teacher_id: tid,
        grade_level: gradeLevel,
        class_name: className.trim(),
        subject_name: subjectName,
      });
      setResult('تم حفظ التكليف بنجاح.');
      setTeacherId('');
      setClassName('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل حفظ التكليف.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && <NoticeBanner kind="error" message={error} />}
      {result && <NoticeBanner kind="success" message={result} />}

      {/* Creation Form Card */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <header className="border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
          <h2 className="text-sm font-bold text-slate-950 dark:text-white">
            تكليف معلّم بفصل ومادة
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            يمنح المعلّم صلاحية إدخال وتعديل الدرجات لهذا الفصل والمادة المحددة.
          </p>
        </header>

        <form onSubmit={submit} className="space-y-4 p-5 md:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                معرّف المعلّم
              </span>
              <input
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value.replace(/\D/g, ''))}
                dir="ltr"
                inputMode="numeric"
                placeholder="2"
                required
                className="field-input font-mono tabular-nums"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                الصف الدراسي
              </span>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(Number(e.target.value))}
                className="field-input"
              >
                {Object.entries(GRADE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                الفصل
              </span>
              <input
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                dir="rtl"
                placeholder="1/8"
                required
                className="field-input"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                المادة
              </span>
              <select
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="field-input"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{submitting ? 'جارٍ الحفظ…' : 'حفظ التكليف'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Hairline Assignments Table Card */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              التكليفات الحالية (<span className="tabular-nums">{assignments.length}</span>)
            </h3>
          </div>
        </header>

        {loading ? (
          <div className="flex min-h-[140px] items-center justify-center">
            <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
          </div>
        ) : assignments.length === 0 ? (
          <p className="px-6 py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            لا توجد تكليفات مسجّلة بعد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-right text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3">المعلّم</th>
                  <th className="px-4 py-3">المعرّف</th>
                  <th className="px-4 py-3">الصف</th>
                  <th className="px-4 py-3">الفصل</th>
                  <th className="px-5 py-3">المادة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {assignments.map((a) => (
                  <tr
                    key={`${a.teacher_id}-${a.grade_level}-${a.class_name}-${a.subject_name}`}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                      {a.teacher_name || a.username || '—'}
                    </td>
                    <td
                      dir="ltr"
                      className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400"
                    >
                      {a.teacher_id}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                      {GRADE_LABELS[a.grade_level] ?? a.grade_level}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {a.class_name}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {a.subject_name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
