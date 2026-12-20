const DEFAULT_BACKEND_ORIGIN = 'https://amer585-intlaqa-backend.hf.space';

function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (configured && configured.length > 0) {
    return configured.replace(/\/$/, '');
  }
  return `${DEFAULT_BACKEND_ORIGIN}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

const STAFF_TOKEN_KEY = 'intlaqa_staff_token';
const TEACHER_TOKEN_KEY = 'intlaqa_teacher_token';
const STUDENT_TOKEN_KEY = 'intlaqa_student_token';
const HEALTH_TOKEN_KEY = 'sehalink_session_token';

function readStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export const getStaffToken = () => readStorage(STAFF_TOKEN_KEY);
export const setStaffToken = (token: string) => writeStorage(STAFF_TOKEN_KEY, token);
export const clearStaffToken = () => removeStorage(STAFF_TOKEN_KEY);

export const getTeacherToken = () => readStorage(TEACHER_TOKEN_KEY);
export const setTeacherToken = (token: string) => writeStorage(TEACHER_TOKEN_KEY, token);
export const clearTeacherToken = () => removeStorage(TEACHER_TOKEN_KEY);

export const getStudentToken = () => readStorage(STUDENT_TOKEN_KEY);
export const setStudentToken = (token: string) => writeStorage(STUDENT_TOKEN_KEY, token);
export const clearStudentToken = () => removeStorage(STUDENT_TOKEN_KEY);

export const getHealthToken = () => readStorage(HEALTH_TOKEN_KEY);
export const setHealthToken = (token: string) => writeStorage(HEALTH_TOKEN_KEY, token);
export const clearHealthToken = () => removeStorage(HEALTH_TOKEN_KEY);
