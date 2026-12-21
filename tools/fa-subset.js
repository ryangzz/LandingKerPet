// Subconjunto de Font Awesome con solo los íconos que usa el sitio.
// Basado en landing-paymest/tools/fa-subset.js; aquí también genera el estilo regular
// (fa-regular) y lee varios archivos (páginas y main.js).
//
// Uso: node fa-subset.js <fontawesome.css> <dir-woff2> <dir-salida-fuentes> <css-salida> <versión> <archivo>...
// Ver tools/README.md.
const fs = require('fs');
const subsetFont = require('subset-font');

const [cssPath, woffDir, outDir, outCss, version, ...files] = process.argv.slice(2);
const css = fs.readFileSync(cssPath, 'utf8');
const text = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');

const brands = new Set(['fa-facebook-f', 'fa-instagram', 'fa-tiktok', 'fa-whatsapp']);
const modifiers = new Set(['fa-solid', 'fa-regular', 'fa-brands', 'fa-spin']);

// Código de cada ícono: ".fa-eye:before {content: "\f06e" }" (con o sin espacios)
const code = {};
for (const m of css.matchAll(/([^{}]+)\{\s*content:\s*"\\([0-9a-f]+)"\s*\}/g)) {
  for (const sel of m[1].split(',')) {
    const k = sel.trim().replace(/::?before$/, '').replace(/^\./, '');
    if (!(k in code)) code[k] = m[2];
  }
}

// Íconos regular: los que aparecen como "fa-regular fa-xxx". El resto (sin prefijo o
// con fa-solid, como los de main.js) van al conjunto solid, salvo las marcas.
const regular = new Set([...text.matchAll(/fa-regular (fa-[a-z0-9-]+)/g)].map(m => m[1]));
const solidUses = [...text.matchAll(/(?:fa-solid )?(fa-[a-z0-9-]+)/g)]
  .filter(m => !modifiers.has(m[1]) && !brands.has(m[1]))
  .filter(m => !(regular.has(m[1]) && !m[0].startsWith('fa-solid')));
const solid = new Set(solidUses.map(m => m[1]));
const usedBrands = new Set([...text.matchAll(/fa-[a-z0-9-]+/g)].map(m => m[0]).filter(n => brands.has(n)));

const all = [...new Set([...solid, ...regular, ...usedBrands])];
const missing = all.filter(n => !code[n]);
if (missing.length) console.log('SIN GLIFO (se ignoran):', missing.join(' '));

const sets = [
  ['fa-solid-900', [...solid].filter(n => code[n]), 'fa-solid-subset.woff2'],
  ['fa-regular-400', [...regular].filter(n => code[n]), 'fa-regular-subset.woff2'],
  ['fa-brands-400', [...usedBrands].filter(n => code[n]), 'fa-brands-subset.woff2'],
];

(async () => {
  for (const [file, names, out] of sets) {
    const chars = names.map(n => String.fromCodePoint(parseInt(code[n], 16))).join('');
    const buf = await subsetFont(fs.readFileSync(`${woffDir}/${file}.woff2`), chars, { targetFormat: 'woff2' });
    fs.writeFileSync(`${outDir}/${out}`, buf);
    console.log(out, names.length, 'íconos', buf.length, 'bytes:', names.join(' '));
  }
  const rules = all.filter(n => code[n]).sort().map(n => `.${n}:before{content:"\\${code[n]}"}`).join('\n');
  fs.writeFileSync(outCss, `/* Font Awesome Free 6.2.1 (subconjunto) - https://fontawesome.com - Íconos: CC BY 4.0, Fuentes: SIL OFL 1.1, Código: MIT.
   Solo incluye los íconos que usa el sitio. Para agregar uno: ver tools/README.md. */
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:900;font-display:block;src:url(../fonts/fa-solid-subset.woff2?v=${version}) format("woff2")}
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:400;font-display:block;src:url(../fonts/fa-regular-subset.woff2?v=${version}) format("woff2")}
@font-face{font-family:"Font Awesome 6 Brands";font-style:normal;font-weight:400;font-display:block;src:url(../fonts/fa-brands-subset.woff2?v=${version}) format("woff2")}
.fa-brands,.fa-regular,.fa-solid{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:var(--fa-display,inline-block);font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}
.fa-regular,.fa-solid{font-family:"Font Awesome 6 Free"}
.fa-solid{font-weight:900}
.fa-regular{font-weight:400}
.fa-brands{font-family:"Font Awesome 6 Brands";font-weight:400}
.fa-spin{animation:fa-spin 2s linear infinite}
@keyframes fa-spin{to{transform:rotate(360deg)}}
${rules}
`);
})();
