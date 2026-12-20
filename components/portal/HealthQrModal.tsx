'use client';

import { useEffect, useId, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, HeartPulse, Printer, X } from 'lucide-react';
import { gradeLabel } from '@/lib/schoolData';

interface HealthQrModalProps {
  open: boolean;
  onClose: () => void;
  studentUuid: string;
  studentName: string;
  studentIdNumber: string;
  grade: string | number;
  bloodType?: string | null;
}

export function HealthQrModal({
  open,
  onClose,
  studentUuid,
  studentName,
  studentIdNumber,
  grade,
  bloodType,
}: HealthQrModalProps) {
  const [copied, setCopied] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const emergencyUrl = `${origin}/emergency/${studentUuid}`;

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(emergencyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-rise relative w-full max-w-[420px] rounded-2xl border border-[#e6e8ec] bg-white p-6 shadow-[0_24px_64px_-20px_rgba(15,23,42,0.22)] md:p-7 dark:border-[#1f2937] dark:bg-[#111622] dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="no-print absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-[#e6e8ec] bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-[#1f2937] dark:bg-[#0d121c] dark:text-slate-400 dark:hover:bg-[#182030] dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-[#059669] dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
            <HeartPulse className="h-3.5 w-3.5" />
            <span>جواز السفر الصحي · صحة لينك</span>
          </div>
          <h3 id={titleId} className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {studentName}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            <span>{gradeLabel(grade)}</span>
            {bloodType ? (
              <>
                <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                <span>فصيلة الدم: </span>
                <span
                  dir="ltr"
                  className="font-mono font-semibold tabular-nums text-[#e11d48] dark:text-rose-400"
                >
                  {bloodType}
                </span>
              </>
            ) : null}
          </p>
        </div>

        <div className="mx-auto flex w-fit flex-col items-center rounded-xl border border-[#e6e8ec] bg-white p-5 dark:border-[#2a3446]">
          <QRCodeSVG
            value={emergencyUrl}
            size={196}
            level="M"
            includeMargin={false}
            fgColor="#0f172a"
          />
          <div className="mt-3.5 w-full border-t border-[#eceef2] pt-2.5 text-center">
            <p
              dir="ltr"
              className="font-mono text-[11px] font-medium tabular-nums tracking-wider text-slate-500"
            >
              ID: {studentIdNumber}
            </p>
          </div>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          يمسح المسعفون أو طبيب المدرسة هذا الرمز للوصول الفوري إلى فصيلة الدم والحساسية وجهات اتصال الطوارئ.
        </p>

        <div className="no-print mt-5 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={copyUrl}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e6e8ec] bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#1f2937] dark:bg-[#0d121c] dark:text-slate-200 dark:hover:bg-[#182030]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#059669] dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            )}
            <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e6e8ec] bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#1f2937] dark:bg-[#0d121c] dark:text-slate-200 dark:hover:bg-[#182030]"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>طباعة</span>
          </button>
          <a
            href={emergencyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-health inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>فتح البطاقة</span>
          </a>
        </div>
      </div>
    </div>
  );
}
