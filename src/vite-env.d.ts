/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_DATA_MODE?: string;
  readonly VITE_APP_TAGLINE?: string;
  readonly VITE_MOBILE_NAV_MODE?: string;
  readonly VITE_GOOGLE_SHEETS_WEBAPP_URL?: string;
  readonly VITE_RSVP_PORTAL_URL?: string;
  readonly VITE_RSVP_API_URL?: string;
  readonly VITE_RSVP_PUBLIC_JSON_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
