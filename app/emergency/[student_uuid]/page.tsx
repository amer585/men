'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Droplets,
  FileText,
  HeartPulse,
  IdCard,
  Phone,
  Pill,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { formatMedicalValue, isMeaningfulMedicalValue } from '@/lib/medicalOptions';
import { gradeLabel } from '@/lib/schoolData';

interface EmergencyStudent {
  id: string;
  first_name: string;
  last_name: string;
  student_id_number: string;
  grade_level: string | null;
  date_of_birth: string | null;
}

interface EmergencyMedicalRecord {
  id: string;
  blood_type: string;
  allergies?: string | null;
  chronic_conditions?: string | null;
  current_medications?: string | null;
  special_instructions?: string | null;
}

interface EmergencyContact {
  id: string;
  contact_name: string;
  relationship_to_student: string;
  phone_number_primary: string;
  phone_number_secondary?: string | null;
}

interface EmergencyData {
  success: boolean;
  student: EmergencyStudent;
  medical_record: EmergencyMedicalRecord | null;
  emergency_contacts: EmergencyContact[];
  timestamp: string;
}

export default function EmergencyPage() {
  const params = useParams();
  const router = useRouter();
  const student_uuid = String(params?.student_uuid || '');

  const [data, setData] = useState<EmergencyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!student_uuid) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/emergency/qr/${encodeURIComponent(student_uuid)}`);
        const json = await res.json();
        if (!cancelled) {
          if (res.ok && json.success) setData(json);
          else setError(json.error || 'لم يتم العثور على بطاقة الطوارئ.');
        }
      } catch {
        if (!cancelled) setError('تعذّر الاتصال بالخادم لتحميل بيانات الطوارئ.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [student_uuid]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e11d48]/10 text-[#e11d48]">
          <RefreshCw className="h-7 w-7 animate-spin" strokeWidth={2} />
        </span>
        <p className="mt-4 text-sm font-bold text-[#0c1424]">
          جارٍ تحميل بطاقة الطوارئ الصحية…
        </p>
        <p className="mt-1 text-xs text-[#64748b]">يرجى الانتظار لحظات</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6 text-center">
        <div className="w-full max-w-sm rounded-3xl border border-[#e9ecf2] bg-white p-8 shadow-[0_1px_2px_rgba(12,20,36,0.05),0_24px_48px_-24px_rgba(12,20,36,0.18)]">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff1f3] text-[#e11d48] ring-1 ring-[#fecdd3]">
            <ShieldAlert className="h-7 w-7" strokeWidth={2} />
          </div>
          <h1 className="text-lg font-bold text-[#0c1424]">تعذّر فتح بطاقة الطوارئ</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
            {error || 'رابط رمز QR غير صالح أو تم حذف السجل الصحي.'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0c1424] px-5 text-sm font-bold text-white transition hover:bg-[#1b2536]"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
            <span>العودة إلى إدارتنا الشاملة</span>
          </button>
        </div>
      </div>
    );
  }

  const { student, medical_record, emergency_contacts, timestamp } = data;
  const fullName = `${student.first_name || ''} ${student.last_name || ''}`.trim();
  const hasAllergies = isMeaningfulMedicalValue(medical_record?.allergies);
  const hasChronic = isMeaningfulMedicalValue(medical_record?.chronic_conditions);
  const loadedAt = timestamp
    ? new Date(timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#0c1424]">
      {/* Sticky emergency header */}
      <header className="sticky top-0 z-20 border-b border-[#e9ecf2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e11d48] text-white shadow-[0_4px_12px_-4px_rgba(225,29,72,0.6)]">
              <HeartPulse className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div>
              <p className="text-[14px] font-bold leading-tight text-[#0c1424]">
                بطاقة الطوارئ الصحية
              </p>
              <p className="text-[11px] font-semibold text-[#059669]">
                إدارتنا الشاملة · صحة لينك
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#e11d48] px-3 py-1.5 text-[11px] font-bold text-white">
            حالة طوارئ
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-3.5 px-4 py-5 pb-12">
        {/* Student Identity + giant Blood Type */}
        <section className="rounded-3xl border border-[#e9ecf2] bg-white p-5 shadow-[0_1px_2px_rgba(12,20,36,0.04)]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#8b95a9]">اسم الطالب</p>
              <h1 className="mt-1 text-[26px] font-bold leading-tight text-[#0c1424]">
                {fullName}
              </h1>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {student.grade_level && (
                  <span className="rounded-lg border border-[#e9ecf2] bg-[#f8fafc] px-2.5 py-1 text-xs font-bold text-[#4c576b]">
                    {gradeLabel(student.grade_level)}
                  </span>
                )}
                {student.date_of_birth && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e9ecf2] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#4c576b]">
                    <Calendar className="h-3.5 w-3.5 text-[#8b95a9]" />
                    <span dir="ltr" className="font-mono tabular-nums">
                      {student.date_of_birth}
                    </span>
                  </span>
                )}
              </div>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#64748b]">
                <IdCard className="h-4 w-4 text-[#8b95a9]" />
                <span dir="ltr" className="font-mono font-semibold tabular-nums">
                  {student.student_id_number}
                </span>
              </p>
            </div>

            {/* Blood type — the most important number on the card */}
            <div className="shrink-0 rounded-2xl border-2 border-[#e11d48] bg-[#fff1f3] px-4 py-3 text-center">
              <p className="flex items-center justify-center gap-1 text-[10.5px] font-bold text-[#be123c]">
                <Droplets className="h-3.5 w-3.5" strokeWidth={2.4} />
                فصيلة الدم
              </p>
              <p
                dir="ltr"
                className="mt-0.5 font-mono text-[34px] font-bold leading-none tracking-tight text-[#e11d48] tabular-nums"
              >
                {medical_record?.blood_type || '—'}
              </p>
            </div>
          </div>
        </section>

        {/* High-Visibility Allergy Banner */}
        {hasAllergies ? (
          <section className="rounded-3xl bg-[#e11d48] p-5 text-white shadow-[0_16px_32px_-16px_rgba(225,29,72,0.55)]">
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <AlertTriangle className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <h2 className="text-[11.5px] font-bold tracking-wide text-white/85">
                  تنبيه حساسية شديدة
                </h2>
                <p className="mt-1 text-xl font-bold leading-snug">
                  {formatMedicalValue(medical_record?.allergies)}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2.5 rounded-2xl border border-[#c7efe0] bg-[#ecfdf5] px-4 py-3.5 text-xs font-bold text-[#047857]">
            <ShieldCheck className="h-5 w-5 shrink-0" strokeWidth={2.1} />
            <span>لا توجد حساسيات حرجة مسجّلة لهذا الطالب.</span>
          </section>
        )}

        {/* Chronic Conditions & Current Medications */}
        <div className="grid gap-3 sm:grid-cols-2">
          <section
            className={`rounded-2xl border bg-white p-4 ${
              hasChronic ? 'border-[#fecdd3]' : 'border-[#e9ecf2]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <HeartPulse
                className={`h-4 w-4 ${hasChronic ? 'text-[#e11d48]' : 'text-[#059669]'}`}
                strokeWidth={2}
              />
              <span>الأمراض المزمنة</span>
            </div>
            <p className="mt-2 text-[15px] font-bold leading-relaxed text-[#0c1424]">
              {formatMedicalValue(medical_record?.chronic_conditions)}
            </p>
          </section>

          <section className="rounded-2xl border border-[#e9ecf2] bg-white p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
              <Pill className="h-4 w-4 text-[#0c1424]" strokeWidth={2} />
              <span>الأدوية الحالية</span>
            </div>
            <p className="mt-2 text-[15px] font-bold leading-relaxed text-[#0c1424]">
              {formatMedicalValue(medical_record?.current_medications)}
            </p>
          </section>
        </div>

        {/* Special First Aid Instructions */}
        <section className="rounded-2xl border border-[#e9ecf2] bg-white p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748b]">
            <FileText className="h-4 w-4 text-[#059669]" strokeWidth={2} />
            <span>تعليمات الإسعاف الأولي والطوارئ</span>
          </div>
          <p className="mt-2.5 text-[15px] font-medium leading-[1.9] text-[#0c1424]">
            {medical_record?.special_instructions?.trim() ||
              'تطبيق الإسعافات الأولية القياسية وإبلاغ ولي الأمر فوراً.'}
          </p>
        </section>

        {/* Emergency Contacts — Large Touch-Friendly One-Tap Call Buttons */}
        <section className="rounded-3xl border border-[#e9ecf2] bg-white p-5 shadow-[0_1px_2px_rgba(12,20,36,0.04)]">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ecfdf5] text-[#059669] ring-1 ring-[#c7efe0]">
              <Phone className="h-4 w-4" strokeWidth={2.1} />
            </span>
            <h2 className="text-sm font-bold text-[#0c1424]">
              جهات اتصال الطوارئ — اضغط للاتصال الفوري
            </h2>
          </div>
          {emergency_contacts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#dbe1ea] py-7 text-center text-xs font-medium text-[#8b95a9]">
              لا توجد جهات اتصال مسجلة.
            </p>
          ) : (
            <div className="space-y-3">
              {emergency_contacts.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#e9ecf2] bg-[#f8fafc] p-4"
                >
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <p className="text-base font-bold text-[#0c1424]">{c.contact_name}</p>
                    <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#4c576b] ring-1 ring-[#e9ecf2]">
                      {c.relationship_to_student}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <a
                      href={`tel:${c.phone_number_primary}`}
                      className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#059669] px-4 text-white transition active:scale-[0.99] hover:bg-[#047857]"
                    >
                      <Phone className="h-5 w-5" strokeWidth={2.2} />
                      <span dir="ltr" className="font-mono text-lg font-bold tabular-nums">
                        {c.phone_number_primary}
                      </span>
                    </a>
                    {c.phone_number_secondary && (
                      <a
                        href={`tel:${c.phone_number_secondary}`}
                        className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#dbe1ea] bg-white px-4 text-[#0c1424] transition hover:bg-[#f8fafc]"
                      >
                        <Phone className="h-4.5 w-4.5 text-[#64748b]" strokeWidth={2.1} />
                        <span dir="ltr" className="font-mono text-base font-bold tabular-nums">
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

        <footer className="flex flex-col items-center gap-1 pt-3 text-center">
          <p className="text-[11.5px] font-semibold text-[#8b95a9]">
            إدارتنا الشاملة · صحة لينك
          </p>
          {loadedAt && (
            <p
              dir="ltr"
              className="text-[10.5px] tabular-nums text-[#a5adbd]"
            >
              Updated {loadedAt}
            </p>
          )}
        </footer>
      </main>
    </div>
  );
}
