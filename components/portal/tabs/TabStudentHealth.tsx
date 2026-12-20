'use client';

import { useCallback, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Calendar,
  Droplets,
  ExternalLink,
  FileText,
  HeartPulse,
  IdCard,
  Maximize2,
  Phone,
  Pill,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { StudentProfile } from '@/lib/portalApi';
import { getFullName, getMedicalByStudentNumber, type MedicalBundle } from '@/lib/medicalApi';
import { formatMedicalValue, isMeaningfulMedicalValue } from '@/lib/medicalOptions';
import { gradeLabel } from '@/lib/schoolData';
import { HealthQrModal } from '../HealthQrModal';
import { NoticeBanner } from '../NoticeBanner';

export function TabStudentHealth({ student }: { student: StudentProfile }) {
  const [bundle, setBundle] = useState<MedicalBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMedicalByStudentNumber(student.ssn_encrypted);
      setConfigured(res.configured !== false);
      if (res.found && res.student) {
        setBundle({
          student: res.student,
          medicalRecord: res.medicalRecord ?? null,
          emergencyContacts: res.emergencyContacts ?? [],
        });
      } else {
        setBundle(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر تحميل البطاقة الصحية.');
    } finally {
      setLoading(false);
    }
  }, [student.ssn_encrypted]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="جارٍ تحميل البطاقة الصحية">
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-32 rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="h-16 w-24 rounded-2xl bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
        <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            <div className="surface-card h-32 rounded-2xl" />
            <div className="surface-card h-32 rounded-2xl" />
            <div className="surface-card h-32 rounded-2xl" />
          </div>
          <div className="surface-card h-56 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="surface-card space-y-4 rounded-2xl p-6">
        <NoticeBanner kind="error" message={error} />
        <button
          type="button"
          onClick={() => void load()}
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>إعادة المحاولة</span>
        </button>
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="surface-card rounded-2xl p-6">
        <NoticeBanner
          kind="warning"
          message="قاعدة البيانات الصحية (صحة لينك) غير متصلة حالياً. يرجى إبلاغ إدارة المدرسة."
        />
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="surface-card rounded-2xl px-6 py-12 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
          <HeartPulse className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          لم يتم تسجيل بطاقتك الصحية بعد
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          يرجى التواصل مع معلمك أو إدارة المدرسة لإنشاء ملفك الطبي وربطه برقمك القومي، ليظهر لك جواز السفر الصحي QR هنا فوراً.
        </p>
        <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/70">
          <IdCard className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium text-slate-500 dark:text-slate-400">رقمك القومي:</span>
          <code
            dir="ltr"
            className="font-mono font-bold tracking-wider text-slate-900 tabular-nums dark:text-slate-100"
          >
            {student.ssn_encrypted}
          </code>
        </div>
      </div>
    );
  }

  const med = bundle.medicalRecord;
  const hasAllergies = isMeaningfulMedicalValue(med?.allergies);
  const hasChronic = isMeaningfulMedicalValue(med?.chronic_conditions);
  const hasMeds = isMeaningfulMedicalValue(med?.current_medications);
  const emergencyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/emergency/${bundle.student.id}`
      : `/emergency/${bundle.student.id}`;

  return (
    <div className="animate-tab-rise space-y-4">
      {/* Passport Header */}
      <section className="surface-card rounded-2xl p-5 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                <HeartPulse className="h-3 w-3" />
                <span>بطاقتي الصحية</span>
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {gradeLabel(bundle.student.grade_level)}
              </span>
            </div>
            <h2 className="mt-2.5 truncate text-xl font-bold tracking-tight text-slate-900 md:text-2xl dark:text-slate-50">
              {getFullName(bundle.student)}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <IdCard className="h-3.5 w-3.5 text-slate-400" />
                <span dir="ltr" className="font-mono font-semibold tabular-nums">
                  {bundle.student.student_id_number}
                </span>
              </span>
              {bundle.student.date_of_birth && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span dir="ltr" className="font-mono tabular-nums">
                    {bundle.student.date_of_birth}
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="self-start rounded-2xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-center sm:self-center dark:border-rose-500/30 dark:bg-rose-500/10">
            <span className="flex items-center justify-center gap-1 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
              <Droplets className="h-3 w-3" />
              فصيلة الدم
            </span>
            <p
              dir="ltr"
              className="mt-0.5 font-mono text-2xl font-bold tracking-tight text-rose-700 tabular-nums dark:text-rose-300"
            >
              {med?.blood_type || '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Alert Banner */}
      {hasAllergies || hasChronic ? (
        <section className="flex items-start gap-3.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-rose-900 dark:text-rose-200">
              تنبيه طبي هام مسجّل على البطاقة
            </h3>
            <div className="mt-1 space-y-0.5 text-xs leading-relaxed text-rose-800 dark:text-rose-300">
              {hasAllergies && (
                <p>
                  <span className="font-bold">الحساسية:</span> {formatMedicalValue(med?.allergies)}
                </p>
              )}
              {hasChronic && (
                <p>
                  <span className="font-bold">الأمراض المزمنة:</span>{' '}
                  {formatMedicalValue(med?.chronic_conditions)}
                </p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-3.5 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            لا توجد تنبيهات حرجة — لا توجد حساسيات أو أمراض مزمنة مسجّلة على بطاقتك الصحية.
          </p>
        </section>
      )}

      {/* Bento + QR */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <HeartPulse
                className={`h-4 w-4 ${hasChronic ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}
              />
              <span>الأمراض المزمنة</span>
            </div>
            <p
              className={`mt-3 text-sm font-bold leading-relaxed ${
                hasChronic
                  ? 'text-slate-900 dark:text-slate-50'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {formatMedicalValue(med?.chronic_conditions)}
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Pill
                className={`h-4 w-4 ${hasMeds ? 'text-slate-900 dark:text-slate-200' : 'text-slate-400'}`}
              />
              <span>الأدوية الحالية</span>
            </div>
            <p className="mt-3 text-sm font-bold leading-relaxed text-slate-900 dark:text-slate-50">
              {formatMedicalValue(med?.current_medications)}
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>تعليمات الإسعاف الأولي</span>
            </div>
            <p className="mt-3 text-sm font-medium leading-relaxed text-slate-800 dark:text-slate-200">
              {med?.special_instructions?.trim() ||
                'تطبيق الإسعافات الأولية القياسية وإبلاغ ولي الأمر فوراً.'}
            </p>
          </div>
        </div>

        {/* QR Passport */}
        <aside className="surface-card flex flex-col items-center justify-between rounded-2xl p-5 text-center lg:col-span-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <HeartPulse className="h-3.5 w-3.5" />
            <span>جواز السفر الصحي QR</span>
          </div>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="my-3.5 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300"
            title="اضغط للتكبير والطباعة"
          >
            <QRCodeSVG value={emergencyUrl} size={136} level="M" fgColor="#0f172a" />
          </button>

          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="btn-health inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>تكبير وطباعة</span>
            </button>
            <a
              href={emergencyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>معاينة</span>
            </a>
          </div>
        </aside>
      </div>

      {/* Emergency Contacts */}
      <section className="surface-card rounded-2xl p-5 md:p-6">
        <div className="mb-4 flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
            جهات اتصال الطوارئ
          </h3>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
            {bundle.emergencyContacts.length}
          </span>
        </div>

        {bundle.emergencyContacts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            لا توجد جهات اتصال مسجلة.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {bundle.emergencyContacts.map((c) => (
              <div
                key={c.id}
                className="surface-subtle flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                    {c.contact_name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {c.relationship_to_student}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${c.phone_number_primary}`}
                    className="btn-health inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span dir="ltr" className="font-mono tabular-nums">
                      {c.phone_number_primary}
                    </span>
                  </a>
                  {c.phone_number_secondary && (
                    <a
                      href={`tel:${c.phone_number_secondary}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span dir="ltr" className="font-mono tabular-nums">
                        {c.phone_number_secondary}
                      </span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <HealthQrModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        studentUuid={bundle.student.id}
        studentName={getFullName(bundle.student)}
        studentIdNumber={bundle.student.student_id_number}
        grade={bundle.student.grade_level}
        bloodType={med?.blood_type}
      />
    </div>
  );
}
