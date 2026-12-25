import initSqlJs from 'sql.js';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export async function createStore(directory) {
  const SQL = await initSqlJs();
  mkdirSync(directory, { recursive: true });
  const file = join(resolve(directory), 'enquiries.db');
  const db = new SQL.Database(existsSync(file) ? readFileSync(file) : undefined);
  db.run('CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL)');
  return {
    add(enquiry) {
      db.run('INSERT INTO enquiries VALUES (?, ?, ?, ?, ?, ?)', [enquiry.id, enquiry.firstName, enquiry.lastName, enquiry.email, enquiry.message, enquiry.createdAt]);
      writeFileSync(file + '.tmp', Buffer.from(db.export()));
      renameSync(file + '.tmp', file);
    },
    close() { db.close(); },
  };
}
