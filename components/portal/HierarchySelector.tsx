'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { getSchools, getClasses, getDistricts, type School, type ClassInfo } from '@/lib/portalApi';
import { GRADE_LABELS, SUBJECT_OPTIONS } from '@/lib/schoolData';
import { NoticeBanner } from './NoticeBanner';

export interface HierarchySelection {
  school: string;
  gradeLevel: number;
  className: string;
  subject?: string;
}

interface Props {
  requireSubject?: boolean;
  onShow: (selection: HierarchySelection) => void;
  loading?: boolean;
}

export function HierarchySelector({ requireSubject, onShow, loading }: Props) {
  const [schools, setSchools] = useState<School[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const [district, setDistrict] = useState('');
  const [school, setSchool] = useState('');
  const [gradeLevel, setGradeLevel] = useState<number>(7);
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadErr(null);
      try {
        const [schoolsRes, districtsRes] = await Promise.all([
          getSchools().catch(() => ({ schools: [] })),
          getDistricts().catch(() => ({ districts: [] })),
        ]);
        if (cancelled) return;
        const s = schoolsRes.schools ?? [];
        setSchools(s);
        const dl = (districtsRes.districts ?? []).map((d) => d.district_name).filter(Boolean);
        setDistricts(dl);
        if (dl.length === 1) setDistrict(dl[0]);
        if (s.length === 1) setSchool(s[0].school_name);
      } catch (e) {
        if (!cancelled) setLoadErr(e instanceof Error ? e.message : 'فشل تحميل قائمة المدارس.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!school) return;
    let cancelled = false;
    (async () => {
      try {
        const { classes: list } = await getClasses(school, gradeLevel);
        if (!cancelled) {
          setClasses(list ?? []);
          setClassName(list && list.length === 1 ? list[0].class_name : '');
          setLoadErr(null);
        }
      } catch (e) {
        if (!cancelled) setLoadErr(e instanceof Error ? e.message : 'فشل تحميل الفصول.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [school, gradeLevel]);

  const filteredSchools = useMemo(
    () => (district ? schools.filter((s) => s.admin_zone === district) : schools),
    [district, schools],
  );

  const canShow =
    Boolean(school) && Boolean(className) && (!requireSubject || Boolean(subject)) && !loading;

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <header className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800/80 md:px-6">
        <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
          تحديد الفصل الدراسي
        </h3>
      </header>

      <div className="p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {districts.length > 1 && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                الإدارة التعليمية
              </span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="field-input"
              >
                <option value="">كل الإدارات</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              المدرسة
            </span>
            <select
              value={school}
              onChange={(e) => {
                const next = e.target.value;
                setSchool(next);
                setClassName('');
                setLoadErr(null);
                if (!next) setClasses([]);
              }}
              className="field-input"
            >
              <option value="">اختر المدرسة</option>
              {filteredSchools.map((s) => (
                <option key={s.school_name} value={s.school_name}>
                  {s.school_name}
                </option>
              ))}
            </select>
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
              الفصل
            </span>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              disabled={classes.length === 0}
              className="field-input disabled:opacity-50"
            >
              <option value="">
                {classes.length === 0 ? 'لا توجد فصول لهذا الصف' : 'اختر الفصل'}
              </option>
              {classes.map((c) => (
                <option key={c.class_name} value={c.class_name}>
                  {c.class_name} ({c.student_count} طالب)
                </option>
              ))}
            </select>
          </label>

          {requireSubject && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                المادة
              </span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="field-input"
              >
                <option value="">اختر المادة</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {loadErr && (
          <div className="mt-4">
            <NoticeBanner kind="error" message={loadErr} />
          </div>
        )}

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() =>
              canShow &&
              onShow({ school, gradeLevel, className, subject: requireSubject ? subject : undefined })
            }
            disabled={!canShow}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                <span>جارٍ التحميل…</span>
              </>
            ) : (
              <>
                <span>عرض القائمة</span>
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
