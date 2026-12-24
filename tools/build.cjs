/* Results.AG — build
   1) Pré-renderiza o portfólio (assets/js/projects.js) dentro de index.html e projetos.html,
      entre os marcadores <!--projects:...-->. O site continua funcionando direto da raiz.
   2) Gera dist/ com CSS e JS minificados, pronto para publicar.
   Uso: npm run build        (render + dist)
        npm run render       (só atualiza os HTML da raiz) */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PROJECTS = require('../assets/js/projects.js');
const UI = require('../assets/js/portfolio.js');

function fill(html, name, markup) {
  const re = new RegExp('(<!--projects:' + name + '-->)[\\s\\S]*?(<!--/projects:' + name + '-->)');
  if (!re.test(html)) return html;
  return html.replace(re, (_, a, b) => a + '\n' + markup + '\n' + b);
}
function render() {
  const pages = {
    'index.html': { carousel: UI.renderCarousel(PROJECTS), dots: UI.renderDots(PROJECTS), info: UI.renderInfo(PROJECTS) },
    'projetos.html': { rows: UI.renderRows(PROJECTS) }
  };
  for (const [file, parts] of Object.entries(pages)) {
    const p = path.join(ROOT, file);
    let html = fs.readFileSync(p, 'utf8');
    for (const [k, v] of Object.entries(parts)) html = fill(html, k, v);
    fs.writeFileSync(p, html);
  }
  /* confere se cada projeto tem as capturas */
  const missing = [];
  for (const pr of UI.list(PROJECTS)) {
    for (const f of [].concat(pr.fallback.desk, pr.fallback.mob)) if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
  }
  if (missing.length) console.warn('Capturas ausentes (rode npm run capturar):\n  ' + missing.join('\n  '));
  console.log('Portfólio renderizado: ' + UI.list(PROJECTS).length + ' projetos.');
}

async function dist() {
  const esbuild = require('esbuild');
  fs.rmSync(DIST, { recursive: true, force: true });
  const SKIP = new Set(['node_modules', 'dist', 'tools', 'LEIA-ME.txt', '.git', 'package.json', 'package-lock.json', '.gitignore', 'test-results']);
  (function copy(src, dst) {
    fs.mkdirSync(dst, { recursive: true });
    for (const e of fs.readdirSync(src, { withFileTypes: true })) {
      if (src === ROOT && SKIP.has(e.name)) continue;
      const s = path.join(src, e.name), d = path.join(dst, e.name);
      if (e.isDirectory()) copy(s, d); else fs.copyFileSync(s, d);
    }
  })(ROOT, DIST);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  let before = 0, after = 0;
  for (const f of walk(path.join(DIST, 'assets'))) {
    const ext = path.extname(f);
    if (ext !== '.js' && ext !== '.css') continue;
    const code = fs.readFileSync(f, 'utf8');
    const out = await esbuild.transform(code, { loader: ext.slice(1), minify: true, target: ext === '.js' ? ['es2017', 'safari13'] : ['chrome90', 'safari14', 'firefox90', 'edge90'], legalComments: 'none' });
    fs.writeFileSync(f, out.code);
    before += code.length; after += out.code.length;
  }
  for (const f of walk(DIST).filter((f) => f.endsWith('.html'))) {
    const h = fs.readFileSync(f, 'utf8').replace(/<!--(?!\[if)(?!projects:)(?!\/projects:)[\s\S]*?-->/g, '').replace(/\n{2,}/g, '\n');
    fs.writeFileSync(f, h);
  }
  console.log(`dist/ gerado. CSS+JS: ${(before / 1024).toFixed(1)} KB -> ${(after / 1024).toFixed(1)} KB`);
}

render();
if (!process.argv.includes('--render-only')) dist().catch((e) => { console.error(e); process.exit(1); });
