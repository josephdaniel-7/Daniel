import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assessReadiness } from './assessment.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const dataDir = process.env.APPREVIEW_DATA_DIR || resolve(root, 'data');
mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(resolve(dataDir, 'appreview.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY);
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, role TEXT, password TEXT);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT, expires INTEGER);
CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, owner TEXT, body TEXT);
CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, project_id TEXT, type TEXT, body TEXT);
CREATE TABLE IF NOT EXISTS catalog (id TEXT PRIMARY KEY, body TEXT);
CREATE TABLE IF NOT EXISTS activity (id TEXT PRIMARY KEY, user_id TEXT, body TEXT);
INSERT OR IGNORE INTO migrations VALUES (1);`);
const id = () => randomBytes(12).toString('hex');
const now = () => new Date().toISOString();
const hash = p => { const salt = randomBytes(16).toString('hex'); return salt + ':' + scryptSync(p, salt, 64).toString('hex'); };
const verify = (p, h) => { try { const [s, k] = h.split(':'); return timingSafeEqual(scryptSync(p, s, 64), Buffer.from(k, 'hex')); } catch { return false; } };
const project = (key, owner, body) => db.prepare('INSERT INTO projects VALUES (?,?,?)').run(key, owner, JSON.stringify(body));
const record = (key, pid, type, body) => db.prepare('INSERT INTO records VALUES (?,?,?,?)').run(key, pid, type, JSON.stringify(body));
const log = (uid, message, pid = '') => db.prepare('INSERT INTO activity VALUES (?,?,?)').run(id(), uid, JSON.stringify({ message, pid, date: now(), read: false }));
const categories = ['Frontend', 'Backend', 'Accessibility', 'Forms', 'Responsive', 'User journeys', 'Performance', 'Data accuracy', 'Recovery', 'AI quality', 'Consent', 'Compatibility'];
const descriptions = ['Navigation and button behavior', 'Documented workflow results', 'Keyboard access and labels', 'Required fields and feedback', 'Layout at supported widths', 'End-to-end task completion', 'Response and page timings', 'Totals and displayed values', 'Interrupted workflow recovery', 'Answer quality against references', 'Clarity of user choices', 'Supported browser behavior'];
if (!db.prepare('SELECT id FROM users WHERE id=?').get('demo')) {
  db.prepare('INSERT INTO users VALUES (?,?,?,?,?)').run('demo', 'demo@local', 'Alex Morgan', 'Admin', hash(id()));
  const seeds = [
    ['ShopFlow', 'E-commerce', 'In review', '2026-12-27', 'Shopping and checkout experience'],
    ['BookNest', 'Booking', 'Completed', '2026-12-25', 'Appointment scheduling'],
    ['StudySpace', 'Education', 'In review', '2026-12-24', 'Student workspace'],
    ['ChatPilot', 'AI assistant', 'Draft', '2026-12-22', 'Conversational assistant']
  ];
  seeds.forEach(([name, category, status, date, description], i) => {
    const pid = 'demo-' + i;
    project(pid, 'demo', { name, category, status, date, description, url: 'https://example.com', demo: true, readiness: i === 1 ? 'Conditionally ready' : 'Insufficient evidence' });
    if (i < 3) categories.forEach((c, j) => record(id(), pid, 'result', { category: c, title: descriptions[j], status: j === 3 || j === 8 ? 'Failed' : j === 10 ? 'Not assessed' : 'Passed', date, demo: true }));
  });
  [['Checkout total differs from cart','High','demo-0','Data accuracy'],['Form loses entered details','Medium','demo-0','Forms'],['Mobile menu overlaps content','Medium','demo-2','Responsive'],['Booking confirmation unclear','Low','demo-1','Frontend'],['Retry message is missing','High','demo-2','Recovery']].forEach(([title, severity, pid, category]) => record(id(), pid, 'finding', { title, severity, category, status: 'Confirmed', expected: 'The workflow completes with clear, consistent feedback.', actual: 'The displayed result differs from the expected behavior.', steps: 'Follow the documented sample workflow.', impact: 'Users may be unable to complete the task confidently.', date: now(), demo: true }));
  log('demo', 'ShopFlow review started', 'demo-0');
  log('demo', 'BookNest report published', 'demo-1');
  log('demo', 'StudySpace submitted for review', 'demo-2');
  record(id(), 'demo-1', 'report', { title: 'BookNest assessment', date: now(), demo: true, rationale: 'Sample report for demonstration.' });
}
categories.forEach((category, i) => db.prepare('INSERT OR IGNORE INTO catalog VALUES (?,?)').run('T-' + (i + 1), JSON.stringify({ category, title: descriptions[i], enabled: true, expected: 'Behavior matches the documented requirements.' })));
// Separate the personal workspace from the fictional demonstration.
if (!db.prepare('SELECT version FROM migrations WHERE version=2').get()) {
  const demo = db.prepare('SELECT * FROM users WHERE id=?').get('demo');
  db.prepare('INSERT OR IGNORE INTO users VALUES (?,?,?,?,?)').run('workspace', 'workspace@local', demo.name === 'Alex Morgan' ? 'Joseph Daniyel' : demo.name, 'Admin', hash(id()));
  for (const p of db.prepare('SELECT * FROM projects WHERE owner=?').all('demo')) {
    if (/^demo-[0-3]$/.test(p.id)) continue;
    db.prepare('UPDATE projects SET owner=?,body=? WHERE id=?').run('workspace', JSON.stringify({ ...JSON.parse(p.body), demo: false }), p.id);
    for (const a of db.prepare('SELECT * FROM activity WHERE user_id=?').all('demo')) {
      if (JSON.parse(a.body).pid === p.id) db.prepare('UPDATE activity SET user_id=? WHERE id=?').run('workspace', a.id);
    }
  }
  db.prepare('UPDATE sessions SET user_id=? WHERE user_id=?').run('workspace', 'demo');
  db.prepare('UPDATE users SET name=? WHERE id=?').run('Alex Morgan', 'demo');
  db.prepare('INSERT INTO migrations VALUES (2)').run();
}
function publicUser(u) { return { id: u.id, name: u.name, email: u.email, role: u.role }; }
function session(res, uid) {
  const token = id() + id();
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(token, uid, Date.now() + 86400000);
  res.setHeader('Set-Cookie', 'appreview=' + token + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400');
}
function current(req) {
  const token = (req.headers.cookie || '').split('; ').find(x => x.startsWith('appreview='))?.slice(10);
  return token && db.prepare('SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.id=? AND sessions.expires>?').get(token, Date.now());
}
function unpack(row) { return { ...JSON.parse(row.body), id: row.id, ...(row.project_id ? { projectId: row.project_id, type: row.type } : {}) }; }
function visible(u) {
  return db.prepare('SELECT * FROM projects').all().filter(p => {
    const b = JSON.parse(p.body);
    if (u.id === 'demo') return p.owner === 'demo';
    if (b.demo || p.owner === 'demo') return false;
    return u.role === 'Admin' || p.owner === u.id || (u.role === 'Reviewer' && b.reviewer === u.id);
  }).map(unpack);
}
function assessmentFor(p) {
  const records = db.prepare('SELECT * FROM records WHERE project_id=? ORDER BY rowid').all(p.id).map(unpack);
  return assessReadiness(p.plan || [], records.filter(r => r.type === 'result'), records.filter(r => r.type === 'finding'));
}
function send(res, status, body) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); }
async function body(req) {
  let s = ''; for await (const chunk of req) { s += chunk; if (s.length > 1000000) throw Error('Request too large'); }
  return s ? JSON.parse(s) : {};
}
function state(u) {
  const projects = visible(u).map(p => { const assessment = assessmentFor(p); return { ...p, readiness: assessment.readiness, assessment }; }), ids = new Set(projects.map(p => p.id));
  return { user: publicUser(u), projects, records: db.prepare('SELECT * FROM records').all().filter(r => ids.has(r.project_id)).map(unpack),
    catalog: db.prepare('SELECT * FROM catalog').all().map(unpack),
    activity: db.prepare('SELECT * FROM activity ORDER BY rowid DESC').all().filter(a => (a.user_id === u.id || u.role === 'Admin') && (!JSON.parse(a.body).pid || ids.has(JSON.parse(a.body).pid))).map(unpack),
    users: u.role === 'Admin' ? db.prepare('SELECT id,name,email,role FROM users WHERE id<>?').all('demo') : [] };
}
const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!path.startsWith('/api/')) {
      const file = path === '/' ? 'index.html' : path.slice(1);
      if (!['index.html', 'app.js', 'style.css'].includes(file)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' })[extname(file)] });
      return res.end(readFileSync(resolve(root, file)));
    }
    let u = current(req);
    if (path === '/api/bootstrap' && req.method === 'GET') {
      if (!u) { u = db.prepare('SELECT * FROM users WHERE id=?').get('workspace'); session(res, u.id); }
      return send(res, 200, state(u));
    }
    if (path === '/api/auth' && req.method === 'POST') {
      const b = await body(req);
      let user;
      if (b.mode === 'demo' || b.mode === 'workspace') user = db.prepare('SELECT * FROM users WHERE id=?').get(b.mode);
      else if (b.mode === 'register') {
        if (!b.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || '') || (b.password || '').length < 8) return send(res, 400, { error: 'Enter a name, email and password of at least 8 characters.' });
        if (db.prepare('SELECT id FROM users WHERE email=?').get(b.email.toLowerCase())) return send(res, 400, { error: 'Email already registered.' });
        user = { id: id(), name: b.name.trim(), email: b.email.toLowerCase(), role: 'Client' };
        db.prepare('INSERT INTO users VALUES (?,?,?,?,?)').run(user.id, user.email, user.name, user.role, hash(b.password));
      } else {
        user = db.prepare('SELECT * FROM users WHERE email=?').get((b.email || '').toLowerCase());
        if (!user || !verify(b.password || '', user.password)) return send(res, 400, { error: 'Email or password incorrect.' });
      }
      session(res, user.id); return send(res, 200, state(user));
    }
    if (path === '/api/logout' && req.method === 'POST') {
      const token = (req.headers.cookie || '').split('; ').find(x => x.startsWith('appreview='))?.slice(10);
      if (token) db.prepare('DELETE FROM sessions WHERE id=?').run(token);
      res.setHeader('Set-Cookie', 'appreview=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
      return send(res, 200, { ok: true });
    }
    if (!u) return send(res, 401, { error: 'Please sign in.' });
    if (path === '/api/action' && req.method === 'POST') {
      const b = await body(req), ids = new Set(visible(u).map(p => p.id));
      if (b.action === 'submit') {
        const hasWebsite = /^https?:\/\//i.test(b.url || '');
        const hasRepository = /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/.test(b.github || '');
        if (!b.name?.trim() || !b.authority || !b.description?.trim() || !b.scope?.trim() || (!hasWebsite && !hasRepository)) return send(res, 400, { error: 'Name, website or GitHub repository, description, scope and authorization are required.' });
        const pid = id(); project(pid, u.id, { ...b, id: pid, name: b.name.trim(), status: 'Submitted', date: now(), readiness: 'Insufficient evidence', demo: u.id === 'demo' });
        log(u.id, b.name + ' submitted', pid);
      } else if (b.action === 'profile') {
        if (!b.name?.trim()) return send(res, 400, { error: 'Name required.' });
        db.prepare('UPDATE users SET name=? WHERE id=?').run(b.name.trim(), u.id); u.name = b.name.trim();
      } else if (b.action === 'role' && u.role === 'Admin') {
        if (!['Client','Reviewer','Admin'].includes(b.role) || b.userId === u.id) return send(res, 400, { error: 'Choose another user and valid role.' });
        db.prepare('UPDATE users SET role=? WHERE id=?').run(b.role, b.userId);
      } else if (b.action === 'catalog' && u.role === 'Admin') {
        if (!b.title?.trim() || !b.category?.trim()) return send(res, 400, { error: 'Title and category required.' });
        db.prepare('INSERT OR REPLACE INTO catalog VALUES (?,?)').run(b.id || 'T-' + id(), JSON.stringify({ title: b.title, category: b.category, expected: b.expected || '', enabled: !!b.enabled }));
      } else if (b.action === 'read') {
        db.prepare('SELECT * FROM activity WHERE user_id=?').all(u.id).forEach(a => db.prepare('UPDATE activity SET body=? WHERE id=?').run(JSON.stringify({ ...JSON.parse(a.body), read: true }), a.id));
      } else {
        if (!ids.has(b.projectId)) return send(res, 403, { error: 'Project unavailable.' });
        const p = db.prepare('SELECT * FROM projects WHERE id=?').get(b.projectId), pb = JSON.parse(p.body);
        const staff = ['Admin','Reviewer'].includes(u.role);
        if (b.action === 'retest') {
          record(id(), p.id, 'retest', { title: b.note || 'Retest requested', status: 'Pending', date: now() }); log(u.id, 'Retest requested for ' + pb.name, p.id);
        } else if (staff && b.action === 'finding') {
          if (!b.title?.trim() || !['Critical','High','Medium','Low','Informational'].includes(b.severity)) return send(res, 400, { error: 'Title and severity required.' });
          const evidence = typeof b.evidence === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(b.evidence) && b.evidence.length < 750000 ? b.evidence : '';
          record(id(), p.id, 'finding', { title: b.title, severity: b.severity, category: b.category || 'Frontend', expected: b.expected, actual: b.actual, steps: b.steps, impact: b.impact, evidence, status: 'New', date: now(), reviewer: u.name });
          log(u.id, 'Finding added to ' + pb.name, p.id);
        } else if (staff && b.action === 'plan') {
          if (!Array.isArray(b.plan)) return send(res, 400, { error: 'Select a test plan.' });
          const catalog = db.prepare('SELECT * FROM catalog').all().map(unpack).filter(c => c.enabled);
          pb.plan = catalog.filter(c => b.plan.some(x => x.id === c.id)).map(c => ({ id: c.id, title: c.title, category: c.category, critical: !!b.plan.find(x => x.id === c.id)?.critical }));
          db.prepare('UPDATE projects SET body=? WHERE id=?').run(JSON.stringify(pb), p.id);
          log(u.id, 'Test plan updated for ' + pb.name, p.id);
        } else if (staff && b.action === 'review') {
          if (!['In review','Completed','Submitted'].includes(b.status)) return send(res, 400, { error: 'Invalid status.' });
          pb.status = b.status; if (b.rationale) pb.rationale = b.rationale;
          if (typeof b.reviewer === 'string' && u.role === 'Admin') {
            if (b.reviewer && !db.prepare('SELECT id FROM users WHERE id=? AND role=?').get(b.reviewer, 'Reviewer')) return send(res, 400, { error: 'Reviewer unavailable.' });
            pb.reviewer = b.reviewer;
          }
          db.prepare('UPDATE projects SET body=? WHERE id=?').run(JSON.stringify(pb), p.id);
          log(u.id, pb.name + ' marked ' + b.status, p.id);
        } else if (staff && b.action === 'finding-status') {
          const row = db.prepare('SELECT * FROM records WHERE id=? AND project_id=? AND type=?').get(b.recordId, p.id, 'finding');
          if (!row || !['New','Under review','Confirmed','Client acknowledged','Retest requested','Resolved on retest','Unable to verify'].includes(b.status)) return send(res, 400, { error: 'Invalid finding update.' });
          db.prepare('UPDATE records SET body=? WHERE id=?').run(JSON.stringify({ ...JSON.parse(row.body), status: b.status, statusNote: b.note || '' }), row.id);
          log(u.id, 'Finding status updated for ' + pb.name, p.id);
        } else if (staff && b.action === 'retest-result') {
          const row = db.prepare('SELECT * FROM records WHERE id=? AND project_id=? AND type=?').get(b.recordId, p.id, 'retest');
          if (!row || !['Resolved on retest','Still reproducible','Unable to verify'].includes(b.status)) return send(res, 400, { error: 'Invalid retest result.' });
          db.prepare('UPDATE records SET body=? WHERE id=?').run(JSON.stringify({ ...JSON.parse(row.body), status: b.status, result: b.note || '', completed: now() }), row.id);
          log(u.id, 'Retest completed for ' + pb.name, p.id);
        } else if (staff && b.action === 'snapshot') {
          if (!Array.isArray(b.results) || b.results.length > 20 || b.results.some(r => !r.title || !['Passed','Failed','Not assessed'].includes(r.status))) return send(res, 400, { error: 'Invalid snapshot results.' });
          for (const r of b.results) record(id(), p.id, 'result', { title: r.title, category: r.category, expected: r.expected, observed: r.observed, status: r.status, date: now(), method: 'Local static HTML snapshot', reviewer: u.name });
          log(u.id, 'Snapshot checks recorded for ' + pb.name, p.id);
        } else if (staff && b.action === 'compare') {
          if (!b.title?.trim() || typeof b.expected !== 'string' || typeof b.observed !== 'string' || !b.expected.trim() || !b.observed.trim()) return send(res, 400, { error: 'Title, expected and observed values required.' });
          const match = b.expected.trim() === b.observed.trim();
          record(id(), p.id, 'result', { title: b.title, category: b.category || 'Data accuracy', expected: b.expected, observed: b.observed, status: match ? 'Passed' : 'Failed', testId: (pb.plan || []).some(t => t.id === b.testId) ? b.testId : '', date: now(), method: 'Exact text comparison', reviewer: u.name });
          log(u.id, 'Recorded comparison for ' + pb.name, p.id);
        } else if (staff && b.action === 'result') {
          if (!['Passed','Failed','Skipped','Blocked','Not assessed','Pending','Running'].includes(b.status)) return send(res, 400, { error: 'Invalid result.' });
          if (!b.title?.trim() || (['Passed','Failed'].includes(b.status) && (!b.expected?.trim() || !b.observed?.trim()))) return send(res, 400, { error: 'Completed checks need expected and observed behavior.' });
          record(id(), p.id, 'result', { title: b.title, category: b.category, expected: b.expected, observed: b.observed, status: b.status, testId: (pb.plan || []).some(t => t.id === b.testId) ? b.testId : '', date: now(), reviewer: u.name });
        } else if (staff && b.action === 'report') {
          const snapshot = db.prepare('SELECT * FROM records WHERE project_id=? AND type IN (?,?)').all(p.id, 'finding', 'result').map(unpack);
          const assessment = assessmentFor({ ...pb, id: p.id });
          record(id(), p.id, 'report', { title: pb.name + ' assessment', date: now(), rationale: b.rationale || pb.rationale || 'Manual assessment', readiness: assessment.readiness, assessment, scope: pb.scope || pb.description, snapshot });
          log(u.id, 'Report published for ' + pb.name, p.id);
        } else return send(res, 403, { error: 'Action unavailable.' });
        if (p.owner !== u.id && ['review','report','finding','retest-result'].includes(b.action)) log(p.owner, pb.name + ' · ' + ({ review: 'review updated', report: 'report published', finding: 'finding added', 'retest-result': 'retest completed' })[b.action], p.id);
      }
      return send(res, 200, state(u));
    }
    return send(res, 404, { error: 'Not found.' });
  } catch (e) { return send(res, 400, { error: e.message || 'Request failed.' }); }
});
server.listen(Number(process.env.PORT || 3000), '127.0.0.1', () => console.log('AppReview at http://127.0.0.1:' + server.address().port));
