// Logs in as each demo role and opens every dashboard link (plus up to 25 detail pages),
// reporting crashes, console errors and horizontal scroll. Needs the dev server and demo data.
// Usage: BASE=http://localhost:3000 ROLES=customer,caterer W=390 node scripts/check-dashboards.mjs
const BASE = process.env.BASE ?? 'http://localhost:3000';
import { chromium } from '@playwright/test';
const roles = (process.env.ROLES ?? 'customer,company.admin,caterer,super').split(',').map(r => r + '@demo.eventlybd.test');
const width = Number(process.env.W ?? 1440);
const b = await chromium.launch();
for (const email of roles) {
  const ctx = await b.newContext({ viewport: { width, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type()==='error' && !/favicon|hydrat|Download the React/.test(m.text())) errs.push(m.text().slice(0,160)); });
  await p.goto(BASE + '/login');
  await p.fill('input[name=email]', email); await p.fill('input[name=password]', 'DemoPassword2026!');
  await Promise.all([p.waitForURL(u => !u.pathname.startsWith('/login'), { timeout: 30000 }), p.press('input[name=password]','Enter')]);
  await p.waitForLoadState('networkidle');
  const links = [...new Set(await p.$$eval('a[href^="/"]', as => as.map(a => a.getAttribute('href'))))].filter(h => /^\/(dashboard|partner|admin|account|invoices)/.test(h));
  const visited = new Set(); const queue = [...links]; let details = 0;
  console.log(`\n### ${email} @${width} (${links.length} links)`);
  while (queue.length) {
    const href = queue.shift(); if (visited.has(href)) continue; visited.add(href);
    errs.length = 0;
    const r = await p.goto(BASE+href, { waitUntil: 'networkidle' }).catch(() => null);
    const m = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent?.trim().slice(0,40), broken: /Something went wrong|could not find that page/.test(document.body.innerText), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, more: [...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')).filter(h => /^\/(dashboard|partner|admin|invoices)\/[a-z-]+\/[0-9a-f-]{8,}/.test(h) || /^\/invoices\//.test(h)) }));
    const bad = !r || r.status() >= 400 || m.broken || m.sw > m.cw || errs.length;
    if (bad || process.env.VERBOSE) console.log(`${bad?'PROBLEM':'ok     '} ${r?.status()} ${href.padEnd(40)} ${m.h1 ?? ''} ${m.sw>m.cw?'| scroll '+m.sw:''} ${errs.length? '| '+errs[0]:''}`);
    for (const d of m.more) if (!visited.has(d) && !queue.includes(d) && details < 25) { queue.push(d); details++; }
  }
  console.log(`visited ${visited.size}`);
  await ctx.close();
}
await b.close();
