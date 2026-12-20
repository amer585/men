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

  const isMedicalRole = Boolean(
    roleBadge && (roleBadge.includes('طبيب') || roleBadge.includes('صحي') || roleBadge.includes('عيادة')),
  );

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#e6e8ec] bg-white/90 backdrop-blur-md dark:border-[#1f2937] dark:bg-[#0a0e17]/90">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <button
          type="button"
          onClick={onHome}
          className="group flex items-center gap-2.5 rounded-lg text-right transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40"
        >
          <Logo size={32} />
          <div className="flex flex-col leading-none">
            <span className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
              إدارتنا الشاملة
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
              <span>صحة لينك</span>
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {loggedIn && (identity || roleBadge) && (
            <div className="hidden items-center gap-2 rounded-lg border border-[#e6e8ec] bg-[#f9fafb] px-2.5 py-1.5 text-xs dark:border-[#1f2937] dark:bg-[#111622] sm:flex">
              {identity && (
                <span className="max-w-[160px] truncate font-semibold text-slate-800 dark:text-slate-100">
                  {identity}
                </span>
              )}
              {identity && roleBadge && (
                <span className="h-3.5 w-px bg-[#e6e8ec] dark:bg-[#1f2937]" aria-hidden="true" />
              )}
              {roleBadge && (
                <span
                  className={
                    isMedicalRole
                      ? 'inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#059669] dark:text-emerald-400'
                      : 'text-[11px] font-medium text-slate-500 dark:text-slate-400'
                  }
                >
                  {isMedicalRole && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                  )}
                  {roleBadge}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'تفعيل الوضع الداكن' : 'تفعيل الوضع الفاتح'}
            title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e6e8ec] bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40 dark:border-[#1f2937] dark:bg-[#111622] dark:text-slate-300 dark:hover:bg-[#1a2233] dark:hover:text-white"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {loggedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e6e8ec] bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-[#e11d48] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/25 dark:border-[#1f2937] dark:bg-[#111622] dark:text-slate-200 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>تسجيل الدخول</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
