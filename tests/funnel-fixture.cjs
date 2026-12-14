'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');

const dist = path.resolve(__dirname, '../dist');
const origin = 'https://miura.example';
const routes = ['/', '/quem-somos', '/diagnostico', '/servicos', '/resultados', '/metodo', '/avaliacoes', '/miura-minis', '/contato', '/miura-minis/shopee', '/miura-minis/tiktok-shop', '/miura-minis/mercado-livre'];
function routeFile(route) {
  const name = new URL(route, origin).pathname.replace(/^\/|\/$/g, '');
  return [path.join(dist, name, 'index.html'), path.join(dist, name + '.html')].find(p=>fs.existsSync(p));
}
function load(route, {fetch = ()=>assert.fail('Unexpected API request'), scripts = true} = {}) {
  const file = routeFile(route);
  assert.ok(file, 'Missing built page '+route+'; run npm run build first');
  const dom = new JSDOM(fs.readFileSync(file,'utf8'), {
    url:new URL(route, origin).href, runScripts:'outside-only', pretendToBeVisual:true
  });
  const w = dom.window;
  w.matchMedia = query => ({matches:query.includes('prefers-reduced-motion'),media:query,addEventListener(){},removeEventListener(){}});
  w.HTMLCanvasElement.prototype.getContext = () => null; // JS-only checks; real layout/canvas is checked in Chromium.
  w.HTMLElement.prototype.scrollIntoView = function(){};
  w.HTMLDialogElement.prototype.showModal = function(){this.open=true;};
  w.HTMLDialogElement.prototype.close = function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  w.AbortSignal = AbortSignal;
  w.fetch = fetch;
  if (scripts) for (const script of w.document.scripts) {
    if (script.type && !['text/javascript','application/javascript'].includes(script.type)) continue;
    if (script.src && new URL(script.src).origin !== origin) continue;
    const js = script.src ? fs.readFileSync(path.join(dist,new URL(script.src).pathname),'utf8') : script.textContent;
    w.eval(js);
  }
  return dom;
}
module.exports = {load, origin, dist, routes, routeFile};
