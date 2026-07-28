import React, { useEffect, useState } from 'react';
import {
  getTeacherDashboardStats,
  getTeacherProfile,
  updateTeacherProfile,
  type TeacherAccount,
  type TeacherDashboardStats,
} from '../apiService';
import { Logo } from './Logo';
import { TeacherStudentManager } from './TeacherStudentManager';

interface Props {
  account: TeacherAccount;
  onLogout: () => void;
}

/**
 * TEACHER DASHBOARD (v6)
 *
 * Identity comes from the TEACHER database (teacher_accounts). Everything about
 * students — search, import, add, edit, grades, attendance — is delegated to
 * <TeacherStudentManager />, which talks to backend endpoints that read and
 * write the STUDENT database exclusively. The browser only ever holds a JWT.
 */
export function TeacherDashboard({ account: initial, onLogout }: Props) {
  const [account, setAccount] = useState<TeacherAccount>(initial);
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);
  const [rosterCount, setRosterCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [eName, setEName] = useState(initial.name);
  const [ePhone, setEPhone] = useState(initial.phone ?? '');
  const [eSubject, setESubject] = useState(initial.subject ?? '');
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [profile, dash] = await Promise.all([
          getTeacherProfile().catch(() => initial),
          getTeacherDashboardStats().catch(() => null),
        ]);
        if (!cancelled) {
          setAccount(profile);
          setStats(dash);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'فشل تحميل البيانات');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaveBusy(true);
    setSaveMsg(null);
    try {
      const { account: updated } = await updateTeacherProfile({
        name: eName.trim(),
        phone: ePhone.trim() || undefined,
        subject: eSubject || undefined,
      });
      setAccount(updated);
      setEditing(false);
      setSaveMsg('تم حفظ بيانات حسابك في قاعدة بيانات المعلّمين ✅');
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : 'تعذّر حفظ التعديلات.');
    } finally {
      setSaveBusy(false);
    }
  }

  const totalStudents = rosterCount ?? stats?.totals.students ?? 0;

  return (
    <div className="animate-rise space-y-5">
      {/* Profile header */}
      <section className="card-accent relative overflow-hidden rounded-3xl glass-strong p-7 md:p-9">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-500/[0.08] blur-3xl" />
        <div className="absolute -left-12 -bottom-20 h-56 w-56 rounded-full bg-gold-500/[0.05] blur-2xl" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-right">
          <div className="relative shrink-0">
            <div
              className="animate-breathe absolute inset-0 -m-2 rounded-2xl blur-md"
              style={{ background: 'radial-gradient(circle, rgba(201,169,106,0.25), transparent 70%)' }}
            />
            <Logo size={72} glow className="relative rounded-2xl border border-gold-500/20 bg-ink-900/50 p-2.5" />
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-500/70">بوابة المعلّم</p>
            <h1 className="mt-1.5 text-[clamp(1.5rem,4vw,2rem)] font-black tracking-tight text-white">{account.name}</h1>
            <p className="mt-1.5 text-sm text-slate-400">
              {account.subject || 'مادة غير محددة'} · <span dir="ltr">{account.email}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              {account.is_verified ? (
                <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  ✓ حساب مُفعّل
                </span>
              ) : (
                <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  ⏳ قيد المراجعة
                </span>
              )}
              {account.phone && (
                <span className="rounded-full border border-gold-500/15 bg-white/[0.03] px-3 py-1 text-xs text-slate-300" dir="ltr">
                  {account.phone}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onLogout}
            className="rounded-xl border border-rose-400/15 bg-rose-500/5 px-5 py-2.5 text-sm font-semibold text-rose-300/90 transition hover:bg-rose-500/15"
          >
            خروج
          </button>
        </div>
      </section>

      {/* Pending notice */}
      {!account.is_verified && (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.07] px-5 py-4 text-sm text-amber-200">
          حسابك قيد المراجعة من قِبل الإدارة. بعض الميزات قد تكون محدودة حتى يتم التفعيل.
        </div>
      )}

      {loading && (
        <div className="flex min-h-[200px] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-gold-500/15 border-t-gold-400" />
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-rose-400/15 bg-rose-500/5 px-5 py-4 text-sm text-rose-300">{error}</div>
      )}

      {!loading && (
        <>
          {/* Stat tiles */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="طلابي" value={totalStudents} hint="مستوردون من قاعدة بيانات الطلاب" />
            <StatTile label="الفصول" value={stats?.totals.classes ?? 0} hint="فصل / صف مختلف" />
            <StatTile label="المدارس" value={stats?.totals.schools ?? 0} hint="مدارس ضمن قائمتك" />
            <StatTile
              label="الصفوف"
              value={stats?.totals.grades.length ?? 0}
              hint={stats?.totals.grades.length ? stats.totals.grades.join(' · ') : 'لا يوجد'}
            />
          </div>

          {/* Student management — everything reads/writes the STUDENT database */}
          <TeacherStudentManager onRosterChange={setRosterCount} />

          {/* Account (teacher database) */}
          <section className="rounded-3xl border border-gold-500/10 bg-white/[0.02] p-6">
            <h2 className="mb-1 text-lg font-bold text-white">حسابي</h2>
            <p className="mb-4 text-xs leading-relaxed text-slate-500">
              هذه البيانات فقط محفوظة في <span className="text-gold-500/80">قاعدة بيانات المعلّمين</span> — الاسم
              والبريد والهاتف والمادة. البريد الإلكتروني لا يمكن تغييره.
            </p>
            {!editing ? (
              <div className="space-y-2 text-sm">
                <Row label="الاسم" value={account.name} />
                <Row label="البريد" value={account.email} ltr />
                <Row label="الهاتف" value={account.phone || '—'} ltr />
                <Row label="المادة" value={account.subject || '—'} />
                <button
                  onClick={() => setEditing(true)}
                  className="mt-2 w-full rounded-xl border border-gold-500/20 bg-gold-500/5 px-4 py-2.5 text-sm font-semibold text-gold-400 hover:bg-gold-500/10"
                >
                  تعديل بيانات الحساب
                </button>
              </div>
            ) : (
              <form onSubmit={saveProfile} className="grid gap-2.5 md:grid-cols-3">
                <input
                  value={eName}
                  onChange={(e) => setEName(e.target.value)}
                  dir="rtl"
                  placeholder="الاسم"
                  className="w-full rounded-xl border border-gold-500/10 bg-ink-900/60 px-4 py-2.5 text-sm text-white focus:border-gold-400/40 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
                />
                <input
                  value={ePhone}
                  onChange={(e) => setEPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
                  dir="ltr"
                  placeholder="الهاتف"
                  className="w-full rounded-xl border border-gold-500/10 bg-ink-900/60 px-4 py-2.5 text-sm text-white focus:border-gold-400/40 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
                />
                <input
                  value={eSubject}
                  onChange={(e) => setESubject(e.target.value)}
                  dir="rtl"
                  placeholder="المادة"
                  className="w-full rounded-xl border border-gold-500/10 bg-ink-900/60 px-4 py-2.5 text-sm text-white focus:border-gold-400/40 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
                />
                <div className="flex gap-2 md:col-span-3">
                  <button type="submit" disabled={saveBusy} className="btn-gold flex-1 rounded-xl py-2.5 text-sm font-bold disabled:opacity-50">
                    {saveBusy ? 'جارٍ الحفظ…' : 'حفظ'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
            {saveMsg && <p className="mt-3 text-xs text-slate-400">{saveMsg}</p>}
          </section>

          {/* Architecture footnote — makes the two-database split explicit */}
          {stats && (
            <p className="px-2 text-center text-[11px] leading-relaxed text-slate-600">
              الهوية: {stats.architecture.identity_source} · بيانات الطلاب: {stats.architecture.student_source} ·
              التخزين المؤقت: {stats.architecture.cache}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function StatTile({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-2xl border border-gold-500/10 bg-white/[0.02] px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-500/70">{label}</p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-slate-500">{hint}</p>
    </div>
  );
}

function Row({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-white/5 pb-2">
      <dt className="text-slate-400">{label}</dt>
      <dd className="truncate text-slate-200" dir={ltr ? 'ltr' : 'rtl'}>
        {value}
      </dd>
    </div>
  );
}
