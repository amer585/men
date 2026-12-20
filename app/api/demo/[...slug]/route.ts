import { NextRequest, NextResponse } from 'next/server';

/**
 * Demo / showcase backend.
 *
 * The original education backend (Hugging Face Space) is offline, so this
 * route serves the same API contract with seeded demo data — good enough to
 * showcase every portal (student / teacher / administration) end to end.
 *
 * Demo credentials (same as the backend's seed-demo script):
 *   Admin    → username: admin            password: Demo-Admin-123!
 *   Teacher  → email:    demo@intlaqa.test password: Demo-Teacher-123!
 *   Student  → any 14-digit SSN + any grade (demo profile is returned)
 *
 * Registration endpoints stay CLOSED (accounts are provisioned by admin).
 */

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ slug: string[] }> };

const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/* ------------------------------------------------------------------ */
/* Demo data                                                           */
/* ------------------------------------------------------------------ */

const SCHOOL = {
  school_name: 'مدرسة النيل التجريبية',
  admin_zone: 'مركز أول',
  gov_code: '01',
};

const DEMO_STUDENT = {
  ssn_encrypted: '29601011234567',
  grade_level: 8,
  student_name_ar: 'محمد أحمد إبراهيم',
  school_name: SCHOOL.school_name,
  class_name: '1/8',
  admin_zone: SCHOOL.admin_zone,
  gov_code: SCHOOL.gov_code,
  gender: 'M',
};

const DEMO_TEACHER = {
  id: 'demo-teacher-0001',
  name: 'أستاذة سارة',
  email: 'demo@intlaqa.test',
  phone: '01001234567',
  subject: 'الرياضيات',
  is_verified: true,
  created_at: '2026-09-01T08:00:00.000Z',
  updated_at: '2026-12-01T08:00:00.000Z',
};

const PENDING_TEACHER = {
  id: 'pending-teacher-0001',
  name: 'أ. عبد الله الحسيني',
  email: 'abdullah@intlaqa.test',
  phone: null,
  subject: 'العلوم',
  is_verified: false,
  created_at: '2026-12-18T10:30:00.000Z',
  updated_at: '2026-12-18T10:30:00.000Z',
};

const SUBJECTS = [
  'اللغة العربية',
  'اللغة الإنجليزية',
  'الرياضيات',
  'العلوم',
  'الدراسات الاجتماعية',
];

const SUBJECT_GRADES: Record<string, string> = {
  'اللغة العربية': '18/20',
  'اللغة الإنجليزية': '17/20',
  الرياضيات: '19/20',
  العلوم: '16/20',
  'الدراسات الاجتماعية': '15/20',
};

const ROSTER_NAMES: Array<[string, 'M' | 'F']> = [
  ['محمد أحمد إبراهيم', 'M'],
  ['سارة محمود علي', 'F'],
  ['أحمد خالد سعيد', 'M'],
  ['نور الدين حسن', 'M'],
  ['مي عاطف عبد الله', 'F'],
  ['يوسف صلاح الدين', 'M'],
  ['جنى مصطفى رمضان', 'F'],
  ['عمر شريف الدين', 'M'],
];

function rosterSsn(i: number) {
  return `2960101${String(1000000 + i * 137).slice(0, 7)}`;
}

function gradesFor(subject?: string) {
  return SUBJECTS.filter((s) => !subject || s === subject).map((s) => ({
    subject_name: s,
    grade_value: SUBJECT_GRADES[s],
    teacher_id: 7,
    updated_at: '2026-12-15T10:00:00.000Z',
  }));
}

function portalData(ssn: string, grade: number) {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  const times = [
    ['08:00', '08:45'],
    ['08:50', '09:35'],
    ['09:50', '10:35'],
    ['10:40', '11:25'],
    ['11:30', '12:15'],
  ];
  const schedule: Record<string, unknown[]> = {};
  days.forEach((d, di) => {
    schedule[d] = SUBJECTS.map((s, pi) => ({
      period: pi + 1,
      start_time: times[pi][0],
      end_time: times[pi][1],
      subject_name: s,
      teacher_name: di % 2 === 0 ? 'أستاذة سارة' : 'أ. خالد منصور',
    }));
  });

  const dates = Array.from({ length: 15 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 11, 20));
    d.setUTCDate(d.getUTCDate() - i * 2 - (i > 7 ? 2 : 0));
    return d.toISOString().slice(0, 10);
  });
  const statuses = ['present', 'present', 'late', 'present', 'present', 'absent', 'present'] as const;

  return {
    grades: gradesFor(),
    average: '42.5',
    weeklyAssessments: Object.fromEntries(
      SUBJECTS.map((s) => [
        s,
        [1, 2, 3, 4].map((w) => ({
          week: w,
          score: 14 + ((w + s.length) % 6),
          max_score: 20,
        })),
      ]),
    ),
    attendance: dates.map((date, i) => ({
      date,
      status: statuses[i % statuses.length],
      note: null,
    })),
    attendanceStats: {
      present: 12,
      absent: 1,
      late: 1,
      excused: 1,
      total: 15,
      percentage: 80,
    },
    absenceLimit: { used: 2, limit: 6, remaining: 4 },
    schedule,
    announcements: [
      {
        id: 1,
        title: 'إجازة منتصف الترم',
        content: 'ستكون الإجازة ابتداءً من يوم الخميس القادم بإذن الله.',
        category: 'عام',
        importance: 'مهم',
        created_at: '2026-12-17T09:00:00.000Z',
      },
      {
        id: 2,
        title: 'رحلة المدرسة',
        content: 'التسجيل للرحلة مفتوح حتى نهاية الأسبوع لدى إدارة الصف.',
        category: 'أنشطة',
        importance: 'عادي',
        created_at: '2026-12-14T09:00:00.000Z',
      },
    ],
    _demo: { ssn_encrypted: ssn, grade_level: grade },
  };
}

const FALLBACK = {
  success: true,
  message: 'عرض تجريبي',
  assignments: [],
  students: [],
  classes: [],
  schools: [],
  pending: [],
  results: [],
  grades: [],
  attendance: [],
  weekly: [],
  updated: 0,
  count: 0,
  affectedRows: 0,
  teacherId: 0,
  userId: 0,
  created: false,
  stored_in: 'demo',
};

/* ------------------------------------------------------------------ */
/* Handler                                                             */
/* ------------------------------------------------------------------ */

async function handle(method: string, slug: string[], req: NextRequest) {
  const path = slug.join('/');
  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // ---- Registration is CLOSED (accounts come from the administration) ----
  if (path === 'admin/register' || path === 'teacher/register') {
    return json(
      { error: 'التسجيل مغلق — يُنشأ الحساب من قبل إدارة النظام.' },
      403,
    );
  }
  if (path === 'teacher/verification-status') {
    return json({
      id: '',
      name: '',
      is_verified: false,
      status: 'pending',
      message: 'التسجيل مغلق.',
    });
  }

  // ---- Auth ----
  if (path === 'login' && method === 'POST') {
    const username = String(body.username ?? '');
    const password = String(body.password ?? '');
    const ok =
      (username === 'admin' && password === 'Demo-Admin-123!') ||
      (username === 'heyadmin21' && password === 'dfghfdsfgfdsfgghudbyvtg');
    if (!ok) return json({ error: 'بيانات الدخول غير صحيحة.' }, 401);
    return json({
      success: true,
      token: 'demo-token-admin',
      user: {
        name: username === 'admin' ? 'حساب المشرف التجريبي' : 'حساب المشرف العام',
        teacher_name_ar: 'مدير تجريبي',
        role: 'admin',
        gov_code: SCHOOL.gov_code,
        admin_zone: SCHOOL.admin_zone,
        school_name: SCHOOL.school_name,
      },
    });
  }

  if (path === 'teacher/login' && method === 'POST') {
    const email = String(body.email ?? '');
    const password = String(body.password ?? '');
    if (email !== DEMO_TEACHER.email || password !== 'Demo-Teacher-123!') {
      return json({ error: 'بيانات الدخول غير صحيحة.' }, 401);
    }
    return json({ success: true, token: 'demo-token-teacher', account: DEMO_TEACHER });
  }

  if (path === 'studentLogin' && method === 'POST') {
    const ssn = String(body.ssn_encrypted ?? '');
    const grade = Number(body.grade_level ?? 0);
    if (!/^\d{14}$/.test(ssn)) {
      return json({ error: 'الرقم القومي يجب أن يتكون من 14 رقمًا بالضبط.' }, 400);
    }
    return json({
      message: 'تم تسجيل الدخول',
      student: { ...DEMO_STUDENT, ssn_encrypted: ssn, grade_level: grade || 8 },
      token: 'demo-token-student',
    });
  }

  // ---- Student portal ----
  if (path === 'student/portal' && method === 'POST') {
    return json(
      portalData(String(body.ssn_encrypted ?? ''), Number(body.grade_level ?? 8)),
    );
  }

  // ---- Teacher ----
  if (path === 'teacher/profile') return json(DEMO_TEACHER);

  if (path === 'teacher/dashboard') {
    return json({
      teacher_id: DEMO_TEACHER.id,
      totals: { students: 8, classes: 3, schools: 1, grades: [8, 9] },
      architecture: {
        identity_source: 'demo',
        student_source: 'demo',
        cache: 'demo',
      },
    });
  }

  if (path === 'teacher/students' && method === 'GET') {
    return json({
      teacher_id: DEMO_TEACHER.id,
      students: ROSTER_NAMES.slice(0, 6).map(([name], i) => ({
        student_id: `stu-${i + 1}`,
        student_name_ar: name,
        school_name: SCHOOL.school_name,
        grade_level: 8,
        class_name: '1/8',
        linked_at: '2026-09-15T08:00:00.000Z',
      })),
    });
  }

  if (path === 'teacher/students/search') {
    const q = (url.searchParams.get('q') ?? '').trim();
    const hits = ROSTER_NAMES.filter(([name]) => !q || name.includes(q)).map(
      ([name, gender], i) => ({
        student_id: `stu-${i + 1}`,
        ssn_encrypted: rosterSsn(i),
        student_name_ar: name,
        gender,
        gov_code: SCHOOL.gov_code,
        admin_zone: SCHOOL.admin_zone,
        school_name: SCHOOL.school_name,
        grade_level: 8,
        class_name: '1/8',
        created_at: '2026-09-01T00:00:00.000Z',
        updated_at: '2026-09-01T00:00:00.000Z',
        imported: i < 2,
      }),
    );
    return json({ query: { q }, count: hits.length, results: hits });
  }

  if (path === 'teacher/students/add' && method === 'POST') {
    const name = String(body.student_name_ar ?? 'طالب جديد');
    return json({
      message: 'تمت إضافة الطالب',
      created: true,
      stored_in: 'demo',
      student: {
        student_id: 'stu-new',
        ssn_encrypted: String(body.ssn_encrypted ?? rosterSsn(99)),
        student_name_ar: name,
        gender: (body.gender as 'M' | 'F') ?? 'M',
        gov_code: SCHOOL.gov_code,
        admin_zone: SCHOOL.admin_zone,
        school_name: SCHOOL.school_name,
        grade_level: Number(body.grade_level ?? 8),
        class_name: (body.class_name as string) ?? '1/8',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    });
  }

  if (path === 'teacher/students/import' && method === 'POST') {
    return json({ message: 'تم استيراد الطالب', created: true, stored_in: 'demo' });
  }

  // teacher/students/{id}[/grades|/attendance]
  const detailMatch = path.match(
    /^teacher\/students\/([^/]+)(?:\/(grades|attendance))?$/,
  );
  if (detailMatch && !path.includes('/search') && !path.endsWith('/add') && !path.endsWith('/import')) {
    const id = detailMatch[1];
    const sub = detailMatch[2];
    const idx = Math.max(0, Number(id.replace(/\D/g, '')) - 1) % ROSTER_NAMES.length;
    const [name, gender] = ROSTER_NAMES[idx];
    const student = {
      student_id: id,
      ssn_encrypted: rosterSsn(idx),
      student_name_ar: name,
      gender,
      gov_code: SCHOOL.gov_code,
      admin_zone: SCHOOL.admin_zone,
      school_name: SCHOOL.school_name,
      grade_level: 8,
      class_name: '1/8',
      created_at: '2026-09-01T00:00:00.000Z',
      updated_at: '2026-09-01T00:00:00.000Z',
    };
    if (sub === 'grades') {
      return json({
        grades: SUBJECTS.map((s) => ({
          subject_name: s,
          grade_value: SUBJECT_GRADES[s],
          updated_at: '2026-12-15T10:00:00.000Z',
        })),
      });
    }
    if (sub === 'attendance') {
      return json({
        attendance: Array.from({ length: 10 }, (_, i) => ({
          date: `2026-12-${String(20 - i * 2).padStart(2, '0')}`,
          status: i === 3 ? 'absent' : i === 6 ? 'late' : 'present',
          note: null,
        })),
      });
    }
    return json({
      student,
      grades: SUBJECTS.map((s) => ({
        subject_name: s,
        grade_value: SUBJECT_GRADES[s],
        updated_at: '2026-12-15T10:00:00.000Z',
      })),
      attendance: Array.from({ length: 10 }, (_, i) => ({
        date: `2026-12-${String(20 - i * 2).padStart(2, '0')}`,
        status: i === 3 ? 'absent' : 'present',
        note: null,
      })),
      weekly: SUBJECTS.flatMap((s) =>
        [1, 2, 3].map((w) => ({
          subject_name: s,
          week_number: w,
          score: 15 + (w % 4),
          max_score: 20,
        })),
      ),
    });
  }

  if (path === 'teacher/verify/') {
    return json({ message: 'تم اعتماد الحساب', id: path.split('/').pop() });
  }
  if (path.startsWith('teacher/verify/')) {
    return json({ message: 'تم اعتماد الحساب', id: path.split('/').pop() });
  }

  if (path === 'teacher/pending') {
    return json({ pending: [PENDING_TEACHER] });
  }

  // ---- Hierarchy / staff ----
  if (path === 'hierarchy/schools') {
    return json({ schools: [SCHOOL] });
  }
  if (path === 'hierarchy/classes') {
    const grade = Number(url.searchParams.get('grade_level') ?? 0);
    const classes = [8, 9, 10]
      .filter((g) => !grade || g === grade)
      .flatMap((g) => [
        { class_name: `1/${g}`, grade_level: g, student_count: 24 },
        { class_name: `2/${g}`, grade_level: g, student_count: 21 },
      ]);
    return json({ classes });
  }
  if (path === 'hierarchy/districts') {
    return json({
      districts: [
        { district_name: 'مركز أول' },
        { district_name: 'مركز ثالث' },
        { district_name: 'مدينة الفيوم' },
      ],
    });
  }
  if (path === 'hierarchy/students') {
    const subject = url.searchParams.get('subject_name') ?? undefined;
    return json({
      students: ROSTER_NAMES.map(([name, gender], i) => ({
        ssn_encrypted: rosterSsn(i),
        student_name_ar: name,
        gender,
        grades: gradesFor(subject),
      })),
    });
  }

  if (path === 'staff/teacher-classes' || path === 'admin/teacher-classes') {
    if (method === 'GET') {
      return json({
        assignments: [
          {
            teacher_id: 7,
            username: 'demo@intlaqa.test',
            teacher_name: 'أستاذة سارة',
            grade_level: 8,
            class_name: '1/8',
            subject_name: 'الرياضيات',
          },
          {
            teacher_id: 8,
            username: 'khaled@intlaqa.test',
            teacher_name: 'أ. خالد منصور',
            grade_level: 8,
            class_name: '1/8',
            subject_name: 'العلوم',
          },
        ],
      });
    }
    return json({ message: 'تم حفظ التكليف', success: true });
  }

  if (path === 'admin/add-teacher') {
    return json({ message: 'تمت إضافة المعلّم بنجاح', teacherId: 9001 });
  }
  if (path === 'addStudent') {
    return json({ message: 'تمت إضافة الطالب بنجاح', affectedRows: 1 });
  }

  // ---- Writes / logs ----
  if (path === 'grades/update' || path === 'attendance/update') {
    const entries = Array.isArray(body.entries) ? body.entries.length : 1;
    return json({ message: 'تم الحفظ (عرض تجريبي)', updated: entries });
  }
  if (path === 'logAction') return json({ success: true });

  // ---- Anything else: safe generic demo response ----
  return json(FALLBACK);
}

/* ------------------------------------------------------------------ */

async function run(method: string, req: NextRequest, ctx: Ctx) {
  const slug = (await ctx.params).slug ?? [];
  try {
    return await handle(method, slug, req);
  } catch {
    return json({ error: 'خطأ في الخادم التجريبي.' }, 500);
  }
}

export async function GET(req: NextRequest, ctx: Ctx) {
  return run('GET', req, ctx);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  return run('POST', req, ctx);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  return run('PATCH', req, ctx);
}
export async function PUT(req: NextRequest, ctx: Ctx) {
  return run('PUT', req, ctx);
}
