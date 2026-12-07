'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const filename = path.join(root, 'public/index.html');
let html = read('public/index.html');
if ((html.match(/<style>/g) || []).length !== 1 || (html.match(/<script>/g) || []).length !== 1) {
  throw new Error('MIURA: a página deve conter um bloco de estilos e um de scripts.');
}
const start = '<!-- MIURA_CATALOG_2027:START -->';
const end = '<!-- MIURA_CATALOG_2027:END -->';
if (html.split(start).length !== 2 || html.split(end).length !== 2) {
  throw new Error('MIURA: os marcadores do catálogo 2027 devem ser únicos.');
}
const before = html.indexOf(start), after = html.indexOf(end) + end.length;
html = html.slice(0, before) + start + '\n' + read('public/catalog-2027.html').trim() + '\n' + end + html.slice(after);
const css = [read('public/styles.css').trim(), read('public/catalog-2027.css').trim()].join('\n');
const js = [read('public/config.js').trim(), read('public/app.js').trim(), read('public/catalog-2027.js').trim()].join('\n');
html = html.replace(/<style>[\s\S]*?<\/style>/, () => '<style>\n' + css + '\n</style>');
html = html.replace(/<script>[\s\S]*?<\/script>/, () => '<script>\n' + js + '\n</script>');
const version = JSON.parse(read('package.json')).version;
html = html.replace(/(<meta name="miura-version" content=")[^"]+("\s*\/?>)/, (_, before, after) => before + version + after);
fs.writeFileSync(filename, html);
console.log('MIURA: estilos e scripts incorporados ao HTML, versão ' + version + '.');
