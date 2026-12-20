'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HeartPulse,
  LogOut,
  Pencil,
  RefreshCw,
  User,
  Users,
} from 'lucide-react';
import {
  getTeacherDashboardStats,
  getTeacherProfile,
  updateTeacherProfile,
  type LinkedStudent,
  type TeacherAccount,
  type TeacherDashboardStats,
} from '@/lib/portalApi';
import { NoticeBanner } from './NoticeBanner';
import { MedicalLookupPanel } from './MedicalLookupPanel';
import { TeacherStudentManager } from './TeacherStudentManager';

interface Props {
  account: TeacherAccount;
  onLogout: () => void;
}

type TabId = 'students' | 'health' | 'account';

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'م';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

const TABS: { id: TabId; label: string; icon: typeof Users; health?: boolean }[] = [
  { id: 'students', label: 'طلابي والدرجات', icon: Users },
  { id: 'health', label: 'السجل الطبي', icon: HeartPulse, health: true },
  { id: 'account', label: 'حسابي', icon: User },
];

export function TeacherDashboard({ account: initial, onLogout }: Props) {
  const [account, setAccount] = useState<TeacherAccount>(initial);
  const [stats, setStats] = useState<TeacherDashboardStats | null>(null);
  const [roster, setRoster] = useState<LinkedStudent[]>([]);
  const [rosterCount, setRosterCount] = useState<number | null>(null);
  const [tab, setTab] = useState<TabId>('students');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [eName, setEName] = useState(initial.name);
  const [ePhone, setEPhone] = useState(initial.phone ?? '');
  const [eSubject, setESubject] = useState(initial.subject ?? '');
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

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
          setEName(profile.name);
          setEPhone(profile.phone ?? '');
          setESubject(profile.subject ?? '');
          setStats(dash);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'فشل تحميل البيانات.');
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
        subject: eSubject.trim() || undefined,
      });
      setAccount(updated);
      setEditing(false);
      setSaveMsg({ kind: 'success', text: 'تم حفظ بيانات حسابك بنجاح.' });
    } catch (err) {
      setSaveMsg({ kind: 'error', text: err instanceof Error ? err.message : 'تعذّر حفظ التعديلات.' });
    } finally {
      setSaveBusy(false);
    }
  }

  const totalStudents = rosterCount ?? stats?.totals.students ?? 0;

  const quickStudents = useMemo(
    () =>
      roster.map((s) => ({
        id: s.student_id,
        name: s.student_name_ar || 'بدون اسم',
        grade: s.grade_level,
      })),
    [roster],
  );

  return (
    <div className="animate-rise space-y-6">
      {/* Executive Header + Underline Tabs */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100">
              {getInitials(account.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  بوابة المعلّم
                </span>
                {account.is_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                    <span>مُفعّل</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-900/60 dark:bg-amber-500/10 dark:text-amber-400">
                    <Clock className="h-3 w-3" strokeWidth={2} />
                    <span>قيد المراجعة</span>
                  </span>
                )}
              </div>
              <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white md:text-2xl">
                {account.name}
              </h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                <span>{account.subject || 'مادة غير محددة'}</span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span dir="ltr" className="truncate font-mono text-xs">
                  {account.email}
                </span>
                {account.phone && (
                  <>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span dir="ltr" className="font-mono text-xs tabular-nums">
                      {account.phone}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="no-print inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 sm:self-center"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>خروج</span>
          </button>
        </div>

        <nav
          aria-label="أقسام بوابة المعلّم"
          className="no-print overflow-x-auto border-t border-slate-200/80 px-3 dark:border-slate-800 md:px-5"
        >
          <div className="flex min-w-max items-center gap-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-semibold transition sm:text-[13px] ${
                    active
                      ? t.health
                        ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                        : 'border-slate-900 text-slate-950 dark:border-white dark:text-white'
                      : t.health
                        ? 'border-transparent text-emerald-700/80 hover:border-emerald-200 hover:text-emerald-700 dark:text-emerald-400/80 dark:hover:border-emerald-800 dark:hover:text-emerald-300'
                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.75} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      {!account.is_verified && (
        <NoticeBanner
          kind="warning"
          message="حسابك قيد المراجعة من قِبل الإدارة. بعض الميزات قد تكون محدودة حتى يتم التفعيل."
        />
      )}

      {loading ? (
        <div className="surface-card flex min-h-[200px] flex-col items-center justify-center gap-2.5 rounded-2xl">
          <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
          <p className="text-xs font-medium text-slate-500">جارٍ تحميل لوحة المعلّم…</p>
        </div>
      ) : (
        <>
          {error && <NoticeBanner kind="error" message={error} />}

          {/* Unified KPI Strip */}
          <section className="surface-card grid grid-cols-2 divide-y divide-slate-100 overflow-hidden rounded-2xl dark:divide-slate-800/80 md:grid-cols-4 md:divide-x md:divide-x-reverse md:divide-y-0">
            <StatCell label="طلابي" value={totalStudents} hint="الطلاب المرتبطون بك" />
            <StatCell label="الفصول" value={stats?.totals.classes ?? 0} hint="فصل / صف مختلف" />
            <StatCell label="المدارس" value={stats?.totals.schools ?? 0} hint="ضمن قائمتك" />
            <StatCell
              label="الصفوف"
              value={stats?.totals.grades.length ?? 0}
              hint={stats?.totals.grades.length ? stats.totals.grades.join(' · ') : 'لا يوجد'}
            />
          </section>

          {/* Keep TeacherStudentManager mounted so roster quick-chips remain populated */}
          <div className={tab === 'students' ? 'animate-tab-rise block' : 'hidden'}>
            <TeacherStudentManager onRosterChange={setRosterCount} onRosterData={setRoster} />
          </div>

          {tab === 'health' && (
            <div className="animate-tab-rise">
              <MedicalLookupPanel quickStudents={quickStudents} />
            </div>
          )}

          {tab === 'account' && (
            <section className="surface-card animate-tab-rise overflow-hidden rounded-2xl">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
                <div>
                  <h2 className="text-sm font-bold text-slate-950 dark:text-white">بيانات حسابي</h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    إدارة معلومات التواصل والمادة الدراسية الخاصة بك
                  </p>
                </div>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setEName(account.name);
                      setEPhone(account.phone ?? '');
                      setESubject(account.subject ?? '');
                      setEditing(true);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>تعديل</span>
                  </button>
                )}
              </header>

              {saveMsg && (
                <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80 md:px-6">
                  <NoticeBanner kind={saveMsg.kind} message={saveMsg.text} />
                </div>
              )}

              {!editing ? (
                <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  <InfoRow label="الاسم الكامل" value={account.name} />
                  <InfoRow label="البريد الإلكتروني" value={account.email} mono />
                  <InfoRow label="رقم الهاتف" value={account.phone || '—'} mono />
                  <InfoRow label="المادة الدراسية" value={account.subject || '—'} />
                </dl>
              ) : (
                <form onSubmit={saveProfile} className="space-y-4 p-5 md:p-6">
                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        الاسم الكامل
                      </span>
                      <input
                        value={eName}
                        onChange={(e) => setEName(e.target.value)}
                        required
                        className="field-input"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        رقم الهاتف
                      </span>
                      <input
                        value={ePhone}
                        onChange={(e) => setEPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
                        dir="ltr"
                        placeholder="01xxxxxxxxx"
                        className="field-input font-mono tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        المادة الدراسية
                      </span>
                      <input
                        value={eSubject}
                        onChange={(e) => setESubject(e.target.value)}
                        placeholder="مثال: الرياضيات"
                        className="field-input"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={saveBusy}
                      className="btn-primary rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      {saveBusy ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}

function StatCell({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="px-5 py-4">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">
        {value}
      </p>
      <p className="mt-0.5 truncate text-[11px] text-slate-400">{hint}</p>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs sm:text-sm md:px-6">
      <dt className="shrink-0 text-slate-500 dark:text-slate-400">{label}</dt>
      <dd
        dir={mono ? 'ltr' : 'rtl'}
        className={`truncate font-semibold text-slate-900 dark:text-slate-100 ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
