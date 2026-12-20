'use client';

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';

export interface ShellNavItem {
  id: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
  health?: boolean;
}

interface DashboardShellProps {
  nav: ShellNavItem[];
  active: string;
  onNav: (id: string) => void;
  /** e.g. "بوابة المعلّم" — shown in the topbar and sidebar context */
  title: string;
  user: {
    name: string;
    role?: string;
    sub?: string;
    initials: string;
  };
  onLogout: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  children: ReactNode;
}

export function DashboardShell({
  nav,
  active,
  onNav,
  title,
  user,
  onLogout,
  theme,
  onToggleTheme,
  children,
}: DashboardShellProps) {
  const activeItem = nav.find((n) => n.id === active) ?? nav[0];
  const ActiveIcon = activeItem?.icon;

  return (
    <div className="min-h-screen">
      {/* ================= SIDEBAR (desktop) ================= */}
      <aside className="no-print fixed inset-y-0 right-0 z-40 hidden w-[254px] flex-col border-l border-[var(--line)] bg-[var(--surface)] lg:flex">
        {/* Brand */}
        <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-5 py-4">
          <Logo size={34} />
          <span className="flex flex-col items-start leading-none">
            <span className="text-[13.5px] font-bold text-[var(--ink)]">إدارتنا الشاملة</span>
            <span className="mt-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--health)]" aria-hidden="true" />
              <span className="text-[10.5px] font-semibold text-[var(--ink-3)]">صحة لينك</span>
            </span>
          </span>
        </div>

        {/* Portal label */}
        <p className="px-5 pb-1 pt-5 text-[10.5px] font-bold tracking-[0.08em] text-[var(--ink-3)]">
          {title}
        </p>

        {/* Nav */}
        <nav aria-label="أقسام اللوحة" className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-1">
            {nav.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`nav-item ${isActive ? 'is-active' : ''} ${
                      item.health ? 'is-health' : ''
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0"
                      strokeWidth={isActive ? 2.1 : 1.8}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User card */}
        <div className="border-t border-[var(--line)] p-3.5">
          <div className="flex items-center gap-2.5 rounded-xl bg-[var(--surface-3)] p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--nav-active)] text-[13px] font-bold text-[var(--nav-active-text)]">
              {user.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-[var(--ink)]">{user.name}</p>
              {user.role && (
                <p className="truncate text-[10.5px] font-medium text-[var(--ink-3)]">
                  {user.role}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onLogout}
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-3)] transition-colors hover:bg-[var(--emergency-soft)] hover:text-[var(--emergency-deep)] focus-visible:outline-none"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </aside>

      {/* ================= CONTENT ================= */}
      <div className="flex min-h-screen flex-col lg:mr-[254px]">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--canvas)]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[var(--canvas)]/70">
          <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-7">
            {/* Mobile brand / desktop section title */}
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex items-center gap-2.5 lg:hidden">
                <Logo size={32} />
                <span className="flex flex-col items-start leading-none">
                  <span className="text-[13px] font-bold text-[var(--ink)]">إدارتنا الشاملة</span>
                  <span className="mt-1 flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[var(--health)]"
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-semibold text-[var(--ink-3)]">صحة لينك</span>
                  </span>
                </span>
              </span>

              <span className="hidden items-center gap-2.5 lg:flex">
                {ActiveIcon && (
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      activeItem?.health
                        ? 'bg-[var(--health-soft)] text-[var(--health-deep)] ring-1 ring-[var(--health-line)]'
                        : 'bg-[var(--surface-3)] text-[var(--ink)] ring-1 ring-[var(--line)]'
                    }`}
                  >
                    <ActiveIcon className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-bold text-[var(--ink)]">
                    {activeItem?.label ?? title}
                  </span>
                  {activeItem?.desc && (
                    <span className="block truncate text-[11px] text-[var(--ink-3)]">
                      {activeItem.desc}
                    </span>
                  )}
                </span>
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] transition-all hover:text-[var(--ink)] focus-visible:outline-none"
                >
                  {theme === 'light' ? (
                    <Moon className="h-4 w-4" strokeWidth={1.8} />
                  ) : (
                    <Sun className="h-4 w-4" strokeWidth={1.8} />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="btn-outline h-10 rounded-full px-4 text-xs lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>خروج</span>
              </button>
            </div>
          </div>

          {/* Mobile pill tabs */}
          <nav
            aria-label="أقسام اللوحة"
            className="flex gap-1.5 overflow-x-auto border-t border-[var(--line)] px-4 py-2.5 lg:hidden"
          >
            {nav.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition ${
                    isActive
                      ? item.health
                        ? 'pill-active-health'
                        : 'pill-active'
                      : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main */}
        <main className="flex-1 px-4 py-6 md:px-7 md:py-8">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
