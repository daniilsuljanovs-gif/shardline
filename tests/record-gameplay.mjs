// Records ~35 s of a real run on the local site for the "30 seconds of play" block (task 11).
// Signs in with the reviewer account from .env (the password is read here and never printed).
// Usage: node tests/record-gameplay.mjs <base-url> <out-dir>
import fs from 'node:fs';
import { chromium } from 'playwright';

const [base, outDir] = process.argv.slice(2);
const env = Object.fromEntries(
    fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l))
        .map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }),
);
const email = 'reviewer@shardline-arena.com';
const browser = await chromium.launch();
const size = { width: 1600, height: 1200 };
const login = await browser.newContext({ viewport: size });
const lp = await login.newPage();
await lp.goto(`${base}/login`);
await lp.getByLabel('Email').fill(email);
await lp.getByLabel('Password', { exact: true }).fill(env.REVIEWER_PASSWORD ?? '');
await lp.getByRole('button', { name: /log in|sign in/i }).click();
await lp.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 15000 });
const state = await login.storageState();
await login.close();

const ctx = await browser.newContext({ viewport: size, storageState: state, recordVideo: { dir: outDir, size } });
// Recording only: hide the cookie banner.
await ctx.addInitScript(() => {
    const style = () => {
        const el = document.createElement('style');
        el.textContent = '[aria-labelledby="cookie-title"],#cookie-title{display:none!important}';
        document.head.append(el);
    };
    document.addEventListener('DOMContentLoaded', style);
});
const page = await ctx.newPage();
await page.goto(`${base}/play`);
await page.locator('[data-test="start-run"]').click();
const canvas = page.locator('[data-test="game-canvas"] canvas');
await canvas.waitFor();
const box = await canvas.boundingBox();
console.log('canvas', JSON.stringify(box));
const t0 = Date.now();
await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.3);
await page.keyboard.press('f');
const keys = ['w', 'a', 's', 'd'];
let i = 0;
while (Date.now() - t0 < 38000) {
    const k = keys[i++ % 4];
    const k2 = keys[(i + 1) % 4];
    await page.keyboard.down(k);
    if (i % 3 === 0) await page.keyboard.down(k2);
    await page.mouse.move(box.x + box.width * (0.2 + Math.random() * 0.6), box.y + box.height * (0.15 + Math.random() * 0.5));
    await page.waitForTimeout(500 + Math.random() * 500);
    await page.keyboard.up(k);
    await page.keyboard.up(k2);
}
console.log('started-at-ms', 0);
const video = page.video();
await ctx.close();
console.log('video', await video.path());
await browser.close();
