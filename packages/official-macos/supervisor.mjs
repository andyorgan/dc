import { spawn, execFile } from 'node:child_process';
import { openSync, closeSync, readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const HOME = homedir();
const APP = join(HOME, 'Library/Application Support/AICC');
const BIN = join(APP, 'desktop-commander-runtime/node_modules/.bin/desktop-commander');
const LOCAL_MCP_MARKER = '/@wonderwhy-er/desktop-commander/dist/index.js';
const STATE = join(APP, 'desktop-commander-state.json');
const LOCK = join(APP, 'desktop-commander-supervisor.lock');
const AUTH_HOLD = join(APP, 'desktop-commander-auth-required');
let holdTimer = null;
const HEALTH_MS = 5000;
const START_GRACE_MS = 30000;
const REMOTE_GRACE_MS = 90000;
const RECYCLE_COOLDOWN_MS = 300000;
const CHILD_RESTART_MS = 30000;

let lockFd = null;
let child = null;
let healthTimer = null;
let restartTimer = null;
let startedAt = 0;
let localMisses = 0;
let remoteState = 'STARTING';
let remoteIssueAt = 0;
let lastRemoteReadyAt = 0;
let lastToolCallAt = 0;
let lastRecycleAt = 0;
let lastRecycleReason = null;
let authRequired = false;
let stopping = false;
function iso(ms = Date.now()) { return ms ? new Date(ms).toISOString() : null; }
function writeState(extra = {}) {
  const payload = {
    version: 2, supervisorPid: process.pid, childPid: child?.pid ?? null,
    remoteState, authRequired, localMisses,
    startedAt: iso(startedAt), lastHealthAt: iso(),
    lastRemoteReadyAt: iso(lastRemoteReadyAt), remoteIssueAt: iso(remoteIssueAt),
    lastToolCallAt: iso(lastToolCallAt), lastRecycleAt: iso(lastRecycleAt),
    lastRecycleReason, ...extra,
  };
  const tmp = `${STATE}.tmp.${process.pid}`;
  try { writeFileSync(tmp, JSON.stringify(payload, null, 2) + '\n', { mode: 0o600 }); renameSync(tmp, STATE); } catch (e) { console.error('[SUPERVISOR] state write failed:', e.message); }
}
function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 1) return false;
  try { process.kill(pid, 0); return true; } catch { return false; }
}
function acquireLock() {
  for (let i = 0; i < 2; i++) {
    try { lockFd = openSync(LOCK, 'wx', 0o600); writeFileSync(lockFd, `${process.pid}\n`); return; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let oldPid = 0;
      try { oldPid = Number(readFileSync(LOCK, 'utf8').trim()); } catch {}
      if (pidAlive(oldPid)) { console.error(`[SUPERVISOR] singleton already active pid=${oldPid}`); process.exit(0); }
      try { unlinkSync(LOCK); } catch {}
    }
  }
  throw new Error('unable to acquire supervisor lock');
}
function markReady(reason) {
  if (authRequired) return;
  remoteState = 'READY'; authRequired = false; remoteIssueAt = 0;
  lastRemoteReadyAt = Date.now();
  console.error(`[SUPERVISOR] remote ready: ${reason}`);
  writeState({ lastSignal: reason });
}
function markDegraded(reason) {
  if (authRequired) return;
  if (!remoteIssueAt) remoteIssueAt = Date.now();
  remoteState = 'DEGRADED';
  console.error(`[SUPERVISOR] remote degraded: ${reason}`);
  writeState({ lastSignal: reason });
}
function markAuthRequired(reason) {
  if (authRequired) return;
  authRequired = true; remoteState = 'AUTH_REQUIRED'; remoteIssueAt = 0;
  try { writeFileSync(AUTH_HOLD, 'AUTH_REQUIRED\n', {mode:0o600, flag:'wx'}); } catch (e) { if(e.code !== 'EEXIST') console.error('[SUPERVISOR] auth hold marker unavailable; local recovery required'); }
  if (!holdTimer) holdTimer = setInterval(() => writeState(), HEALTH_MS);
  console.error(`[SUPERVISOR] AUTH_REQUIRED circuit breaker: ${reason}`);
  writeState({ lastSignal: reason });
  if (child) { try { child.kill('SIGTERM'); } catch {} }
}
function observe(text) {
  if (!text) return;
  if (text.includes('Received tool call')) lastToolCallAt = Date.now();
  if (/Device ready:|Device marked as online|Channel subscribed|Session restored/.test(text)) markReady('remote-handshake');
  if (/Invalid Refresh Token|Starting device authorization flow|Persisted session invalid/.test(text)) markAuthRequired('session-token-invalid');
  if (/Channel closed|Not connected|Connection closed|Disconnected from Remote MCP/.test(text)) markDegraded('remote-channel-closed');
}
function descendants(pid, callback) {
  execFile('/bin/ps', ['-axo', 'pid=,ppid=,command='], { timeout: 2500 }, (error, stdout) => {
    if (error) return callback(false);
    const rows = String(stdout).split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const m = line.match(/^(\d+)\s+(\d+)\s+(.*)$/); return m ? { pid:+m[1], ppid:+m[2], cmd:m[3] } : null;
    }).filter(Boolean);
    const family = new Set([pid]); let changed = true;
    while (changed) { changed = false; for (const r of rows) if (family.has(r.ppid) && !family.has(r.pid)) { family.add(r.pid); changed = true; } }
    callback(rows.some(r => family.has(r.pid) && r.cmd.includes(LOCAL_MCP_MARKER)));
  });
}
function requestRecycle(reason) {
  if (stopping || !child || authRequired) return;
  const now = Date.now();
  if (lastRecycleAt && now - lastRecycleAt < RECYCLE_COOLDOWN_MS) {
    writeState({ pendingRecycleReason: reason, recycleCooldownUntil: iso(lastRecycleAt + RECYCLE_COOLDOWN_MS) });
    return;
  }
  lastRecycleAt = now; lastRecycleReason = reason; remoteState = 'RECYCLING';
  console.error(`[SUPERVISOR] graceful recycle requested: ${reason}`);
  writeState();
  try { child.kill('SIGTERM'); } catch {}
}
function healthTick() {
  writeState();
  if (!child || !pidAlive(child.pid)) return;
  descendants(child.pid, ok => {
    if (ok) localMisses = 0; else localMisses += 1;
    writeState();
    if (!ok && Date.now() - startedAt > START_GRACE_MS && localMisses >= 3) requestRecycle('local-mcp-descendant-missing');
  });
  if (remoteState === 'DEGRADED' && remoteIssueAt && Date.now() - remoteIssueAt > REMOTE_GRACE_MS) requestRecycle('remote-channel-degraded');
}
function startHealth() {
  clearInterval(healthTimer); healthTimer = setInterval(healthTick, HEALTH_MS); healthTimer.unref();
}
function scheduleRestart(reason) {
  if (stopping || restartTimer || authRequired) return;
  remoteState = 'WAITING_RESTART';
  writeState({ restartReason: reason, restartAfterMs: CHILD_RESTART_MS });
  restartTimer = setTimeout(() => { restartTimer = null; startChild(); }, CHILD_RESTART_MS);
  // Keep the intended bounded child restart delay alive.
}
function startChild() {
  if (stopping || child || authRequired) return;
  startedAt = Date.now(); localMisses = 0; remoteIssueAt = 0; remoteState = 'STARTING';
  const env = { ...process.env, HOME, PATH: `/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:${process.env.PATH ?? ''}` };
  child = spawn(BIN, ['remote', '--persist-session'], { env, stdio: ['ignore','pipe','pipe'] });
  console.error(`[SUPERVISOR] child started pid=${child.pid}`); writeState();
  child.stdout.on('data', d => { const s = d.toString(); process.stdout.write(s); observe(s); });
  child.stderr.on('data', d => { const s = d.toString(); process.stderr.write(s); observe(s); });
  child.on('error', e => { console.error('[SUPERVISOR] child error:', e.message); markDegraded('child-error'); });
  child.on('exit', (code, signal) => {
    console.error(`[SUPERVISOR] child exited code=${code} signal=${signal}`);
    child = null; clearInterval(healthTimer); healthTimer = null;
    if (stopping) return;
    if (authRequired) { writeState({ childExitCode: code, childExitSignal: signal }); return; }
    scheduleRestart(`child-exit:${code ?? signal ?? 'unknown'}`);
  });
  startHealth();
}
function shutdown(signal) {
  if (stopping) return;
  stopping = true; remoteState = 'STOPPING'; writeState({ stopSignal: signal });
  clearInterval(healthTimer); clearTimeout(restartTimer); clearInterval(holdTimer);
  if (child) { try { child.kill('SIGTERM'); } catch {} }
  setTimeout(() => process.exit(0), 1500).unref();
}
function cleanup() {
  try { if (lockFd !== null) closeSync(lockFd); } catch {}
  try {
    const owner = Number(readFileSync(LOCK, 'utf8').trim());
    if (owner === process.pid) unlinkSync(LOCK);
  } catch {}
}

acquireLock();
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('exit', cleanup);
process.on('uncaughtException', e => { console.error('[SUPERVISOR] uncaught:', e); writeState({ fatal: String(e) }); process.exit(75); });
process.on('unhandledRejection', e => { console.error('[SUPERVISOR] rejection:', e); writeState({ fatal: String(e) }); });
console.error('[SUPERVISOR] Desktop Commander Always-On V2 starting');
let priorHold = false;
try { readFileSync(AUTH_HOLD); priorHold = true; }
catch (e) { if (e.code !== 'ENOENT') priorHold = true; }
try { const prior = JSON.parse(readFileSync(STATE,'utf8')); if(prior.authRequired || prior.remoteState === 'AUTH_REQUIRED') priorHold = true; }
catch (e) { if(e.code !== 'ENOENT') priorHold = true; }
if (priorHold) markAuthRequired('persistent-local-hold'); else { writeState(); startChild(); }
