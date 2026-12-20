'use client';

import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface NoticeBannerProps {
  kind: 'error' | 'success' | 'warning' | 'info';
  message: string;
}

const STYLES = {
  error: {
    wrap: 'border-[var(--emergency-line)] bg-[var(--emergency-soft)] text-[var(--emergency-deep)]',
    iconClass: 'text-[var(--emergency)]',
    icon: AlertCircle,
    role: 'alert' as const,
  },
  success: {
    wrap: 'border-[var(--health-line)] bg-[var(--health-soft)] text-[var(--health-deep)]',
    iconClass: 'text-[var(--health)]',
    icon: CheckCircle2,
    role: 'status' as const,
  },
  warning: {
    wrap: 'border-[var(--amber-line)] bg-[var(--amber-soft)] text-[var(--amber)]',
    iconClass: 'text-[var(--amber)]',
    icon: AlertTriangle,
    role: 'status' as const,
  },
  info: {
    wrap: 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-2)]',
    iconClass: 'text-[var(--ink-3)]',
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
      className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[13px] font-medium ${cfg.wrap}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconClass}`} strokeWidth={2} />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}
