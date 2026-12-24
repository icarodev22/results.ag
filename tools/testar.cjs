/* Results.AG — testes visuais e funcionais com Playwright.
   Uso: npx http-server -p 8080 . & ; BASE=http://localhost:8080 node tools/testar.cjs [--shots]
   Saída: test-results/ (capturas por resolução) e relatório no terminal. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const BASE = process.env.BASE || 'http://localhost:8080';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const OUT = path.join(__dirname, '..', 'test-results');
const SHOTS = process.argv.includes('--shots');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const VIEWPORTS = [
  [3840, 2160], [2560, 1440], [1920, 1080], [1440, 900], [1366, 768], [1024, 768],
  [768, 1024], [430, 932], [390, 844], [375, 812], [320, 568]
].filter(([w, h]) => !ONLY.length || ONLY.includes(w + 'x' + h));
const PAGES = ['index.html', 'projetos.html', 'contato.html'];

async function audit(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const issues = [];
    const sw = document.documentElement.scrollWidth;
    if (sw > vw + 1) issues.push(`overflow horizontal: scrollWidth ${sw} > ${vw}`);
    const sel = 'main *, header *, footer *';
    for (const el of document.querySelectorAll(sel)) {
      if (el.closest('.cc-ring, .rg-globe, .sr, .menu, .pv, [hidden]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.right > vw + 1.5 || r.left < -1.5) {
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'clip' || o === 'auto' || o === 'scroll') { clipped = true; break; } p = p.parentElement; }
        if (!clipped) issues.push(`fora da tela: <${el.tagName.toLowerCase()} class="${el.className}"> ${Math.round(r.left)}..${Math.round(r.right)} (vw ${vw})`);
      }
      /* texto cortado em botões */
      if ((el.matches('.btn, .car-btn, .chip-face')) && el.scrollWidth > el.clientWidth + 1) issues.push(`texto cortado em botão: "${el.textContent.trim().slice(0, 40)}"`);
    }
    return issues.slice(0, 12);
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  const report = [];
  for (const [w, h] of VIEWPORTS) {
    const mobile = w < 1024;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile && w < 800, hasTouch: mobile });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('rsIntro', '1'); } catch (e) {} });
    for (const pg of PAGES) {
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error' && !/vercel|ticketx|xandbap|veluna|venoblo|lukka|teloes|vmais/i.test(m.location().url || '')) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      await page.goto(BASE + '/' + pg, { waitUntil: 'load' });
      await page.waitForTimeout(900);
      const issues = await audit(page);
      if (SHOTS) {
        await page.screenshot({ path: path.join(OUT, `${w}x${h}-${pg.replace('.html', '')}-topo.jpg`), type: 'jpeg', quality: 70 });
        if (pg === 'index.html') {
          await page.evaluate(() => document.getElementById('projetos').scrollIntoView());
          await page.waitForTimeout(1800);
          await page.screenshot({ path: path.join(OUT, `${w}x${h}-index-projetos.jpg`), type: 'jpeg', quality: 70 });
        }
        if (pg !== 'index.html' || true) {
          await page.screenshot({ path: path.join(OUT, `${w}x${h}-${pg.replace('.html', '')}-full.jpg`), type: 'jpeg', quality: 55, fullPage: true });
        }
      }
      const frames = await page.evaluate(() => document.querySelectorAll('iframe').length);
      report.push(`${w}x${h} ${pg}: ${issues.length ? 'PROBLEMAS\n   - ' + issues.join('\n   - ') : 'ok'}${errors.length ? '\n   console: ' + errors.join(' | ') : ''} (iframes ao abrir: ${frames})`);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(report.join('\n'));
})();
