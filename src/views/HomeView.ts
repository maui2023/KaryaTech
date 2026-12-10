import laravelHeroUrl from '../assets/laravel-hero.jpg';
import laravelLogoUrl from '../assets/laravel-logo.webp';
import {
  type AppMetadata,
  type AudienceSubmission,
  type GuidelineItem,
  type KaryaTechDatabaseState,
  type ParticipantSubmission,
  type RecordItem,
  type SiteInfo,
} from '../models/RecordModel';

export interface CryptoDemoHandlers {
  onEncryptTest: (plaintext: string, passphrase: string) => Promise<string>;
}

export type AdminSection = 'dashboard' | 'users' | 'site-info' | 'term';

export interface AdminHandlers {
  onLogout: () => void;
  onSaveSiteInfo: (info: SiteInfo) => Promise<void>;
  onSaveGuideline: (
    item: Omit<GuidelineItem, 'id' | 'updated_at'> & { id?: number }
  ) => Promise<void>;
  onDeleteGuideline: (id: number) => Promise<void>;
  onDeleteParticipant: (id: number) => Promise<void>;
  onDeleteAudience: (id: number) => Promise<void>;
  onExportEncrypted: (passphrase: string) => Promise<string>;
  onImportEncrypted: (rawPayload: string, passphrase: string) => Promise<void>;
  onExportSql: () => Promise<string>;
  onResetSeed: () => Promise<void>;
}

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'karyatech-theme';

const MOON_ICON_SVG = `
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278"/>
  </svg>
`;

const SUN_ICON_SVG = `
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0m0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13m8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5M3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8m10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0m-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0m9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707M4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708"/>
  </svg>
`;

interface NavItemConfig {
  path: string;
  label: string;
  shortLabel: string;
  iconSvg: string;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    path: '/',
    label: 'Utama',
    shortLabel: 'Utama',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
      </svg>
    `,
  },
  {
    path: '/garis-panduan',
    label: 'Garis Panduan',
    shortLabel: 'Panduan',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
      </svg>
    `,
  },
  {
    path: '/daftar-peserta',
    label: 'Daftar Peserta',
    shortLabel: 'Peserta',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>
      </svg>
    `,
  },
  {
    path: '/daftar-penonton',
    label: 'Daftar Penonton',
    shortLabel: 'Penonton',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
      </svg>
    `,
  },
];

interface AdminNavItemConfig {
  section: AdminSection;
  label: string;
  breadcrumb: string;
  iconSvg: string;
}

const ADMIN_NAV_ITEMS: readonly AdminNavItemConfig[] = [
  {
    section: 'dashboard',
    label: 'Dashboard',
    breadcrumb: 'Dashboard',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
      </svg>
    `,
  },
  {
    section: 'users',
    label: 'Users (Pendaftaran)',
    breadcrumb: 'Users (Register)',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
      </svg>
    `,
  },
  {
    section: 'site-info',
    label: 'Halaman Utama',
    breadcrumb: 'Halaman Utama (site_info)',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v4h10V2a1 1 0 0 0-1-1zm9 6H3v2h10zm0 3H3v2h10zm0 3H3v1a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1z"/>
      </svg>
    `,
  },
  {
    section: 'term',
    label: 'Terma & Panduan',
    breadcrumb: 'Terma & Garis Panduan',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
      </svg>
    `,
  },
];

/**
 * View layer responsible for rendering XSS-safe HTML templates for Laravel-GIT.
 */
export class HomeView {
  private readonly root: HTMLElement;
  private isMobileNavOpen = false;
  private isAdminSidebarCollapsed = false;
  private isAdminMobileSidebarOpen = false;
  private adminHandlers: AdminHandlers | null = null;
  private shellMounted = false;
  private globalListenersAttached = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.applyTheme(this.readSavedTheme(), false);
  }

  /**
   * Render the KaryaTech Landing Page.
   */
  public renderLanding(
    metadata: AppMetadata,
    records: RecordItem[],
    siteInfo: SiteInfo
  ): void {
    const previewRecords = records.slice(0, 3);
    const content = `
      <section class="hero-panel">
        <div>
          <span class="hero-kicker">
            ${this.escapeHtml(siteInfo.hero_kicker)}
          </span>
          <h1 class="hero-title">
            ${this.escapeHtml(siteInfo.hero_title)}
          </h1>
          <p class="hero-lead">
            ${this.escapeHtml(siteInfo.hero_lead)}
          </p>
          <p class="page-subtitle">
            <strong>Tarikh:</strong> ${this.escapeHtml(siteInfo.event_date)} &middot;
            <strong>Lokasi:</strong> ${this.escapeHtml(siteInfo.event_venue)}
          </p>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#/daftar-peserta">Daftar Sebagai Peserta</a>
            <a class="btn btn-outline-secondary" href="#/daftar-penonton">Daftar Sebagai Penonton</a>
            <a class="btn btn-outline-secondary" href="#/garis-panduan">Terma &amp; Garis Panduan</a>
          </div>
        </div>

        <figure class="hero-media">
          <img
            class="hero-banner-img"
            src="${laravelHeroUrl}"
            alt="KaryaTech Pentas Vibe Coder Malaysia"
            width="1280"
            height="720"
          />
        </figure>
      </section>

      <section class="stats-grid" aria-label="Ringkasan Program">
        <div class="stat-card">
          <div class="stat-label">Kategori Produk</div>
          <div class="stat-value">Software / IoT / IT</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Direktori Software</div>
          <div class="stat-value">MakaKami</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Lesen Open Source</div>
          <div class="stat-value">MOSC</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pelabur &amp; Industri</div>
          <div class="stat-value">Sesi Jerung</div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>3 Pilar Rakan Strategik KaryaTech</h2>
            <p class="page-subtitle">Setiap produk yang dibentangkan mempunyai laluan jelas untuk berkembang.</p>
          </div>
        </div>
        <div class="grid-3">
          <article class="card">
            <div class="card-header">
              <span>Direktori Produk</span>
              <span class="badge badge-primary">MakaKami</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">MakaKami (makakami.com.my)</h3>
              <p class="card-text">
                ${this.escapeHtml(siteInfo.makakami_desc)}
              </p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>Sumber Terbuka</span>
              <span class="badge badge-primary">MOSC</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Malaysian Open Source Club</h3>
              <p class="card-text">
                ${this.escapeHtml(siteInfo.mosc_desc)}
              </p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>Pelaburan &amp; Akuisisi</span>
              <span class="badge badge-primary">Jerung</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Jerung &amp; Pemain Industri</h3>
              <p class="card-text">
                ${this.escapeHtml(siteInfo.jerung_desc)}
              </p>
            </div>
          </article>
        </div>
      </section>
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>Contoh Produk &amp; Projek Showcase</h2>
            <p class="page-subtitle">Antara produk software, hardware, dan IoT yang dibina oleh komuniti vibe coder.</p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records">Lihat Semua Produk</a>
        </div>
        <div class="grid-3">
          ${previewRecords.map((record) => this.renderRecordCard(record)).join('')}
        </div>
      </section>
    `;

    document.title = 'KaryaTech — Pentas Vibe Coder Malaysia';
    this.renderShell(metadata, '/', content);
  }

  /**
   * Render the KaryaTech Guidelines & Terms page.
   */
  public renderGuidelines(
    metadata: AppMetadata,
    guidelines: GuidelineItem[]
  ): void {
    const content = `
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Terma &amp; Garis Panduan KaryaTech</h1>
            <p class="page-subtitle">
              Panduan rasmi untuk peserta (pembentang produk), rakan strategik, dan penonton.
            </p>
          </div>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#/daftar-peserta">Daftar Peserta</a>
            <a class="btn btn-outline-secondary" href="#/daftar-penonton">Daftar Penonton</a>
          </div>
        </div>

        <div class="grid-3">
          ${guidelines
            .map(
              (item, index) => `
            <article class="card">
              <div class="card-header">
                <span>${index + 1}. Garis Panduan</span>
                <span class="badge badge-primary">${this.escapeHtml(item.badge)}</span>
              </div>
              <div class="card-body">
                <h3 class="card-title">${this.escapeHtml(item.title)}</h3>
                <p class="card-text">${this.escapeHtml(item.summary)}</p>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    document.title = 'Garis Panduan — KaryaTech';
    this.renderShell(metadata, '/garis-panduan', content);
  }

  /**
   * Render Borang 1: Pendaftaran Peserta (Pembentang Produk).
   */
  public renderParticipantForm(
    metadata: AppMetadata,
    onSubmit: (
      input: Omit<ParticipantSubmission, 'id' | 'created_at'>
    ) => Promise<void>
  ): void {
    const content = `
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Borang Pendaftaran Peserta (Pembentang Produk)</h1>
            <p class="page-subtitle">
              Bentangkan produk software, hardware, IoT, atau IT anda di pentas KaryaTech.
            </p>
          </div>
        </div>

        <form id="participant-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Nama Penuh *</span>
                <input type="text" name="fullName" required placeholder="cth: Ahmad Faiz" />
              </label>
              <label class="kt-field">
                <span>Alamat E-mel *</span>
                <input type="email" name="email" required placeholder="cth: faiz@contoh.my" />
              </label>
              <label class="kt-field">
                <span>No. Telefon (WhatsApp) *</span>
                <input type="tel" name="phone" required placeholder="cth: 012-3456789" />
              </label>
              <label class="kt-field">
                <span>Negeri *</span>
                <input type="text" name="state" required placeholder="cth: Selangor / Kuala Lumpur" />
              </label>
              <label class="kt-field">
                <span>Nama Produk / Projek *</span>
                <input type="text" name="productName" required placeholder="cth: SmartTani IoT" />
              </label>
              <label class="kt-field">
                <span>Kategori Produk *</span>
                <select name="category" required>
                  <option value="">-- Pilih Kategori --</option>
                  <option value="Software">Software (Web / Mobile / SaaS)</option>
                  <option value="AI & Automasi">AI &amp; Automasi</option>
                  <option value="Hardware">Hardware</option>
                  <option value="IoT">IoT (Internet of Things)</option>
                  <option value="Lain-lain IT">Lain-lain IT</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Status Produk *</span>
                <select name="status" required>
                  <option value="MVP Berfungsi">MVP Berfungsi</option>
                  <option value="Idea / Prototaip">Idea / Prototaip</option>
                  <option value="Sudah Ada Pengguna">Sudah Ada Pengguna</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Pautan Demo / GitHub / Video</span>
                <input type="url" name="demoUrl" placeholder="https://github.com/..." />
              </label>
            </div>

            <label class="kt-field kt-field-full">
              <span>Ringkasan Produk (Masalah &amp; Penyelesaian) *</span>
              <textarea name="summary" rows="4" required placeholder="Terangkan secara ringkas apa yang produk anda lakukan..."></textarea>
            </label>

            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Senaraikan di MakaKami (makakami.com.my)? *</span>
                <select name="makakami" required>
                  <option value="Ya">Ya, berminat</option>
                  <option value="Tidak">Tidak buat masa ini</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Status Sumber Terbuka (Semakan MOSC) *</span>
                <select name="mosc" required>
                  <option value="Ya - Perlukan bimbingan lesen">Ya - Perlukan bimbingan lesen MOSC</option>
                  <option value="Ya - Sudah ada lesen">Ya - Sudah ada lesen Open Source</option>
                  <option value="Tidak - Closed Source">Tidak - Closed Source</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Terbuka kepada Tawaran Jerung / Pelabur? *</span>
                <select name="investor" required>
                  <option value="Ya">Ya, terbuka untuk pelaburan / pembelian</option>
                  <option value="Boleh bincang">Boleh bincang</option>
                  <option value="Tidak">Tidak</option>
                </select>
              </label>
            </div>

            <label class="kt-checkbox">
              <input type="checkbox" name="agreeTerms" required />
              <span>Saya bersetuju dengan <a href="#/garis-panduan">Terma &amp; Garis Panduan KaryaTech</a>.</span>
            </label>

            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Hantar Pendaftaran Peserta</button>
            </div>
            <div id="participant-form-result" class="kt-form-result" hidden></div>
          </div>
        </form>
      </section>
    `;

    document.title = 'Daftar Peserta — KaryaTech';
    this.renderShell(metadata, '/daftar-peserta', content);

    const form = document.querySelector<HTMLFormElement>('#participant-form');
    const resultBox = document.querySelector<HTMLElement>('#participant-form-result');
    if (form && resultBox) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const raw = Object.fromEntries(new FormData(form).entries());
        const payload: Omit<ParticipantSubmission, 'id' | 'created_at'> = {
          full_name: String(raw.fullName ?? ''),
          email: String(raw.email ?? ''),
          phone: String(raw.phone ?? ''),
          state: String(raw.state ?? ''),
          product_name: String(raw.productName ?? ''),
          category: String(raw.category ?? ''),
          status: String(raw.status ?? ''),
          demo_url: String(raw.demoUrl ?? ''),
          summary: String(raw.summary ?? ''),
          makakami: String(raw.makakami ?? ''),
          mosc: String(raw.mosc ?? ''),
          investor: String(raw.investor ?? ''),
        };
        await onSubmit(payload);
        resultBox.hidden = false;
        resultBox.innerHTML = `
          <strong>Pendaftaran Peserta Disimpan ke Pangkalan Data!</strong>
          <p>Terima kasih <strong>${this.escapeHtml(payload.full_name)}</strong>.
          Produk <strong>${this.escapeHtml(payload.product_name)}</strong> telah direkodkan.</p>
        `;
        form.reset();
      });
    }
  }

  /**
   * Render Borang 2: Pendaftaran Peminat / Penonton.
   */
  public renderAudienceForm(
    metadata: AppMetadata,
    onSubmit: (
      input: Omit<AudienceSubmission, 'id' | 'created_at'>
    ) => Promise<void>
  ): void {
    const content = `
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h1>Borang Pendaftaran Peminat &amp; Penonton</h1>
            <p class="page-subtitle">
              Hadiri pentas KaryaTech untuk menyaksikan demo produk tempatan, networking, dan peluang industri.
            </p>
          </div>
        </div>

        <form id="audience-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Nama Penuh *</span>
                <input type="text" name="fullName" required placeholder="cth: Nurul Aina" />
              </label>
              <label class="kt-field">
                <span>Alamat E-mel *</span>
                <input type="email" name="email" required placeholder="cth: aina@contoh.my" />
              </label>
              <label class="kt-field">
                <span>No. Telefon (WhatsApp) *</span>
                <input type="tel" name="phone" required placeholder="cth: 013-9876543" />
              </label>
              <label class="kt-field">
                <span>Latar Belakang *</span>
                <select name="background" required>
                  <option value="Peminat Teknologi">Peminat Teknologi</option>
                  <option value="Developer / Vibe Coder">Developer / Vibe Coder</option>
                  <option value="Pelajar">Pelajar</option>
                  <option value="Usahawan">Usahawan</option>
                  <option value="Pelabur / Pemain Industri">Pelabur / Pemain Industri</option>
                </select>
              </label>
              <label class="kt-field kt-field-full">
                <span>Tujuan Utama Hadir *</span>
                <select name="purpose" required>
                  <option value="Melihat demo produk">Melihat demo produk &amp; perkembangan vibe coder</option>
                  <option value="Networking">Networking bersama komuniti IT</option>
                  <option value="Mencari produk untuk dibeli/dilabur">Mencari produk untuk dibeli / dilabur</option>
                  <option value="Menyumbang kepada Open Source">Menyumbang kepada projek Open Source (MOSC)</option>
                </select>
              </label>
            </div>

            <label class="kt-checkbox">
              <input type="checkbox" name="agreeTerms" required />
              <span>Saya bersetuju menerima makluman acara dan mematuhi <a href="#/garis-panduan">Terma KaryaTech</a>.</span>
            </label>

            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Hantar Pendaftaran Penonton</button>
            </div>
            <div id="audience-form-result" class="kt-form-result" hidden></div>
          </div>
        </form>
      </section>
    `;

    document.title = 'Daftar Penonton — KaryaTech';
    this.renderShell(metadata, '/daftar-penonton', content);

    const form = document.querySelector<HTMLFormElement>('#audience-form');
    const resultBox = document.querySelector<HTMLElement>('#audience-form-result');
    if (form && resultBox) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const raw = Object.fromEntries(new FormData(form).entries());
        const payload: Omit<AudienceSubmission, 'id' | 'created_at'> = {
          full_name: String(raw.fullName ?? ''),
          email: String(raw.email ?? ''),
          phone: String(raw.phone ?? ''),
          background: String(raw.background ?? ''),
          purpose: String(raw.purpose ?? ''),
        };
        await onSubmit(payload);
        resultBox.hidden = false;
        resultBox.innerHTML = `
          <strong>Pendaftaran Penonton Disimpan ke Pangkalan Data!</strong>
          <p>Jumpa anda di KaryaTech, <strong>${this.escapeHtml(payload.full_name)}</strong>.</p>
        `;
        form.reset();
      });
    }
  }

  /**
   * Render Admin Login page at #/admin when not authenticated.
   */
  public renderAdminLogin(
    metadata: AppMetadata,
    onLogin: (username: string, password: string) => Promise<boolean>
  ): void {
    const content = `
      <section class="section-block" style="max-width: 460px; margin: 2rem auto;">
        <article class="card">
          <div class="card-header">
            <span>Akses Terhad</span>
            <span class="badge badge-primary">Admin</span>
          </div>
          <div class="card-body">
            <h1 style="font-size: 1.5rem; margin-bottom: 0.4rem;">Log Masuk Admin KaryaTech</h1>
            <p class="page-subtitle" style="margin-bottom: 1.25rem;">
              Masukkan nama pengguna dan kata laluan admin untuk mengurus pangkalan data.
            </p>
            <form id="admin-login-form" class="kt-form">
              <label class="kt-field kt-field-full">
                <span>Nama Pengguna</span>
                <input type="text" name="username" required autocomplete="username" placeholder="admin" />
              </label>
              <label class="kt-field kt-field-full">
                <span>Kata Laluan</span>
                <input type="password" name="password" required autocomplete="current-password" placeholder="••••••••" />
              </label>
              <div id="admin-login-error" class="kt-form-result" style="border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.1); margin-bottom: 1rem;" hidden></div>
              <button type="submit" class="btn btn-primary" style="width: 100%;">Log Masuk</button>
            </form>
          </div>
        </article>
      </section>
    `;

    document.title = 'Log Masuk Admin — KaryaTech';
    this.renderShell(metadata, '/admin', content);

    const form = document.querySelector<HTMLFormElement>('#admin-login-form');
    const errorBox = document.querySelector<HTMLElement>('#admin-login-error');
    if (form && errorBox) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const raw = Object.fromEntries(new FormData(form).entries());
        const ok = await onLogin(
          String(raw.username ?? ''),
          String(raw.password ?? '')
        );
        if (!ok) {
          errorBox.hidden = false;
          errorBox.textContent = 'Nama pengguna atau kata laluan tidak sah.';
        }
      });
    }
  }

  /**
   * Render NiceAdmin-style /admin panel with sidebar and separated sections.
   */
  public renderAdmin(
    metadata: AppMetadata,
    dbState: KaryaTechDatabaseState,
    activeSection: AdminSection,
    handlers: AdminHandlers
  ): void {
    this.shellMounted = false;
    this.adminHandlers = handlers;

    const currentNav: AdminNavItemConfig =
      ADMIN_NAV_ITEMS.find((item) => item.section === activeSection) ?? {
        section: 'dashboard',
        label: 'Dashboard',
        breadcrumb: 'Dashboard',
        iconSvg: '',
      };

    document.title = `${currentNav.label} — Admin KaryaTech`;

    if (!this.root.querySelector('#admin-layout')) {
      this.root.innerHTML = `
        <div class="na-shell" id="admin-layout">
          <header class="na-header" id="admin-header">
            <div class="na-header-left">
              <a class="na-brand" href="#/admin/dashboard">
                <span class="brand-logo-wrap">
                  <img
                    class="brand-logo"
                    src="${laravelLogoUrl}"
                    alt=""
                    width="1118"
                    height="790"
                  />
                </span>
                <span class="na-brand-text">${this.escapeHtml(metadata.appName)}</span>
                <span class="na-brand-badge">Admin</span>
              </a>
              <button
                id="na-sidebar-toggle"
                class="na-icon-btn"
                type="button"
                aria-label="Toggle sidebar"
                title="Toggle sidebar"
              >
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
                </svg>
              </button>
            </div>

            <div class="na-header-right">
              <a class="btn btn-outline-secondary btn-sm na-hide-xs" href="#/">Laman Utama</a>
              <button
                id="na-theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
              <button id="admin-logout-btn" type="button" class="btn btn-outline-secondary btn-sm">Log Keluar</button>
            </div>
          </header>

          <div class="na-backdrop" id="na-backdrop"></div>

          <aside class="na-sidebar" id="admin-sidebar" aria-label="Navigasi Admin">
            <div class="na-sidebar-heading">Menu Utama</div>
            <ul class="na-sidebar-nav">
              ${ADMIN_NAV_ITEMS.map(
                (item) => `
                <li>
                  <a
                    class="na-nav-link"
                    data-admin-section="${item.section}"
                    href="#/admin/${item.section}"
                  >
                    ${item.iconSvg}
                    <span>${this.escapeHtml(item.label)}</span>
                  </a>
                </li>
              `
              ).join('')}
            </ul>

            <div class="na-sidebar-heading">Sistem &amp; Pautan</div>
            <ul class="na-sidebar-nav">
              <li>
                <a class="na-nav-link" href="#/">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
                  </svg>
                  <span>Lihat Laman Utama</span>
                </a>
              </li>
              <li>
                <button id="admin-reset-seed" type="button" class="na-nav-link na-nav-btn">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
                  </svg>
                  <span>Reset Ke Seed SQLite</span>
                </button>
              </li>
              <li>
                <button id="admin-sidebar-logout" type="button" class="na-nav-link na-nav-btn na-nav-danger">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"/>
                    <path fill-rule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>
                  </svg>
                  <span>Log Keluar</span>
                </button>
              </li>
            </ul>
          </aside>

          <main class="na-main" id="admin-main">
            <div class="na-page-content" id="admin-page-content"></div>
            <footer class="na-footer">
              <span>&copy; ${this.escapeHtml(metadata.appName)} Admin &middot; Panel Pengurusan</span>
              <span>AES-GCM &amp; SQLite3</span>
            </footer>
          </main>
        </div>
      `;

      this.bindAdminShellEvents();
      this.syncThemeToggleButton();
    }

    this.syncAdminSidebarState();

    this.root
      .querySelectorAll<HTMLAnchorElement>('.na-nav-link[data-admin-section]')
      .forEach((link) => {
        const isCurrent = link.dataset.adminSection === activeSection;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });

    const pageRoot = this.root.querySelector<HTMLElement>('#admin-page-content');
    if (!pageRoot) return;

    const pageHeader = `
      <div class="na-pagetitle">
        <h1>${this.escapeHtml(currentNav.label)}</h1>
        <nav aria-label="breadcrumb">
          <ol class="na-breadcrumb">
            <li class="na-breadcrumb-item"><a href="#/admin/dashboard">Admin</a></li>
            <li class="na-breadcrumb-item active">${this.escapeHtml(currentNav.breadcrumb)}</li>
          </ol>
        </nav>
      </div>
    `;

    switch (activeSection) {
      case 'users':
        pageRoot.innerHTML = pageHeader + this.buildAdminUsersHtml(dbState);
        this.bindAdminUsersEvents(handlers);
        break;
      case 'site-info':
        pageRoot.innerHTML = pageHeader + this.buildAdminSiteInfoHtml(dbState);
        this.bindAdminSiteInfoEvents(handlers);
        break;
      case 'term':
        pageRoot.innerHTML = pageHeader + this.buildAdminTermHtml(dbState);
        this.bindAdminTermEvents(dbState, handlers);
        break;
      case 'dashboard':
      default:
        pageRoot.innerHTML = pageHeader + this.buildAdminDashboardHtml(dbState);
        this.bindAdminDashboardEvents(handlers);
        break;
    }
  }

  private bindAdminShellEvents(): void {
    const shell = this.root.querySelector<HTMLElement>('#admin-layout');
    const toggleBtn = this.root.querySelector<HTMLButtonElement>('#na-sidebar-toggle');
    const backdrop = this.root.querySelector<HTMLElement>('#na-backdrop');
    const themeBtn = this.root.querySelector<HTMLButtonElement>('#na-theme-toggle');

    themeBtn?.addEventListener('click', () => {
      const nextTheme: ThemeMode =
        this.getCurrentTheme() === 'dark' ? 'light' : 'dark';
      this.applyTheme(nextTheme, true);
    });

    toggleBtn?.addEventListener('click', () => {
      if (window.innerWidth < 992) {
        this.isAdminMobileSidebarOpen = !this.isAdminMobileSidebarOpen;
      } else {
        this.isAdminSidebarCollapsed = !this.isAdminSidebarCollapsed;
      }
      this.syncAdminSidebarState();
    });

    backdrop?.addEventListener('click', () => {
      this.isAdminMobileSidebarOpen = false;
      this.syncAdminSidebarState();
    });

    shell?.querySelectorAll<HTMLElement>('.na-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 992 && this.isAdminMobileSidebarOpen) {
          this.isAdminMobileSidebarOpen = false;
          this.syncAdminSidebarState();
        }
      });
    });

    this.root.querySelector('#admin-reset-seed')?.addEventListener('click', () => {
      void this.adminHandlers?.onResetSeed();
    });

    const handleLogout = (): void => {
      this.adminHandlers?.onLogout();
    };
    this.root.querySelector('#admin-logout-btn')?.addEventListener('click', handleLogout);
    this.root.querySelector('#admin-sidebar-logout')?.addEventListener('click', handleLogout);
  }

  private syncAdminSidebarState(): void {
    const shell = this.root.querySelector<HTMLElement>('#admin-layout');
    if (!shell) return;
    shell.classList.toggle('is-sidebar-collapsed', this.isAdminSidebarCollapsed);
    shell.classList.toggle('is-mobile-open', this.isAdminMobileSidebarOpen);
  }

  private buildAdminDashboardHtml(dbState: KaryaTechDatabaseState): string {
    const recentParticipants = dbState.participants.slice(0, 5);
    const recentAudience = dbState.audience.slice(0, 5);

    return `
      <section class="na-stat-grid" aria-label="Statistik Admin">
        <a class="na-stat-card na-stat-link" href="#/admin/users">
          <div class="na-stat-icon na-icon-primary">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Peserta Produk <span>| Berdaftar</span></div>
            <div class="na-stat-value">${dbState.participants.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/users">
          <div class="na-stat-icon na-icon-success">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Peminat &amp; Penonton <span>| Hadir</span></div>
            <div class="na-stat-value">${dbState.audience.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/term">
          <div class="na-stat-icon na-icon-warning">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5"/>
              <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Terma &amp; Panduan <span>| Aktif</span></div>
            <div class="na-stat-value">${dbState.guidelines.length}</div>
          </div>
        </a>

        <a class="na-stat-card na-stat-link" href="#/admin/site-info">
          <div class="na-stat-icon na-icon-info">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Enkripsi Browser <span>| Keselamatan</span></div>
            <div class="na-stat-value">AES-GCM</div>
          </div>
        </a>
      </section>

      <div class="na-grid-2">
        <article class="card na-card">
          <div class="card-header">
            <span>Peserta Produk Terkini</span>
            <a class="btn btn-outline-secondary btn-sm" href="#/admin/users">Lihat Semua</a>
          </div>
          <div class="card-body">
            ${
              recentParticipants.length === 0
                ? '<p class="card-text">Belum ada pendaftaran peserta buat masa ini.</p>'
                : `
              <div class="kt-table-wrap">
                <table class="kt-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Produk</th>
                      <th>Negeri</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentParticipants
                      .map(
                        (p) => `
                      <tr>
                        <td><strong>${this.escapeHtml(p.full_name)}</strong></td>
                        <td>${this.escapeHtml(p.product_name)} <small class="na-muted">(${this.escapeHtml(p.category)})</small></td>
                        <td><span class="badge badge-primary">${this.escapeHtml(p.state)}</span></td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
            }
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Penonton Terkini</span>
            <a class="btn btn-outline-secondary btn-sm" href="#/admin/users">Lihat Semua</a>
          </div>
          <div class="card-body">
            ${
              recentAudience.length === 0
                ? '<p class="card-text">Belum ada pendaftaran penonton buat masa ini.</p>'
                : `
              <div class="kt-table-wrap">
                <table class="kt-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Latar Belakang</th>
                      <th>Tujuan</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentAudience
                      .map(
                        (a) => `
                      <tr>
                        <td><strong>${this.escapeHtml(a.full_name)}</strong></td>
                        <td>${this.escapeHtml(a.background)}</td>
                        <td><small>${this.escapeHtml(a.purpose)}</small></td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
            }
          </div>
        </article>
      </div>

      <article class="card na-card">
        <div class="card-header">
          <span>Sandaran Encrypted (AES-GCM) &amp; Eksport SQLite3</span>
          <span class="badge badge-primary">Zero Secrets</span>
        </div>
        <div class="card-body">
          <div class="kt-form-grid">
            <label class="kt-field">
              <span>Kata Laluan Enkripsi / Dekripsi (Passphrase)</span>
              <input type="password" id="admin-crypto-pass" placeholder="Masukkan kata laluan rahsia anda" />
            </label>
          </div>
          <div class="btn-group-row" style="margin-bottom: 1rem;">
            <button type="button" id="admin-export-enc" class="btn btn-primary">Eksport Sandaran Encrypted (AES-GCM)</button>
            <button type="button" id="admin-export-sql" class="btn btn-outline-secondary">Eksport SQL Dump (.sql)</button>
            <button type="button" id="admin-import-enc" class="btn btn-outline-secondary">Pulihkan Dari Sandaran Encrypted</button>
          </div>
          <label class="kt-field kt-field-full">
            <span>Output / Input Sandaran Encrypted atau SQL</span>
            <textarea id="admin-crypto-output" rows="5" placeholder="Hasil eksport encrypted JSON atau SQL akan muncul di sini. Tampal payload encrypted di sini untuk memulihkan data..."></textarea>
          </label>
          <div id="admin-crypto-status" class="kt-form-result" hidden></div>
        </div>
      </article>
    `;
  }

  private bindAdminDashboardEvents(handlers: AdminHandlers): void {
    const passInput = document.querySelector<HTMLInputElement>('#admin-crypto-pass');
    const cryptoOutput = document.querySelector<HTMLTextAreaElement>('#admin-crypto-output');
    const cryptoStatus = document.querySelector<HTMLElement>('#admin-crypto-status');
    const showCryptoStatus = (msg: string): void => {
      if (cryptoStatus) {
        cryptoStatus.hidden = false;
        cryptoStatus.textContent = msg;
      }
    };

    document.querySelector('#admin-export-enc')?.addEventListener('click', async () => {
      const pass = passInput?.value ?? '';
      if (!pass) {
        showCryptoStatus('Sila masukkan kata laluan enkripsi terlebih dahulu.');
        return;
      }
      try {
        const encrypted = await handlers.onExportEncrypted(pass);
        if (cryptoOutput) cryptoOutput.value = encrypted;
        showCryptoStatus('Sandaran AES-GCM berjaya dijana! Simpan teks ini dengan selamat.');
      } catch (err) {
        showCryptoStatus(`Ralat enkripsi: ${err instanceof Error ? err.message : 'Gagal'}`);
      }
    });

    document.querySelector('#admin-import-enc')?.addEventListener('click', async () => {
      const pass = passInput?.value ?? '';
      const rawPayload = cryptoOutput?.value.trim() ?? '';
      if (!pass || !rawPayload) {
        showCryptoStatus('Sila masukkan kata laluan dan tampal payload encrypted JSON.');
        return;
      }
      try {
        await handlers.onImportEncrypted(rawPayload, pass);
        showCryptoStatus('Data berjaya didekripsi dan dipulihkan!');
      } catch {
        showCryptoStatus('Gagal mendekripsi: kata laluan salah atau format payload tidak sah.');
      }
    });

    document.querySelector('#admin-export-sql')?.addEventListener('click', async () => {
      const sql = await handlers.onExportSql();
      if (cryptoOutput) cryptoOutput.value = sql;
      showCryptoStatus('SQLite3 SQL dump berjaya dijana untuk database/karyatech.sqlite.');
    });
  }

  private buildAdminUsersHtml(dbState: KaryaTechDatabaseState): string {
    return `
      <article class="card na-card">
        <div class="card-body na-filter-bar">
          <div class="na-tab-pills" role="tablist" aria-label="Penapis Jenis Pengguna">
            <button type="button" class="na-tab-pill active" data-user-tab="all">
              Semua (${dbState.participants.length + dbState.audience.length})
            </button>
            <button type="button" class="na-tab-pill" data-user-tab="participants">
              Peserta Produk (${dbState.participants.length})
            </button>
            <button type="button" class="na-tab-pill" data-user-tab="audience">
              Penonton (${dbState.audience.length})
            </button>
          </div>
          <div class="na-search-box">
            <input
              type="search"
              id="admin-users-search"
              placeholder="Cari nama, emel, produk atau negeri..."
              aria-label="Cari pendaftaran pengguna"
            />
          </div>
        </div>
      </article>

      <article class="card na-card" id="na-users-participants-card">
        <div class="card-header">
          <span>Senarai Pendaftaran Peserta (Pembentang Produk)</span>
          <span class="badge badge-primary">${dbState.participants.length} Rekod</span>
        </div>
        <div class="card-body">
          ${
            dbState.participants.length === 0
              ? '<p class="card-text">Belum ada pendaftaran peserta buat masa ini.</p>'
              : `
            <div class="kt-table-wrap">
              <table class="kt-table" id="na-participants-table">
                <thead>
                  <tr>
                    <th>Nama &amp; Kontak</th>
                    <th>Produk &amp; Kategori</th>
                    <th>Laluan (MakaKami / MOSC / Jerung)</th>
                    <th>Tarikh</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody>
                  ${dbState.participants
                    .map(
                      (p) => `
                    <tr data-search="${this.escapeHtml(`${p.full_name} ${p.email} ${p.phone} ${p.state} ${p.product_name} ${p.category}`.toLowerCase())}">
                      <td>
                        <strong>${this.escapeHtml(p.full_name)}</strong><br />
                        <small>${this.escapeHtml(p.email)} &middot; ${this.escapeHtml(p.phone)} (${this.escapeHtml(p.state)})</small>
                      </td>
                      <td>
                        <strong>${this.escapeHtml(p.product_name)}</strong> (${this.escapeHtml(p.category)})<br />
                        <small>${this.escapeHtml(p.status)}${p.demo_url ? ` &middot; <a href="${this.escapeHtml(p.demo_url)}" target="_blank" rel="noopener">Demo</a>` : ''}</small><br />
                        <small>${this.escapeHtml(p.summary)}</small>
                      </td>
                      <td>
                        <small>MakaKami: <strong>${this.escapeHtml(p.makakami)}</strong></small><br />
                        <small>MOSC: <strong>${this.escapeHtml(p.mosc)}</strong></small><br />
                        <small>Jerung: <strong>${this.escapeHtml(p.investor)}</strong></small>
                      </td>
                      <td><small>${this.escapeHtml(p.created_at)}</small></td>
                      <td>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-del-participant" data-id="${p.id}">Padam</button>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          `
          }
        </div>
      </article>

      <article class="card na-card" id="na-users-audience-card">
        <div class="card-header">
          <span>Senarai Pendaftaran Peminat &amp; Penonton</span>
          <span class="badge badge-primary">${dbState.audience.length} Rekod</span>
        </div>
        <div class="card-body">
          ${
            dbState.audience.length === 0
              ? '<p class="card-text">Belum ada pendaftaran penonton buat masa ini.</p>'
              : `
            <div class="kt-table-wrap">
              <table class="kt-table" id="na-audience-table">
                <thead>
                  <tr>
                    <th>Nama &amp; Kontak</th>
                    <th>Latar Belakang</th>
                    <th>Tujuan Hadir</th>
                    <th>Tarikh</th>
                    <th>Tindakan</th>
                  </tr>
                </thead>
                <tbody>
                  ${dbState.audience
                    .map(
                      (a) => `
                    <tr data-search="${this.escapeHtml(`${a.full_name} ${a.email} ${a.phone} ${a.background} ${a.purpose}`.toLowerCase())}">
                      <td>
                        <strong>${this.escapeHtml(a.full_name)}</strong><br />
                        <small>${this.escapeHtml(a.email)} &middot; ${this.escapeHtml(a.phone)}</small>
                      </td>
                      <td>${this.escapeHtml(a.background)}</td>
                      <td>${this.escapeHtml(a.purpose)}</td>
                      <td><small>${this.escapeHtml(a.created_at)}</small></td>
                      <td>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-del-audience" data-id="${a.id}">Padam</button>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          `
          }
        </div>
      </article>
    `;
  }

  private bindAdminUsersEvents(handlers: AdminHandlers): void {
    document.querySelectorAll<HTMLButtonElement>('.kt-del-participant').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (id > 0) void handlers.onDeleteParticipant(id);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.kt-del-audience').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (id > 0) void handlers.onDeleteAudience(id);
      });
    });

    const participantsCard = document.querySelector<HTMLElement>('#na-users-participants-card');
    const audienceCard = document.querySelector<HTMLElement>('#na-users-audience-card');
    document.querySelectorAll<HTMLButtonElement>('.na-tab-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll<HTMLButtonElement>('.na-tab-pill').forEach((p) => {
          p.classList.toggle('active', p === pill);
        });
        const mode = pill.dataset.userTab;
        if (participantsCard) {
          participantsCard.hidden = mode === 'audience';
        }
        if (audienceCard) {
          audienceCard.hidden = mode === 'participants';
        }
      });
    });

    const searchInput = document.querySelector<HTMLInputElement>('#admin-users-search');
    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      document
        .querySelectorAll<HTMLTableRowElement>('#na-participants-table tbody tr, #na-audience-table tbody tr')
        .forEach((row) => {
          const haystack = row.dataset.search ?? '';
          row.hidden = q.length > 0 && !haystack.includes(q);
        });
    });
  }

  private buildAdminSiteInfoHtml(dbState: KaryaTechDatabaseState): string {
    return `
      <article class="card na-card">
        <div class="card-header">
          <span>Sunting Info Halaman Utama (site_info)</span>
          <span class="badge badge-primary">Live Edit</span>
        </div>
        <div class="card-body">
          <form id="admin-siteinfo-form" class="kt-form">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Hero Kicker</span>
                <input type="text" name="hero_kicker" required value="${this.escapeHtml(dbState.siteInfo.hero_kicker)}" />
              </label>
              <label class="kt-field">
                <span>Tajuk Hero</span>
                <input type="text" name="hero_title" required value="${this.escapeHtml(dbState.siteInfo.hero_title)}" />
              </label>
              <label class="kt-field">
                <span>Tarikh Acara</span>
                <input type="text" name="event_date" required value="${this.escapeHtml(dbState.siteInfo.event_date)}" />
              </label>
              <label class="kt-field">
                <span>Lokasi Acara</span>
                <input type="text" name="event_venue" required value="${this.escapeHtml(dbState.siteInfo.event_venue)}" />
              </label>
            </div>
            <label class="kt-field kt-field-full">
              <span>Penerangan Hero</span>
              <textarea name="hero_lead" rows="3" required>${this.escapeHtml(dbState.siteInfo.hero_lead)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan MakaKami</span>
              <textarea name="makakami_desc" rows="2" required>${this.escapeHtml(dbState.siteInfo.makakami_desc)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan MOSC</span>
              <textarea name="mosc_desc" rows="2" required>${this.escapeHtml(dbState.siteInfo.mosc_desc)}</textarea>
            </label>
            <label class="kt-field kt-field-full">
              <span>Penerangan Jerung / Pelabur</span>
              <textarea name="jerung_desc" rows="2" required>${this.escapeHtml(dbState.siteInfo.jerung_desc)}</textarea>
            </label>
            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Simpan Info Halaman</button>
              <a class="btn btn-outline-secondary" href="#/">Pratonton Halaman Utama</a>
            </div>
            <div id="admin-siteinfo-result" class="kt-form-result" hidden></div>
          </form>
        </div>
      </article>
    `;
  }

  private bindAdminSiteInfoEvents(handlers: AdminHandlers): void {
    const siteInfoForm = document.querySelector<HTMLFormElement>('#admin-siteinfo-form');
    const siteInfoResult = document.querySelector<HTMLElement>('#admin-siteinfo-result');
    if (siteInfoForm && siteInfoResult) {
      siteInfoForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const raw = Object.fromEntries(new FormData(siteInfoForm).entries());
        await handlers.onSaveSiteInfo({
          hero_kicker: String(raw.hero_kicker ?? ''),
          hero_title: String(raw.hero_title ?? ''),
          hero_lead: String(raw.hero_lead ?? ''),
          event_date: String(raw.event_date ?? ''),
          event_venue: String(raw.event_venue ?? ''),
          makakami_desc: String(raw.makakami_desc ?? ''),
          mosc_desc: String(raw.mosc_desc ?? ''),
          jerung_desc: String(raw.jerung_desc ?? ''),
        });
        siteInfoResult.hidden = false;
        siteInfoResult.textContent = 'Info halaman utama berjaya disimpan!';
      });
    }
  }

  private buildAdminTermHtml(dbState: KaryaTechDatabaseState): string {
    return `
      <article class="card na-card">
        <div class="card-header">
          <span>Senarai Terma &amp; Garis Panduan (guidelines)</span>
          <span class="badge badge-primary">${dbState.guidelines.length} Item</span>
        </div>
        <div class="card-body">
          <div class="kt-table-wrap">
            <table class="kt-table">
              <thead>
                <tr>
                  <th>Susunan</th>
                  <th>Lencana</th>
                  <th>Tajuk</th>
                  <th>Ringkasan</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${dbState.guidelines
                  .map(
                    (g) => `
                  <tr>
                    <td>${g.sort_order}</td>
                    <td><span class="badge badge-primary">${this.escapeHtml(g.badge)}</span></td>
                    <td><strong>${this.escapeHtml(g.title)}</strong></td>
                    <td><small>${this.escapeHtml(g.summary)}</small></td>
                    <td>
                      <button type="button" class="btn btn-outline-secondary btn-sm kt-edit-guideline" data-id="${g.id}">Edit</button>
                      <button type="button" class="btn btn-outline-secondary btn-sm kt-del-guideline" data-id="${g.id}">Padam</button>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </article>

      <article class="card na-card">
        <div class="card-header">
          <span id="admin-guideline-form-title">Tambah Terma / Garis Panduan Baru</span>
          <span class="badge badge-primary">guidelines</span>
        </div>
        <div class="card-body">
          <form id="admin-guideline-form" class="kt-form">
            <input type="hidden" name="id" value="" />
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Lencana (Badge) *</span>
                <input type="text" name="badge" required placeholder="cth: Vibe Coder" />
              </label>
              <label class="kt-field">
                <span>Tajuk Garis Panduan *</span>
                <input type="text" name="title" required placeholder="cth: Kriteria Demo" />
              </label>
              <label class="kt-field">
                <span>Susunan (Sort Order) *</span>
                <input type="number" name="sort_order" required value="${dbState.guidelines.length + 1}" min="1" />
              </label>
            </div>
            <label class="kt-field kt-field-full">
              <span>Kandungan Garis Panduan *</span>
              <textarea name="summary" rows="3" required placeholder="Tulis penerangan garis panduan..."></textarea>
            </label>
            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Simpan / Tambah Garis Panduan</button>
              <button type="button" id="admin-guideline-clear" class="btn btn-outline-secondary">Kosongkan Borang</button>
            </div>
          </form>
        </div>
      </article>
    `;
  }

  private bindAdminTermEvents(
    dbState: KaryaTechDatabaseState,
    handlers: AdminHandlers
  ): void {
    const guidelineForm = document.querySelector<HTMLFormElement>('#admin-guideline-form');
    const guidelineClear = document.querySelector<HTMLButtonElement>('#admin-guideline-clear');
    const formTitle = document.querySelector<HTMLElement>('#admin-guideline-form-title');
    if (!guidelineForm) return;

    document.querySelectorAll<HTMLButtonElement>('.kt-edit-guideline').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const found = dbState.guidelines.find((g) => g.id === id);
        if (!found) return;
        (guidelineForm.elements.namedItem('id') as HTMLInputElement).value = String(found.id);
        (guidelineForm.elements.namedItem('badge') as HTMLInputElement).value = found.badge;
        (guidelineForm.elements.namedItem('title') as HTMLInputElement).value = found.title;
        (guidelineForm.elements.namedItem('sort_order') as HTMLInputElement).value = String(found.sort_order);
        (guidelineForm.elements.namedItem('summary') as HTMLTextAreaElement).value = found.summary;
        if (formTitle) formTitle.textContent = `Sunting Terma / Garis Panduan #${found.id}`;
        guidelineForm.scrollIntoView({ behavior: 'smooth' });
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.kt-del-guideline').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (id > 0) void handlers.onDeleteGuideline(id);
      });
    });

    guidelineClear?.addEventListener('click', () => {
      (guidelineForm.elements.namedItem('id') as HTMLInputElement).value = '';
      guidelineForm.reset();
      if (formTitle) formTitle.textContent = 'Tambah Terma / Garis Panduan Baru';
    });

    guidelineForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const raw = Object.fromEntries(new FormData(guidelineForm).entries());
      const idNum = Number(raw.id);
      await handlers.onSaveGuideline({
        id: Number.isInteger(idNum) && idNum > 0 ? idNum : undefined,
        badge: String(raw.badge ?? ''),
        title: String(raw.title ?? ''),
        summary: String(raw.summary ?? ''),
        sort_order: Number(raw.sort_order ?? 1) || 1,
      });
    });
  }
  public renderFeatures(metadata: AppMetadata): void {
    const modules = [
      {
        layer: 'Routing',
        file: 'src/core/Router.ts + src/routes/web.ts',
        desc: 'Maps hash URLs and dynamic parameters (:id) to controller actions with 404 fallback.',
      },
      {
        layer: 'Controller',
        file: 'src/controllers/HomeController.ts',
        desc: 'Orchestrates async data fetching from SqliteService and delegates rendering to HomeView.',
      },
      {
        layer: 'Model',
        file: 'src/models/RecordModel.ts',
        desc: 'Defines strict TypeScript interfaces (RecordItem, AppMetadata) and runtime schema validators.',
      },
      {
        layer: 'Service',
        file: 'src/services/SqliteService.ts',
        desc: 'Abstracts data access in sample/json/sqlite modes using Promise-based APIs.',
      },
      {
        layer: 'Cryptography',
        file: 'src/core/EncryptionService.ts',
        desc: 'Provides browser Web Crypto API (AES-GCM + PBKDF2) utilities with zero embedded keys.',
      },
      {
        layer: 'View',
        file: 'src/views/HomeView.ts',
        desc: 'Renders responsive HTML templates with strict HTML escaping on all dynamic values.',
      },
    ];

    const content = `
      <div class="page-header">
        <div>
          <h1>Laravel-GIT ${this.escapeHtml(metadata.version)} Architecture</h1>
          <p class="page-subtitle">Modular TypeScript layers modeled after Laravel's MVC workflow.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2">
        ${modules
          .map(
            (mod) => `
          <article class="card">
            <div class="card-header">
              <span class="badge badge-primary">${this.escapeHtml(mod.layer)}</span>
              <code>${this.escapeHtml(mod.file)}</code>
            </div>
            <div class="card-body">
              <h2 class="card-title">${this.escapeHtml(mod.layer)} Layer</h2>
              <p class="card-text">${this.escapeHtml(mod.desc)}</p>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;

    this.renderShell(metadata, '/features', content);
  }

  /**
   * Render the searchable Sample Records Explorer page.
   */
  public renderRecords(
    metadata: AppMetadata,
    records: RecordItem[],
    searchQuery: string,
    onSearch: (nextQuery: string) => void
  ): void {
    const content = `
      <div class="page-header">
        <div>
          <h1>Sample Records Explorer</h1>
          <p class="page-subtitle">
            Showing ${records.length} of ${metadata.totalRecords} validated records in
            <code>${this.escapeHtml(metadata.dataMode)}</code> mode.
          </p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="toolbar">
        <input
          id="record-search-input"
          class="form-control"
          type="search"
          placeholder="Filter by title, category, or tag..."
          value="${this.escapeHtml(searchQuery)}"
          aria-label="Filter sample records"
        />
      </div>

      ${
        records.length === 0
          ? `<div class="alert alert-warning">No sample records matched "<strong>${this.escapeHtml(searchQuery)}</strong>".</div>`
          : `<div class="grid-3">${records.map((r) => this.renderRecordCard(r)).join('')}</div>`
      }
    `;

    this.renderShell(metadata, '/records', content);

    const searchInput = this.root.querySelector<HTMLInputElement>(
      '#record-search-input'
    );
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        onSearch(searchInput.value);
      });
    }
  }

  /**
   * Render a single record detail view.
   */
  public renderRecordDetail(
    metadata: AppMetadata,
    record: RecordItem | null,
    requestedId: string
  ): void {
    const content = record
      ? `
      <nav aria-label="Breadcrumb">
        <ol class="breadcrumb">
          <li><a href="#/">Home</a></li>
          <li aria-hidden="true">/</li>
          <li><a href="#/records">Sample Records</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Record #${record.id}</li>
        </ol>
      </nav>

      <div class="page-header">
        <div>
          <h1>${this.escapeHtml(record.title)}</h1>
          <p class="page-subtitle">Record #${record.id} &middot; Slug: <code>${this.escapeHtml(record.slug)}</code></p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/records">Back to Records</a>
      </div>

      <article class="card">
        <div class="card-header">
          <span class="badge ${record.status === 'encrypted' ? 'badge-warning' : 'badge-success'}">
            ${this.escapeHtml(record.status)}
          </span>
          <span>${this.escapeHtml(record.category)}</span>
        </div>
        <div class="card-body">
          <p>${this.escapeHtml(record.summary)}</p>
          <dl class="meta-grid">
            <div class="meta-item">
              <dt>Version</dt>
              <dd>${this.escapeHtml(record.version)}</dd>
            </div>
            <div class="meta-item">
              <dt>Updated</dt>
              <dd>${this.escapeHtml(record.updatedAt)}</dd>
            </div>
            <div class="meta-item">
              <dt>Encrypted at Rest</dt>
              <dd>${record.encryptedAtRest ? 'Yes (CI Runner)' : 'No'}</dd>
            </div>
            <div class="meta-item">
              <dt>Slug</dt>
              <dd><code>${this.escapeHtml(record.slug)}</code></dd>
            </div>
          </dl>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${record.tags.map((tag) => `<span class="tag">#${this.escapeHtml(tag)}</span>`).join('')}
          </div>
        </div>
      </article>
    `
      : `
      <div class="alert alert-warning">
        Record <strong>#${this.escapeHtml(requestedId)}</strong> was not found.
        <div style="margin-top: 0.75rem;">
          <a class="btn btn-outline-secondary btn-sm" href="#/records">Return to Records</a>
        </div>
      </div>
    `;

    this.renderShell(metadata, '/records', content);
  }

  /**
   * Render the Security & Encrypted SQLite3 Workflow page.
   */
  public renderSecurity(
    metadata: AppMetadata,
    cryptoSupported: boolean,
    handlers: CryptoDemoHandlers
  ): void {
    const content = `
      <div class="page-header">
        <div>
          <h1>Security &amp; Encrypted SQLite3 Boundary</h1>
          <p class="page-subtitle">Strict separation between GitHub Actions Secrets and public GitHub Pages assets.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2 section-block">
        <article class="card">
          <div class="card-header">
            <span class="badge badge-warning">CI/CD Runner Only</span>
            <span>.github/workflows/deploy.yml</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">GitHub Actions Encryption</h2>
            <p class="card-text">
              During deployment, <code>.github/workflows/deploy.yml</code> encrypts any
              <code>.sqlite</code> artifact using a configured <code>GitHub Actions Secret</code>.
              The key never enters source files or the public <code>dist/</code> folder.
            </p>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <span class="badge badge-success">Web Crypto API</span>
            <span>${cryptoSupported ? 'Supported' : 'Unavailable'}</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">Client-Side AES-GCM Sandbox</h2>
            <p class="card-text">
              <code>EncryptionService.ts</code> supports runtime PBKDF2-SHA256 + AES-GCM operations
              in the browser using only user-supplied passphrases.
            </p>
          </div>
        </article>
      </div>

      <section class="section-block">
        <article class="card">
          <div class="card-header">
            <span>Local Web Crypto AES-GCM Verification</span>
            <span>Zero Stored Keys</span>
          </div>
          <div class="card-body">
            <p class="card-text" style="margin-bottom: 1rem;">
              Test client-side encryption locally without storing any key in code.
            </p>
            <form id="crypto-demo-form">
              <div class="form-group">
                <label class="form-label" for="crypto-plaintext">Plaintext payload</label>
                <input
                  id="crypto-plaintext"
                  class="form-control"
                  type="text"
                  value="Laravel-GIT 2027 Sample Payload"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="crypto-passphrase">Temporary passphrase</label>
                <input
                  id="crypto-passphrase"
                  class="form-control"
                  type="password"
                  placeholder="Enter a temporary passphrase..."
                  required
                />
              </div>
              <div class="form-group">
                <button class="btn btn-primary" type="submit">Encrypt &amp; Verify Roundtrip</button>
              </div>
            </form>
            <div class="code-panel" style="margin-top: 1rem;">
              <div class="code-panel-header">
                <span>Verification Output</span>
                <span>AES-GCM</span>
              </div>
              <pre id="crypto-output">Waiting for test input...</pre>
            </div>
          </div>
        </article>
      </section>
    `;

    this.renderShell(metadata, '/security', content);

    const form = this.root.querySelector<HTMLFormElement>('#crypto-demo-form');
    const plaintextEl =
      this.root.querySelector<HTMLInputElement>('#crypto-plaintext');
    const passphraseEl =
      this.root.querySelector<HTMLInputElement>('#crypto-passphrase');
    const outputEl = this.root.querySelector<HTMLElement>('#crypto-output');

    if (form && plaintextEl && passphraseEl && outputEl) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        outputEl.textContent = 'Running AES-GCM roundtrip...';
        try {
          const result = await handlers.onEncryptTest(
            plaintextEl.value,
            passphraseEl.value
          );
          outputEl.textContent = result;
        } catch (err) {
          outputEl.textContent =
            err instanceof Error ? err.message : 'Encryption check failed.';
        }
      });
    }
  }

  /**
   * Render a 404 Not Found page.
   */
  public renderNotFound(metadata: AppMetadata, path: string): void {
    const content = `
      <div class="alert alert-danger">
        <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">404 &mdash; Route Not Found</h1>
        <p>No route registered for <code>#${this.escapeHtml(path)}</code>.</p>
        <a class="btn btn-primary btn-sm" href="#/">Kembali ke ${this.escapeHtml(metadata.appName)} ${this.escapeHtml(metadata.version)}</a>
      </div>
    `;

    this.renderShell(metadata, '', content);
  }

  private renderRecordCard(record: RecordItem): string {
    const statusClass =
      record.status === 'encrypted' ? 'badge-warning' : 'badge-success';

    return `
      <article class="card">
        <div class="card-header">
          <span class="badge ${statusClass}">${this.escapeHtml(record.status)}</span>
          <span>${this.escapeHtml(record.category)}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">
            <a href="#/records/${record.id}">${this.escapeHtml(record.title)}</a>
          </h3>
          <p class="card-text">${this.escapeHtml(record.summary)}</p>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${record.tags.map((tag) => `<span class="tag">#${this.escapeHtml(tag)}</span>`).join('')}
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records/${record.id}">Details</a>
        </div>
      </article>
    `;
  }

  private renderShell(
    metadata: AppMetadata,
    activeRoute: string,
    bodyHtml: string
  ): void {
    document.documentElement.setAttribute(
      'data-mobile-nav',
      metadata.mobileNavMode
    );

    if (!this.shellMounted || !this.root.querySelector('#page-content')) {
      this.root.innerHTML = `
        <header class="site-navbar">
          <nav class="container navbar-inner" aria-label="Primary navigation">
            <a class="navbar-brand" href="#/">
              <span class="brand-logo-wrap">
                <img
                  class="brand-logo"
                  src="${laravelLogoUrl}"
                  alt=""
                  width="1118"
                  height="790"
                />
              </span>
              <span id="brand-name">${this.escapeHtml(metadata.appName)}</span>
              <span class="brand-version" id="brand-version">${this.escapeHtml(metadata.version)}</span>
            </a>

            <div class="navbar-controls">
              <button
                id="theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
              <button
                id="nav-toggler"
                class="navbar-toggler"
                type="button"
                aria-controls="primary-nav-collapse"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span class="burger-icon" aria-hidden="true">
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                </span>
              </button>
            </div>

            <div id="primary-nav-collapse" class="navbar-collapse">
              <div class="navbar-collapse-inner">
                <ul class="navbar-nav">
                  ${NAV_ITEMS.map(
                    (item) => `
                    <li class="nav-item">
                      <a
                        class="nav-link"
                        data-route="${this.escapeHtml(item.path)}"
                        href="#${item.path}"
                      >${this.escapeHtml(item.label)}</a>
                    </li>
                  `
                  ).join('')}
                </ul>
              </div>
            </div>
          </nav>
        </header>

        <main class="site-main">
          <div class="container" id="page-content"></div>
        </main>

        <footer class="site-footer">
          <div class="container footer-inner">
            <span id="footer-brand">${this.escapeHtml(metadata.appName)} ${this.escapeHtml(metadata.version)} &middot; Pentas Vibe Coder Malaysia</span>
            <span id="footer-meta">Rakan Strategik: MakaKami &middot; MOSC &middot; Pemain Industri</span>
          </div>
        </footer>

        <nav class="bottom-nav-bar" aria-label="Bottom navigation">
          <ul class="bottom-nav-list">
            ${NAV_ITEMS.map(
              (item) => `
              <li>
                <a
                  class="bottom-nav-link"
                  data-route="${this.escapeHtml(item.path)}"
                  href="#${item.path}"
                >
                  ${item.iconSvg}
                  <span class="bottom-nav-label">${this.escapeHtml(item.shortLabel)}</span>
                </a>
              </li>
            `
            ).join('')}
          </ul>
        </nav>
      `;

      this.shellMounted = true;
      this.bindShellEvents();
      this.syncThemeToggleButton();
    }

    const pageContent = this.root.querySelector<HTMLElement>('#page-content');
    if (pageContent) {
      pageContent.innerHTML = bodyHtml;
    }

    const brandName = this.root.querySelector<HTMLElement>('#brand-name');
    const brandVersion = this.root.querySelector<HTMLElement>('#brand-version');
    const footerBrand = this.root.querySelector<HTMLElement>('#footer-brand');
    const footerMeta = this.root.querySelector<HTMLElement>('#footer-meta');
    if (brandName) brandName.textContent = metadata.appName;
    if (brandVersion) brandVersion.textContent = metadata.version;
    if (footerBrand) {
      footerBrand.textContent = `${metadata.appName} ${metadata.version} · Static Serverless MVC`;
    }
    if (footerMeta) {
      footerMeta.textContent = `Data Mode: ${metadata.dataMode} · Zero Hardcoded Secrets`;
    }

    const links = this.root.querySelectorAll<HTMLAnchorElement>(
      '.nav-link, .bottom-nav-link'
    );
    links.forEach((link) => {
      const route = link.dataset.route ?? '';
      if (route === activeRoute) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    this.setMobileNavOpen(false);
  }

  private bindShellEvents(): void {
    const themeButton = this.root.querySelector<HTMLButtonElement>('#theme-toggle');
    if (themeButton) {
      themeButton.addEventListener('click', () => {
        const nextTheme: ThemeMode =
          this.getCurrentTheme() === 'dark' ? 'light' : 'dark';
        this.applyTheme(nextTheme, true);
      });
    }

    const toggler = this.root.querySelector<HTMLButtonElement>('#nav-toggler');
    if (toggler) {
      toggler.addEventListener('click', () => {
        this.setMobileNavOpen(!this.isMobileNavOpen);
      });
    }

    const navLinks = this.root.querySelectorAll<HTMLAnchorElement>('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        this.setMobileNavOpen(false);
      });
    });

    if (!this.globalListenersAttached) {
      this.globalListenersAttached = true;

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.isMobileNavOpen) {
          this.setMobileNavOpen(false);
          this.root.querySelector<HTMLButtonElement>('#nav-toggler')?.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (!this.isMobileNavOpen) {
          return;
        }
        const navbar = this.root.querySelector('.site-navbar');
        if (navbar && event.target instanceof Node && !navbar.contains(event.target)) {
          this.setMobileNavOpen(false);
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 768 && this.isMobileNavOpen) {
          this.setMobileNavOpen(false);
        }
      });
    }
  }

  private setMobileNavOpen(open: boolean): void {
    this.isMobileNavOpen = open;
    const collapse = this.root.querySelector<HTMLElement>('#primary-nav-collapse');
    const toggler = this.root.querySelector<HTMLButtonElement>('#nav-toggler');
    if (collapse) {
      collapse.classList.toggle('is-open', open);
    }
    if (toggler) {
      toggler.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  private readSavedTheme(): ThemeMode {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  }

  private getCurrentTheme(): ThemeMode {
    return document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light';
  }

  private applyTheme(theme: ThemeMode, persist: boolean): void {
    document.documentElement.setAttribute('data-theme', theme);
    const themeMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#212529' : '#f8f9fa');
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage write failures in restricted browsing contexts.
      }
    }
    this.syncThemeToggleButton();
  }

  private syncThemeToggleButton(): void {
    const themeButtons = this.root.querySelectorAll<HTMLButtonElement>(
      '#theme-toggle, #na-theme-toggle'
    );
    if (themeButtons.length === 0) {
      return;
    }

    const isDark = this.getCurrentTheme() === 'dark';
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeButtons.forEach((themeButton) => {
      themeButton.innerHTML = isDark ? SUN_ICON_SVG : MOON_ICON_SVG;
      themeButton.setAttribute('aria-label', label);
      themeButton.setAttribute('title', label);
      themeButton.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  /**
   * Escape HTML special characters to prevent XSS injection.
   */
  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
