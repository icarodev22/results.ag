/* Results.AG — captura real e atualizada dos sites do portfólio (fallback dos previews).
   Uso: node tools/capturar-previews.cjs [slug ...]
   Requer: npm i (playwright-core + sharp) e um Chrome instalado (CHROME_PATH). */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const PROJECTS = require('../assets/js/projects.js');

const OUT = path.join(__dirname, '..', 'assets', 'projetos');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const WAIT = +process.env.WAIT_MS || 6000;

const SHOTS = [
  { tag: 'desk', viewport: { width: 1280, height: 800 }, dpr: 1.5, mobile: false, widths: [1280, 1920] },
  { tag: 'mob', viewport: { width: 390, height: 844 }, dpr: 2, mobile: true, widths: [390, 780] }
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--hide-scrollbars'] });
  const report = [];
  for (const p of PROJECTS) {
    if (only.length && !only.includes(p.slug)) continue;
    for (const s of SHOTS) {
      const ctx = await browser.newContext({
        viewport: s.viewport, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile,
        reducedMotion: 'no-preference', locale: 'pt-BR',
        userAgent: s.mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined
      });
      const page = await ctx.newPage();
      try {
        const res = await page.goto(p.url, { waitUntil: 'load', timeout: 45000 });
        await page.waitForTimeout(WAIT);
        const buf = await page.screenshot({ type: 'png' });
        for (const w of s.widths) {
          const file = path.join(OUT, `${p.slug}-${s.tag}-${w}.webp`);
          await sharp(buf).resize({ width: w }).webp({ quality: w >= 780 ? 70 : 80, effort: 5, smartSubsample: true }).toFile(file);
        }
        report.push(`${p.slug} ${s.tag}: HTTP ${res && res.status()} -> ${page.url()}`);
      } catch (e) {
        report.push(`${p.slug} ${s.tag}: ERRO ${e.message.split('\n')[0]}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(report.join('\n'));
})();
