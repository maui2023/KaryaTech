import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { EncryptionService } from '../core/EncryptionService';
import publicSeedData from '../data/karyatech-seed.json';
import {
  type AdminUser,
  type AppMetadata,
  type AudienceSubmission,
  type DataMode,
  type GuidelineItem,
  type KaryaTechDatabaseState,
  type MobileNavMode,
  type ParticipantSubmission,
  type PublicContentSeed,
  type RecordItem,
  type SiteInfo,
  isValidRecord,
} from '../models/RecordModel';

const ENCRYPTED_VAULT_STORAGE_KEY = 'karyatech-encrypted-vault-v1';
const PENDING_SUBMISSIONS_KEY = 'karyatech-pending-submissions-v1';
const PUBLIC_CACHE_STORAGE_KEY = 'karyatech-public-cache-v1';
const LEGACY_PLAINTEXT_DB_KEY = 'karyatech-sqlite-state-v1';
const SERVER_VAULT_URL = './database/karyatech.sqlite.enc';

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT 'Administrator',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  kdf_algorithm TEXT NOT NULL DEFAULT 'PBKDF2-SHA256',
  kdf_iterations INTEGER NOT NULL DEFAULT 150000,
  role TEXT NOT NULL DEFAULT 'superadmin',
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_info (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS guidelines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  state TEXT NOT NULL,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  demo_url TEXT DEFAULT '',
  summary TEXT NOT NULL,
  makakami TEXT NOT NULL,
  mosc TEXT NOT NULL,
  investor TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  background TEXT NOT NULL,
  purpose TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

interface PendingSubmissionsQueue {
  participants: Array<Omit<ParticipantSubmission, 'id'>>;
  audience: Array<Omit<AudienceSubmission, 'id'>>;
}

export type VaultSourcePreference = 'auto' | 'local' | 'server' | 'upload';

export interface VaultAvailability {
  hasLocalVault: boolean;
  hasServerVault: boolean;
}

export interface AdminUnlockResult {
  ok: boolean;
  error?: string;
  admin?: AdminUser;
}

const SAMPLE_RECORDS: readonly RecordItem[] = [
  {
    id: 1,
    slug: 'makakami-invois-kilat',
    title: 'InvoisKilat MY',
    category: 'Software',
    summary:
      'Sistem invois & resit LHDN e-Invoice ringkas untuk peniaga mikro dan freelancer Malaysia. Dibina dalam 48 jam menggunakan AI coding.',
    status: 'active',
    version: 'MVP',
    encryptedAtRest: true,
    updatedAt: '2026-12-01',
    tags: ['makakami', 'saas', 'fintech'],
  },
  {
    id: 2,
    slug: 'smarttani-iot-sensor',
    title: 'SmartTani IoT Node',
    category: 'IoT',
    summary:
      'Peranti pemantauan kelembapan tanah dan kawalan pam fertigasi automatik berasaskan ESP32 dengan papan pemuka web masa nyata.',
    status: 'active',
    version: 'v1.2',
    encryptedAtRest: true,
    updatedAt: '2026-12-03',
    tags: ['iot', 'hardware', 'agritech'],
  },
  {
    id: 3,
    slug: 'mosc-lesen-checker',
    title: 'LesenOSS Checker',
    category: 'Open Source',
    summary:
      'Alat CLI & web untuk mengimbas repositori GitHub dan mencadangkan lesen sumber terbuka (MIT, Apache 2.0, GPLv3) bersama komuniti MOSC.',
    status: 'active',
    version: 'OSS',
    encryptedAtRest: true,
    updatedAt: '2026-12-05',
    tags: ['mosc', 'open-source', 'mit'],
  },
  {
    id: 4,
    slug: 'kedai-ai-chatbot',
    title: 'KedaiBot WhatsApp AI',
    category: 'AI & Automasi',
    summary:
      'Pembantu jualan automatik berbahasa Melayu & Manglish untuk kedai atas talian, menyokong semakan stok dan pengesahan pesanan.',
    status: 'active',
    version: 'Beta',
    encryptedAtRest: true,
    updatedAt: '2026-12-07',
    tags: ['ai', 'automasi', 'jerung-ready'],
  },
  {
    id: 5,
    slug: 'medik-q-queue',
    title: 'MedikQ Klinik',
    category: 'Software',
    summary:
      'Sistem giliran klinik komuniti tanpa aplikasi muat turun — pesakit hanya imbas QR untuk melihat nombor giliran secara langsung.',
    status: 'active',
    version: 'v1.0',
    encryptedAtRest: true,
    updatedAt: '2026-12-08',
    tags: ['healthtech', 'makakami', 'web'],
  },
  {
    id: 6,
    slug: 'banjir-alert-mesh',
    title: 'BanjirAlert LoRa',
    category: 'Hardware',
    summary:
      'Rangkaian sensor paras air LoRa berkuasa solar untuk kawasan luar bandar yang menghantar amaran awal walaupun tanpa liputan selular.',
    status: 'active',
    version: 'Prototaip',
    encryptedAtRest: true,
    updatedAt: '2026-12-09',
    tags: ['hardware', 'iot', 'komuniti'],
  },
];

/**
 * Encrypted SQLite3 (sql.js + AES-256-GCM) data service.
 * Sensitive tables (admins, participants, audience) are NEVER stored in plaintext
 * in static assets or localStorage.
 */
export class SqliteService {
  private readonly encryptionService: EncryptionService;
  private readonly appName: string;
  private readonly version: string;
  private readonly dataMode: DataMode;
  private readonly mobileNavMode: MobileNavMode;
  private readonly tagline: string;

  private sqlStaticPromise: Promise<SqlJsStatic> | null = null;
  private db: Database | null = null;
  private activePassphrase: string | null = null;
  private currentAdmin: AdminUser | null = null;

  constructor(encryptionService: EncryptionService = new EncryptionService()) {
    this.encryptionService = encryptionService;
    this.appName = import.meta.env.VITE_APP_NAME?.trim() || 'KaryaTech';
    this.version = import.meta.env.VITE_APP_VERSION?.trim() || '2026';
    this.dataMode = this.resolveDataMode(import.meta.env.VITE_DATA_MODE);
    this.mobileNavMode = this.resolveMobileNavMode(
      import.meta.env.VITE_MOBILE_NAV_MODE
    );
    this.tagline =
      import.meta.env.VITE_APP_TAGLINE?.trim() ||
      'Pentas Vibe Coder Malaysia — Software, Hardware, IoT & IT';

    // Scrub any legacy plaintext DB cache from earlier versions
    try {
      localStorage.removeItem(LEGACY_PLAINTEXT_DB_KEY);
    } catch {
      // Ignore storage access failures
    }
  }

  public isAdminUnlocked(): boolean {
    return this.db !== null && this.currentAdmin !== null && this.activePassphrase !== null;
  }

  public getCurrentAdmin(): AdminUser | null {
    return this.currentAdmin ? { ...this.currentAdmin } : null;
  }

  public lockVault(): void {
    if (this.db) {
      try {
        this.db.close();
      } catch {
        // Ignore close errors
      }
      this.db = null;
    }
    this.activePassphrase = null;
    this.currentAdmin = null;
  }

  public async checkVaultAvailability(): Promise<VaultAvailability> {
    let hasLocalVault = false;
    try {
      hasLocalVault = Boolean(localStorage.getItem(ENCRYPTED_VAULT_STORAGE_KEY));
    } catch {
      hasLocalVault = false;
    }

    let hasServerVault = false;
    try {
      const response = await fetch(SERVER_VAULT_URL, {
        method: 'GET',
        cache: 'no-store',
      });
      hasServerVault = response.ok;
    } catch {
      hasServerVault = false;
    }

    return { hasLocalVault, hasServerVault };
  }

  /**
   * Initialize a brand-new encrypted SQLite3 database with the first superadmin account.
   */
  public async initializeNewEncryptedVault(params: {
    username: string;
    displayName: string;
    password: string;
    dbPassphrase: string;
  }): Promise<AdminUnlockResult> {
    const cleanUsername = params.username.trim();
    const cleanDisplayName = params.displayName.trim() || cleanUsername;
    if (!cleanUsername || !params.password || !params.dbPassphrase) {
      return {
        ok: false,
        error: 'Nama pengguna, kata laluan admin, dan kunci enkripsi pangkalan data wajib diisi.',
      };
    }

    if (params.password.length < 8 || params.dbPassphrase.length < 8) {
      return {
        ok: false,
        error: 'Kata laluan admin dan kunci enkripsi mestilah sekurang-kurangnya 8 aksara.',
      };
    }

    try {
      const SQL = await this.getSqlJs();
      const db = new SQL.Database();
      db.run(SCHEMA_SQL);

      const seed = this.getPublicSeed();
      const now = this.nowStamp();

      const siteStmt = db.prepare(
        'INSERT OR REPLACE INTO site_info (key, value, updated_at) VALUES (?, ?, ?)'
      );
      for (const [key, value] of Object.entries(seed.siteInfo)) {
        siteStmt.run([key, String(value), now]);
      }
      siteStmt.free();

      const guideStmt = db.prepare(
        'INSERT INTO guidelines (id, badge, title, summary, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      );
      for (const g of seed.guidelines) {
        guideStmt.run([g.id, g.badge, g.title, g.summary, g.sort_order, g.updated_at || now]);
      }
      guideStmt.free();

      const hashed = await this.encryptionService.hashPassword(params.password);
      const adminStmt = db.prepare(`
        INSERT INTO admins (
          username, display_name, password_hash, password_salt,
          kdf_algorithm, kdf_iterations, role, is_active,
          last_login_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'superadmin', 1, ?, ?, ?)
      `);
      adminStmt.run([
        cleanUsername,
        cleanDisplayName,
        hashed.passwordHash,
        hashed.passwordSalt,
        hashed.kdfAlgorithm,
        hashed.kdfIterations,
        now,
        now,
        now,
      ]);
      adminStmt.free();

      this.lockVault();
      this.db = db;
      this.activePassphrase = params.dbPassphrase;
      this.syncPendingSubmissionsIntoOpenDb();
      await this.persistEncryptedVault();

      const admin = this.findAdminByUsernameFromDb(db, cleanUsername);
      this.currentAdmin = admin;
      this.savePublicCacheFromDb(db);

      return { ok: true, admin: admin ?? undefined };
    } catch (err) {
      this.lockVault();
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mencipta pangkalan data terenkripsi.',
      };
    }
  }

  /**
   * Decrypt the encrypted SQLite3 vault and authenticate admin credentials against the `admins` table.
   */
  public async unlockAndAuthenticate(params: {
    username: string;
    password: string;
    dbPassphrase: string;
    source?: VaultSourcePreference;
    uploadedVaultBytes?: Uint8Array | null;
  }): Promise<AdminUnlockResult> {
    const cleanUsername = params.username.trim();
    if (!cleanUsername || !params.password || !params.dbPassphrase) {
      return {
        ok: false,
        error: 'Sila lengkapkan nama pengguna, kata laluan admin, dan kunci dekripsi database.',
      };
    }

    let encryptedBytes: Uint8Array | null = null;
    try {
      encryptedBytes = await this.loadEncryptedVaultBytes(
        params.source ?? 'auto',
        params.uploadedVaultBytes ?? null
      );
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal memuat turun fail vault terenkripsi.',
      };
    }

    if (!encryptedBytes) {
      return {
        ok: false,
        error: 'Tiada fail pangkalan data terenkripsi (.sqlite.enc) ditemui.',
      };
    }

    let sqliteBytes: Uint8Array;
    try {
      sqliteBytes = await this.encryptionService.decryptBinaryVault(
        encryptedBytes,
        params.dbPassphrase
      );
    } catch {
      return {
        ok: false,
        error: 'Kunci dekripsi pangkalan data salah atau fail terenkripsi telah rosak.',
      };
    }

    let candidateDb: Database | null = null;
    try {
      const SQL = await this.getSqlJs();
      candidateDb = new SQL.Database(sqliteBytes);
      candidateDb.run(SCHEMA_SQL);

      const authRow = this.queryAdminAuthRow(candidateDb, cleanUsername);
      if (!authRow || authRow.is_active !== 1) {
        candidateDb.close();
        return {
          ok: false,
          error: 'Akaun admin tidak ditemui dalam pangkalan data atau telah dinyahaktifkan.',
        };
      }

      const validPassword = await this.encryptionService.verifyPassword(
        params.password,
        authRow.password_hash,
        authRow.password_salt,
        authRow.kdf_iterations
      );
      if (!validPassword) {
        candidateDb.close();
        return {
          ok: false,
          error: 'Kata laluan admin tidak sah.',
        };
      }

      const now = this.nowStamp();
      const updStmt = candidateDb.prepare(
        'UPDATE admins SET last_login_at = ?, updated_at = ? WHERE id = ?'
      );
      updStmt.run([now, now, authRow.id]);
      updStmt.free();

      this.lockVault();
      this.db = candidateDb;
      this.activePassphrase = params.dbPassphrase;
      this.syncPendingSubmissionsIntoOpenDb();
      await this.persistEncryptedVault();

      const admin = this.findAdminByUsernameFromDb(candidateDb, cleanUsername);
      this.currentAdmin = admin;
      this.savePublicCacheFromDb(candidateDb);

      return { ok: true, admin: admin ?? undefined };
    } catch (err) {
      if (candidateDb) {
        try {
          candidateDb.close();
        } catch {
          // Ignore close error
        }
      }
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal membuka pangkalan data SQLite3.',
      };
    }
  }

  public async exportEncryptedVaultBytes(passphrase?: string): Promise<Uint8Array> {
    const db = this.requireUnlockedDb();
    const targetKey = passphrase?.trim() || this.activePassphrase;
    if (!targetKey) {
      throw new Error('Kunci enkripsi diperlukan.');
    }
    const rawSqlite = db.export();
    return this.encryptionService.encryptBinaryVault(rawSqlite, targetKey);
  }

  public async changeDatabasePassphrase(
    currentPassphrase: string,
    newPassphrase: string
  ): Promise<void> {
    this.requireUnlockedDb();
    if (!currentPassphrase || currentPassphrase !== this.activePassphrase) {
      throw new Error('Kunci enkripsi semasa tidak sepadan.');
    }
    if (!newPassphrase || newPassphrase.length < 8) {
      throw new Error('Kunci enkripsi baharu mestilah sekurang-kurangnya 8 aksara.');
    }
    this.activePassphrase = newPassphrase;
    await this.persistEncryptedVault();
  }

  public async importEncryptedVaultBytes(
    vaultBytes: Uint8Array,
    passphrase: string
  ): Promise<void> {
    this.requireUnlockedDb();
    const decryptedSqlite = await this.encryptionService.decryptBinaryVault(
      vaultBytes,
      passphrase
    );
    const SQL = await this.getSqlJs();
    const nextDb = new SQL.Database(decryptedSqlite);
    nextDb.run(SCHEMA_SQL);

    const activeUsername = this.currentAdmin?.username;
    const stillExists = activeUsername
      ? this.findAdminByUsernameFromDb(nextDb, activeUsername)
      : null;

    this.db?.close();
    this.db = nextDb;
    this.activePassphrase = passphrase;
    if (stillExists) {
      this.currentAdmin = stillExists;
    } else {
      const admins = this.readAdminsFromDb(nextDb);
      this.currentAdmin = admins[0] ?? this.currentAdmin;
    }
    await this.persistEncryptedVault();
    this.savePublicCacheFromDb(nextDb);
  }

  /**
   * Return validated sample or configured records asynchronously.
   */
  public async getAllRecords(): Promise<RecordItem[]> {
    return SAMPLE_RECORDS.filter(isValidRecord).map((record) => ({
      ...record,
      tags: [...record.tags],
    }));
  }

  /**
   * Find a single record by its numeric ID.
   */
  public async getRecordById(id: number): Promise<RecordItem | null> {
    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }
    const records = await this.getAllRecords();
    return records.find((record) => record.id === id) ?? null;
  }

  /**
   * Filter records by title, category, summary, or tag.
   */
  public async searchRecords(query: string): Promise<RecordItem[]> {
    const normalized = query.trim().toLowerCase();
    const records = await this.getAllRecords();
    if (!normalized) {
      return records;
    }

    return records.filter(
      (record) =>
        record.title.toLowerCase().includes(normalized) ||
        record.category.toLowerCase().includes(normalized) ||
        record.summary.toLowerCase().includes(normalized) ||
        record.tags.some((tag) => tag.toLowerCase().includes(normalized))
    );
  }

  /**
   * Return application metadata for the current environment.
   */
  public async getMetadata(): Promise<AppMetadata> {
    const records = await this.getAllRecords();
    const encryptedRecords = records.filter((r) => r.encryptedAtRest).length;

    return {
      appName: this.appName,
      version: this.version,
      dataMode: this.dataMode,
      mobileNavMode: this.mobileNavMode,
      tagline: this.tagline,
      totalRecords: records.length,
      encryptedRecords,
    };
  }

  public async getDatabaseState(): Promise<KaryaTechDatabaseState> {
    const db = this.requireUnlockedDb();
    return {
      siteInfo: this.readSiteInfoFromDb(db),
      guidelines: this.readGuidelinesFromDb(db),
      participants: this.readParticipantsFromDb(db),
      audience: this.readAudienceFromDb(db),
      admins: this.readAdminsFromDb(db),
    };
  }

  public async getSiteInfo(): Promise<SiteInfo> {
    if (this.db) {
      return this.readSiteInfoFromDb(this.db);
    }
    return this.getPublicContent().siteInfo;
  }

  public async updateSiteInfo(nextInfo: SiteInfo): Promise<SiteInfo> {
    const db = this.requireUnlockedDb();
    const now = this.nowStamp();
    const stmt = db.prepare(
      'INSERT OR REPLACE INTO site_info (key, value, updated_at) VALUES (?, ?, ?)'
    );
    for (const [key, value] of Object.entries(nextInfo)) {
      stmt.run([key, String(value), now]);
    }
    stmt.free();
    await this.persistEncryptedVault();
    this.savePublicCacheFromDb(db);
    return this.readSiteInfoFromDb(db);
  }

  public async getGuidelines(): Promise<GuidelineItem[]> {
    if (this.db) {
      return this.readGuidelinesFromDb(this.db);
    }
    return [...this.getPublicContent().guidelines].sort(
      (a, b) => a.sort_order - b.sort_order || a.id - b.id
    );
  }

  public async saveGuideline(
    item: Omit<GuidelineItem, 'id' | 'updated_at'> & { id?: number }
  ): Promise<GuidelineItem[]> {
    const db = this.requireUnlockedDb();
    const now = this.nowStamp();
    if (item.id && item.id > 0) {
      const stmt = db.prepare(
        'UPDATE guidelines SET badge = ?, title = ?, summary = ?, sort_order = ?, updated_at = ? WHERE id = ?'
      );
      stmt.run([item.badge, item.title, item.summary, item.sort_order, now, item.id]);
      stmt.free();
    } else {
      const stmt = db.prepare(
        'INSERT INTO guidelines (badge, title, summary, sort_order, updated_at) VALUES (?, ?, ?, ?, ?)'
      );
      stmt.run([item.badge, item.title, item.summary, item.sort_order, now]);
      stmt.free();
    }
    await this.persistEncryptedVault();
    this.savePublicCacheFromDb(db);
    return this.readGuidelinesFromDb(db);
  }

  public async deleteGuideline(id: number): Promise<GuidelineItem[]> {
    const db = this.requireUnlockedDb();
    const stmt = db.prepare('DELETE FROM guidelines WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    await this.persistEncryptedVault();
    this.savePublicCacheFromDb(db);
    return this.readGuidelinesFromDb(db);
  }

  public async getParticipants(): Promise<ParticipantSubmission[]> {
    const db = this.requireUnlockedDb();
    return this.readParticipantsFromDb(db);
  }

  public async addParticipant(
    input: Omit<ParticipantSubmission, 'id' | 'created_at'>
  ): Promise<ParticipantSubmission> {
    const createdAt = this.nowStamp();
    if (this.db) {
      const id = this.insertParticipantIntoDb(this.db, { ...input, created_at: createdAt });
      await this.persistEncryptedVault();
      return { ...input, id, created_at: createdAt };
    }

    const queue = this.readPendingSubmissions();
    const nextTempId = queue.participants.length + 1;
    queue.participants.unshift({ ...input, created_at: createdAt });
    this.writePendingSubmissions(queue);
    return { ...input, id: nextTempId, created_at: createdAt };
  }

  public async deleteParticipant(id: number): Promise<ParticipantSubmission[]> {
    const db = this.requireUnlockedDb();
    const stmt = db.prepare('DELETE FROM participants WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    await this.persistEncryptedVault();
    return this.readParticipantsFromDb(db);
  }

  public async getAudience(): Promise<AudienceSubmission[]> {
    const db = this.requireUnlockedDb();
    return this.readAudienceFromDb(db);
  }

  public async addAudience(
    input: Omit<AudienceSubmission, 'id' | 'created_at'>
  ): Promise<AudienceSubmission> {
    const createdAt = this.nowStamp();
    if (this.db) {
      const id = this.insertAudienceIntoDb(this.db, { ...input, created_at: createdAt });
      await this.persistEncryptedVault();
      return { ...input, id, created_at: createdAt };
    }

    const queue = this.readPendingSubmissions();
    const nextTempId = queue.audience.length + 1;
    queue.audience.unshift({ ...input, created_at: createdAt });
    this.writePendingSubmissions(queue);
    return { ...input, id: nextTempId, created_at: createdAt };
  }

  public async deleteAudience(id: number): Promise<AudienceSubmission[]> {
    const db = this.requireUnlockedDb();
    const stmt = db.prepare('DELETE FROM audience WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    await this.persistEncryptedVault();
    return this.readAudienceFromDb(db);
  }

  public async getAdmins(): Promise<AdminUser[]> {
    const db = this.requireUnlockedDb();
    return this.readAdminsFromDb(db);
  }

  public async createAdminUser(input: {
    username: string;
    display_name: string;
    password: string;
    role: 'superadmin' | 'admin';
  }): Promise<AdminUser[]> {
    const db = this.requireUnlockedDb();
    const username = input.username.trim();
    if (!username || !input.password) {
      throw new Error('Nama pengguna dan kata laluan wajib diisi.');
    }
    if (input.password.length < 8) {
      throw new Error('Kata laluan admin mestilah sekurang-kurangnya 8 aksara.');
    }
    const existing = this.findAdminByUsernameFromDb(db, username);
    if (existing) {
      throw new Error(`Nama pengguna "${username}" sudah wujud dalam pangkalan data.`);
    }

    const hashed = await this.encryptionService.hashPassword(input.password);
    const now = this.nowStamp();
    const stmt = db.prepare(`
      INSERT INTO admins (
        username, display_name, password_hash, password_salt,
        kdf_algorithm, kdf_iterations, role, is_active,
        last_login_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, '', ?, ?)
    `);
    stmt.run([
      username,
      input.display_name.trim() || username,
      hashed.passwordHash,
      hashed.passwordSalt,
      hashed.kdfAlgorithm,
      hashed.kdfIterations,
      input.role,
      now,
      now,
    ]);
    stmt.free();
    await this.persistEncryptedVault();
    return this.readAdminsFromDb(db);
  }

  public async updateAdminPassword(id: number, newPassword: string): Promise<void> {
    const db = this.requireUnlockedDb();
    if (!newPassword || newPassword.length < 8) {
      throw new Error('Kata laluan baharu mestilah sekurang-kurangnya 8 aksara.');
    }
    const hashed = await this.encryptionService.hashPassword(newPassword);
    const now = this.nowStamp();
    const stmt = db.prepare(`
      UPDATE admins
      SET password_hash = ?, password_salt = ?, kdf_algorithm = ?, kdf_iterations = ?, updated_at = ?
      WHERE id = ?
    `);
    stmt.run([
      hashed.passwordHash,
      hashed.passwordSalt,
      hashed.kdfAlgorithm,
      hashed.kdfIterations,
      now,
      id,
    ]);
    stmt.free();
    await this.persistEncryptedVault();
  }

  public async toggleAdminActive(id: number): Promise<AdminUser[]> {
    const db = this.requireUnlockedDb();
    const admins = this.readAdminsFromDb(db);
    const target = admins.find((a) => a.id === id);
    if (!target) {
      throw new Error('Akaun admin tidak ditemui.');
    }
    if (this.currentAdmin?.id === id && target.is_active) {
      throw new Error('Anda tidak boleh menyahaktifkan akaun anda sendiri semasa log masuk.');
    }
    const activeCount = admins.filter((a) => a.is_active).length;
    if (target.is_active && activeCount <= 1) {
      throw new Error('Sekurang-kurangnya satu akaun admin aktif mesti dikekalkan.');
    }

    const stmt = db.prepare('UPDATE admins SET is_active = ?, updated_at = ? WHERE id = ?');
    stmt.run([target.is_active ? 0 : 1, this.nowStamp(), id]);
    stmt.free();
    await this.persistEncryptedVault();
    return this.readAdminsFromDb(db);
  }

  public async deleteAdminUser(id: number): Promise<AdminUser[]> {
    const db = this.requireUnlockedDb();
    const admins = this.readAdminsFromDb(db);
    const target = admins.find((a) => a.id === id);
    if (!target) {
      return admins;
    }
    if (this.currentAdmin?.id === id) {
      throw new Error('Anda tidak boleh memadam akaun anda sendiri semasa sedang log masuk.');
    }
    const activeCount = admins.filter((a) => a.is_active).length;
    if (target.is_active && activeCount <= 1) {
      throw new Error('Sekurang-kurangnya satu akaun admin aktif mesti dikekalkan.');
    }
    const stmt = db.prepare('DELETE FROM admins WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    await this.persistEncryptedVault();
    return this.readAdminsFromDb(db);
  }

  public async clearLocalEncryptedVault(): Promise<void> {
    try {
      localStorage.removeItem(ENCRYPTED_VAULT_STORAGE_KEY);
      localStorage.removeItem(PUBLIC_CACHE_STORAGE_KEY);
      localStorage.removeItem(PENDING_SUBMISSIONS_KEY);
    } catch {
      // Ignore storage access errors
    }
    this.lockVault();
  }

  public async restoreDatabaseState(
    nextState: KaryaTechDatabaseState
  ): Promise<void> {
    const db = this.requireUnlockedDb();
    const now = this.nowStamp();

    db.run('BEGIN TRANSACTION;');
    try {
      db.run('DELETE FROM site_info;');
      const siteStmt = db.prepare(
        'INSERT INTO site_info (key, value, updated_at) VALUES (?, ?, ?)'
      );
      for (const [key, value] of Object.entries(nextState.siteInfo)) {
        siteStmt.run([key, String(value), now]);
      }
      siteStmt.free();

      db.run('DELETE FROM guidelines;');
      const guideStmt = db.prepare(
        'INSERT INTO guidelines (id, badge, title, summary, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
      );
      for (const g of nextState.guidelines) {
        guideStmt.run([g.id, g.badge, g.title, g.summary, g.sort_order, g.updated_at || now]);
      }
      guideStmt.free();

      db.run('DELETE FROM participants;');
      for (const p of nextState.participants) {
        this.insertParticipantIntoDb(db, p, p.id);
      }

      db.run('DELETE FROM audience;');
      for (const a of nextState.audience) {
        this.insertAudienceIntoDb(db, a, a.id);
      }

      db.run('COMMIT;');
    } catch (err) {
      db.run('ROLLBACK;');
      throw err;
    }

    await this.persistEncryptedVault();
    this.savePublicCacheFromDb(db);
  }

  private async getSqlJs(): Promise<SqlJsStatic> {
    if (!this.sqlStaticPromise) {
      this.sqlStaticPromise = initSqlJs({
        locateFile: () => sqlWasmUrl,
      });
    }
    return this.sqlStaticPromise;
  }

  private requireUnlockedDb(): Database {
    if (!this.db || !this.currentAdmin) {
      throw new Error('Pangkalan data masih terkunci. Sila log masuk sebagai Admin dahulu.');
    }
    return this.db;
  }

  private async loadEncryptedVaultBytes(
    source: VaultSourcePreference,
    uploadedBytes: Uint8Array | null
  ): Promise<Uint8Array | null> {
    if (uploadedBytes && uploadedBytes.length > 0) {
      return uploadedBytes;
    }
    if (source === 'upload') {
      throw new Error('Sila pilih fail .sqlite.enc daripada peranti anda.');
    }

    if (source === 'local' || source === 'auto') {
      const localBase64 = localStorage.getItem(ENCRYPTED_VAULT_STORAGE_KEY);
      if (localBase64) {
        return this.base64ToBytes(localBase64);
      }
      if (source === 'local') {
        throw new Error('Tiada vault terenkripsi tempatan disimpan dalam pelayar ini.');
      }
    }

    const response = await fetch(SERVER_VAULT_URL, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }
    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  }

  private async persistEncryptedVault(): Promise<void> {
    if (!this.db || !this.activePassphrase) {
      return;
    }
    const rawSqlite = this.db.export();
    const base64Vault = await this.encryptionService.encryptBytesToBase64(
      rawSqlite,
      this.activePassphrase
    );
    localStorage.setItem(ENCRYPTED_VAULT_STORAGE_KEY, base64Vault);
  }

  private syncPendingSubmissionsIntoOpenDb(): void {
    if (!this.db) {
      return;
    }
    const queue = this.readPendingSubmissions();
    if (queue.participants.length === 0 && queue.audience.length === 0) {
      return;
    }

    for (const p of [...queue.participants].reverse()) {
      this.insertParticipantIntoDb(this.db, p);
    }
    for (const a of [...queue.audience].reverse()) {
      this.insertAudienceIntoDb(this.db, a);
    }

    try {
      localStorage.removeItem(PENDING_SUBMISSIONS_KEY);
    } catch {
      // Ignore
    }
  }

  private insertParticipantIntoDb(
    db: Database,
    p: Omit<ParticipantSubmission, 'id'>,
    explicitId?: number
  ): number {
    if (explicitId && explicitId > 0) {
      const stmt = db.prepare(`
        INSERT INTO participants (
          id, full_name, email, phone, state, product_name,
          category, status, demo_url, summary, makakami, mosc, investor, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run([
        explicitId,
        p.full_name,
        p.email,
        p.phone,
        p.state,
        p.product_name,
        p.category,
        p.status,
        p.demo_url,
        p.summary,
        p.makakami,
        p.mosc,
        p.investor,
        p.created_at,
      ]);
      stmt.free();
      return explicitId;
    }

    const stmt = db.prepare(`
      INSERT INTO participants (
        full_name, email, phone, state, product_name,
        category, status, demo_url, summary, makakami, mosc, investor, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      p.full_name,
      p.email,
      p.phone,
      p.state,
      p.product_name,
      p.category,
      p.status,
      p.demo_url,
      p.summary,
      p.makakami,
      p.mosc,
      p.investor,
      p.created_at,
    ]);
    stmt.free();
    return this.getLastInsertId(db);
  }

  private insertAudienceIntoDb(
    db: Database,
    a: Omit<AudienceSubmission, 'id'>,
    explicitId?: number
  ): number {
    if (explicitId && explicitId > 0) {
      const stmt = db.prepare(`
        INSERT INTO audience (
          id, full_name, email, phone, background, purpose, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run([
        explicitId,
        a.full_name,
        a.email,
        a.phone,
        a.background,
        a.purpose,
        a.created_at,
      ]);
      stmt.free();
      return explicitId;
    }

    const stmt = db.prepare(`
      INSERT INTO audience (
        full_name, email, phone, background, purpose, created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      a.full_name,
      a.email,
      a.phone,
      a.background,
      a.purpose,
      a.created_at,
    ]);
    stmt.free();
    return this.getLastInsertId(db);
  }

  private getLastInsertId(db: Database): number {
    const res = db.exec('SELECT last_insert_rowid()');
    const val = res[0]?.values[0]?.[0];
    return typeof val === 'number' ? val : 1;
  }

  private readSiteInfoFromDb(db: Database): SiteInfo {
    const defaults = this.getPublicSeed().siteInfo;
    const map: Record<string, string> = {};
    const stmt = db.prepare('SELECT key, value FROM site_info');
    while (stmt.step()) {
      const row = stmt.getAsObject();
      const k = String(row.key ?? '');
      const v = String(row.value ?? '');
      if (k) map[k] = v;
    }
    stmt.free();

    return {
      hero_kicker: map.hero_kicker ?? defaults.hero_kicker,
      hero_title: map.hero_title ?? defaults.hero_title,
      hero_lead: map.hero_lead ?? defaults.hero_lead,
      event_date: map.event_date ?? defaults.event_date,
      event_venue: map.event_venue ?? defaults.event_venue,
      makakami_desc: map.makakami_desc ?? defaults.makakami_desc,
      mosc_desc: map.mosc_desc ?? defaults.mosc_desc,
      jerung_desc: map.jerung_desc ?? defaults.jerung_desc,
    };
  }

  private readGuidelinesFromDb(db: Database): GuidelineItem[] {
    const items: GuidelineItem[] = [];
    const stmt = db.prepare(
      'SELECT id, badge, title, summary, sort_order, updated_at FROM guidelines ORDER BY sort_order ASC, id ASC'
    );
    while (stmt.step()) {
      const row = stmt.getAsObject();
      items.push({
        id: Number(row.id ?? 0),
        badge: String(row.badge ?? ''),
        title: String(row.title ?? ''),
        summary: String(row.summary ?? ''),
        sort_order: Number(row.sort_order ?? 0),
        updated_at: String(row.updated_at ?? ''),
      });
    }
    stmt.free();
    return items;
  }

  private readParticipantsFromDb(db: Database): ParticipantSubmission[] {
    const items: ParticipantSubmission[] = [];
    const stmt = db.prepare(
      `SELECT id, full_name, email, phone, state, product_name, category, status,
              demo_url, summary, makakami, mosc, investor, created_at
       FROM participants ORDER BY id DESC`
    );
    while (stmt.step()) {
      const row = stmt.getAsObject();
      items.push({
        id: Number(row.id ?? 0),
        full_name: String(row.full_name ?? ''),
        email: String(row.email ?? ''),
        phone: String(row.phone ?? ''),
        state: String(row.state ?? ''),
        product_name: String(row.product_name ?? ''),
        category: String(row.category ?? ''),
        status: String(row.status ?? ''),
        demo_url: String(row.demo_url ?? ''),
        summary: String(row.summary ?? ''),
        makakami: String(row.makakami ?? ''),
        mosc: String(row.mosc ?? ''),
        investor: String(row.investor ?? ''),
        created_at: String(row.created_at ?? ''),
      });
    }
    stmt.free();
    return items;
  }

  private readAudienceFromDb(db: Database): AudienceSubmission[] {
    const items: AudienceSubmission[] = [];
    const stmt = db.prepare(
      `SELECT id, full_name, email, phone, background, purpose, created_at
       FROM audience ORDER BY id DESC`
    );
    while (stmt.step()) {
      const row = stmt.getAsObject();
      items.push({
        id: Number(row.id ?? 0),
        full_name: String(row.full_name ?? ''),
        email: String(row.email ?? ''),
        phone: String(row.phone ?? ''),
        background: String(row.background ?? ''),
        purpose: String(row.purpose ?? ''),
        created_at: String(row.created_at ?? ''),
      });
    }
    stmt.free();
    return items;
  }

  private readAdminsFromDb(db: Database): AdminUser[] {
    const items: AdminUser[] = [];
    const stmt = db.prepare(
      `SELECT id, username, display_name, role, is_active, last_login_at, created_at, updated_at
       FROM admins ORDER BY id ASC`
    );
    while (stmt.step()) {
      const row = stmt.getAsObject();
      items.push({
        id: Number(row.id ?? 0),
        username: String(row.username ?? ''),
        display_name: String(row.display_name ?? ''),
        role: String(row.role ?? 'admin') === 'superadmin' ? 'superadmin' : 'admin',
        is_active: Number(row.is_active ?? 0) === 1,
        last_login_at: String(row.last_login_at ?? ''),
        created_at: String(row.created_at ?? ''),
        updated_at: String(row.updated_at ?? ''),
      });
    }
    stmt.free();
    return items;
  }

  private findAdminByUsernameFromDb(db: Database, username: string): AdminUser | null {
    const stmt = db.prepare(
      `SELECT id, username, display_name, role, is_active, last_login_at, created_at, updated_at
       FROM admins WHERE username = ? LIMIT 1`
    );
    stmt.bind([username]);
    let admin: AdminUser | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject();
      admin = {
        id: Number(row.id ?? 0),
        username: String(row.username ?? ''),
        display_name: String(row.display_name ?? ''),
        role: String(row.role ?? 'admin') === 'superadmin' ? 'superadmin' : 'admin',
        is_active: Number(row.is_active ?? 0) === 1,
        last_login_at: String(row.last_login_at ?? ''),
        created_at: String(row.created_at ?? ''),
        updated_at: String(row.updated_at ?? ''),
      };
    }
    stmt.free();
    return admin;
  }

  private queryAdminAuthRow(
    db: Database,
    username: string
  ): {
    id: number;
    password_hash: string;
    password_salt: string;
    kdf_iterations: number;
    is_active: number;
  } | null {
    const stmt = db.prepare(
      `SELECT id, password_hash, password_salt, kdf_iterations, is_active
       FROM admins WHERE username = ? LIMIT 1`
    );
    stmt.bind([username]);
    let found: {
      id: number;
      password_hash: string;
      password_salt: string;
      kdf_iterations: number;
      is_active: number;
    } | null = null;
    if (stmt.step()) {
      const row = stmt.getAsObject();
      found = {
        id: Number(row.id ?? 0),
        password_hash: String(row.password_hash ?? ''),
        password_salt: String(row.password_salt ?? ''),
        kdf_iterations: Number(row.kdf_iterations ?? 150000),
        is_active: Number(row.is_active ?? 0),
      };
    }
    stmt.free();
    return found;
  }

  private getPublicContent(): PublicContentSeed {
    try {
      const raw = localStorage.getItem(PUBLIC_CACHE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PublicContentSeed>;
        if (parsed.siteInfo && Array.isArray(parsed.guidelines)) {
          return {
            siteInfo: parsed.siteInfo,
            guidelines: parsed.guidelines,
          };
        }
      }
    } catch {
      // Fallback to bundled public seed
    }
    return this.getPublicSeed();
  }

  private savePublicCacheFromDb(db: Database): void {
    try {
      const publicOnly: PublicContentSeed = {
        siteInfo: this.readSiteInfoFromDb(db),
        guidelines: this.readGuidelinesFromDb(db),
      };
      localStorage.setItem(PUBLIC_CACHE_STORAGE_KEY, JSON.stringify(publicOnly));
    } catch {
      // Ignore storage failures
    }
  }

  private getPublicSeed(): PublicContentSeed {
    const seed = publicSeedData as PublicContentSeed;
    return {
      siteInfo: { ...seed.siteInfo },
      guidelines: seed.guidelines.map((g) => ({ ...g })),
    };
  }

  private readPendingSubmissions(): PendingSubmissionsQueue {
    try {
      const raw = localStorage.getItem(PENDING_SUBMISSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PendingSubmissionsQueue>;
        return {
          participants: Array.isArray(parsed.participants) ? parsed.participants : [],
          audience: Array.isArray(parsed.audience) ? parsed.audience : [],
        };
      }
    } catch {
      // Ignore malformed pending queue
    }
    return { participants: [], audience: [] };
  }

  private writePendingSubmissions(queue: PendingSubmissionsQueue): void {
    localStorage.setItem(PENDING_SUBMISSIONS_KEY, JSON.stringify(queue));
  }

  private base64ToBytes(base64: string): Uint8Array {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  private nowStamp(): string {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
  }

  private resolveDataMode(rawMode: string | undefined): DataMode {
    if (rawMode === 'json' || rawMode === 'sqlite') {
      return rawMode;
    }
    return 'sqlite';
  }

  private resolveMobileNavMode(rawMode: string | undefined): MobileNavMode {
    if (rawMode?.trim().toLowerCase() === 'burger') {
      return 'burger';
    }
    return 'bottom-nav';
  }
}
