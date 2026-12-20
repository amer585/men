import { getHealthToken, getStaffToken, getTeacherToken } from './portalConfig';

export type HealthRole = 'admin' | 'nurse' | 'teacher' | 'student';

export interface HealthUser {
  id: string;
  email: string;
  name: string;
  role: HealthRole;
}

export interface MedicalStudent {
  id: string;
  first_name: string;
  last_name: string;
  student_id_number: string;
  grade_level: string;
  date_of_birth: string;
  created_by_id?: string;
  blood_type?: string | null;
  has_allergies?: number | boolean;
  has_conditions?: number | boolean;
  allergies?: string | null;
  chronic_conditions?: string | null;
}

export interface MedicalRecord {
  id: string;
  blood_type: string;
  allergies?: string | null;
  chronic_conditions?: string | null;
  current_medications?: string | null;
  special_instructions?: string | null;
  student_id: string;
}

export interface EmergencyContact {
  id: string;
  contact_name: string;
  relationship_to_student: string;
  phone_number_primary: string;
  phone_number_secondary?: string | null;
  student_id: string;
}

export interface MedicalBundle {
  student: MedicalStudent;
  medicalRecord: MedicalRecord | null;
  emergencyContacts: EmergencyContact[];
}

export interface MedicalRosterStats {
  total: number;
  withAllergies: number;
  withChronic: number;
  missingBloodType: number;
}

export interface UpsertMedicalPayload {
  studentId?: string;
  first_name: string;
  last_name: string;
  student_id_number: string;
  grade_level: string;
  date_of_birth: string;
  blood_type: string;
  allergies?: string;
  chronic_conditions?: string;
  current_medications?: string;
  special_instructions?: string;
  contact_name: string;
  relationship_to_student?: string;
  phone_number_primary: string;
  phone_number_secondary?: string;
}

async function dbPost<T = any>(action: string, payload: Record<string, any> = {}): Promise<T> {
  const token = getTeacherToken() || getStaffToken() || getHealthToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch('/api/database', {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, ...payload }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    const err = new Error(data?.error || 'حدث خطأ أثناء الاتصال بقاعدة البيانات الصحية.');
    (err as any).status = res.status;
    throw err;
  }
  return data as T;
}

export function getFullName(student?: Pick<MedicalStudent, 'first_name' | 'last_name'> | null): string {
  if (!student) return '';
  return `${student.first_name || ''} ${student.last_name || ''}`.trim();
}

export function splitArabicName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first_name: '', last_name: '' };
  if (parts.length === 1) return { first_name: parts[0], last_name: '-' };
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' '),
  };
}

export function getHealthStatus() {
  return dbPost<{
    success: boolean;
    connected: boolean;
    userCount: number;
    hasUsers: boolean;
    configured: boolean;
  }>('status');
}

export function healthLogin(email: string, password: string) {
  return dbPost<{ success: boolean; user: HealthUser; sessionToken: string }>('login', {
    email,
    password,
  });
}

export function bootstrapClinicAccount(payload: {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'nurse';
}) {
  return dbPost<{ success: boolean; user: HealthUser; sessionToken: string }>(
    'bootstrap_clinic_account',
    payload,
  );
}

export function verifyHealthSession() {
  return dbPost<{ success: boolean; user: HealthUser }>('me');
}

export function listMedicalRoster(params: {
  query?: string;
  grade?: string;
  alertFilter?: 'all' | 'allergies' | 'chronic';
  limit?: number;
}) {
  return dbPost<{
    success: boolean;
    students: MedicalStudent[];
    stats: MedicalRosterStats;
  }>('list_medical_roster', params);
}

export function getMedicalRecordById(studentId: string) {
  return dbPost<{ success: boolean } & MedicalBundle>('get_student_record', { studentId });
}

export function getMedicalByStudentNumber(student_id_number: string) {
  return dbPost<
    {
      success: boolean;
      found: boolean;
      configured?: boolean;
    } & Partial<MedicalBundle>
  >('get_medical_by_student_id', { student_id_number });
}

export function getBatchMedicalAlerts(student_id_numbers: string[]) {
  return dbPost<{
    success: boolean;
    configured?: boolean;
    alerts: Record<
      string,
      {
        id: string;
        blood_type: string | null;
        allergies: string | null;
        chronic_conditions: string | null;
        current_medications: string | null;
        special_instructions: string | null;
        contact_name: string | null;
        phone_number_primary: string | null;
      }
    >;
  }>('get_batch_medical_alerts', { student_id_numbers });
}

export function upsertStudentMedical(payload: UpsertMedicalPayload) {
  return dbPost<
    {
      success: boolean;
      message: string;
      studentId: string;
      mode: 'created' | 'updated';
    } & Partial<MedicalBundle>
  >('upsert_student_medical', payload);
}

export function addEmergencyContact(payload: {
  studentId: string;
  contact_name: string;
  relationship_to_student: string;
  phone_number_primary: string;
  phone_number_secondary?: string;
}) {
  return dbPost<{ success: boolean; contactId: string }>('add_emergency_contact', payload);
}

export function deleteEmergencyContact(contactId: string) {
  return dbPost<{ success: boolean }>('delete_emergency_contact', { contactId });
}

export function createClinicUser(payload: { name: string; email: string; password: string; role: 'nurse' | 'teacher' | 'admin' }) {
  return dbPost<{ success: boolean; user: HealthUser }>('create_clinic_user', payload);
}
