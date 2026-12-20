const { createClient } = require("@libsql/client");

const TABLES = ["users", "students", "medical_records", "emergency_contacts", "schema_migrations"];

function getDatabaseConfig() {
  let url = process.env.TURSO_URL;
  let authToken = process.env.TURSO_AUTH_TOKEN;

  if ((!url || !authToken) && process.env.DATABASE_URL) {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    authToken = authToken || databaseUrl.searchParams.get("auth_token") || undefined;
    databaseUrl.searchParams.delete("auth_token");
    url = url || databaseUrl.toString();
  }

  if (!url || !authToken) {
    throw new Error("Set TURSO_URL and TURSO_AUTH_TOKEN, or DATABASE_URL with auth_token.");
  }

  return { url, authToken };
}

function rowObjects(result) {
  return result.rows.map((row) => {
    const object = {};
    result.columns.forEach((column, index) => {
      object[column] = Array.isArray(row)
        ? row[index]
        : Object.prototype.hasOwnProperty.call(row, column)
          ? row[column]
          : row[index];
    });
    return object;
  });
}

async function inspectDatabase() {
  const { url, authToken } = getDatabaseConfig();
  const client = createClient({ url, authToken });
  await client.execute("SELECT 1 AS ok;");

  const schema = {};

  for (const table of TABLES) {
    const existsResult = await client.execute({
      sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1;",
      args: [table],
    });

    if (existsResult.rows.length === 0) {
      schema[table] = { exists: false, rowCount: null, columns: [] };
      continue;
    }

    const [columnsResult, countResult] = await Promise.all([
      client.execute(`PRAGMA table_info(${table});`),
      client.execute(`SELECT COUNT(*) AS row_count FROM ${table};`),
    ]);

    schema[table] = {
      exists: true,
      rowCount: rowObjects(countResult)[0].row_count,
      columns: rowObjects(columnsResult).map((column) => ({
        name: column.name,
        type: column.type,
        notNull: Boolean(column.notnull),
        primaryKey: Boolean(column.pk),
      })),
    };
  }

  console.log(JSON.stringify({ connected: true, writesPerformed: false, schema }, null, 2));
}

inspectDatabase().catch((error) => {
  console.error(JSON.stringify({ connected: false, writesPerformed: false, error: error.message }, null, 2));
  process.exit(1);
});
