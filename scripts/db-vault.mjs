#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import initSqlJs from 'sql.js';

const VAULT_MAGIC = Buffer.from('KTENC01\0', 'ascii');
const SALT_BYTES = 16;
const IV_BYTES = 12;
const DEFAULT_ITERATIONS = 150_000;
const HEADER_BYTES = VAULT_MAGIC.length + 4 + SALT_BYTES + IV_BYTES;

const ROOT_DIR = process.cwd();
const DEFAULT_SCHEMA_PATH = path.resolve(ROOT_DIR, 'database/schema.sql');
const DEFAULT_SEED_PATH = path.resolve(ROOT_DIR, 'src/data/karyatech-seed.json');
const DEFAULT_ENC_PATH = path.resolve(ROOT_DIR, 'database/karyatech.sqlite.enc');
const DEFAULT_SQLITE_PATH = path.resolve(ROOT_DIR, 'database/karyatech.sqlite');

function nowStamp() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function promptInput(question, masked = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: process.stdin.isTTY,
    });

    if (!masked || !process.stdin.isTTY) {
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
      return;
    }

    process.stdout.write(question);
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    let value = '';
    const onData = (ch) => {
      if (ch === '\n' || ch === '\r' || ch === '\u0004') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        process.stdout.write('\n');
        rl.close();
        resolve(value);
      } else if (ch === '\u0003') {
        process.stdout.write('\n');
        process.exit(1);
      } else if (ch === '\u007f' || ch === '\b') {
        if (value.length > 0) {
          value = value.slice(0, -1);
          process.stdout.write('\b \b');
        }
      } else {
        value += ch;
        process.stdout.write('*');
      }
    };
    stdin.on('data', onData);
  });
}

function deriveAesKey(passphrase, salt, iterations = DEFAULT_ITERATIONS) {
  return crypto.pbkdf2Sync(passphrase, salt, iterations, 32, 'sha256');
}

function encryptVaultBytes(sqliteBytes, passphrase, iterations = DEFAULT_ITERATIONS) {
  if (!passphrase || passphrase.length < 8) {
    throw new Error('Kunci enkripsi pangkalan data mestilah sekurang-kurangnya 8 aksara.');
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const iv = crypto.randomBytes(IV_BYTES);
  const header = Buffer.alloc(HEADER_BYTES);
  VAULT_MAGIC.copy(header, 0);
  header.writeUInt32BE(iterations, VAULT_MAGIC.length);
  salt.copy(header, VAULT_MAGIC.length + 4);
  iv.copy(header, VAULT_MAGIC.length + 4 + SALT_BYTES);

  const key = deriveAesKey(passphrase, salt, iterations);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(header);
  const ciphertext = Buffer.concat([cipher.update(sqliteBytes), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([header, ciphertext, tag]);
}

function decryptVaultBytes(vaultBuffer, passphrase) {
  if (vaultBuffer.length <= HEADER_BYTES + 16) {
    throw new Error('Fail vault terlalu kecil atau rosak.');
  }
  if (!vaultBuffer.subarray(0, VAULT_MAGIC.length).equals(VAULT_MAGIC)) {
    throw new Error('Header fail terenkripsi tidak sah (bukan KTENC01).');
  }
  const header = vaultBuffer.subarray(0, HEADER_BYTES);
  const iterations = header.readUInt32BE(VAULT_MAGIC.length);
  const salt = header.subarray(VAULT_MAGIC.length + 4, VAULT_MAGIC.length + 4 + SALT_BYTES);
  const iv = header.subarray(VAULT_MAGIC.length + 4 + SALT_BYTES, HEADER_BYTES);
  const tag = vaultBuffer.subarray(vaultBuffer.length - 16);
  const ciphertext = vaultBuffer.subarray(HEADER_BYTES, vaultBuffer.length - 16);

  const key = deriveAesKey(passphrase, salt, iterations);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(header);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

function hashAdminPassword(password, iterations = DEFAULT_ITERATIONS) {
  if (!password || password.length < 8) {
    throw new Error('Kata laluan admin mestilah sekurang-kurangnya 8 aksara.');
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const hash = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
  return {
    passwordHash: hash.toString('hex'),
    passwordSalt: salt.toString('hex'),
    kdfAlgorithm: 'PBKDF2-SHA256',
    kdfIterations: iterations,
  };
}

async function getKey(envName, promptLabel) {
  const fromEnv = process.env[envName]?.trim();
  if (fromEnv) return fromEnv;
  return promptInput(promptLabel, true);
}

async function cmdInit() {
  const encPath = process.argv[3] ? path.resolve(ROOT_DIR, process.argv[3]) : DEFAULT_ENC_PATH;
  const username =
    process.env.ADMIN_USERNAME?.trim() ||
    (await promptInput('Nama pengguna admin pertama (cth: admin): '));
  const displayName =
    process.env.ADMIN_DISPLAY_NAME?.trim() ||
    (await promptInput('Nama paparan admin (cth: Administrator): ')) ||
    username;
  const adminPassword = await getKey(
    'ADMIN_PASSWORD',
    'Kata laluan admin (min. 8 aksara): '
  );
  const dbPassphrase = await getKey(
    'SQLITE_ENCRYPTION_KEY',
    'Kunci enkripsi pangkalan data (min. 8 aksara): '
  );

  const SQL = await initSqlJs();
  const db = new SQL.Database();
  const schemaSql = fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8');
  db.run(schemaSql);

  const seed = JSON.parse(fs.readFileSync(DEFAULT_SEED_PATH, 'utf8'));
  const now = nowStamp();

  const siteStmt = db.prepare(
    'INSERT OR REPLACE INTO site_info (key, value, updated_at) VALUES (?, ?, ?)'
  );
  for (const [k, v] of Object.entries(seed.siteInfo ?? {})) {
    siteStmt.run([k, String(v), now]);
  }
  siteStmt.free();

  const guideStmt = db.prepare(
    'INSERT INTO guidelines (id, badge, title, summary, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const g of seed.guidelines ?? []) {
    guideStmt.run([g.id, g.badge, g.title, g.summary, g.sort_order, g.updated_at || now]);
  }
  guideStmt.free();

  const hashed = hashAdminPassword(adminPassword);
  const adminStmt = db.prepare(`
    INSERT INTO admins (
      username, display_name, password_hash, password_salt,
      kdf_algorithm, kdf_iterations, role, is_active,
      last_login_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'superadmin', 1, '', ?, ?)
  `);
  adminStmt.run([
    username,
    displayName,
    hashed.passwordHash,
    hashed.passwordSalt,
    hashed.kdfAlgorithm,
    hashed.kdfIterations,
    now,
    now,
  ]);
  adminStmt.free();

  const rawSqlite = Buffer.from(db.export());
  db.close();

  const encryptedVault = encryptVaultBytes(rawSqlite, dbPassphrase);
  fs.mkdirSync(path.dirname(encPath), { recursive: true });
  fs.writeFileSync(encPath, encryptedVault);
  console.log(`Vault terenkripsi berjaya dicipta di ${path.relative(ROOT_DIR, encPath)}`);
}

async function cmdEncrypt() {
  const inputPath = path.resolve(ROOT_DIR, process.argv[3] || DEFAULT_SQLITE_PATH);
  const outputPath = path.resolve(ROOT_DIR, process.argv[4] || DEFAULT_ENC_PATH);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Fail sumber tidak ditemui: ${inputPath}`);
  }
  const dbPassphrase = await getKey(
    'SQLITE_ENCRYPTION_KEY',
    'Kunci enkripsi pangkalan data (min. 8 aksara): '
  );
  const rawSqlite = fs.readFileSync(inputPath);
  const encryptedVault = encryptVaultBytes(rawSqlite, dbPassphrase);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, encryptedVault);
  console.log(`Berjaya dienkripsi: ${path.relative(ROOT_DIR, outputPath)}`);
}

async function cmdDecrypt() {
  const inputPath = path.resolve(ROOT_DIR, process.argv[3] || DEFAULT_ENC_PATH);
  const outputPath = path.resolve(ROOT_DIR, process.argv[4] || DEFAULT_SQLITE_PATH);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Fail vault tidak ditemui: ${inputPath}`);
  }
  const dbPassphrase = await getKey(
    'SQLITE_ENCRYPTION_KEY',
    'Kunci dekripsi pangkalan data: '
  );
  const vaultBytes = fs.readFileSync(inputPath);
  const sqliteBytes = decryptVaultBytes(vaultBytes, dbPassphrase);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, sqliteBytes);
  console.log(
    `Berjaya didekripsi sementara ke ${path.relative(ROOT_DIR, outputPath)} (pastikan TIDAK commit fail .sqlite ini ke git).`
  );
}

async function cmdAddAdmin() {
  const encPath = process.argv[3] ? path.resolve(ROOT_DIR, process.argv[3]) : DEFAULT_ENC_PATH;
  if (!fs.existsSync(encPath)) {
    throw new Error(`Fail vault tidak ditemui: ${encPath}`);
  }
  const dbPassphrase = await getKey(
    'SQLITE_ENCRYPTION_KEY',
    'Kunci dekripsi pangkalan data: '
  );
  const vaultBytes = fs.readFileSync(encPath);
  const sqliteBytes = decryptVaultBytes(vaultBytes, dbPassphrase);

  const username =
    process.env.ADMIN_USERNAME?.trim() ||
    (await promptInput('Nama pengguna admin: '));
  const displayName =
    process.env.ADMIN_DISPLAY_NAME?.trim() ||
    (await promptInput('Nama paparan: ')) ||
    username;
  const role = process.env.ADMIN_ROLE?.trim() === 'admin' ? 'admin' : 'superadmin';
  const adminPassword = await getKey(
    'ADMIN_PASSWORD',
    'Kata laluan admin (min. 8 aksara): '
  );

  const SQL = await initSqlJs();
  const db = new SQL.Database(sqliteBytes);
  const schemaSql = fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8');
  db.run(schemaSql);

  const hashed = hashAdminPassword(adminPassword);
  const now = nowStamp();
  const stmt = db.prepare(`
    INSERT INTO admins (
      username, display_name, password_hash, password_salt,
      kdf_algorithm, kdf_iterations, role, is_active,
      last_login_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, '', ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      display_name = excluded.display_name,
      password_hash = excluded.password_hash,
      password_salt = excluded.password_salt,
      kdf_algorithm = excluded.kdf_algorithm,
      kdf_iterations = excluded.kdf_iterations,
      role = excluded.role,
      is_active = 1,
      updated_at = excluded.updated_at
  `);
  stmt.run([
    username,
    displayName,
    hashed.passwordHash,
    hashed.passwordSalt,
    hashed.kdfAlgorithm,
    hashed.kdfIterations,
    role,
    now,
    now,
  ]);
  stmt.free();

  const updatedSqlite = Buffer.from(db.export());
  db.close();
  fs.writeFileSync(encPath, encryptVaultBytes(updatedSqlite, dbPassphrase));
  console.log(`Akaun admin "${username}" berjaya disimpan ke vault terenkripsi.`);
}

async function cmdVerify() {
  const encPath = process.argv[3] ? path.resolve(ROOT_DIR, process.argv[3]) : DEFAULT_ENC_PATH;
  if (!fs.existsSync(encPath)) {
    throw new Error(`Fail vault tidak ditemui: ${encPath}`);
  }
  const dbPassphrase = await getKey(
    'SQLITE_ENCRYPTION_KEY',
    'Kunci dekripsi pangkalan data: '
  );
  const vaultBytes = fs.readFileSync(encPath);
  const sqliteBytes = decryptVaultBytes(vaultBytes, dbPassphrase);
  const SQL = await initSqlJs();
  const db = new SQL.Database(sqliteBytes);
  const tables = ['admins', 'site_info', 'guidelines', 'participants', 'audience'];
  const summary = {};
  for (const tbl of tables) {
    const res = db.exec(`SELECT COUNT(*) FROM ${tbl}`);
    summary[tbl] = res[0]?.values[0]?.[0] ?? 0;
  }
  db.close();
  console.log('Pengesahan vault berjaya:', summary);
}

const command = process.argv[2];
try {
  switch (command) {
    case 'init':
      await cmdInit();
      break;
    case 'encrypt':
      await cmdEncrypt();
      break;
    case 'decrypt':
      await cmdDecrypt();
      break;
    case 'add-admin':
      await cmdAddAdmin();
      break;
    case 'verify':
      await cmdVerify();
      break;
    default:
      console.log('Penggunaan: node scripts/db-vault.mjs <init|encrypt|decrypt|add-admin|verify>');
      process.exit(1);
  }
} catch (err) {
  console.error('Ralat:', err instanceof Error ? err.message : err);
  process.exit(1);
}
