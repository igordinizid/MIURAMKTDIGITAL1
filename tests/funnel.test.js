'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {load, origin, routes} = require('./funnel-fixture.cjs');

test('all entry URLs render distinct accessible pages; all are reachable through local links', () => {
  const visited = new Set(), titles = new Set(), inspect = ['/'];
  while (inspect.length) {
    const route = inspect.pop();
    if (visited.has(route)) continue;
    visited.add(route);
    const {window} = load(route,{scripts:false});
    try {
      const d = window.document;
      assert.match(d.documentElement.lang,/^pt(-BR)?$/i,route);
      assert.ok(d.querySelector('meta[name=viewport]'),route);
      assert.ok(d.querySelector('main h1')?.textContent.trim(),'Heading on '+route);
      assert.equal(d.querySelectorAll('h1').length,1,'Single h1 on '+route);
      assert.ok(d.title.trim() && !titles.has(d.title), 'Distinct page title on '+route);
      titles.add(d.title);
      const ids = Array.from(d.querySelectorAll('[id]'),el=>el.id);
      assert.equal(new Set(ids).size,ids.length,'Duplicate ID in '+route);
      for (const anchor of d.querySelectorAll('a[href]')) {
        const href = anchor.getAttribute('href');
        assert.ok(href?.trim() && href !== '#', 'Empty destination on '+route+': '+anchor.textContent);
        const u = new URL(anchor.href);
        if (u.origin !== origin || /\.[a-z]{2,5}$/i.test(u.pathname)) continue;
        const next = u.pathname.replace(/\/$/,'') || '/';
        assert.ok(routes.includes(next),'Broken destination '+anchor.href+' on '+route);
        if (!visited.has(next)) inspect.push(next);
      }
    } finally {window.close();}
  }
  assert.deepEqual([...visited].sort(),[...routes].sort());
});

test('Miura Minis links use three distinct official destinations and the updated Shopee link', () => {
  const {window}=load('/miura-minis',{scripts:false});
  try {
    const links = Array.from(window.document.querySelectorAll('main a[href]'));
    for (const [route,expected] of [
      ['/miura-minis/shopee','https://br.shp.ee/nWseCnv7'],
      ['/miura-minis/tiktok-shop','https://vt.tiktok.com/ZSgKhQ4Fe/?page=TikTokShop'],
      ['/miura-minis/mercado-livre','https://www.mercadolivre.com.br/pagina/ceq5w4gg#from=share_eshop']
    ]) {
      const button = links.find(a=>new URL(a.href).pathname===route);
      assert.ok(button,route);assert.equal(button.target,'_blank');
      assert.ok(button.relList.contains('noopener') || button.relList.contains('noreferrer'));
      const destination = load(route,{scripts:false});
      try {
        assert.ok([...destination.window.document.querySelectorAll('main a[href]')].some(a=>a.href===expected),expected);
      } finally {destination.window.close();}
    }
    assert.ok(!links.some(a=>a.href.includes('Ht9xAsvM')));
  } finally {window.close();}
});

test('reviews let customers review on the correct Google property',() => {
  const {window}=load('/avaliacoes',{scripts:false});
  try {
    assert.ok(Array.from(window.document.querySelectorAll('main a[href]')).some(
      a=>a.href==='https://g.page/r/CWR7bTZoPcY_ECE/review'
    ));
  } finally {window.close();}
});

test('ROI responds to the advertising slider without suggesting guaranteed revenue',() => {
  const {window}=load('/resultados');
  try {
    const d=window.document, input=d.querySelector('#investment');
    input.value='12000';input.dispatchEvent(new window.Event('input',{bubbles:true}));
    assert.match(d.querySelector('#potential-value').textContent,/48[.\s]000/);
    assert.match(d.querySelector('#comparison').textContent,/não|simula|cenário/i);
  } finally {window.close();}
});

test('search engines get the nine public funnel pages, without store bridges or the receipt',() => {
  const {dist} = require('./funnel-fixture.cjs');
  const {JSDOM} = require('jsdom');
  const data = require('node:fs').readFileSync(require('node:path').join(dist,'sitemap.xml'),'utf8');
  const map = new JSDOM(data,{contentType:'text/xml'});
  try {
    const searchUrls = [...map.window.document.querySelectorAll('loc')].map(el=>new URL(el.textContent));
    assert.deepEqual(searchUrls.map(u=>u.pathname).sort(),routes.filter(v=>!v.startsWith('/miura-minis/')).sort());
    assert.ok(searchUrls.every(u=>u.origin==='https://www.miuramktdigital.com.br'));
  } finally {map.window.close();}
  for(const route of ['/cadastro-recebido',...routes.filter(v=>v.startsWith('/miura-minis/'))]) {
    const {window} = load(route,{scripts:false});
    try {assert.match(window.document.querySelector('meta[name=robots]')?.content || '',/noindex/i,route);}
    finally {window.close();}
  }
});

test('menu button and Escape support keyboard navigation between all eight sections',() => {
  const {window}=load('/');
  try {
    const d=window.document, open=d.querySelector('[data-menu-open]');
    const panel=d.getElementById(open.getAttribute('aria-controls'));
    assert.ok(panel.hidden);
    open.click();
    assert.equal(open.getAttribute('aria-expanded'),'true');assert.equal(panel.hidden,false);
    assert.deepEqual(Array.from(panel.querySelectorAll('nav a'),a=>new URL(a.href).pathname).sort(),routes.filter(r=>r!=='/'&&!r.startsWith('/miura-minis/')).sort());
    d.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    assert.equal(panel.hidden,true);assert.equal(open.getAttribute('aria-expanded'),'false');assert.equal(d.activeElement,open);
  }finally{window.close();}
});

test('home section bookmarks preserve campaign parameters and direct users to an existing page', () => {
  const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
  const {dist}=require('./funnel-fixture.cjs');
  const dom=load('/',{scripts:false});
  try {
    const entry=dom.window.document.querySelector('script[src*="legacy"]');
    assert.ok(entry,'Compatibility script must be in actual home HTML');
    const code=fs.readFileSync(path.join(dist,new URL(entry.src).pathname),'utf8');
    const primary = routes.filter(r=>r!=='/' && !r.startsWith('/miura-minis/'));
    const bookmarks = [
      ...primary.map(v=>[v.slice(1),v]), ['vendas','/miura-minis'], ['lead-form','/contato'],
      ['cadastrar-interesse','/contato'], ['site-report','/diagnostico'], ['miura-360','/servicos#miura-360'],
      ...['growth','studio','eventos'].flatMap(f=>['tab','panel'].map(t=>['m27-'+t+'-'+f,'/servicos?frente='+f]))
    ];
    for (const [fragment,target] of bookmarks) {
      let dest='';
      vm.runInNewContext(code, {Object,URL,URLSearchParams,location:{origin,hash:'#'+fragment,search:'?utm_source=old',replace:url=>{dest=url;}}});
      const url=new URL(dest),expected=new URL(target,origin);
      assert.equal(url.pathname,expected.pathname);assert.equal(url.hash,expected.hash);
      for(const [k,v] of expected.searchParams) assert.equal(url.searchParams.get(k),v);
      assert.equal(url.searchParams.get('utm_source'),'old');
    }
  } finally {dom.window.close();}
});
