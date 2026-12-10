#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import initSqlJs from 'sql.js';

const VAULT_V1_MAGIC = Buffer.from('KTENC01\0', 'ascii');
const VAULT_V2_MAGIC = Buffer.from('KTENC02\0', 'ascii');
const SALT_BYTES = 16;
const IV_BYTES = 12;
const DEK_BYTES = 32;
const DEFAULT_ITERATIONS = 150_000;
const V1_HEADER_BYTES = VAULT_V1_MAGIC.length + 4 + SALT_BYTES + IV_BYTES;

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

function computeUsernameHash(username, saltHex) {
  return crypto
    .createHash('sha256')
    .update(`${saltHex}:${username.trim().toLowerCase()}`, 'utf8')
    .digest('hex');
}

function createKeySlotForAdmin(username, password, dek, iterations = DEFAULT_ITERATIONS) {
  const wrapSaltBytes = crypto.randomBytes(SALT_BYTES);
  const wrapIvBytes = crypto.randomBytes(IV_BYTES);
  const wrapSalt = wrapSaltBytes.toString('hex');
  const wrapIv = wrapIvBytes.toString('hex');
  const usernameHash = computeUsernameHash(username, wrapSalt);

  const kek = deriveAesKey(password, wrapSaltBytes, iterations);
  const cipher = crypto.createCipheriv('aes-256-gcm', kek, wrapIvBytes);
  const wrapped = Buffer.concat([cipher.update(dek), cipher.final(), cipher.getAuthTag()]);

  return {
    usernameHash,
    wrapSalt,
    iterations,
    wrapIv,
    wrappedDek: wrapped.toString('base64'),
  };
}

function encryptV2KeyringVault(sqliteBytes, dek, slots) {
  if (!slots || slots.length === 0) {
    throw new Error('Sekurang-kurangnya satu akaun admin aktif diperlukan untuk KTENC02.');
  }
  const dataIv = crypto.randomBytes(IV_BYTES);
  const headerObj = {
    v: 2,
    iv: dataIv.toString('base64'),
    slots,
  };
  const headerJsonBytes = Buffer.from(JSON.stringify(headerObj), 'utf8');
  const prefix = Buffer.alloc(VAULT_V2_MAGIC.length + 4 + headerJsonBytes.length);
  VAULT_V2_MAGIC.copy(prefix, 0);
  prefix.writeUInt32BE(headerJsonBytes.length, VAULT_V2_MAGIC.length);
  headerJsonBytes.copy(prefix, VAULT_V2_MAGIC.length + 4);

  const cipher = crypto.createCipheriv('aes-256-gcm', dek, dataIv);
  cipher.setAAD(prefix);
  const ciphertext = Buffer.concat([cipher.update(sqliteBytes), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([prefix, ciphertext, tag]);
}

function decryptV2VaultWithCredentials(vaultBuffer, username, password) {
  const headerLen = vaultBuffer.readUInt32BE(VAULT_V2_MAGIC.length);
  const prefixLen = VAULT_V2_MAGIC.length + 4 + headerLen;
  const prefix = vaultBuffer.subarray(0, prefixLen);
  const headerObj = JSON.parse(
    vaultBuffer.subarray(VAULT_V2_MAGIC.length + 4, prefixLen).toString('utf8')
  );

  for (const slot of headerObj.slots ?? []) {
    if (computeUsernameHash(username, slot.wrapSalt) !== slot.usernameHash) {
      continue;
    }
    try {
      const wrapSalt = Buffer.from(slot.wrapSalt, 'hex');
      const wrapIv = Buffer.from(slot.wrapIv, 'hex');
      const wrappedAll = Buffer.from(slot.wrappedDek, 'base64');
      const wrappedCt = wrappedAll.subarray(0, wrappedAll.length - 16);
      const wrappedTag = wrappedAll.subarray(wrappedAll.length - 16);

      const kek = deriveAesKey(password, wrapSalt, slot.iterations || DEFAULT_ITERATIONS);
      const unwrapDecipher = crypto.createDecipheriv('aes-256-gcm', kek, wrapIv);
      unwrapDecipher.setAuthTag(wrappedTag);
      const dek = Buffer.concat([unwrapDecipher.update(wrappedCt), unwrapDecipher.final()]);

      const dataIv = Buffer.from(headerObj.iv, 'base64');
      const ctAll = vaultBuffer.subarray(prefixLen);
      const ct = ctAll.subarray(0, ctAll.length - 16);
      const tag = ctAll.subarray(ctAll.length - 16);

      const decipher = crypto.createDecipheriv('aes-256-gcm', dek, dataIv);
      decipher.setAAD(prefix);
      decipher.setAuthTag(tag);
      const sqliteBytes = Buffer.concat([decipher.update(ct), decipher.final()]);
      return { sqliteBytes, dek };
    } catch {
      // Try next slot
    }
  }

  throw new Error('Nama pengguna atau kata laluan admin tidak sah.');
}

function encryptV1VaultBytes(sqliteBytes, passphrase, iterations = DEFAULT_ITERATIONS) {
  if (!passphrase || passphrase.length < 8) {
    throw new Error('Kunci enkripsi mestilah sekurang-kurangnya 8 aksara.');
  }
  const salt = crypto.randomBytes(SALT_BYTES);
  const iv = crypto.randomBytes(IV_BYTES);
  const header = Buffer.alloc(V1_HEADER_BYTES);
  VAULT_V1_MAGIC.copy(header, 0);
  header.writeUInt32BE(iterations, VAULT_V1_MAGIC.length);
  salt.copy(header, VAULT_V1_MAGIC.length + 4);
  iv.copy(header, VAULT_V1_MAGIC.length + 4 + SALT_BYTES);

  const key = deriveAesKey(passphrase, salt, iterations);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(header);
  const ciphertext = Buffer.concat([cipher.update(sqliteBytes), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([header, ciphertext, tag]);
}

function decryptV1VaultBytes(vaultBuffer, passphrase) {
  if (vaultBuffer.length <= V1_HEADER_BYTES + 16) {
    throw new Error('Fail vault terlalu kecil atau rosak.');
  }
  const header = vaultBuffer.subarray(0, V1_HEADER_BYTES);
  const iterations = header.readUInt32BE(VAULT_V1_MAGIC.length);
  const salt = header.subarray(VAULT_V1_MAGIC.length + 4, VAULT_V1_MAGIC.length + 4 + SALT_BYTES);
  const iv = header.subarray(VAULT_V1_MAGIC.length + 4 + SALT_BYTES, V1_HEADER_BYTES);
  const tag = vaultBuffer.subarray(vaultBuffer.length - 16);
  const ciphertext = vaultBuffer.subarray(V1_HEADER_BYTES, vaultBuffer.length - 16);

  const key = deriveAesKey(passphrase, salt, iterations);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(header);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

function readActiveSlotsFromDb(db) {
  const slots = [];
  const stmt = db.prepare(
    `SELECT username, kdf_iterations, wrapped_dek, wrap_iv, wrap_salt
     FROM admins WHERE is_active = 1 AND wrapped_dek != '' AND wrap_iv != '' AND wrap_salt != ''`
  );
  while (stmt.step()) {
    const row = stmt.getAsObject();
    const username = String(row.username ?? '');
    const wrapSalt = String(row.wrap_salt ?? '');
    const wrapIv = String(row.wrap_iv ?? '');
    const wrappedDek = String(row.wrapped_dek ?? '');
    const iterations = Number(row.kdf_iterations ?? DEFAULT_ITERATIONS);
    if (username && wrapSalt && wrapIv && wrappedDek) {
      slots.push({
        usernameHash: computeUsernameHash(username, wrapSalt),
        wrapSalt,
        iterations,
        wrapIv,
        wrappedDek,
      });
    }
  }
  stmt.free();
  return slots;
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

async function openExistingVault(vaultBuffer) {
  if (vaultBuffer.subarray(0, VAULT_V2_MAGIC.length).equals(VAULT_V2_MAGIC)) {
    const username =
      process.env.ADMIN_USERNAME?.trim() ||
      (await promptInput('Nama pengguna admin: '));
    const password = await getKey('ADMIN_PASSWORD', 'Kata laluan admin: ');
    return decryptV2VaultWithCredentials(vaultBuffer, username, password);
  }
  if (vaultBuffer.subarray(0, VAULT_V1_MAGIC.length).equals(VAULT_V1_MAGIC)) {
    const key = await getKey('SQLITE_ENCRYPTION_KEY', 'Kunci dekripsi vault (KTENC01): ');
    return { sqliteBytes: decryptV1VaultBytes(vaultBuffer, key), dek: null };
  }
  throw new Error('Format fail terenkripsi tidak dikenali.');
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

  const dek = crypto.randomBytes(DEK_BYTES);
  const hashed = hashAdminPassword(adminPassword);
  const slot = createKeySlotForAdmin(username, adminPassword, dek, hashed.kdfIterations);

  const adminStmt = db.prepare(`
    INSERT INTO admins (
      username, display_name, password_hash, password_salt,
      kdf_algorithm, kdf_iterations, role, is_active,
      wrapped_dek, wrap_iv, wrap_salt,
      last_login_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'superadmin', 1, ?, ?, ?, '', ?, ?)
  `);
  adminStmt.run([
    username,
    displayName,
    hashed.passwordHash,
    hashed.passwordSalt,
    hashed.kdfAlgorithm,
    hashed.kdfIterations,
    slot.wrappedDek,
    slot.wrapIv,
    slot.wrapSalt,
    now,
    now,
  ]);
  adminStmt.free();

  const rawSqlite = Buffer.from(db.export());
  db.close();

  const encryptedVault = encryptV2KeyringVault(rawSqlite, dek, [slot]);
  fs.mkdirSync(path.dirname(encPath), { recursive: true });
  fs.writeFileSync(encPath, encryptedVault);
  console.log(`Vault terenkripsi KTENC02 berjaya dicipta di ${path.relative(ROOT_DIR, encPath)}`);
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
  const encryptedVault = encryptV1VaultBytes(rawSqlite, dbPassphrase);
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
  const vaultBytes = fs.readFileSync(inputPath);
  const { sqliteBytes } = await openExistingVault(vaultBytes);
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
  const vaultBytes = fs.readFileSync(encPath);
  const { sqliteBytes, dek: existingDek } = await openExistingVault(vaultBytes);
  const dek = existingDek || crypto.randomBytes(DEK_BYTES);

  const newUsername =
    process.env.NEW_ADMIN_USERNAME?.trim() ||
    (await promptInput('Nama pengguna admin baharu: '));
  const displayName =
    process.env.NEW_ADMIN_DISPLAY_NAME?.trim() ||
    (await promptInput('Nama paparan: ')) ||
    newUsername;
  const role = process.env.NEW_ADMIN_ROLE?.trim() === 'admin' ? 'admin' : 'superadmin';
  const newPassword = await getKey(
    'NEW_ADMIN_PASSWORD',
    'Kata laluan admin baharu (min. 8 aksara): '
  );

  const SQL = await initSqlJs();
  const db = new SQL.Database(sqliteBytes);
  const schemaSql = fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8');
  db.run(schemaSql);

  const hashed = hashAdminPassword(newPassword);
  const slot = createKeySlotForAdmin(newUsername, newPassword, dek, hashed.kdfIterations);
  const now = nowStamp();
  const stmt = db.prepare(`
    INSERT INTO admins (
      username, display_name, password_hash, password_salt,
      kdf_algorithm, kdf_iterations, role, is_active,
      wrapped_dek, wrap_iv, wrap_salt,
      last_login_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, '', ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      display_name = excluded.display_name,
      password_hash = excluded.password_hash,
      password_salt = excluded.password_salt,
      kdf_algorithm = excluded.kdf_algorithm,
      kdf_iterations = excluded.kdf_iterations,
      role = excluded.role,
      is_active = 1,
      wrapped_dek = excluded.wrapped_dek,
      wrap_iv = excluded.wrap_iv,
      wrap_salt = excluded.wrap_salt,
      updated_at = excluded.updated_at
  `);
  stmt.run([
    newUsername,
    displayName,
    hashed.passwordHash,
    hashed.passwordSalt,
    hashed.kdfAlgorithm,
    hashed.kdfIterations,
    role,
    slot.wrappedDek,
    slot.wrapIv,
    slot.wrapSalt,
    now,
    now,
  ]);
  stmt.free();

  const slots = readActiveSlotsFromDb(db);
  const updatedSqlite = Buffer.from(db.export());
  db.close();
  fs.writeFileSync(encPath, encryptV2KeyringVault(updatedSqlite, dek, slots));
  console.log(`Akaun admin "${newUsername}" berjaya disimpan ke vault terenkripsi.`);
}

async function cmdVerify() {
  const encPath = process.argv[3] ? path.resolve(ROOT_DIR, process.argv[3]) : DEFAULT_ENC_PATH;
  if (!fs.existsSync(encPath)) {
    throw new Error(`Fail vault tidak ditemui: ${encPath}`);
  }
  const vaultBytes = fs.readFileSync(encPath);
  const { sqliteBytes } = await openExistingVault(vaultBytes);
  const SQL = await initSqlJs();
  const db = new SQL.Database(sqliteBytes);
  const tables = [
    'admins',
    'site_info',
    'guidelines',
    'participants',
    'audience',
    'integrations',
  ];
  const summary = {};
  for (const tbl of tables) {
    try {
      const res = db.exec(`SELECT COUNT(*) FROM ${tbl}`);
      summary[tbl] = res[0]?.values[0]?.[0] ?? 0;
    } catch {
      summary[tbl] = 0;
    }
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
