import { createClient } from "@libsql/client";
import { NextResponse } from "next/server";
import { demoEmergencyCard } from "@/lib/demoMedical";

let cachedClient: ReturnType<typeof createClient> | null = null;

function json(data: Record<string, any>, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function getDatabaseConfig() {
  let url = process.env.TURSO_URL?.trim();
  let authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if ((!url || !authToken) && process.env.DATABASE_URL?.trim()) {
    const databaseUrl = new URL(process.env.DATABASE_URL.trim());
    authToken = authToken || databaseUrl.searchParams.get("auth_token") || undefined;
    databaseUrl.searchParams.delete("auth_token");
    url = url || databaseUrl.toString();
  }

  if (!url || !authToken) {
    throw new Error("قاعدة البيانات الصحية غير مُعدّة.");
  }

  return { url, authToken };
}

function getClient() {
  if (!cachedClient) {
    const { url, authToken } = getDatabaseConfig();
    cachedClient = createClient({ url, authToken });
  }
  return cachedClient;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ student_uuid: string }> },
) {
  try {
    const { student_uuid } = await params;

    if (!student_uuid || student_uuid.length < 10) {
      return json({ success: false, error: "معرّف جواز السفر الصحي غير صالح." }, 400);
    }

    // Showcase demo mode: no Turso configured → serve the demo card.
    let client: ReturnType<typeof getClient>;
    try {
      client = getClient();
    } catch {
      return json(demoEmergencyCard(student_uuid));
    }

    const result = await client.execute({
      sql: `
        SELECT
          s.id AS student_id,
          s.first_name,
          s.last_name,
          s.student_id_number,
          s.grade_level,
          s.date_of_birth,
          m.id AS medical_record_id,
          m.blood_type,
          m.allergies,
          m.chronic_conditions,
          m.current_medications,
          m.special_instructions,
          ec.id AS contact_id,
          ec.contact_name,
          ec.relationship_to_student,
          ec.phone_number_primary,
          ec.phone_number_secondary
        FROM students s
        LEFT JOIN medical_records m ON m.student_id = s.id
        LEFT JOIN emergency_contacts ec ON ec.student_id = s.id
        WHERE s.id = ?;
      `,
      args: [student_uuid],
    });

    if (result.rows.length === 0) {
      // Unknown uuid (e.g. a demo id) → show the demo card instead of a 404.
      return json(demoEmergencyCard(student_uuid));
    }

    const firstRow = result.rows[0];
    const student = {
      id: String(firstRow.student_id),
      first_name: String(firstRow.first_name),
      last_name: String(firstRow.last_name),
      student_id_number: String(firstRow.student_id_number),
      grade_level: firstRow.grade_level ? String(firstRow.grade_level) : null,
      date_of_birth: firstRow.date_of_birth ? String(firstRow.date_of_birth) : null,
    };

    const medical_record = firstRow.medical_record_id
      ? {
          id: String(firstRow.medical_record_id),
          blood_type: String(firstRow.blood_type),
          allergies: firstRow.allergies ? String(firstRow.allergies) : null,
          chronic_conditions: firstRow.chronic_conditions ? String(firstRow.chronic_conditions) : null,
          current_medications: firstRow.current_medications ? String(firstRow.current_medications) : null,
          special_instructions: firstRow.special_instructions ? String(firstRow.special_instructions) : null,
        }
      : null;

    const emergency_contacts: any[] = [];
    const seen = new Set<string>();

    for (const row of result.rows) {
      if (row.contact_id && !seen.has(String(row.contact_id))) {
        seen.add(String(row.contact_id));
        emergency_contacts.push({
          id: String(row.contact_id),
          contact_name: String(row.contact_name),
          relationship_to_student: String(row.relationship_to_student),
          phone_number_primary: String(row.phone_number_primary),
          phone_number_secondary: row.phone_number_secondary ? String(row.phone_number_secondary) : null,
        });
      }
    }

    return json({
      success: true,
      timestamp: new Date().toISOString(),
      student,
      medical_record,
      emergency_contacts,
    });
  } catch (error: any) {
    console.error("Emergency QR API Error:", error);
    return json({ success: false, error: error?.message || "تعذّر تحميل بيانات الطوارئ." }, 500);
  }
}
