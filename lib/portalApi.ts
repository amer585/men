import { API_BASE_URL, getStaffToken, getTeacherToken, getStudentToken } from './portalConfig';

export interface StudentProfile {
  ssn_encrypted: string;
  grade_level: number;
  student_name_ar: string;
  school_name: string;
  class_name: string;
  admin_zone: string;
  gov_code: string;
  gender: string;
}

export interface StaffUser {
  name: string;
  teacher_name_ar: string;
  role: string;
  gov_code: string;
  admin_zone: string;
  school_name: string;
}

export interface School {
  school_name: string;
  admin_zone: string;
  gov_code: string;
}

export interface ClassInfo {
  class_name: string;
  grade_level: number;
  student_count: number;
}

export interface StudentGrade {
  subject_name: string;
  grade_value: string;
  teacher_id: number | null;
  updated_at: string | null;
}

export interface RosterStudent {
  ssn_encrypted: string;
  student_name_ar: string;
  gender: string;
  grades: StudentGrade[];
}

export interface AddStudentPayload {
  ssn_encrypted: string;
  student_name_ar: string;
  gender: string;
  gov_code: string;
  admin_zone: string;
  school_name: string;
  grade_level: number;
  class_name: string;
}

export interface District {
  district_name: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceEntry {
  ssn_encrypted: string;
  date: string;
  status: AttendanceStatus;
  note?: string | null;
}

export interface TeacherClassAssignment {
  teacher_id: number;
  username: string | null;
  teacher_name: string | null;
  grade_level: number;
  class_name: string;
  subject_name: string;
}

export interface RegisterStaffPayload {
  username: string;
  password: string;
  role: string;
  teacher_name_ar?: string;
  gov_code?: string;
  admin_zone?: string;
  school_name?: string;
}

export interface AddTeacherPayload {
  username: string;
  password: string;
  teacher_name_ar?: string;
}

export const ACTION_TYPES = {
  LOGIN: 1,
  LOGOUT: 2,
  VIEW_PROFILE: 3,
  VIEW_GRADES: 4,
} as const;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(
  endpoint: string,
  options: {
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    auth?: boolean | 'staff' | 'teacher' | 'student';
  } = { method: 'GET' },
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.auth === 'teacher') {
    const token = getTeacherToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } else if (options.auth === 'student') {
    const token = getStudentToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } else if (options.auth) {
    const token = getStaffToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/${endpoint}`, {
      method: options.method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'تعذّر الوصول إلى خادم المدرسة. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, (data && (data.error || data.message)) || `HTTP ${res.status}`);
  }
  return data as T;
}

export async function studentLogin(
  ssn_encrypted: string,
  grade_level: number,
): Promise<{ message: string; student: StudentProfile; token: string }> {
  return request('studentLogin', { method: 'POST', body: { ssn_encrypted, grade_level } });
}

export async function staffLogin(
  username: string,
  password: string,
): Promise<{ success: boolean; token: string; user: StaffUser }> {
  return request('login', { method: 'POST', body: { username, password } });
}

export async function getSchools(): Promise<{ schools: School[] }> {
  return request('hierarchy/schools', { method: 'GET', auth: true });
}

export async function getClasses(
  school_name: string,
  grade_level?: number,
): Promise<{ classes: ClassInfo[] }> {
  const qs = grade_level
    ? `?school_name=${encodeURIComponent(school_name)}&grade_level=${grade_level}`
    : `?school_name=${encodeURIComponent(school_name)}`;
  return request(`hierarchy/classes${qs}`, { method: 'GET', auth: true });
}

export async function getRoster(
  school_name: string,
  grade_level: number,
  class_name: string,
  subject_name?: string,
): Promise<{ students: RosterStudent[] }> {
  const params = new URLSearchParams({ school_name, grade_level: String(grade_level), class_name });
  if (subject_name) params.set('subject_name', subject_name);
  return request(`hierarchy/students?${params}`, { method: 'GET', auth: true });
}

export async function updateGrades(
  entries: Array<{ ssn_encrypted: string; grade_value: string }>,
  meta: { grade_level: number; class_name: string; subject_name: string },
): Promise<{ message: string; updated: number }> {
  return request('grades/update', {
    method: 'POST',
    auth: true,
    body: entries.map((e) => ({ ...e, ...meta })),
  });
}

export async function addStudent(payload: AddStudentPayload): Promise<{ message: string; affectedRows: number }> {
  return request('addStudent', { method: 'POST', auth: true, body: payload });
}

export async function adminRegister(
  payload: RegisterStaffPayload,
): Promise<{ message: string; userId: number }> {
  return request('admin/register', { method: 'POST', body: payload });
}

export async function getDistricts(): Promise<{ districts: District[] }> {
  return request('hierarchy/districts', { method: 'GET', auth: true });
}

export async function updateAttendance(
  entries: AttendanceEntry[],
  meta: { grade_level: number },
): Promise<{ message: string; updated: number }> {
  return request('attendance/update', {
    method: 'POST',
    auth: true,
    body: entries.map((e) => ({ ...e, grade_level: meta.grade_level })),
  });
}

export async function assignTeacherClass(payload: {
  teacher_id: number;
  grade_level: number;
  class_name: string;
  subject_name: string;
}): Promise<{ message: string; teacher_id: number; grade_level: number; class_name: string; subject_name: string }> {
  return request('admin/teacher-classes', { method: 'POST', auth: true, body: payload });
}

export async function listTeacherClasses(
  teacherId?: number,
): Promise<{ assignments: TeacherClassAssignment[] }> {
  const qs = teacherId ? `?teacher_id=${teacherId}` : '';
  return request(`staff/teacher-classes${qs}`, { method: 'GET', auth: true });
}

export async function addTeacherStaff(
  payload: AddTeacherPayload,
): Promise<{ message: string; teacherId: number }> {
  return request('admin/add-teacher', { method: 'POST', auth: true, body: payload });
}

export async function getPendingTeachers(): Promise<{ pending: TeacherAccount[] }> {
  return request('teacher/pending', { method: 'GET', auth: true });
}

export async function verifyTeacher(id: string): Promise<{ message: string; id: string }> {
  return request(`teacher/verify/${encodeURIComponent(id)}`, { method: 'PATCH', auth: true });
}

export async function logAction(payload: {
  ssn_encrypted: string;
  grade_level: number;
  action_type: number;
}): Promise<{ message: string; total_inserted: number }> {
  return request('logAction', { method: 'POST', auth: 'student', body: payload });
}

export interface PortalGrade {
  subject_name: string;
  grade_value: string;
  updated_at: string | null;
  teacher_id: number | null;
}

export interface PortalAttendance {
  date: string;
  status: string;
  note: string | null;
}

export interface PortalScheduleItem {
  period: number;
  start_time: string;
  end_time: string;
  subject_name: string;
  teacher_name: string | null;
}

export interface PortalAnnouncement {
  id: number;
  title: string;
  content: string;
  category: string;
  importance: string;
  created_at: string;
}

export interface WeeklyAssessment {
  week: number;
  score: number;
  max_score: number;
}

export interface PortalData {
  student: StudentProfile;
  grades: PortalGrade[];
  average: string | null;
  weeklyAssessments: Record<string, WeeklyAssessment[]>;
  attendance: PortalAttendance[];
  attendanceStats: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    percentage: number;
  };
  absenceLimit: {
    used: number;
    limit: number;
    remaining: number;
  };
  schedule: Record<string, PortalScheduleItem[]>;
  announcements: PortalAnnouncement[];
}

export async function getStudentPortal(
  ssn_encrypted: string,
  grade_level: number,
): Promise<PortalData> {
  return request('student/portal', {
    method: 'POST',
    auth: 'student',
    body: { ssn_encrypted, grade_level },
  });
}

export interface TeacherAccount {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LinkedStudent {
  student_id: string;
  student_name_ar: string | null;
  school_name: string | null;
  grade_level: number;
  class_name: string | null;
  linked_at: string;
}

export async function teacherRegister(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  subject?: string;
}): Promise<{ message: string; account: TeacherAccount }> {
  return request('teacher/register', { method: 'POST', body: payload });
}

export async function teacherLogin(
  email: string,
  password: string,
): Promise<{ success: boolean; token: string; account: TeacherAccount }> {
  return request('teacher/login', { method: 'POST', body: { email, password } });
}

export interface TeacherVerificationStatus {
  id: string;
  name: string;
  is_verified: boolean;
  status: 'pending' | 'approved';
  message: string;
}

export async function checkTeacherVerification(
  email: string,
  password: string,
): Promise<TeacherVerificationStatus> {
  return request('teacher/verification-status', { method: 'POST', body: { email, password } });
}

export async function getTeacherProfile(): Promise<TeacherAccount> {
  return request('teacher/profile', { method: 'GET', auth: 'teacher' });
}

export async function updateTeacherProfile(payload: {
  name?: string;
  phone?: string;
  subject?: string;
}): Promise<{ message: string; account: TeacherAccount }> {
  return request('teacher/profile', { method: 'PATCH', auth: 'teacher', body: payload });
}

export async function getTeacherStudents(): Promise<{ teacher_id: string; students: LinkedStudent[]; cached?: boolean }> {
  return request('teacher/students', { method: 'GET', auth: 'teacher' });
}

export async function importStudent(student_id: string): Promise<{
  message: string;
  imported: boolean;
  source: string;
  student: TeacherStudentProfile;
}> {
  return request('teacher/students/import', { method: 'POST', auth: 'teacher', body: { student_id } });
}

export async function unlinkStudent(
  student_id: string,
): Promise<{ message: string; teacher_id: string; student_id: string }> {
  return request(`teacher/students/${encodeURIComponent(student_id)}`, { method: 'DELETE', auth: 'teacher' });
}

export interface TeacherStudentProfile {
  student_id: string;
  ssn_encrypted: string;
  student_name_ar: string | null;
  gender: 'M' | 'F' | null;
  gov_code: string | null;
  admin_zone: string | null;
  school_name: string | null;
  grade_level: number | null;
  class_name: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface StudentSearchHit extends TeacherStudentProfile {
  imported: boolean;
}

export interface StudentGradeRow {
  subject_name: string;
  grade_value: string;
  updated_at: string | null;
}

export interface StudentAttendanceRow {
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  note: string | null;
}

export interface StudentWeeklyRow {
  subject_name: string;
  week_number: number;
  score: number;
  max_score: number;
}

export interface TeacherStudentDetail {
  student: TeacherStudentProfile;
  grades: StudentGradeRow[];
  attendance: StudentAttendanceRow[];
  weekly: StudentWeeklyRow[];
  cached?: boolean;
}

export interface TeacherDashboardStats {
  teacher_id: string;
  totals: { students: number; classes: number; schools: number; grades: number[] };
  architecture: { identity_source: string; student_source: string; cache: string };
}

export async function searchStudents(params: {
  q?: string;
  school_name?: string;
  grade_level?: number;
  class_name?: string;
  limit?: number;
}): Promise<{
  query: Record<string, unknown>;
  count: number;
  results: StudentSearchHit[];
  cached?: boolean;
}> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.school_name) qs.set('school_name', params.school_name);
  if (params.grade_level) qs.set('grade_level', String(params.grade_level));
  if (params.class_name) qs.set('class_name', params.class_name);
  if (params.limit) qs.set('limit', String(params.limit));
  return request(`teacher/students/search?${qs.toString()}`, { method: 'GET', auth: 'teacher' });
}

export async function addTeacherStudent(payload: {
  student_name_ar: string;
  grade_level: number;
  ssn_encrypted?: string;
  gender?: 'M' | 'F';
  class_name?: string;
  school_name?: string;
  admin_zone?: string;
  gov_code?: string;
}): Promise<{ message: string; created: boolean; stored_in: string; student: TeacherStudentProfile }> {
  return request('teacher/students/add', { method: 'POST', auth: 'teacher', body: payload });
}

export async function getTeacherStudentDetail(student_id: string): Promise<TeacherStudentDetail> {
  return request(`teacher/students/${encodeURIComponent(student_id)}`, { method: 'GET', auth: 'teacher' });
}

export async function updateTeacherStudent(
  student_id: string,
  payload: {
    student_name_ar?: string;
    gender?: 'M' | 'F';
    grade_level?: number;
    class_name?: string;
    school_name?: string;
    admin_zone?: string;
    gov_code?: string;
  },
): Promise<{ message: string; stored_in: string; student: TeacherStudentProfile }> {
  return request(`teacher/students/${encodeURIComponent(student_id)}`, {
    method: 'PATCH',
    auth: 'teacher',
    body: payload,
  });
}

export async function saveTeacherStudentGrades(
  student_id: string,
  grades: { subject_name: string; grade_value: string }[],
): Promise<{ message: string; updated: number; stored_in: string }> {
  return request(`teacher/students/${encodeURIComponent(student_id)}/grades`, {
    method: 'POST',
    auth: 'teacher',
    body: { grades },
  });
}

export async function saveTeacherStudentAttendance(
  student_id: string,
  payload: { date?: string; status: 'present' | 'absent' | 'late' | 'excused'; note?: string },
): Promise<{ message: string; date: string; status: string; stored_in: string }> {
  return request(`teacher/students/${encodeURIComponent(student_id)}/attendance`, {
    method: 'POST',
    auth: 'teacher',
    body: payload,
  });
}

export async function getTeacherDashboardStats(): Promise<TeacherDashboardStats> {
  return request('teacher/dashboard', { method: 'GET', auth: 'teacher' });
}
