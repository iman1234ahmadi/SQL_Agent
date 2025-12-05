import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export type SqlRow = Record<string, unknown>;

export class SQLiteService {
  private db: Database.Database;

  constructor(private dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    this.db = new Database(dbPath);
  }

  migrate(schemaPath: string) {
    const sql = fs.readFileSync(schemaPath, 'utf8');
    this.db.exec(sql);
  }

  // seed(seedPath: string) {
  //   const sql = fs.readFileSync(seedPath, 'utf8');
  //   this.db.exec('BEGIN');
  //   try {
  //     this.db.exec(sql);
  //     this.db.exec('COMMIT');
  //   } catch (e) {
  //     this.db.exec('ROLLBACK');
  //     throw e;
  //   }
  // }

  query(sql: string, params: unknown[] = []): SqlRow[] {
    const stmt = this.db.prepare(sql);
    // Use all() for SELECT, run() for others; normalize to rows/summary
    if (/^\s*select/i.test(sql)) {
      return stmt.all(...params) as SqlRow[];
    }
    const info = stmt.run(...params);
    return [{ changes: info.changes, lastInsertRowid: info.lastInsertRowid }];
  }

  getSchema(): string {
    const rows = this.db.prepare("SELECT sql FROM sqlite_master WHERE type IN ('table','index') AND sql IS NOT NULL").all();
    return rows.map((r: any) => r.sql).join('\n');
  }
}

