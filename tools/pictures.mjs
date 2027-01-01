// node tools/pictures.mjs [code] [seconds]   the two pictures of the README, taken from the built radio while it plays: docs/player.png (wide, light) and docs/phone.png (dark)
import fs from 'node:fs'; import { open, nap } from './chrome.mjs'; const [code = 'fm-rainy-n1', secs = 24] = process.argv.slice(2), page = new URL('../radio/dist/radio.html', import.meta.url).href;
for (const [name, width, height, scale, dark] of [['player', 1280, 800, 1, false], ['phone', 390, 780, 2, true]]) {
  const c = await open(`${page}#${code}`, { ready: 'typeof __radio === "object"', before: async s => { await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: dark }); await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] }); } });
  await nap(1500); await c.ev(`document.getElementById('play').click()`); await nap(1000 * secs); const st = await c.ev('JSON.stringify([__radio.state().station, __radio.state().cur?.title, __radio.state().cur?.pos])');
  fs.writeFileSync(new URL(`../docs/${name}.png`, import.meta.url), Buffer.from((await c.send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')); console.log(name, st); c.close?.(); }
process.exit(0);
