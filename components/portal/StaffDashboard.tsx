'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  CheckSquare,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { StaffUser } from '@/lib/portalApi';
import { AddStudent } from './AddStudent';
import { RosterEditor } from './RosterEditor';
import { AttendanceEditor } from './AttendanceEditor';
import { TeacherClassAssigner } from './TeacherClassAssigner';
import { TeacherApprovalQueue } from './TeacherApprovalQueue';
import { AddTeacherStaff } from './AddTeacherStaff';
import { MedicalLookupPanel } from './MedicalLookupPanel';
import { DashboardShell, type ShellNavItem } from './DashboardShell';

interface Props {
  user: StaffUser;
  onLogout: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

type TabId = 'overview' | 'health' | 'students' | 'grades' | 'attendance' | 'assign' | 'approve' | 'addteacher';

const ROLE_LABELS: Record<string, string> = {
  admin: 'مدير عام',
  principal: 'مدير مدرسة',
  directorate: 'إدارة تعليمية',
  directorate_manager: 'مدير إدارة تعليمية',
  district: 'حي / منطقة',
  district_manager: 'مدير حي / منطقة',
  teacher: 'معلّم',
};

function norm(role: string | undefined) {
  return String(role || '').trim().toLowerCase();
}

function canApprove(role: string) {
  const r = norm(role);
  return ['admin', 'principal', 'directorate', 'directorate_manager', 'district', 'district_manager'].includes(r);
}

function canAssignClass(role: string) {
  const r = norm(role);
  return r === 'admin' || r === 'principal' || r.includes('manager') || r === 'directorate' || r === 'district';
}

function canAddTeacherStaff(role: string) {
  return norm(role) === 'principal';
}

function canEnrollStudent(role: string) {
  return norm(role) !== 'teacher';
}

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'إ';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

export function StaffDashboard({ user, onLogout, theme, onToggleTheme }: Props) {
  const role = norm(user.role);
  const roleLabel = ROLE_LABELS[role] ?? user.role;

  const tabs: (ShellNavItem & { desc: string })[] = [
    { id: 'overview', label: 'نظرة عامة', desc: 'ملخص الصلاحيات والوصول السريع', icon: LayoutDashboard },
    { id: 'health', label: 'السجل الطبي', desc: 'البحث بالرقم القومي وإدارة السجلات الطبية', icon: HeartPulse, health: true },
  ];

  if (canEnrollStudent(role)) {
    tabs.push({ id: 'students', label: 'إضافة طالب', desc: 'تسجيل طالب جديد في قاعدة البيانات', icon: UserPlus });
  }
  tabs.push({ id: 'grades', label: 'الدرجات', desc: 'إدخال وتعديل درجات الفصول', icon: GraduationCap });
  tabs.push({ id: 'attendance', label: 'الحضور', desc: 'تسجيل حضور وغياب الطلاب يومياً', icon: ClipboardCheck });
  if (canAssignClass(role)) {
    tabs.push({ id: 'assign', label: 'تكليف المعلّمين', desc: 'إسناد الفصول والمواد للمعلّمين', icon: Users });
  }
  if (canApprove(role)) {
    tabs.push({ id: 'approve', label: 'اعتماد المعلّمين', desc: 'مراجعة وتفعيل حسابات المعلّمين الجديدة', icon: UserCheck });
  }
  if (canAddTeacherStaff(role)) {
    tabs.push({ id: 'addteacher', label: 'إضافة معلّم', desc: 'إنشاء حساب معلّم ضمن مدرستك', icon: CheckSquare });
  }

  const [tab, setTab] = useState<TabId>('overview');

  const defaults = {
    gov_code: user.gov_code && user.gov_code !== '—' ? user.gov_code : undefined,
    admin_zone: user.admin_zone && user.admin_zone !== 'ALL' ? user.admin_zone : undefined,
    school_name: user.school_name && user.school_name !== 'ALL' ? user.school_name : undefined,
  };

  const displayName = user.teacher_name_ar || user.name || roleLabel;
  const quickTabs = tabs.filter((t) => t.id !== 'overview');

  return (
    <DashboardShell
      nav={tabs}
      active={tab}
      onNav={(id) => setTab(id as TabId)}
      title="بوابة الإدارة"
      user={{
        name: displayName,
        role: roleLabel,
        sub: user.school_name && user.school_name !== 'ALL' ? user.school_name : undefined,
        initials: getInitials(displayName),
      }}
      onLogout={onLogout}
      theme={theme}
      onToggleTheme={onToggleTheme}
    >
      <div key={tab} className="animate-tab-rise">
        {tab === 'overview' && (
          <div className="space-y-5">
            {/* Medical Lookup Highlight */}
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--health-line)] bg-[var(--health-soft)] p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5 sm:items-center">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--health)] text-white shadow-[0_2px_8px_-2px_rgba(5,150,105,0.5)]">
                  <HeartPulse className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[var(--ink)]">
                    الوصول المباشر للسجل الطبي
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-2)]">
                    ابحث بالرقم القومي للطالب (14 رقمًا) لعرض أو تحديث بيانات الطوارئ وفصيلة الدم ورمز QR.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('health')}
                className="btn-health h-10 shrink-0 rounded-xl px-4 text-xs"
              >
                <span>فتح السجل الطبي</span>
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.9} />
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-5">
              {/* Role & Scope Definition List */}
              <section className="surface-card overflow-hidden rounded-2xl lg:col-span-2">
                <header className="border-b border-[var(--line)] bg-[var(--surface-2)] px-5 py-3.5">
                  <h2 className="text-xs font-bold text-[var(--ink)]">نطاق الصلاحية الإداري</h2>
                </header>
                <dl className="divide-y divide-[var(--line)]">
                  <ScopeRow label="الدور الوظيفي" value={roleLabel} />
                  <ScopeRow label="المدرسة / الجهة" value={user.school_name || '—'} />
                  <ScopeRow label="الإدارة التعليمية" value={user.admin_zone || '—'} />
                  <ScopeRow label="كود المحافظة" value={user.gov_code || '—'} mono />
                </dl>
              </section>

              {/* Quick Tools Grid */}
              <section className="surface-card overflow-hidden rounded-2xl lg:col-span-3">
                <header className="border-b border-[var(--line)] bg-[var(--surface-2)] px-5 py-3.5">
                  <h2 className="text-xs font-bold text-[var(--ink)]">الأدوات المتاحة لدورك</h2>
                </header>
                <div className="divide-y divide-[var(--line)]">
                  {quickTabs.map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id as TabId)}
                        className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-right transition hover:bg-[var(--surface-2)]"
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${
                            t.health
                              ? 'bg-[var(--health-soft)] text-[var(--health-deep)] ring-[var(--health-line)]'
                              : 'bg-[var(--surface-3)] text-[var(--ink-2)] ring-[var(--line)]'
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.8} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[var(--ink)] sm:text-[13.5px]">
                            {t.label}
                          </p>
                          <p className="truncate text-[11px] text-[var(--ink-3)]">{t.desc}</p>
                        </div>
                        <ArrowLeft
                          className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:-translate-x-0.5 group-hover:text-[var(--ink)]"
                          strokeWidth={1.8}
                        />
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {tab === 'health' && <MedicalLookupPanel />}

        {tab === 'students' && (
          <section className="surface-card overflow-hidden rounded-2xl">
            <header className="border-b border-[var(--line)] px-5 py-4 md:px-6">
              <h2 className="text-sm font-bold text-[var(--ink)]">إضافة طالب جديد</h2>
              <p className="mt-0.5 text-xs text-[var(--ink-3)]">
                أدخل بيانات الطالب الأساسية لتسجيله في المنظومة المدرسية.
              </p>
            </header>
            <div className="p-5 md:p-6">
              <AddStudent defaults={defaults} />
            </div>
          </section>
        )}

        {tab === 'grades' && <RosterEditor />}
        {tab === 'attendance' && <AttendanceEditor />}
        {tab === 'assign' && <TeacherClassAssigner />}
        {tab === 'approve' && <TeacherApprovalQueue />}
        {tab === 'addteacher' && <AddTeacherStaff />}
      </div>
    </DashboardShell>
  );
}

function ScopeRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs sm:text-sm">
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
