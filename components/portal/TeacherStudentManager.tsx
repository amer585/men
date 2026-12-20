'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Plus, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import {
  addTeacherStudent,
  getTeacherStudentDetail,
  getTeacherStudents,
  importStudent,
  saveTeacherStudentAttendance,
  saveTeacherStudentGrades,
  searchStudents,
  unlinkStudent,
  updateTeacherStudent,
  type LinkedStudent,
  type StudentSearchHit,
  type TeacherStudentDetail,
} from '@/lib/portalApi';
import { gradeLabel, SUBJECT_OPTIONS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

const STATUS_LABELS: Record<string, string> = {
  present: 'حاضر',
  absent: 'غائب',
  late: 'متأخر',
  excused: 'بعذر',
};

const STATUS_BADGE: Record<string, string> = {
  present: 'text-emerald-700 dark:text-emerald-400',
  absent: 'text-rose-700 dark:text-rose-400',
  late: 'text-amber-700 dark:text-amber-400',
  excused: 'text-sky-700 dark:text-sky-400',
};

type Tab = 'roster' | 'import' | 'add';

interface Props {
  onRosterChange?: (count: number) => void;
  onRosterData?: (students: LinkedStudent[]) => void;
}

export function TeacherStudentManager({ onRosterChange, onRosterData }: Props) {
  const [tab, setTab] = useState<Tab>('roster');
  const [roster, setRoster] = useState<LinkedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const flash = useCallback((kind: 'success' | 'error', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4500);
  }, []);

  const reloadRoster = useCallback(async () => {
    try {
      const res = await getTeacherStudents();
      setRoster(res.students);
      onRosterChange?.(res.students.length);
      onRosterData?.(res.students);
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر تحميل قائمة الطلاب.');
    }
  }, [flash, onRosterChange, onRosterData]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await reloadRoster();
      setLoading(false);
    })();
  }, [reloadRoster]);

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
        <div>
          <h2 className="text-sm font-bold text-slate-950 dark:text-white">إدارة الطلاب والدرجات</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            استورد طلاباً من قاعدة البيانات أو أضف سجلات جديدة وتابع درجاتهم وحضورهم.
          </p>
        </div>
        <nav className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/60">
          {(
            [
              ['roster', `طلابي (${roster.length})`, Users],
              ['import', 'استيراد', Search],
              ['add', 'إضافة طالب', Plus],
            ] as [Tab, string, typeof Users][]
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                tab === key
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="tabular-nums">{label}</span>
            </button>
          ))}
        </nav>
      </header>

      {notice && (
        <div className="border-b border-slate-100 px-5 py-3 dark:border-slate-800/80 md:px-6">
          <NoticeBanner kind={notice.kind} message={notice.text} />
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[180px] items-center justify-center">
          <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
        </div>
      ) : tab === 'roster' ? (
        <RosterTab roster={roster} reload={reloadRoster} flash={flash} />
      ) : tab === 'import' ? (
        <div className="p-5 md:p-6">
          <ImportTab reload={reloadRoster} flash={flash} />
        </div>
      ) : (
        <div className="p-5 md:p-6">
          <AddTab reload={reloadRoster} flash={flash} onDone={() => setTab('roster')} />
        </div>
      )}
    </section>
  );
}

function RosterTab({
  roster,
  reload,
  flash,
}: {
  roster: LinkedStudent[];
  reload: () => Promise<void>;
  flash: (kind: 'success' | 'error', text: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function remove(id: string) {
    setBusyId(id);
    try {
      await unlinkStudent(id);
      flash('success', 'تم إزالة الطالب من قائمتك (يبقى سجله محفوظاً في قاعدة بيانات الطلاب).');
      await reload();
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر إلغاء الربط.');
    } finally {
      setBusyId(null);
    }
  }

  if (roster.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <Users className="mx-auto mb-2.5 h-7 w-7 text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          لا يوجد طلاب في قائمتك بعد
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          استخدم تبويب «استيراد» للبحث عن طالب أو «إضافة طالب» لإنشاء سجل جديد.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
      {roster.map((s) => {
        const isOpen = openId === s.student_id;
        return (
          <div key={s.student_id}>
            <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30 md:px-6">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : s.student_id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-right"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 ${
                    isOpen ? '-rotate-90 border-slate-900 text-slate-900 dark:border-slate-200 dark:text-white' : ''
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-950 dark:text-white">
                    {s.student_name_ar || 'بدون اسم'}
                  </span>
                  <span
                    dir="ltr"
                    className="block font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400"
                  >
                    {s.student_id}
                  </span>
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {gradeLabel(s.grade_level)}
                </span>
                {s.class_name && (
                  <span className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    فصل {s.class_name}
                  </span>
                )}
                {s.school_name && (
                  <span className="hidden rounded-md px-1.5 py-0.5 text-slate-500 dark:text-slate-400 sm:inline">
                    {s.school_name}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => void remove(s.student_id)}
                disabled={busyId === s.student_id}
                title="إزالة من قائمتي"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:border-rose-900/60 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
            {isOpen && (
              <StudentDetailPanel studentId={s.student_id} reload={reload} flash={flash} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function StudentDetailPanel({
  studentId,
  reload,
  flash,
}: {
  studentId: string;
  reload: () => Promise<void>;
  flash: (kind: 'success' | 'error', text: string) => void;
}) {
  const [detail, setDetail] = useState<TeacherStudentDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [cls, setCls] = useState('');
  const [grade, setGrade] = useState<number>(1);
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<'present' | 'absent' | 'late' | 'excused'>('present');

  const load = useCallback(async (isCancelled?: () => boolean) => {
    try {
      const d = await getTeacherStudentDetail(studentId);
      if (isCancelled?.()) return;
      setDetail(d);
      setErr(null);
      setName(d.student.student_name_ar ?? '');
      setCls(d.student.class_name ?? '');
      setGrade(d.student.grade_level ?? 1);
    } catch (e) {
      if (isCancelled?.()) return;
      setErr(e instanceof Error ? e.message : 'تعذّر قراءة بيانات الطالب.');
    }
  }, [studentId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await getTeacherStudentDetail(studentId);
        if (cancelled) return;
        setDetail(d);
        setErr(null);
        setName(d.student.student_name_ar ?? '');
        setCls(d.student.class_name ?? '');
        setGrade(d.student.grade_level ?? 1);
      } catch (e) {
        if (cancelled) return;
        setErr(e instanceof Error ? e.message : 'تعذّر قراءة بيانات الطالب.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  const gradeMap = useMemo(() => {
    const m = new Map<string, string>();
    detail?.grades.forEach((g) => m.set(g.subject_name, g.grade_value));
    return m;
  }, [detail]);

  async function saveProfile() {
    setBusy(true);
    try {
      await updateTeacherStudent(studentId, {
        student_name_ar: name.trim() || undefined,
        class_name: cls.trim() || undefined,
        grade_level: grade,
      });
      flash('success', 'تم حفظ التعديل في قاعدة بيانات الطلاب.');
      await load();
      await reload();
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر حفظ التعديل.');
    } finally {
      setBusy(false);
    }
  }

  async function saveGrade() {
    if (!value.trim()) {
      flash('error', 'أدخل الدرجة أولًا.');
      return;
    }
    setBusy(true);
    try {
      await saveTeacherStudentGrades(studentId, [{ subject_name: subject, grade_value: value.trim() }]);
      setValue('');
      flash('success', `تم حفظ درجة ${subject}.`);
      await load();
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر حفظ الدرجة.');
    } finally {
      setBusy(false);
    }
  }

  async function saveAttendance() {
    setBusy(true);
    try {
      await saveTeacherStudentAttendance(studentId, { status });
      flash('success', `تم تسجيل الحضور (${STATUS_LABELS[status]}).`);
      await load();
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر تسجيل الحضور.');
    } finally {
      setBusy(false);
    }
  }

  if (err) {
    return (
      <div className="border-t border-slate-100 bg-slate-50/70 p-4 text-xs text-rose-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-rose-400">
        {err}
      </div>
    );
  }
  if (!detail) {
    return (
      <div className="flex justify-center border-t border-slate-100 bg-slate-50/70 py-6 dark:border-slate-800 dark:bg-slate-900/40">
        <RefreshCw className="h-4 w-4 animate-spin text-slate-400" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div className="grid gap-5 border-t border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800/80 dark:bg-slate-900/40 md:px-6 lg:grid-cols-3">
      {/* Edit Profile */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white">تعديل البيانات</h4>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          dir="rtl"
          placeholder="اسم الطالب"
          className="field-input"
        />
        <input
          value={cls}
          onChange={(e) => setCls(e.target.value)}
          dir="rtl"
          placeholder="الفصل"
          className="field-input"
        />
        <select
          value={grade}
          onChange={(e) => setGrade(Number(e.target.value))}
          className="field-input"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g}>
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void saveProfile()}
          disabled={busy}
          className="btn-primary w-full rounded-lg py-2 text-xs font-semibold disabled:opacity-50"
        >
          حفظ التعديلات
        </button>
      </div>

      {/* Grades */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white">الدرجات</h4>
        <div className="max-h-28 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
          {detail.grades.length === 0 ? (
            <p className="px-3 py-2.5 text-[11px] text-slate-400">لا توجد درجات مسجّلة.</p>
          ) : (
            detail.grades.map((g) => (
              <div
                key={g.subject_name}
                className="flex items-center justify-between px-3 py-1.5 text-xs"
              >
                <span className="text-slate-700 dark:text-slate-300">{g.subject_name}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-950 dark:text-white">
                  {g.grade_value}
                </span>
              </div>
            ))
          )}
        </div>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="field-input"
        >
          {SUBJECT_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
              {gradeMap.has(s) ? ` · ${gradeMap.get(s)}` : ''}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            dir="ltr"
            placeholder="الدرجة"
            className="field-input font-mono tabular-nums"
          />
          <button
            type="button"
            onClick={() => void saveGrade()}
            disabled={busy}
            className="btn-primary shrink-0 rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
          >
            حفظ
          </button>
        </div>
      </div>

      {/* Attendance */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold text-slate-900 dark:text-white">الحضور</h4>
        <div className="max-h-28 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
          {detail.attendance.length === 0 ? (
            <p className="px-3 py-2.5 text-[11px] text-slate-400">لا يوجد سجل حضور.</p>
          ) : (
            detail.attendance.slice(0, 10).map((a) => (
              <div
                key={a.date}
                className="flex items-center justify-between px-3 py-1.5 text-xs"
              >
                <span className="font-mono tabular-nums text-slate-500" dir="ltr">
                  {a.date}
                </span>
                <span className={`font-semibold ${STATUS_BADGE[a.status] ?? 'text-slate-600'}`}>
                  {STATUS_LABELS[a.status] ?? a.status}
                </span>
              </div>
            ))
          )}
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          className="field-input"
        >
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void saveAttendance()}
          disabled={busy}
          className="btn-primary w-full rounded-lg py-2 text-xs font-semibold disabled:opacity-50"
        >
          تسجيل حضور اليوم
        </button>
      </div>
    </div>
  );
}

function ImportTab({
  reload,
  flash,
}: {
  reload: () => Promise<void>;
  flash: (kind: 'success' | 'error', text: string) => void;
}) {
  const [q, setQ] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [hits, setHits] = useState<StudentSearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim() && !school.trim() && !grade) {
      flash('error', 'أدخل رقم الطالب أو اسمه، أو استخدم أحد الفلاتر.');
      return;
    }
    setBusy(true);
    try {
      const res = await searchStudents({
        q: q.trim() || undefined,
        school_name: school.trim() || undefined,
        grade_level: grade ? Number(grade) : undefined,
        limit: 30,
      });
      setHits(res.results);
    } catch (e2) {
      flash('error', e2 instanceof Error ? e2.message : 'فشل البحث.');
    } finally {
      setBusy(false);
    }
  }

  async function doImport(hit: StudentSearchHit) {
    setImportingId(hit.student_id);
    try {
      await importStudent(hit.student_id);
      setHits(
        (prev) =>
          prev?.map((h) => (h.student_id === hit.student_id ? { ...h, imported: true } : h)) ?? null,
      );
      flash('success', `تم استيراد ${hit.student_name_ar || hit.student_id} إلى قائمتك.`);
      await reload();
    } catch (e) {
      flash('error', e instanceof Error ? e.message : 'تعذّر الاستيراد.');
    } finally {
      setImportingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={run} className="grid gap-3 md:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          dir="auto"
          placeholder="الرقم القومي (14 رقمًا) أو الاسم"
          className="field-input"
        />
        <input
          value={school}
          onChange={(e) => setSchool(e.target.value)}
          dir="rtl"
          placeholder="المدرسة (اختياري)"
          className="field-input"
        />
        <select value={grade} onChange={(e) => setGrade(e.target.value)} className="field-input">
          <option value="">كل الصفوف</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g}>
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="btn-primary inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{busy ? 'جارٍ البحث…' : 'بحث'}</span>
        </button>
      </form>

      {hits && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 text-[11px] font-semibold tabular-nums text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
            {hits.length} نتيجة مطابقة
          </div>
          {hits.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-slate-500">لا توجد نتائج مطابقة لبحثك.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {hits.map((h) => (
                <div
                  key={h.student_id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50/60 dark:hover:bg-slate-800/25"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {h.student_name_ar || 'بدون اسم'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span dir="ltr" className="font-mono tabular-nums">
                        {h.student_id}
                      </span>{' '}
                      · {gradeLabel(h.grade_level ?? 0)}
                      {h.class_name ? ` · فصل ${h.class_name}` : ''}
                    </p>
                  </div>
                  {h.imported ? (
                    <span className="rounded-md border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-400">
                      في قائمتك
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void doImport(h)}
                      disabled={importingId === h.student_id}
                      className="btn-primary rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                    >
                      {importingId === h.student_id ? 'جارٍ الاستيراد…' : 'استيراد'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AddTab({
  reload,
  flash,
  onDone,
}: {
  reload: () => Promise<void>;
  flash: (kind: 'success' | 'error', text: string) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [cls, setCls] = useState('');
  const [school, setSchool] = useState('');
  const [zone, setZone] = useState('');
  const [gender, setGender] = useState<'' | 'M' | 'F'>('');
  const [ssn, setSsn] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      flash('error', 'اسم الطالب مطلوب.');
      return;
    }
    if (ssn && !/^\d{14}$/.test(ssn)) {
      flash('error', 'رقم الطالب يجب أن يكون 14 رقمًا أو اتركه فارغًا للتوليد التلقائي.');
      return;
    }
    setBusy(true);
    try {
      const res = await addTeacherStudent({
        student_name_ar: name.trim(),
        grade_level: grade,
        ssn_encrypted: ssn || undefined,
        gender: gender || undefined,
        class_name: cls.trim() || undefined,
        school_name: school.trim() || undefined,
        admin_zone: zone.trim() || undefined,
      });
      flash('success', `${res.message} · رقم الطالب: ${res.student.student_id}`);
      setName('');
      setCls('');
      setSsn('');
      setGender('');
      await reload();
      onDone();
    } catch (e2) {
      flash('error', e2 instanceof Error ? e2.message : 'تعذّر إضافة الطالب.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            اسم الطالب *
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            dir="rtl"
            placeholder="مثال: محمد أحمد إبراهيم"
            required
            className="field-input"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الصف الدراسي
          </span>
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="field-input">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
              <option key={g} value={g}>
                {gradeLabel(g)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الفصل
          </span>
          <input
            value={cls}
            onChange={(e) => setCls(e.target.value)}
            dir="rtl"
            placeholder="مثال: 1/8"
            className="field-input"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            المدرسة
          </span>
          <input
            value={school}
            onChange={(e) => setSchool(e.target.value)}
            dir="rtl"
            placeholder="اسم المدرسة"
            className="field-input"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الإدارة التعليمية
          </span>
          <input
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            dir="rtl"
            placeholder="الإدارة التعليمية"
            className="field-input"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            النوع (اختياري)
          </span>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as '' | 'M' | 'F')}
            className="field-input"
          >
            <option value="">غير محدد</option>
            <option value="M">ذكر</option>
            <option value="F">أنثى</option>
          </select>
        </label>
        <label className="block md:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الرقم القومي (14 رقمًا — اتركه فارغًا للتوليد التلقائي)
          </span>
          <input
            value={ssn}
            onChange={(e) => setSsn(e.target.value.replace(/\D/g, '').slice(0, 14))}
            dir="ltr"
            inputMode="numeric"
            placeholder="00000000000000"
            className="field-input text-center font-mono tabular-nums tracking-[0.16em]"
          />
        </label>
      </div>
      <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{busy ? 'جارٍ الحفظ…' : 'إضافة الطالب'}</span>
        </button>
      </div>
    </form>
  );
}
