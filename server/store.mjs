// Database for accounts, friends, messages, and groups.
// Two options, chosen automatically:
//   1. Turso (free cloud database, data is kept permanently). Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.
//   2. A JSON file on disk (DATA_FILE). Needs a persistent disk to survive restarts.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILE = process.env.DATA_FILE || path.resolve(process.cwd(), 'data', 'db.json');
const TURSO_URL = (process.env.TURSO_DATABASE_URL || '').trim();
const TURSO_TOKEN = (process.env.TURSO_AUTH_TOKEN || '').trim();
const REMOTE = Boolean(TURSO_URL && TURSO_TOKEN);
const PIPELINE = REMOTE
  ? `${TURSO_URL.replace(/^libsql:\/\//, 'https://').replace(/\/$/, '')}/v2/pipeline`
  : '';

const emptyState = () => ({ users: [], friendships: [], messages: [], sessions: {}, groups: [], stories: [], albums: [], photos: [], posts: [] });
const textArg = (value) => ({ type: 'text', value });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- Turso (cloud) ----------

async function turso(sql, args = []) {
  const res = await fetch(PIPELINE, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${TURSO_TOKEN}` },
    body: JSON.stringify({ requests: [{ type: 'execute', stmt: { sql, args } }, { type: 'close' }] }),
  });
  const data = await res.json().catch(() => ({}));
  const first = data.results?.[0];
  if (!res.ok || !first || first.type === 'error') {
    throw new Error(`Database error: ${JSON.stringify(first?.error ?? data).slice(0, 200)}`);
  }
  return first.response.result;
}

async function loadRemote() {
  await turso('CREATE TABLE IF NOT EXISTS app_state (id TEXT PRIMARY KEY, data TEXT NOT NULL)');
  await turso('CREATE TABLE IF NOT EXISTS blobs (id TEXT PRIMARY KEY, data TEXT NOT NULL)');
  const result = await turso("SELECT data FROM app_state WHERE id = 'main'");
  const row = result.rows[0];
  return row ? { ...emptyState(), ...JSON.parse(row[0].value) } : emptyState();
}

// ---------- JSON file (local or with a persistent disk) ----------

function loadLocal() {
  try {
    return { ...emptyState(), ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) };
  } catch (err) {
    if (err.code === 'ENOENT') return emptyState();
    // Stop instead of starting empty, so a damaged file is never overwritten by accident
    throw new Error(`Could not read ${DATA_FILE}: ${err.message}`);
  }
}

function writeLocal() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, DATA_FILE);
}

// ---------- shared API ----------

// Loaded once at startup. Top-level await keeps the other modules waiting until the data is ready.
const state = REMOTE ? await loadRemote() : loadLocal();

export const db = () => state;

export const newId = () => crypto.randomUUID();

export const DATA_PATH = REMOTE ? 'Turso cloud database' : DATA_FILE;

// Saves never block a request. With Turso, the latest state is sent in the background,
// and several quick changes are combined into one write.
let pending = false;
let writing = null;

async function flushRemote() {
  while (pending) {
    pending = false;
    await sleep(200);
    try {
      await turso(
        "INSERT INTO app_state (id, data) VALUES ('main', ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data",
        [textArg(JSON.stringify(state))]
      );
    } catch (err) {
      console.error('Could not save to database:', err.message);
    }
  }
  writing = null;
}

export function save() {
  if (!REMOTE) {
    writeLocal();
    return;
  }
  pending = true;
  if (!writing) writing = flushRemote();
}

// ---------- photo files (separate from the main state, so the state stays small) ----------

const BLOB_DIR = path.join(path.dirname(DATA_FILE), 'blobs');

export async function saveBlob(id, data) {
  if (REMOTE) {
    await turso('INSERT INTO blobs (id, data) VALUES (?, ?)', [textArg(id), textArg(data)]);
    return;
  }
  fs.mkdirSync(BLOB_DIR, { recursive: true });
  fs.writeFileSync(path.join(BLOB_DIR, id), data);
}

export async function loadBlob(id) {
  if (REMOTE) {
    const result = await turso('SELECT data FROM blobs WHERE id = ?', [textArg(id)]);
    return result.rows[0] ? result.rows[0][0].value : null;
  }
  try {
    return fs.readFileSync(path.join(BLOB_DIR, id), 'utf8');
  } catch {
    return null;
  }
}

export async function deleteBlob(id) {
  if (REMOTE) {
    await turso('DELETE FROM blobs WHERE id = ?', [textArg(id)]);
    return;
  }
  try {
    fs.unlinkSync(path.join(BLOB_DIR, id));
  } catch {
    // already gone
  }
}
