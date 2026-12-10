/**
 * KaryaTech Google Sheets Bridge (Google Apps Script)
 *
 * Security model:
 * - doPost(e): Write-only public endpoint for #/daftar-peserta and #/daftar-penonton.
 *   Never returns or exposes existing rows to public callers.
 * - doGet(e): Protected admin sync endpoint. Requires ADMIN_SYNC_TOKEN stored in
 *   Apps Script PropertiesService (Project Settings -> Script Properties).
 * - The full Google Sheet URL and ADMIN_SYNC_TOKEN are stored encrypted inside
 *   karyatech.sqlite.enc (table: integrations) and unlocked only in #/admin/settings.
 */

const PARTICIPANTS_SHEET = 'participants';
const AUDIENCE_SHEET = 'audience';

const PARTICIPANT_HEADERS = [
  'full_name',
  'email',
  'phone',
  'state',
  'product_name',
  'category',
  'status',
  'demo_url',
  'summary',
  'makakami',
  'mosc',
  'investor',
  'created_at',
];

const AUDIENCE_HEADERS = [
  'full_name',
  'email',
  'phone',
  'background',
  'purpose',
  'created_at',
];

/**
 * Optional helper: run once inside Apps Script Editor to generate/set ADMIN_SYNC_TOKEN,
 * or set ADMIN_SYNC_TOKEN manually under Project Settings -> Script Properties.
 */
function setupAdminSyncToken() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_SYNC_TOKEN')) {
    const generated = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    props.setProperty('ADMIN_SYNC_TOKEN', generated);
    Logger.log('ADMIN_SYNC_TOKEN created. Copy it from Project Settings -> Script Properties.');
  } else {
    Logger.log('ADMIN_SYNC_TOKEN is already configured.');
  }
}

/**
 * Public write-only submission endpoint for registration forms.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const type = String(data.type || '').trim();
    const createdAt = sanitizeCell(data.created_at || formatTimestamp(new Date()));

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (type === 'participant') {
      const fullName = sanitizeCell(data.full_name);
      const email = sanitizeCell(data.email);
      const phone = sanitizeCell(data.phone);
      const productName = sanitizeCell(data.product_name);

      if (!fullName || !email || !phone || !productName) {
        return jsonResponse({ ok: false, error: 'Missing required participant fields.' });
      }

      const sheet = getOrCreateSheet(ss, PARTICIPANTS_SHEET, PARTICIPANT_HEADERS);
      sheet.appendRow([
        fullName,
        email,
        phone,
        sanitizeCell(data.state),
        productName,
        sanitizeCell(data.category),
        sanitizeCell(data.status),
        sanitizeCell(data.demo_url),
        sanitizeCell(data.summary),
        sanitizeCell(data.makakami),
        sanitizeCell(data.mosc),
        sanitizeCell(data.investor),
        createdAt,
      ]);

      return jsonResponse({ ok: true, type: 'participant', created_at: createdAt });
    }

    if (type === 'audience') {
      const fullName = sanitizeCell(data.full_name);
      const email = sanitizeCell(data.email);
      const phone = sanitizeCell(data.phone);

      if (!fullName || !email || !phone) {
        return jsonResponse({ ok: false, error: 'Missing required audience fields.' });
      }

      const sheet = getOrCreateSheet(ss, AUDIENCE_SHEET, AUDIENCE_HEADERS);
      sheet.appendRow([
        fullName,
        email,
        phone,
        sanitizeCell(data.background),
        sanitizeCell(data.purpose),
        createdAt,
      ]);

      return jsonResponse({ ok: true, type: 'audience', created_at: createdAt });
    }

    return jsonResponse({ ok: false, error: 'Unsupported submission type.' });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Failed to process submission.',
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Protected Admin Sync endpoint.
 * Public callers without the exact ADMIN_SYNC_TOKEN are rejected.
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || '').trim();
  const providedToken = String(params.token || '').trim();
  const expectedToken = String(
    PropertiesService.getScriptProperties().getProperty('ADMIN_SYNC_TOKEN') || ''
  ).trim();

  if (!expectedToken || !constantTimeEqual(providedToken, expectedToken)) {
    return jsonResponse({ ok: false, error: 'Unauthorized: invalid sync token.' });
  }

  if (action !== 'sync') {
    return jsonResponse({ ok: true, status: 'ready' });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const participants = readSheetObjects(ss, PARTICIPANTS_SHEET, PARTICIPANT_HEADERS);
  const audience = readSheetObjects(ss, AUDIENCE_SHEET, AUDIENCE_HEADERS);

  return jsonResponse({
    ok: true,
    participants: participants,
    audience: audience,
  });
}

function getOrCreateSheet(ss, sheetName, headers) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readSheetObjects(ss, sheetName, headers) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }
  const values = sheet.getDataRange().getValues();
  const sheetHeaders = values[0].map(function (h) {
    return String(h || '').trim();
  });
  const rows = [];

  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const item = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      const idx = sheetHeaders.indexOf(key);
      const rawVal = idx >= 0 ? row[idx] : row[c];
      item[key] = rawVal instanceof Date ? formatTimestamp(rawVal) : String(rawVal || '');
    }
    rows.push(item);
  }
  return rows;
}

function sanitizeCell(value) {
  const text = String(value == null ? '' : value).trim();
  if (/^[=+\-@\t\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function formatTimestamp(date) {
  return Utilities.formatDate(date, 'UTC', 'yyyy-MM-dd HH:mm:ss');
}

function constantTimeEqual(a, b) {
  if (!a || !b || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
