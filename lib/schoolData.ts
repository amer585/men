// Unified Arabic grade labels + conversion helpers between Madrasatuna (1-12) and SehaLink ("Grade X")

export const GRADE_LABELS: Record<number, string> = {
  1: 'الصف الأول الابتدائي',
  2: 'الصف الثاني الابتدائي',
  3: 'الصف الثالث الابتدائي',
  4: 'الصف الرابع الابتدائي',
  5: 'الصف الخامس الابتدائي',
  6: 'الصف السادس الابتدائي',
  7: 'الصف الأول الإعدادي',
  8: 'الصف الثاني الإعدادي',
  9: 'الصف الثالث الإعدادي',
  10: 'الصف الأول الثانوي',
  11: 'الصف الثاني الثانوي',
  12: 'الصف الثالث الثانوي',
};

export function gradeLabel(level: number | string | undefined | null): string {
  if (level == null || level === '') return '';
  const num = parseGradeNumber(level);
  if (num != null && GRADE_LABELS[num]) {
    return GRADE_LABELS[num];
  }
  return String(level);
}

/** Convert numeric grade (1..12) into SehaLink storage format ("Grade X"). */
export function toSehalinkGrade(level: number | string | undefined | null): string {
  const num = parseGradeNumber(level);
  if (num != null && num >= 1 && num <= 12) {
    return `Grade ${num}`;
  }
  return typeof level === 'string' && level.trim() ? level.trim() : 'Grade 1';
}

/** Parse either numeric (4), string ("4"), or "Grade 4" into 1..12. */
export function parseGradeNumber(value: number | string | undefined | null): number | null {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value >= 1 && value <= 12 ? Math.floor(value) : null;
  }
  const match = String(value).match(/(\d{1,2})/);
  if (!match) return null;
  const parsed = Number(match[1]);
  return parsed >= 1 && parsed <= 12 ? parsed : null;
}

export const SUBJECT_OPTIONS = [
  'اللغة العربية',
  'اللغة الإنجليزية',
  'الرياضيات',
  'العلوم',
  'الدراسات الاجتماعية',
  'التربية الدينية',
  'الحاسب الآلي',
];

export const GOVERNORATES = [
  'القاهرة', 'الإسكندرية', 'الجيزة', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية',
  'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس',
  'مطروح', 'شمال سيناء', 'جنوب سيناء', 'بني سويف', 'الفيوم', 'المنيا', 'أسيوط',
  'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
];
