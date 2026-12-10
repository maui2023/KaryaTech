# Laravel-GIT

[Baca dalam Bahasa Melayu (README-MY.md)](README-MY.md)

**Laravel-GIT** is a modern **TypeScript** web framework inspired by **Laravel's** clean architectural patterns and developer experience (*Routes*, *Controllers*, *Services*, *Models*, *Views*), engineered specifically for static hosting on **GitHub Pages**, powered by **GitHub Actions** CI/CD, ready as a **Progressive Web App (PWA)**, and integrated with an **encrypted SQLite3** workflow.

🌐 **Live Demo:** [https://maui2023.github.io/Laravel-GIT](https://maui2023.github.io/Laravel-GIT)

---

## ✨ Key Features

* **Laravel-Inspired MVC Architecture (TypeScript):** Clean, modular directory structure (`routes/`, `controllers/`, `services/`, `models/`, `views/`) with strict TypeScript checking and hash-based routing (`#/`).
* **Bootstrap-Style Custom CSS UI (Zero External CSS Frameworks):** Crisp light-mode-first interface built with pure custom CSS (without importing Bootstrap CSS), complete with a **Dark / Light Mode** icon toggle saved in `localStorage`.
* **Responsive Sticky Navigation & Configurable Mobile Bar:**
  * **Desktop (`≥ 768px`):** Sticky top header menu and sticky bottom footer.
  * **Mobile (`< 768px`):** Sticky top header with **Bottom Navigation Bar** (`bottom-nav`, default icon bar) or **Animated Burger Dropdown Menu** (`burger`), switchable via `VITE_MOBILE_NAV_MODE` in `.env` / `.env.example`.
* **PWA Ready:** Includes `manifest.webmanifest`, offline-capable service worker (`sw.js`), square PNG app icons (`192×192`, `512×512`, `180×180`), and relative `./` paths compatible with GitHub Pages subpaths.
* **GitHub Pages Ready:** Optimized for ultra-fast static asset bundling via **Vite** without requiring a traditional PHP server.
* **Zero Hardcoded Secrets & Encrypted SQLite3 Workflow:** Sensitive credentials stay exclusively in **GitHub Actions Secrets** (`SQLITE_ENCRYPTION_KEY`) to encrypt `.sqlite` artifacts inside isolated CI runners—never bundled into `dist/`.

---

## 📁 Project Structure

```text
laravel-git/
├── database/
│   └── schema.sql                  # SQLite3 schema (only encrypted karyatech.sqlite.enc is stored)
├── scripts/
│   ├── db-vault.mjs                # CLI to init, encrypt, decrypt, verify & manage admins
│   └── google-apps-script/
│       └── Code.gs                 # Google Sheets write-only intake + token-gated admin sync
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png    # 180x180 iOS touch icon
│   │   ├── icon-192.png            # 192x192 PWA icon
│   │   └── icon-512.png            # 512x512 PWA & maskable icon
│   ├── manifest.webmanifest        # PWA web app manifest
│   └── sw.js                       # Service worker for offline shell & asset caching
├── src/
│   ├── assets/
│   │   ├── laravel-hero.gif        # Landing page hero banner
│   │   └── laravel-logo.webp       # Navbar & favicon brand logo
│   ├── controllers/
│   │   └── HomeController.ts       # Request & view orchestration
│   ├── core/
│   │   ├── EncryptionService.ts    # Client-side Web Crypto AES-GCM sandbox
│   │   └── Router.ts               # Hash-based client-side routing engine
│   ├── models/
│   │   └── RecordModel.ts          # Data schemas & runtime validators
│   ├── routes/
│   │   └── web.ts                  # Application route definitions
│   ├── services/
│   │   └── SqliteService.ts        # Async data & environment service layer
│   ├── styles/
│   │   └── main.css                # Pure custom Bootstrap-inspired light/dark CSS
│   ├── views/
│   │   └── HomeView.ts             # XSS-safe UI view templates & shell controls
│   ├── main.ts                     # Application bootstrap & service worker registration
│   └── vite-env.d.ts               # Vite environment typings
├── .env.example                    # Example environment configuration
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── README-MY.md
```

---

## ⚙️ Environment Configuration (`.env.example`)

Copy `.env.example` to `.env` (or edit `.env.example` directly for `VITE_MOBILE_NAV_MODE`) to customize the application:

```dotenv
VITE_APP_NAME="Laravel-GIT"
VITE_APP_VERSION="2027"
VITE_DATA_MODE="sample"
VITE_APP_TAGLINE="Serverless Laravel-Inspired TypeScript Framework for GitHub Pages"
# Mobile navigation mode: "bottom-nav" (default mobile bottom icon menu) | "burger" (animated dropdown)
VITE_MOBILE_NAV_MODE="bottom-nav"
```

* `VITE_MOBILE_NAV_MODE="bottom-nav"` *(Default)*: Uses an icon-based bottom navigation bar on mobile (`< 768px`) while keeping the sticky top header and sticky desktop footer.
* `VITE_MOBILE_NAV_MODE="burger"`: Uses a collapsible animated burger dropdown menu in the top header on mobile (`< 768px`).

---

## 🔐 Security & Secret Management

1. **Encrypted SQLite3 Vault (`database/karyatech.sqlite.enc`):** Plaintext `.sqlite` files are never committed to Git or bundled into `dist/`. The database is encrypted at rest using **AES-256-GCM + PBKDF2-SHA256** (`KTENC01` binary format) and contains an `admins` table with salted PBKDF2-SHA256 password hashes (zero hardcoded passwords in frontend code).
2. **CLI Vault Commands:**
   ```bash
   npm run db:init       # Create encrypted database/karyatech.sqlite.enc + first superadmin
   npm run db:add-admin  # Add or update an admin account inside karyatech.sqlite.enc
   npm run db:verify     # Verify decryption & row counts without writing plaintext to disk
   npm run db:encrypt    # Encrypt a local .sqlite file into database/karyatech.sqlite.enc
   npm run db:decrypt    # Decrypt temporarily to database/karyatech.sqlite (gitignored)
   ```
3. **CI Security Gate:** `.github/workflows/deploy.yml` rejects any build if plaintext `.sqlite`, `.sqlite3`, or `.db` files appear in the repository or `dist/`.

---

## 📊 Google Sheets Integration (`Code.gs`)

Because GitHub Pages hosts static read-only files, public registration forms (`#/daftar-peserta` and `#/daftar-penonton`) can forward submissions to a **Google Sheet** via a **write-only** Google Apps Script Web App (`scripts/google-apps-script/Code.gs`), while the full Sheet URL and `ADMIN_SYNC_TOKEN` remain encrypted inside `database/karyatech.sqlite.enc` (`integrations` table) and are accessible only inside `#/admin/settings`.

### Setup Steps

1. **Create a Google Sheet** (you do not need to create tabs manually; `Code.gs` auto-creates `participants` and `audience` sheets with headers).
2. **Open Apps Script:** In your Google Sheet, go to **Extensions → Apps Script** and paste the contents of `scripts/google-apps-script/Code.gs`.
3. **Set `ADMIN_SYNC_TOKEN`:**
   - Either run `setupAdminSyncToken()` once in the Apps Script editor, or go to **Project Settings → Script Properties** and add:
     - Key: `ADMIN_SYNC_TOKEN`
     - Value: a strong random secret token (keep it private!).
4. **Deploy as Web App:**
   - Click **Deploy → New deployment → Select type: Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` (only `doPost` accepts public writes; `doGet` blocks all callers without `ADMIN_SYNC_TOKEN`).
   - Copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).
5. **Configure Public Form Endpoint (GitHub Pages / Build Env):**
   - Set `VITE_GOOGLE_SHEETS_WEBAPP_URL` in `.env` (for local builds) or in GitHub **Settings → Secrets and variables → Actions → Variables** (`VITE_GOOGLE_SHEETS_WEBAPP_URL`), and pass it into `npm run build` if deploying to GitHub Pages.
   - Public visitors submitting `#/daftar-peserta` or `#/daftar-penonton` will now `POST` directly to Google Sheets without seeing any admin token or Sheet URL.
6. **Configure Admin Sync Inside Encrypted SQLite (`#/admin/settings`):**
   - Log in to `#/admin` and open **Settings**.
   - Under **Sambungan Google Sheets**, enter:
     - **Pautan Google Sheet** (private admin reference URL)
     - **URL Web App Google Apps Script** (`/exec`)
     - **Token Sync Admin** (`ADMIN_SYNC_TOKEN` from step 3)
   - Click **Simpan Tetapan Google Sheets**, then click **Tarik / Sync Data Dari Google Sheets** whenever you want to pull new registrations into your encrypted SQLite database (`karyatech.sqlite.enc`).
   - Download the updated `karyatech.sqlite.enc` from **Settings** if you want to commit the updated encrypted vault to `database/karyatech.sqlite.enc`.

---

## 🚀 Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/maui2023/Laravel-GIT.git
cd Laravel-GIT

# 2. (Optional) Create local environment config
cp .env.example .env

# 3. Install dependencies
npm install

# 4. Start the local development server
npm run dev

# 5. Typecheck and build production assets
npm run typecheck
npm run build

# 6. Preview production build locally (including PWA service worker)
npm run preview
```

---

## 📄 License

This project is open-sourced under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE) ([GitHub GPL-3.0](https://github.com/maui2023/Laravel-GIT?tab=GPL-3.0-1-ov-file)).
