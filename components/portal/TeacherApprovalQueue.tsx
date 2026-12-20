'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, UserCheck } from 'lucide-react';
import { getPendingTeachers, verifyTeacher, type TeacherAccount } from '@/lib/portalApi';
import { NoticeBanner } from './NoticeBanner';

function getInitials(name?: string | null) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'م';
  return parts.length === 1 ? parts[0].slice(0, 2) : `${parts[0][0]}${parts[1][0]}`;
}

export function TeacherApprovalQueue() {
  const [pending, setPending] = useState<TeacherAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function fetchPending(isCancelled?: () => boolean) {
    try {
      const { pending: list } = await getPendingTeachers();
      if (isCancelled?.()) return;
      setPending(list ?? []);
      setError(null);
    } catch (e) {
      if (isCancelled?.()) return;
      setError(e instanceof Error ? e.message : 'فشل تحميل حسابات المعلّمين.');
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  }

  function load() {
    setLoading(true);
    setError(null);
    return fetchPending();
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { pending: list } = await getPendingTeachers();
        if (cancelled) return;
        setPending(list ?? []);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'فشل تحميل حسابات المعلّمين.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function approve(id: string, name: string) {
    setBusyId(id);
    setError(null);
    setResult(null);
    try {
      await verifyTeacher(id);
      setResult(`تم اعتماد حساب «${name}» بنجاح.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل اعتماد الحساب.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error && <NoticeBanner kind="error" message={error} />}
      {result && <NoticeBanner kind="success" message={result} />}

      <section className="surface-card overflow-hidden rounded-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 md:px-6">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">
              قائمة اعتماد المعلّمين (<span className="tabular-nums">{pending.length}</span>)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            <span>تحديث</span>
          </button>
        </header>

        {loading ? (
          <div className="flex min-h-[180px] items-center justify-center">
            <RefreshCw className="h-5 w-5 animate-spin text-slate-400" strokeWidth={1.75} />
          </div>
        ) : pending.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <CheckCircle2 className="mx-auto mb-2.5 h-7 w-7 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              لا توجد حسابات بانتظار الاعتماد
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              ستظهر هنا طلبات المعلّمين الجديدة المسجّلة عبر بوابة المعلّمين فور وصولها.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {pending.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30 md:px-6"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {getInitials(t.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {t.name}
                    </p>
                    <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                      {t.email}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.subject && (
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {t.subject}
                        </span>
                      )}
                      {t.phone && (
                        <span dir="ltr" className="font-mono tabular-nums">
                          {t.phone}
                        </span>
                      )}
                      <span className="tabular-nums">
                        · {new Date(t.created_at).toLocaleDateString('ar-EG')}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => approve(t.id, t.name)}
                  disabled={busyId === t.id}
                  className="btn-primary shrink-0 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {busyId === t.id ? 'جارٍ الاعتماد…' : 'اعتماد الحساب'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
