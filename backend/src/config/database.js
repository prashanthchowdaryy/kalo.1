const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite");

// Uses Node's built-in SQLite module (stable from Node 22.5+, marked
// experimental by Node itself) instead of a native addon like
// better-sqlite3 — this avoids any node-gyp/prebuilt-binary requirements
// entirely, which keeps the project easy to install anywhere.
const DB_PATH = process.env.DB_PATH || "./data/kalo.db";
const resolvedPath = path.isAbsolute(DB_PATH) ? DB_PATH : path.join(process.cwd(), DB_PATH);

// Make sure the containing folder exists (e.g. ./data)
fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

const db = new DatabaseSync(resolvedPath);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

module.exports = db;
