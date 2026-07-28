import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
} from '../apiService';
import { gradeLabel } from '../schoolData';

/**
 * ══════════════════════════════════════════════════════════════════════
 * TEACHER STUDENT MANAGER  (v6)
 * ══════════════════════════════════════════════════════════════════════
 *
 * The teacher's own database holds ONLY their identity and a list of student
 * ids. This screen makes that explicit:
 *
 *   🔍  IMPORT tab  → searches the STUDENT database (the student is NOT in the
 *                     teacher's DB) and imports the pointer into the roster.
 *   ➕  ADD tab     → creates a NEW student. The row is saved in the STUDENT
 *                     database by the backend, which mints the 14-digit id.
 *   👥  ROSTER tab  → the imported students, enriched live from the student
 *                     database and cached by the backend. Expanding a row
 *                     reads grades/attendance and lets the teacher edit them —
 *                     every write goes to the STUDENT database.
 */

const SUBJECTS = [
  'اللغة العربية',
  'اللغة الإنجليزية',
  'الرياضيات',
  'العلوم',
  'الدراسات الاجتماعية',
  'التربية الدينية',
  'الحاسب الآلي',
];

const STATUS_LABELS: Record<string, string> = {
  present: 'حاضر',
  absent: 'غائب',
  late: 'متأخر',
  excused: 'بعذر',
};

type Tab = 'roster' | 'import' | 'add';

const inputCls =
  'w-full rounded-xl border border-gold-500/10 bg-ink-900/60 px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-gold-400/40 focus:outline-none focus:ring-2 focus:ring-gold-500/15';

interface Props {
  onRosterChange?: (count: number) => void;
}

export function TeacherStudentManager({ onRosterChange }: Props) {
  const [tab, setTab] = useState<Tab>('roster');
  const [roster, setRoster] = useState<LinkedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const flash = useCallback((kind: 'ok' | 'err', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 4500);
  }, []);

  const reloadRoster = useCallback(async () => {
    try {
      const res = await getTeacherStudents();
      setRoster(res.students);
      onRosterChange?.(res.students.length);
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر تحميل قائمة الطلاب.');
    }
  }, [flash, onRosterChange]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await reloadRoster();
      setLoading(false);
    })();
  }, [reloadRoster]);

  return (
    <section className="rounded-3xl border border-gold-500/10 bg-white/[0.02] p-5 md:p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">إدارة الطلاب</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            بيانات الطلاب محفوظة في <span className="text-gold-500/80">قاعدة بيانات الطلاب</span> — قاعدة بيانات
            المعلّم تحتوي على حسابك وقائمة أرقام طلابك فقط. كل قراءة أو تعديل يتم عبر الخادم.
          </p>
        </div>
        <nav className="flex gap-1.5 rounded-xl border border-gold-500/10 bg-ink-900/50 p-1">
          {([
            ['roster', `طلابي (${roster.length})`],
            ['import', 'استيراد طالب'],
            ['add', 'إضافة طالب'],
          ] as [Tab, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === key ? 'bg-gold-500/15 text-gold-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {notice && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-xs font-medium ${
            notice.kind === 'ok'
              ? 'border-emerald-400/20 bg-emerald-500/[0.07] text-emerald-300'
              : 'border-rose-400/20 bg-rose-500/[0.07] text-rose-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[160px] items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-gold-500/15 border-t-gold-400" />
        </div>
      ) : tab === 'roster' ? (
        <RosterTab roster={roster} reload={reloadRoster} flash={flash} />
      ) : tab === 'import' ? (
        <ImportTab reload={reloadRoster} flash={flash} />
      ) : (
        <AddTab reload={reloadRoster} flash={flash} onDone={() => setTab('roster')} />
      )}
    </section>
  );
}

/* ── ROSTER ─────────────────────────────────────────────────── */

function RosterTab({
  roster,
  reload,
  flash,
}: {
  roster: LinkedStudent[];
  reload: () => Promise<void>;
  flash: (kind: 'ok' | 'err', text: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function remove(id: string) {
    setBusyId(id);
    try {
      await unlinkStudent(id);
      flash('ok', 'تم إزالة الطالب من قائمتك — سجلّه ما يزال محفوظًا في قاعدة بيانات الطلاب.');
      await reload();
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر إلغاء الربط.');
    } finally {
      setBusyId(null);
    }
  }

  if (roster.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gold-500/15 px-5 py-10 text-center">
        <p className="text-sm text-slate-400">لا يوجد طلاب في قائمتك بعد.</p>
        <p className="mt-1.5 text-xs text-slate-500">
          استخدم «استيراد طالب» للبحث في قاعدة بيانات الطلاب، أو «إضافة طالب» لإنشاء سجل جديد.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {roster.map((s) => (
        <div key={s.student_id} className="overflow-hidden rounded-2xl border border-white/5 bg-ink-900/40">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <button
              onClick={() => setOpenId(openId === s.student_id ? null : s.student_id)}
              className="flex flex-1 items-center gap-3 text-right"
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-gold-500/15 bg-gold-500/[0.06] text-xs text-gold-400 transition ${
                  openId === s.student_id ? 'rotate-90' : ''
                }`}
              >
                ›
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-slate-100">
                  {s.student_name_ar || 'بدون اسم'}
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-500" dir="ltr">
                  {s.student_id}
                </span>
              </span>
            </button>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="rounded-md border border-gold-500/10 bg-white/[0.03] px-2 py-1 text-slate-300">
                {gradeLabel(s.grade_level)}
              </span>
              {s.class_name && (
                <span className="rounded-md border border-gold-500/10 bg-white/[0.03] px-2 py-1 text-slate-300">
                  {s.class_name}
                </span>
              )}
              {s.school_name && (
                <span className="hidden rounded-md border border-gold-500/10 bg-white/[0.03] px-2 py-1 text-slate-400 sm:inline">
                  {s.school_name}
                </span>
              )}
            </div>
            <button
              onClick={() => remove(s.student_id)}
              disabled={busyId === s.student_id}
              title="إزالة من قائمتي (لا يُحذف الطالب من قاعدة بيانات الطلاب)"
              className="rounded-lg border border-rose-400/15 bg-rose-500/5 px-3 py-1.5 text-[11px] font-semibold text-rose-300/90 transition hover:bg-rose-500/15 disabled:opacity-50"
            >
              {busyId === s.student_id ? '…' : 'إزالة'}
            </button>
          </div>
          {openId === s.student_id && (
            <StudentDetailPanel studentId={s.student_id} reload={reload} flash={flash} />
          )}
        </div>
      ))}
    </div>
  );
}

/* ── DETAIL PANEL: read + edit + grades + attendance ───────── */

function StudentDetailPanel({
  studentId,
  reload,
  flash,
}: {
  studentId: string;
  reload: () => Promise<void>;
  flash: (kind: 'ok' | 'err', text: string) => void;
}) {
  const [detail, setDetail] = useState<TeacherStudentDetail | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState('');
  const [cls, setCls] = useState('');
  const [grade, setGrade] = useState<number>(1);

  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<'present' | 'absent' | 'late' | 'excused'>('present');

  const load = useCallback(async () => {
    setErr(null);
    try {
      const d = await getTeacherStudentDetail(studentId);
      setDetail(d);
      setName(d.student.student_name_ar ?? '');
      setCls(d.student.class_name ?? '');
      setGrade(d.student.grade_level ?? 1);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'تعذّر قراءة بيانات الطالب.');
    }
  }, [studentId]);

  useEffect(() => {
    load();
  }, [load]);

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
      flash('ok', 'تم حفظ التعديل في قاعدة بيانات الطلاب.');
      await load();
      await reload();
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر حفظ التعديل.');
    } finally {
      setBusy(false);
    }
  }

  async function saveGrade() {
    if (!value.trim()) {
      flash('err', 'أدخل الدرجة أولًا.');
      return;
    }
    setBusy(true);
    try {
      await saveTeacherStudentGrades(studentId, [{ subject_name: subject, grade_value: value.trim() }]);
      setValue('');
      flash('ok', `تم حفظ درجة ${subject} في قاعدة بيانات الطلاب.`);
      await load();
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر حفظ الدرجة.');
    } finally {
      setBusy(false);
    }
  }

  async function saveAttendance() {
    setBusy(true);
    try {
      await saveTeacherStudentAttendance(studentId, { status });
      flash('ok', `تم تسجيل الحضور (${STATUS_LABELS[status]}) في قاعدة بيانات الطلاب.`);
      await load();
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر تسجيل الحضور.');
    } finally {
      setBusy(false);
    }
  }

  if (err) {
    return <div className="border-t border-white/5 px-4 py-4 text-xs text-rose-300">{err}</div>;
  }
  if (!detail) {
    return (
      <div className="flex justify-center border-t border-white/5 py-6">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gold-500/15 border-t-gold-400" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 border-t border-white/5 bg-ink-900/30 p-4 lg:grid-cols-3">
      {/* Edit profile */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gold-500/70">تعديل البيانات</h4>
        <input value={name} onChange={(e) => setName(e.target.value)} dir="rtl" placeholder="اسم الطالب" className={inputCls} />
        <input value={cls} onChange={(e) => setCls(e.target.value)} dir="rtl" placeholder="الفصل" className={inputCls} />
        <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={inputCls}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g} className="bg-ink-900">
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <button onClick={saveProfile} disabled={busy} className="btn-gold w-full rounded-xl py-2.5 text-xs font-bold disabled:opacity-50">
          حفظ في قاعدة بيانات الطلاب
        </button>
      </div>

      {/* Grades */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gold-500/70">الدرجات</h4>
        <div className="max-h-28 space-y-1 overflow-y-auto rounded-xl border border-white/5 bg-ink-900/50 p-2">
          {detail.grades.length === 0 ? (
            <p className="px-1 py-1.5 text-[11px] text-slate-500">لا توجد درجات مسجّلة.</p>
          ) : (
            detail.grades.map((g) => (
              <div key={g.subject_name} className="flex items-center justify-between px-1 text-[11px]">
                <span className="text-slate-300">{g.subject_name}</span>
                <span className="font-mono font-bold text-gold-400">{g.grade_value}</span>
              </div>
            ))
          )}
        </div>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls}>
          {SUBJECTS.map((s) => (
            <option key={s} value={s} className="bg-ink-900">
              {s}
              {gradeMap.has(s) ? ` · ${gradeMap.get(s)}` : ''}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input value={value} onChange={(e) => setValue(e.target.value)} dir="ltr" placeholder="الدرجة" className={inputCls} />
          <button onClick={saveGrade} disabled={busy} className="btn-gold shrink-0 rounded-xl px-4 text-xs font-bold disabled:opacity-50">
            حفظ
          </button>
        </div>
      </div>

      {/* Attendance */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-gold-500/70">الحضور</h4>
        <div className="max-h-28 space-y-1 overflow-y-auto rounded-xl border border-white/5 bg-ink-900/50 p-2">
          {detail.attendance.length === 0 ? (
            <p className="px-1 py-1.5 text-[11px] text-slate-500">لا يوجد سجل حضور.</p>
          ) : (
            detail.attendance.slice(0, 10).map((a) => (
              <div key={a.date} className="flex items-center justify-between px-1 text-[11px]">
                <span className="font-mono text-slate-400" dir="ltr">
                  {a.date}
                </span>
                <span className={a.status === 'present' ? 'text-emerald-400' : a.status === 'absent' ? 'text-rose-400' : 'text-amber-400'}>
                  {STATUS_LABELS[a.status] ?? a.status}
                </span>
              </div>
            ))
          )}
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={inputCls}>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k} className="bg-ink-900">
              {v}
            </option>
          ))}
        </select>
        <button onClick={saveAttendance} disabled={busy} className="btn-gold w-full rounded-xl py-2.5 text-xs font-bold disabled:opacity-50">
          تسجيل حضور اليوم
        </button>
      </div>
    </div>
  );
}

/* ── IMPORT: search the STUDENT database ───────────────────── */

function ImportTab({
  reload,
  flash,
}: {
  reload: () => Promise<void>;
  flash: (kind: 'ok' | 'err', text: string) => void;
}) {
  const [q, setQ] = useState('');
  const [school, setSchool] = useState('');
  const [grade, setGrade] = useState('');
  const [hits, setHits] = useState<StudentSearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [cached, setCached] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim() && !school.trim() && !grade) {
      flash('err', 'أدخل رقم الطالب أو اسمه، أو استخدم أحد الفلاتر.');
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
      setCached(Boolean(res.cached));
    } catch (e2) {
      flash('err', e2 instanceof Error ? e2.message : 'فشل البحث.');
    } finally {
      setBusy(false);
    }
  }

  async function doImport(hit: StudentSearchHit) {
    setImportingId(hit.student_id);
    try {
      await importStudent(hit.student_id);
      setHits((prev) => prev?.map((h) => (h.student_id === hit.student_id ? { ...h, imported: true } : h)) ?? null);
      flash('ok', `تم استيراد ${hit.student_name_ar || hit.student_id} من قاعدة بيانات الطلاب إلى قائمتك.`);
      await reload();
    } catch (e) {
      flash('err', e instanceof Error ? e.message : 'تعذّر الاستيراد.');
    } finally {
      setImportingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-gold-500/10 bg-gold-500/[0.04] px-4 py-3 text-[11px] leading-relaxed text-slate-400">
        الطالب غير موجود في قاعدة بيانات المعلّم — البحث يجري في{' '}
        <span className="font-semibold text-gold-500/80">قاعدة بيانات الطلاب</span> عبر الخادم، ثم يُستورد سجلّه
        ويُخزَّن في الذاكرة المؤقتة. لا يُنسخ أي بيان إلى قاعدة بيانات المعلّم.
      </p>

      <form onSubmit={run} className="grid gap-2.5 sm:grid-cols-[1fr_auto] md:grid-cols-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          dir="auto"
          placeholder="رقم الطالب (14 رقمًا) أو الاسم"
          className={inputCls}
        />
        <input value={school} onChange={(e) => setSchool(e.target.value)} dir="rtl" placeholder="المدرسة (اختياري)" className={inputCls} />
        <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputCls}>
          <option value="" className="bg-ink-900">
            كل الصفوف
          </option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g} className="bg-ink-900">
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <button type="submit" disabled={busy} className="btn-gold rounded-xl py-2.5 text-sm font-bold disabled:opacity-50">
          {busy ? 'جارٍ البحث…' : 'بحث'}
        </button>
      </form>

      {hits && (
        <div className="space-y-2">
          <p className="text-[11px] text-slate-500">
            {hits.length} نتيجة من قاعدة بيانات الطلاب{cached ? ' · من الذاكرة المؤقتة' : ''}
          </p>
          {hits.length === 0 && <p className="text-sm text-slate-400">لا توجد نتائج مطابقة.</p>}
          {hits.map((h) => (
            <div
              key={h.student_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/5 bg-ink-900/40 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-100">{h.student_name_ar || 'بدون اسم'}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  <span dir="ltr">{h.student_id}</span> · {gradeLabel(h.grade_level ?? 0)}
                  {h.class_name ? ` · ${h.class_name}` : ''}
                  {h.school_name ? ` · ${h.school_name}` : ''}
                </p>
              </div>
              {h.imported ? (
                <span className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                  ✓ في قائمتك
                </span>
              ) : (
                <button
                  onClick={() => doImport(h)}
                  disabled={importingId === h.student_id}
                  className="btn-gold rounded-lg px-4 py-1.5 text-[11px] font-bold disabled:opacity-50"
                >
                  {importingId === h.student_id ? 'جارٍ الاستيراد…' : 'استيراد'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── ADD: create the student IN THE STUDENT DATABASE ───────── */

function AddTab({
  reload,
  flash,
  onDone,
}: {
  reload: () => Promise<void>;
  flash: (kind: 'ok' | 'err', text: string) => void;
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
      flash('err', 'اسم الطالب مطلوب.');
      return;
    }
    if (ssn && !/^\d{14}$/.test(ssn)) {
      flash('err', 'رقم الطالب يجب أن يكون 14 رقمًا (أو اتركه فارغًا ليولّده الخادم).');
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
      flash('ok', `${res.message} · رقم الطالب: ${res.student.student_id}`);
      setName('');
      setCls('');
      setSsn('');
      setGender('');
      await reload();
      onDone();
    } catch (e2) {
      flash('err', e2 instanceof Error ? e2.message : 'تعذّر إضافة الطالب.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="rounded-xl border border-gold-500/10 bg-gold-500/[0.04] px-4 py-3 text-[11px] leading-relaxed text-slate-400">
        سواء أضفت طالبًا جديدًا أو استوردت طالبًا موجودًا، يُحفظ السجل في{' '}
        <span className="font-semibold text-gold-500/80">قاعدة بيانات الطلاب</span> — ثم يُربط برقمه في قائمتك.
        اترك رقم الطالب فارغًا ليقوم الخادم بتوليده تلقائيًا (14 رقمًا).
      </p>

      <div className="grid gap-2.5 md:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} dir="rtl" placeholder="اسم الطالب *" className={inputCls} />
        <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={inputCls}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
            <option key={g} value={g} className="bg-ink-900">
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <input value={cls} onChange={(e) => setCls(e.target.value)} dir="rtl" placeholder="الفصل" className={inputCls} />
        <input value={school} onChange={(e) => setSchool(e.target.value)} dir="rtl" placeholder="المدرسة" className={inputCls} />
        <input value={zone} onChange={(e) => setZone(e.target.value)} dir="rtl" placeholder="الإدارة التعليمية" className={inputCls} />
        <select value={gender} onChange={(e) => setGender(e.target.value as '' | 'M' | 'F')} className={inputCls}>
          <option value="" className="bg-ink-900">
            النوع (اختياري)
          </option>
          <option value="M" className="bg-ink-900">
            ذكر
          </option>
          <option value="F" className="bg-ink-900">
            أنثى
          </option>
        </select>
        <input
          value={ssn}
          onChange={(e) => setSsn(e.target.value.replace(/\D/g, '').slice(0, 14))}
          dir="ltr"
          placeholder="رقم الطالب — اتركه فارغًا للتوليد التلقائي"
          className={`${inputCls} md:col-span-2 text-center font-mono tracking-widest`}
        />
      </div>

      <button type="submit" disabled={busy} className="btn-gold w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50">
        {busy ? 'جارٍ الحفظ…' : 'إضافة الطالب إلى قاعدة بيانات الطلاب'}
      </button>
    </form>
  );
}
