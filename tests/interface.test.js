'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const {load}=require('./funnel-fixture.cjs');const {buildHtmlReport}=require('../lib/html-report');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('access denial displays the observed HTTP response without SEO or speed grades',async()=>{
 const {buildConnectionReport}=require('../lib/connection-report');
 const {PageReadError}=require('../lib/safe-page');
 const report=buildConnectionReport(new PageReadError('HTTP',{status:403,firstByteMs:145,server:'CloudFront',finalUrl:'https://empresa.com.br/'}),'https://empresa.com.br/');
 const dom=load('/diagnostico',{fetch:async()=>({ok:true,json:async()=>report})});
 try{
  const w=dom.window,d=w.document;d.querySelector('#site-url').value='empresa.com.br';d.querySelector('#audit-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await tick();
  assert.equal(d.querySelector('#report-content').hidden,false);
  assert.ok(d.querySelector('#report-badge').textContent.includes('RELATÓRIO PARCIAL'));
  assert.ok([...d.querySelectorAll('.score-ring strong')].every(el=>el.textContent==='—'));
  assert.ok(d.querySelector('#metrics').textContent.includes('403'));
  assert.ok(d.querySelector('#issue-list').textContent.includes('Servidor recusou a leitura automática'));
  assert.ok(d.querySelector('#audit-status').textContent.includes('O conteúdo não pôde ser lido'));
  assert.equal(d.querySelector('#report-error').hidden,true);
 }finally{dom.window.close();}
});
test('real HTML evidence renders charts and recommendations, and counts one completed audit',async()=>{
 const report=buildHtmlReport({html:Buffer.from('<html><head><title>Teste</title></head><body><h1>Oferta</h1><img src="foto.jpg"></body></html>'),bytes:100,status:200,headers:{},firstByteMs:180,finalUrl:'https://empresa.com.br/'},'https://empresa.com.br/');
 const dom=load('/diagnostico',{fetch:async()=>({ok:true,json:async()=>report})});
 try {
  const w=dom.window,d=w.document;
  const completed=observe(w,'miura:audit-complete');
  d.querySelector('#site-url').value='empresa.com.br';submit(w,'#audit-form');await tick();
  assert.equal(completed.length,1);
  assert.doesNotMatch(JSON.stringify(completed[0].detail??{}),/empresa.com.br/);
  assert.equal(d.querySelector('#report-content').hidden,false);
  assert.equal(d.querySelectorAll('.check-chart-row').length,4);
  assert.equal(d.querySelectorAll('.score-card').length,4);
  assert.match(d.querySelector('#issue-list').textContent,/Meta description ausente/);
  assert.ok(d.querySelector('#meeting-plan').textContent.length>50);
  assert.match(d.querySelector('#scope-note').textContent,/Não executa JavaScript/);
  assert.ok(![...d.querySelectorAll('a')].some(a=>a.href.includes('pagespeed')));
 }finally{dom.window.close();}
});
function fillLead(w) {
 const d=w.document;
 d.querySelector('#name').value='Cliente Exemplo';
 d.querySelector('#phone').value='(61) 99999-0000';
 d.querySelector('[name=email]').value='cliente@example.invalid';
 d.querySelector('#goal').value='Aumentar as vendas';
 d.querySelector('#income').value='Até R$ 10 mil';
 d.querySelector('[name=consent]').checked=true;
}
function submit(w,selector) {
 w.document.querySelector(selector).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
}
function observe(w,name) {
 const events=[];
 const collect=e=>{if(!events.includes(e)) events.push(e);};
 w.addEventListener(name,collect);w.document.addEventListener(name,collect);
 return events;
}
test('audit request failure offers retry, displays the error and emits no completion',async()=>{
 const calls=[];
 const dom=load('/diagnostico',{fetch:async(url,opts)=>{
   calls.push([url,opts.method,JSON.parse(opts.body)]);
   return {ok:false,json:async()=>({error:'Falha de medição de teste.'})};
 }});
 try {
  const w=dom.window,d=w.document;
  const starts=observe(w,'miura:audit-start'),completes=observe(w,'miura:audit-complete');
  d.querySelector('#site-url').value='empresa.com.br';submit(w,'#audit-form');await tick();
  assert.deepEqual(calls,[['/api/audit','POST',{url:'https://empresa.com.br/'}]]);
  assert.equal(starts.length,1);assert.equal(completes.length,0);
  assert.equal(d.querySelector('#report-error').hidden,false);
  assert.equal(d.querySelector('#report-content').hidden,true);
  assert.equal(d.querySelector('#audit-button').disabled,false);
  assert.match(d.querySelector('#report-error-message').textContent,/Falha de medição/);
  d.querySelector('#retry-audit').click();await tick();
  assert.equal(calls.length,2);
 }finally{dom.window.close();}
});

test('only accepted backend response counts a lead; contact information reaches the endpoint',async()=>{
 const calls=[];
 const dom=load('/contato',{fetch:async(url,opts)=>{
   calls.push([url,opts.method,JSON.parse(opts.body)]);
   return {ok:true,json:async()=>({status:'accepted'})};
 }});
 try{
  const w=dom.window,d=w.document;const accepted=observe(w,'miura:lead-accepted');
  fillLead(w);submit(w,'#lead-form');await tick();
  assert.equal(calls.length,1);const [url,method,body]=calls[0];
  assert.equal(url,'/api/leads');assert.equal(method,'POST');
  assert.equal(body.name,'Cliente Exemplo');assert.equal(body.email,'cliente@example.invalid');
  assert.equal(body.phone.replace(/\D/g,''),'61999990000');assert.equal(body.consent,true);
  assert.equal(body.goal,'Aumentar as vendas');assert.equal(body.income,'Até R$ 10 mil');
  assert.equal(accepted.length,1);
  assert.doesNotMatch(JSON.stringify(accepted[0].detail??{}),/Cliente Exemplo|cliente@example|99999/);
  assert.equal(new URL(d.querySelector('#lead-whatsapp').href).pathname,'/5561999704242');
  assert.match(d.querySelector('#lead-status').textContent,/Cadastro recebido/i);
  // Keep submission locked until the receipt page opens, to avoid duplicate leads.
  assert.equal(d.querySelector('#lead-form [type=submit]').disabled,true);
 }finally{dom.window.close();}
});
test('failed delivery retains the form and offers WhatsApp without counting a lead',async()=>{
 const dom=load('/contato',{fetch:async()=>({ok:false,json:async()=>({error:'Indisponível'})})});
 try{
  const w=dom.window,d=w.document;const accepted=observe(w,'miura:lead-accepted');
  fillLead(w);submit(w,'#lead-form');await tick();
  assert.equal(accepted.length,0);assert.equal(d.querySelector('#lead-whatsapp').hidden,false);
  const fallback=new URL(d.querySelector('#lead-whatsapp').href);
  assert.equal(fallback.hostname,'wa.me');assert.equal(fallback.pathname,'/5561999704242');
  assert.match(fallback.searchParams.get('text'),/Cliente Exemplo/);
  assert.match(d.querySelector('#lead-status').textContent,/não foi confirmado/);
  assert.equal(d.querySelector('#name').value,'Cliente Exemplo');
 }finally{dom.window.close();}
});
