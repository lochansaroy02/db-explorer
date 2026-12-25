import "server-only";
import pg from "pg";

export const PAGE_SIZE = 50;

const pools = new Map();
const textTypes = { getTypeParser: () => (value) => value };

export function getConnections() {
  return Object.entries(process.env)
    .filter(([key, value]) => !key.startsWith("NEXT_PUBLIC_") && /^postgres(?:ql)?:\/\//i.test(value ?? ""))
    .map(([id, uri]) => {
      const label = id === "DATABASE_URL"
        ? "Default database"
        : id.replace(/_(?:(?:DATABASE|POSTGRES)_)?(?:URL|URI)$/i, "")
            .toLowerCase().split("_").filter(Boolean)
            .map((word) => word[0].toUpperCase() + word.slice(1)).join(" ") || id;

      let database;
      try {
        database = decodeURIComponent(new URL(uri).pathname.slice(1)) || undefined;
      } catch {
        // Keep malformed connections visible so users can locate the setting to fix.
      }
      return { id, label, database };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

function getPool(id) {
  if (!pools.has(id)) {
    const pool = new pg.Pool({
      connectionString: process.env[id],
      enableChannelBinding: true,
      max: 3,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 10_000,
    });

    // Idle connections can be closed by the database or by the network.
    pool.on("error", () => {});
    pools.set(id, pool);
  }
  return pools.get(id);
}

async function read(connection, query) {
  const client = await getPool(connection.id).connect();
  try {
    await client.query("BEGIN READ ONLY");
    await client.query("SET LOCAL statement_timeout = '10s'");
    return await query(client);
  } finally {
    try {
      await client.query("ROLLBACK");
      client.release();
    } catch {
      client.release(true);
    }
  }
}

export function listTables(connection) {
  return read(connection, async (client) => {
    const { rows } = await client.query(`
      SELECT n.nspname AS schema, c.relname AS name, c.relkind AS kind,
             has_table_privilege(c.oid, 'SELECT') AS readable
      FROM pg_catalog.pg_class AS c
      JOIN pg_catalog.pg_namespace AS n ON n.oid = c.relnamespace
      WHERE c.relkind IN ('r', 'p', 'f')
        AND n.nspname <> 'information_schema'
        AND left(n.nspname, 3) <> 'pg_'
        AND has_schema_privilege(n.oid, 'USAGE')
        AND (has_table_privilege(c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
             OR has_any_column_privilege(c.oid, 'SELECT, INSERT, UPDATE, REFERENCES'))
      ORDER BY (n.nspname = 'public') DESC, n.nspname, c.relname
    `);
    return rows;
  });
}

export function readTable(connection, table, page) {
  return read(connection, async (client) => {
    const { rows: columns } = await client.query(`
      SELECT a.attname AS name, pg_catalog.format_type(a.atttypid, a.atttypmod) AS type,
             pk.position AS "keyPosition",
             has_column_privilege(c.oid, a.attnum, 'SELECT') AS readable
      FROM pg_catalog.pg_attribute AS a
      JOIN pg_catalog.pg_class AS c ON c.oid = a.attrelid
      JOIN pg_catalog.pg_namespace AS n ON n.oid = c.relnamespace
      LEFT JOIN pg_catalog.pg_index AS i ON i.indrelid = c.oid AND i.indisprimary
      LEFT JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS pk(attnum, position)
        ON pk.attnum = a.attnum AND pk.position <= i.indnkeyatts
      WHERE n.nspname = $1 AND c.relname = $2 AND a.attnum > 0 AND NOT a.attisdropped
      ORDER BY a.attnum
    `, [table.schema, table.name]);

    const visibleColumns = columns.filter((column) => column.readable);
    if (!visibleColumns.length && (columns.length || !table.readable)) {
      return { columns: [], rows: [], hasMore: false, restricted: true };
    }

    const relation = [table.schema, table.name].map(pg.escapeIdentifier).join(".");
    const projection = visibleColumns.map((column) => pg.escapeIdentifier(column.name)).join(", ");
    const primaryKey = columns.filter((column) => column.keyPosition !== null);
    const keyOrder = primaryKey.every((column) => column.readable)
      ? primaryKey.sort((a, b) => Number(a.keyPosition) - Number(b.keyPosition))
          .map((column) => pg.escapeIdentifier(column.name)).join(", ")
      : "";
    const order = keyOrder || (table.kind !== "f" && table.readable ? "tableoid, ctid" : "");
    const { rows } = await client.query({
      text: `SELECT ${projection} FROM ${relation}${order ? ` ORDER BY ${order}` : ""} LIMIT $1 OFFSET $2`,
      values: [PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
      rowMode: "array",
      types: textTypes,
    });

    return { columns: visibleColumns, rows: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
  });
}
