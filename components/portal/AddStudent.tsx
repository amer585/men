'use client';

import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { addStudent, type AddStudentPayload } from '@/lib/portalApi';
import { GRADE_LABELS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

interface Defaults {
  gov_code?: string;
  admin_zone?: string;
  school_name?: string;
}

export function AddStudent({ defaults, onSaved }: { defaults?: Defaults; onSaved?: () => void }) {
  const [ssn, setSsn] = useState('');
  const [studentNameAr, setStudentNameAr] = useState('');
  const [gender, setGender] = useState('ذكر');
  const [govCode, setGovCode] = useState(defaults?.gov_code ?? '');
  const [adminZone, setAdminZone] = useState(defaults?.admin_zone ?? '');
  const [schoolName, setSchoolName] = useState(defaults?.school_name ?? '');
  const [gradeLevel, setGradeLevel] = useState(7);
  const [className, setClassName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(null);
    if (!/^\d{14}$/.test(ssn)) {
      setError('رقم الطالب يجب أن يكون 14 رقمًا بالضبط.');
      return;
    }
    if (!studentNameAr.trim()) {
      setError('اسم الطالب مطلوب.');
      return;
    }
    setLoading(true);
    try {
      const payload: AddStudentPayload = {
        ssn_encrypted: ssn,
        student_name_ar: studentNameAr.trim(),
        gender,
        gov_code: govCode.trim(),
        admin_zone: adminZone.trim(),
        school_name: schoolName.trim(),
        grade_level: gradeLevel,
        class_name: className.trim(),
      };
      const { affectedRows } = await addStudent(payload);
      setDone(
        affectedRows > 0
          ? `تمت إضافة الطالب «${payload.student_name_ar}» بنجاح.`
          : 'لم يُحدّث أي صف (قد يكون الطالب مسجّلاً بالفعل).',
      );
      setSsn('');
      setStudentNameAr('');
      setClassName('');
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إضافة الطالب.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الرقم القومي للطالب (14 رقمًا) *
          </span>
          <input
            value={ssn}
            onChange={(e) => setSsn(e.target.value.replace(/\D/g, '').slice(0, 14))}
            inputMode="numeric"
            dir="ltr"
            placeholder="00000000000000"
            required
            className="field-input text-center font-mono text-base tabular-nums tracking-[0.18em]"
          />
        </label>

        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الاسم الكامل *
          </span>
          <input
            value={studentNameAr}
            onChange={(e) => setStudentNameAr(e.target.value)}
            dir="rtl"
            placeholder="مثال: محمد أحمد إبراهيم"
            required
            className="field-input"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            النوع
          </span>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="field-input">
            <option value="ذكر">ذكر</option>
            <option value="أنثى">أنثى</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الفصل
          </span>
          <input
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            dir="rtl"
            placeholder="مثال: 1/8"
            className="field-input"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الصف الدراسي
          </span>
          <select
            value={gradeLevel}
            onChange={(e) => setGradeLevel(Number(e.target.value))}
            className="field-input"
          >
            {Object.entries(GRADE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            كود المحافظة
          </span>
          <input
            value={govCode}
            onChange={(e) => setGovCode(e.target.value.replace(/\D/g, '').slice(0, 2))}
            dir="ltr"
            inputMode="numeric"
            placeholder="01"
            className="field-input font-mono tabular-nums"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            الإدارة التعليمية
          </span>
          <input
            value={adminZone}
            onChange={(e) => setAdminZone(e.target.value)}
            dir="rtl"
            placeholder="شمال القاهرة"
            className="field-input"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            المدرسة
          </span>
          <input
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            dir="rtl"
            placeholder="مدرسة النيل التجريبية"
            className="field-input"
          />
        </label>
      </div>

      {error && <NoticeBanner kind="error" message={error} />}
      {done && <NoticeBanner kind="success" message={done} />}

      <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
        >
          <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{loading ? 'جارٍ الإضافة…' : 'إضافة الطالب'}</span>
        </button>
      </div>
    </form>
  );
}
