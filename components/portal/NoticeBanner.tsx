'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface NoticeBannerProps {
  kind: 'error' | 'success' | 'warning' | 'info';
  message: string;
}

const STYLES = {
  error: {
    wrap: 'border-rose-200/90 bg-rose-50/75 text-rose-900 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200',
    iconClass: 'text-[#e11d48] dark:text-rose-400',
    icon: AlertCircle,
    role: 'alert' as const,
  },
  success: {
    wrap: 'border-emerald-200/90 bg-emerald-50/75 text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200',
    iconClass: 'text-[#059669] dark:text-emerald-400',
    icon: CheckCircle2,
    role: 'status' as const,
  },
  warning: {
    wrap: 'border-amber-200/90 bg-amber-50/75 text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200',
    iconClass: 'text-amber-600 dark:text-amber-400',
    icon: AlertTriangle,
    role: 'status' as const,
  },
  info: {
    wrap: 'border-[#e6e8ec] bg-white text-slate-700 dark:border-[#1f2937] dark:bg-[#111622] dark:text-slate-200',
    iconClass: 'text-slate-500 dark:text-slate-400',
    icon: Info,
    role: 'status' as const,
  },
};

export function NoticeBanner({ kind, message }: NoticeBannerProps) {
  const cfg = STYLES[kind];
  const Icon = cfg.icon;
  return (
    <div
      role={cfg.role}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-medium ${cfg.wrap}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconClass}`} strokeWidth={1.85} />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}
