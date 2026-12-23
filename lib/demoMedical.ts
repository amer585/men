/**
 * Showcase demo data for the SehaLink medical side.
 *
 * Used ONLY when the Turso health database is not configured (or a demo
 * uuid is requested), so the medical lookup, student health card, QR modal
 * and public emergency page all work for demos. Real database behavior and
 * every security check are untouched when Turso IS configured.
 */

const FALLBACK_SSN = '29601011234567';

export const DEMO_ACTIONS = new Set([
  'status',
  'get_medical_by_student_id',
  'get_batch_medical_alerts',
  'upsert_student_medical',
  'create_student_profile',
  'edit_student_profile',
  'add_emergency_contact',
  'delete_emergency_contact',
]);

function cleanSsn(value?: unknown): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits.length >= 10 ? digits : FALLBACK_SSN;
}

function demoUuid(ssn: string) {
  return `demo-${ssn}`;
}

export function demoBundle(ssnInput?: unknown) {
  const ssn = cleanSsn(ssnInput);
  const uuid = demoUuid(ssn);

  return {
    student: {
      id: uuid,
      first_name: 'عامر',
      last_name: 'عماد',
      student_id_number: ssn,
      grade_level: '8',
      date_of_birth: '2013-04-18',
      blood_type: 'O+',
      has_allergies: 1,
      has_conditions: 1,
      allergies: 'البنسلين — تفاعلات جلدية شديدة',
      chronic_conditions: 'ربو قصبي',
    },
    medicalRecord: {
      id: `mr-${ssn}`,
      blood_type: 'O+',
      allergies: 'البنسلين — تفاعلات جلدية شديدة',
      chronic_conditions: 'ربو قصبي',
      current_medications: 'بخاخ سالبوتامول عند اللزوم',
      special_instructions:
        'عند الضيق التنفسي استخدام بخاخ الأزرار فوراً وإبلاغ ولي الأمر ومدرسة الطوارئ.',
      student_id: uuid,
    },
    emergencyContacts: [
      {
        id: `ec1-${ssn}`,
        contact_name: 'عماد محمود',
        relationship_to_student: 'الوالد',
        phone_number_primary: '01001234567',
        phone_number_secondary: '01009876543',
        student_id: uuid,
      },
      {
        id: `ec2-${ssn}`,
        contact_name: 'هدى سمير',
        relationship_to_student: 'الوالدة',
        phone_number_primary: '01122334455',
        phone_number_secondary: null,
        student_id: uuid,
      },
    ],
  };
}

export function demoActionResponse(
  action: string,
  body: Record<string, any> = {},
): Record<string, any> {
  switch (action) {
    case 'status':
      return {
        success: true,
        connected: false,
        configured: false,
        userCount: 0,
        hasUsers: false,
      };

    case 'get_medical_by_student_id': {
      const bundle = demoBundle(body.student_id_number);
      return { success: true, found: true, configured: true, ...bundle };
    }

    case 'get_batch_medical_alerts': {
      const ids: unknown[] = Array.isArray(body.student_id_numbers)
        ? body.student_id_numbers
        : [];
      const alerts: Record<string, any> = {};
      for (const raw of ids) {
        const bundle = demoBundle(raw);
        alerts[String(raw)] = {
          id: bundle.medicalRecord.id,
          blood_type: bundle.medicalRecord.blood_type,
          allergies: bundle.medicalRecord.allergies,
          chronic_conditions: bundle.medicalRecord.chronic_conditions,
          current_medications: bundle.medicalRecord.current_medications,
          special_instructions: bundle.medicalRecord.special_instructions,
          contact_name: bundle.emergencyContacts[0]?.contact_name ?? null,
          phone_number_primary:
            bundle.emergencyContacts[0]?.phone_number_primary ?? null,
        };
      }
      return { success: true, configured: true, alerts };
    }

    case 'upsert_student_medical':
    case 'create_student_profile':
    case 'edit_student_profile': {
      const bundle = demoBundle(body.student_id_number ?? body.ssn_encrypted);
      return {
        success: true,
        message: 'تم الحفظ بنجاح (بيانات تجريبية).',
        studentId: bundle.student.id,
        mode: body.studentId || body.existingId ? 'updated' : 'created',
        ...bundle,
      };
    }

    case 'add_emergency_contact':
      return { success: true, contactId: `ec-demo-${Date.now()}` };

    case 'delete_emergency_contact':
      return { success: true };

    default:
      return { success: true };
  }
}

export function demoEmergencyCard(uuid: string) {
  const bundle = demoBundle(uuid.replace(/^demo-/, ''));
  return {
    success: true,
    timestamp: new Date().toISOString(),
    student: {
      id: bundle.student.id,
      first_name: bundle.student.first_name,
      last_name: bundle.student.last_name,
      student_id_number: bundle.student.student_id_number,
      grade_level: bundle.student.grade_level,
      date_of_birth: bundle.student.date_of_birth,
    },
    medical_record: {
      id: bundle.medicalRecord.id,
      blood_type: bundle.medicalRecord.blood_type,
      allergies: bundle.medicalRecord.allergies,
      chronic_conditions: bundle.medicalRecord.chronic_conditions,
      current_medications: bundle.medicalRecord.current_medications,
      special_instructions: bundle.medicalRecord.special_instructions,
    },
    emergency_contacts: bundle.emergencyContacts,
  };
}
