'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  CheckSquare,
  ClipboardCheck,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  LogOut,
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

interface Props {
  user: StaffUser;
  onLogout: () => void;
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

export function StaffDashboard({ user, onLogout }: Props) {
  const role = norm(user.role);
  const roleLabel = ROLE_LABELS[role] ?? user.role;

  const tabs: { id: TabId; label: string; desc: string; icon: typeof LayoutDashboard; health?: boolean }[] = [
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
    <div className="animate-rise space-y-6">
      {/* Executive Header + Underline Tabs */}
      <section className="surface-card overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  بوابة الإدارة
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {roleLabel}
                </span>
              </div>
              <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white md:text-2xl">
                {displayName}
              </h1>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                {user.school_name && user.school_name !== 'ALL' ? user.school_name : 'نطاق إداري شامل'}
                {user.admin_zone && user.admin_zone !== 'ALL' ? ` · ${user.admin_zone}` : ''}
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
          aria-label="أقسام بوابة الإدارة"
          className="no-print overflow-x-auto border-t border-slate-200/80 px-3 dark:border-slate-800 md:px-5"
        >
          <div className="flex min-w-max items-center gap-1">
            {tabs.map((t) => {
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

      {/* Active Tab Content */}
      <div key={tab} className="animate-tab-rise">
        {tab === 'overview' && (
          <div className="space-y-5">
            {/* Medical Lookup Highlight */}
            <div className="surface-card flex flex-col items-start justify-between gap-4 rounded-2xl border-emerald-200/80 p-5 dark:border-emerald-900/60 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5 sm:items-center">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <HeartPulse className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                    الوصول المباشر للسجل الطبي
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    ابحث بالرقم القومي للطالب (14 رقمًا) لعرض أو تحديث بيانات الطوارئ وفصيلة الدم ورمز QR.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('health')}
                className="btn-health inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <span>فتح السجل الطبي</span>
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-5">
              {/* Role & Scope Definition List */}
              <section className="surface-card overflow-hidden rounded-2xl lg:col-span-2">
                <header className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
                    نطاق الصلاحية الإداري
                  </h2>
                </header>
                <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  <ScopeRow label="الدور الوظيفي" value={roleLabel} />
                  <ScopeRow label="المدرسة / الجهة" value={user.school_name || '—'} />
                  <ScopeRow label="الإدارة التعليمية" value={user.admin_zone || '—'} />
                  <ScopeRow label="كود المحافظة" value={user.gov_code || '—'} mono />
                </dl>
              </section>

              {/* Quick Tools Grid */}
              <section className="surface-card overflow-hidden rounded-2xl lg:col-span-3">
                <header className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
                    الأدوات المتاحة لدورك
                  </h2>
                </header>
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {quickTabs.map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-right transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            t.health
                              ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-500/10 dark:text-emerald-400'
                              : 'border-slate-200/80 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-slate-950 dark:text-white sm:text-sm">
                            {t.label}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {t.desc}
                          </p>
                        </div>
                        <ArrowLeft
                          className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:-translate-x-0.5 group-hover:text-slate-600 dark:text-slate-600 dark:group-hover:text-slate-300"
                          strokeWidth={1.75}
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
            <header className="border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">إضافة طالب جديد</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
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
    </div>
  );
}

function ScopeRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs sm:text-sm">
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
