'use client';

import { LogIn, LogOut, Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';

interface HeaderProps {
  view: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onHome: () => void;
  onLogin: () => void;
  onLogout?: () => void;
  identity?: string;
  roleBadge?: string;
}

export function Header({
  view,
  theme,
  onToggleTheme,
  onHome,
  onLogin,
  onLogout,
  identity,
  roleBadge,
}: HeaderProps) {
  const isPublicView =
    view === 'landing' ||
    view === 'login' ||
    view.includes('login') ||
    view.includes('register');
  const loggedIn = !isPublicView;
  const onDarkStage = view === 'landing';

  return (
    <header
      className={
        onDarkStage
          ? 'no-print sticky top-0 z-40 border-b border-white/10 bg-[#0a0e17]/90 backdrop-blur-xl supports-[backdrop-filter]:bg-[#0a0e17]/75'
          : 'no-print sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--canvas)]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[var(--canvas)]/70'
      }
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        {/* Brand lockup */}
        <button
          type="button"
          onClick={onHome}
          className="group flex items-center gap-3 rounded-xl py-1.5 pr-1 transition-opacity hover:opacity-90 focus-visible:outline-none"
          aria-label="الصفحة الرئيسية"
        >
          <Logo size={38} />
          <span className="flex flex-col items-start leading-none">
            <span
              className={`text-[15px] font-bold ${onDarkStage ? 'text-white' : 'text-[var(--ink)]'}`}
            >
              إدارتنا الشاملة
            </span>
            <span className="mt-1.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--health)]" aria-hidden="true" />
              <span
                className={`text-[11px] font-semibold ${onDarkStage ? 'text-white/55' : 'text-[var(--ink-3)]'}`}
              >
                صحة لينك
              </span>
            </span>
          </span>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {loggedIn && (identity || roleBadge) && (
            <div className="hidden items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surface)] py-1.5 pe-4 ps-1.5 shadow-[0_1px_2px_rgba(12,20,36,0.04)] sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--nav-active)] text-[11px] font-bold text-[var(--nav-active-text)]">
                {(identity || '؟').trim().slice(0, 1)}
              </span>
              <span className="flex flex-col items-start leading-none">
                {identity && (
                  <span className="max-w-[150px] truncate text-xs font-semibold text-[var(--ink)]">
                    {identity}
                  </span>
                )}
                {roleBadge && (
                  <span className="mt-1 text-[10px] font-medium text-[var(--ink-3)]">
                    {roleBadge}
                  </span>
                )}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
            title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all focus-visible:outline-none ${
              onDarkStage
                ? 'border-white/15 bg-white/[0.06] text-white/70 hover:border-white/30 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--ink)]/20'
            }`}
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>

          {loggedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="btn-outline h-10 rounded-full px-4 text-xs hover:!border-[var(--emergency-line)] hover:!bg-[var(--emergency-soft)] hover:!text-[var(--emergency-deep)]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>خروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className={
                onDarkStage
                  ? 'flex h-10 items-center justify-center gap-2 rounded-full bg-white px-5 text-[13px] font-bold text-[#0c1424] shadow-[0_8px_24px_-12px_rgba(255,255,255,0.5)] transition-all hover:-translate-y-0.5 hover:bg-white/90 active:translate-y-0'
                  : 'btn-primary h-10 rounded-full px-5 text-[13px]'
              }
            >
              <span>تسجيل الدخول</span>
              <LogIn className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
