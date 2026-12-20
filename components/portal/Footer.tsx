'use client';

export function Footer() {
  return (
    <footer className="no-print border-t border-[#e6e8ec] bg-white/60 dark:border-[#1f2937] dark:bg-[#0a0e17]/60">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-5 md:px-6">
        <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">© {new Date().getFullYear()}</span>{' '}
          إدارتنا الشاملة · صحة لينك
        </p>
      </div>
    </footer>
  );
}
