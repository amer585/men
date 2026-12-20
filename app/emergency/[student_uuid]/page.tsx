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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f8fa] p-6 text-slate-900">
        <RefreshCw className="mb-3 h-7 w-7 animate-spin text-rose-600" />
        <p className="text-sm font-semibold text-slate-600">جارٍ تحميل بطاقة الطوارئ الصحية…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f8fa] p-6 text-center">
        <div className="w-full max-w-sm rounded-2xl border border-[#e6e8ec] bg-white p-8 shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">تعذّر فتح بطاقة الطوارئ</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
            {error || 'رابط رمز QR غير صالح أو تم حذف السجل الصحي.'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowRight className="h-4 w-4" />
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
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* Ultra-clear light mobile-first emergency bar */}
      <header className="sticky top-0 z-20 border-b border-[#e6e8ec] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-slate-900">
                بطاقة الطوارئ الصحية
              </p>
              <p className="text-[11px] font-medium text-emerald-700">
                إدارتنا الشاملة · صحة لينك
              </p>
            </div>
          </div>
          <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
            حالة طوارئ
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-3.5 px-4 py-5 pb-10">
        {/* Student Identity + Blood Type */}
        <section className="rounded-2xl border border-[#e6e8ec] bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500">اسم الطالب</p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
                {fullName}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                {student.grade_level && (
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold">
                    {gradeLabel(student.grade_level)}
                  </span>
                )}
                {student.date_of_birth && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span dir="ltr" className="font-mono tabular-nums">
                      {student.date_of_birth}
                    </span>
                  </span>
                )}
              </div>
              <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <IdCard className="h-3.5 w-3.5 text-slate-400" />
                <span dir="ltr" className="font-mono font-semibold tabular-nums">
                  {student.student_id_number}
                </span>
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-center">
              <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-rose-700">
                <Droplets className="h-3 w-3" />
                فصيلة الدم
              </p>
              <p
                dir="ltr"
                className="mt-0.5 font-mono text-3xl font-bold tracking-tight text-rose-700 tabular-nums"
              >
                {medical_record?.blood_type || '—'}
              </p>
            </div>
          </div>
        </section>

        {/* High-Visibility Allergy Banner */}
        {hasAllergies ? (
          <section className="rounded-2xl bg-rose-600 p-5 text-white">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0" />
              <div>
                <h2 className="text-xs font-bold tracking-wide text-rose-100">
                  تنبيه حساسية شديدة
                </h2>
                <p className="mt-1 text-lg font-bold leading-snug">
                  {formatMedicalValue(medical_record?.allergies)}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-xs font-semibold text-emerald-900">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>لا توجد حساسيات حرجة مسجّلة لهذا الطالب.</span>
          </section>
        )}

        {/* Chronic Conditions & Current Medications */}
        <div className="grid gap-3 sm:grid-cols-2">
          <section
            className={`rounded-2xl border bg-white p-4 ${
              hasChronic ? 'border-rose-200' : 'border-[#e6e8ec]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <HeartPulse
                className={`h-4 w-4 ${hasChronic ? 'text-rose-600' : 'text-emerald-600'}`}
              />
              <span>الأمراض المزمنة</span>
            </div>
            <p className="mt-2 text-sm font-bold leading-relaxed text-slate-900">
              {formatMedicalValue(medical_record?.chronic_conditions)}
            </p>
          </section>

          <section className="rounded-2xl border border-[#e6e8ec] bg-white p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Pill className="h-4 w-4 text-slate-700" />
              <span>الأدوية الحالية</span>
            </div>
            <p className="mt-2 text-sm font-bold leading-relaxed text-slate-900">
              {formatMedicalValue(medical_record?.current_medications)}
            </p>
          </section>
        </div>

        {/* Special First Aid Instructions */}
        <section className="rounded-2xl border border-[#e6e8ec] bg-white p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <FileText className="h-4 w-4 text-emerald-600" />
            <span>تعليمات الإسعاف الأولي والطوارئ</span>
          </div>
          <p className="mt-2 text-sm font-medium leading-relaxed text-slate-800">
            {medical_record?.special_instructions?.trim() ||
              'تطبيق الإسعافات الأولية القياسية وإبلاغ ولي الأمر فوراً.'}
          </p>
        </section>

        {/* Emergency Contacts — Large Touch-Friendly One-Tap Call Buttons */}
        <section className="rounded-2xl border border-[#e6e8ec] bg-white p-5">
          <h2 className="mb-3.5 text-sm font-bold text-slate-900">
            جهات اتصال الطوارئ — اضغط للاتصال الفوري
          </h2>
          {emergency_contacts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
              لا توجد جهات اتصال مسجلة.
            </p>
          ) : (
            <div className="space-y-3">
              {emergency_contacts.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#e6e8ec] bg-[#f7f8fa] p-4"
                >
                  <div className="mb-3">
                    <p className="text-base font-bold text-slate-900">{c.contact_name}</p>
                    <p className="text-xs font-medium text-slate-500">
                      {c.relationship_to_student}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <a
                      href={`tel:${c.phone_number_primary}`}
                      className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-4 text-base font-bold text-white transition hover:bg-emerald-700 active:bg-emerald-800"
                    >
                      <Phone className="h-5 w-5" />
                      <span dir="ltr" className="font-mono tabular-nums">
                        {c.phone_number_primary}
                      </span>
                    </a>
                    {c.phone_number_secondary && (
                      <a
                        href={`tel:${c.phone_number_secondary}`}
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-900 transition hover:bg-slate-50"
                      >
                        <Phone className="h-4 w-4 text-slate-500" />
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

        <footer className="pt-2 text-center text-[11px] text-slate-400">
          إدارتنا الشاملة · صحة لينك
          {loadedAt ? ` · تم التحديث ${loadedAt}` : ''}
        </footer>
      </main>
    </div>
  );
}
