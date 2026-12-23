export type DataMode = 'sample' | 'json' | 'sqlite';
export type MobileNavMode = 'burger' | 'bottom-nav';
export type RecordStatus = 'active' | 'encrypted' | 'archived';

export interface RecordItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: RecordStatus;
  version: string;
  encryptedAtRest: boolean;
  updatedAt: string;
  tags: string[];
}

export interface AppMetadata {
  appName: string;
  version: string;
  dataMode: DataMode;
  mobileNavMode: MobileNavMode;
  tagline: string;
  totalRecords: number;
  encryptedRecords: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const VALID_STATUSES: ReadonlySet<string> = new Set([
  'active',
  'encrypted',
  'archived',
]);

/**
 * Validate a candidate record object against the RecordItem schema.
 */
export function validateRecord(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: ['Record must be a non-null object.'] };
  }

  const record = input as Record<string, unknown>;

  if (typeof record.id !== 'number' || !Number.isInteger(record.id) || record.id <= 0) {
    errors.push('Field "id" must be a positive integer.');
  }
  if (typeof record.slug !== 'string' || record.slug.trim().length === 0) {
    errors.push('Field "slug" must be a non-empty string.');
  }
  if (typeof record.title !== 'string' || record.title.trim().length === 0) {
    errors.push('Field "title" must be a non-empty string.');
  }
  if (typeof record.category !== 'string' || record.category.trim().length === 0) {
    errors.push('Field "category" must be a non-empty string.');
  }
  if (typeof record.summary !== 'string' || record.summary.trim().length === 0) {
    errors.push('Field "summary" must be a non-empty string.');
  }
  if (typeof record.status !== 'string' || !VALID_STATUSES.has(record.status)) {
    errors.push('Field "status" must be one of: active, encrypted, archived.');
  }
  if (typeof record.version !== 'string' || record.version.trim().length === 0) {
    errors.push('Field "version" must be a non-empty string.');
  }
  if (typeof record.encryptedAtRest !== 'boolean') {
    errors.push('Field "encryptedAtRest" must be a boolean.');
  }
  if (typeof record.updatedAt !== 'string' || record.updatedAt.trim().length === 0) {
    errors.push('Field "updatedAt" must be a non-empty ISO date string.');
  }
  if (
    !Array.isArray(record.tags) ||
    !record.tags.every((tag) => typeof tag === 'string' && tag.trim().length > 0)
  ) {
    errors.push('Field "tags" must be an array of non-empty strings.');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Type guard verifying that an unknown value conforms to RecordItem.
 */
export function isValidRecord(input: unknown): input is RecordItem {
  return validateRecord(input).valid;
}

export interface SiteInfo {
  hero_kicker: string;
  hero_title: string;
  hero_lead: string;
  event_date: string;
  event_venue: string;
  makakami_desc: string;
  mosc_desc: string;
  jerung_desc: string;
}

export interface GuidelineItem {
  id: number;
  badge: string;
  title: string;
  summary: string;
  sort_order: number;
  updated_at: string;
}

export interface ParticipantSubmission {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  state: string;
  product_name: string;
  category: string;
  status: string;
  demo_url: string;
  summary: string;
  makakami: string;
  mosc: string;
  investor: string;
  created_at: string;
}

export interface AudienceSubmission {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  background: string;
  purpose: string;
  created_at: string;
}

export interface PublicContentSeed {
  siteInfo: SiteInfo;
  guidelines: GuidelineItem[];
}

export interface AdminUser {
  id: number;
  username: string;
  display_name: string;
  role: 'superadmin' | 'admin';
  is_active: boolean;
  last_login_at: string;
  created_at: string;
  updated_at: string;
}

export interface GoogleSheetIntegration {
  sheet_url: string;
  apps_script_url: string;
  admin_sync_token: string;
  last_synced_at: string;
}

export interface KaryaTechDatabaseState {
  siteInfo: SiteInfo;
  guidelines: GuidelineItem[];
  participants: ParticipantSubmission[];
  audience: AudienceSubmission[];
  admins: AdminUser[];
  integrations: GoogleSheetIntegration;
}

export type RsvpLanguage = 'my' | 'en';

export interface RsvpCounts {
  going: number;
  maybe: number;
  notGoing: number;
  total: number;
}

export interface RsvpSpeaker {
  speaker_id: string;
  name: string;
  title: string;
  bio: string;
  image_url: string;
  speaker_type: string;
  presentation_title: string;
  presentation_description: string;
  presentation_slide_url: string;
  presentation_video_url: string;
  poster_url: string;
}

export interface RsvpEventItem {
  event_id: string;
  event_name: string;
  event_date: string;
  event_end_date: string;
  event_time: string;
  event_end_time: string;
  location: string;
  maps_url: string;
  description: string;
  auth_mode: string;
  max_capacity: number;
  status: string;
  image_url: string;
  link_rsvp: string;
  speakers: RsvpSpeaker[];
  counts: RsvpCounts;
  media_override_url?: string;
}

export interface RsvpPublicAttendee {
  event_id: string;
  attendee_name: string;
  organization: string;
  rsvp_status: string;
  updated_at: string;
}

export interface RsvpSummary {
  total: number;
  confirmed: number;
  maybe: number;
  not_going: number;
}

export type RsvpDataSource = 'live-api' | 'public-json' | 'cache' | 'empty';

export interface RsvpEventsResponse {
  ok: boolean;
  source: RsvpDataSource;
  fetched_at: string;
  summary: RsvpSummary;
  events: RsvpEventItem[];
  attendees: RsvpPublicAttendee[];
  error?: string;
}

export interface StoryItem {
  id: string;
  kategori: string;
  tajuk: string;
  tarikh: string;
  penulis: string;
  gambar: string;
  ringkasan: string;
  kandungan: string;
}
