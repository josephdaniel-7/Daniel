import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('local submission, review, report and retest workflow', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'appreview-test-'));
  const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: '0', APPREVIEW_DATA_DIR: dir },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    const url = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Server startup timed out')), 10000);
      server.stdout.on('data', chunk => {
        const match = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/);
        if (match) { clearTimeout(timer); resolve(match[0]); }
      });
      server.on('error', reject);
      server.on('exit', code => { if (code) reject(Error('Server exited: ' + code)); });
    });
    let cookie = '';
    async function request(path, data) {
      const response = await fetch(url + '/api/' + path, {
        method: data ? 'POST' : 'GET',
        headers: { ...(cookie ? { Cookie: cookie } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}) },
        ...(data ? { body: JSON.stringify(data) } : {})
      });
      if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
      const json = await response.json();
      assert.equal(response.status, 200, JSON.stringify(json));
      return json;
    }
    let state = await request('bootstrap');
    assert.equal(state.user.role, 'Admin');
    assert.equal(state.user.id, 'workspace');
    assert.equal(state.projects.length, 0);
    state = await request('auth', { mode: 'demo' });
    assert.equal(state.projects.length, 4);
    assert.ok(state.projects.every(p => p.demo));
    state = await request('auth', { mode: 'workspace' });
    assert.equal(state.projects.length, 0);
    state = await request('action', { action: 'submit', name: 'Test project', url: 'https://example.com', description: 'Example workflow', scope: 'Navigation in staging', authority: true });
    const pid = state.projects.find(p => p.name === 'Test project').id;
    state = await request('action', { action: 'plan', projectId: pid, plan: [{ id: 'T-1', critical: true }] });
    assert.equal(state.projects[0].readiness, 'Insufficient evidence');
    state = await request('action', { action: 'compare', projectId: pid, title: 'Total', expected: '12', observed: '10' });
    assert.equal(state.records.find(r => r.projectId === pid && r.type === 'result').status, 'Failed');
    state = await request('action', { action: 'result', projectId: pid, testId: 'T-1', title: 'Navigation', status: 'Passed', expected: 'Page opens', observed: 'Page opens' });
    assert.equal(state.projects[0].readiness, 'User-ready within assessed scope');
    state = await request('action', { action: 'finding', projectId: pid, title: 'Incorrect total', severity: 'High' });
    state = await request('action', { action: 'report', projectId: pid, rationale: 'Total mismatch observed.' });
    const report = state.records.find(r => r.projectId === pid && r.type === 'report');
    assert.equal(report.snapshot.length, 3);
    assert.equal(report.readiness, 'Needs improvement');
    state = await request('action', { action: 'retest', projectId: pid, note: 'Updated calculation' });
    assert.ok(state.records.some(r => r.projectId === pid && r.type === 'retest'));
    state = await request('action', { action: 'submit', name: 'Repository only', github: 'https://github.com/example/project', description: 'Source project', scope: 'Documented workflows', authority: true });
    assert.ok(state.projects.some(p => p.name === 'Repository only' && !p.url));
    state = await request('auth', { mode: 'register', name: 'Student', email: 'student@example.com', password: 'example-password' });
    assert.equal(state.user.role, 'Client');
    assert.equal(state.projects.length, 0);
  } finally { server.kill(); }
});
