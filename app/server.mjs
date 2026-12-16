import http from 'node:http';
import { calculateQuote } from './quote.mjs';
import { isIP } from 'node:net';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import {
  closeSync, createReadStream, existsSync, fsyncSync, mkdirSync,
  openSync, readFileSync, realpathSync, statSync, writeSync
} from 'node:fs';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PUBLIC_ROOT = realpathSync(resolve(ROOT, 'public'));
// Only the verified, generated release directory may be indexed.
const RELEASE_APPROVED = existsSync(resolve(ROOT, '.release-approved'));
const DATA_DIR = resolve(ROOT, process.env.DATA_DIR || '.data');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 3000);
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TRUST_PROXY_IP = process.env.TRUST_PROXY_IP || '';
const BOOKING_FILE = resolve(DATA_DIR, 'requests.jsonl');
const CATALOG = JSON.parse(readFileSync(resolve(PUBLIC_ROOT,'catalog.json'),'utf8'));
if (process.env.NODE_ENV === 'production' && (!RELEASE_APPROVED || CATALOG.demo !== false)) {
  throw new Error('Production requires an approved release and verified catalog. Run release:prepare first.');
}
const BODY_LIMIT = 12 * 1024;
const SERVICE_LABELS = {
  podcast: 'Podcast çekimi', youtube: 'YouTube ve video çekimi',
  'green-screen': 'Green Screen çekimi', corporate: 'Kurumsal video', other: 'Diğer çekim'
};
const DURATIONS = new Set([1, 2, 3, 4, 5, 6, 8]);
const inDir = (file, dir) => file === dir || file.startsWith(dir + sep);
if (inDir(DATA_DIR, PUBLIC_ROOT)) throw new Error('DATA_DIR must be outside the public directory');
mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
const realDataDir = realpathSync(DATA_DIR);
if (inDir(realDataDir, PUBLIC_ROOT)) throw new Error('DATA_DIR must resolve outside the public directory');
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error('Invalid PORT');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function secureHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (!RELEASE_APPROVED) response.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.setHeader('Content-Security-Policy', [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self' data:", "connect-src 'self'",
    "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"
  ].join('; '));
}

function json(response, code, body, headers = {}) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(JSON.stringify(body));
}

function error(response, code, message, headers) {
  json(response, code, { ok: false, error: message }, headers);
}

function plain(response, code, body, headers = {}) {
  response.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(body);
}

class ValidationError extends Error {}
const fail = message => { throw new ValidationError(message); };
function stringField(object, key, min, max, label) {
  const value = object[key] ?? '';
  if (typeof value !== 'string') fail(label + ' geçerli değil.');
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) fail(label + ' geçerli değil.');
  // Notes may include multiline text; other fields may not include control characters.
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(trimmed) ||
      (key !== 'notes' && /[\r\n\t]/.test(trimmed))) fail(label + ' geçerli değil.');
  return trimmed;
}

const istanbulFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function localParts(instant) {
  const parts = Object.fromEntries(istanbulFormatter.formatToParts(instant).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function validateBooking(object) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) fail('Geçersiz talep.');
  const service = stringField(object, 'service', 1, 20, 'Çekim türü');
  if (!Object.hasOwn(SERVICE_LABELS, service)) fail('Geçerli bir çekim türü seçin.');
  const duration = typeof object.duration === 'number' ? object.duration :
    (typeof object.duration === 'string' && /^\d$/.test(object.duration) ? Number(object.duration) : NaN);
  if (!DURATIONS.has(duration)) fail('Geçerli bir çekim süresi seçin.');
  const date = stringField(object, 'date', 10, 10, 'Tarih');
  const time = stringField(object, 'time', 5, 5, 'Saat');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fail('Geçerli bir tarih ve saat seçin.');
  // Türkiye has UTC+03:00 without seasonal clock changes; roundtrip via the IANA zone
  // rejects nonexistent calendar dates and protects against mismatch.
  const start = new Date(`${date}T${time}:00+03:00`);
  if (!Number.isFinite(start.getTime())) fail('Geçerli bir tarih ve saat seçin.');
  const local = localParts(start);
  if (local.date !== date || local.time !== time) fail('Geçerli bir tarih ve saat seçin.');
  if (start.getTime() <= Date.now()) fail('Geçmiş tarih veya saat seçilemez.');
  const name = stringField(object, 'name', 2, 120, 'Ad soyad');
  const email = stringField(object, 'email', 3, 254, 'E-posta');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Geçerli bir e-posta adresi girin.');
  const phone = stringField(object, 'phone', 0, 32, 'Telefon');
  if (phone && (!/^[+\d\s().-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7)) fail('Geçerli bir telefon numarası girin.');
  const notes = stringField(object, 'notes', 0, 1000, 'Çekim notu');
  if (object.consent !== true) fail('Talep için kişisel verilerinizin işlenmesine ilişkin onay gerekir.');
  if (stringField(object, 'website', 0, 300, 'Talep')) fail('Talep doğrulanamadı.');
  let quote;
  try { quote = calculateQuote(CATALOG, {packageId:object.packageId,duration,addons:object.addons,catalogVersion:object.catalogVersion}); }
  catch (err) { fail(err.message); }
  return {
    service, duration, date, time, name, email, phone, notes, quote,
    consent: true, consentAt: new Date().toISOString(), timezone: 'Europe/Istanbul',
    startsAt: start.toISOString(), endsAt: new Date(start.getTime() + duration * 3600000).toISOString()
  };
}

// Forwarding headers are ignored unless the immediate peer matches the configured proxy IP.
const normalizedIP = ip => String(ip || '').replace(/^::ffff:/i, '');
function getRequestIP(req) {
  const peer = normalizedIP(req.socket.remoteAddress || 'unknown');
  if (!TRUST_PROXY_IP || peer !== normalizedIP(TRUST_PROXY_IP)) return peer;
  // Use the rightmost forwarded address, which a directly connected trusted proxy appends.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').at(-1)?.trim();
  return forwarded && isIP(forwarded) ? normalizedIP(forwarded) : peer;
}
const rateStore = new Map();
const RATE_WINDOW = 15 * 60 * 1000;
const ADMIN_WINDOW = 5 * 60 * 1000;
function checkRate(key, limit, windowMs) {
  const now = Date.now();
  if (rateStore.size > 10000) {
    for (const [storedKey, item] of rateStore) if (item.reset <= now) rateStore.delete(storedKey);
    if (rateStore.size > 10000 && !rateStore.has(key)) return false;
  }
  const previous = rateStore.get(key);
  const entry = !previous || previous.reset <= now ? { count: 0, reset: now + windowMs } : previous;
  if (entry.count >= limit) return false;
  entry.count++;
  rateStore.set(key, entry);
  return true;
}
const rateSweep = setInterval(() => {
  const now = Date.now();
  for (const [key, item] of rateStore) if (item.reset <= now) rateStore.delete(key);
}, 60000);
rateSweep.unref();

async function readBody(req) {
  const length = Number(req.headers['content-length'] ?? '0');
  if (Number.isFinite(length) && length > BODY_LIMIT) {
    req.resume();
    throw new RangeError('Body limit exceeded');
  }
  // Drain oversized bodies without retaining them in memory; server timeouts bound the connection.
  return new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    let size = 0;
    let overflow = false;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > BODY_LIMIT) {
        overflow = true;
        chunks.length = 0;
      } else if (!overflow) chunks.push(chunk);
    });
    req.on('end', () => {
      if (overflow) rejectBody(new RangeError('Body limit exceeded'));
      else resolveBody(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', rejectBody);
  });
}

function appendRequest(record) {
  const fd = openSync(BOOKING_FILE, 'a', 0o600);
  try {
    const bytes = Buffer.from(JSON.stringify(record) + '\n');
    let written = 0;
    while (written < bytes.length) written += writeSync(fd, bytes, written, bytes.length - written);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

function constantEquals(a, b) {
  const hash = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function adminBlocked(ip) {
  const entry = rateStore.get('admin:' + ip);
  return entry && entry.reset > Date.now() && entry.count >= 8;
}

function authenticated(req) {
  const header = String(req.headers.authorization || '');
  if (!header.startsWith('Basic ')) return false;
  let credentials;
  try { credentials = Buffer.from(header.slice(6), 'base64').toString('utf8'); } catch { return false; }
  const pos = credentials.indexOf(':');
  if (pos < 0) return false;
  const usernameOk = constantEquals(credentials.slice(0, pos), ADMIN_USERNAME);
  const passwordOk = constantEquals(credentials.slice(pos + 1), ADMIN_PASSWORD);
  return usernameOk && passwordOk;
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function readRecords() {
  if (!existsSync(BOOKING_FILE)) return { records: [], unreadable: 0 };
  const lines = readFileSync(BOOKING_FILE, 'utf8').split('\n').filter(Boolean);
  const records = [];
  let unreadable = 0;
  // Preserve newest 200 entries in the UI; the full ledger remains in DATA_DIR.
  for (const line of lines.slice(-200).reverse()) {
    try { records.push(JSON.parse(line)); } catch { unreadable++; }
  }
  return { records, unreadable, total: lines.length };
}

function adminPage(response, headOnly) {
  const { records, unreadable, total = 0 } = readRecords();
  const renderTime = iso => {
    try { return new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)); }
    catch { return '—'; }
  };
  const rows = records.map(record => `<tr>
    <td><strong>${escapeHtml(record.reference)}</strong><br><small>${escapeHtml(renderTime(record.createdAt))}</small></td>
    <td>${escapeHtml(SERVICE_LABELS[record.service] || record.service)}<br><small>${escapeHtml(record.duration)} saat</small>${record.quote ? '<br><strong>'+escapeHtml(record.quote.packageName)+'</strong><br><small>'+escapeHtml(record.quote.demo?'Örnek toplam: ':'Tahmini toplam: ')+escapeHtml(new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0}).format(record.quote.total))+'</small><br><small>'+escapeHtml(record.quote.addons.map(a=>a.quantity+' × '+a.name).join(', '))+'</small>' : ''}</td>
    <td>${escapeHtml(record.date)} · ${escapeHtml(record.time)}<br><small>İstanbul saati</small></td>
    <td>${escapeHtml(record.name)}<br>${escapeHtml(record.email)}<br>${escapeHtml(record.phone)}</td>
    <td class="notes">${escapeHtml(record.notes || '—')}</td><td>Onay bekliyor</td></tr>`).join('');
  const body = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Çekim Talepleri | Stüdyo Yönetimi</title>
  <style>:root{color-scheme:light;font-family:system-ui,sans-serif;color:#10263f;background:#eef6ff}body{max-width:1300px;margin:auto;padding:28px}h1{font-size:32px;margin:0}.header{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:24px}.muted{color:#52667d}a{color:#1162c6}table{min-width:900px;width:100%;border-collapse:collapse;background:white}th,td{border-bottom:1px solid #dce7f4;text-align:left;padding:14px;vertical-align:top;overflow-wrap:anywhere}th{background:#142c46;color:white;font-size:13px}.notes{max-width:300px;white-space:pre-wrap;line-height:1.4}.table{overflow:auto;border:1px solid #dce7f4;border-radius:14px}small{color:#52667d}td:last-child{color:#1e5ea8;font-weight:600}a:focus-visible{outline:2px solid #1162c6}</style></head>
  <body><header class="header"><div><h1>Çekim talepleri</h1><p class="muted">Toplam ${total} talep · Son 200 kayıt · Saat dilimi: Europe/Istanbul</p></div><a href="/admin">Yenile</a></header>
  <p>Bu ekran çekim taleplerini listeler; takvim uygunluğu ve rezervasyon onayı içermez. Müşterilerle iletişime geçerek çekim koşullarını netleştirin.</p>
  ${unreadable ? `<p>Uyarı: ${unreadable} kayıt okunamadı. Veri dosyasını denetleyin.</p>` : ''}
  ${records.length ? `<div class="table" role="region" tabindex="0" aria-label="Çekim talepleri tablosu"><table><thead><tr><th>Referans</th><th>Çekim türü</th><th>Talep edilen tarih</th><th>İletişim</th><th>Not</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p>Henüz çekim talebi yok.</p>'}
  <p class="muted">Bu ekran kişisel veriler içerir. Kayıtları yalnızca talep yönetimi için kullanın.</p></body></html>`;
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow, noarchive' });
  response.end(headOnly ? undefined : body);
}

function staticFile(candidate) {
  if (!inDir(candidate, PUBLIC_ROOT) || !existsSync(candidate)) return null;
  const actual = realpathSync(candidate);
  if (!inDir(actual, PUBLIC_ROOT)) return null;
  const stat = statSync(actual);
  if (!stat.isFile()) return null;
  const extension = extname(actual).toLowerCase();
  if (!Object.hasOwn(MIME, extension)) return null;
  return { actual, stat, extension };
}

function sendStatic(file, req, res, status = 200) {
  const { actual, stat, extension } = file;
  const cache = status !== 200 ? 'no-store' :
    ['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt'].includes(extension) ? 'no-cache' : 'public, max-age=86400';
  if (status !== 200) res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.writeHead(status, { 'Content-Type': MIME[extension], 'Content-Length': stat.size, 'Cache-Control': cache });
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(actual);
  stream.on('error', () => res.destroy());
  stream.pipe(res);
}

function pageNotFound(req, res) {
  const fallback = staticFile(resolve(PUBLIC_ROOT, '404.html'));
  if (fallback) return sendStatic(fallback, req, res, 404);
  return plain(res, 404, 'Sayfa bulunamadı.');
}

function serveStatic(pathname, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Yöntem desteklenmiyor.', { Allow: 'GET, HEAD' });
  // Reject encoded separators, traversal and control bytes before path resolution.
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return plain(res, 400, 'Geçersiz adres.'); }
  if (/%(?:2f|5c)/i.test(pathname) || /[\\\u0000-\u001f\u007f]/.test(decoded) ||
      decoded.startsWith('//') || decoded.split('/').some(part => part && part.startsWith('.'))) return pageNotFound(req,res);
  const relative = decoded.slice(1);
  const candidate = resolve(PUBLIC_ROOT, relative);
  if (!inDir(candidate, PUBLIC_ROOT)) return pageNotFound(req,res);
  const query = new URL(req.url, 'http://localhost').search;
  function redirect(location) {
    res.writeHead(308, { Location: location + query, 'Cache-Control': 'no-store' });
    res.end();
  }
  // Canonicalize index.html URLs and slashless page paths; preserve query parameters.
  const isIndex = /(?:^|\/)index\.html$/.test(relative);
  if (isIndex && staticFile(candidate)) return redirect('/' + relative.slice(0,-10).split('/').map(encodeURIComponent).join('/'));
  if (existsSync(candidate)) {
    const actual = realpathSync(candidate);
    if (!inDir(actual, PUBLIC_ROOT)) return pageNotFound(req,res);
    if (statSync(actual).isDirectory()) {
      const file = staticFile(resolve(actual, 'index.html'));
      if (!file) return pageNotFound(req,res);
      if (!pathname.endsWith('/')) return redirect(pathname + '/');
      return sendStatic(file,req,res);
    }
    // /file.css/ isn't a canonical asset URL.
    if (pathname.endsWith('/') || pathname === '/404.html') return pageNotFound(req,res);
    const file = staticFile(candidate);
    if (file) return sendStatic(file, req, res);
  }
  return pageNotFound(req,res);
}

const server = http.createServer(async (req, res) => {
  secureHeaders(res);
  const ip = getRequestIP(req);
  let pathname;
  try {
    const rawPath = req.url.split('?')[0];
    if (!rawPath.startsWith('/') || rawPath.startsWith('//') || /%2f|%5c/i.test(rawPath)) return plain(res, 400, 'Geçersiz adres.');
    const decodedRaw = decodeURIComponent(rawPath);
    if (/[\\\u0000-\u001f\u007f]/.test(decodedRaw) || decodedRaw.includes('//') || decodedRaw.split('/').some(part => part === '.' || part === '..')) return plain(res, 400, 'Geçersiz adres.');
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch { return error(res, 400, 'Geçersiz adres.'); }
  try {
    if (pathname === '/api/health') {
      if (req.method !== 'GET') return error(res, 405, 'Yöntem desteklenmiyor.', { Allow: 'GET' });
      return json(res, 200, { ok: true });
    }
    if (pathname === '/api/booking') {
      if (req.method !== 'POST') return error(res, 405, 'Yöntem desteklenmiyor.', { Allow: 'POST' });
      if (!checkRate('booking:' + ip, 12, RATE_WINDOW)) return error(res, 429, 'Çok fazla talep gönderdiniz. Bir süre sonra tekrar deneyin.', { 'Retry-After': '900' });
      if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type'] || ''))) return error(res, 415, 'JSON biçimli talep gerekiyor.');
      // Cross-origin POSTs are not accepted; optionally enforce a configured canonical origin.
      const origin = req.headers.origin;
      if (origin) {
        let sameHost = false;
        try {
          const parsed = new URL(origin);
          sameHost = ['http:', 'https:'].includes(parsed.protocol) &&
            (process.env.PUBLIC_ORIGIN ? parsed.origin === new URL(process.env.PUBLIC_ORIGIN).origin : parsed.host === req.headers.host);
        } catch { /* rejected below */ }
        if (!sameHost) return error(res, 403, 'Talep kaynağı doğrulanamadı.');
      }
      let body;
      try { body = await readBody(req); }
      catch (err) {
        if (err instanceof RangeError) return error(res, 413, 'Talep çok büyük.');
        return error(res, 400, 'Talep okunamadı.');
      }
      let parsed;
      try { parsed = JSON.parse(body); } catch { return error(res, 400, 'Talep biçimi geçersiz.'); }
      let validated;
      try { validated = validateBooking(parsed); }
      catch (err) {
        if (err instanceof ValidationError) return error(res, 400, err.message);
        throw err;
      }
      const reference = 'STK-' + randomUUID().slice(0, 8).toUpperCase() + '-' + randomUUID().slice(0, 4).toUpperCase();
      const record = { reference, createdAt: new Date().toISOString(), status: 'pending', ...validated };
      appendRequest(record);
      return json(res, 201, { ok: true, reference, quote:validated.quote });
    }
    if (pathname === '/admin' || pathname === '/admin/') {
      if (!ADMIN_PASSWORD) return plain(res, 404, 'Sayfa bulunamadı.');
      if (!['GET', 'HEAD'].includes(req.method)) return plain(res, 405, 'Yöntem desteklenmiyor.', { Allow: 'GET, HEAD' });
      if (adminBlocked(ip)) return plain(res, 429, 'Bir süre sonra tekrar deneyin.', { 'Retry-After': '300' });
      if (!authenticated(req)) {
        if (!checkRate('admin:' + ip, 8, ADMIN_WINDOW)) return plain(res, 429, 'Bir süre sonra tekrar deneyin.', { 'Retry-After': '300' });
        return plain(res, 401, 'Yönetici girişi gerekli.', { 'WWW-Authenticate': 'Basic realm="Studio Admin", charset="UTF-8"' });
      }
      return adminPage(res, req.method === 'HEAD');
    }
    if (pathname.startsWith('/api/')) return error(res, 404, 'İşlem bulunamadı.');
    return serveStatic(pathname, req, res);
  } catch (err) {
    console.error('[studio] Request failed:', err?.code || err?.name || 'UnknownError');
    if (res.headersSent) return res.destroy();
    return error(res, 500, 'İşlem tamamlanamadı. Lütfen tekrar deneyin.');
  }
});

server.requestTimeout = 20000;
server.headersTimeout = 10000;
server.keepAliveTimeout = 5000;
server.listen(PORT, HOST, () => {
  console.log(`Stüdyo sunucusu: http://${HOST}:${PORT}`);
  if (!ADMIN_PASSWORD) console.log('Yönetici ekranı kapalı (ADMIN_PASSWORD tanımlı değil).');
});
