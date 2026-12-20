'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  HeartPulse,
  Pencil,
  RefreshCw,
  School,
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
import { DashboardShell, type ShellNavItem } from './DashboardShell';

interface Props {
  account: TeacherAccount;
  onLogout: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

type TabId = 'students' | 'health' | 'account';

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'م';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

const TABS: ShellNavItem[] = [
  { id: 'students', label: 'طلابي والدرجات', desc: 'إدارة طلابك وإدخال الدرجات والحضور', icon: Users },
  { id: 'health', label: 'السجل الطبي', desc: 'بحث بالرقم القومي وبطاقة الطوارئ', icon: HeartPulse, health: true },
  { id: 'account', label: 'حسابي', desc: 'بيانات التواصل والمادة الدراسية', icon: User },
];

export function TeacherDashboard({
  account: initial,
  onLogout,
  theme,
  onToggleTheme,
}: Props) {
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
    <DashboardShell
      nav={TABS}
      active={tab}
      onNav={(id) => setTab(id as TabId)}
      title="بوابة المعلّم"
      user={{
        name: account.name,
        role: account.is_verified ? 'معلّم مُفعّل' : 'قيد المراجعة',
        sub: account.subject || undefined,
        initials: getInitials(account.name),
      }}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={onToggleTheme}
    >
      {!account.is_verified && (
        <div className="mb-5">
          <NoticeBanner
            kind="warning"
            message="حسابك قيد المراجعة من قِبل الإدارة. بعض الميزات قد تكون محدودة حتى يتم التفعيل."
          />
        </div>
      )}

      {loading ? (
        <div className="surface-card flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl">
          <RefreshCw className="h-6 w-6 animate-spin text-[var(--ink-3)]" strokeWidth={1.8} />
          <p className="text-[13px] font-medium text-[var(--ink-2)]">جارٍ تحميل لوحة المعلّم…</p>
        </div>
      ) : (
        <div className="space-y-5">
          {error && <NoticeBanner kind="error" message={error} />}

          {/* KPI strip */}
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCell
              icon={Users}
              label="طلابي"
              value={totalStudents}
              hint="الطلاب المرتبطون بك"
            />
            <StatCell icon={School} label="الفصول" value={stats?.totals.classes ?? 0} hint="فصل / صف مختلف" />
            <StatCell icon={GraduationCap} label="المدارس" value={stats?.totals.schools ?? 0} hint="ضمن قائمتك" />
            <StatCell
              icon={BookOpen}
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
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4 md:px-6">
                <div>
                  <h2 className="text-[14px] font-bold text-[var(--ink)]">بيانات حسابي</h2>
                  <p className="mt-0.5 text-xs text-[var(--ink-3)]">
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
                    className="btn-outline h-9 rounded-lg px-3.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>تعديل</span>
                  </button>
                )}
              </header>

              {saveMsg && (
                <div className="border-b border-[var(--line)] px-5 py-3.5 md:px-6">
                  <NoticeBanner kind={saveMsg.kind} message={saveMsg.text} />
                </div>
              )}

              {!editing ? (
                <dl className="divide-y divide-[var(--line)]">
                  <InfoRow label="الاسم الكامل" value={account.name} />
                  <InfoRow label="البريد الإلكتروني" value={account.email} mono />
                  <InfoRow label="رقم الهاتف" value={account.phone || '—'} mono />
                  <InfoRow label="المادة الدراسية" value={account.subject || '—'} />
                </dl>
              ) : (
                <form onSubmit={saveProfile} className="space-y-4 p-5 md:p-6">
                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block">
                      <span className="field-label">الاسم الكامل</span>
                      <input
                        value={eName}
                        onChange={(e) => setEName(e.target.value)}
                        required
                        className="field-input"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">رقم الهاتف</span>
                      <input
                        value={ePhone}
                        onChange={(e) => setEPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
                        dir="ltr"
                        placeholder="01xxxxxxxxx"
                        className="field-input font-mono tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="field-label">المادة الدراسية</span>
                      <input
                        value={eSubject}
                        onChange={(e) => setESubject(e.target.value)}
                        placeholder="مثال: الرياضيات"
                        className="field-input"
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--line)] pt-4">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="btn-ghost h-10 rounded-lg px-4 text-xs"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={saveBusy}
                      className="btn-primary h-10 rounded-lg px-5 text-xs disabled:opacity-50"
                    >
                      {saveBusy ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardShell>
  );
}

function StatCell({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="surface-card rounded-xl p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-semibold text-[var(--ink-3)]">{label}</p>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--surface-3)] text-[var(--ink-2)] ring-1 ring-[var(--line)]">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
      </div>
      <p
        dir="ltr"
        className="mt-2 text-end text-[26px] font-bold leading-none tabular-nums text-[var(--ink)]"
      >
        {value}
      </p>
      <p className="mt-1.5 truncate text-[11px] text-[var(--ink-3)]">{hint}</p>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs sm:text-sm md:px-6">
      <dt className="shrink-0 text-[var(--ink-3)]">{label}</dt>
      <dd
        dir={mono ? 'ltr' : 'rtl'}
        className={`truncate font-semibold text-[var(--ink)] ${mono ? 'font-mono tabular-nums' : ''}`}
      >
        {value}
      </dd>
    </div>
  );
}
