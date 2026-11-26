// One Run (Arbitrum) — demo video recorder.
// Serves the production build from http://localhost:4173 (vite preview)
// and records a genuine bot playthrough of today's dungeon with headless
// Chromium. No wallet, no transactions — gameplay only.
// Run: node record-demo.mjs   (from ~/workspace/arbitrum-dubai)
// Requires: vite preview running on :4173.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/home/hatch/workspace/makefun/scratch-playwright/package.json');
const { chromium } = require('playwright');

const BASE = 'http://localhost:4173';
const HERE = dirname(fileURLToPath(import.meta.url));
const BOT = JSON.parse(readFileSync(join(HERE, 'bot-moves.json'), 'utf8'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const keyFor = (a) => {
  if (a.type === 'wait') return 'Space';
  if (a.type === 'blast') return 'f';
  if (a.dx === 1) return 'ArrowRight';
  if (a.dx === -1) return 'ArrowLeft';
  if (a.dy === 1) return 'ArrowDown';
  return 'ArrowUp';
};

async function main() {
  // Headless Chromium cannot use the sandbox egress proxy from env vars
  // (CONNECT fails without auth), so pass the proxy + credentials from
  // the environment explicitly. The egress proxy MITMs TLS, so ignore
  // HTTPS errors in this recording context only.
  const proxyUrl = new URL(
    process.env.https_proxy || process.env.HTTPS_PROXY || ''
  );
  const browser = await chromium.launch({
    proxy: {
      server: `${proxyUrl.protocol}//${proxyUrl.host}`,
      username: decodeURIComponent(proxyUrl.username),
      password: decodeURIComponent(proxyUrl.password),
      // The app itself is served locally — never send it via the egress proxy.
      bypass: 'localhost,127.0.0.1',
    },
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: HERE, size: { width: 1920, height: 1080 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror:', String(e).slice(0, 200)));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('console error:', m.text().slice(0, 200));
  });

  // The sandbox egress proxy refuses CONNECT tunnels from Chromium, so
  // the browser cannot reach the Sepolia RPC directly (curl/Node can).
  // Fulfill the app's RPC calls from Node instead: the data returned is
  // genuinely live on-chain data, the harness only transports it — the
  // app code is untouched.
  await page.route('**/sepolia-rollup.arbitrum.io/rpc', async (route) => {
    const req = route.request();
    try {
      const res = await fetch('https://sepolia-rollup.arbitrum.io/rpc', {
        method: req.method(),
        headers: { 'Content-Type': 'application/json' },
        body: req.postData() || undefined,
      });
      const body = await res.text();
      await route.fulfill({
        status: res.status,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body,
      });
    } catch (e) {
      await route.abort('failed');
    }
  });

  // 1. Start screen — show the seed-verified badge, twist, board.
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Enter the dungeon' }).waitFor({ timeout: 30000 });
  await sleep(5000);

  // 2. Gameplay — replay the bot's winning run of today's dungeon.
  // (Wait a beat after entering so the canvas input handler is live;
  // the first keypresses were swallowed in the first take.)
  await page.getByRole('button', { name: 'Enter the dungeon' }).click();
  await page.locator('canvas').waitFor({ timeout: 10000 });
  await sleep(2500);
  for (const a of BOT.actions) {
    await page.keyboard.press(keyFor(a));
    await sleep(650);
  }

  // 3. Result screen — FINAL SCORE + breakdown + submit button (not clicked).
  await page.getByText('FINAL SCORE').waitFor({ timeout: 10000 });
  await sleep(6000);
  await page.screenshot({ path: join(HERE, 'demo-final-frame.png') });

  const videoPath = await page.video().path();
  await context.close();
  await browser.close();
  console.log('VIDEO:', videoPath);
  console.log('BOT:', BOT.date, BOT.phase, 'score', BOT.score, 'kills', BOT.kills, 'coins', BOT.coins, 'turns', BOT.turns);
  console.log('WEBM FILES:', readdirSync(HERE).filter((f) => f.endsWith('.webm')));
}

await main();
