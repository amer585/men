export const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export const COMMON_ALLERGIES = [
  'لا يوجد',
  'حساسية الفول السوداني (Peanut Allergy)',
  'حساسية المكسرات (Tree Nut Allergy)',
  'حساسية المأكولات البحرية (Shellfish Allergy)',
  'حساسية الألبان (Milk Allergy)',
  'حساسية البيض (Egg Allergy)',
  'حساسية الصويا (Soy Allergy)',
  'حساسية القمح والجلوتين (Wheat/Gluten Allergy)',
  'حساسية البنسلين (Penicillin Allergy)',
  'حساسية أدوية السلفا (Sulfa Drugs Allergy)',
  'حساسية اللاتكس (Latex Allergy)',
  'حساسية لسعات النحل (Bee Sting Allergy)',
];

export const COMMON_CHRONIC_CONDITIONS = [
  'لا يوجد',
  'الربو (Asthma)',
  'السكري من النوع الأول (Diabetes Type 1)',
  'السكري من النوع الثاني (Diabetes Type 2)',
  'الصرع (Epilepsy)',
  'ارتفاع ضغط الدم (Hypertension)',
  'اضطراب فرط الحركة وتشتت الانتباه (ADHD)',
  'طيف التوحد (Autism)',
  'فقر الدم المنجلي (Sickle Cell Anemia)',
  'الهيموفيليا (Hemophilia)',
  'حالة قلبية (Heart Condition)',
  'حساسية صدرية مزمنة (Chronic Respiratory)',
];

export const COMMON_MEDICATIONS = [
  'لا يوجد',
  'بخاخ ألبوتيرول عند اللزوم (Albuterol Inhaler)',
  'قلم إبينفرين للطوارئ (EpiPen)',
  'أنسولين (Insulin)',
  'ميتفورمين (Metformin)',
  'ليزينوبريل (Lisinopril)',
  'ريتالين (Methylphenidate)',
  'أموكسيسيلين (Amoxicillin)',
  'زيرتك (Cetirizine)',
];

export const RELATIONSHIP_OPTIONS = [
  'الأب',
  'الأم',
  'ولي الأمر',
  'الأخ / الأخت',
  'الجد / الجدة',
  'العم / الخال',
  'طبيب الأسرة',
];

export function isMeaningfulMedicalValue(value?: string | null): boolean {
  if (!value) return false;
  const cleaned = value.trim().toLowerCase();
  return cleaned !== '' && cleaned !== 'none' && cleaned !== 'لا يوجد' && cleaned !== 'n/a' && cleaned !== '-';
}

export function formatMedicalValue(value?: string | null, fallback = 'لا يوجد'): string {
  if (!isMeaningfulMedicalValue(value)) return fallback;
  return String(value).trim();
}
