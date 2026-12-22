/* Hikâye Haritası — Dosya Sistemi Tabanlı Kullanıcı & Kayıt Sunucusu (Sıfır Harici Bağımlılık)
   Başlatma: node server.js
   Varsayılan adres: http://localhost:3000  (PORT ve STORAGE_DIR ortam değişkenleriyle özelleştirilebilir)
   Kullanıcı verileri sunucudaki dosya sisteminde saklanır:
     storage/users/users.json
     storage/users/<kullanici_adi>/{hikaye,harita,olay,mod}/<id>.json
     storage/users/<kullanici_adi>/autosave.json */
'use strict';

const http = require('http');
const https = require('https');
const net = require('net');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const STORAGE_ROOT = process.env.STORAGE_DIR
  ? path.resolve(process.env.STORAGE_DIR)
  : path.join(ROOT, 'storage', 'users');
const STORAGE_PARENT = path.dirname(STORAGE_ROOT);
const SECRET_FILE = path.join(STORAGE_PARENT, '.secret');
const ADMIN_KEY_FILE = path.join(STORAGE_PARENT, '.admin-key');
const CONFIG_FILE = path.join(STORAGE_PARENT, 'config.json');
const USERS_FILE = path.join(STORAGE_ROOT, 'users.json');
const ROOMS_FILE = path.join(STORAGE_PARENT, 'rooms.json');
const RESET_FILE = path.join(STORAGE_PARENT, 'reset-tokens.json');
const OUTBOX_DIR = path.join(STORAGE_PARENT, 'outbox');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STARTED_AT = Date.now();
const ACTIVITY_LOG = [];
const RELAY_ROOMS = new Map(); /* code -> { hostId, peers: Map<pid, { id, res, isHost, hb }> } */

function pushLog(cat, msg) {
  ACTIVITY_LOG.unshift({ ts: Date.now(), cat, msg: String(msg || '') });
  if (ACTIVITY_LOG.length > 150) ACTIVITY_LOG.length = 150;
}

function relaySendEvent(peerObj, obj) {
  if (!peerObj || !peerObj.res || peerObj.res.writableEnded) return false;
  try {
    peerObj.res.write('data: ' + JSON.stringify(obj) + '\n\n');
    return true;
  } catch (_) {
    return false;
  }
}

function cleanPeerId(raw) {
  return String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
}

/* İsteğe bağlı .env dosyasını sıfır bağımlılıkla yükle */
try {
  const envFile = path.join(ROOT, '.env');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
} catch (_) {}
const MAX_BODY_BYTES = 25 * 1024 * 1024; /* 25 MB (büyük 512×512 haritalar için) */
const VALID_KINDS = new Set(['hikaye', 'harita', 'olay', 'mod']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8'
};

fs.mkdirSync(STORAGE_ROOT, { recursive: true });

/* Kalıcı HMAC oturum anahtarı ve Yönetici Anahtarı */
let SESSION_SECRET = process.env.SESSION_SECRET || '';
if (!SESSION_SECRET) {
  try { SESSION_SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim(); } catch (_) {}
  if (!SESSION_SECRET) {
    SESSION_SECRET = crypto.randomBytes(32).toString('hex');
    fs.mkdirSync(path.dirname(SECRET_FILE), { recursive: true });
    fs.writeFileSync(SECRET_FILE, SESSION_SECRET, { mode: 0o600 });
  }
}

let ADMIN_KEY = process.env.ADMIN_KEY || '';
if (!ADMIN_KEY) {
  try { ADMIN_KEY = fs.readFileSync(ADMIN_KEY_FILE, 'utf8').trim(); } catch (_) {}
  if (!ADMIN_KEY) {
    ADMIN_KEY = 'ADM-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    fs.mkdirSync(path.dirname(ADMIN_KEY_FILE), { recursive: true });
    fs.writeFileSync(ADMIN_KEY_FILE, ADMIN_KEY, { mode: 0o600 });
  }
}

function loadRuntimeConfig() {
  return readJsonSafe(CONFIG_FILE, {});
}
function saveRuntimeConfig(cfg) {
  atomicWriteJson(CONFIG_FILE, cfg);
}
function getMailConfig() {
  const c = loadRuntimeConfig();
  return {
    publicUrl: c.publicUrl || process.env.PUBLIC_URL || '',
    mailMode: c.mailMode || (process.env.RESEND_API_KEY ? 'resend' : (process.env.SMTP_HOST ? 'smtp' : 'outbox')),
    mailFrom: c.mailFrom || process.env.MAIL_FROM || '',
    resendApiKey: c.resendApiKey || process.env.RESEND_API_KEY || '',
    smtpHost: c.smtpHost || process.env.SMTP_HOST || '',
    smtpPort: Number(c.smtpPort || process.env.SMTP_PORT) || 465,
    smtpUser: c.smtpUser || process.env.SMTP_USER || '',
    smtpPass: c.smtpPass || process.env.SMTP_PASS || '',
    smtpSecure: c.smtpSecure != null ? !!c.smtpSecure : (Number(c.smtpPort || process.env.SMTP_PORT || 465) === 465 || process.env.SMTP_SECURE === 'true')
  };
}
function verifyAdmin(req) {
  const got = String(req.headers['x-admin-key'] || '').trim();
  if (!got || !ADMIN_KEY) return false;
  const b1 = Buffer.from(got), b2 = Buffer.from(ADMIN_KEY);
  return b1.length === b2.length && crypto.timingSafeEqual(b1, b2);
}
function calcDirBytes(dir) {
  let total = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) total += calcDirBytes(p);
    else { try { total += fs.statSync(p).size; } catch (_) {} }
  }
  return total;
}

/* ─── Güvenli Dosya & Şifre Yardımcıları ─── */
function atomicWriteJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = filePath + '.' + process.pid + '.' + Date.now() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (_) {
    return fallback;
  }
}

function cleanUsername(raw) {
  return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 24);
}
function cleanEmail(raw) {
  return String(raw || '').trim().toLowerCase().slice(0, 120);
}
function isValidEmail(email) {
  return EMAIL_RE.test(cleanEmail(email));
}
function cleanItemId(raw) {
  return String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function userDir(username) {
  const safe = cleanUsername(username);
  if (!safe || safe.includes('..')) throw new Error('Geçersiz kullanıcı adı');
  const full = path.resolve(STORAGE_ROOT, safe);
  if (!full.startsWith(STORAGE_ROOT + path.sep)) throw new Error('Yetkisiz yol');
  return full;
}

function ensureUserDirs(username) {
  const base = userDir(username);
  for (const k of VALID_KINDS) fs.mkdirSync(path.join(base, k), { recursive: true });
  return base;
}

function loadUsersDb() {
  const db = readJsonSafe(USERS_FILE, { users: {} });
  if (!db || typeof db.users !== 'object') return { users: {} };
  return db;
}

function saveUsersDb(db) {
  atomicWriteJson(USERS_FILE, db);
}

function cleanRoomCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}
function loadRoomsDb() {
  const db = readJsonSafe(ROOMS_FILE, { rooms: {} });
  if (!db || typeof db.rooms !== 'object') return { rooms: {} };
  return db;
}
function saveRoomsDb(db) {
  atomicWriteJson(ROOMS_FILE, db);
}
function pubRoom(r, viewerUsername) {
  const now = Date.now();
  const isActive = !!(r.active && r.hostSeenAt && (now - r.hostSeenAt) < 40000);
  return {
    code: r.code,
    name: r.name || ('Oda ' + r.code),
    owner: r.owner,
    hostUser: isActive ? (r.hostUser || r.owner) : '',
    members: Array.isArray(r.members) ? [...r.members] : [],
    isOwner: r.owner === viewerUsername,
    isActive,
    updatedAt: r.updatedAt || r.createdAt || now
  };
}

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 64).toString('hex');
}

function verifyPassword(password, salt, expectedHex) {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(String(expectedHex || ''), 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function pubUser(rec) {
  return {
    id: rec.id,
    username: rec.username,
    email: rec.email || '',
    displayName: rec.displayName || rec.username,
    color: rec.color || '#2d68c4',
    createdAt: rec.createdAt || Date.now()
  };
}

/* ─── Şifre Sıfırlama Token & Sıfır Bağımlılıklı E-posta Gönderici (SMTP / Resend / Outbox) ─── */
function sha256Hex(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}
function loadResetTokens() {
  const db = readJsonSafe(RESET_FILE, { tokens: {} });
  const now = Date.now();
  const clean = {};
  for (const [k, v] of Object.entries(db?.tokens || {})) {
    if (v && v.expiresAt > now) clean[k] = v;
  }
  return { tokens: clean };
}
function saveResetTokens(db) {
  atomicWriteJson(RESET_FILE, db);
}

function sendViaResend(to, subject, html, text, cfg) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      from: cfg.mailFrom || 'Hikaye Haritasi <onboarding@resend.dev>',
      to: [to], subject, html, text
    });
    const req = https.request({
      hostname: 'api.resend.com', path: '/emails', method: 'POST',
      headers: {
        Authorization: 'Bearer ' + cfg.resendApiKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve({ mode: 'resend' });
        else reject(new Error('Resend HTTP ' + res.statusCode + ': ' + body));
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function sendViaSmtp(to, subject, html, text, cfg) {
  return new Promise((resolve, reject) => {
    const host = cfg.smtpHost;
    const port = Number(cfg.smtpPort) || 465;
    const user = cfg.smtpUser || '';
    const pass = cfg.smtpPass || '';
    const from = cfg.mailFrom || user || 'noreply@localhost';
    const secure = port === 465 || !!cfg.smtpSecure;

    let sock = secure
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });
    sock.setTimeout(15000, () => { sock.destroy(); reject(new Error('SMTP zaman aşımı')); });

    let buf = '', waitResolve = null, waitReject = null;
    const attachData = s => {
      s.on('data', chunk => {
        buf += chunk.toString('utf8');
        const lines = buf.split(/\r?\n/);
        if (lines.length >= 2) {
          /* Son tamamlanmış satırda 3 haneli kod + boşluk beklenir */
          for (let i = lines.length - 2; i >= 0; i--) {
            if (/^\d{3} /.test(lines[i])) {
              const resp = buf; buf = '';
              if (waitResolve) { const r = waitResolve; waitResolve = waitReject = null; r(resp); }
              break;
            }
          }
        }
      });
      s.on('error', err => { if (waitReject) { const r = waitReject; waitResolve = waitReject = null; r(err); } });
    };
    attachData(sock);
    const nextResp = () => new Promise((res, rej) => { waitResolve = res; waitReject = rej; });
    const cmd = async (line, expectPrefix = '2') => {
      if (line !== null) sock.write(line + '\r\n');
      const resp = await nextResp();
      const code = resp.trim().slice(0, 3);
      if (!code.startsWith(expectPrefix)) throw new Error('SMTP hata: ' + resp.trim());
      return resp;
    };

    (async () => {
      await cmd(null, '2');
      await cmd('EHLO hikaye-haritasi', '2');
      if (!secure) {
        await cmd('STARTTLS', '2');
        sock = tls.connect({ socket: sock, servername: host });
        attachData(sock);
        await cmd('EHLO hikaye-haritasi', '2');
      }
      if (user) {
        await cmd('AUTH LOGIN', '3');
        await cmd(Buffer.from(user).toString('base64'), '3');
        await cmd(Buffer.from(pass).toString('base64'), '2');
      }
      const fromAddr = (from.match(/<([^>]+)>/)?.[1] || from).trim();
      await cmd(`MAIL FROM:<${fromAddr}>`, '2');
      await cmd(`RCPT TO:<${to}>`, '2');
      await cmd('DATA', '3');
      const bnd = 'hh_' + crypto.randomBytes(6).toString('hex');
      const mimeMsg = [
        `From: ${from}`,
        `To: <${to}>`,
        `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${bnd}"`,
        '',
        `--${bnd}`,
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(text, 'utf8').toString('base64'),
        `--${bnd}`,
        'Content-Type: text/html; charset=utf-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(html, 'utf8').toString('base64'),
        `--${bnd}--`,
        '.'
      ].join('\r\n');
      await cmd(mimeMsg, '2');
      try { await cmd('QUIT', '2'); } catch (_) {}
      sock.end();
      resolve({ mode: 'smtp' });
    })().catch(err => {
      try { sock.destroy(); } catch (_) {}
      reject(err);
    });
  });
}

async function sendEmailRaw(to, subject, html, text, devResetUrl = '') {
  const cfg = getMailConfig();
  if (cfg.mailMode === 'resend' && cfg.resendApiKey) {
    const r = await sendViaResend(to, subject, html, text, cfg);
    pushLog('mail', `Resend ile gönderildi -> ${to}`);
    return r;
  }
  if (cfg.mailMode === 'smtp' && cfg.smtpHost) {
    const r = await sendViaSmtp(to, subject, html, text, cfg);
    pushLog('mail', `SMTP ile gönderildi -> ${to}`);
    return r;
  }
  fs.mkdirSync(OUTBOX_DIR, { recursive: true });
  const fn = path.join(OUTBOX_DIR, `mail-${Date.now()}.html`);
  fs.writeFileSync(fn, html, 'utf8');
  pushLog('mail', `Test kutusuna (outbox) kaydedildi -> ${to}`);
  console.log(`\n[E-POSTA TEST KUTUSU] Alıcı: ${to}\nKonu: ${subject}${devResetUrl ? `\nSıfırlama Linki: ${devResetUrl}` : ''}\nDosya: ${fn}\n`);
  return { mode: 'outbox', file: path.basename(fn), devResetUrl };
}

async function sendResetEmail(to, displayName, resetUrl) {
  const subject = 'Hikâye Haritası — Şifre Sıfırlama Bağlantısı';
  const text = `Merhaba ${displayName},\n\nŞifreni sıfırlamak için aşağıdaki bağlantıya tıkla (30 dakika geçerlidir):\n${resetUrl}\n\nBu isteği sen yapmadıysan bu e-postayı görmezden gelebilirsin.`;
  const html = `<!doctype html><meta charset="utf-8"><div style="font-family:system-ui,sans-serif;max-width:520px;margin:24px auto;padding:20px;border:1px solid #ddd;border-radius:10px"><h2>🗺 Hikâye Haritası — Şifre Sıfırlama</h2><p>Merhaba <b>${displayName}</b>,</p><p>Şifreni yenilemek için aşağıdaki düğmeye tıkla (30 dakika geçerlidir):</p><p><a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#2d68c4;color:#fff;text-decoration:none;border-radius:6px;font-weight:600">🔐 Şifremi Sıfırla</a></p><p style="font-size:12px;color:#666;word-break:break-all">Bağlantı: ${resetUrl}</p></div>`;
  return sendEmailRaw(to, subject, html, text, resetUrl);
}

function signToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    u: user.username,
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const b1 = Buffer.from(sig), b2 = Buffer.from(expected);
  if (b1.length !== b2.length || !crypto.timingSafeEqual(b1, b2)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.u || (data.exp && Date.now() > data.exp)) return null;
    const db = loadUsersDb();
    const rec = db.users[data.u];
    return rec && rec.id === data.id ? pubUser(rec) : null;
  } catch (_) {
    return null;
  }
}

function getAuthUser(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return verifyToken(auth.slice(7).trim());
  return null;
}

/* ─── HTTP Yardımcıları ─── */
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Key',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', ch => {
      total += ch.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('İstek boyutu 25 MB sınırını aştı'));
        req.destroy();
        return;
      }
      chunks.push(ch);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error('Geçersiz JSON gövdesi'));
      }
    });
    req.on('error', reject);
  });
}

/* ─── API Yönlendirici ─── */
async function handleApi(req, res, urlObj) {
  const p = urlObj.pathname;
  const m = req.method;

  if (m === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Key',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    res.end();
    return;
  }

  /* ─── Yönetici Kontrol Paneli API (/api/admin/*) ─── */
  if (p.startsWith('/api/admin/')) {
    return handleAdminApi(req, res, urlObj);
  }

  try {
    if (m === 'GET' && p === '/api/health') {
      return sendJson(res, 200, { ok: true, provider: 'server-fs', relay: true, storage: path.relative(ROOT, STORAGE_ROOT) || STORAGE_ROOT });
    }

    /* ─── Dahili Gerçek Zamanlı Oda Rölesi (SSE + POST — Sıfır Bağımlılık) ─── */
    if (m === 'GET' && p === '/api/relay/events') {
      const code = cleanRoomCode(urlObj.searchParams.get('code') || '');
      const role = urlObj.searchParams.get('role') === 'host' ? 'host' : 'guest';
      const pid = cleanPeerId(urlObj.searchParams.get('pid') || '') || ('p_' + crypto.randomBytes(5).toString('hex'));
      if (code.length < 4) return sendJson(res, 400, { error: 'Geçersiz oda kodu.' });

      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        'Access-Control-Allow-Origin': '*'
      });
      try { req.socket?.setNoDelay?.(true); } catch (_) {}

      if (role === 'host') {
        const prev = RELAY_ROOMS.get(code);
        if (prev && prev.hostId && prev.peers.has(prev.hostId)) {
          const oldHost = prev.peers.get(prev.hostId);
          clearInterval(oldHost.hb);
          prev.peers.delete(prev.hostId);
          try { oldHost.res.end(); } catch (_) {}
        }
        const room = prev || { hostId: pid, peers: new Map() };
        room.hostId = pid;
        const peerObj = { id: pid, res, isHost: true, hb: null };
        peerObj.hb = setInterval(() => {
          try { if (!res.writableEnded) res.write(': ping\n\n'); } catch (_) {}
        }, 20000);
        peerObj.hb.unref?.();
        room.peers.set(pid, peerObj);
        RELAY_ROOMS.set(code, room);
        relaySendEvent(peerObj, { type: 'open', myId: pid, hostId: pid });
        /* Eğer eski bağlantıda bağlı misafirler varsa yeni hosta bildir */
        for (const [gpid, gpeer] of room.peers.entries()) {
          if (gpid !== pid) relaySendEvent(peerObj, { type: 'peerOpen', pid: gpid });
        }
        req.on('close', () => {
          clearInterval(peerObj.hb);
          const cur = RELAY_ROOMS.get(code);
          if (!cur) return;
          if (cur.peers.get(pid) === peerObj) cur.peers.delete(pid);
          if (cur.hostId === pid) {
            for (const [gpid, gpeer] of cur.peers.entries()) {
              clearInterval(gpeer.hb);
              relaySendEvent(gpeer, { type: 'peerClose', pid });
              try { gpeer.res.end(); } catch (_) {}
            }
            cur.peers.clear();
            RELAY_ROOMS.delete(code);
            /* Host bağlantısı kapandıysa rooms.json durumunu hemen kapalıya çek */
            const rdb = loadRoomsDb();
            if (rdb.rooms[code]) {
              rdb.rooms[code].active = false;
              rdb.rooms[code].hostSeenAt = 0;
              rdb.rooms[code].hostUser = '';
              rdb.rooms[code].updatedAt = Date.now();
              saveRoomsDb(rdb);
            }
          }
        });
        return;
      }

      /* Guest */
      const room = RELAY_ROOMS.get(code);
      if (!room || !room.hostId || !room.peers.has(room.hostId)) {
        res.write('data: ' + JSON.stringify({ type: 'error', error: 'Oda sahibi şu an çevrimiçi değil — oda sahibinin odayı açmasını bekle.' }) + '\n\n');
        res.end();
        return;
      }
      const peerObj = { id: pid, res, isHost: false, hb: null };
      peerObj.hb = setInterval(() => {
        try { if (!res.writableEnded) res.write(': ping\n\n'); } catch (_) {}
      }, 20000);
      peerObj.hb.unref?.();
      room.peers.set(pid, peerObj);
      relaySendEvent(peerObj, { type: 'open', myId: pid, hostId: room.hostId });
      const hostPeer = room.peers.get(room.hostId);
      if (hostPeer) relaySendEvent(hostPeer, { type: 'peerOpen', pid });
      req.on('close', () => {
        clearInterval(peerObj.hb);
        const cur = RELAY_ROOMS.get(code);
        if (!cur) return;
        if (cur.peers.get(pid) === peerObj) cur.peers.delete(pid);
        const hp = cur.peers.get(cur.hostId);
        if (hp) relaySendEvent(hp, { type: 'peerClose', pid });
      });
      return;
    }

    if (m === 'POST' && p === '/api/relay/send') {
      const body = await readJsonBody(req);
      const code = cleanRoomCode(body.code || '');
      const from = cleanPeerId(body.from || '');
      const to = body.to ? cleanPeerId(body.to) : '';
      const exceptId = body.exceptId ? cleanPeerId(body.exceptId) : '';
      const room = RELAY_ROOMS.get(code);
      if (!room || !room.peers.has(from)) {
        return sendJson(res, 404, { error: 'Aktif röle bağlantısı bulunamadı.' });
      }
      let delivered = 0;
      if (to) {
        const target = room.peers.get(to);
        if (target && relaySendEvent(target, { type: 'data', from, msg: body.msg })) delivered = 1;
      } else {
        for (const [pid, peerObj] of room.peers.entries()) {
          if (pid === from || (exceptId && pid === exceptId)) continue;
          if (relaySendEvent(peerObj, { type: 'data', from, msg: body.msg })) delivered++;
        }
      }
      return sendJson(res, 200, { ok: true, delivered });
    }

    if (m === 'GET' && p === '/api/auth/users') {
      const db = loadUsersDb();
      return sendJson(res, 200, { users: Object.values(db.users).map(pubUser) });
    }

    if (m === 'POST' && p === '/api/auth/register') {
      const body = await readJsonBody(req);
      const username = cleanUsername(body.username);
      const email = cleanEmail(body.email);
      const password = String(body.password || '');
      if (username.length < 3) return sendJson(res, 400, { error: 'Kullanıcı adı en az 3 karakter olmalı (harf, rakam, _, -).' });
      if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Lütfen geçerli bir e-posta adresi girin (ör. ad@alan.com).' });
      if (password.length < 4) return sendJson(res, 400, { error: 'Şifre en az 4 karakter olmalı.' });
      const db = loadUsersDb();
      if (db.users[username]) return sendJson(res, 409, { error: `"${username}" kullanıcı adı zaten kayıtlı.` });
      if (Object.values(db.users).some(u => u && cleanEmail(u.email) === email)) {
        return sendJson(res, 409, { error: 'Bu e-posta adresiyle zaten bir hesap kayıtlı.' });
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const rec = {
        id: 'u_' + username + '_' + Date.now().toString(36),
        username,
        email,
        displayName: String(body.displayName || username).trim().slice(0, 24) || username,
        color: String(body.color || '#2d68c4').slice(0, 16),
        salt,
        passHash: hashPassword(password, salt),
        createdAt: Date.now()
      };
      db.users[username] = rec;
      saveUsersDb(db);
      ensureUserDirs(username);
      pushLog('auth', `Yeni kayıt: @${username} (${email})`);
      const user = pubUser(rec);
      return sendJson(res, 201, { user, token: signToken(user) });
    }

    if (m === 'POST' && p === '/api/auth/login') {
      const body = await readJsonBody(req);
      const rawId = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const db = loadUsersDb();
      let rec = db.users[cleanUsername(rawId)];
      if (!rec && isValidEmail(rawId)) {
        rec = Object.values(db.users).find(u => u && cleanEmail(u.email) === rawId) || null;
      }
      if (!rec) return sendJson(res, 401, { error: 'Kullanıcı bulunamadı.' });
      if (!verifyPassword(password, rec.salt, rec.passHash)) return sendJson(res, 401, { error: 'Şifre hatalı.' });
      ensureUserDirs(rec.username);
      pushLog('auth', `Giriş yapıldı: @${rec.username}`);
      const user = pubUser(rec);
      return sendJson(res, 200, { user, token: signToken(user) });
    }

    if (m === 'POST' && p === '/api/auth/forgot') {
      const body = await readJsonBody(req);
      const email = cleanEmail(body.email);
      if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Lütfen geçerli bir e-posta adresi girin.' });
      const db = loadUsersDb();
      const rec = Object.values(db.users).find(u => u && cleanEmail(u.email) === email);
      if (!rec) {
        return sendJson(res, 200, { ok: true, message: 'Bu e-posta kayıtlıysa şifre sıfırlama bağlantısı gönderildi.' });
      }
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokDb = loadResetTokens();
      tokDb.tokens[sha256Hex(rawToken)] = {
        username: rec.username,
        email,
        expiresAt: Date.now() + 30 * 60 * 1000
      };
      saveResetTokens(tokDb);
      const origin = getMailConfig().publicUrl
        ? getMailConfig().publicUrl.replace(/\/+$/, '')
        : (body.clientOrigin && /^https?:\/\//i.test(body.clientOrigin) ? body.clientOrigin.replace(/\/+$/, '') : `http://${req.headers.host || ('localhost:' + PORT)}`);
      const resetUrl = `${origin}/?reset=${rawToken}`;
      const delivery = await sendResetEmail(email, rec.displayName || rec.username, resetUrl);
      pushLog('auth', `Şifre sıfırlama istendi: @${rec.username} (${delivery.mode})`);
      const out = {
        ok: true,
        delivery: delivery.mode,
        message: delivery.mode === 'outbox'
          ? 'SMTP ayarlı olmadığı için sıfırlama bağlantısı test modunda oluşturuldu (sunucu terminali ve storage/outbox/ klasörüne de yazıldı).'
          : 'Şifre sıfırlama bağlantısı e-posta adresine gönderildi! (Gelen kutusu ve spam klasörünü kontrol et.)'
      };
      if (delivery.devResetUrl) out.devResetUrl = delivery.devResetUrl;
      return sendJson(res, 200, out);
    }

    if (m === 'POST' && p === '/api/auth/reset') {
      const body = await readJsonBody(req);
      const rawToken = String(body.token || '').trim();
      const newPass = String(body.password || '');
      if (!rawToken || rawToken.length < 20) return sendJson(res, 400, { error: 'Geçersiz sıfırlama bağlantısı.' });
      if (newPass.length < 4) return sendJson(res, 400, { error: 'Yeni şifre en az 4 karakter olmalı.' });
      const tokHash = sha256Hex(rawToken);
      const tokDb = loadResetTokens();
      const entry = tokDb.tokens[tokHash];
      if (!entry || entry.expiresAt <= Date.now()) {
        return sendJson(res, 400, { error: 'Sıfırlama bağlantısı geçersiz veya süresi dolmuş.' });
      }
      const db = loadUsersDb();
      const rec = db.users[entry.username];
      if (!rec) return sendJson(res, 404, { error: 'Hesap bulunamadı.' });
      const salt = crypto.randomBytes(16).toString('hex');
      rec.salt = salt;
      rec.passHash = hashPassword(newPass, salt);
      saveUsersDb(db);
      delete tokDb.tokens[tokHash];
      saveResetTokens(tokDb);
      pushLog('auth', `Şifre sıfırlandı: @${rec.username}`);
      return sendJson(res, 200, { ok: true, username: rec.username, message: 'Şifren başarıyla güncellendi! Yeni şifrenle giriş yapabilirsin.' });
    }

    if (m === 'GET' && p === '/api/auth/me') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Oturum geçersiz' });
      return sendJson(res, 200, { user });
    }

    if (m === 'POST' && p === '/api/auth/logout') {
      return sendJson(res, 200, { ok: true });
    }

    /* ─── Korumalı Kişisel Dosya Sistemi Kasası (/api/vault/*) ─── */
    const user = getAuthUser(req);
    if (!user) return sendJson(res, 401, { error: 'Bu işlem için giriş yapmanız gerekiyor.' });
    const uBase = ensureUserDirs(user.username);

    /* ─── Profil Tabanlı Kalıcı Odalar (/api/rooms*) ─── */
    if (m === 'GET' && p === '/api/rooms') {
      const db = loadRoomsDb();
      const mine = Object.values(db.rooms)
        .filter(r => r && (r.owner === user.username || (Array.isArray(r.members) && r.members.includes(user.username))))
        .map(r => pubRoom(r, user.username))
        .sort((a, b) => (b.isActive - a.isActive) || ((b.updatedAt || 0) - (a.updatedAt || 0)));
      return sendJson(res, 200, { rooms: mine });
    }

    if (m === 'POST' && p === '/api/rooms') {
      const body = await readJsonBody(req);
      const code = cleanRoomCode(body.code) || crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
      if (code.length < 4) return sendJson(res, 400, { error: 'Geçersiz oda kodu.' });
      const db = loadRoomsDb();
      const now = Date.now();
      let r = db.rooms[code];
      if (r) {
        if (r.owner !== user.username && !(r.members || []).includes(user.username)) {
          return sendJson(res, 403, { error: 'Bu oda kodu başka bir kullanıcıya ait.' });
        }
        if (body.name) r.name = String(body.name).trim().slice(0, 40) || r.name;
        r.active = true; r.hostUser = user.username; r.hostSeenAt = now; r.updatedAt = now;
      } else {
        r = {
          code,
          name: String(body.name || ('Oda ' + code)).trim().slice(0, 40) || ('Oda ' + code),
          owner: user.username,
          members: [user.username],
          active: true,
          hostUser: user.username,
          hostSeenAt: now,
          createdAt: now,
          updatedAt: now
        };
        db.rooms[code] = r;
      }
      saveRoomsDb(db);
      pushLog('room', `Oda açıldı/güncellendi: ${code} (@${user.username})`);
      return sendJson(res, 200, { room: pubRoom(r, user.username) });
    }

    const roomHbMatch = p.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/heartbeat$/);
    if (m === 'POST' && roomHbMatch) {
      const code = cleanRoomCode(roomHbMatch[1]);
      const body = await readJsonBody(req);
      const db = loadRoomsDb();
      const r = db.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      if (r.owner !== user.username && !(r.members || []).includes(user.username)) {
        return sendJson(res, 403, { error: 'Bu odaya yetkiniz yok.' });
      }
      const active = body.active !== false;
      r.active = active;
      r.hostUser = active ? user.username : '';
      r.hostSeenAt = active ? Date.now() : 0;
      r.updatedAt = Date.now();
      saveRoomsDb(db);
      if (!active) pushLog('room', `Oda kapatıldı: ${code} (@${user.username})`);
      return sendJson(res, 200, { room: pubRoom(r, user.username) });
    }

    const roomMemMatch = p.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/members$/);
    if (m === 'POST' && roomMemMatch) {
      const code = cleanRoomCode(roomMemMatch[1]);
      const body = await readJsonBody(req);
      const db = loadRoomsDb();
      const r = db.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      const targetUser = cleanUsername(body.username || user.username);
      if (!targetUser) return sendJson(res, 400, { error: 'Kullanıcı adı gerekli.' });
      /* Sahip başka kayıtlı kullanıcı ekleyebilir, veya giriş yapmış kullanıcı kodla katılırken kendini kaydedebilir */
      if (targetUser !== user.username && r.owner !== user.username) {
        return sendJson(res, 403, { error: 'Yalnızca oda sahibi yeni üye ekleyebilir.' });
      }
      const udb = loadUsersDb();
      if (!udb.users[targetUser]) {
        return sendJson(res, 404, { error: `"@${targetUser}" adlı kayıtlı kullanıcı bulunamadı.` });
      }
      r.members = Array.isArray(r.members) ? r.members : [r.owner];
      if (!r.members.includes(targetUser)) r.members.push(targetUser);
      r.updatedAt = Date.now();
      saveRoomsDb(db);
      pushLog('room', `Üye eklendi: @${targetUser} -> ${code} (işlem: @${user.username})`);
      return sendJson(res, 200, { room: pubRoom(r, user.username) });
    }

    const roomMemDelMatch = p.match(/^\/api\/rooms\/([A-Za-z0-9]+)\/members\/([a-zA-Z0-9_.-]+)$/);
    if (m === 'DELETE' && roomMemDelMatch) {
      const code = cleanRoomCode(roomMemDelMatch[1]);
      const targetUser = cleanUsername(roomMemDelMatch[2]);
      const db = loadRoomsDb();
      const r = db.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      if (r.owner !== user.username && targetUser !== user.username) {
        return sendJson(res, 403, { error: 'Bu üyeyi çıkarma yetkiniz yok.' });
      }
      if (targetUser === r.owner) return sendJson(res, 400, { error: 'Oda sahibi çıkarılamaz (odayı silebilirsiniz).' });
      r.members = (r.members || []).filter(u => u !== targetUser);
      r.updatedAt = Date.now();
      saveRoomsDb(db);
      pushLog('room', `Üye ayrıldı: @${targetUser} <- ${code} (işlem: @${user.username})`);
      return sendJson(res, 200, { room: pubRoom(r, user.username) });
    }

    const roomDelMatch = p.match(/^\/api\/rooms\/([A-Za-z0-9]+)$/);
    if (m === 'DELETE' && roomDelMatch) {
      const code = cleanRoomCode(roomDelMatch[1]);
      const db = loadRoomsDb();
      const r = db.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      if (r.owner !== user.username) return sendJson(res, 403, { error: 'Yalnızca oda sahibi odayı silebilir.' });
      delete db.rooms[code];
      saveRoomsDb(db);
      return sendJson(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/vault/items') {
      const kindFilter = urlObj.searchParams.get('kind') || 'all';
      const kinds = kindFilter === 'all' ? [...VALID_KINDS] : (VALID_KINDS.has(kindFilter) ? [kindFilter] : []);
      const items = [];
      for (const k of kinds) {
        const dir = path.join(uBase, k);
        if (!fs.existsSync(dir)) continue;
        for (const fn of fs.readdirSync(dir)) {
          if (!fn.endsWith('.json')) continue;
          const rec = readJsonSafe(path.join(dir, fn), null);
          if (rec && rec.id) {
            const { data, ...meta } = rec;
            items.push(meta);
          }
        }
      }
      items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return sendJson(res, 200, { items });
    }

    if (m === 'POST' && p === '/api/vault/items') {
      const body = await readJsonBody(req);
      const kind = VALID_KINDS.has(body.kind) ? body.kind : 'hikaye';
      const id = cleanItemId(body.id) || ('vi_' + Date.now().toString(36) + '_' + crypto.randomBytes(3).toString('hex'));
      const rec = {
        id,
        userId: user.id,
        kind,
        name: String(body.name || 'Adsız Kayıt').trim().slice(0, 60) || 'Adsız Kayıt',
        updatedAt: Date.now(),
        size: Number(body.size) || 0,
        eventsCount: Number(body.eventsCount) || 0,
        worldsCount: Number(body.worldsCount) || 1,
        data: body.data
      };
      const filePath = path.join(uBase, kind, id + '.json');
      atomicWriteJson(filePath, rec);
      const { data, ...meta } = rec;
      return sendJson(res, 200, { item: meta });
    }

    const itemMatch = p.match(/^\/api\/vault\/items\/(hikaye|harita|olay|mod)\/([a-zA-Z0-9_-]+)$/);
    if (itemMatch) {
      const [, kind, rawId] = itemMatch;
      const id = cleanItemId(rawId);
      const filePath = path.join(uBase, kind, id + '.json');
      if (m === 'GET') {
        const rec = readJsonSafe(filePath, null);
        if (!rec) return sendJson(res, 404, { error: 'Kayıt bulunamadı.' });
        return sendJson(res, 200, { item: rec });
      }
      if (m === 'DELETE') {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        return sendJson(res, 200, { ok: true });
      }
    }

    if (p === '/api/vault/autosave') {
      const autoFile = path.join(uBase, 'autosave.json');
      if (m === 'GET') {
        const rec = readJsonSafe(autoFile, null);
        return sendJson(res, 200, { data: rec ? rec.data : null, updatedAt: rec ? rec.updatedAt : 0 });
      }
      if (m === 'PUT') {
        const body = await readJsonBody(req);
        atomicWriteJson(autoFile, { updatedAt: Date.now(), data: body.data || null });
        return sendJson(res, 200, { ok: true });
      }
    }

    return sendJson(res, 404, { error: 'Bilinmeyen API uç noktası' });
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || 'Sunucu hatası' });
  }
}

/* ─── Yönetici Kontrol Paneli API (/api/admin/*) ─── */
async function handleAdminApi(req, res, urlObj) {
  const p = urlObj.pathname;
  const m = req.method;
  if (!verifyAdmin(req)) {
    return sendJson(res, 401, { error: 'Geçersiz yönetici anahtarı (X-Admin-Key).' });
  }
  try {
    if (m === 'GET' && p === '/api/admin/overview') {
      const udb = loadUsersDb();
      const rdb = loadRoomsDb();
      const users = Object.values(udb.users || {});
      const rooms = Object.values(rdb.rooms || {});
      const now = Date.now();
      const activeRooms = rooms.filter(r => r && r.active && r.hostSeenAt && (now - r.hostSeenAt) < 40000).length;
      const counts = { hikaye: 0, harita: 0, olay: 0, mod: 0 };
      let totalItems = 0;
      for (const u of users) {
        const base = userDir(u.username);
        for (const k of VALID_KINDS) {
          const d = path.join(base, k);
          if (!fs.existsSync(d)) continue;
          const n = fs.readdirSync(d).filter(f => f.endsWith('.json')).length;
          counts[k] += n;
          totalItems += n;
        }
      }
      const outboxFiles = fs.existsSync(OUTBOX_DIR) ? fs.readdirSync(OUTBOX_DIR).filter(f => f.endsWith('.html')) : [];
      const mailCfg = getMailConfig();
      const mem = process.memoryUsage();
      return sendJson(res, 200, {
        uptimeSec: Math.floor((now - STARTED_AT) / 1000),
        port: PORT,
        nodeVersion: process.version,
        storageDir: STORAGE_ROOT,
        memoryMb: Math.round(mem.rss / 1024 / 1024),
        diskBytes: calcDirBytes(STORAGE_PARENT),
        usersCount: users.length,
        totalItems,
        itemCounts: counts,
        roomsTotal: rooms.length,
        roomsActive: activeRooms,
        outboxCount: outboxFiles.length,
        mailMode: mailCfg.mailMode,
        mailConfigured: (mailCfg.mailMode === 'smtp' && !!mailCfg.smtpHost) || (mailCfg.mailMode === 'resend' && !!mailCfg.resendApiKey),
        logs: ACTIVITY_LOG.slice(0, 60)
      });
    }

    if (m === 'GET' && p === '/api/admin/users') {
      const udb = loadUsersDb();
      const list = Object.values(udb.users || {}).map(u => {
        const base = userDir(u.username);
        const counts = { hikaye: 0, harita: 0, olay: 0, mod: 0 };
        for (const k of VALID_KINDS) {
          const d = path.join(base, k);
          if (fs.existsSync(d)) counts[k] = fs.readdirSync(d).filter(f => f.endsWith('.json')).length;
        }
        return {
          ...pubUser(u),
          counts,
          totalItems: counts.hikaye + counts.harita + counts.olay + counts.mod,
          diskBytes: calcDirBytes(base),
          hasAutosave: fs.existsSync(path.join(base, 'autosave.json'))
        };
      }).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return sendJson(res, 200, { users: list });
    }

    if (m === 'POST' && p === '/api/admin/users') {
      const body = await readJsonBody(req);
      const username = cleanUsername(body.username);
      const email = cleanEmail(body.email);
      const password = String(body.password || '');
      if (username.length < 3) return sendJson(res, 400, { error: 'Kullanıcı adı en az 3 karakter olmalı.' });
      if (!isValidEmail(email)) return sendJson(res, 400, { error: 'Geçerli bir e-posta adresi girin.' });
      if (password.length < 4) return sendJson(res, 400, { error: 'Şifre en az 4 karakter olmalı.' });
      const db = loadUsersDb();
      if (db.users[username]) return sendJson(res, 409, { error: `"${username}" zaten kayıtlı.` });
      if (Object.values(db.users).some(u => u && cleanEmail(u.email) === email)) return sendJson(res, 409, { error: 'Bu e-posta zaten kayıtlı.' });
      const salt = crypto.randomBytes(16).toString('hex');
      db.users[username] = {
        id: 'u_' + username + '_' + Date.now().toString(36),
        username, email,
        displayName: String(body.displayName || username).trim().slice(0, 24) || username,
        color: String(body.color || '#2d68c4').slice(0, 16),
        salt, passHash: hashPassword(password, salt), createdAt: Date.now()
      };
      saveUsersDb(db);
      ensureUserDirs(username);
      pushLog('admin', `Yeni kullanıcı oluşturuldu: @${username}`);
      return sendJson(res, 201, { user: pubUser(db.users[username]) });
    }

    const userPassMatch = p.match(/^\/api\/admin\/users\/([a-zA-Z0-9_.-]+)\/password$/);
    if (m === 'POST' && userPassMatch) {
      const username = cleanUsername(userPassMatch[1]);
      const body = await readJsonBody(req);
      const db = loadUsersDb();
      const rec = db.users[username];
      if (!rec) return sendJson(res, 404, { error: 'Kullanıcı bulunamadı.' });
      if (body.generateLink) {
        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokDb = loadResetTokens();
        tokDb.tokens[sha256Hex(rawToken)] = { username: rec.username, email: rec.email || '', expiresAt: Date.now() + 30 * 60 * 1000 };
        saveResetTokens(tokDb);
        const cfg = getMailConfig();
        const origin = cfg.publicUrl ? cfg.publicUrl.replace(/\/+$/, '') : `http://${req.headers.host || ('localhost:' + PORT)}`;
        const resetUrl = `${origin}/?reset=${rawToken}`;
        let delivery = null;
        if (body.sendMail && rec.email) delivery = await sendResetEmail(rec.email, rec.displayName || rec.username, resetUrl);
        pushLog('admin', `@${username} için şifre sıfırlama bağlantısı üretildi`);
        return sendJson(res, 200, { ok: true, resetUrl, delivery: delivery?.mode || 'link-only' });
      }
      const newPass = String(body.password || '');
      if (newPass.length < 4) return sendJson(res, 400, { error: 'Şifre en az 4 karakter olmalı.' });
      const salt = crypto.randomBytes(16).toString('hex');
      rec.salt = salt; rec.passHash = hashPassword(newPass, salt);
      saveUsersDb(db);
      pushLog('admin', `@${username} şifresi yönetici tarafından güncellendi`);
      return sendJson(res, 200, { ok: true });
    }

    const userDelMatch = p.match(/^\/api\/admin\/users\/([a-zA-Z0-9_.-]+)$/);
    if (m === 'DELETE' && userDelMatch) {
      const username = cleanUsername(userDelMatch[1]);
      const db = loadUsersDb();
      if (!db.users[username]) return sendJson(res, 404, { error: 'Kullanıcı bulunamadı.' });
      delete db.users[username];
      saveUsersDb(db);
      const base = userDir(username);
      if (fs.existsSync(base)) fs.rmSync(base, { recursive: true, force: true });
      /* Odalardan temizle */
      const rdb = loadRoomsDb();
      let rChanged = false;
      for (const [code, r] of Object.entries(rdb.rooms || {})) {
        if (r.owner === username) { delete rdb.rooms[code]; rChanged = true; }
        else if (Array.isArray(r.members) && r.members.includes(username)) {
          r.members = r.members.filter(u => u !== username); rChanged = true;
        }
      }
      if (rChanged) saveRoomsDb(rdb);
      pushLog('admin', `Kullanıcı ve kasası silindi: @${username}`);
      return sendJson(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/admin/items') {
      const uFilter = cleanUsername(urlObj.searchParams.get('user') || '');
      const kFilter = urlObj.searchParams.get('kind') || 'all';
      const udb = loadUsersDb();
      const targetUsers = uFilter ? (udb.users[uFilter] ? [udb.users[uFilter]] : []) : Object.values(udb.users || {});
      const kinds = kFilter === 'all' ? [...VALID_KINDS] : (VALID_KINDS.has(kFilter) ? [kFilter] : []);
      const items = [];
      for (const u of targetUsers) {
        const base = userDir(u.username);
        for (const k of kinds) {
          const dir = path.join(base, k);
          if (!fs.existsSync(dir)) continue;
          for (const fn of fs.readdirSync(dir)) {
            if (!fn.endsWith('.json')) continue;
            const fp = path.join(dir, fn);
            const rec = readJsonSafe(fp, null);
            if (rec && rec.id) {
              const { data, ...meta } = rec;
              let bytes = 0; try { bytes = fs.statSync(fp).size; } catch (_) {}
              items.push({ ...meta, username: u.username, displayName: u.displayName || u.username, bytes });
            }
          }
        }
      }
      items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return sendJson(res, 200, { items });
    }

    const admItemMatch = p.match(/^\/api\/admin\/items\/([a-zA-Z0-9_.-]+)\/(hikaye|harita|olay|mod)\/([a-zA-Z0-9_-]+)$/);
    if (admItemMatch) {
      const [, rawUser, kind, rawId] = admItemMatch;
      const fp = path.join(userDir(rawUser), kind, cleanItemId(rawId) + '.json');
      if (m === 'GET') {
        const rec = readJsonSafe(fp, null);
        if (!rec) return sendJson(res, 404, { error: 'Kayıt bulunamadı.' });
        return sendJson(res, 200, { item: rec });
      }
      if (m === 'DELETE') {
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
        pushLog('admin', `Kayıt silindi: @${cleanUsername(rawUser)}/${kind}/${cleanItemId(rawId)}`);
        return sendJson(res, 200, { ok: true });
      }
    }

    if (m === 'GET' && p === '/api/admin/rooms') {
      const rdb = loadRoomsDb();
      const rooms = Object.values(rdb.rooms || {}).map(r => pubRoom(r, '')).sort((a, b) => (b.isActive - a.isActive) || ((b.updatedAt || 0) - (a.updatedAt || 0)));
      return sendJson(res, 200, { rooms });
    }

    const admRoomMemMatch = p.match(/^\/api\/admin\/rooms\/([A-Za-z0-9]+)\/members$/);
    if (m === 'POST' && admRoomMemMatch) {
      const code = cleanRoomCode(admRoomMemMatch[1]);
      const body = await readJsonBody(req);
      const target = cleanUsername(body.username);
      const rdb = loadRoomsDb();
      const r = rdb.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      const udb = loadUsersDb();
      if (!udb.users[target]) return sendJson(res, 404, { error: `"@${target}" kullanıcısı bulunamadı.` });
      r.members = Array.isArray(r.members) ? r.members : [r.owner];
      if (!r.members.includes(target)) r.members.push(target);
      r.updatedAt = Date.now();
      saveRoomsDb(rdb);
      pushLog('admin', `@${target} -> ${code} odasına eklendi`);
      return sendJson(res, 200, { room: pubRoom(r, '') });
    }

    const admRoomMemDel = p.match(/^\/api\/admin\/rooms\/([A-Za-z0-9]+)\/members\/([a-zA-Z0-9_.-]+)$/);
    if (m === 'DELETE' && admRoomMemDel) {
      const code = cleanRoomCode(admRoomMemDel[1]);
      const target = cleanUsername(admRoomMemDel[2]);
      const rdb = loadRoomsDb();
      const r = rdb.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      if (target === r.owner) return sendJson(res, 400, { error: 'Oda sahibi çıkarılamaz.' });
      r.members = (r.members || []).filter(u => u !== target);
      r.updatedAt = Date.now();
      saveRoomsDb(rdb);
      pushLog('admin', `@${target} -> ${code} odasından çıkarıldı`);
      return sendJson(res, 200, { room: pubRoom(r, '') });
    }

    const admRoomClose = p.match(/^\/api\/admin\/rooms\/([A-Za-z0-9]+)\/close$/);
    if (m === 'POST' && admRoomClose) {
      const code = cleanRoomCode(admRoomClose[1]);
      const rdb = loadRoomsDb();
      const r = rdb.rooms[code];
      if (!r) return sendJson(res, 404, { error: 'Oda bulunamadı.' });
      r.active = false; r.hostSeenAt = 0; r.hostUser = ''; r.updatedAt = Date.now();
      saveRoomsDb(rdb);
      return sendJson(res, 200, { room: pubRoom(r, '') });
    }

    const admRoomDel = p.match(/^\/api\/admin\/rooms\/([A-Za-z0-9]+)$/);
    if (m === 'DELETE' && admRoomDel) {
      const code = cleanRoomCode(admRoomDel[1]);
      const rdb = loadRoomsDb();
      delete rdb.rooms[code];
      saveRoomsDb(rdb);
      pushLog('admin', `Oda silindi: ${code}`);
      return sendJson(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/admin/outbox') {
      if (!fs.existsSync(OUTBOX_DIR)) return sendJson(res, 200, { files: [] });
      const files = fs.readdirSync(OUTBOX_DIR).filter(f => f.endsWith('.html')).map(f => {
        const st = fs.statSync(path.join(OUTBOX_DIR, f));
        return { name: f, size: st.size, mtime: st.mtimeMs };
      }).sort((a, b) => b.mtime - a.mtime);
      return sendJson(res, 200, { files });
    }
    const admOutboxFile = p.match(/^\/api\/admin\/outbox\/([a-zA-Z0-9_.-]+\.html)$/);
    if (m === 'GET' && admOutboxFile) {
      const fp = path.join(OUTBOX_DIR, path.basename(admOutboxFile[1]));
      if (!fs.existsSync(fp)) return sendJson(res, 404, { error: 'Dosya yok.' });
      return sendJson(res, 200, { name: path.basename(fp), html: fs.readFileSync(fp, 'utf8') });
    }
    if (m === 'DELETE' && p === '/api/admin/outbox') {
      if (fs.existsSync(OUTBOX_DIR)) {
        for (const f of fs.readdirSync(OUTBOX_DIR)) if (f.endsWith('.html')) fs.unlinkSync(path.join(OUTBOX_DIR, f));
      }
      pushLog('admin', 'Outbox test kutusu temizlendi');
      return sendJson(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/admin/config') {
      const c = getMailConfig();
      return sendJson(res, 200, {
        publicUrl: c.publicUrl,
        mailMode: c.mailMode,
        mailFrom: c.mailFrom,
        smtpHost: c.smtpHost,
        smtpPort: c.smtpPort,
        smtpUser: c.smtpUser,
        smtpSecure: c.smtpSecure,
        hasSmtpPass: !!c.smtpPass,
        hasResendKey: !!c.resendApiKey
      });
    }

    if (m === 'PUT' && p === '/api/admin/config') {
      const body = await readJsonBody(req);
      const prev = loadRuntimeConfig();
      const next = {
        ...prev,
        publicUrl: String(body.publicUrl ?? prev.publicUrl ?? '').trim(),
        mailMode: ['outbox', 'smtp', 'resend'].includes(body.mailMode) ? body.mailMode : (prev.mailMode || 'outbox'),
        mailFrom: String(body.mailFrom ?? prev.mailFrom ?? '').trim(),
        smtpHost: String(body.smtpHost ?? prev.smtpHost ?? '').trim(),
        smtpPort: Number(body.smtpPort || prev.smtpPort) || 465,
        smtpUser: String(body.smtpUser ?? prev.smtpUser ?? '').trim(),
        smtpSecure: body.smtpSecure != null ? !!body.smtpSecure : prev.smtpSecure
      };
      if (body.smtpPass) next.smtpPass = String(body.smtpPass);
      if (body.resendApiKey) next.resendApiKey = String(body.resendApiKey);
      saveRuntimeConfig(next);
      pushLog('admin', `Sunucu e-posta ayarları güncellendi (Mod: ${next.mailMode})`);
      return sendJson(res, 200, { ok: true });
    }

    if (m === 'POST' && p === '/api/admin/test-email') {
      const body = await readJsonBody(req);
      const to = cleanEmail(body.to);
      if (!isValidEmail(to)) return sendJson(res, 400, { error: 'Geçerli bir alıcı e-posta adresi girin.' });
      const html = `<!doctype html><meta charset="utf-8"><div style="font-family:system-ui,sans-serif;padding:20px"><h2>✅ Hikâye Haritası — Test E-postası</h2><p>Sunucu e-posta yapılandırması başarıyla çalışıyor! (${new Date().toLocaleString('tr-TR')})</p></div>`;
      const resMail = await sendEmailRaw(to, 'Hikâye Haritası — Test E-postası', html, 'Sunucu e-posta testi başarılı.');
      return sendJson(res, 200, { ok: true, mode: resMail.mode, file: resMail.file || '' });
    }

    return sendJson(res, 404, { error: 'Bilinmeyen yönetici API uç noktası' });
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || 'Yönetici API hatası' });
  }
}

/* ─── Statik Uygulama Dosyaları (index.html, admin.html, css/, js/, mods/, DATA/) ─── */
function handleStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname || '/');
  if (reqPath === '/') reqPath = '/index.html';
  else if (reqPath === '/admin' || reqPath === '/admin/') reqPath = '/admin.html';
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const full = path.resolve(ROOT, '.' + safePath);

  /* Sunucu kodu, .env ve kullanıcı depolama klasörünü doğrudan HTTP erişimine kapat */
  const rel = path.relative(ROOT, full).replace(/\\/g, '/');
  if (
    !full.startsWith(ROOT) ||
    rel === 'server.js' ||
    rel === 'build.js' ||
    rel === '.env' ||
    rel.startsWith('storage/') ||
    rel === 'storage' ||
    rel.startsWith('.git')
  ) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.js' ? 'no-cache' : 'public, max-age=300'
    });
    fs.createReadStream(full).pipe(res);
  });
}

function createAppServer() {
  return http.createServer((req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      handleApi(req, res, urlObj);
    } else {
      handleStatic(req, res, urlObj);
    }
  });
}

if (require.main === module) {
  const srv = createAppServer();
  srv.listen(PORT, HOST, () => {
    pushLog('sys', `Sunucu başlatıldı (Port ${PORT})`);
    console.log(`Hikâye Haritası Sunucusu hazır: http://localhost:${PORT}`);
    console.log(`Yönetici Kontrol Paneli      : http://localhost:${PORT}/admin`);
    console.log(`Yönetici Anahtarı            : ${ADMIN_KEY}  (dosya: ${ADMIN_KEY_FILE})`);
    console.log(`Kullanıcı dosya kasası       : ${STORAGE_ROOT}`);
  });
}

module.exports = { createAppServer, STORAGE_ROOT, ADMIN_KEY };
