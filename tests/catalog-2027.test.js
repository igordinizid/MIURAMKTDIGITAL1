'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');

function setup() {
 const dom = new JSDOM(fs.readFileSync('public/index.html','utf8'), {url:'https://miura.vercel.app/',runScripts:'outside-only',pretendToBeVisual:true});
 const w = dom.window;
 w.matchMedia = () => ({matches:true,addEventListener(){}});
 w.eval(fs.readFileSync('public/catalog-2027.js','utf8'));
 return dom;
}

test('front navigation exposes only the selected catalog and supports keyboard wrapping', () => {
 const dom = setup();
 try {
  const w = dom.window, d = w.document;
  const growth = d.querySelector('#m27-tab-growth'), studio = d.querySelector('#m27-tab-studio'), events = d.querySelector('#m27-tab-eventos');
  studio.click();
  assert.equal(d.querySelector('#m27-panel-growth').hidden,true);
  assert.equal(d.querySelector('#m27-panel-studio').hidden,false);
  assert.equal(studio.getAttribute('aria-selected'),'true');
  assert.equal(growth.tabIndex,-1);
  studio.dispatchEvent(new w.KeyboardEvent('keydown',{key:'End',bubbles:true}));
  assert.equal(d.activeElement,events);
  assert.equal(d.querySelector('#m27-panel-eventos').hidden,false);
  events.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal(d.activeElement,growth);
  assert.equal(d.querySelectorAll('.m27-panel:not([hidden])').length,1);
  growth.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
  assert.equal(d.activeElement,events);
  events.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Home',bubbles:true}));
  assert.equal(d.activeElement,growth);
 } finally {dom.window.close();}
});

test('opening another group keeps the mobile catalog compact without clearing other fronts', () => {
 const dom = setup();
 try {
  const w = dom.window, d = w.document;
  const [first, second] = d.querySelectorAll('[data-m27-group="studio"]');
  const growth = d.querySelector('[data-m27-group="growth"]');
  first.open = true;
  first.dispatchEvent(new w.Event('toggle'));
  growth.open = true;
  growth.dispatchEvent(new w.Event('toggle'));
  assert.equal(first.open,true);
  second.open = true;
  second.dispatchEvent(new w.Event('toggle'));
  assert.equal(first.open,false);
  assert.equal(second.open,true);
  assert.equal(growth.open,true);
 } finally {dom.window.close();}
});

test('a chosen plan opens an explicit WhatsApp request with the correct plan and recipient', () => {
 const dom = setup();
 try {
  const d = dom.window.document;
  const pro = [...d.querySelectorAll('#m27-panel-studio .m27-plan')].find(p=>p.querySelector('h4').textContent==='Studio Pro');
  const link = pro.querySelector('a'), url = new URL(link.href);
  assert.equal(url.origin,'https://wa.me');
  assert.equal(url.pathname,'/5561999704242');
  assert.ok(url.searchParams.get('text').includes('MIURA Studio · Studio Pro'));
  assert.ok(url.searchParams.get('text').includes('2027'));
  assert.equal(link.target,'_blank');
  assert.ok(link.rel.includes('noopener'));
  const action = d.querySelector('#miura-360 .m27-plan-button');
  assert.ok(new URL(action.href).searchParams.get('text').includes('MIURA 360 · R$ 7.990 por mês'));
 } finally {dom.window.close();}
});
