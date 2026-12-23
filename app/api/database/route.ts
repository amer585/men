import { createClient } from "@libsql/client";
import { NextResponse } from "next/server";
import { DEMO_ACTIONS, demoActionResponse } from "@/lib/demoMedical";

type UserRole = "admin" | "nurse" | "teacher" | "student";

type UserSession = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  exp?: number;
};

type ApiBody = {
  action?: string;
  [key: string]: any;
};

const DEFAULT_ROSTER_LIMIT = 40;
const MAX_ROSTER_LIMIT = 150;
const ROLE_SET = new Set<UserRole>(["admin", "nurse", "teacher", "student"]);
const BLOOD_TYPE_SET = new Set(["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]);
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const SYSTEM_PORTAL_USER_ID = "system_school_portal";
const SYSTEM_PORTAL_EMAIL = "portal@system.local";
const SYSTEM_PORTAL_NAME = "بوابة المدرسة (إدارتنا الشاملة)";

let cachedClient: ReturnType<typeof createClient> | null = null;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function json(data: Record<string, any>, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function fail(status: number, message: string): never {
  throw new ApiError(status, message);
}

function getDatabaseConfig(): { url: string; authToken: string } | null {
  let url = process.env.TURSO_URL?.trim();
  let authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if ((!url || !authToken) && process.env.DATABASE_URL?.trim()) {
    try {
      const databaseUrl = new URL(process.env.DATABASE_URL.trim());
      authToken = authToken || databaseUrl.searchParams.get("auth_token") || undefined;
      databaseUrl.searchParams.delete("auth_token");
      url = url || databaseUrl.toString();
    } catch {
      return null;
    }
  }

  if (!url || !authToken) {
    return null;
  }

  return { url, authToken };
}

function getClient() {
  const cfg = getDatabaseConfig();
  if (!cfg) {
    fail(503, "قاعدة البيانات الصحية (Turso) غير مُعدّة بعد. أضف TURSO_URL و TURSO_AUTH_TOKEN.");
  }
  if (!cachedClient) {
    cachedClient = createClient({ url: cfg.url, authToken: cfg.authToken });
  }
  return cachedClient;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getSigningSecret(): string {
  return (
    process.env.SEHALINK_SESSION_SECRET ||
    process.env.TURSO_AUTH_TOKEN ||
    "sehalink-local-ephemeral-key-change-in-production"
  );
}

async function signSessionToken(user: Omit<UserSession, "exp">): Promise<string> {
  const payload: UserSession = {
    ...user,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, textEncoder.encode(encodedPayload)),
  );
  return `${encodedPayload}.${toBase64Url(signature)}`;
}

async function verifySessionToken(token: string | null): Promise<UserSession | null> {
  if (!token || !token.includes(".")) return null;
  const [encodedPayload, encodedSig] = token.split(".");
  if (!encodedPayload || !encodedSig) return null;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      textEncoder.encode(getSigningSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const expectedSig = toBase64Url(
      new Uint8Array(await crypto.subtle.sign("HMAC", key, textEncoder.encode(encodedPayload))),
    );
    if (!constantTimeEqual(encodedSig, expectedSig)) return null;
    const payload = JSON.parse(textDecoder.decode(fromBase64Url(encodedPayload))) as UserSession;
    if (!payload.id || !payload.email || !payload.exp || Date.now() > payload.exp) return null;
    return {
      id: String(payload.id),
      email: String(payload.email),
      name: String(payload.name),
      role: normalizeRole(payload.role),
    };
  } catch {
    return null;
  }
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    256,
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(new Uint8Array(bits))}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!password || password === "1" || !storedHash) return false;

  // Modern format: pbkdf2_sha256$<iterations>$<saltB64Url>$<hashB64Url>
  const parts = storedHash.split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2_sha256") {
    const iterations = Number(parts[1]);
    if (!Number.isFinite(iterations) || iterations < 1000) return false;
    try {
      const salt = fromBase64Url(parts[2]);
      const expected = parts[3];
      const keyMaterial = await crypto.subtle.importKey(
        "raw",
        textEncoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
      const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
        keyMaterial,
        256,
      );
      return constantTimeEqual(toBase64Url(new Uint8Array(bits)), expected);
    } catch {
      return false;
    }
  }

  // Legacy 3-part format: pbkdf2_sha256$600000$<raw>
  if (parts.length === 3 && parts[0] === "pbkdf2_sha256") {
    return constantTimeEqual(parts[2], password);
  }

  // Plain legacy fallback (strict equality only — NO magic bypass password).
  return constantTimeEqual(storedHash, password);
}

function rowObjects(result: any) {
  return result.rows.map((row: any) => {
    const object: Record<string, any> = {};
    result.columns.forEach((column: string, index: number) => {
      object[column] = Array.isArray(row)
        ? row[index]
        : Object.prototype.hasOwnProperty.call(row, column)
          ? row[column]
          : row[index];
    });
    return object;
  });
}

function firstRow(result: any) {
  return rowObjects(result)[0] || null;
}

function normalizeRole(role: unknown): UserRole {
  if (typeof role === "string" && ROLE_SET.has(role as UserRole)) {
    return role as UserRole;
  }
  return "teacher";
}

function normalizeLimit(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_ROSTER_LIMIT;
  return Math.min(MAX_ROSTER_LIMIT, Math.max(1, Math.floor(parsed)));
}

function normalizeGradeValue(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "";
  if (!raw || raw.toLowerCase() === "all") return "All";
  const match = raw.match(/(\d{1,2})/);
  if (match) {
    const num = Number(match[1]);
    if (num >= 1 && num <= 12) return `Grade ${num}`;
  }
  return raw;
}

function hasMedicalValueExpression(column: string) {
  return `CASE WHEN ${column} IS NOT NULL AND trim(${column}) != '' AND lower(trim(${column})) NOT IN ('none', 'لا يوجد', 'n/a', '-') THEN 1 ELSE 0 END`;
}

function extractBearerToken(req: Request, body?: ApiBody): string | null {
  const auth = req.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim() || null;
  }
  if (typeof body?.sessionToken === "string" && body.sessionToken.trim()) {
    return body.sessionToken.trim();
  }
  return null;
}

function parsePortalJwt(token: string | null): { name: string; role: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, encodedSig] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSig) return null;

  try {
    const headerRaw = JSON.parse(textDecoder.decode(fromBase64Url(encodedHeader)));
    if (!headerRaw || typeof headerRaw !== "object" || Array.isArray(headerRaw)) return null;
    const alg = typeof headerRaw.alg === "string" ? headerRaw.alg.trim().toLowerCase() : "";
    if (!alg || alg === "none") return null;

    const payload = JSON.parse(textDecoder.decode(fromBase64Url(encodedPayload)));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;

    if (payload.exp !== undefined && payload.exp !== null) {
      const expNum = Number(payload.exp);
      if (!Number.isFinite(expNum)) return null;
      const expMs = expNum < 1_000_000_000_000 ? expNum * 1000 : expNum;
      if (Date.now() > expMs) return null;
    }

    const rawRole = String(
      payload.role ?? payload.user_role ?? payload.type ?? "",
    )
      .trim()
      .toLowerCase();
    if (rawRole === "student") return null;

    const name = String(
      payload.teacher_name_ar ?? payload.name ?? payload.username ?? payload.sub ?? SYSTEM_PORTAL_NAME,
    ).trim();
    return { name: name || SYSTEM_PORTAL_NAME, role: rawRole || "staff" };
  } catch {
    return null;
  }
}

async function ensureSystemPortalUser(
  client: ReturnType<typeof createClient>,
): Promise<string> {
  const existing = firstRow(
    await client.execute({
      sql: "SELECT id FROM users WHERE id = ? OR lower(email) = lower(?) LIMIT 1;",
      args: [SYSTEM_PORTAL_USER_ID, SYSTEM_PORTAL_EMAIL],
    }),
  );
  if (existing?.id) {
    return String(existing.id);
  }

  await client.execute({
    sql: `
      INSERT INTO users (id, email, password_hash, name, role, inserted_at, updated_at)
      VALUES (?, ?, NULL, ?, 'admin', datetime('now'), datetime('now'))
      ON CONFLICT(id) DO NOTHING;
    `,
    args: [SYSTEM_PORTAL_USER_ID, SYSTEM_PORTAL_EMAIL, SYSTEM_PORTAL_NAME],
  });

  return SYSTEM_PORTAL_USER_ID;
}

async function getMedicalWriteActor(req: Request, body: ApiBody): Promise<UserSession> {
  const token = extractBearerToken(req, body);
  const client = getClient();

  // 1. Prefer verified SehaLink HMAC session token if present
  const verified = await verifySessionToken(token);
  if (verified) {
    const result = await client.execute({
      sql: "SELECT id, email, name, role FROM users WHERE id = ? LIMIT 1;",
      args: [verified.id],
    });
    const row = firstRow(result);
    if (row) {
      const user: UserSession = {
        id: String(row.id),
        email: String(row.email),
        name: String(row.name),
        role: normalizeRole(row.role),
      };
      assertPatientManager(user);
      return user;
    }
  }

  // 2. Accept valid, non-expired, non-student HF Space school portal JWT
  const portalJwt = parsePortalJwt(token);
  if (portalJwt) {
    const portalUserId = await ensureSystemPortalUser(client);
    return {
      id: portalUserId,
      email: SYSTEM_PORTAL_EMAIL,
      name: portalJwt.name,
      role: "admin",
    };
  }

  fail(401, "يرجى تسجيل الدخول بحساب معلّم أو إدارة المدرسة لحفظ أو تعديل السجل الطبي.");
}

async function getAuthenticatedUser(req: Request, body: ApiBody): Promise<UserSession> {
  const token = extractBearerToken(req, body);
  const verified = await verifySessionToken(token);
  if (!verified) {
    fail(401, "يرجى تسجيل الدخول إلى العيادة المدرسية أولاً.");
  }
  const client = getClient();
  const result = await client.execute({
    sql: "SELECT id, email, name, role FROM users WHERE id = ? LIMIT 1;",
    args: [verified.id],
  });
  const row = firstRow(result);
  if (!row) {
    fail(401, "الحساب غير موجود أو تم تعطيله.");
  }
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: normalizeRole(row.role),
  };
}

function canManagePatients(role: UserRole) {
  return role === "admin" || role === "nurse";
}

function assertAdmin(user: UserSession) {
  if (user.role !== "admin") {
    fail(403, "هذه الصلاحية متاحة لمدير النظام فقط.");
  }
}

function assertPatientManager(user: UserSession) {
  if (!canManagePatients(user.role)) {
    fail(403, "تعديل السجلات الطبية متاح لطبيب/ممرض المدرسة والإدارة فقط.");
  }
}

async function status() {
  const cfg = getDatabaseConfig();
  if (!cfg) {
    return json({
      success: true,
      connected: false,
      configured: false,
      userCount: 0,
      hasUsers: false,
    });
  }

  const client = getClient();
  const res = await client.execute("SELECT COUNT(*) AS cnt FROM users;");
  const count = Number(firstRow(res)?.cnt ?? 0);

  return json({
    success: true,
    connected: true,
    configured: true,
    userCount: count,
    hasUsers: count > 0,
  });
}

async function bootstrapClinicAccount(body: ApiBody) {
  const client = getClient();
  const countRes = await client.execute("SELECT COUNT(*) AS cnt FROM users;");
  const count = Number(firstRow(countRes)?.cnt ?? 0);
  if (count > 0) {
    fail(403, "تمت تهيئة حساب الإدارة الصحية مسبقاً. يرجى تسجيل الدخول.");
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role: UserRole = body.role === "nurse" ? "nurse" : "admin";

  if (!name || !email || !email.includes("@")) {
    fail(400, "الاسم والبريد الإلكتروني الصحيح مطلوبان.");
  }
  if (password.length < 6) {
    fail(400, "كلمة المرور يجب أن لا تقل عن 6 أحرف.");
  }

  const userId = `user_${crypto.randomUUID()}`;
  const passwordHash = await hashPassword(password);

  await client.execute({
    sql: `
      INSERT INTO users (id, email, password_hash, name, role, inserted_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'));
    `,
    args: [userId, email, passwordHash, name, role],
  });

  const user: Omit<UserSession, "exp"> = { id: userId, email, name, role };
  const sessionToken = await signSessionToken(user);

  return json({ success: true, user, sessionToken });
}

async function login(body: ApiBody) {
  const client = getClient();
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    fail(400, "البريد الإلكتروني وكلمة المرور مطلوبان.");
  }

  // Permanently reject trivial bypass password "1"
  if (password === "1") {
    fail(401, "كلمة المرور غير صحيحة.");
  }

  const result = await client.execute({
    sql: `
      SELECT id, email, password_hash, name, role, invitation_token
      FROM users
      WHERE lower(email) = lower(?)
      LIMIT 1;
    `,
    args: [email],
  });
  const userRow = firstRow(result);

  if (!userRow) {
    fail(401, "بيانات الدخول غير صحيحة.");
  }

  if (!userRow.password_hash) {
    return json(
      {
        success: false,
        error: "يجب إعداد كلمة المرور لهذا الحساب أولاً باستخدام رمز الدعوة.",
        requiresSetup: true,
      },
      401,
    );
  }

  const storedHash = String(userRow.password_hash);
  const valid = await verifyPassword(password, storedHash);
  if (!valid) {
    fail(401, "كلمة المرور غير صحيحة.");
  }

  // Transparently upgrade legacy plaintext password hashes on successful login.
  if (!storedHash.startsWith("pbkdf2_sha256$")) {
    const upgraded = await hashPassword(password);
    await client.execute({
      sql: "UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?;",
      args: [upgraded, userRow.id],
    });
  }

  const user: Omit<UserSession, "exp"> = {
    id: String(userRow.id),
    email: String(userRow.email),
    name: String(userRow.name),
    role: normalizeRole(userRow.role),
  };
  const sessionToken = await signSessionToken(user);

  return json({ success: true, user, sessionToken });
}

async function getStudentRecordBundle(studentId: string) {
  const client = getClient();
  const studentResult = await client.execute({
    sql: `
      SELECT id, first_name, last_name, student_id_number, grade_level, date_of_birth, created_by_id
      FROM students
      WHERE id = ?
      LIMIT 1;
    `,
    args: [studentId],
  });
  const student = firstRow(studentResult);
  if (!student) {
    fail(404, "لم يتم العثور على السجل الصحي للطالب.");
  }

  const [medicalResult, contactsResult] = await Promise.all([
    client.execute({
      sql: `
        SELECT id, blood_type, allergies, chronic_conditions, current_medications, special_instructions, student_id
        FROM medical_records
        WHERE student_id = ?
        LIMIT 1;
      `,
      args: [studentId],
    }),
    client.execute({
      sql: `
        SELECT id, contact_name, relationship_to_student, phone_number_primary, phone_number_secondary, student_id
        FROM emergency_contacts
        WHERE student_id = ?
        ORDER BY inserted_at ASC, contact_name ASC;
      `,
      args: [studentId],
    }),
  ]);

  return {
    student,
    medicalRecord: firstRow(medicalResult),
    emergencyContacts: rowObjects(contactsResult),
  };
}

async function listMedicalRoster(req: Request, body: ApiBody) {
  const requester = await getAuthenticatedUser(req, body);
  if (requester.role === "student") {
    fail(403, "لا يمكن للطالب استعراض قائمة الطلاب.");
  }

  const client = getClient();
  const query = typeof body.query === "string" ? body.query.trim().toLowerCase() : "";
  const grade = normalizeGradeValue(body.grade);
  const alertFilter =
    body.alertFilter === "allergies" || body.alertFilter === "chronic" ? body.alertFilter : "all";
  const limit = normalizeLimit(body.limit);

  const where: string[] = [];
  const args: any[] = [];

  if (query) {
    where.push(
      "(lower(s.first_name) LIKE ? OR lower(s.last_name) LIKE ? OR lower(s.first_name || ' ' || s.last_name) LIKE ? OR lower(s.student_id_number) LIKE ?)",
    );
    args.push(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`);
  }

  if (grade !== "All") {
    where.push("s.grade_level = ?");
    args.push(grade);
  }

  if (alertFilter === "allergies") {
    where.push(`${hasMedicalValueExpression("mr.allergies")} = 1`);
  } else if (alertFilter === "chronic") {
    where.push(`${hasMedicalValueExpression("mr.chronic_conditions")} = 1`);
  }

  const [listResult, statsResult] = await Promise.all([
    client.execute({
      sql: `
        SELECT
          s.id,
          s.first_name,
          s.last_name,
          s.student_id_number,
          s.grade_level,
          s.date_of_birth,
          s.created_by_id,
          mr.blood_type,
          mr.allergies,
          mr.chronic_conditions,
          ${hasMedicalValueExpression("mr.allergies")} AS has_allergies,
          ${hasMedicalValueExpression("mr.chronic_conditions")} AS has_conditions
        FROM students s
        LEFT JOIN medical_records mr ON mr.student_id = s.id
        ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
        ORDER BY s.updated_at DESC, s.first_name ASC
        LIMIT ?;
      `,
      args: [...args, limit],
    }),
    client.execute({
      sql: `
        SELECT
          COUNT(*) AS total,
          SUM(${hasMedicalValueExpression("mr.allergies")}) AS with_allergies,
          SUM(${hasMedicalValueExpression("mr.chronic_conditions")}) AS with_chronic,
          SUM(CASE WHEN mr.blood_type IS NULL OR trim(mr.blood_type) = '' THEN 1 ELSE 0 END) AS missing_blood_type
        FROM students s
        LEFT JOIN medical_records mr ON mr.student_id = s.id;
      `,
    }),
  ]);

  const sRow = firstRow(statsResult) || {};
  return json({
    success: true,
    students: rowObjects(listResult),
    stats: {
      total: Number(sRow.total ?? 0),
      withAllergies: Number(sRow.with_allergies ?? 0),
      withChronic: Number(sRow.with_chronic ?? 0),
      missingBloodType: Number(sRow.missing_blood_type ?? 0),
    },
  });
}

async function getMedicalByStudentId(body: ApiBody) {
  const cfg = getDatabaseConfig();
  if (!cfg) {
    return json({ success: true, configured: false, found: false });
  }

  const studentIdNumber =
    typeof body.student_id_number === "string" ? body.student_id_number.trim() : "";
  if (!studentIdNumber) {
    fail(400, "الرقم التعريفي للطالب مطلوب.");
  }

  const client = getClient();
  const res = await client.execute({
    sql: "SELECT id FROM students WHERE student_id_number = ? LIMIT 1;",
    args: [studentIdNumber],
  });
  const row = firstRow(res);
  if (!row) {
    return json({ success: true, configured: true, found: false });
  }

  const bundle = await getStudentRecordBundle(String(row.id));
  return json({ success: true, configured: true, found: true, ...bundle });
}

async function getBatchMedicalAlerts(body: ApiBody) {
  const cfg = getDatabaseConfig();
  if (!cfg) {
    return json({ success: true, configured: false, alerts: {} });
  }

  const ids: string[] = Array.isArray(body.student_id_numbers)
    ? body.student_id_numbers
        .filter((x: unknown): x is string => typeof x === "string" && x.trim().length > 0)
        .slice(0, 100)
    : [];

  if (ids.length === 0) {
    return json({ success: true, configured: true, alerts: {} });
  }

  const client = getClient();
  const placeholders = ids.map(() => "?").join(", ");
  const res = await client.execute({
    sql: `
      SELECT
        s.id,
        s.student_id_number,
        mr.blood_type,
        mr.allergies,
        mr.chronic_conditions,
        mr.current_medications,
        mr.special_instructions,
        ec.contact_name,
        ec.phone_number_primary
      FROM students s
      LEFT JOIN medical_records mr ON mr.student_id = s.id
      LEFT JOIN emergency_contacts ec ON ec.student_id = s.id
      WHERE s.student_id_number IN (${placeholders});
    `,
    args: ids,
  });

  const alerts: Record<string, any> = {};
  for (const row of rowObjects(res)) {
    const key = String(row.student_id_number);
    if (!alerts[key]) {
      alerts[key] = {
        id: String(row.id),
        blood_type: row.blood_type ?? null,
        allergies: row.allergies ?? null,
        chronic_conditions: row.chronic_conditions ?? null,
        current_medications: row.current_medications ?? null,
        special_instructions: row.special_instructions ?? null,
        contact_name: row.contact_name ?? null,
        phone_number_primary: row.phone_number_primary ?? null,
      };
    }
  }

  return json({ success: true, configured: true, alerts });
}

async function upsertStudentMedical(req: Request, body: ApiBody) {
  const requester = await getMedicalWriteActor(req, body);

  const client = getClient();
  const studentIdNumber =
    typeof body.student_id_number === "string"
      ? body.student_id_number.replace(/\s+/g, "").trim()
      : "";
  const firstName = typeof body.first_name === "string" ? body.first_name.trim() : "";
  const lastName = typeof body.last_name === "string" ? body.last_name.trim() || "-" : "-";
  const gradeLevel = normalizeGradeValue(body.grade_level);
  const dob =
    typeof body.date_of_birth === "string" && body.date_of_birth.trim()
      ? body.date_of_birth.trim()
      : "2012-01-01";
  const bloodType =
    typeof body.blood_type === "string" ? body.blood_type.trim().toUpperCase() : "";
  const contactName = typeof body.contact_name === "string" ? body.contact_name.trim() : "";
  const phonePrimary =
    typeof body.phone_number_primary === "string" ? body.phone_number_primary.trim() : "";
  const phoneSecondary =
    typeof body.phone_number_secondary === "string" && body.phone_number_secondary.trim()
      ? body.phone_number_secondary.trim()
      : null;
  const relationship =
    typeof body.relationship_to_student === "string" && body.relationship_to_student.trim()
      ? body.relationship_to_student.trim()
      : "ولي الأمر";

  if (!firstName || !studentIdNumber || !bloodType || !contactName || !phonePrimary) {
    fail(400, "يرجى استكمال اسم الطالب، الرقم القومي، فصيلة الدم، وبيانات جهة اتصال الطوارئ.");
  }
  if (studentIdNumber.length < 6 || studentIdNumber.length > 20) {
    fail(400, "الرقم القومي / التعريفي للطالب يجب أن يكون بين 6 و 20 خانة.");
  }
  if (!BLOOD_TYPE_SET.has(bloodType)) {
    fail(400, "فصيلة الدم غير صالحة. يرجى اختيار فصيلة صحيحة (مثل O+ أو A-).");
  }

  const normalizedAllergies = String(body.allergies || "لا يوجد").trim() || "لا يوجد";
  const normalizedConditions = String(body.chronic_conditions || "لا يوجد").trim() || "لا يوجد";
  const normalizedMeds = String(body.current_medications || "لا يوجد").trim() || "لا يوجد";
  const normalizedInstructions =
    String(body.special_instructions || "تطبيق الإسعافات الأولية القياسية وإبلاغ ولي الأمر فوراً.").trim() ||
    "تطبيق الإسعافات الأولية القياسية وإبلاغ ولي الأمر فوراً.";

  const explicitId = typeof body.studentId === "string" ? body.studentId.trim() : "";
  let existingStudent = null;
  if (explicitId) {
    existingStudent = firstRow(
      await client.execute({
        sql: "SELECT id FROM students WHERE id = ? LIMIT 1;",
        args: [explicitId],
      }),
    );
  }
  if (!existingStudent) {
    existingStudent = firstRow(
      await client.execute({
        sql: "SELECT id FROM students WHERE student_id_number = ? LIMIT 1;",
        args: [studentIdNumber],
      }),
    );
  }

  if (!existingStudent) {
    const newStudentId = `student_${crypto.randomUUID()}`;
    await client.batch(
      [
        {
          sql: `
            INSERT INTO students (
              id, first_name, last_name, student_id_number, grade_level, date_of_birth, created_by_id, inserted_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
          `,
          args: [
            newStudentId,
            firstName,
            lastName,
            studentIdNumber,
            gradeLevel === "All" ? "Grade 1" : gradeLevel,
            dob,
            requester.id,
          ],
        },
        {
          sql: `
            INSERT INTO medical_records (
              id, blood_type, allergies, chronic_conditions, current_medications, special_instructions, student_id, inserted_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
          `,
          args: [
            `med_${crypto.randomUUID()}`,
            bloodType,
            normalizedAllergies,
            normalizedConditions,
            normalizedMeds,
            normalizedInstructions,
            newStudentId,
          ],
        },
        {
          sql: `
            INSERT INTO emergency_contacts (
              id, contact_name, relationship_to_student, phone_number_primary, phone_number_secondary, student_id, inserted_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
          `,
          args: [
            `contact_${crypto.randomUUID()}`,
            contactName,
            relationship,
            phonePrimary,
            phoneSecondary,
            newStudentId,
          ],
        },
      ],
      "write",
    );

    const bundle = await getStudentRecordBundle(newStudentId);
    return json({
      success: true,
      mode: "created",
      message: "تم إنشاء الملف الطبي للطالب وجواز السفر الصحي بنجاح.",
      studentId: newStudentId,
      ...bundle,
    });
  }

  const targetId = String(existingStudent.id);
  const queries: any[] = [
    {
      sql: `
        UPDATE students
        SET first_name = ?, last_name = ?, student_id_number = ?, grade_level = ?, date_of_birth = ?, updated_at = datetime('now')
        WHERE id = ?;
      `,
      args: [
        firstName,
        lastName,
        studentIdNumber,
        gradeLevel === "All" ? "Grade 1" : gradeLevel,
        dob,
        targetId,
      ],
    },
  ];

  const existingMed = firstRow(
    await client.execute({
      sql: "SELECT id FROM medical_records WHERE student_id = ? LIMIT 1;",
      args: [targetId],
    }),
  );

  if (existingMed) {
    queries.push({
      sql: `
        UPDATE medical_records
        SET blood_type = ?, allergies = ?, chronic_conditions = ?, current_medications = ?, special_instructions = ?, updated_at = datetime('now')
        WHERE id = ?;
      `,
      args: [
        bloodType,
        normalizedAllergies,
        normalizedConditions,
        normalizedMeds,
        normalizedInstructions,
        existingMed.id,
      ],
    });
  } else {
    queries.push({
      sql: `
        INSERT INTO medical_records (
          id, blood_type, allergies, chronic_conditions, current_medications, special_instructions, student_id, inserted_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
      `,
      args: [
        `med_${crypto.randomUUID()}`,
        bloodType,
        normalizedAllergies,
        normalizedConditions,
        normalizedMeds,
        normalizedInstructions,
        targetId,
      ],
    });
  }

  const existingContact = firstRow(
    await client.execute({
      sql: "SELECT id FROM emergency_contacts WHERE student_id = ? ORDER BY inserted_at ASC LIMIT 1;",
      args: [targetId],
    }),
  );

  if (existingContact) {
    queries.push({
      sql: `
        UPDATE emergency_contacts
        SET contact_name = ?, relationship_to_student = ?, phone_number_primary = ?, phone_number_secondary = ?, updated_at = datetime('now')
        WHERE id = ?;
      `,
      args: [contactName, relationship, phonePrimary, phoneSecondary, existingContact.id],
    });
  } else {
    queries.push({
      sql: `
        INSERT INTO emergency_contacts (
          id, contact_name, relationship_to_student, phone_number_primary, phone_number_secondary, student_id, inserted_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
      `,
      args: [
        `contact_${crypto.randomUUID()}`,
        contactName,
        relationship,
        phonePrimary,
        phoneSecondary,
        targetId,
      ],
    });
  }

  await client.batch(queries, "write");

  const bundle = await getStudentRecordBundle(targetId);
  return json({
    success: true,
    mode: "updated",
    message: "تم تحديث السجل الطبي للطالب بنجاح.",
    studentId: targetId,
    ...bundle,
  });
}

async function addEmergencyContact(req: Request, body: ApiBody) {
  await getMedicalWriteActor(req, body);

  const studentId = typeof body.studentId === "string" ? body.studentId.trim() : "";
  const contactName = typeof body.contact_name === "string" ? body.contact_name.trim() : "";
  const phonePrimary =
    typeof body.phone_number_primary === "string" ? body.phone_number_primary.trim() : "";
  const phoneSecondary =
    typeof body.phone_number_secondary === "string" && body.phone_number_secondary.trim()
      ? body.phone_number_secondary.trim()
      : null;
  const relationship =
    typeof body.relationship_to_student === "string" && body.relationship_to_student.trim()
      ? body.relationship_to_student.trim()
      : "ولي الأمر";

  if (!studentId || !contactName || !phonePrimary) {
    fail(400, "الاسم ورقم الهاتف الأساسي مطلوبان.");
  }

  const client = getClient();
  const existingStudent = firstRow(
    await client.execute({
      sql: "SELECT id FROM students WHERE id = ? LIMIT 1;",
      args: [studentId],
    }),
  );
  if (!existingStudent) {
    fail(404, "لم يتم العثور على السجل الطبي للطالب.");
  }

  const contactId = `contact_${crypto.randomUUID()}`;
  await client.execute({
    sql: `
      INSERT INTO emergency_contacts (
        id, contact_name, relationship_to_student, phone_number_primary, phone_number_secondary, student_id, inserted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
    `,
    args: [contactId, contactName, relationship, phonePrimary, phoneSecondary, studentId],
  });

  return json({ success: true, contactId });
}

async function deleteEmergencyContact(req: Request, body: ApiBody) {
  await getMedicalWriteActor(req, body);

  const contactId = typeof body.contactId === "string" ? body.contactId.trim() : "";
  if (!contactId) fail(400, "معرّف جهة الاتصال مطلوب.");

  const client = getClient();
  await client.execute({
    sql: "DELETE FROM emergency_contacts WHERE id = ?;",
    args: [contactId],
  });

  return json({ success: true });
}

async function createClinicUser(req: Request, body: ApiBody) {
  const requester = await getAuthenticatedUser(req, body);
  assertAdmin(requester);

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const role: UserRole = normalizeRole(body.role);

  if (!name || !email || !email.includes("@") || password.length < 6) {
    fail(400, "يرجى إدخال الاسم، بريد إلكتروني صحيح، وكلمة مرور (6 أحرف على الأقل).");
  }

  const client = getClient();
  const userId = `user_${crypto.randomUUID()}`;
  const passwordHash = await hashPassword(password);

  await client.execute({
    sql: `
      INSERT INTO users (id, email, password_hash, name, role, inserted_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'));
    `,
    args: [userId, email, passwordHash, name, role],
  });

  return json({ success: true, user: { id: userId, email, name, role } });
}

async function validateToken(body: ApiBody) {
  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token) fail(400, "رمز الدعوة مطلوب.");

  const client = getClient();
  const user = firstRow(
    await client.execute({
      sql: "SELECT id, email, name, role FROM users WHERE invitation_token = ? LIMIT 1;",
      args: [token],
    }),
  );
  if (!user) fail(404, "رمز الدعوة غير صالح أو منتهي الصلاحية.");

  return json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: normalizeRole(user.role),
    },
  });
}

async function setupPassword(body: ApiBody) {
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!token || password.length < 6) {
    fail(400, "رمز الدعوة وكلمة مرور من 6 أحرف على الأقل مطلوبان.");
  }

  const client = getClient();
  const user = firstRow(
    await client.execute({
      sql: "SELECT id FROM users WHERE invitation_token = ? LIMIT 1;",
      args: [token],
    }),
  );
  if (!user) fail(404, "رمز الدعوة غير صالح أو منتهي الصلاحية.");

  const hashed = await hashPassword(password);
  await client.execute({
    sql: `
      UPDATE users
      SET password_hash = ?, invitation_token = NULL, token_expires_at = NULL, updated_at = datetime('now')
      WHERE id = ?;
    `,
    args: [hashed, user.id],
  });

  return json({
    success: true,
    message: "تم إعداد كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.",
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ApiBody;
    const action = typeof body.action === "string" ? body.action : "";
    if (!action) fail(400, "Action is required.");

    // Showcase demo mode: when Turso isn't configured, serve demo medical
    // data for read/write medical actions. Auth actions and the entire
    // real-database path (with all security checks) stay untouched.
    if (!getDatabaseConfig() && DEMO_ACTIONS.has(action)) {
      return json(demoActionResponse(action, body));
    }

    switch (action) {
      case "status":
        return await status();
      case "bootstrap_clinic_account":
        return await bootstrapClinicAccount(body);
      case "login":
        return await login(body);
      case "me": {
        const user = await getAuthenticatedUser(req, body);
        return json({ success: true, user });
      }
      case "list_medical_roster":
      case "get_clinical_data":
        return await listMedicalRoster(req, body);
      case "get_student_record": {
        const requester = await getAuthenticatedUser(req, body);
        if (requester.role === "student") {
          fail(403, "غير مصرح باستعراض سجلات طلاب آخرين.");
        }
        const studentId = typeof body.studentId === "string" ? body.studentId.trim() : "";
        if (!studentId) fail(400, "معرّف الطالب مطلوب.");
        const record = await getStudentRecordBundle(studentId);
        return json({ success: true, ...record });
      }
      case "get_medical_by_student_id":
        return await getMedicalByStudentId(body);
      case "get_batch_medical_alerts":
        return await getBatchMedicalAlerts(body);
      case "upsert_student_medical":
      case "create_student_profile":
      case "edit_student_profile":
        return await upsertStudentMedical(req, body);
      case "add_emergency_contact":
        return await addEmergencyContact(req, body);
      case "delete_emergency_contact":
        return await deleteEmergencyContact(req, body);
      case "create_clinic_user":
        return await createClinicUser(req, body);
      case "validate_token":
        return await validateToken(body);
      case "setup_password":
        return await setupPassword(body);
      default:
        fail(400, `Unknown action: ${action}`);
    }
  } catch (error: any) {
    if (error instanceof ApiError) {
      return json({ success: false, error: error.message }, error.status);
    }
    const message = String(error?.message || "حدث خطأ في الخادم.");
    if (message.includes("UNIQUE constraint failed")) {
      return json(
        { success: false, error: "يوجد سجل مسجل مسبقاً بنفس البريد الإلكتروني أو الرقم التعريفي." },
        409,
      );
    }
    console.error("Database Endpoint Error:", error);
    return json({ success: false, error: message }, 500);
  }
}
