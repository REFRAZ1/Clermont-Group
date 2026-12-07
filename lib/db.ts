import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
export const dataDir = path.resolve(process.env.KLERMON_DATA_DIR || "data");
let connection:DatabaseSync | undefined;
export function database(){
  if(connection) return connection;
  mkdirSync(dataDir,{recursive:true});
  const db = new DatabaseSync(path.join(dataDir,"klermon.sqlite"));
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS admin_owner(id INTEGER PRIMARY KEY CHECK(id=1),login TEXT NOT NULL,salt TEXT NOT NULL,password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS admin_sessions(digest TEXT PRIMARY KEY,created_at INTEGER NOT NULL,expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS admin_login_window(id INTEGER PRIMARY KEY CHECK(id=1),since INTEGER NOT NULL,attempts INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY,request_key TEXT UNIQUE NOT NULL,created TEXT NOT NULL,locale TEXT NOT NULL,phone TEXT NOT NULL,name TEXT NOT NULL,description TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new');
    CREATE TABLE IF NOT EXISTS content(id TEXT PRIMARY KEY,revision INTEGER NOT NULL,value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,mime TEXT NOT NULL,bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY,revision INTEGER NOT NULL,published INTEGER NOT NULL,texts TEXT NOT NULL,photos TEXT NOT NULL);`);
  connection=db;
  return db;
}
