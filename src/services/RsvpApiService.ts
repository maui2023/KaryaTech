import eventsMediaJson from '../data/events-media.json';
import {
  type RsvpCounts,
  type RsvpDataSource,
  type RsvpEventItem,
  type RsvpEventsResponse,
  type RsvpPublicAttendee,
  type RsvpSpeaker,
  type RsvpSummary,
} from '../models/RecordModel';

const DEFAULT_RSVP_PORTAL_URL = 'https://karyatechmy.github.io/RSVP';
const DEFAULT_RSVP_API_URL =
  'https://script.google.com/macros/s/AKfycbwVQ8d6cBJ8U-xWZhu-eNqdSLO8xETOd3rgkPxZxqZqpZUABrt7ywUmTskhMzY2xD5dWw/exec';
const DEFAULT_PUBLIC_JSON_FALLBACK_URL =
  'https://karyatechmy.github.io/data/rsvp-public.json';

const RSVP_CACHE_KEY = 'karyatech-rsvp-api-cache-v1';
const RSVP_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

interface EventsMediaEntry {
  media?: {
    type?: string;
    id?: string;
    url?: string;
  };
  slides?: string[];
}

interface CachedRsvpPayload {
  savedAt: number;
  response: RsvpEventsResponse;
}

/**
 * Direct API service connecting KaryaTech (Laravel-Git MVC) to the
 * karyatechmy.github.io/RSVP serverless Google Apps Script API.
 */
export class RsvpApiService {
  public readonly portalUrl: string;
  public readonly apiUrl: string;
  public readonly fallbackJsonUrl: string;

  constructor() {
    this.portalUrl = this.stripTrailingSlash(
      import.meta.env.VITE_RSVP_PORTAL_URL?.trim() || DEFAULT_RSVP_PORTAL_URL
    );
    this.apiUrl =
      import.meta.env.VITE_RSVP_API_URL?.trim() || DEFAULT_RSVP_API_URL;
    this.fallbackJsonUrl =
      import.meta.env.VITE_RSVP_PUBLIC_JSON_URL?.trim() ||
      DEFAULT_PUBLIC_JSON_FALLBACK_URL;
  }

  public getEventRsvpUrl(eventId: string): string {
    return `${this.portalUrl}/#/event/${encodeURIComponent(eventId)}`;
  }

  /**
   * Fetch active public events directly from the RSVP API.
   * Uses a short 3-minute localStorage cache unless forceRefresh is true,
   * and falls back gracefully to karyatechmy.github.io/data/rsvp-public.json or cache.
   */
  public async getEvents(options?: {
    forceRefresh?: boolean;
    limit?: number;
  }): Promise<RsvpEventsResponse> {
    const forceRefresh = Boolean(options?.forceRefresh);
    const limit = options?.limit ?? 0;

    if (!forceRefresh) {
      const cached = this.readCache(RSVP_CACHE_TTL_MS);
      if (cached) {
        return this.applyLimit(cached, limit);
      }
    }

    // 1. Primary: Direct live API call to karyatechmy.github.io/RSVP backend (?action=apiEvents)
    try {
      const liveRes = await this.fetchLiveApiEvents();
      this.writeCache(liveRes);
      return this.applyLimit(liveRes, limit);
    } catch {
      // Fall through to public JSON snapshot
    }

    // 2. Secondary: Public CORS-enabled JSON snapshot on karyatechmy.github.io
    try {
      const fallbackRes = await this.fetchPublicJsonFallback();
      this.writeCache(fallbackRes);
      return this.applyLimit(fallbackRes, limit);
    } catch {
      // Fall through to stale cache
    }

    // 3. Tertiary: Any stale localStorage cache
    const stale = this.readCache(Number.POSITIVE_INFINITY);
    if (stale) {
      return this.applyLimit(
        {
          ...stale,
          source: 'cache',
        },
        limit
      );
    }

    return {
      ok: false,
      source: 'empty',
      fetched_at: new Date().toISOString(),
      summary: { total: 0, confirmed: 0, maybe: 0, not_going: 0 },
      events: [],
      attendees: [],
      error: 'Gagal menyambung ke API RSVP buat masa ini. Sila cuba lagi sebentar nanti.',
    };
  }

  /**
   * Fetch a single event directly from the RSVP API (?action=apiEvent&eventId=...).
   */
  public async getEventById(eventId: string): Promise<RsvpEventItem | null> {
    const cleanId = eventId.trim();
    if (!cleanId) return null;

    try {
      const sep = this.apiUrl.includes('?') ? '&' : '?';
      const url = `${this.apiUrl}${sep}action=apiEvent&eventId=${encodeURIComponent(cleanId)}`;
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        ok?: boolean;
        event?: Record<string, unknown>;
      };
      if (!data.ok || !data.event) {
        throw new Error('Event not found in live API.');
      }
      return this.normalizeEvent(data.event);
    } catch {
      const all = await this.getEvents();
      return all.events.find((e) => e.event_id === cleanId) ?? null;
    }
  }

  /**
   * Fetch all registered speakers directly from the RSVP API (?action=apiSpeakers).
   */
  public async getSpeakers(): Promise<RsvpSpeaker[]> {
    try {
      const sep = this.apiUrl.includes('?') ? '&' : '?';
      const url = `${this.apiUrl}${sep}action=apiSpeakers`;
      const res = await fetch(url, { method: 'GET', redirect: 'follow' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        ok?: boolean;
        speakers?: Array<Record<string, unknown>>;
      };
      if (!data.ok || !Array.isArray(data.speakers)) {
        return [];
      }
      return data.speakers.map((s) => this.normalizeSpeaker(s));
    } catch {
      return [];
    }
  }

  /**
   * Fetch key-gated publicRsvp export (includes public-safe attendee list).
   * Intended for #/admin/settings sync using an API key stored in the encrypted SQLite vault.
   */
  public async fetchPublicRsvpExport(
    apiKey: string,
    customApiUrl?: string
  ): Promise<RsvpEventsResponse> {
    const cleanKey = apiKey.trim();
    const baseUrl = (customApiUrl?.trim() || this.apiUrl);
    if (!cleanKey) {
      throw new Error('API Key RSVP belum dimasukkan.');
    }

    const sep = baseUrl.includes('?') ? '&' : '?';
    const url = `${baseUrl}${sep}action=publicRsvp&api_key=${encodeURIComponent(cleanKey)}`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Ralat HTTP ${res.status} semasa menghubungi API RSVP.`);
    }

    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      updated_at?: string;
      summary?: Partial<RsvpSummary>;
      events?: Array<Record<string, unknown>>;
      attendees?: Array<Record<string, unknown>>;
    };

    if (!data.ok && data.error) {
      throw new Error(data.error);
    }

    const normalized = this.buildResponseFromExport('live-api', data);
    this.writeCache(normalized);
    return normalized;
  }

  /**
   * Return the cached response synchronously if available (used for instant paint).
   */
  public getCachedSnapshot(): RsvpEventsResponse | null {
    return this.readCache(Number.POSITIVE_INFINITY);
  }

  public clearCache(): void {
    try {
      localStorage.removeItem(RSVP_CACHE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  private async fetchLiveApiEvents(): Promise<RsvpEventsResponse> {
    const sep = this.apiUrl.includes('?') ? '&' : '?';
    const url = `${this.apiUrl}${sep}action=apiEvents`;
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      ok?: boolean;
      events?: Array<Record<string, unknown>>;
      error?: string;
    };
    if (!data.ok || !Array.isArray(data.events)) {
      throw new Error(data.error || 'Respons API RSVP tidak sah.');
    }

    const events = data.events
      .map((item) => this.normalizeEvent(item))
      .filter((item) => item.status.toUpperCase() === 'ACTIVE');

    const summary = this.computeSummaryFromEvents(events);

    return {
      ok: true,
      source: 'live-api',
      fetched_at: new Date().toISOString(),
      summary,
      events,
      attendees: [],
    };
  }

  private async fetchPublicJsonFallback(): Promise<RsvpEventsResponse> {
    const res = await fetch(this.fallbackJsonUrl, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      ok?: boolean;
      updated_at?: string;
      summary?: Partial<RsvpSummary>;
      events?: Array<Record<string, unknown>>;
      attendees?: Array<Record<string, unknown>>;
    };

    if (!Array.isArray(data.events)) {
      throw new Error('Format JSON fallback RSVP tidak sah.');
    }

    return this.buildResponseFromExport('public-json', data);
  }

  private buildResponseFromExport(
    source: RsvpDataSource,
    data: {
      updated_at?: string;
      summary?: Partial<RsvpSummary>;
      events?: Array<Record<string, unknown>>;
      attendees?: Array<Record<string, unknown>>;
    }
  ): RsvpEventsResponse {
    const events = (data.events ?? [])
      .map((item) => this.normalizeEvent(item))
      .filter((item) => item.status.toUpperCase() === 'ACTIVE');

    const attendees: RsvpPublicAttendee[] = (data.attendees ?? []).map((a) => ({
      event_id: String(a.event_id ?? ''),
      attendee_name: String(a.attendee_name ?? 'Peserta'),
      organization: String(a.organization ?? ''),
      rsvp_status: String(a.rsvp_status ?? ''),
      updated_at: String(a.updated_at ?? ''),
    }));

    const summary: RsvpSummary = data.summary
      ? {
          total: Number(data.summary.total ?? 0),
          confirmed: Number(data.summary.confirmed ?? 0),
          maybe: Number(data.summary.maybe ?? 0),
          not_going: Number(data.summary.not_going ?? 0),
        }
      : this.computeSummaryFromEvents(events);

    return {
      ok: true,
      source,
      fetched_at: data.updated_at || new Date().toISOString(),
      summary,
      events,
      attendees,
    };
  }

  private normalizeEvent(raw: Record<string, unknown>): RsvpEventItem {
    const eventId = String(raw.event_id ?? raw.id ?? '').trim();
    const rawTime = String(raw.event_time ?? raw.masa ?? '').trim();
    const rawEndTime = String(raw.event_end_time ?? '').trim();
    const speakersRaw = Array.isArray(raw.speakers)
      ? (raw.speakers as Array<Record<string, unknown>>)
      : [];

    const mediaMap = eventsMediaJson as Record<string, EventsMediaEntry>;
    const mediaEntry = mediaMap[eventId];
    const mediaOverrideUrl = mediaEntry?.media?.id
      ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(mediaEntry.media.id)}&sz=w1000`
      : mediaEntry?.media?.url;

    const counts = this.extractCounts(raw);

    return {
      event_id: eventId,
      event_name: String(raw.event_name ?? raw.nama_event ?? 'Acara KaryaTech').trim(),
      event_date: String(raw.event_date ?? raw.tarikh ?? '').trim(),
      event_end_date: String(raw.event_end_date ?? '').trim(),
      event_time: rawTime,
      event_end_time: rawEndTime,
      location: String(raw.location ?? raw.nama_lokasi ?? '').trim(),
      maps_url: String(raw.maps_url ?? raw.pin_lokasi ?? '').trim(),
      description: String(raw.description ?? raw.ringkasan ?? '').trim(),
      auth_mode: String(raw.auth_mode ?? 'BOTH').trim(),
      max_capacity: Number(raw.max_capacity ?? this.parseMaxCapacity(raw.kehadiran)),
      status: String(raw.status ?? 'ACTIVE').trim().toUpperCase(),
      image_url: String(raw.image_url ?? raw.banner ?? '').trim(),
      link_rsvp:
        String(raw.link_rsvp ?? '').trim() || this.getEventRsvpUrl(eventId),
      speakers: speakersRaw.map((s) => this.normalizeSpeaker(s)),
      counts,
      media_override_url: mediaOverrideUrl,
    };
  }

  private normalizeSpeaker(raw: Record<string, unknown>): RsvpSpeaker {
    return {
      speaker_id: String(raw.speaker_id ?? '').trim(),
      name: String(raw.name ?? '').trim(),
      title: String(raw.title ?? '').trim(),
      bio: String(raw.bio ?? '').trim(),
      image_url: String(raw.image_url ?? '').trim(),
      speaker_type: String(raw.speaker_type ?? 'SPEAKER').trim(),
      presentation_title: String(raw.presentation_title ?? '').trim(),
      presentation_description: String(raw.presentation_description ?? '').trim(),
      presentation_slide_url: String(raw.presentation_slide_url ?? '').trim(),
      presentation_video_url: String(raw.presentation_video_url ?? '').trim(),
      poster_url: String(raw.poster_url ?? '').trim(),
    };
  }

  private extractCounts(raw: Record<string, unknown>): RsvpCounts {
    const c = raw.counts as Partial<RsvpCounts> | undefined;
    if (c && typeof c === 'object') {
      const going = Number(c.going ?? 0);
      const maybe = Number(c.maybe ?? 0);
      const notGoing = Number(c.notGoing ?? 0);
      const total = Number(c.total ?? going + maybe + notGoing);
      return { going, maybe, notGoing, total };
    }

    const kehadiranText = String(raw.kehadiran ?? '');
    const match = kehadiranText.match(/(\d+)\s*Hadir/i);
    const going = match ? Number.parseInt(match[1] ?? '0', 10) : 0;
    return { going, maybe: 0, notGoing: 0, total: going };
  }

  private parseMaxCapacity(rawKehadiran: unknown): number {
    const text = String(rawKehadiran ?? '');
    const match = text.match(/\/\s*(\d+)\s*maks/i);
    return match ? Number.parseInt(match[1] ?? '0', 10) : 0;
  }

  private computeSummaryFromEvents(events: RsvpEventItem[]): RsvpSummary {
    return events.reduce<RsvpSummary>(
      (acc, ev) => ({
        total: acc.total + ev.counts.total,
        confirmed: acc.confirmed + ev.counts.going,
        maybe: acc.maybe + ev.counts.maybe,
        not_going: acc.not_going + ev.counts.notGoing,
      }),
      { total: 0, confirmed: 0, maybe: 0, not_going: 0 }
    );
  }

  private applyLimit(
    res: RsvpEventsResponse,
    limit: number
  ): RsvpEventsResponse {
    if (limit <= 0 || res.events.length <= limit) {
      return res;
    }
    return {
      ...res,
      events: res.events.slice(0, limit),
    };
  }

  private readCache(maxAgeMs: number): RsvpEventsResponse | null {
    try {
      const raw = localStorage.getItem(RSVP_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CachedRsvpPayload;
      if (!parsed?.response || typeof parsed.savedAt !== 'number') return null;
      if (Date.now() - parsed.savedAt > maxAgeMs) return null;
      return parsed.response;
    } catch {
      return null;
    }
  }

  private writeCache(response: RsvpEventsResponse): void {
    try {
      const payload: CachedRsvpPayload = {
        savedAt: Date.now(),
        response,
      };
      localStorage.setItem(RSVP_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  private stripTrailingSlash(url: string): string {
    return url.replace(/\/+$/, '');
  }
}
