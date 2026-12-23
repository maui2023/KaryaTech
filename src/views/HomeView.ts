import laravelHeroUrl from '../assets/laravel-hero.gif';
import brandLogoUrl from '../assets/logo.png';
import logoWithTextUrl from '../assets/logo-with-text.jpg';
import whatsappQrUrl from '../assets/QR.png';
import {
  type AdminUser,
  type AppMetadata,
  type AudienceSubmission,
  type GoogleSheetIntegration,
  type GuidelineItem,
  type KaryaTechDatabaseState,
  type ParticipantSubmission,
  type RecordItem,
  type RsvpEventItem,
  type RsvpEventsResponse,
  type RsvpLanguage,
  type SiteInfo,
  type StoryItem,
} from '../models/RecordModel';
import { type PwaInstallService } from '../services/PwaInstallService';
import {
  type AdminUnlockResult,
  type VaultAvailability,
} from '../services/SqliteService';

export interface CryptoDemoHandlers {
  onEncryptTest: (plaintext: string, passphrase: string) => Promise<string>;
}

export type AdminSection =
  | 'dashboard'
  | 'users'
  | 'site-info'
  | 'term'
  | 'admins'
  | 'settings';

export interface AdminLoginHandlers {
  onUnlockLogin: (params: {
    username: string;
    password: string;
  }) => Promise<AdminUnlockResult>;
  onInitializeVault: (params: {
    username: string;
    password: string;
  }) => Promise<AdminUnlockResult>;
}

export interface AdminHandlers {
  rsvpPortalUrl: string;
  rsvpApiUrl: string;
  rsvpApiKey: string;
  onLogout: () => void;
  onTestRsvpApi: () => Promise<RsvpEventsResponse>;
  onSaveRsvpApiKey: (apiKey: string) => Promise<void>;
  onFetchPublicRsvpExport: (apiKey: string) => Promise<RsvpEventsResponse>;
  onSaveSiteInfo: (info: SiteInfo) => Promise<void>;
  onSaveGuideline: (
    item: Omit<GuidelineItem, 'id' | 'updated_at'> & { id?: number }
  ) => Promise<void>;
  onDeleteGuideline: (id: number) => Promise<void>;
  onDeleteParticipant: (id: number) => Promise<void>;
  onDeleteAudience: (id: number) => Promise<void>;
  onCreateAdmin: (input: {
    username: string;
    display_name: string;
    password: string;
    role: 'superadmin' | 'admin';
  }) => Promise<void>;
  onResetAdminPassword: (id: number, newPassword: string) => Promise<void>;
  onToggleAdminActive: (id: number) => Promise<void>;
  onDeleteAdmin: (id: number) => Promise<void>;
  onDownloadEncryptedVault: (passphrase?: string) => Promise<Uint8Array>;
  onImportEncryptedVault: (vaultBytes: Uint8Array, passphrase: string) => Promise<void>;
  onChangeDbPassphrase: (currentPassphrase: string, newPassphrase: string) => Promise<void>;
  onExportEncrypted: (passphrase: string) => Promise<string>;
  onImportEncrypted: (rawPayload: string, passphrase: string) => Promise<void>;
  onSaveGoogleSheetIntegration: (
    next: Omit<GoogleSheetIntegration, 'last_synced_at'>
  ) => Promise<void>;
  onSyncGoogleSheets: () => Promise<{ addedParticipants: number; addedAudience: number }>;
  onClearLocalVault: () => Promise<void>;
}

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'karyatech-theme';
const LANG_STORAGE_KEY = 'kt_lang';

interface PipelinePhaseContent {
  num: string;
  time: string;
  badge: string;
  title: string;
  sub: string;
  shortTitle: string;
  shortDesc: string;
  summary: string;
  gate: string;
  activity: string;
  mosc: string;
  deliverable: string;
}

const PIPELINE_PHASES: Record<RsvpLanguage, readonly PipelinePhaseContent[]> = {
  my: [
    {
      num: 'FASA 01',
      time: 'Minggu 1–4',
      badge: 'FASA 01 // VIBE SPRINT',
      title: 'Inkubasi & Validasi Pantas',
      sub: 'Vibe Sprint',
      shortTitle: '01 // Vibe Sprint (Minggu 1–4)',
      shortDesc: 'Prototaip berfungsi (MVP v0.1) dengan boilerplate & pelesenan MOSC.',
      summary:
        'Pembangunan pantas menggunakan AI (Cursor, Claude, Windsurf) dan integrasi IoT (ESP32, Raspberry Pi) bagi membuktikan kebolehgunaan sebenar.',
      gate: 'STATUS: MVP v0.1',
      activity:
        'Build-a-thon hujung minggu, sesi code-along AI (Cursor, Claude, Windsurf, dsb.), dan bengkel integrasi perkakasan/IoT (ESP32, Raspberry Pi).',
      mosc:
        'Menyediakan repositori kod sumber terbuka (open-source boilerplate), garis panduan pelesenan perisian (MIT, Apache 2.0), dan semakan seni bina asas agar kod AI tidak rapuh.',
      deliverable:
        'Prototaip berfungsi (MVP v0.1) yang boleh didemonstrasikan secara langsung dan repositori GitHub yang tersusun.',
    },
    {
      num: 'FASA 02',
      time: 'Bulan 2',
      badge: 'FASA 02 // TECH HARDENING',
      title: 'Pematangan & Penilaian Teknikal',
      sub: 'Tech Hardening',
      shortTitle: '02 // Tech Hardening (Bulan 2)',
      shortDesc: 'Audit keselamatan, kos BOM & sandboxing bersama panel teknikal MOSC.',
      summary:
        'Audit keselamatan kod, pengoptimuman kos BOM perkakasan, UAT komuniti, dan sandboxing bersama panel teknikal MOSC & mentor industri.',
      gate: 'STATUS: MVP v1.0',
      activity:
        'Audit keselamatan kod, pengoptimuman kos BOM (Bill of Materials) untuk produk IoT/hardware, dan ujian pengguna (UAT) dalam komuniti.',
      mosc:
        'MOSC & mentor industri menyaring projek berpotensi tinggi melalui panel teknikal dan menyediakan sandboxing (persekitaran ujian pelayan atau makmal perkakasan).',
      deliverable:
        'MVP v1.0 yang stabil, dokumentasi teknikal lengkap, dan video demo berdurasi 3 minit.',
    },
    {
      num: 'FASA 03',
      time: 'Bulan 3',
      badge: 'FASA 03 // ECOSYSTEM MATCHING',
      title: 'Penjajaran Pasaran & Pemadanan',
      sub: 'Ecosystem Matching',
      shortTitle: '03 // Ecosystem Matching (Bulan 3)',
      shortDesc: 'Pemadanan Trek A (Demo Day CTO) atau Trek B (Penyelidik PI Universiti).',
      summary:
        'Projek yang lulus Fasa 2 disalurkan ke Trek A (Industri) untuk Demo Day Tertutup bersama CTO, atau Trek B (R&D) untuk pemadanan Principal Investigator (PI) universiti.',
      gate: 'STATUS: GATEKEEPING LULUS',
      activity:
        'Pengasingan projek yang lulus Fasa 2 kepada Trek A (Industri: SaaS/automasi/IoT) atau Trek B (R&D: deep tech/perubatan/pertanian pintar).',
      mosc:
        'Menguruskan Demo Day Tertutup bersama CTO & pasukan perolehan industri, serta Sesi Pemadanan Penyelidik (Principal Investigator) bersama universiti & agensi geran (CRADLE, MDEC, MOSTI).',
      deliverable:
        'Pembentangan langsung (live demo) kepada pembeli industri atau kertas konsep bersama PI universiti.',
    },
    {
      num: 'FASA 04',
      time: 'Bulan 4+',
      badge: 'FASA 04 // KOMERSIALISASI',
      title: 'Realisasi & Komersialisasi',
      sub: 'Commercialization',
      shortTitle: '04 // Realisasi & Komersialisasi (Bulan 4+)',
      shortDesc: 'IP Buyout, pelesenan white-label, acqui-hire, atau geran TRL 6–7.',
      summary:
        'Penutupan perjanjian IP Buyout, pelesenan white-label, acqui-hire, atau permohonan geran pra-pengkomersialan untuk melonjakkan TRL 3–4 ke TRL 6–7.',
      gate: 'STATUS: KOMERSIAL / TRL 6–7',
      activity:
        'Penutupan perjanjian pengambilalihan IP, pelesenan white-label, penyerapan bakat (acqui-hire), atau permohonan geran pra-pengkomersialan.',
      mosc:
        'Memastikan pematuhan IP & lesen kekal telus semasa peralihan kepada syarikat korporat atau akses makmal pensijilan (SIRIM, fabrikasi PCB, ladang ujian).',
      deliverable:
        'Pulangan kewangan (IP Buyout / Royalti) atau kenaikan tahap TRL 3–4 ke TRL 6–7 dengan sokongan geran.',
    },
  ],
  en: [
    {
      num: 'PHASE 01',
      time: 'Weeks 1–4',
      badge: 'PHASE 01 // VIBE SPRINT',
      title: 'Rapid Incubation & Validation',
      sub: 'Vibe Sprint',
      shortTitle: '01 // Vibe Sprint (Weeks 1–4)',
      shortDesc: 'Working prototype (MVP v0.1) with MOSC boilerplate & licensing.',
      summary:
        'Rapid AI-assisted builds (Cursor, Claude, Windsurf) and IoT integration (ESP32, Raspberry Pi) to prove real-world usability.',
      gate: 'STATUS: MVP v0.1',
      activity:
        'Weekend build-a-thons, AI code-along sessions (Cursor, Claude, Windsurf, etc.), and hardware/IoT integration workshops (ESP32, Raspberry Pi).',
      mosc:
        'Provides open-source boilerplate repositories, software licensing guidelines (MIT, Apache 2.0), and foundational architecture reviews so AI-assisted code stays resilient.',
      deliverable:
        'A live-demonstrable working prototype (MVP v0.1) and a well-structured GitHub repository.',
    },
    {
      num: 'PHASE 02',
      time: 'Month 2',
      badge: 'PHASE 02 // TECH HARDENING',
      title: 'Tech Hardening & Assessment',
      sub: 'Tech Hardening',
      shortTitle: '02 // Tech Hardening (Month 2)',
      shortDesc: 'Security audit, BOM cost optimization & sandboxing with MOSC technical panel.',
      summary:
        'Code security audits, BOM cost optimization, community UAT, and sandboxing with the MOSC technical panel & industry mentors.',
      gate: 'STATUS: MVP v1.0',
      activity:
        'Code security audits, BOM (Bill of Materials) cost optimization for IoT/hardware products, and community user acceptance testing (UAT).',
      mosc:
        'MOSC & industry mentors screen high-potential projects via a technical panel and provide sandboxing (server testbeds or hardware labs).',
      deliverable:
        'A stable MVP v1.0, complete technical documentation, and a 3-minute demo video.',
    },
    {
      num: 'PHASE 03',
      time: 'Month 3',
      badge: 'PHASE 03 // ECOSYSTEM MATCHING',
      title: 'Market Alignment & Matching',
      sub: 'Ecosystem Matching',
      shortTitle: '03 // Ecosystem Matching (Month 3)',
      shortDesc: 'Matching to Track A (CTO Demo Day) or Track B (University PI Researchers).',
      summary:
        'Phase 2 graduates are routed to Track A (Industry) for Closed Demo Day with CTOs, or Track B (R&D) for university Principal Investigator (PI) matching.',
      gate: 'STATUS: GATEKEEPING PASSED',
      activity:
        'Routing Phase 2 graduates into Track A (Industry: SaaS/automation/IoT) or Track B (R&D: deep tech/medtech/smart agriculture).',
      mosc:
        'Organizes Closed Demo Days with CTOs & corporate procurement teams, plus Principal Investigator (PI) matching sessions with universities & grant agencies (CRADLE, MDEC, MOSTI).',
      deliverable:
        'Live demo presentation to industry buyers or a joint concept paper with a university PI.',
    },
    {
      num: 'PHASE 04',
      time: 'Month 4+',
      badge: 'PHASE 04 // COMMERCIALIZATION',
      title: 'Realization & Commercialization',
      sub: 'Commercialization',
      shortTitle: '04 // Realization & Commercialization (Month 4+)',
      shortDesc: 'IP Buyout, white-label licensing, acqui-hire, or TRL 6–7 grants.',
      summary:
        'Closing IP Buyout agreements, white-label licensing, acqui-hire, or pre-commercialization grants to advance from TRL 3–4 to TRL 6–7.',
      gate: 'STATUS: COMMERCIAL / TRL 6–7',
      activity:
        'Closing IP acquisition deals, white-label licensing, talent absorption (acqui-hire), or pre-commercialization grant applications.',
      mosc:
        'Ensures transparent IP & license compliance during corporate handover or certification lab access (SIRIM testing, PCB fabrication, testbeds).',
      deliverable:
        'Financial returns (IP Buyout / Royalties) or progression from TRL 3–4 to TRL 6–7 with grant backing.',
    },
  ],
};

const MALAYSIA_FLAG_SVG = `
  <svg viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="28" height="28" fill="#ffffff" />
    <rect y="0" width="28" height="2" fill="#cc0001" />
    <rect y="4" width="28" height="2" fill="#cc0001" />
    <rect y="8" width="28" height="2" fill="#cc0001" />
    <rect y="12" width="28" height="2" fill="#cc0001" />
    <rect y="16" width="28" height="2" fill="#cc0001" />
    <rect y="20" width="28" height="2" fill="#cc0001" />
    <rect y="24" width="28" height="2" fill="#cc0001" />
    <rect x="0" y="0" width="15" height="16" fill="#010066" />
    <path d="M7.6 3.5a4.6 4.6 0 1 0 0 9 3.7 3.7 0 1 1 0-9z" fill="#ffcc00" />
    <polygon points="10.4,5.1 10.9,6.7 12.2,5.6 11.4,7.1 13.0,7.2 11.5,8.0 12.6,9.2 11.0,8.7 11.1,10.3 10.1,9.0 9.1,10.3 9.2,8.7 7.6,9.2 8.7,8.0 7.2,7.2 8.8,7.1 8.0,5.6 9.3,6.7" fill="#ffcc00" />
  </svg>
`;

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
    path: '/events',
    label: 'Events',
    shortLabel: 'Events',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z"/>
      </svg>
    `,
  },
  {
    path: '/stories',
    label: 'Stories',
    shortLabel: 'Stories',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783"/>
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
  {
    section: 'admins',
    label: 'Akaun Admin',
    breadcrumb: 'Pengurusan Admin (admins)',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/>
      </svg>
    `,
  },
  {
    section: 'settings',
    label: 'Settings',
    breadcrumb: 'Settings & Vault',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0"/>
        <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z"/>
      </svg>
    `,
  },
];

/**
 * View layer responsible for rendering XSS-safe HTML templates for KaryaTech.
 */
export class HomeView {
  private readonly root: HTMLElement;
  private readonly pwaInstallService: PwaInstallService | null;
  private pwaUnsubscribe: (() => void) | null = null;
  private isMobileNavOpen = false;
  private isAdminSidebarCollapsed = false;
  private isAdminMobileSidebarOpen = false;
  private adminHandlers: AdminHandlers | null = null;
  private shellMounted = false;
  private globalListenersAttached = false;

  constructor(root: HTMLElement, pwaInstallService: PwaInstallService | null = null) {
    this.root = root;
    this.pwaInstallService = pwaInstallService;
    this.applyTheme(this.readSavedTheme(), false);
  }

  public getLanguage(): RsvpLanguage {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'my';
    } catch {
      return 'my';
    }
  }

  private setLanguage(lang: RsvpLanguage): void {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures
    }
    document.documentElement.lang = lang === 'en' ? 'en' : 'ms';
  }

  /**
   * Render the KaryaTech Vibe-to-Value Pipeline Landing Page (Laravel-Git MVC shell).
   */
  public renderLanding(
    metadata: AppMetadata,
    records: RecordItem[],
    siteInfo: SiteInfo,
    rsvpSnapshot: RsvpEventsResponse | null = null,
    rsvpPortalUrl: string = 'https://karyatechmy.github.io/RSVP'
  ): void {
    const lang = this.getLanguage();
    const isEn = lang === 'en';
    const phases = PIPELINE_PHASES[lang];
    const previewRecords = records.slice(0, 3);
    const firstPhase = phases[0];

    const content = `
      <section class="hero-panel kt-hero-v2">
        <div>
          <span class="hero-kicker mono">
            ${this.escapeHtml(siteInfo.hero_kicker)}
          </span>
          <h1 class="hero-title">
            ${
              isEn
                ? 'From <span class="kt-text-royal">Vibe Coding</span> to <span class="kt-text-underline">Industry Assets</span> &amp; R&amp;D Grants.'
                : 'Dari <span class="kt-text-royal">Vibe Coding</span> ke <span class="kt-text-underline">Aset Industri</span> &amp; Geran R&amp;D.'
            }
          </h1>
          <p class="hero-lead">
            ${this.escapeHtml(
              isEn
                ? 'KaryaTech structures community AI, SaaS, and IoT hardware projects through a disciplined 4-Phase framework—turning rapid prototypes into battle-tested assets for industry acquisition (M&A) or university & government pre-commercialization grants.'
                : siteInfo.hero_lead
            )}
          </p>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#pipeline-section">${isEn ? 'Explore 4-Phase Pipeline' : 'Teroka Pipeline 4 Fasa'}</a>
            <a class="btn btn-outline-secondary" href="#/events">${isEn ? 'Live RSVP Events' : 'Acara RSVP Langsung'}</a>
            <a class="btn btn-outline-secondary" href="#/daftar-peserta">${isEn ? 'Register Product' : 'Daftar Peserta'}</a>
          </div>
          <dl class="kt-telemetry-strip" aria-label="Metrik Teras KaryaTech">
            <div>
              <dt class="mono">${isEn ? 'STRUCTURE' : 'STRUKTUR'}</dt>
              <dd>${isEn ? '4 Controlled Phases' : '4 Fasa Terkawal'}</dd>
            </div>
            <div>
              <dt class="mono">${isEn ? 'COMMERCIAL PATH' : 'LALUAN KOMERSIAL'}</dt>
              <dd>${isEn ? '2 Tracks (Industry & R&D)' : '2 Trek (Industri & R&D)'}</dd>
            </div>
            <div>
              <dt class="mono">${isEn ? 'READINESS LEVEL' : 'TAHAP KESEDIAAN'}</dt>
              <dd>TRL 3–4 &rarr; TRL 6–7</dd>
            </div>
            <div>
              <dt class="mono">${isEn ? 'GOVERNANCE' : 'TADBIR URUS'}</dt>
              <dd>${isEn ? 'MOSC IP & License Audit' : 'Audit IP & Lesen MOSC'}</dd>
            </div>
          </dl>
        </div>

        <figure class="hero-media">
          <img
            class="hero-banner-img"
            src="${laravelHeroUrl}"
            alt="KaryaTech Laravel-Git Vibe-to-Value Pipeline"
            width="1280"
            height="720"
          />
          <figcaption class="kt-hero-caption mono">
            LARAVEL-GIT MVC &middot; DIRECT API: KARYATECHMY.GITHUB.IO/RSVP
          </figcaption>
        </figure>
      </section>

      <section class="section-block" id="pipeline-section">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">01 // VIBE-TO-VALUE PIPELINE</span>
            <h2>${isEn ? '4-Phase Product Empowerment Framework' : 'Rangka Kerja Pemerkasaan Produk 4 Fasa'}</h2>
            <p class="page-subtitle">
              ${
                isEn
                  ? 'Each project is systematically guided from AI-assisted code to technology assets passing technical, security, and IP reviews.'
                  : 'Setiap projek dibimbing secara sistematik daripada kod berbantukan AI kepada aset teknologi yang melepasi semakan teknikal, keselamatan, dan pemilikan IP.'
              }
            </p>
          </div>
          <div class="kt-lang-pill" role="group" aria-label="Pilihan Bahasa">
            <button type="button" class="btn btn-sm ${lang === 'my' ? 'btn-primary' : 'btn-outline-secondary'}" data-kt-lang="my">BM</button>
            <button type="button" class="btn btn-sm ${lang === 'en' ? 'btn-primary' : 'btn-outline-secondary'}" data-kt-lang="en">EN</button>
          </div>
        </div>

        <div class="kt-pipeline-grid" role="tablist" aria-label="Pilih Fasa Pipeline">
          ${phases
            .map(
              (p, idx) => `
            <article class="card kt-phase-card ${idx === 0 ? 'is-active' : ''}" role="tab" tabindex="0" aria-selected="${idx === 0 ? 'true' : 'false'}" data-phase-idx="${idx}">
              <div class="card-header">
                <span class="mono kt-phase-num">${this.escapeHtml(p.num)}</span>
                <span class="badge badge-primary">${this.escapeHtml(p.time)}</span>
              </div>
              <div class="card-body">
                <h3 class="card-title">${this.escapeHtml(p.title)}</h3>
                <p class="kt-phase-sub"><em>${this.escapeHtml(p.sub)}</em></p>
                <p class="card-text">${this.escapeHtml(p.summary)}</p>
              </div>
              <div class="card-footer">
                <span class="mono kt-phase-gate">${this.escapeHtml(p.gate)}</span>
              </div>
            </article>
          `
            )
            .join('')}
        </div>

        <article class="card kt-phase-inspector" aria-live="polite">
          <div class="card-header">
            <span class="mono" id="kt-ins-badge">${this.escapeHtml(firstPhase?.badge ?? '')}</span>
            <span class="badge badge-success" id="kt-ins-gate">${this.escapeHtml(firstPhase?.gate ?? '')}</span>
          </div>
          <div class="card-body">
            <h3 class="card-title" id="kt-ins-title">${this.escapeHtml(firstPhase?.title ?? '')}</h3>
            <div class="grid-3 kt-inspector-cols">
              <div>
                <h4 class="mono kt-ins-label">${isEn ? 'CORE ACTIVITY' : 'AKTIVITI UTAMA'}</h4>
                <p class="card-text" id="kt-ins-activity">${this.escapeHtml(firstPhase?.activity ?? '')}</p>
              </div>
              <div>
                <h4 class="mono kt-ins-label">${isEn ? 'MOSC & INDUSTRY ROLE' : 'PERANAN MOSC & INDUSTRI'}</h4>
                <p class="card-text" id="kt-ins-mosc">${this.escapeHtml(firstPhase?.mosc ?? '')}</p>
              </div>
              <div>
                <h4 class="mono kt-ins-label">${isEn ? 'DELIVERABLE' : 'HASIL (DELIVERABLE)'}</h4>
                <p class="card-text" id="kt-ins-deliverable">${this.escapeHtml(firstPhase?.deliverable ?? '')}</p>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section class="section-block" id="segments-section">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">MEET &amp; GRILL // ${isEn ? 'NEW SEGMENTATION' : 'SEGMENTASI BAHARU'}</span>
            <h2>${isEn ? 'Meet & Grill Segments & Developer Slot' : '3 Segmen Baharu Meet & Grill + Slot Khas Developer'}</h2>
            <p class="page-subtitle">
              ${
                isEn
                  ? 'Our core mission: embedding Tech, AI & STEM culture across the industry. Bigger slot, bigger audience, and hopefully a bigger space.'
                  : 'Misi asas kami: membudayakan Tech, AI & STEM kepada industri. Lebih banyak slot, audiens lebih besar, dan insya-Allah ruang lebih luas.'
              }
            </p>
          </div>
          <span class="badge badge-warning kt-jan-badge">
            ${isEn ? 'Presenter Slots: Opening Jan 2027' : 'Slot Presenter: Dibuka Jan 2027'}
          </span>
        </div>

        <div class="grid-3 kt-segments-grid">
          <article class="card kt-segment-card kt-seg-a">
            <div class="card-header">
              <span class="mono">SEGMENT A</span>
              <span class="badge badge-primary">SME &amp; Startup</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">SME &amp; Startup</h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'Business solutions, SaaS, operational automation, and market-ready products built to solve real SME and enterprise challenges.'
                    : 'Solusi perniagaan, SaaS, automasi operasi, dan produk sedia pasaran untuk menyelesaikan masalah sebenar usahawan &amp; industri.'
                }
              </p>
            </div>
          </article>

          <article class="card kt-segment-card kt-seg-b">
            <div class="card-header">
              <span class="mono">SEGMENT B</span>
              <span class="badge badge-info">Tech &amp; IoT</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Tech &amp; IoT</h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'Hardware prototypes, embedded systems (ESP32/Raspberry Pi), applied AI, engineering tools, and industrial IoT integration.'
                    : 'Perkakasan, sistem terbenam (ESP32/Raspberry Pi), AI teknikal, kejuruteraan, dan integrasi IoT untuk kegunaan industri.'
                }
              </p>
            </div>
          </article>

          <article class="card kt-segment-card kt-seg-c">
            <div class="card-header">
              <span class="mono">SEGMENT C</span>
              <span class="badge badge-success">Student IPT &amp; Kids</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Student IPT &amp; Kids</h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'University, polytechnic, and school projects spotlighting early exposure to AI, coding, and STEM—evaluated separately for learning & creativity.'
                    : 'Projek pelajar IPT, politeknik &amp; sekolah bagi pendedahan awal AI, koding dan STEM—disaring khusus mengikut tahap pembelajaran &amp; kreativiti.'
                }
              </p>
            </div>
          </article>
        </div>

        <article class="card kt-dev-slot-banner">
          <div class="card-body kt-dev-slot-inner">
            <div>
              <span class="badge badge-primary mono" style="margin-bottom: 0.4rem;">
                ${isEn ? 'OPEN TO SENIOR TECH' : 'ATAS PERMINTAAN SENIOR TECH'}
              </span>
              <h3 class="card-title" style="margin-bottom: 0.25rem;">
                ${isEn ? 'Dedicated Developer & Senior Tech Slot Now Open' : 'Slot Khas Developer Kini Diterima — Tidak Terhad Kepada Newbie Vibe Coder'}
              </h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'Experienced developers and engineers are welcome to present system architecture, technical deep dives, or open-source work within Segment A or B.'
                    : 'Pembangun berpengalaman &amp; Senior Tech dialu-alukan menyertai pentas untuk berkongsi seni bina sistem, deep dive teknikal, atau projek open source dalam Segmen A atau B.'
                }
              </p>
            </div>
            <div class="btn-group-row">
              <a class="btn btn-primary btn-sm" href="#/daftar-peserta">${isEn ? 'Register Presenter (Jan 2027)' : 'Daftar Presenter (Jan 2027)'}</a>
              <a class="btn btn-outline-secondary btn-sm" href="#/garis-panduan">${isEn ? 'Read Segment Policy' : 'Polisi Segmen'}</a>
            </div>
          </div>
        </article>
      </section>

      <section class="section-block" id="tracks-section">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">02 // DUAL COMMERCIAL TRACKS</span>
            <h2>${isEn ? 'Two High-Impact Pathway Tracks' : 'Dua Trek Laluan Berimpak Tinggi'}</h2>
            <p class="page-subtitle">
              ${
                isEn
                  ? 'Graduates of Phase 2 technical screening are routed directly to industry acquisition or grant-backed R&D maturation.'
                  : 'Projek yang lulus saringan teknikal Fasa 2 disalurkan mengikut kesesuaian pasaran—sama ada terus ke perolehan industri atau pematangan R&D berteraskan geran.'
              }
            </p>
          </div>
          <div class="btn-group-row" role="group" aria-label="Tapis Trek">
            <button type="button" class="btn btn-sm btn-primary" data-track-filter="all">${isEn ? 'Compare Both' : 'Semua Trek'}</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-track-filter="a">${isEn ? 'Track A: Industry' : 'Trek A: Industri'}</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-track-filter="b">${isEn ? 'Track B: R&D' : 'Trek B: R&D & Geran'}</button>
          </div>
        </div>

        <div class="kt-tracks-grid">
          <article class="card kt-track-card kt-track-a" data-track="a">
            <div class="card-header">
              <span class="mono">TREK A // ${isEn ? 'INDUSTRY PATH' : 'LALUAN INDUSTRI'}</span>
              <span class="badge badge-primary">M&amp;A / Licensing</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${isEn ? 'M&A, Procurement & Licensing' : 'M&A, Perolehan & Pelesenan'}</h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'Designed for SaaS, automation, and commercial IoT solutions ready to reduce operational costs or increase enterprise revenue.'
                    : 'Direka untuk penyelesaian SaaS, automasi, dan IoT komersial yang sedia menjimatkan kos operasi atau meningkatkan hasil korporat.'
                }
              </p>
              <ul class="kt-track-list">
                <li><strong>IP Buyout:</strong> ${isEn ? 'Lump-sum acquisition of code or hardware ownership.' : 'Pengambilalihan penuh kod atau reka bentuk perkakasan secara sekaligus.'}</li>
                <li><strong>${isEn ? 'Licensing & Royalties:' : 'Pelesenan & Royalti:'}</strong> ${isEn ? 'White-label deployment with recurring fees.' : 'Pemasangan white-label dengan fi pelesenan berulang.'}</li>
                <li><strong>Acqui-hire:</strong> ${isEn ? 'Builders absorbed into corporate innovation teams.' : 'Pembangun diserap masuk untuk menerajui unit inovasi syarikat.'}</li>
              </ul>
            </div>
          </article>

          <article class="card kt-track-card kt-track-b" data-track="b">
            <div class="card-header">
              <span class="mono">TREK B // ${isEn ? 'R&D PATH' : 'LALUAN R&D'}</span>
              <span class="badge badge-warning">TRL 3–4 &rarr; 6–7</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${isEn ? 'Universities, Grant Agencies & Deep Tech' : 'Universiti, Agensi Geran & Deep Tech'}</h3>
              <p class="card-text">
                ${
                  isEn
                    ? 'Designed for deep-tech innovations requiring scientific validation, laboratory facilities, certification, and pre-commercialization grants.'
                    : 'Direka untuk inovasi teknologi mendalam yang memerlukan pengesahan saintifik, fasiliti makmal, pensijilan, dan geran pra-pengkomersialan.'
                }
              </p>
              <ul class="kt-track-list">
                <li><strong>${isEn ? 'PI Matching:' : 'Pemadanan PI:'}</strong> ${isEn ? 'University faculty appointed as joint Principal Investigators.' : 'Pelantikan pensyarah universiti sebagai Principal Investigator (PI) bersama.'}</li>
                <li><strong>${isEn ? 'Pre-Commercialization Grants:' : 'Geran Pra-Pengkomersialan:'}</strong> CIP Spark/Sprint (CRADLE), MDEC, MOSTI.</li>
                <li><strong>${isEn ? 'Labs & Certification:' : 'Akses Makmal & Pensijilan:'}</strong> ${isEn ? 'SIRIM testing, PCB fabrication, and testbeds to reach TRL 6–7.' : 'Ujian SIRIM, fabrikasi PCB, dan ladang ujian ke tahap TRL 6–7.'}</li>
              </ul>
            </div>
          </article>
        </div>
      </section>

      <section class="section-block" id="live-events-section">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">03 // LIVE RSVP API &mdash; KARYATECHMY.GITHUB.IO/RSVP</span>
            <h2>${isEn ? 'Upcoming & Active Events' : 'Acara Aktif (Sambungan Terus API RSVP)'}</h2>
            <p class="page-subtitle">
              ${
                isEn
                  ? 'Live event schedule and RSVP counts streamed directly from the karyatechmy.github.io/RSVP API.'
                  : 'Jadual acara dan kiraan kehadiran RSVP ditarik secara langsung daripada API karyatechmy.github.io/RSVP.'
              }
            </p>
          </div>
          <div class="btn-group-row">
            <a class="btn btn-primary btn-sm" href="#/events">${isEn ? 'All Events & Speakers' : 'Lihat Semua Acara'}</a>
            <a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(rsvpPortalUrl)}" target="_blank" rel="noopener noreferrer">${isEn ? 'Open RSVP Portal' : 'Portal RSVP'} &#8599;</a>
          </div>
        </div>
        <div id="landing-rsvp-events">
          ${this.buildLandingRsvpGridHtml(rsvpSnapshot, rsvpPortalUrl)}
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">04 // PROJECT GATEKEEPING</span>
            <h2>${isEn ? '3 Minimum Quality Gatekeeping Criteria' : '3 Syarat Minimum Saringan Kualiti'}</h2>
            <p class="page-subtitle">${isEn ? 'Required for all projects entering Phase 3 matching.' : 'Wajib dilepasi sebelum layak ke Fasa 3 bersama industri atau universiti.'}</p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/garis-panduan">${isEn ? 'Full Guidelines' : 'Terma & Panduan'}</a>
        </div>
        <div class="grid-3">
          <article class="card">
            <div class="card-header">
              <span>${isEn ? 'Gatekeeping' : 'Saringan'}</span>
              <span class="badge badge-primary">${isEn ? 'CRITERIA 01' : 'KRITERIA 01'}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${isEn ? 'Real Problem Solving' : 'Penyelesaian Masalah Sebenar'}</h3>
              <p class="card-text">${this.escapeHtml(siteInfo.makakami_desc)}</p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>MOSC Governance</span>
              <span class="badge badge-primary">${isEn ? 'CRITERIA 02' : 'KRITERIA 02'}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${isEn ? 'IP & License Clarity' : 'Kejelasan Hak Milik (IP & Lesen)'}</h3>
              <p class="card-text">${this.escapeHtml(siteInfo.mosc_desc)}</p>
            </div>
          </article>

          <article class="card">
            <div class="card-header">
              <span>Demo Ready</span>
              <span class="badge badge-primary">${isEn ? 'CRITERIA 03' : 'KRITERIA 03'}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${isEn ? 'Physical / Digital Proof' : 'Bukti Konsep Fizikal / Digital'}</h3>
              <p class="card-text">${this.escapeHtml(siteInfo.jerung_desc)}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="section-block">
        <article class="card kt-cta-banner">
          <div class="card-body kt-cta-inner">
            <div>
              <span class="kt-section-kicker mono">INDUSTRY &amp; R&amp;D PARTNERSHIP</span>
              <h2>${isEn ? 'Interested in Closed Demo Day or R&D Matching?' : 'Berminat Menyertai Demo Day Tertutup atau Pemadanan R&D?'}</h2>
              <p class="page-subtitle" style="margin-bottom: 1rem;">
                ${
                  isEn
                    ? 'We welcome CTOs, corporate procurement teams, grant agencies, and university researchers to review MOSC-vetted KaryaTech cohorts.'
                    : 'Kami mengalu-alukan CTO, pasukan perolehan korporat, agensi geran, dan penyelidik universiti untuk meninjau kohort projek KaryaTech yang telah disaring oleh MOSC.'
                }
              </p>
              <div class="btn-group-row">
                <a class="btn btn-primary" href="#/daftar-peserta">${isEn ? 'Register as Presenter (Jan 2027)' : 'Daftar Presenter (Jan 2027)'}</a>
                <a class="btn btn-outline-secondary" href="#/daftar-penonton">${isEn ? 'Join WhatsApp Event Alerts' : 'Mailing List Event (WhatsApp)'}</a>
                <a class="btn btn-outline-secondary" href="mailto:karyatech.my@gmail.com?subject=KaryaTech%20Partnership">karyatech.my@gmail.com</a>
              </div>
            </div>
            <div class="kt-cta-qr">
              <img src="${whatsappQrUrl}" alt="Imbas QR untuk sertai Group WhatsApp KaryaTech" width="144" height="144" loading="lazy" />
              <span class="mono">${isEn ? 'SCAN TO WHATSAPP GROUP' : 'IMBAS KE GROUP WHATSAPP'}</span>
            </div>
          </div>
        </article>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>${isEn ? 'Featured Project Showcase (Laravel-Git)' : 'Contoh Produk & Projek Showcase'}</h2>
            <p class="page-subtitle">${isEn ? 'Community software, hardware, and IoT prototypes built in KaryaTech.' : 'Antara produk software, hardware, dan IoT yang dibina oleh komuniti vibe coder.'}</p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records">${isEn ? 'View All Projects' : 'Lihat Semua Produk'}</a>
        </div>
        <div class="grid-3">
          ${previewRecords.map((record) => this.renderRecordCard(record)).join('')}
        </div>
      </section>
    `;

    document.title = 'KaryaTech Community — Vibe-to-Value Pipeline | Laravel-Git';
    this.renderShell(metadata, '/', content);

    // Bind language switcher on landing
    this.root.querySelectorAll<HTMLButtonElement>('[data-kt-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang: RsvpLanguage = btn.dataset.ktLang === 'en' ? 'en' : 'my';
        this.setLanguage(nextLang);
        this.renderLanding(metadata, records, siteInfo, rsvpSnapshot, rsvpPortalUrl);
      });
    });

    // Bind interactive 4-phase pipeline selector
    const selectPhase = (idx: number): void => {
      const p = phases[idx];
      if (!p) return;
      this.root.querySelectorAll<HTMLElement>('[data-phase-idx]').forEach((card) => {
        const active = Number(card.dataset.phaseIdx) === idx;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const setText = (id: string, val: string): void => {
        const el = this.root.querySelector<HTMLElement>(`#${id}`);
        if (el) el.textContent = val;
      };
      setText('kt-ins-badge', p.badge);
      setText('kt-ins-gate', p.gate);
      setText('kt-ins-title', p.title);
      setText('kt-ins-activity', p.activity);
      setText('kt-ins-mosc', p.mosc);
      setText('kt-ins-deliverable', p.deliverable);
    };

    this.root.querySelectorAll<HTMLElement>('[data-phase-idx]').forEach((card) => {
      card.addEventListener('click', () => selectPhase(Number(card.dataset.phaseIdx ?? '0')));
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectPhase(Number(card.dataset.phaseIdx ?? '0'));
        }
      });
    });

    // Bind track filter
    this.root.querySelectorAll<HTMLButtonElement>('[data-track-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.trackFilter ?? 'all';
        this.root.querySelectorAll<HTMLButtonElement>('[data-track-filter]').forEach((b) => {
          b.classList.toggle('btn-primary', b === btn);
          b.classList.toggle('btn-outline-secondary', b !== btn);
        });
        this.root.querySelectorAll<HTMLElement>('[data-track]').forEach((card) => {
          card.hidden = filter !== 'all' && card.dataset.track !== filter;
        });
      });
    });

    // Smooth scroll for pipeline anchor inside hash SPA
    this.root.querySelector<HTMLAnchorElement>('a[href="#pipeline-section"]')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.root.querySelector('#pipeline-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  public updateLandingRsvpEvents(
    response: RsvpEventsResponse,
    rsvpPortalUrl: string
  ): void {
    const container = this.root.querySelector<HTMLElement>('#landing-rsvp-events');
    if (container) {
      container.innerHTML = this.buildLandingRsvpGridHtml(response, rsvpPortalUrl);
    }
  }

  private buildLandingRsvpGridHtml(
    response: RsvpEventsResponse | null,
    rsvpPortalUrl: string
  ): string {
    if (!response) {
      return `
        <div class="alert alert-info">
          Sedang menyambung secara langsung ke API <code>${this.escapeHtml(rsvpPortalUrl)}</code>...
        </div>
      `;
    }

    if (response.events.length === 0) {
      return `
        <div class="alert alert-warning">
          ${this.escapeHtml(response.error || 'Tiada acara aktif ditemui daripada API RSVP buat masa ini.')}
        </div>
      `;
    }

    const preview = response.events.slice(0, 4);
    const sourceBadge =
      response.source === 'live-api'
        ? '<span class="badge badge-success">LIVE API</span>'
        : response.source === 'public-json'
          ? '<span class="badge badge-warning">PUBLIC JSON</span>'
          : '<span class="badge badge-warning">CACHE</span>';

    return `
      <div class="kt-api-meta mono">
        ${sourceBadge}
        <span>Jumlah RSVP Aktif: <strong>${response.summary.confirmed} Hadir</strong> &middot; ${response.summary.maybe} Mungkin &middot; ${response.summary.total} Rekod</span>
      </div>
      <div class="kt-events-compact-grid">
        ${preview.map((ev) => this.renderRsvpEventCard(ev)).join('')}
      </div>
    `;
  }

  /**
   * Render the live Events directory connected directly to karyatechmy.github.io/RSVP API.
   */
  public renderEvents(
    metadata: AppMetadata,
    response: RsvpEventsResponse,
    options: {
      portalUrl: string;
      apiUrl: string;
      isLoading?: boolean;
      onRefresh: () => Promise<void>;
    }
  ): void {
    const sourceLabel =
      response.source === 'live-api'
        ? 'LIVE API (Direct)'
        : response.source === 'public-json'
          ? 'Public JSON Fallback'
          : response.source === 'cache'
            ? 'Offline Cache'
            : options.isLoading
              ? 'Menyambung...'
              : 'Tiada Sambungan';

    const content = `
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">02 // KALENDAR &amp; DEMO DAY (DIRECT API)</span>
            <h1>Senarai Acara KaryaTech</h1>
            <p class="page-subtitle">
              Data ditarik secara langsung daripada API
              <a href="${this.escapeHtml(options.portalUrl)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(options.portalUrl)}</a>.
            </p>
          </div>
          <div class="btn-group-row">
            <button type="button" id="rsvp-refresh-btn" class="btn btn-primary btn-sm">Refresh API Langsung</button>
            <a class="btn btn-outline-secondary btn-sm" href="#/daftar-penonton">Notifikasi WhatsApp Event</a>
            <a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(options.portalUrl)}" target="_blank" rel="noopener noreferrer">Buka Portal RSVP &#8599;</a>
          </div>
        </div>

        <section class="stats-grid" aria-label="Ringkasan RSVP">
          <div class="stat-card">
            <div class="stat-label">Sumber Data</div>
            <div class="stat-value" style="font-size: 1.05rem;">${this.escapeHtml(sourceLabel)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Acara Aktif</div>
            <div class="stat-value">${response.events.length}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Hadir (Disahkan)</div>
            <div class="stat-value">${response.summary.confirmed}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Mungkin / Jumlah</div>
            <div class="stat-value">${response.summary.maybe} / ${response.summary.total}</div>
          </div>
        </section>

        <div class="search-bar">
          <input
            type="search"
            id="events-search-input"
            class="form-control"
            placeholder="Cari nama acara, lokasi, atau speaker / panel..."
            autocomplete="off"
          />
          <span class="badge badge-primary" id="events-result-count">${response.events.length} acara</span>
        </div>

        ${
          response.error && response.events.length === 0
            ? `<div class="alert alert-warning">${this.escapeHtml(response.error)}</div>`
            : ''
        }

        <div id="events-grid-container" class="kt-events-grid">
          ${
            options.isLoading && response.events.length === 0
              ? '<div class="alert alert-info">Memuatkan acara terkini daripada API RSVP...</div>'
              : response.events.map((ev) => this.renderRsvpEventCard(ev, true)).join('')
          }
        </div>
      </section>
    `;

    document.title = 'Events (Live RSVP API) — KaryaTech';
    this.renderShell(metadata, '/events', content);

    const refreshBtn = this.root.querySelector<HTMLButtonElement>('#rsvp-refresh-btn');
    refreshBtn?.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Menyegerakkan...';
      await options.onRefresh();
    });

    const searchInput = this.root.querySelector<HTMLInputElement>('#events-search-input');
    const gridContainer = this.root.querySelector<HTMLElement>('#events-grid-container');
    const countBadge = this.root.querySelector<HTMLElement>('#events-result-count');

    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = !q
        ? response.events
        : response.events.filter((ev) => {
            const speakerText = ev.speakers
              .map((s) => `${s.name} ${s.title} ${s.presentation_title}`)
              .join(' ');
            return `${ev.event_name} ${ev.location} ${ev.description} ${speakerText}`
              .toLowerCase()
              .includes(q);
          });

      if (countBadge) {
        countBadge.textContent = `${filtered.length} acara`;
      }
      if (gridContainer) {
        gridContainer.innerHTML =
          filtered.length > 0
            ? filtered.map((ev) => this.renderRsvpEventCard(ev, true)).join('')
            : '<div class="alert alert-info">Tiada acara sepadan dengan carian anda.</div>';
      }
    });
  }

  /**
   * Render a single live RSVP Event detail page with speakers & direct registration link.
   */
  public renderEventDetail(
    metadata: AppMetadata,
    event: RsvpEventItem | null,
    eventId: string,
    portalUrl: string
  ): void {
    if (!event) {
      const content = `
        <div class="alert alert-warning">
          <h1 style="font-size: 1.4rem; margin-bottom: 0.5rem;">Acara Tidak Ditemui</h1>
          <p>Acara dengan ID <code>${this.escapeHtml(eventId)}</code> tidak ditemui daripada API RSVP.</p>
          <div class="btn-group-row">
            <a class="btn btn-primary btn-sm" href="#/events">Kembali ke Senarai Acara</a>
            <a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(portalUrl)}" target="_blank" rel="noopener noreferrer">Buka Portal RSVP &#8599;</a>
          </div>
        </div>
      `;
      document.title = 'Acara Tidak Ditemui — KaryaTech';
      this.renderShell(metadata, '/events', content);
      return;
    }

    const bannerUrl = event.image_url || event.media_override_url || logoWithTextUrl;
    const capacityText =
      event.max_capacity > 0
        ? `${event.counts.going} Hadir / ${event.max_capacity} maks`
        : `${event.counts.going} Hadir`;
    const timeText = event.event_end_time
      ? `${event.event_time} - ${event.event_end_time}`
      : event.event_time;

    const content = `
      <section class="section-block">
        <div class="btn-group-row" style="margin-bottom: 1rem;">
          <a class="btn btn-outline-secondary btn-sm" href="#/events">&larr; Semua Acara</a>
          <a class="btn btn-primary btn-sm" href="${this.escapeHtml(event.link_rsvp)}" target="_blank" rel="noopener noreferrer">RSVP Sekarang di Portal &#8599;</a>
          ${
            event.maps_url
              ? `<a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(event.maps_url)}" target="_blank" rel="noopener noreferrer">Pin Lokasi (Google Maps) &#8599;</a>`
              : ''
          }
        </div>

        <article class="card kt-event-detail-card">
          <img
            src="${this.escapeHtml(bannerUrl)}"
            alt="${this.escapeHtml(event.event_name)}"
            class="kt-event-detail-banner"
          />
          <div class="card-body">
            <div class="btn-group-row" style="margin-bottom: 0.75rem;">
              <span class="badge badge-success">${this.escapeHtml(event.status || 'ACTIVE')}</span>
              <span class="badge badge-primary">${this.escapeHtml(capacityText)}</span>
              <span class="badge badge-warning">${event.counts.maybe} Mungkin</span>
            </div>
            <h1>${this.escapeHtml(event.event_name)}</h1>
            <dl class="kt-event-meta-grid">
              <div>
                <dt class="mono">TARIKH</dt>
                <dd>${this.escapeHtml(event.event_date || 'Akan Diumumkan')}</dd>
              </div>
              <div>
                <dt class="mono">MASA</dt>
                <dd>${this.escapeHtml(timeText || '-')}</dd>
              </div>
              <div>
                <dt class="mono">LOKASI</dt>
                <dd>${this.escapeHtml(event.location || '-')}</dd>
              </div>
              <div>
                <dt class="mono">KEHADIRAN LIVE</dt>
                <dd>${event.counts.going} Hadir &middot; ${event.counts.maybe} Mungkin &middot; ${event.counts.total} Jumlah</dd>
              </div>
            </dl>
            <div class="kt-event-description">${this.escapeHtml(event.description)}</div>
          </div>
        </article>
      </section>

      ${
        event.speakers.length > 0
          ? `
        <section class="section-block">
          <h2>Barisan Speaker &amp; Panel</h2>
          <div class="grid-3">
            ${event.speakers
              .map(
                (sp) => `
              <article class="card kt-speaker-card">
                <div class="card-body">
                  <div class="kt-speaker-header">
                    ${
                      sp.image_url
                        ? `<img src="${this.escapeHtml(sp.image_url)}" alt="${this.escapeHtml(sp.name)}" class="kt-speaker-avatar" loading="lazy" />`
                        : `<div class="kt-speaker-avatar kt-speaker-placeholder">${this.escapeHtml((sp.name || '?').slice(0, 1).toUpperCase())}</div>`
                    }
                    <div>
                      <h3 class="card-title" style="margin-bottom: 0.15rem;">${this.escapeHtml(sp.name)}</h3>
                      <span class="badge badge-primary">${this.escapeHtml(sp.title || sp.speaker_type)}</span>
                    </div>
                  </div>
                  ${sp.presentation_title ? `<p class="card-text" style="margin-top: 0.75rem;"><strong>Topik:</strong> ${this.escapeHtml(sp.presentation_title)}</p>` : ''}
                  ${sp.bio ? `<p class="card-text">${this.escapeHtml(sp.bio)}</p>` : ''}
                  <div class="btn-group-row" style="margin-top: 0.75rem;">
                    ${sp.presentation_slide_url ? `<a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(sp.presentation_slide_url)}" target="_blank" rel="noopener noreferrer">Slaid &#8599;</a>` : ''}
                    ${sp.presentation_video_url ? `<a class="btn btn-outline-secondary btn-sm" href="${this.escapeHtml(sp.presentation_video_url)}" target="_blank" rel="noopener noreferrer">Video &#8599;</a>` : ''}
                  </div>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </section>
      `
          : ''
      }
    `;

    document.title = `${event.event_name} — KaryaTech Events`;
    this.renderShell(metadata, '/events', content);
  }

  private renderRsvpEventCard(ev: RsvpEventItem, detailed: boolean = false): string {
    const imgUrl = ev.image_url || ev.media_override_url || logoWithTextUrl;
    const capacity =
      ev.max_capacity > 0
        ? `${ev.counts.going} Hadir / ${ev.max_capacity} maks`
        : `${ev.counts.going} Hadir`;
    const timeText = ev.event_end_time
      ? `${ev.event_time} - ${ev.event_end_time}`
      : ev.event_time;
    const shortDesc =
      ev.description.length > (detailed ? 190 : 120)
        ? `${ev.description.slice(0, detailed ? 190 : 120)}...`
        : ev.description;

    return `
      <article class="card kt-event-card">
        <div class="kt-event-thumb-wrap">
          <img
            src="${this.escapeHtml(imgUrl)}"
            alt="${this.escapeHtml(ev.event_name)}"
            class="kt-event-thumb"
            loading="lazy"
          />
          <span class="badge badge-success kt-event-badge">${this.escapeHtml(ev.status || 'ACTIVE')}</span>
        </div>
        <div class="card-body">
          <div class="mono kt-event-date-line">
            ${this.escapeHtml(ev.event_date || 'TBA')}${timeText ? ` &middot; ${this.escapeHtml(timeText)}` : ''}
          </div>
          <h3 class="card-title">
            <a href="#/events/${encodeURIComponent(ev.event_id)}">${this.escapeHtml(ev.event_name)}</a>
          </h3>
          <p class="kt-event-location">${this.escapeHtml(ev.location || '-')}</p>
          <p class="card-text">${this.escapeHtml(shortDesc)}</p>
          <div class="btn-group-row" style="margin-top: 0.5rem;">
            <span class="badge badge-primary">${this.escapeHtml(capacity)}</span>
            ${ev.counts.maybe > 0 ? `<span class="badge badge-warning">${ev.counts.maybe} Mungkin</span>` : ''}
            ${ev.speakers.length > 0 ? `<span class="badge badge-info">${ev.speakers.length} Speaker</span>` : ''}
          </div>
        </div>
        <div class="card-footer">
          <a class="btn btn-outline-secondary btn-sm" href="#/events/${encodeURIComponent(ev.event_id)}">Butiran Penuh</a>
          <a class="btn btn-primary btn-sm" href="${this.escapeHtml(ev.link_rsvp)}" target="_blank" rel="noopener noreferrer">RSVP &#8599;</a>
        </div>
      </article>
    `;
  }

  /**
   * Render Stories & Case Studies synced from karyatechmy.github.io.
   */
  public renderStories(
    metadata: AppMetadata,
    initialStories: StoryItem[],
    loadByLang: (lang: RsvpLanguage) => StoryItem[]
  ): void {
    const lang = this.getLanguage();
    const isEn = lang === 'en';
    const stories = initialStories;

    const content = `
      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <span class="kt-section-kicker mono">03 // ${isEn ? 'STORIES & CASE STUDIES' : 'KISAH & KAJIAN KES'}</span>
            <h1>${isEn ? 'KaryaTech Stories & Insights' : 'Stories & Insights KaryaTech'}</h1>
            <p class="page-subtitle">
              ${
                isEn
                  ? 'Cohort project highlights, MOSC IP governance, and industry/R&D matching progress.'
                  : 'Sorotan projek kohort, tadbir urus IP MOSC, dan perkembangan pemadanan industri serta R&D.'
              }
            </p>
          </div>
          <div class="kt-lang-pill" role="group" aria-label="Pilihan Bahasa">
            <button type="button" class="btn btn-sm ${lang === 'my' ? 'btn-primary' : 'btn-outline-secondary'}" data-story-lang="my">BM</button>
            <button type="button" class="btn btn-sm ${lang === 'en' ? 'btn-primary' : 'btn-outline-secondary'}" data-story-lang="en">EN</button>
          </div>
        </div>

        <div class="search-bar">
          <input
            type="search"
            id="story-search-input"
            class="form-control"
            placeholder="${isEn ? 'Search title, category, or author...' : 'Cari tajuk, kategori, atau penulis...'}"
            autocomplete="off"
          />
          <span class="badge badge-primary" id="story-result-count">${stories.length} ${isEn ? 'stories' : 'cerita'}</span>
        </div>

        <div class="grid-3" id="stories-grid-container">
          ${stories
            .map(
              (story, idx) => `
            <article class="card kt-story-card">
              <img src="${this.escapeHtml(story.gambar)}" alt="${this.escapeHtml(story.tajuk)}" class="kt-story-thumb" loading="lazy" />
              <div class="card-body">
                <span class="mono kt-section-kicker" style="font-size: 0.72rem;">${this.escapeHtml(story.kategori)}</span>
                <h3 class="card-title">${this.escapeHtml(story.tajuk)}</h3>
                <p class="card-text">${this.escapeHtml(story.ringkasan)}</p>
              </div>
              <div class="card-footer">
                <span class="mono" style="font-size: 0.72rem;">${this.escapeHtml(story.tarikh)}</span>
                <button type="button" class="btn btn-outline-secondary btn-sm" data-read-story="${idx}">${isEn ? 'Read' : 'Baca'}</button>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </section>

      <div id="story-modal-backdrop" class="kt-modal-backdrop" hidden>
        <div class="card kt-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="story-modal-title">
          <div class="card-header">
            <span id="story-modal-title" class="card-title" style="margin: 0;">Story</span>
            <button type="button" id="story-modal-close" class="btn btn-outline-secondary btn-sm">&times;</button>
          </div>
          <div class="card-body" id="story-modal-body"></div>
        </div>
      </div>
    `;

    document.title = 'Stories — KaryaTech';
    this.renderShell(metadata, '/stories', content);

    let visibleStories = stories;
    const modal = this.root.querySelector<HTMLElement>('#story-modal-backdrop');
    const modalTitle = this.root.querySelector<HTMLElement>('#story-modal-title');
    const modalBody = this.root.querySelector<HTMLElement>('#story-modal-body');

    const closeModal = (): void => {
      if (modal) modal.hidden = true;
    };

    const bindReadButtons = (): void => {
      this.root.querySelectorAll<HTMLButtonElement>('[data-read-story]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = visibleStories[Number(btn.dataset.readStory ?? '-1')];
          if (!item || !modal || !modalTitle || !modalBody) return;
          modalTitle.textContent = item.tajuk;
          modalBody.innerHTML = `
            <img src="${this.escapeHtml(item.gambar)}" alt="${this.escapeHtml(item.tajuk)}" class="kt-story-modal-img" />
            <p class="mono kt-section-kicker" style="margin-bottom: 0.75rem;">${this.escapeHtml(item.kategori)} &middot; ${this.escapeHtml(item.tarikh)} &middot; ${this.escapeHtml(item.penulis)}</p>
            <p class="card-text" style="font-weight: 600; margin-bottom: 0.75rem;">${this.escapeHtml(item.ringkasan)}</p>
            <p class="card-text">${this.escapeHtml(item.kandungan)}</p>
          `;
          modal.hidden = false;
        });
      });
    };

    bindReadButtons();
    this.root.querySelector('#story-modal-close')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-story-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang: RsvpLanguage = btn.dataset.storyLang === 'en' ? 'en' : 'my';
        this.setLanguage(nextLang);
        this.renderStories(metadata, loadByLang(nextLang), loadByLang);
      });
    });

    const searchInput = this.root.querySelector<HTMLInputElement>('#story-search-input');
    const gridContainer = this.root.querySelector<HTMLElement>('#stories-grid-container');
    const countBadge = this.root.querySelector<HTMLElement>('#story-result-count');
    searchInput?.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      visibleStories = !q
        ? stories
        : stories.filter((s) =>
            [s.tajuk, s.kategori, s.penulis, s.ringkasan].join(' ').toLowerCase().includes(q)
          );
      if (countBadge) {
        countBadge.textContent = `${visibleStories.length} ${isEn ? 'stories' : 'cerita'}`;
      }
      if (gridContainer) {
        gridContainer.innerHTML =
          visibleStories.length > 0
            ? visibleStories
                .map(
                  (story, idx) => `
                <article class="card kt-story-card">
                  <img src="${this.escapeHtml(story.gambar)}" alt="${this.escapeHtml(story.tajuk)}" class="kt-story-thumb" loading="lazy" />
                  <div class="card-body">
                    <span class="mono kt-section-kicker" style="font-size: 0.72rem;">${this.escapeHtml(story.kategori)}</span>
                    <h3 class="card-title">${this.escapeHtml(story.tajuk)}</h3>
                    <p class="card-text">${this.escapeHtml(story.ringkasan)}</p>
                  </div>
                  <div class="card-footer">
                    <span class="mono" style="font-size: 0.72rem;">${this.escapeHtml(story.tarikh)}</span>
                    <button type="button" class="btn btn-outline-secondary btn-sm" data-read-story="${idx}">${isEn ? 'Read' : 'Baca'}</button>
                  </div>
                </article>
              `
                )
                .join('')
            : `<div class="alert alert-info">${isEn ? 'No stories matched your search.' : 'Tiada cerita ditemui.'}</div>`;
        bindReadButtons();
      }
    });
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
            <a class="btn btn-outline-secondary" href="#/daftar-penonton">Mailing List WhatsApp</a>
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
            <h1>Borang Pendaftaran Peserta / Presenter (Sesi Jan 2027)</h1>
            <p class="page-subtitle">
              Slot presenter Meet &amp; Grill dibahagikan kepada 3 segmen rasmi serta <strong>Slot Khas Developer / Senior Tech</strong>.
              Misi kami: membudayakan Tech, AI &amp; STEM kepada industri.
            </p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/garis-panduan">Rujuk Polisi Segmen</a>
        </div>

        <form id="participant-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Segmen Meet &amp; Grill *</span>
                <select name="segment" required>
                  <option value="">-- Pilih Segmen --</option>
                  <option value="Segment A: SME & Startup">Segment A: SME &amp; Startup</option>
                  <option value="Segment B: Tech & IoT">Segment B: Tech &amp; IoT</option>
                  <option value="Segment C: Student IPT & Kids">Segment C: Student IPT &amp; Kids</option>
                </select>
              </label>
              <label class="kt-field">
                <span>Laluan / Tahap Penyertaan *</span>
                <select name="presenterTrack" required>
                  <option value="Vibe Coder (Newbie / Komuniti)">Vibe Coder (Newbie / Komuniti)</option>
                  <option value="Slot Khas Developer / Senior Tech">Slot Khas Developer / Senior Tech</option>
                </select>
              </label>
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
        const segment = String(raw.segment ?? '').trim();
        const presenterTrack = String(raw.presenterTrack ?? '').trim();
        const baseCategory = String(raw.category ?? '').trim();
        const baseStatus = String(raw.status ?? '').trim();
        const payload: Omit<ParticipantSubmission, 'id' | 'created_at'> = {
          full_name: String(raw.fullName ?? ''),
          email: String(raw.email ?? ''),
          phone: String(raw.phone ?? ''),
          state: String(raw.state ?? ''),
          product_name: String(raw.productName ?? ''),
          category: segment ? `${segment} — ${baseCategory}` : baseCategory,
          status: presenterTrack ? `${presenterTrack} · ${baseStatus}` : baseStatus,
          demo_url: String(raw.demoUrl ?? ''),
          summary: String(raw.summary ?? ''),
          makakami: String(raw.makakami ?? ''),
          mosc: String(raw.mosc ?? ''),
          investor: String(raw.investor ?? ''),
        };
        await onSubmit(payload);
        resultBox.hidden = false;
        resultBox.innerHTML = `
          <strong>Pendaftaran Presenter Disimpan ke Pangkalan Data!</strong>
          <p>Terima kasih <strong>${this.escapeHtml(payload.full_name)}</strong>.
          Produk <strong>${this.escapeHtml(payload.product_name)}</strong> telah direkodkan di bawah <strong>${this.escapeHtml(segment || baseCategory)}</strong> (${this.escapeHtml(presenterTrack || 'Komuniti')}).</p>
        `;
        form.reset();
      });
    }
  }

  /**
   * Render Borang 2: Mailing List & Notifikasi Event WhatsApp (Wasapla.org).
   * Route kept as #/daftar-penonton for full backwards compatibility.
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
            <span class="kt-section-kicker mono">MAILING LIST // WASAPLA.ORG AUTO BLAST</span>
            <h1>Daftar Notifikasi Event (WhatsApp Auto Blast)</h1>
            <p class="page-subtitle">
              Daftar sekali sahaja untuk menerima pengumuman automatik melalui <strong>WhatsApp (Wasapla.org)</strong>
              dan e-mel <strong>hanya apabila ada acara KaryaTech baharu</strong> (tiada spam harian).
            </p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/events">Lihat Acara Aktif</a>
        </div>

        <div class="alert alert-info" style="margin-bottom: 1rem;">
          <strong>Cara Ia Berfungsi:</strong> Nombor WhatsApp anda digunakan khusus untuk penghantaran notifikasi automatik apabila
          sesi <em>Meet &amp; Grill</em>, bengkel, atau pembukaan slot <em>presenter</em> baharu (cth: <strong>Januari 2027</strong>) diumumkan.
          Untuk mengesahkan kehadiran ke acara tertentu, sila daftar RSVP di <a href="#/events">halaman Events</a>.
        </div>

        <form id="audience-form" class="kt-form card">
          <div class="card-body">
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>Nama Penuh *</span>
                <input type="text" name="fullName" required placeholder="cth: Nurul Aina" />
              </label>
              <label class="kt-field">
                <span>No. WhatsApp (Untuk Auto Blast) *</span>
                <input type="tel" name="phone" required placeholder="cth: 013-9876543" />
              </label>
              <label class="kt-field">
                <span>Alamat E-mel (Mailing List) *</span>
                <input type="email" name="email" required placeholder="cth: aina@contoh.my" />
              </label>
              <label class="kt-field">
                <span>Latar Belakang *</span>
                <select name="background" required>
                  <option value="Peminat Teknologi">Peminat Teknologi</option>
                  <option value="Developer / Senior Tech">Developer / Senior Tech</option>
                  <option value="Vibe Coder">Vibe Coder</option>
                  <option value="Student IPT / Pelajar">Student IPT / Pelajar</option>
                  <option value="Usahawan / SME">Usahawan / SME</option>
                  <option value="Pelabur / Pemain Industri">Pelabur / Pemain Industri</option>
                </select>
              </label>
              <label class="kt-field kt-field-full">
                <span>Notifikasi Segmen Yang Diminati *</span>
                <select name="purpose" required>
                  <option value="Semua Segmen (A, B & C)">Semua Segmen (A: SME, B: Tech &amp; IoT, C: Student &amp; Kids)</option>
                  <option value="Segment A: SME & Startup">Segment A: SME &amp; Startup</option>
                  <option value="Segment B: Tech & IoT">Segment B: Tech &amp; IoT</option>
                  <option value="Segment C: Student IPT & Kids">Segment C: Student IPT &amp; Kids</option>
                  <option value="Slot Khas Developer / Senior Tech">Slot Khas Developer / Senior Tech</option>
                </select>
              </label>
            </div>

            <label class="kt-checkbox">
              <input type="checkbox" name="agreeTerms" required />
              <span>Saya bersetuju menerima notifikasi acara KaryaTech sahaja melalui WhatsApp (Wasapla.org) / e-mel dan mematuhi <a href="#/garis-panduan">Terma KaryaTech</a>.</span>
            </label>

            <div class="btn-group-row">
              <button type="submit" class="btn btn-primary">Sertai Mailing List Notifikasi Event</button>
            </div>
            <div id="audience-form-result" class="kt-form-result" hidden></div>
          </div>
        </form>
      </section>
    `;

    document.title = 'Mailing List & Notifikasi Event WhatsApp — KaryaTech';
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
          <strong>Berjaya Menyertai Mailing List Notifikasi Event!</strong>
          <p>Terima kasih <strong>${this.escapeHtml(payload.full_name)}</strong>.
          Anda akan menerima makluman automatik melalui WhatsApp (<strong>${this.escapeHtml(payload.phone)}</strong>) apabila ada acara baharu dibuka.</p>
        `;
        form.reset();
      });
    }
  }

  /**
   * Render clean 2-input Admin Login page at #/admin when locked.
   */
  public renderAdminLogin(
    metadata: AppMetadata,
    availability: VaultAvailability,
    handlers: AdminLoginHandlers
  ): void {
    const hasAnyVault = availability.hasLocalVault || availability.hasServerVault;

    const content = `
      <section class="section-block" style="max-width: 420px; margin: 2.5rem auto;">
        <article class="card">
          <div class="card-body" style="padding: 2rem 1.75rem;">
            <div class="kt-login-flag-wrap">
              <div class="kt-login-flag-logo" title="Malaysia">
                ${MALAYSIA_FLAG_SVG}
              </div>
            </div>

            <h1 style="font-size: 1.45rem; text-align: center; margin-bottom: 0.35rem;">
              ${hasAnyVault ? 'Log Masuk Admin' : 'Persediaan Admin'}
            </h1>
            <p class="page-subtitle" style="text-align: center; margin-bottom: 1.5rem;">
              ${
                hasAnyVault
                  ? 'Masukkan nama pengguna dan kata laluan anda.'
                  : 'Cipta akaun admin pertama untuk mula menggunakan panel.'
              }
            </p>

            <form id="admin-login-form" class="kt-form">
              <label class="kt-field kt-field-full">
                <span>Nama Pengguna</span>
                <input type="text" name="username" required autocomplete="username" placeholder="Nama pengguna" />
              </label>

              <label class="kt-field kt-field-full">
                <span>Kata Laluan</span>
                <input type="password" name="password" required ${hasAnyVault ? 'autocomplete="current-password"' : 'minlength="8" autocomplete="new-password"'} placeholder="••••••••" />
              </label>

              <div id="admin-login-error" class="kt-form-result" style="border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.1); margin-bottom: 1rem;" hidden></div>

              <button type="submit" class="btn btn-primary" style="width: 100%;">
                ${hasAnyVault ? 'Log Masuk' : 'Cipta Akaun &amp; Log Masuk'}
              </button>
            </form>
          </div>
        </article>
      </section>
    `;

    document.title = 'Log Masuk Admin — KaryaTech';
    this.renderShell(metadata, '/admin', content);

    const loginForm = document.querySelector<HTMLFormElement>('#admin-login-form');
    const loginError = document.querySelector<HTMLElement>('#admin-login-error');

    if (loginForm && loginError) {
      loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        loginError.hidden = true;
        const raw = Object.fromEntries(new FormData(loginForm).entries());
        const credentials = {
          username: String(raw.username ?? ''),
          password: String(raw.password ?? ''),
        };

        const result = hasAnyVault
          ? await handlers.onUnlockLogin(credentials)
          : await handlers.onInitializeVault(credentials);

        if (!result.ok) {
          loginError.hidden = false;
          loginError.textContent = result.error ?? 'Nama pengguna atau kata laluan tidak sah.';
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
    currentAdmin: AdminUser,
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
                    src="${brandLogoUrl}"
                    alt=""
                    width="428"
                    height="403"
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
              <span class="badge badge-primary na-hide-xs">${this.escapeHtml(currentAdmin.username)} (${this.escapeHtml(currentAdmin.role)})</span>
              <a class="btn btn-outline-secondary btn-sm na-hide-xs" href="#/">Laman Utama</a>
              <button
                id="na-theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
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
                <button id="admin-clear-local-vault" type="button" class="na-nav-link na-nav-btn">
                  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
                  </svg>
                  <span>Kosongkan Cache Vault</span>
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
        this.bindAdminUsersEvents(handlers, dbState);
        break;
      case 'site-info':
        pageRoot.innerHTML = pageHeader + this.buildAdminSiteInfoHtml(dbState);
        this.bindAdminSiteInfoEvents(handlers);
        break;
      case 'term':
        pageRoot.innerHTML = pageHeader + this.buildAdminTermHtml(dbState);
        this.bindAdminTermEvents(dbState, handlers);
        break;
      case 'admins':
        pageRoot.innerHTML = pageHeader + this.buildAdminAdminsHtml(dbState, currentAdmin);
        this.bindAdminAdminsEvents(dbState, currentAdmin, handlers);
        break;
      case 'settings':
        pageRoot.innerHTML = pageHeader + this.buildAdminSettingsHtml(dbState, handlers);
        this.bindAdminSettingsEvents(handlers);
        break;
      case 'dashboard':
      default:
        pageRoot.innerHTML = pageHeader + this.buildAdminDashboardHtml(dbState, currentAdmin);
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

    this.root.querySelector('#admin-clear-local-vault')?.addEventListener('click', () => {
      void this.adminHandlers?.onClearLocalVault();
    });

    this.root.querySelector('#admin-sidebar-logout')?.addEventListener('click', () => {
      this.adminHandlers?.onLogout();
    });
  }

  private syncAdminSidebarState(): void {
    const shell = this.root.querySelector<HTMLElement>('#admin-layout');
    if (!shell) return;
    shell.classList.toggle('is-sidebar-collapsed', this.isAdminSidebarCollapsed);
    shell.classList.toggle('is-mobile-open', this.isAdminMobileSidebarOpen);
  }

  private buildAdminDashboardHtml(
    dbState: KaryaTechDatabaseState,
    currentAdmin: AdminUser
  ): string {
    const totalParticipants = dbState.participants.length;
    const totalAudience = dbState.audience.length;
    const totalRegistrations = totalParticipants + totalAudience;

    const categoryCounts = this.countByField(
      dbState.participants.map((p) => p.category || 'Lain-lain'),
      ['Software', 'AI & Automasi', 'Hardware', 'IoT', 'Lain-lain IT']
    );
    const statusCounts = this.countByField(
      dbState.participants.map((p) => p.status || 'Lain-lain'),
      ['MVP Berfungsi', 'Idea / Prototaip', 'Sudah Ada Pengguna']
    );
    const backgroundCounts = this.countByField(
      dbState.audience.map((a) => a.background || 'Lain-lain'),
      [
        'Peminat Teknologi',
        'Developer / Vibe Coder',
        'Pelajar',
        'Usahawan',
        'Pelabur / Pemain Industri',
      ]
    );

    const makakamiYes = dbState.participants.filter((p) =>
      p.makakami.toLowerCase().startsWith('ya')
    ).length;
    const moscYes = dbState.participants.filter((p) =>
      p.mosc.toLowerCase().startsWith('ya')
    ).length;
    const jerungYes = dbState.participants.filter((p) =>
      p.investor.toLowerCase().startsWith('ya') || p.investor.toLowerCase().includes('bincang')
    ).length;

    const participantRatio =
      totalRegistrations > 0 ? Math.round((totalParticipants / totalRegistrations) * 100) : 50;
    const circumference = 2 * Math.PI * 52;
    const participantArc =
      totalRegistrations > 0 ? (totalParticipants / totalRegistrations) * circumference : 0;
    const audienceArc =
      totalRegistrations > 0 ? (totalAudience / totalRegistrations) * circumference : 0;

    return `
      <section class="na-stat-grid" aria-label="Statistik Nombor Admin">
        <a class="na-stat-card na-stat-link" href="#/admin/users">
          <div class="na-stat-icon na-icon-primary">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Peserta Produk <span>| Berdaftar</span></div>
            <div class="na-stat-value">${totalParticipants}</div>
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
            <div class="na-stat-value">${totalAudience}</div>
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

        <a class="na-stat-card na-stat-link" href="#/admin/admins">
          <div class="na-stat-icon na-icon-info">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/>
            </svg>
          </div>
          <div>
            <div class="na-stat-label">Akaun Admin DB <span>| ${this.escapeHtml(currentAdmin.username)}</span></div>
            <div class="na-stat-value">${dbState.admins.length}</div>
          </div>
        </a>
      </section>

      <div class="na-grid-2">
        <article class="card na-card">
          <div class="card-header">
            <span>Graf Komposisi Pendaftaran</span>
            <span class="badge badge-primary">${totalRegistrations} Jumlah</span>
          </div>
          <div class="card-body">
            <div class="na-donut-wrap">
              <svg class="na-donut-svg" viewBox="0 0 140 140" role="img" aria-label="Carta donat nisbah peserta dan penonton">
                <circle class="na-donut-bg" cx="70" cy="70" r="52" />
                ${
                  totalRegistrations > 0
                    ? `
                  <circle
                    class="na-donut-seg-primary"
                    cx="70"
                    cy="70"
                    r="52"
                    stroke-dasharray="${participantArc.toFixed(2)} ${circumference.toFixed(2)}"
                    transform="rotate(-90 70 70)"
                  />
                  <circle
                    class="na-donut-seg-success"
                    cx="70"
                    cy="70"
                    r="52"
                    stroke-dasharray="${audienceArc.toFixed(2)} ${circumference.toFixed(2)}"
                    stroke-dashoffset="${(-participantArc).toFixed(2)}"
                    transform="rotate(-90 70 70)"
                  />
                `
                    : ''
                }
                <text x="70" y="67" text-anchor="middle" class="na-donut-total">${totalRegistrations}</text>
                <text x="70" y="84" text-anchor="middle" class="na-donut-sub">Jumlah</text>
              </svg>

              <div class="na-donut-legend">
                <div class="na-legend-item">
                  <span class="na-legend-dot na-dot-primary"></span>
                  <span>Peserta Produk</span>
                  <strong>${totalParticipants} (${totalRegistrations > 0 ? participantRatio : 0}%)</strong>
                </div>
                <div class="na-legend-item">
                  <span class="na-legend-dot na-dot-success"></span>
                  <span>Peminat &amp; Penonton</span>
                  <strong>${totalAudience} (${totalRegistrations > 0 ? 100 - participantRatio : 0}%)</strong>
                </div>
                <div class="na-legend-item">
                  <span class="na-legend-dot na-dot-warning"></span>
                  <span>Terma &amp; Garis Panduan</span>
                  <strong>${dbState.guidelines.length}</strong>
                </div>
                <div class="na-legend-item">
                  <span class="na-legend-dot na-dot-info"></span>
                  <span>Akaun Admin Aktif</span>
                  <strong>${dbState.admins.filter((a) => a.is_active).length}</strong>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Graf Kategori Produk Peserta</span>
            <span class="badge badge-primary">${totalParticipants} Produk</span>
          </div>
          <div class="card-body">
            ${this.renderBarChartHtml(categoryCounts, totalParticipants, 'primary')}
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Graf Laluan Strategik &amp; Status Produk</span>
            <span class="badge badge-primary">MakaKami &middot; MOSC &middot; Jerung</span>
          </div>
          <div class="card-body">
            ${this.renderBarChartHtml(
              [
                { label: 'Berminat MakaKami', count: makakamiYes },
                { label: 'Open Source (MOSC)', count: moscYes },
                { label: 'Terbuka Pelabur (Jerung)', count: jerungYes },
                ...statusCounts,
              ],
              Math.max(totalParticipants, 1),
              'warning'
            )}
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Graf Latar Belakang Penonton</span>
            <span class="badge badge-primary">${totalAudience} Penonton</span>
          </div>
          <div class="card-body">
            ${this.renderBarChartHtml(backgroundCounts, totalAudience, 'success')}
          </div>
        </article>
      </div>
    `;
  }

  private countByField(
    values: string[],
    preferredOrder: readonly string[]
  ): Array<{ label: string; count: number }> {
    const counts = new Map<string, number>();
    for (const key of preferredOrder) {
      counts.set(key, 0);
    }
    for (const raw of values) {
      const label = raw.trim() || 'Lain-lain';
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
  }

  private renderBarChartHtml(
    items: Array<{ label: string; count: number }>,
    denominator: number,
    tone: 'primary' | 'success' | 'warning'
  ): string {
    const safeTotal = Math.max(denominator, 1);
    return `
      <div class="na-chart-list">
        ${items
          .map((item) => {
            const pct = denominator > 0 ? Math.round((item.count / safeTotal) * 100) : 0;
            return `
              <div class="na-chart-row">
                <div class="na-chart-meta">
                  <span>${this.escapeHtml(item.label)}</span>
                  <strong>${item.count} <small class="na-muted">(${pct}%)</small></strong>
                </div>
                <div class="na-chart-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                  <div class="na-chart-fill na-fill-${tone}" style="width: ${pct}%;"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  private buildAdminSettingsHtml(
    dbState: KaryaTechDatabaseState,
    handlers: AdminHandlers
  ): string {
    return `
      <article class="card na-card">
        <div class="card-header">
          <span>Fail Vault SQLite3 Terenkripsi (<code>karyatech.sqlite.enc</code>)</span>
          <span class="badge badge-primary">AES-256-GCM &middot; KTENC01</span>
        </div>
        <div class="card-body">
          <p class="card-text" style="margin-bottom: 1rem;">
            Muat turun fail pangkalan data dalam format terenkripsi (<code>karyatech.sqlite.enc</code>) untuk disimpan di repositori <code>database/karyatech.sqlite.enc</code>. Fail ini tidak boleh dibuka atau dibaca tanpa kunci dekripsi.
          </p>
          <div class="btn-group-row" style="margin-bottom: 1rem;">
            <button type="button" id="admin-download-vault" class="btn btn-primary">Muat Turun Fail karyatech.sqlite.enc</button>
          </div>

          <div class="kt-form-grid" style="margin-top: 1rem;">
            <label class="kt-field">
              <span>Muat Naik Fail Vault (.sqlite.enc)</span>
              <input type="file" id="admin-upload-vault-file" accept=".enc,.sqlite.enc" />
            </label>
            <label class="kt-field">
              <span>Kunci Dekripsi Fail Vault</span>
              <input type="password" id="admin-upload-vault-pass" placeholder="Kunci fail .sqlite.enc..." />
            </label>
          </div>
          <div class="btn-group-row" style="margin-bottom: 1rem;">
            <button type="button" id="admin-import-vault-btn" class="btn btn-outline-secondary">Pulihkan Dari Fail .sqlite.enc</button>
          </div>
          <div id="admin-vault-status" class="kt-form-result" hidden></div>
        </div>
      </article>

      <article class="card na-card">
        <div class="card-header">
          <span>Sambungan API RSVP Terus (karyatechmy.github.io/RSVP)</span>
          <span class="badge badge-success">Direct API &middot; Live</span>
        </div>
        <div class="card-body">
          <p class="card-text" style="margin-bottom: 1rem;">
            Laman <code>#/events</code> dan ringkasan acara di halaman utama menyambung secara terus ke API awam
            <code>karyatechmy.github.io/RSVP</code> (<code>?action=apiEvents</code> &amp; <code>?action=apiSpeakers</code>).
            Untuk menarik eksport penuh berserta senarai kehadiran awam (<code>publicRsvp</code>), simpan <code>RSVP_API_KEY</code> di dalam SQLite terenkripsi di bawah.
          </p>
          <div class="kt-form-grid" style="margin-bottom: 0.75rem;">
            <label class="kt-field">
              <span>Portal RSVP</span>
              <input type="url" readonly value="${this.escapeHtml(handlers.rsvpPortalUrl)}" />
            </label>
            <label class="kt-field">
              <span>Endpoint API RSVP Langsung</span>
              <input type="url" readonly value="${this.escapeHtml(handlers.rsvpApiUrl)}" />
            </label>
          </div>
          <form id="admin-rsvp-api-form" class="kt-form">
            <label class="kt-field kt-field-full">
              <span>RSVP API Key Eksport (Pilihan — disimpan terenkripsi dalam <code>integrations</code>)</span>
              <input type="password" name="rsvp_api_key" value="${this.escapeHtml(handlers.rsvpApiKey)}" placeholder="Masukkan API Key dari papan pemuka Admin RSVP (jika ada)" />
            </label>
            <div class="btn-group-row" style="margin-bottom: 1rem;">
              <button type="submit" class="btn btn-primary">Simpan Kunci API RSVP</button>
              <button type="button" id="admin-rsvp-test-btn" class="btn btn-outline-secondary">Uji Sambungan Live API</button>
              <button type="button" id="admin-rsvp-export-btn" class="btn btn-outline-secondary">Tarik Data Penuh (publicRsvp)</button>
            </div>
            <div id="admin-rsvp-status" class="kt-form-result" hidden></div>
          </form>
        </div>
      </article>

      <article class="card na-card">
        <div class="card-header">
          <span>Sambungan Google Sheets (Disimpan Dalam SQLite Terenkripsi)</span>
          <span class="badge badge-primary">Code.gs &middot; Encrypted Config</span>
        </div>
        <div class="card-body">
          <p class="card-text" style="margin-bottom: 1rem;">
            Pautan Google Sheet, URL Google Apps Script, dan Token Sync Admin disimpan di dalam jadual <code>integrations</code> dalam <code>karyatech.sqlite.enc</code>. Pelawat awam hanya menghantar data melalui endpoint <code>POST</code> (write-only), manakala Admin menggunakan token di bawah untuk menarik data masuk ke SQLite.
          </p>
          <form id="admin-gsheet-form" class="kt-form">
            <label class="kt-field kt-field-full">
              <span>Pautan Google Sheet (Rujukan Admin Sahaja)</span>
              <input type="url" name="sheet_url" value="${this.escapeHtml(dbState.integrations.sheet_url)}" placeholder="https://docs.google.com/spreadsheets/d/..." />
            </label>
            <div class="kt-form-grid">
              <label class="kt-field">
                <span>URL Web App Google Apps Script (<code>/exec</code>)</span>
                <input type="url" name="apps_script_url" value="${this.escapeHtml(dbState.integrations.apps_script_url)}" placeholder="https://script.google.com/macros/s/.../exec" />
              </label>
              <label class="kt-field">
                <span>Token Sync Admin (<code>ADMIN_SYNC_TOKEN</code>)</span>
                <input type="password" name="admin_sync_token" value="${this.escapeHtml(dbState.integrations.admin_sync_token)}" placeholder="Token rahsia yang ditetapkan dalam Code.gs" />
              </label>
            </div>
            <p class="page-subtitle" style="margin-bottom: 1rem;">
              <strong>Sync Terakhir:</strong> ${this.escapeHtml(dbState.integrations.last_synced_at || 'Belum pernah disegerakkan')}
            </p>
            <div class="btn-group-row" style="margin-bottom: 1rem;">
              <button type="submit" class="btn btn-primary">Simpan Tetapan Google Sheets</button>
              <button type="button" id="admin-gsheet-sync-btn" class="btn btn-outline-secondary">Tarik / Sync Data Dari Google Sheets</button>
            </div>
            <div id="admin-gsheet-status" class="kt-form-result" hidden></div>
          </form>
        </div>
      </article>

      <article class="card na-card">
        <div class="card-header">
          <span>Sandaran JSON Terenkripsi (AES-GCM)</span>
          <span class="badge badge-primary">Zero Plaintext</span>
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
            <button type="button" id="admin-import-enc" class="btn btn-outline-secondary">Pulihkan Dari Sandaran Encrypted</button>
          </div>
          <label class="kt-field kt-field-full">
            <span>Output / Input Sandaran Encrypted JSON</span>
            <textarea id="admin-crypto-output" rows="4" placeholder="Hasil eksport encrypted JSON akan muncul di sini. Tampal payload encrypted di sini untuk memulihkan data..."></textarea>
          </label>
          <div id="admin-crypto-status" class="kt-form-result" hidden></div>
        </div>
      </article>
    `;
  }

  private bindAdminSettingsEvents(handlers: AdminHandlers): void {
    const passInput = document.querySelector<HTMLInputElement>('#admin-crypto-pass');
    const cryptoOutput = document.querySelector<HTMLTextAreaElement>('#admin-crypto-output');
    const cryptoStatus = document.querySelector<HTMLElement>('#admin-crypto-status');
    const vaultStatus = document.querySelector<HTMLElement>('#admin-vault-status');
    const gsheetForm = document.querySelector<HTMLFormElement>('#admin-gsheet-form');
    const gsheetStatus = document.querySelector<HTMLElement>('#admin-gsheet-status');
    const rsvpForm = document.querySelector<HTMLFormElement>('#admin-rsvp-api-form');
    const rsvpStatus = document.querySelector<HTMLElement>('#admin-rsvp-status');

    const showRsvpStatus = (msg: string): void => {
      if (rsvpStatus) {
        rsvpStatus.hidden = false;
        rsvpStatus.textContent = msg;
      }
    };

    rsvpForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const raw = Object.fromEntries(new FormData(rsvpForm).entries());
      const key = String(raw.rsvp_api_key ?? '').trim();
      try {
        await handlers.onSaveRsvpApiKey(key);
        showRsvpStatus('Kunci API RSVP berjaya disimpan ke dalam jadual integrations (SQLite terenkripsi)!');
      } catch (err) {
        showRsvpStatus(`Gagal menyimpan kunci API RSVP: ${err instanceof Error ? err.message : 'Ralat'}`);
      }
    });

    document.querySelector('#admin-rsvp-test-btn')?.addEventListener('click', async () => {
      showRsvpStatus('Menguji sambungan terus ke API karyatechmy.github.io/RSVP...');
      try {
        const res = await handlers.onTestRsvpApi();
        showRsvpStatus(
          `Sambungan berjaya (${res.source})! ${res.events.length} acara aktif, ${res.summary.confirmed} hadir, ${res.summary.maybe} mungkin (${res.summary.total} jumlah RSVP).`
        );
      } catch (err) {
        showRsvpStatus(`Ralat sambungan API RSVP: ${err instanceof Error ? err.message : 'Gagal'}`);
      }
    });

    document.querySelector('#admin-rsvp-export-btn')?.addEventListener('click', async () => {
      const keyInput = rsvpForm?.querySelector<HTMLInputElement>('input[name="rsvp_api_key"]');
      const key = (keyInput?.value ?? '').trim();
      if (!key) {
        showRsvpStatus('Sila masukkan RSVP API Key dahulu untuk menggunakan endpoint publicRsvp.');
        return;
      }
      showRsvpStatus('Sedang menarik eksport publicRsvp (acara + senarai kehadiran awam)...');
      try {
        const res = await handlers.onFetchPublicRsvpExport(key);
        showRsvpStatus(
          `Eksport berjaya! ${res.events.length} acara aktif & ${res.attendees.length} rekod kehadiran awam dikemaskini ke cache.`
        );
      } catch (err) {
        showRsvpStatus(`Ralat publicRsvp: ${err instanceof Error ? err.message : 'Gagal'}`);
      }
    });

    const showCryptoStatus = (msg: string): void => {
      if (cryptoStatus) {
        cryptoStatus.hidden = false;
        cryptoStatus.textContent = msg;
      }
    };
    const showVaultStatus = (msg: string): void => {
      if (vaultStatus) {
        vaultStatus.hidden = false;
        vaultStatus.textContent = msg;
      }
    };
    const showGsheetStatus = (msg: string): void => {
      if (gsheetStatus) {
        gsheetStatus.hidden = false;
        gsheetStatus.textContent = msg;
      }
    };

    document.querySelector('#admin-download-vault')?.addEventListener('click', async () => {
      try {
        const bytes = await handlers.onDownloadEncryptedVault();
        const bufferCopy = new Uint8Array(bytes).buffer;
        const blob = new Blob([bufferCopy], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'karyatech.sqlite.enc';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        showVaultStatus('Fail karyatech.sqlite.enc (AES-256-GCM) berjaya dimuat turun!');
      } catch (err) {
        showVaultStatus(`Ralat muat turun vault: ${err instanceof Error ? err.message : 'Gagal'}`);
      }
    });

    document.querySelector('#admin-import-vault-btn')?.addEventListener('click', async () => {
      const fileInput = document.querySelector<HTMLInputElement>('#admin-upload-vault-file');
      const vaultPass = document.querySelector<HTMLInputElement>('#admin-upload-vault-pass')?.value ?? '';
      const file = fileInput?.files?.[0];
      if (!file || !vaultPass) {
        showVaultStatus('Sila pilih fail .sqlite.enc dan masukkan kunci dekripsi.');
        return;
      }
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await handlers.onImportEncryptedVault(bytes, vaultPass);
        showVaultStatus('Fail vault terenkripsi berjaya didekripsi dan dimuatkan!');
      } catch {
        showVaultStatus('Gagal membuka vault: kunci dekripsi salah atau format fail tidak sah.');
      }
    });

    gsheetForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const raw = Object.fromEntries(new FormData(gsheetForm).entries());
      try {
        await handlers.onSaveGoogleSheetIntegration({
          sheet_url: String(raw.sheet_url ?? ''),
          apps_script_url: String(raw.apps_script_url ?? ''),
          admin_sync_token: String(raw.admin_sync_token ?? ''),
        });
        showGsheetStatus(
          'Tetapan Google Sheets berjaya disimpan ke dalam jadual integrations (SQLite terenkripsi)!'
        );
      } catch (err) {
        showGsheetStatus(
          `Gagal menyimpan tetapan: ${err instanceof Error ? err.message : 'Ralat'}`
        );
      }
    });

    document.querySelector('#admin-gsheet-sync-btn')?.addEventListener('click', async () => {
      showGsheetStatus('Sedang menarik rekod daripada Google Sheets...');
      try {
        const result = await handlers.onSyncGoogleSheets();
        showGsheetStatus(
          `Sync selesai! ${result.addedParticipants} peserta baharu dan ${result.addedAudience} penonton baharu ditambah ke SQLite terenkripsi.`
        );
      } catch (err) {
        showGsheetStatus(
          `Ralat sync Google Sheets: ${err instanceof Error ? err.message : 'Gagal'}`
        );
      }
    });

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
  }

  private buildAdminAdminsHtml(
    dbState: KaryaTechDatabaseState,
    currentAdmin: AdminUser
  ): string {
    return `
      <article class="card na-card">
        <div class="card-header">
          <span>Senarai Akaun Admin Dalam Database (jadual <code>admins</code>)</span>
          <span class="badge badge-primary">${dbState.admins.length} Akaun</span>
        </div>
        <div class="card-body">
          <div class="kt-table-wrap">
            <table class="kt-table">
              <thead>
                <tr>
                  <th>Nama Pengguna</th>
                  <th>Peranan</th>
                  <th>Status</th>
                  <th>Log Masuk Terakhir</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${dbState.admins
                  .map(
                    (admin) => `
                  <tr>
                    <td>
                      <strong>${this.escapeHtml(admin.username)}</strong>
                      ${admin.id === currentAdmin.id ? ' <span class="badge badge-primary">Anda</span>' : ''}<br />
                      <small>${this.escapeHtml(admin.display_name)}</small>
                    </td>
                    <td><span class="badge badge-primary">${this.escapeHtml(admin.role)}</span></td>
                    <td>
                      <span class="badge ${admin.is_active ? 'badge-success' : 'badge-warning'}">
                        ${admin.is_active ? 'Aktif' : 'Dinyahaktifkan'}
                      </span>
                    </td>
                    <td><small>${this.escapeHtml(admin.last_login_at || 'Belum pernah')}</small></td>
                    <td>
                      <div class="btn-group-row">
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-toggle-admin" data-id="${admin.id}" ${admin.id === currentAdmin.id ? 'disabled' : ''}>
                          ${admin.is_active ? 'Nyahaktif' : 'Aktifkan'}
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-pass-admin" data-id="${admin.id}" data-username="${this.escapeHtml(admin.username)}">
                          Tukar Kata Laluan
                        </button>
                        <button type="button" class="btn btn-outline-secondary btn-sm kt-del-admin" data-id="${admin.id}" ${admin.id === currentAdmin.id ? 'disabled' : ''}>
                          Padam
                        </button>
                      </div>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <div id="admin-accounts-status" class="kt-form-result" style="margin-top: 1rem;" hidden></div>
        </div>
      </article>

      <div class="na-grid-2">
        <article class="card na-card">
          <div class="card-header">
            <span>Tambah Akaun Admin Baharu</span>
            <span class="badge badge-primary">PBKDF2-SHA256</span>
          </div>
          <div class="card-body">
            <form id="admin-create-user-form" class="kt-form">
              <label class="kt-field kt-field-full">
                <span>Nama Pengguna *</span>
                <input type="text" name="username" required placeholder="cth: moderator1" />
              </label>
              <label class="kt-field kt-field-full">
                <span>Nama Paparan</span>
                <input type="text" name="display_name" placeholder="cth: Moderator KaryaTech" />
              </label>
              <label class="kt-field kt-field-full">
                <span>Peranan *</span>
                <select name="role" required>
                  <option value="admin">Admin</option>
                  <option value="superadmin">Superadmin</option>
                </select>
              </label>
              <label class="kt-field kt-field-full">
                <span>Kata Laluan (min. 8 aksara) *</span>
                <input type="password" name="password" required minlength="8" autocomplete="new-password" placeholder="••••••••" />
              </label>
              <div id="admin-create-user-result" class="kt-form-result" hidden></div>
              <button type="submit" class="btn btn-primary">Simpan Admin Ke Database</button>
            </form>
          </div>
        </article>

        <article class="card na-card">
          <div class="card-header">
            <span>Tukar Kata Laluan Akaun Anda</span>
            <span class="badge badge-warning">AES-256-GCM</span>
          </div>
          <div class="card-body">
            <form id="admin-change-dbkey-form" class="kt-form">
              <label class="kt-field kt-field-full">
                <span>Kata Laluan Semasa *</span>
                <input type="password" name="currentPassphrase" required autocomplete="current-password" placeholder="Masukkan kata laluan semasa..." />
              </label>
              <label class="kt-field kt-field-full">
                <span>Kata Laluan Baharu (min. 8 aksara) *</span>
                <input type="password" name="newPassphrase" required minlength="8" autocomplete="new-password" placeholder="Masukkan kata laluan baharu..." />
              </label>
              <div id="admin-change-dbkey-result" class="kt-form-result" hidden></div>
              <button type="submit" class="btn btn-primary">Kemas Kini Kata Laluan &amp; Kunci Vault</button>
            </form>
          </div>
        </article>
      </div>
    `;
  }

  private bindAdminAdminsEvents(
    _dbState: KaryaTechDatabaseState,
    _currentAdmin: AdminUser,
    handlers: AdminHandlers
  ): void {
    const accountsStatus = document.querySelector<HTMLElement>('#admin-accounts-status');
    const showAccountsStatus = (msg: string): void => {
      if (accountsStatus) {
        accountsStatus.hidden = false;
        accountsStatus.textContent = msg;
      }
    };

    document.querySelectorAll<HTMLButtonElement>('.kt-toggle-admin').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        if (!id) return;
        try {
          await handlers.onToggleAdminActive(id);
        } catch (err) {
          showAccountsStatus(err instanceof Error ? err.message : 'Gagal mengemas kini status.');
        }
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.kt-del-admin').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        if (!id) return;
        try {
          await handlers.onDeleteAdmin(id);
        } catch (err) {
          showAccountsStatus(err instanceof Error ? err.message : 'Gagal memadam admin.');
        }
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.kt-pass-admin').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.id);
        const username = btn.dataset.username ?? 'admin';
        if (!id) return;
        const nextPass = window.prompt(
          `Masukkan kata laluan baharu untuk "${username}" (minimum 8 aksara):`
        );
        if (nextPass === null) return;
        if (nextPass.length < 8) {
          showAccountsStatus('Kata laluan baharu mestilah sekurang-kurangnya 8 aksara.');
          return;
        }
        try {
          await handlers.onResetAdminPassword(id, nextPass);
          showAccountsStatus(`Kata laluan untuk "${username}" berjaya dikemas kini dalam database.`);
        } catch (err) {
          showAccountsStatus(err instanceof Error ? err.message : 'Gagal menukar kata laluan.');
        }
      });
    });

    const createForm = document.querySelector<HTMLFormElement>('#admin-create-user-form');
    const createResult = document.querySelector<HTMLElement>('#admin-create-user-result');
    createForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (createResult) createResult.hidden = true;
      const raw = Object.fromEntries(new FormData(createForm).entries());
      try {
        await handlers.onCreateAdmin({
          username: String(raw.username ?? ''),
          display_name: String(raw.display_name ?? ''),
          password: String(raw.password ?? ''),
          role: String(raw.role ?? 'admin') === 'superadmin' ? 'superadmin' : 'admin',
        });
      } catch (err) {
        if (createResult) {
          createResult.hidden = false;
          createResult.textContent = err instanceof Error ? err.message : 'Gagal menambah admin.';
        }
      }
    });

    const dbKeyForm = document.querySelector<HTMLFormElement>('#admin-change-dbkey-form');
    const dbKeyResult = document.querySelector<HTMLElement>('#admin-change-dbkey-result');
    dbKeyForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (dbKeyResult) dbKeyResult.hidden = true;
      const raw = Object.fromEntries(new FormData(dbKeyForm).entries());
      try {
        await handlers.onChangeDbPassphrase(
          String(raw.currentPassphrase ?? ''),
          String(raw.newPassphrase ?? '')
        );
        dbKeyForm.reset();
        if (dbKeyResult) {
          dbKeyResult.hidden = false;
          dbKeyResult.textContent =
            'Kunci enkripsi database berjaya ditukar! Sila muat turun fail karyatech.sqlite.enc yang baharu di Dashboard.';
        }
      } catch (err) {
        if (dbKeyResult) {
          dbKeyResult.hidden = false;
          dbKeyResult.textContent = err instanceof Error ? err.message : 'Gagal menukar kunci enkripsi.';
        }
      }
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
              Mailing List WhatsApp (${dbState.audience.length})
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
          <span>Mailing List &amp; Notifikasi Event WhatsApp (Wasapla.org)</span>
          <div class="btn-group-row">
            <span class="badge badge-primary">${dbState.audience.length} Rekod</span>
            ${
              dbState.audience.length > 0
                ? `<button type="button" id="admin-copy-wasapla-btn" class="btn btn-outline-secondary btn-sm">Salin No. WhatsApp</button>
                   <button type="button" id="admin-export-wasapla-csv-btn" class="btn btn-primary btn-sm">Eksport CSV Wasapla</button>`
                : ''
            }
          </div>
        </div>
        <div class="card-body">
          <div id="admin-wasapla-status" class="kt-form-result" hidden style="margin-bottom: 0.75rem;"></div>
          ${
            dbState.audience.length === 0
              ? '<p class="card-text">Belum ada pendaftaran mailing list buat masa ini.</p>'
              : `
            <div class="kt-table-wrap">
              <table class="kt-table" id="na-audience-table">
                <thead>
                  <tr>
                    <th>Nama &amp; Kontak</th>
                    <th>Latar Belakang</th>
                    <th>Segmen Minat</th>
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

  private bindAdminUsersEvents(
    handlers: AdminHandlers,
    dbState?: KaryaTechDatabaseState
  ): void {
    const normalizeMyPhone = (raw: string): string => {
      const digits = raw.replace(/\D/g, '');
      if (digits.startsWith('60')) return digits;
      if (digits.startsWith('0')) return `60${digits.slice(1)}`;
      return digits;
    };

    const wasaplaStatus = document.querySelector<HTMLElement>('#admin-wasapla-status');
    document.querySelector('#admin-copy-wasapla-btn')?.addEventListener('click', async () => {
      const phones = (dbState?.audience ?? [])
        .map((a) => normalizeMyPhone(a.phone))
        .filter((p) => p.length >= 10);
      const unique = Array.from(new Set(phones));
      try {
        await navigator.clipboard.writeText(unique.join('\n'));
        if (wasaplaStatus) {
          wasaplaStatus.hidden = false;
          wasaplaStatus.textContent = `${unique.length} nombor WhatsApp (format 60...) disalin ke papan keratan untuk Wasapla.org.`;
        }
      } catch {
        if (wasaplaStatus) {
          wasaplaStatus.hidden = false;
          wasaplaStatus.textContent = `Gagal menyalin automatik. Sila gunakan butang Eksport CSV Wasapla (${unique.length} nombor).`;
        }
      }
    });

    document.querySelector('#admin-export-wasapla-csv-btn')?.addEventListener('click', () => {
      const csvCell = (val: string): string => {
        const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const rows = (dbState?.audience ?? []).map((a) => [
        csvCell(a.full_name),
        csvCell(normalizeMyPhone(a.phone)),
        csvCell(a.email),
        csvCell(a.background),
        csvCell(a.purpose),
        csvCell(a.created_at),
      ]);
      const csv = ['name,phone,email,background,segment_interest,created_at', ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'karyatech-wasapla-mailing-list.csv';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      if (wasaplaStatus) {
        wasaplaStatus.hidden = false;
        wasaplaStatus.textContent = `${rows.length} rekod mailing list dieksport ke karyatech-wasapla-mailing-list.csv.`;
      }
    });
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
          <h1>KaryaTech ${this.escapeHtml(metadata.version)} Architecture</h1>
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
                  value="KaryaTech Sample Payload"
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
                  src="${brandLogoUrl}"
                  alt=""
                  width="428"
                  height="403"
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
          <div class="container">
            <div id="pwa-install-banner" class="pwa-banner" hidden role="region" aria-label="Pasang aplikasi KaryaTech">
              <div class="pwa-banner-info">
                <img src="${brandLogoUrl}" alt="" width="36" height="36" class="pwa-banner-icon" />
                <div>
                  <strong>Pasang KaryaTech sebagai Aplikasi</strong>
                  <span id="pwa-banner-desc">Akses pantas dari skrin utama telefon &amp; sokongan luar talian.</span>
                </div>
              </div>
              <div class="pwa-banner-actions">
                <button type="button" id="pwa-banner-install-btn" class="btn btn-primary btn-sm">Pasang App</button>
                <button type="button" id="pwa-banner-dismiss-btn" class="btn btn-outline-secondary btn-sm" aria-label="Tutup">&times;</button>
              </div>
            </div>
          </div>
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
            ${['/','/events','/daftar-peserta','/stories','/garis-panduan']
              .map((routePath) => NAV_ITEMS.find((n) => n.path === routePath))
              .filter((item): item is NavItemConfig => Boolean(item))
              .map((item) => {
                const isCenter = item.path === '/daftar-peserta';
                return `
              <li class="${isCenter ? 'bottom-nav-item-center' : ''}">
                <a
                  class="bottom-nav-link ${isCenter ? 'bottom-nav-link-center' : ''}"
                  data-route="${this.escapeHtml(item.path)}"
                  href="#${item.path}"
                >
                  <span class="bottom-nav-icon-wrap">${item.iconSvg}</span>
                  <span class="bottom-nav-label">${this.escapeHtml(item.shortLabel)}</span>
                </a>
              </li>
            `;
              })
              .join('')}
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
      footerBrand.textContent = `${metadata.appName} ${metadata.version} · Laravel-Git MVC`;
    }
    if (footerMeta) {
      footerMeta.textContent = `Direct API: karyatechmy.github.io/RSVP · Data Mode: ${metadata.dataMode}`;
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

    this.bindPwaInstallUi();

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

  private bindPwaInstallUi(): void {
    const pwa = this.pwaInstallService;
    if (!pwa) return;

    const banner = this.root.querySelector<HTMLElement>('#pwa-install-banner');
    const bannerDesc = this.root.querySelector<HTMLElement>('#pwa-banner-desc');
    const bannerInstallBtn = this.root.querySelector<HTMLButtonElement>('#pwa-banner-install-btn');
    const bannerDismissBtn = this.root.querySelector<HTMLButtonElement>('#pwa-banner-dismiss-btn');

    bannerInstallBtn?.addEventListener('click', () => {
      void pwa.triggerInstall();
    });

    bannerDismissBtn?.addEventListener('click', () => {
      pwa.dismissBanner();
    });

    if (this.pwaUnsubscribe) {
      this.pwaUnsubscribe();
      this.pwaUnsubscribe = null;
    }

    this.pwaUnsubscribe = pwa.subscribe((state) => {
      if (banner) {
        // Show banner only when the browser provides a direct native install prompt (no guide modal)
        banner.hidden = state.isInstalled || state.bannerDismissed || !state.canPrompt;
      }
      if (bannerDesc) {
        bannerDesc.textContent =
          'Klik Pasang App untuk tambah KaryaTech terus ke skrin utama.';
      }
    });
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
