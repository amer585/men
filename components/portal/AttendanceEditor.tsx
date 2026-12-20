'use client';

import React, { useMemo, useState } from 'react';
import { CheckCheck, ClipboardCheck, RefreshCw, Save } from 'lucide-react';
import { getRoster, updateAttendance, type RosterStudent, type AttendanceStatus } from '@/lib/portalApi';
import { gradeLabel } from '@/lib/schoolData';
import { HierarchySelector, type HierarchySelection } from './HierarchySelector';
import { NoticeBanner } from './NoticeBanner';

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string; active: string }> = [
  {
    value: 'present',
    label: 'حاضر',
    active: 'border-emerald-600 bg-emerald-600 text-white',
  },
  {
    value: 'absent',
    label: 'غائب',
    active: 'border-rose-600 bg-rose-600 text-white',
  },
  {
    value: 'late',
    label: 'متأخر',
    active: 'border-amber-500 bg-amber-500 text-white',
  },
  {
    value: 'excused',
    label: 'بعذر',
    active: 'border-sky-600 bg-sky-600 text-white',
  },
];

export function AttendanceEditor({ defaultDate }: { defaultDate?: string }) {
  const [date, setDate] = useState(defaultDate ?? todayIso());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [gradeLevel, setGradeLevel] = useState(0);
  const [className, setClassName] = useState('');
  const [marks, setMarks] = useState<Record<string, { status: AttendanceStatus; note: string }>>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function loadRoster(sel: HierarchySelection) {
    setLoading(true);
    setError(null);
    setResult(null);
    setStudents([]);
    setGradeLevel(sel.gradeLevel);
    setClassName(sel.className);
    try {
      const { students: list } = await getRoster(sel.school, sel.gradeLevel, sel.className);
      const init: Record<string, { status: AttendanceStatus; note: string }> = {};
      for (const s of list) init[s.ssn_encrypted] = { status: 'present', note: '' };
      setStudents(list);
      setMarks(init);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل تحميل القائمة.');
    } finally {
      setLoading(false);
    }
  }

  function markAllPresent() {
    setMarks((prev) => {
      const next: Record<string, { status: AttendanceStatus; note: string }> = {};
      for (const s of students) {
        next[s.ssn_encrypted] = { status: 'present', note: prev[s.ssn_encrypted]?.note ?? '' };
      }
      return next;
    });
  }

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, excused: 0 };
    for (const s of students) {
      const st = marks[s.ssn_encrypted]?.status ?? 'present';
      c[st] += 1;
    }
    return c;
  }, [marks, students]);

  async function save() {
    setError(null);
    setResult(null);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('صيغة التاريخ غير صحيحة (YYYY-MM-DD).');
      return;
    }
    const entries = students.map((s) => ({
      ssn_encrypted: s.ssn_encrypted,
      date,
      status: marks[s.ssn_encrypted]?.status ?? 'present',
      note: marks[s.ssn_encrypted]?.note?.trim() || null,
    }));
    setSaving(true);
    try {
      const { updated } = await updateAttendance(entries, { grade_level: gradeLevel });
      setResult(`تم تسجيل حضور ${updated} طالبًا بنجاح.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل حفظ الحضور.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <HierarchySelector onShow={loadRoster} loading={loading} />

      {error && <NoticeBanner kind="error" message={error} />}
      {result && <NoticeBanner kind="success" message={result} />}

      {loading && (
        <div className="surface-card flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-2xl">
          <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
          <span className="text-xs text-slate-500">جارٍ تحميل قائمة الطلاب…</span>
        </div>
      )}

      {!loading && students.length > 0 && (
        <section className="surface-card overflow-hidden rounded-2xl">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
            <div>
              <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                تسجيل الحضور اليومي (<span className="tabular-nums">{students.length}</span>)
              </h3>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {gradeLabel(gradeLevel)} · فصل {className}
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="tabular-nums text-emerald-700 dark:text-emerald-400">
                  {counts.present} حاضر
                </span>
                <span className="tabular-nums text-rose-700 dark:text-rose-400">
                  {counts.absent} غائب
                </span>
                <span className="tabular-nums text-amber-700 dark:text-amber-400">
                  {counts.late} متأخر
                </span>
                <span className="tabular-nums text-sky-700 dark:text-sky-400">
                  {counts.excused} بعذر
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                type="date"
                dir="ltr"
                className="field-input w-auto py-1.5 font-mono text-xs tabular-nums"
              />
              <button
                type="button"
                onClick={markAllPresent}
                className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>الكل حاضر</span>
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="btn-primary inline-flex h-[34px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{saving ? 'جارٍ الحفظ…' : 'حفظ الحضور'}</span>
              </button>
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-right text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="w-12 px-5 py-3 text-center">#</th>
                  <th className="px-4 py-3">اسم الطالب</th>
                  <th className="px-4 py-3">الحالة</th>
                  <th className="px-5 py-3">ملاحظة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {students.map((s, idx) => (
                  <tr
                    key={s.ssn_encrypted}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-3 text-center font-mono text-xs tabular-nums text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {s.student_name_ar}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {STATUS_OPTIONS.map((opt) => {
                          const isActive = (marks[s.ssn_encrypted]?.status ?? 'present') === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setMarks((m) => ({
                                  ...m,
                                  [s.ssn_encrypted]: {
                                    ...(m[s.ssn_encrypted] ?? { note: '' }),
                                    status: opt.value,
                                  },
                                }))
                              }
                              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                                isActive
                                  ? opt.active
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-2.5">
                      <input
                        value={marks[s.ssn_encrypted]?.note ?? ''}
                        onChange={(e) =>
                          setMarks((m) => ({
                            ...m,
                            [s.ssn_encrypted]: {
                              status: m[s.ssn_encrypted]?.status ?? 'present',
                              note: e.target.value,
                            },
                          }))
                        }
                        dir="rtl"
                        placeholder="ملاحظة اختيارية"
                        className="field-input py-1.5 text-xs"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && students.length === 0 && (
        <div className="surface-card flex flex-col items-center gap-2 rounded-2xl px-6 py-12 text-center">
          <ClipboardCheck className="h-7 w-7 text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            اختر المدرسة والصف والفصل ثم اضغط «عرض القائمة».
          </p>
        </div>
      )}
    </div>
  );
}
