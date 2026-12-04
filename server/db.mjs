import mysql from 'mysql2/promise';
import { config } from './config.mjs';

export const pool = mysql.createPool({
  ...config.mysql,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  dateStrings: true,
  charset: 'utf8mb4',
  supportBigNumbers: false,
});

const TYPE_NAMES = {
  0: 'DECIMAL',
  1: 'TINY',
  2: 'SHORT',
  3: 'LONG',
  4: 'FLOAT',
  5: 'DOUBLE',
  6: 'NULL',
  7: 'TIMESTAMP',
  8: 'LONGLONG',
  9: 'INT24',
  10: 'DATE',
  11: 'TIME',
  12: 'DATETIME',
  13: 'YEAR',
  14: 'NEWDATE',
  15: 'VARCHAR',
  16: 'BIT',
  245: 'JSON',
  246: 'NEWDECIMAL',
  247: 'ENUM',
  248: 'SET',
  249: 'TINY_BLOB',
  250: 'MEDIUM_BLOB',
  251: 'LONG_BLOB',
  252: 'BLOB',
  253: 'VAR_STRING',
  254: 'STRING',
  255: 'GEOMETRY',
};

const NUMERIC_TYPES = new Set([0, 1, 2, 3, 4, 5, 8, 9, 13, 16, 246]);

function normalizeError(error) {
  return {
    code: error?.code || 'UNKNOWN',
    errno: error?.errno ?? 0,
    sqlState: error?.sqlState || '',
    message: error?.sqlMessage || error?.message || '未知错误',
  };
}

function toCell(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'bigint') return value.toString();
  if (Buffer.isBuffer(value)) return `0x${value.toString('hex')}`;
  if (value instanceof Date) return value.toISOString();
  return value;
}

function columnsFromFields(fields) {
  return fields.map((field) => ({
    name: field.name,
    type: TYPE_NAMES[field.type] || String(field.type),
    numeric: NUMERIC_TYPES.has(field.type) || String(field.type).includes('BLOB'),
  }));
}

/** 把库名、表名安全地包进反引号（只允许标识符字符）。 */
function quoteIdentifier(name) {
  if (!/^[\w$]+$/.test(name)) throw new Error(`非法的标识符: ${name}`);
  return `\`${name}\``;
}

const TX_CONTROL = /^(START\s+TRANSACTION|BEGIN|COMMIT)\s*$/i;

/** 按分号拆成单条语句，跳过引号与注释中的分号。 */
export function splitSqlStatements(text) {
  const statements = [];
  let current = '';
  let quote = null;
  let index = 0;

  while (index < text.length) {
    const char = text[index];

    if (quote) {
      current += char;
      if (char === '\\' && quote !== '`') {
        current += text[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (char === quote) quote = null;
      index += 1;
      continue;
    }

    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      current += char;
      index += 1;
      continue;
    }

    if (char === '-' && text[index + 1] === '-') {
      const lineEnd = text.indexOf('\n', index);
      const end = lineEnd === -1 ? text.length : lineEnd;
      current += text.slice(index, end);
      index = end;
      continue;
    }

    if (char === ';') {
      const statement = current.trim();
      if (statement) statements.push(statement);
      current = '';
      index += 1;
      continue;
    }

    current += char;
    index += 1;
  }

  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

export async function ensureDatabase() {
  const admin = await mysql.createConnection({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
  });
  try {
    await admin.query(
      `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(config.mysql.database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } finally {
    await admin.end();
  }
}

export async function getConnection() {
  return pool.getConnection();
}

export async function getServerInfo() {
  try {
    const [rows] = await pool.query('SELECT VERSION() AS version, DATABASE() AS db, NOW() AS now');
    const [counts] = await pool.query(
      "SELECT COUNT(*) AS count FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'",
      [config.mysql.database],
    );
    return {
      connected: true,
      version: rows[0].version,
      database: rows[0].db || config.mysql.database,
      serverTime: rows[0].now,
      tableCount: Number(counts[0].count),
      initialized: Number(counts[0].count) > 0,
      error: null,
    };
  } catch (error) {
    return {
      connected: false,
      version: null,
      database: config.mysql.database,
      serverTime: null,
      tableCount: 0,
      initialized: false,
      error: normalizeError(error),
    };
  }
}

export async function executeStatements(connection, statements, options = {}) {
  const { stripTransactionControl = false } = options;
  const sets = [];
  const queue = statements.flatMap((statement) => splitSqlStatements(String(statement)));

  for (const raw of queue) {
    const sql = raw.trim().replace(/;\s*$/, '');
    if (!sql) continue;

    if (stripTransactionControl && TX_CONTROL.test(sql)) {
      sets.push({
        kind: 'info',
        statement: sql,
        message: '快照捕获时跳过事务控制语句，结果与真实执行一致',
      });
      continue;
    }

    try {
      const [rows, fields] = await connection.query({ sql, rowsAsArray: true });
      if (Array.isArray(rows)) {
        sets.push({
          kind: 'rows',
          statement: sql,
          columns: columnsFromFields(fields || []),
          rowCount: rows.length,
          rows: rows.map((row) => row.map(toCell)),
        });
      } else {
        sets.push({
          kind: 'affected',
          statement: sql,
          affectedRows: Number(rows.affectedRows ?? 0),
          changedRows: Number(rows.changedRows ?? 0),
          insertId: Number(rows.insertId ?? 0),
          info: rows.info || '',
        });
      }
    } catch (error) {
      return { ok: false, error: normalizeError(error), sets };
    }
  }

  return { ok: true, sets };
}

/** 锁示例可能中途报错，释放遗留的全局/表锁与未结束的事务，避免污染连接池。 */
async function resetSession(connection) {
  try {
    await connection.query('UNLOCK TABLES');
  } catch {
    /* ignore */
  }
  try {
    await connection.query('SELECT RELEASE_ALL_LOCKS()');
  } catch {
    /* ignore */
  }
  try {
    await connection.query('ROLLBACK');
  } catch {
    /* ignore */
  }
}

export async function runDemo(demo) {
  const started = Date.now();
  const connection = await pool.getConnection();
  try {
    const result = await executeStatements(connection, demo.statements);
    return { ...result, demoId: demo.id, durationMs: Date.now() - started, executedAt: new Date().toISOString() };
  } finally {
    await resetSession(connection);
    connection.release();
  }
}

export async function captureDemo(demo) {
  const started = Date.now();
  const connection = await pool.getConnection();
  try {
    if (demo.capture === 'rollback') {
      await connection.query('START TRANSACTION');
      const result = await executeStatements(connection, demo.statements, { stripTransactionControl: true });
      try {
        await connection.query('ROLLBACK');
      } catch {
        /* 语句可能已隐式提交，回滚失败不影响快照 */
      }
      return {
        ...result,
        demoId: demo.id,
        durationMs: Date.now() - started,
        executedAt: new Date().toISOString(),
        capture: 'rollback',
      };
    }

    const result = await executeStatements(connection, demo.statements);
    return {
      ...result,
      demoId: demo.id,
      durationMs: Date.now() - started,
      executedAt: new Date().toISOString(),
      capture: 'direct',
    };
  } catch (error) {
    try {
      await connection.query('ROLLBACK');
    } catch {
      /* ignore */
    }
    return {
      ok: false,
      demoId: demo.id,
      error: normalizeError(error),
      sets: [],
      durationMs: Date.now() - started,
      executedAt: new Date().toISOString(),
    };
  } finally {
    await resetSession(connection);
    connection.release();
  }
}

export async function dumpSnapshot() {
  const started = Date.now();
  const [infoRows] = await pool.query('SELECT VERSION() AS version');
  const serverVersion = infoRows[0].version;

  const [tableRows] = await pool.query(
    `SELECT TABLE_NAME AS name, TABLE_COMMENT AS comment
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME`,
    [config.mysql.database],
  );

  const [columnRows] = await pool.query(
    `SELECT TABLE_NAME AS tableName, COLUMN_NAME AS name, COLUMN_TYPE AS type,
            IS_NULLABLE AS nullable, COLUMN_KEY AS columnKey, COLUMN_DEFAULT AS defaultValue,
            EXTRA AS extra, COLUMN_COMMENT AS comment
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_NAME, ORDINAL_POSITION`,
    [config.mysql.database],
  );

  const [relationRows] = await pool.query(
    `SELECT TABLE_NAME AS tableName, COLUMN_NAME AS columnName,
            REFERENCED_TABLE_NAME AS refTable, REFERENCED_COLUMN_NAME AS refColumn,
            CONSTRAINT_NAME AS constraintName
       FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY TABLE_NAME, COLUMN_NAME`,
    [config.mysql.database],
  );

  const [viewRows] = await pool.query(
    `SELECT TABLE_NAME AS name, VIEW_DEFINITION AS definition
       FROM information_schema.VIEWS
      WHERE TABLE_SCHEMA = ?
      ORDER BY TABLE_NAME`,
    [config.mysql.database],
  );

  const columnsByTable = new Map();
  for (const column of columnRows) {
    if (!columnsByTable.has(column.tableName)) columnsByTable.set(column.tableName, []);
    columnsByTable.get(column.tableName).push({
      name: column.name,
      type: column.type,
      nullable: column.nullable === 'YES',
      key: column.columnKey,
      default: column.defaultValue,
      extra: column.extra,
      comment: column.comment,
    });
  }

  const tables = [];
  for (const table of tableRows) {
    const [counts] = await pool.query(`SELECT COUNT(*) AS count FROM ${quoteIdentifier(table.name)}`);
    const [rows] = await pool.query({
      sql: `SELECT * FROM ${quoteIdentifier(table.name)}`,
      rowsAsArray: true,
    });
    tables.push({
      name: table.name,
      comment: table.comment,
      rowCount: Number(counts[0].count),
      columns: columnsByTable.get(table.name) || [],
      rows: rows.map((row) => row.map(toCell)),
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    serverVersion,
    database: config.mysql.database,
    durationMs: Date.now() - started,
    tables,
    views: viewRows.map((view) => ({ name: view.name, definition: view.definition })),
    relations: relationRows.map((relation) => ({
      table: relation.tableName,
      column: relation.columnName,
      refTable: relation.refTable,
      refColumn: relation.refColumn,
      constraint: relation.constraintName,
    })),
  };
}

export function compareVersion(currentVersion, requiredVersion) {
  if (!currentVersion || !requiredVersion) return true;
  const parse = (value) => {
    const match = String(value).match(/^(\d+)\.(\d+)\.(\d+)/);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [0, 0, 0];
  };
  const current = parse(currentVersion);
  const required = parse(requiredVersion);
  for (let index = 0; index < 3; index += 1) {
    if (current[index] > required[index]) return true;
    if (current[index] < required[index]) return false;
  }
  return true;
}

export { normalizeError };
