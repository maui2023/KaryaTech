import {
  type AppMetadata,
  type AudienceSubmission,
  type DataMode,
  type GuidelineItem,
  type KaryaTechDatabaseState,
  type MobileNavMode,
  type ParticipantSubmission,
  type RecordItem,
  type SiteInfo,
  isValidRecord,
} from '../models/RecordModel';
import karyatechSeed from '../data/karyatech-seed.json';

const DB_STORAGE_KEY = 'karyatech-sqlite-state-v1';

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
    encryptedAtRest: false,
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
    encryptedAtRest: false,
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
    encryptedAtRest: false,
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
    encryptedAtRest: false,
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
    encryptedAtRest: false,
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
    encryptedAtRest: false,
    updatedAt: '2026-12-09',
    tags: ['hardware', 'iot', 'komuniti'],
  },
];

/**
 * Async data service abstracting SQLite3 / build-time JSON / sample data.
 * Uses Promise-based methods so upgrading to sql.js or static JSON requires
 * no changes in controllers.
 */
export class SqliteService {
  private readonly appName: string;
  private readonly version: string;
  private readonly dataMode: DataMode;
  private readonly mobileNavMode: MobileNavMode;
  private readonly tagline: string;

  constructor() {
    this.appName = import.meta.env.VITE_APP_NAME?.trim() || 'KaryaTech';
    this.version = import.meta.env.VITE_APP_VERSION?.trim() || '2026';
    this.dataMode = this.resolveDataMode(import.meta.env.VITE_DATA_MODE);
    this.mobileNavMode = this.resolveMobileNavMode(
      import.meta.env.VITE_MOBILE_NAV_MODE
    );
    this.tagline =
      import.meta.env.VITE_APP_TAGLINE?.trim() ||
      'Pentas Vibe Coder Malaysia — Software, Hardware, IoT & IT';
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
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<KaryaTechDatabaseState>;
        if (parsed && parsed.siteInfo && Array.isArray(parsed.guidelines)) {
          return {
            siteInfo: parsed.siteInfo,
            guidelines: parsed.guidelines,
            participants: Array.isArray(parsed.participants) ? parsed.participants : [],
            audience: Array.isArray(parsed.audience) ? parsed.audience : [],
          };
        }
      } catch {
        // Fallback to SQLite seed if localStorage is malformed
      }
    }
    return this.getSeedState();
  }

  public async getSiteInfo(): Promise<SiteInfo> {
    const state = await this.getDatabaseState();
    return { ...state.siteInfo };
  }

  public async updateSiteInfo(nextInfo: SiteInfo): Promise<SiteInfo> {
    const state = await this.getDatabaseState();
    state.siteInfo = { ...nextInfo };
    this.persistDatabaseState(state);
    return state.siteInfo;
  }

  public async getGuidelines(): Promise<GuidelineItem[]> {
    const state = await this.getDatabaseState();
    return [...state.guidelines].sort(
      (a, b) => a.sort_order - b.sort_order || a.id - b.id
    );
  }

  public async saveGuideline(
    item: Omit<GuidelineItem, 'id' | 'updated_at'> & { id?: number }
  ): Promise<GuidelineItem[]> {
    const state = await this.getDatabaseState();
    const now = this.nowStamp();
    if (item.id && item.id > 0) {
      state.guidelines = state.guidelines.map((g) =>
        g.id === item.id
          ? {
              ...g,
              badge: item.badge,
              title: item.title,
              summary: item.summary,
              sort_order: item.sort_order,
              updated_at: now,
            }
          : g
      );
    } else {
      const nextId =
        state.guidelines.reduce((max, g) => Math.max(max, g.id), 0) + 1;
      state.guidelines.push({
        id: nextId,
        badge: item.badge,
        title: item.title,
        summary: item.summary,
        sort_order: item.sort_order,
        updated_at: now,
      });
    }
    this.persistDatabaseState(state);
    return this.getGuidelines();
  }

  public async deleteGuideline(id: number): Promise<GuidelineItem[]> {
    const state = await this.getDatabaseState();
    state.guidelines = state.guidelines.filter((g) => g.id !== id);
    this.persistDatabaseState(state);
    return this.getGuidelines();
  }

  public async getParticipants(): Promise<ParticipantSubmission[]> {
    const state = await this.getDatabaseState();
    return [...state.participants].sort((a, b) => b.id - a.id);
  }

  public async addParticipant(
    input: Omit<ParticipantSubmission, 'id' | 'created_at'>
  ): Promise<ParticipantSubmission> {
    const state = await this.getDatabaseState();
    const nextId =
      state.participants.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const record: ParticipantSubmission = {
      ...input,
      id: nextId,
      created_at: this.nowStamp(),
    };
    state.participants.unshift(record);
    this.persistDatabaseState(state);
    return record;
  }

  public async deleteParticipant(id: number): Promise<ParticipantSubmission[]> {
    const state = await this.getDatabaseState();
    state.participants = state.participants.filter((p) => p.id !== id);
    this.persistDatabaseState(state);
    return this.getParticipants();
  }

  public async getAudience(): Promise<AudienceSubmission[]> {
    const state = await this.getDatabaseState();
    return [...state.audience].sort((a, b) => b.id - a.id);
  }

  public async addAudience(
    input: Omit<AudienceSubmission, 'id' | 'created_at'>
  ): Promise<AudienceSubmission> {
    const state = await this.getDatabaseState();
    const nextId =
      state.audience.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    const record: AudienceSubmission = {
      ...input,
      id: nextId,
      created_at: this.nowStamp(),
    };
    state.audience.unshift(record);
    this.persistDatabaseState(state);
    return record;
  }

  public async deleteAudience(id: number): Promise<AudienceSubmission[]> {
    const state = await this.getDatabaseState();
    state.audience = state.audience.filter((a) => a.id !== id);
    this.persistDatabaseState(state);
    return this.getAudience();
  }

  public async restoreDatabaseState(
    nextState: KaryaTechDatabaseState
  ): Promise<void> {
    this.persistDatabaseState(nextState);
  }

  public async resetToSeed(): Promise<void> {
    localStorage.removeItem(DB_STORAGE_KEY);
  }

  public async exportSqlDump(): Promise<string> {
    const state = await this.getDatabaseState();
    const esc = (v: string): string => `'${v.replace(/'/g, "''")}'`;
    const lines: string[] = [
      '-- KaryaTech SQLite3 Export',
      `-- Generated at ${this.nowStamp()}`,
      'BEGIN TRANSACTION;',
      'DELETE FROM site_info;',
      'DELETE FROM guidelines;',
      'DELETE FROM participants;',
      'DELETE FROM audience;',
    ];

    for (const [key, value] of Object.entries(state.siteInfo)) {
      lines.push(
        `INSERT INTO site_info (key, value, updated_at) VALUES (${esc(key)}, ${esc(String(value))}, ${esc(this.nowStamp())});`
      );
    }
    for (const g of state.guidelines) {
      lines.push(
        `INSERT INTO guidelines (id, badge, title, summary, sort_order, updated_at) VALUES (${g.id}, ${esc(g.badge)}, ${esc(g.title)}, ${esc(g.summary)}, ${g.sort_order}, ${esc(g.updated_at)});`
      );
    }
    for (const p of state.participants) {
      lines.push(
        `INSERT INTO participants (id, full_name, email, phone, state, product_name, category, status, demo_url, summary, makakami, mosc, investor, created_at) VALUES (${p.id}, ${esc(p.full_name)}, ${esc(p.email)}, ${esc(p.phone)}, ${esc(p.state)}, ${esc(p.product_name)}, ${esc(p.category)}, ${esc(p.status)}, ${esc(p.demo_url)}, ${esc(p.summary)}, ${esc(p.makakami)}, ${esc(p.mosc)}, ${esc(p.investor)}, ${esc(p.created_at)});`
      );
    }
    for (const a of state.audience) {
      lines.push(
        `INSERT INTO audience (id, full_name, email, phone, background, purpose, created_at) VALUES (${a.id}, ${esc(a.full_name)}, ${esc(a.email)}, ${esc(a.phone)}, ${esc(a.background)}, ${esc(a.purpose)}, ${esc(a.created_at)});`
      );
    }

    lines.push('COMMIT;');
    return lines.join('\n');
  }

  private getSeedState(): KaryaTechDatabaseState {
    const seed = karyatechSeed as KaryaTechDatabaseState;
    return {
      siteInfo: { ...seed.siteInfo },
      guidelines: seed.guidelines.map((g) => ({ ...g })),
      participants: seed.participants.map((p) => ({ ...p })),
      audience: seed.audience.map((a) => ({ ...a })),
    };
  }

  private persistDatabaseState(state: KaryaTechDatabaseState): void {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
  }

  private nowStamp(): string {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
  }

  private resolveDataMode(rawMode: string | undefined): DataMode {
    if (rawMode === 'json' || rawMode === 'sqlite') {
      return rawMode;
    }
    return 'sample';
  }

  private resolveMobileNavMode(rawMode: string | undefined): MobileNavMode {
    if (rawMode?.trim().toLowerCase() === 'burger') {
      return 'burger';
    }
    return 'bottom-nav';
  }
}
