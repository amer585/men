'use client';

import React, { useState } from 'react';
import { GraduationCap, RefreshCw, Save } from 'lucide-react';
import { getRoster, updateGrades, type RosterStudent } from '@/lib/portalApi';
import { gradeLabel } from '@/lib/schoolData';
import { HierarchySelector, type HierarchySelection } from './HierarchySelector';
import { NoticeBanner } from './NoticeBanner';

export function RosterEditor() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState<RosterStudent[]>([]);
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState(0);
  const [className, setClassName] = useState('');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function loadRoster(sel: HierarchySelection) {
    setLoading(true);
    setError(null);
    setResult(null);
    setStudents([]);
    setSubject(sel.subject ?? '');
    setGradeLevel(sel.gradeLevel);
    setClassName(sel.className);
    try {
      const { students: list } = await getRoster(sel.school, sel.gradeLevel, sel.className, sel.subject);
      const init: Record<string, string> = {};
      for (const s of list) {
        const g = (s.grades.find((x) => x.subject_name === sel.subject) ?? s.grades[0])?.grade_value ?? '';
        init[s.ssn_encrypted] = g;
      }
      setStudents(list);
      setDraft(init);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل تحميل القائمة.');
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    setError(null);
    setResult(null);
    const entries = students
      .map((s) => ({ ssn_encrypted: s.ssn_encrypted, grade_value: draft[s.ssn_encrypted] ?? '' }))
      .filter((e) => e.grade_value.trim() !== '' && !Number.isNaN(Number(e.grade_value)));
    if (entries.length === 0) {
      setError('لا توجد درجات صحيحة للحفظ.');
      return;
    }
    setSaving(true);
    try {
      const { updated } = await updateGrades(entries, {
        grade_level: gradeLevel,
        class_name: className,
        subject_name: subject,
      });
      setResult(`تم حفظ ${updated} درجة بنجاح.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل حفظ الدرجات.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <HierarchySelector requireSubject onShow={loadRoster} loading={loading} />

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
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
            <div>
              <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                كشف درجات الفصل (<span className="tabular-nums">{students.length}</span>)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {gradeLabel(gradeLevel)} · فصل {className} · مادة {subject}
              </p>
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{saving ? 'جارٍ الحفظ…' : 'حفظ الدرجات'}</span>
            </button>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-right text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="w-12 px-5 py-3 text-center">#</th>
                  <th className="px-4 py-3">اسم الطالب</th>
                  <th className="px-4 py-3">الرقم القومي</th>
                  <th className="w-36 px-5 py-3 text-center">درجة {subject}</th>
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
                    <td
                      dir="ltr"
                      className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400"
                    >
                      {s.ssn_encrypted}
                    </td>
                    <td className="px-5 py-2.5 text-center">
                      <input
                        value={draft[s.ssn_encrypted] ?? ''}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, [s.ssn_encrypted]: e.target.value }))
                        }
                        dir="ltr"
                        inputMode="decimal"
                        placeholder="—"
                        className="field-input mx-auto w-24 py-1.5 text-center font-mono tabular-nums"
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
          <GraduationCap className="h-7 w-7 text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            اختر المدرسة والصف والفصل والمادة ثم اضغط «عرض القائمة».
          </p>
        </div>
      )}
    </div>
  );
}
