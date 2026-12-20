'use client';

import { useState } from 'react';
import { Award, Bell, Calendar, FileText, Megaphone, Users } from 'lucide-react';
import type { PortalData } from '@/lib/portalApi';

const CATEGORY_CONFIG: Record<string, { label: string; icon: typeof Bell }> = {
  exams: { label: 'امتحانات', icon: FileText },
  meetings: { label: 'اجتماعات', icon: Users },
  trips: { label: 'رحلات', icon: Calendar },
  awards: { label: 'تكريم', icon: Award },
  schedule: { label: 'جدول', icon: Calendar },
  general: { label: 'عام', icon: Megaphone },
};

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
    ];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return iso;
  }
}

export function TabAnnouncements({ data }: { data: PortalData }) {
  const [filter, setFilter] = useState<'all' | 'high'>('all');

  if (data.announcements.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center gap-2.5 rounded-2xl px-6 py-16 text-center">
        <Bell className="h-8 w-8 text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          لا توجد إعلانات حالياً
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ستصلك الإعلانات والتنبيهات المدرسية المهمة هنا فور نشرها.
        </p>
      </div>
    );
  }

  const highCount = data.announcements.filter((a) => a.importance === 'high').length;
  const visible =
    filter === 'high'
      ? data.announcements.filter((a) => a.importance === 'high')
      : data.announcements;

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
        <div>
          <h2 className="text-sm font-bold text-slate-950 dark:text-white">الإعلانات المدرسية</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums font-semibold">{data.announcements.length}</span> إعلان
            {highCount > 0 ? (
              <>
                {' '}· <span className="tabular-nums font-semibold text-rose-600 dark:text-rose-400">{highCount} هام</span>
              </>
            ) : null}
          </p>
        </div>

        {highCount > 0 && (
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                filter === 'all'
                  ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              الكل
            </button>
            <button
              type="button"
              onClick={() => setFilter('high')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                filter === 'high'
                  ? 'bg-white text-rose-700 shadow-xs dark:bg-slate-900 dark:text-rose-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              هام فقط
            </button>
          </div>
        )}
      </header>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {visible.map((a) => {
          const cat = CATEGORY_CONFIG[a.category] || CATEGORY_CONFIG.general;
          const Icon = cat.icon;
          const isHigh = a.importance === 'high';
          return (
            <article
              key={a.id}
              className={`px-5 py-5 transition hover:bg-slate-50/60 dark:hover:bg-slate-800/25 ${
                isHigh ? 'border-r-2 border-r-rose-500' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    isHigh
                      ? 'border-rose-200/80 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-400'
                      : 'border-slate-200/80 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                        {a.title}
                      </h3>
                      {isHigh && (
                        <span className="rounded-md border border-rose-200/80 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-500/10 dark:text-rose-400">
                          هام
                        </span>
                      )}
                      <span className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                        {cat.label}
                      </span>
                    </div>
                    <time className="text-[11px] tabular-nums text-slate-400">
                      {formatDate(a.created_at)}
                    </time>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {a.content}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
