// A headless Chromium driven over a pipe, so it needs no packages. open(url) -> { send, ev, until, close }. window: a real one, for what headless does not do (run it under xvfb-run)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const nap = ms => new Promise(r => setTimeout(r, ms)), PAGE = 'file://' + new URL('../dist/index.html', import.meta.url).pathname;
export async function open(url = PAGE, { hear = () => {}, before = async () => {}, ready = 'typeof __gm === "object"', window = false } = {}) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'gm-page-')), c = spawn('chromium', [...(window ? ['--no-default-browser-check', '--password-store=basic'] : ['--headless=new']), '--remote-debugging-pipe', '--user-data-dir=' + prof, '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  let id = 0, sid, parts = []; const wait = new Map(); c.stdio[4].on('data', d => { let i; while ((i = d.indexOf(0)) >= 0) { parts.push(d.subarray(0, i)); const m = JSON.parse(Buffer.concat(parts)); parts = []; d = d.subarray(i + 1); hear(m); wait.get(m.id)?.(m); wait.delete(m.id); } if (d.length) parts.push(d); });
  const send = (method, params = {}) => new Promise(r => { const m = { id: ++id, method, params }; if (sid) m.sessionId = sid; wait.set(m.id, r); c.stdio[3].write(JSON.stringify(m) + '\0'); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw Error('page: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result?.result?.value; };
  const until = async (e, ms) => { const t = Date.now(); while (!(await ev(e))) { if (Date.now() - t > ms) return false; await nap(50); } return Date.now() - t; };
  const close = async () => { c.kill(); await nap(300); fs.rmSync(prof, { recursive: true, force: true }); };
  try { sid = (await send('Target.attachToTarget', { targetId: (await send('Target.createTarget', { url: 'about:blank' })).result.targetId, flatten: true })).result.sessionId; await send('Page.enable'); await send('Runtime.enable'); await before(send); await send('Page.navigate', { url }); if (!(await until(ready, 15000))) throw Error('the page did not start'); } catch (e) { await close(); throw e; }
  return { send, ev, until, close };
}
