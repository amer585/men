'use client';

import { HeartPulse, ShieldCheck, QrCode, Users } from 'lucide-react';
import { Logo } from './Logo';

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'المنصة',
    links: [
      { label: 'المزايا', href: '/#features' },
      { label: 'كيف تعمل', href: '/#how' },
      { label: 'بطاقة الطوارئ', href: '/#emergency' },
      { label: 'الأمان', href: '/#security' },
    ],
  },
  {
    title: 'الحسابات',
    links: [
      { label: 'دخول الطالب', href: '/#login-student' },
      { label: 'دخول المعلّم', href: '/#login-teacher' },
      { label: 'دخول الإدارة', href: '/#login-staff' },
    ],
  },
  {
    title: 'الأدوار',
    links: [
      { label: 'الطالب', href: '/#features' },
      { label: 'المعلّم', href: '/#features' },
      { label: 'الإدارة', href: '/#features' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="no-print border-t border-[var(--line)] bg-[var(--surface)]/70">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <Logo size={36} />
              <span className="flex flex-col items-start leading-none">
                <span className="text-[14.5px] font-bold text-[var(--ink)]">إدارتنا الشاملة</span>
                <span className="mt-1.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--health)]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold text-[var(--ink-3)]">صحة لينك</span>
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[var(--ink-2)]">
              منصة موحّدة لإدارة البيانات الدراسية والحضور والدرجات، مع نظام الرعاية الصحية
              والطوارئ المدرسية وبطاقة الطوارئ QR.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip">
                <Users className="h-3 w-3" />
                طالب · معلّم · إدارة
              </span>
              <span className="chip chip-health">
                <HeartPulse className="h-3 w-3" />
                صحة لينك
              </span>
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map((col) => (
            <nav key={col.title} className="md:col-span-2">
              <h3 className="text-[12px] font-bold text-[var(--ink)]">{col.title}</h3>
              <ul className="mt-3.5 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-[13px] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* QR note */}
          <div className="md:col-span-2">
            <h3 className="text-[12px] font-bold text-[var(--ink)]">الطوارئ</h3>
            <div className="mt-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3.5">
              <QrCode className="h-6 w-6 text-[var(--ink)]" strokeWidth={1.7} />
              <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--ink-2)]">
                مسح واحد يفتح بطاقة الطوارئ فوراً.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--line)] pt-6 sm:flex-row">
          <p className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-3)]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>
              <span dir="ltr" className="tabular-nums">
                © {new Date().getFullYear()}
              </span>{' '}
              إدارتنا الشاملة · صحة لينك
            </span>
          </p>
          <p className="text-[11.5px] text-[var(--ink-3)]">
            صُنع بعناية لخدمة المدارس المصرية
          </p>
        </div>
      </div>
    </footer>
  );
}
