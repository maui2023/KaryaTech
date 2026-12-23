import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

function encryptedSqliteVaultPlugin(): Plugin {
  const encryptedDbPath = path.resolve(process.cwd(), 'database/karyatech.sqlite.enc');

  return {
    name: 'karyatech-encrypted-sqlite-vault',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? '').split('?')[0];
        if (cleanUrl === '/database/karyatech.sqlite.enc' || cleanUrl.endsWith('/database/karyatech.sqlite.enc')) {
          if (fs.existsSync(encryptedDbPath)) {
            res.setHeader('Content-Type', 'application/octet-stream');
            res.setHeader('Cache-Control', 'no-store');
            fs.createReadStream(encryptedDbPath).pipe(res);
            return;
          }
          res.statusCode = 404;
          res.end('Encrypted vault not initialized.');
          return;
        }
        next();
      });
    },
    generateBundle() {
      if (fs.existsSync(encryptedDbPath)) {
        this.emitFile({
          type: 'asset',
          fileName: 'database/karyatech.sqlite.enc',
          source: fs.readFileSync(encryptedDbPath),
        });
      }
    },
  };
}

function readEnvExampleValue(key: string): string | undefined {
  const examplePath = path.resolve(process.cwd(), '.env.example');
  if (!fs.existsSync(examplePath)) {
    return undefined;
  }

  const lines = fs.readFileSync(examplePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || match[1] !== key) {
      continue;
    }
    const rawValue = (match[2] ?? '').trim();
    return rawValue.replace(/^["']|["']$/g, '');
  }

  return undefined;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const base = process.env.VITE_BASE_PATH ?? (repoName ? `/${repoName}/` : './');

  const mobileNavMode =
    process.env.VITE_MOBILE_NAV_MODE ??
    env.VITE_MOBILE_NAV_MODE ??
    readEnvExampleValue('VITE_MOBILE_NAV_MODE') ??
    'bottom-nav';

  const googleSheetsWebappUrl =
    process.env.VITE_GOOGLE_SHEETS_WEBAPP_URL ??
    env.VITE_GOOGLE_SHEETS_WEBAPP_URL ??
    readEnvExampleValue('VITE_GOOGLE_SHEETS_WEBAPP_URL') ??
    '';

  const rsvpPortalUrl =
    process.env.VITE_RSVP_PORTAL_URL ??
    env.VITE_RSVP_PORTAL_URL ??
    readEnvExampleValue('VITE_RSVP_PORTAL_URL') ??
    'https://karyatechmy.github.io/RSVP';

  const rsvpApiUrl =
    process.env.VITE_RSVP_API_URL ??
    env.VITE_RSVP_API_URL ??
    readEnvExampleValue('VITE_RSVP_API_URL') ??
    'https://script.google.com/macros/s/AKfycbwVQ8d6cBJ8U-xWZhu-eNqdSLO8xETOd3rgkPxZxqZqpZUABrt7ywUmTskhMzY2xD5dWw/exec';

  const rsvpPublicJsonUrl =
    process.env.VITE_RSVP_PUBLIC_JSON_URL ??
    env.VITE_RSVP_PUBLIC_JSON_URL ??
    readEnvExampleValue('VITE_RSVP_PUBLIC_JSON_URL') ??
    'https://karyatechmy.github.io/data/rsvp-public.json';

  return {
    base,
    plugins: [encryptedSqliteVaultPlugin()],
    define: {
      'import.meta.env.VITE_MOBILE_NAV_MODE': JSON.stringify(mobileNavMode),
      'import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL': JSON.stringify(
        googleSheetsWebappUrl
      ),
      'import.meta.env.VITE_RSVP_PORTAL_URL': JSON.stringify(rsvpPortalUrl),
      'import.meta.env.VITE_RSVP_API_URL': JSON.stringify(rsvpApiUrl),
      'import.meta.env.VITE_RSVP_PUBLIC_JSON_URL': JSON.stringify(rsvpPublicJsonUrl),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      emptyOutDir: true,
    },
  };
});
