'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Droplets,
  ExternalLink,
  FileText,
  HeartPulse,
  IdCard,
  Maximize2,
  Pencil,
  Phone,
  Pill,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  addEmergencyContact,
  deleteEmergencyContact,
  getFullName,
  getMedicalByStudentNumber,
  splitArabicName,
  upsertStudentMedical,
  type EmergencyContact,
  type MedicalBundle,
} from '@/lib/medicalApi';
import {
  BLOOD_TYPES,
  COMMON_ALLERGIES,
  COMMON_CHRONIC_CONDITIONS,
  COMMON_MEDICATIONS,
  RELATIONSHIP_OPTIONS,
  formatMedicalValue,
  isMeaningfulMedicalValue,
} from '@/lib/medicalOptions';
import { GRADE_LABELS, gradeLabel, parseGradeNumber, toSehalinkGrade } from '@/lib/schoolData';
import { HealthQrModal } from './HealthQrModal';
import { NoticeBanner } from './NoticeBanner';
import { SearchableCombobox } from './SearchableCombobox';

export interface MedicalQuickStudent {
  id: string;
  name: string;
  grade?: number | string | null;
}

interface MedicalLookupPanelProps {
  quickStudents?: MedicalQuickStudent[];
  readOnly?: boolean;
  initialStudentId?: string;
}

interface RecordFormState {
  fullName: string;
  studentIdNumber: string;
  gradeNumber: number;
  dateOfBirth: string;
  bloodType: string;
  allergies: string;
  chronicConditions: string;
  currentMedications: string;
  specialInstructions: string;
  contactName: string;
  relationship: string;
  phonePrimary: string;
  phoneSecondary: string;
}

function normalizeIdInput(raw: string): string {
  return raw.replace(/[\s\-_]+/g, '').trim();
}

function createEmptyForm(
  studentIdNumber: string,
  quickMatch?: MedicalQuickStudent | null,
): RecordFormState {
  const parsedGrade = parseGradeNumber(quickMatch?.grade) ?? 1;
  return {
    fullName: quickMatch?.name?.trim() || '',
    studentIdNumber,
    gradeNumber: parsedGrade,
    dateOfBirth: '2012-01-01',
    bloodType: '',
    allergies: 'لا يوجد',
    chronicConditions: 'لا يوجد',
    currentMedications: 'لا يوجد',
    specialInstructions: '',
    contactName: '',
    relationship: 'الأب',
    phonePrimary: '',
    phoneSecondary: '',
  };
}

function createEditForm(bundle: MedicalBundle): RecordFormState {
  const primaryContact = bundle.emergencyContacts[0];
  return {
    fullName: getFullName(bundle.student),
    studentIdNumber: bundle.student.student_id_number,
    gradeNumber: parseGradeNumber(bundle.student.grade_level) ?? 1,
    dateOfBirth: bundle.student.date_of_birth || '2012-01-01',
    bloodType: bundle.medicalRecord?.blood_type || '',
    allergies: bundle.medicalRecord?.allergies || 'لا يوجد',
    chronicConditions: bundle.medicalRecord?.chronic_conditions || 'لا يوجد',
    currentMedications: bundle.medicalRecord?.current_medications || 'لا يوجد',
    specialInstructions: bundle.medicalRecord?.special_instructions || '',
    contactName: primaryContact?.contact_name || '',
    relationship: primaryContact?.relationship_to_student || 'ولي الأمر',
    phonePrimary: primaryContact?.phone_number_primary || '',
    phoneSecondary: primaryContact?.phone_number_secondary || '',
  };
}

function PassportSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="جارٍ تحميل السجل الطبي">
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="h-6 w-52 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="flex gap-2">
              <div className="h-5 w-28 rounded-md bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-5 w-36 rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
          <div className="h-16 w-24 rounded-2xl bg-slate-100 dark:bg-slate-800/80" />
        </div>
      </div>
      <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
          <div className="surface-card h-36 rounded-2xl bg-slate-50/70 dark:bg-slate-900" />
          <div className="surface-card h-36 rounded-2xl bg-slate-50/70 dark:bg-slate-900" />
          <div className="surface-card h-36 rounded-2xl bg-slate-50/70 dark:bg-slate-900" />
        </div>
        <div className="surface-card h-56 rounded-2xl bg-slate-50/70 lg:col-span-4 dark:bg-slate-900" />
      </div>
    </div>
  );
}

export function MedicalLookupPanel({
  quickStudents = [],
  readOnly = false,
  initialStudentId,
}: MedicalLookupPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [queryId, setQueryId] = useState(initialStudentId ? normalizeIdInput(initialStudentId) : '');
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [bundle, setBundle] = useState<MedicalBundle | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  );

  // Create / Edit form
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [form, setForm] = useState<RecordFormState>(() => createEmptyForm(''));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // QR modal + copy state
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Inline emergency contact add / delete
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    contact_name: '',
    relationship_to_student: 'الأم',
    phone_number_primary: '',
    phone_number_secondary: '',
  });
  const [addingContact, setAddingContact] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const quickStudentMap = useMemo(() => {
    const map = new Map<string, MedicalQuickStudent>();
    for (const s of quickStudents) {
      if (s?.id) map.set(normalizeIdInput(s.id), s);
    }
    return map;
  }, [quickStudents]);

  const performLookup = useCallback(async (rawId: string) => {
    const id = normalizeIdInput(rawId);
    if (!id) {
      setError('يرجى إدخال الرقم القومي للطالب للبحث عن سجله الطبي.');
      return;
    }
    if (id.length < 6 || id.length > 20) {
      setError('يرجى إدخال رقم قومي / تعريفي صالح (من 6 إلى 20 خانة).');
      return;
    }

    setQueryId(id);
    setSearchedId(id);
    setLoading(true);
    setError(null);
    setFeedback(null);
    setFormMode(null);
    setFormError(null);
    setShowAddContact(false);
    setConfirmDeleteId(null);

    try {
      const res = await getMedicalByStudentNumber(id);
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
      setBundle(null);
      setError(e instanceof Error ? e.message : 'تعذّر البحث عن السجل الطبي. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialStudentId && normalizeIdInput(initialStudentId)) {
      void performLookup(initialStudentId);
    }
  }, [initialStudentId, performLookup]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    void performLookup(queryId);
  }

  function handleReset() {
    setQueryId('');
    setSearchedId(null);
    setBundle(null);
    setError(null);
    setFeedback(null);
    setFormMode(null);
    setFormError(null);
    setShowAddContact(false);
    setConfirmDeleteId(null);
    inputRef.current?.focus();
  }

  function openCreateForm() {
    if (!searchedId) return;
    const quickMatch = quickStudentMap.get(searchedId) ?? null;
    setForm(createEmptyForm(searchedId, quickMatch));
    setFormError(null);
    setFeedback(null);
    setFormMode('create');
  }

  function openEditForm() {
    if (!bundle) return;
    setForm(createEditForm(bundle));
    setFormError(null);
    setFeedback(null);
    setFormMode('edit');
  }

  async function handleSaveRecord(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const idNum = normalizeIdInput(form.studentIdNumber);
    const { first_name, last_name } = splitArabicName(form.fullName);

    if (!first_name) {
      setFormError('يرجى إدخال اسم الطالب بالكامل.');
      return;
    }
    if (idNum.length < 6 || idNum.length > 20) {
      setFormError('الرقم القومي / التعريفي يجب أن يكون بين 6 و 20 خانة.');
      return;
    }
    if (!form.bloodType) {
      setFormError('يرجى اختيار فصيلة الدم الخاصة بالطالب.');
      return;
    }
    if (!form.contactName.trim() || !form.phonePrimary.trim()) {
      setFormError('يرجى إدخال اسم ورقم هاتف جهة اتصال الطوارئ الأساسية.');
      return;
    }

    setSaving(true);
    try {
      const res = await upsertStudentMedical({
        studentId: formMode === 'edit' ? bundle?.student.id : undefined,
        first_name,
        last_name,
        student_id_number: idNum,
        grade_level: toSehalinkGrade(form.gradeNumber),
        date_of_birth: form.dateOfBirth || '2012-01-01',
        blood_type: form.bloodType,
        allergies: form.allergies.trim() || 'لا يوجد',
        chronic_conditions: form.chronicConditions.trim() || 'لا يوجد',
        current_medications: form.currentMedications.trim() || 'لا يوجد',
        special_instructions: form.specialInstructions.trim(),
        contact_name: form.contactName.trim(),
        relationship_to_student: form.relationship.trim() || 'ولي الأمر',
        phone_number_primary: form.phonePrimary.trim(),
        phone_number_secondary: form.phoneSecondary.trim() || undefined,
      });

      setQueryId(idNum);
      setSearchedId(idNum);
      setFormMode(null);

      if (res.student) {
        setBundle({
          student: res.student,
          medicalRecord: res.medicalRecord ?? null,
          emergencyContacts: res.emergencyContacts ?? [],
        });
      } else {
        const refreshed = await getMedicalByStudentNumber(idNum);
        if (refreshed.found && refreshed.student) {
          setBundle({
            student: refreshed.student,
            medicalRecord: refreshed.medicalRecord ?? null,
            emergencyContacts: refreshed.emergencyContacts ?? [],
          });
        }
      }

      setFeedback({
        kind: 'success',
        message:
          res.message ||
          (res.mode === 'created'
            ? 'تم إنشاء الملف الطبي وتوليد رمز QR للطوارئ بنجاح.'
            : 'تم تحديث السجل الطبي للطالب بنجاح.'),
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'تعذّر حفظ السجل الطبي. يرجى المحاولة مرة أخرى.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!bundle) return;
    if (!newContact.contact_name.trim() || !newContact.phone_number_primary.trim()) {
      setFeedback({ kind: 'error', message: 'يرجى إدخال اسم جهة الاتصال ورقم الهاتف الأساسي.' });
      return;
    }

    setAddingContact(true);
    setFeedback(null);
    try {
      const res = await addEmergencyContact({
        studentId: bundle.student.id,
        contact_name: newContact.contact_name.trim(),
        relationship_to_student: newContact.relationship_to_student.trim() || 'ولي الأمر',
        phone_number_primary: newContact.phone_number_primary.trim(),
        phone_number_secondary: newContact.phone_number_secondary.trim() || undefined,
      });

      const created: EmergencyContact = {
        id: res.contactId,
        contact_name: newContact.contact_name.trim(),
        relationship_to_student: newContact.relationship_to_student.trim() || 'ولي الأمر',
        phone_number_primary: newContact.phone_number_primary.trim(),
        phone_number_secondary: newContact.phone_number_secondary.trim() || null,
        student_id: bundle.student.id,
      };

      setBundle({
        ...bundle,
        emergencyContacts: [...bundle.emergencyContacts, created],
      });
      setNewContact({
        contact_name: '',
        relationship_to_student: 'الأم',
        phone_number_primary: '',
        phone_number_secondary: '',
      });
      setShowAddContact(false);
      setFeedback({ kind: 'success', message: 'تمت إضافة جهة اتصال الطوارئ بنجاح.' });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'تعذّر إضافة جهة الاتصال.',
      });
    } finally {
      setAddingContact(false);
    }
  }

  async function handleDeleteContact(contactId: string) {
    if (!bundle) return;
    setDeletingId(contactId);
    setFeedback(null);
    try {
      await deleteEmergencyContact(contactId);
      setBundle({
        ...bundle,
        emergencyContacts: bundle.emergencyContacts.filter((c) => c.id !== contactId),
      });
      setConfirmDeleteId(null);
      setFeedback({ kind: 'success', message: 'تم حذف جهة الاتصال.' });
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'تعذّر حذف جهة الاتصال.',
      });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCopyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  }

  const normalizedQuery = normalizeIdInput(queryId);
  const digitCount = normalizedQuery.replace(/\D/g, '').length;
  const med = bundle?.medicalRecord ?? null;
  const hasAllergies = isMeaningfulMedicalValue(med?.allergies);
  const hasChronic = isMeaningfulMedicalValue(med?.chronic_conditions);
  const hasMeds = isMeaningfulMedicalValue(med?.current_medications);
  const emergencyUrl =
    bundle && typeof window !== 'undefined'
      ? `${window.location.origin}/emergency/${bundle.student.id}`
      : bundle
        ? `/emergency/${bundle.student.id}`
        : '';

  return (
    <div className="space-y-5">
      {/* Search Bar Surface */}
      <section className="surface-card rounded-2xl p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                السجل الطبي للطالب
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                ابحث بالرقم القومي للطالب (14 رقمًا) لعرض بطاقته الصحية ورمز QR أو تحديثها مباشرة.
              </p>
            </div>
          </div>
          {normalizedQuery.length > 0 && (
            <span
              className={`self-start rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums md:self-auto ${
                digitCount === 14
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
              }`}
              dir="ltr"
            >
              {digitCount} / 14
            </span>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              maxLength={24}
              value={queryId}
              onChange={(e) => {
                setQueryId(e.target.value);
                if (error) setError(null);
              }}
              placeholder="30501011234567"
              aria-label="الرقم القومي للطالب"
              className="field-input h-12 rounded-xl pr-10 pl-10 text-left font-mono text-base font-semibold tracking-[0.08em] tabular-nums"
            />
            {queryId && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>{loading ? 'جارٍ البحث…' : 'بحث عن السجل الطبي'}</span>
          </button>
        </form>

        {/* Quick Students Row */}
        {quickStudents.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Users className="h-3.5 w-3.5" />
                <span>طلابك للوصول السريع</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {quickStudents.length} طالب
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickStudents.map((s) => {
                const sid = normalizeIdInput(s.id);
                const isActive = searchedId === sid;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => void performLookup(s.id)}
                    className={`group flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-right transition ${
                      isActive
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="text-xs font-semibold whitespace-nowrap">{s.name}</span>
                    {s.grade != null && s.grade !== '' && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${
                          isActive
                            ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {gradeLabel(s.grade)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {error && <NoticeBanner kind="error" message={error} />}
      {!configured && (
        <NoticeBanner
          kind="warning"
          message="قاعدة البيانات الصحية (صحة لينك) غير متصلة حالياً. يرجى التأكد من إعداد متغيرات الاتصال."
        />
      )}
      {feedback && <NoticeBanner kind={feedback.kind} message={feedback.message} />}

      {/* Loading State */}
      {loading && <PassportSkeleton />}

      {/* Empty Initial State */}
      {!loading && !searchedId && !error && (
        <section className="surface-card rounded-2xl px-6 py-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
            <IdCard className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            ابحث عن البطاقة الطبية لأي طالب
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            أدخل الرقم القومي للطالب (14 رقمًا) لعرض ملفه الطبي أو إنشاء ملف جديد.
          </p>
          <div className="mx-auto mt-7 grid max-w-xl gap-3 text-right sm:grid-cols-3">
            {[
              { step: '01', label: 'أدخل الرقم القومي', desc: 'أو اختر طالباً من القائمة السريعة' },
              { step: '02', label: 'تحقق من التنبيهات', desc: 'فصيلة الدم، الحساسية، والأدوية' },
              { step: '03', label: 'أنشئ أو حدّث البطاقة', desc: 'يُحدَّث رمز QR للطوارئ تلقائياً' },
            ].map((item) => (
              <div
                key={item.step}
                className="surface-subtle rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
              >
                <span className="font-mono text-[11px] font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {item.step}
                </span>
                <p className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Not Found State */}
      {!loading && searchedId && !bundle && !formMode && configured && !error && (
        <section className="surface-card animate-rise rounded-2xl px-6 py-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
            <UserPlus className="h-6 w-6" />
          </div>
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 dark:border-slate-800 dark:bg-slate-800/70">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              الرقم القومي:
            </span>
            <code
              dir="ltr"
              className="font-mono text-xs font-bold tracking-wider text-slate-900 tabular-nums dark:text-slate-100"
            >
              {searchedId}
            </code>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            لا يوجد ملف طبي مسجل لهذا الطالب بعد
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {readOnly
              ? 'يمكن للمعلّم أو إدارة المدرسة إنشاء الملف الطبي لهذا الطالب وتوليد رمز QR للطوارئ.'
              : 'يمكنك إنشاء ملف طبي متكامل الآن وربطه مباشرة بهذا الرقم القومي لإصدار جواز السفر الصحي QR.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {!readOnly && (
              <button
                type="button"
                onClick={openCreateForm}
                className="btn-health inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" />
                <span>إنشاء ملف طبي لهذا الطالب</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowRight className="h-4 w-4" />
              <span>بحث برقم آخر</span>
            </button>
          </div>
        </section>
      )}

      {/* Create / Edit Medical Record Form */}
      {!loading && formMode && (
        <section className="surface-card animate-rise rounded-2xl p-5 md:p-7">
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <HeartPulse className="h-3.5 w-3.5" />
                <span>{formMode === 'create' ? 'ملف طبي جديد' : 'تحديث السجل الطبي'}</span>
              </span>
              <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-50">
                {formMode === 'create'
                  ? 'إنشاء الملف الطبي للطالب'
                  : `تعديل ملف ${getFullName(bundle?.student)}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormMode(null);
                setFormError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء</span>
            </button>
          </div>

          <form onSubmit={handleSaveRecord} className="space-y-7">
            {/* Section 1: Basic Student Info */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                1. بيانات الطالب الأساسية
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    اسم الطالب بالكامل <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="مثال: أحمد محمد علي حسن"
                    className="field-input"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    الرقم القومي / التعريفي <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    required
                    value={form.studentIdNumber}
                    onChange={(e) => setForm({ ...form, studentIdNumber: e.target.value })}
                    placeholder="30501011234567"
                    className="field-input text-left font-mono tracking-wider tabular-nums"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      الصف الدراسي
                    </span>
                    <select
                      value={form.gradeNumber}
                      onChange={(e) => setForm({ ...form, gradeNumber: Number(e.target.value) })}
                      className="field-input"
                    >
                      {Object.entries(GRADE_LABELS).map(([num, label]) => (
                        <option key={num} value={num}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      تاريخ الميلاد
                    </span>
                    <input
                      type="date"
                      dir="ltr"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                      className="field-input text-left font-mono tabular-nums"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Section 2: Medical Details */}
            <div className="space-y-4 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                2. البيانات الطبية والتنبيهات
              </h4>

              <div>
                <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  فصيلة الدم <span className="text-rose-500">*</span>
                </span>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {BLOOD_TYPES.map((bt) => {
                    const selected = form.bloodType === bt;
                    return (
                      <button
                        key={bt}
                        type="button"
                        dir="ltr"
                        onClick={() => setForm({ ...form, bloodType: bt })}
                        className={`rounded-xl border py-2.5 font-mono text-sm font-bold tabular-nums transition ${
                          selected
                            ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10'
                        }`}
                      >
                        {bt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <SearchableCombobox
                  label="الحساسية"
                  value={form.allergies}
                  onChange={(v) => setForm({ ...form, allergies: v })}
                  options={COMMON_ALLERGIES}
                  placeholder="اختر أو اكتب نوع الحساسية"
                />
                <SearchableCombobox
                  label="الأمراض المزمنة"
                  value={form.chronicConditions}
                  onChange={(v) => setForm({ ...form, chronicConditions: v })}
                  options={COMMON_CHRONIC_CONDITIONS}
                  placeholder="اختر أو اكتب الحالة المزمنة"
                />
                <SearchableCombobox
                  label="الأدوية الحالية"
                  value={form.currentMedications}
                  onChange={(v) => setForm({ ...form, currentMedications: v })}
                  options={COMMON_MEDICATIONS}
                  placeholder="اختر أو اكتب الدواء الحالي"
                />
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  تعليمات الإسعاف الأولي والطوارئ
                </span>
                <textarea
                  rows={3}
                  value={form.specialInstructions}
                  onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
                  placeholder="مثال: عند حدوث ضيق تنفس يتم استخدام بخاخ ألبوتيرول وإبلاغ ولي الأمر فوراً…"
                  className="field-input resize-none"
                />
              </label>
            </div>

            {/* Section 3: Primary Emergency Contact */}
            <div className="space-y-4 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                3. جهة اتصال الطوارئ الأساسية
              </h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    اسم جهة الاتصال <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    placeholder="مثال: محمد علي حسن"
                    className="field-input"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    صلة القرابة
                  </span>
                  <select
                    value={form.relationship}
                    onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                    className="field-input"
                  >
                    {RELATIONSHIP_OPTIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    رقم الهاتف الأساسي <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={form.phonePrimary}
                    onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
                    placeholder="01000000000"
                    className="field-input text-left font-mono tabular-nums"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    رقم هاتف بديل (اختياري)
                  </span>
                  <input
                    type="tel"
                    dir="ltr"
                    value={form.phoneSecondary}
                    onChange={(e) => setForm({ ...form, phoneSecondary: e.target.value })}
                    placeholder="01200000000"
                    className="field-input text-left font-mono tabular-nums"
                  />
                </label>
              </div>
            </div>

            {formError && <NoticeBanner kind="error" message={formError} />}

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setFormMode(null);
                  setFormError(null);
                }}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-health inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>
                  {saving
                    ? 'جارٍ الحفظ…'
                    : formMode === 'create'
                      ? 'حفظ وإنشاء الملف الطبي'
                      : 'حفظ التعديلات'}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Found State: Apple-Health-Inspired Medical Passport */}
      {!loading && bundle && !formMode && (
        <div className="animate-rise space-y-4">
          {/* Passport Header */}
          <section className="surface-card rounded-2xl p-5 md:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <HeartPulse className="h-3 w-3" />
                    <span>جواز سفر صحي مفعّل</span>
                  </span>
                  {bundle.student.grade_level && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {gradeLabel(bundle.student.grade_level)}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 truncate text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {getFullName(bundle.student)}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => void handleCopyId(bundle.student.student_id_number)}
                    title="نسخ الرقم القومي"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/70 px-2.5 py-1 transition hover:border-slate-300 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:text-slate-200"
                  >
                    <IdCard className="h-3.5 w-3.5 text-slate-400" />
                    <span dir="ltr" className="font-mono font-semibold tabular-nums">
                      {bundle.student.student_id_number}
                    </span>
                    {copiedId ? (
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-slate-400" />
                    )}
                  </button>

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

              <div className="flex items-center gap-3 self-start sm:self-center">
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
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

                {!readOnly && (
                  <button
                    type="button"
                    onClick={openEditForm}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>تعديل السجل</span>
                  </button>
                )}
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
                <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                  تنبيه طبي حرج مسجّل لهذا الطالب
                </h4>
                <div className="mt-1 space-y-0.5 text-xs leading-relaxed text-rose-800 dark:text-rose-300">
                  {hasAllergies && (
                    <p>
                      <span className="font-bold">الحساسية:</span>{' '}
                      {formatMedicalValue(med?.allergies)}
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
                لا توجد تنبيهات حرجة — لا توجد حساسيات أو أمراض مزمنة مسجّلة على الملف.
              </p>
            </section>
          )}

          {/* 3-Column Medical Bento + Inline QR Card */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
              <div className="surface-card flex flex-col rounded-2xl p-5">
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

              <div className="surface-card flex flex-col rounded-2xl p-5">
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

              <div className="surface-card flex flex-col rounded-2xl p-5">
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

            {/* Inline QR Passport Card */}
            <aside className="surface-card flex flex-col items-center justify-between rounded-2xl p-5 text-center lg:col-span-4">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <HeartPulse className="h-3.5 w-3.5" />
                <span>رمز الطوارئ QR</span>
              </div>

              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="my-3.5 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300"
                title="اضغط للتكبير والطباعة"
              >
                <QRCodeSVG value={emergencyUrl} size={132} level="M" fgColor="#0f172a" />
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
                  title="فتح صفحة الطوارئ العامة"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>معاينة</span>
                </a>
              </div>
            </aside>
          </div>

          {/* Emergency Contacts */}
          <section className="surface-card rounded-2xl p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  جهات اتصال الطوارئ
                </h4>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                  {bundle.emergencyContacts.length}
                </span>
              </div>

              {!readOnly && (
                <button
                  type="button"
                  onClick={() => setShowAddContact((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {showAddContact ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  <span>{showAddContact ? 'إغلاق النموذج' : 'إضافة جهة اتصال'}</span>
                </button>
              )}
            </div>

            {showAddContact && !readOnly && (
              <form
                onSubmit={handleAddContact}
                className="surface-subtle mb-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={newContact.contact_name}
                    onChange={(e) => setNewContact({ ...newContact, contact_name: e.target.value })}
                    placeholder="الاسم الكامل *"
                    className="field-input"
                  />
                  <select
                    value={newContact.relationship_to_student}
                    onChange={(e) =>
                      setNewContact({ ...newContact, relationship_to_student: e.target.value })
                    }
                    className="field-input"
                  >
                    {RELATIONSHIP_OPTIONS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={newContact.phone_number_primary}
                    onChange={(e) =>
                      setNewContact({ ...newContact, phone_number_primary: e.target.value })
                    }
                    placeholder="الهاتف الأساسي *"
                    className="field-input text-left font-mono tabular-nums"
                  />
                  <input
                    type="tel"
                    dir="ltr"
                    value={newContact.phone_number_secondary}
                    onChange={(e) =>
                      setNewContact({ ...newContact, phone_number_secondary: e.target.value })
                    }
                    placeholder="هاتف بديل (اختياري)"
                    className="field-input text-left font-mono tabular-nums"
                  />
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddContact(false)}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={addingContact}
                    className="btn-health inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {addingContact ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    <span>حفظ جهة الاتصال</span>
                  </button>
                </div>
              </form>
            )}

            {bundle.emergencyContacts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                لا توجد جهات اتصال مسجّلة حتى الآن.
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {bundle.emergencyContacts.map((c) => {
                  const isConfirming = confirmDeleteId === c.id;
                  const isDeleting = deletingId === c.id;
                  return (
                    <div
                      key={c.id}
                      className="surface-subtle flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                            {c.contact_name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {c.relationship_to_student}
                          </p>
                        </div>

                        {!readOnly && (
                          <div className="flex shrink-0 items-center gap-1">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleDeleteContact(c.id)}
                                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                                >
                                  {isDeleting ? 'جارٍ…' : 'تأكيد'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                >
                                  إلغاء
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(c.id)}
                                title="حذف جهة الاتصال"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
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
                  );
                })}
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
      )}
    </div>
  );
}
