'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const script = fs.readFileSync(require.resolve('../public/funnel/metrics.js'), 'utf8');
function load(page = 'miura-minis', route = page, opts = {}) {
  const url = 'https://www.miuramktdigital.com.br/' + route;
  const dom = new JSDOM('<meta name="miura-vercel-events" content="'+(opts.custom ?? 'on')+'"><meta name="miura-ga-id" content="G-DEMO12345"><body data-page="'+page+'"><button type="button" data-miura-analytics hidden></button><footer></footer></body>', {
    url, runScripts:'outside-only', referrer:opts.referrer
  });
  const w = dom.window, d = w.document;
  if (opts.gpc) Object.defineProperty(w.navigator, 'globalPrivacyControl', {value: true});
  if (opts.confirmed) d.body.dataset.confirmedLead = '1';
  w.eval(script);
  const actions = () => [...(w.vaq||[])].filter(([command])=>command==='event').map(call => call[1]);
  const click = (href) => {
    const a = d.createElement('a'); a.href=href; a.append(d.createElement('span')); d.querySelector('footer').append(a);
    a.addEventListener('click', e=>e.preventDefault());
    a.firstChild.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
  };
  return {w,d,actions,click};
}
test('Vercel: URL canônica para todas as etapas; nenhum parâmetro ou destino externo cru', () => {
  const {w,d,click,actions} = load('miura-minis','miura-minis?email=contato%40privado.invalid#secret');
  assert.ok(d.querySelector('script[src="/_vercel/insights/script.js"]'));
  const [command,scrub] = w.vaq[0]; assert.equal(command,'beforeSend');
  assert.equal(scrub({type:'pageview',url:w.location.href}).url,'https://www.miuramktdigital.com.br/miura-minis');
  for(const item of ['mercado-livre','shopee','tiktok-shop']) click('/miura-minis/'+item);
  assert.deepEqual(actions().map(e=>e.data.destino),['mercado_livre','shopee','tiktok_shop']);
  click('https://wa.me/5561999704242?text=MARCADOR_EMAIL_DADOS'); click('https://example.invalid/private?name=SEGREDO');
  assert.equal(actions().at(-1).name,'cta_whatsapp'); assert.equal(actions().length,4);
  assert.doesNotMatch(JSON.stringify(actions()),/wa\.me|MARCADOR|SEGREDO|example\.invalid/); w.close();
  const inner = load('miura-minis/shopee'); inner.click('https://br.shp.ee/nWseCnv7');
  assert.equal(inner.actions().length,0); inner.w.close();
});
test('eventos DOM: não conta cliques de submit, falha, ou dados do formulário; conta o aceite uma vez', () => {
  const {w,d,actions} = load('contato'); const privateDetails = {email:'segredo@example.com'};
  d.body.dispatchEvent(new w.Event('submit',{bubbles:true})); assert.equal(actions().length,0);
  d.dispatchEvent(new w.CustomEvent('miura:lead-accepted',{bubbles:true, detail:privateDetails}));
  assert.equal(actions().length,1); assert.equal(actions()[0].name,'generate_lead');
  assert.equal(JSON.stringify(actions()[0].data),'{"pagina":"contato"}');
  w.dispatchEvent(new w.Event('miura:audit-complete')); assert.equal(actions().length,1); w.close();
  const diag = load('diagnostico');
  diag.w.dispatchEvent(new diag.w.Event('miura:audit-start')); diag.d.dispatchEvent(new diag.w.Event('miura:audit-complete'));
  assert.deepEqual(diag.actions().map(e=>e.name),['diagnostico_iniciado','diagnostico_concluido']); diag.w.close();
});
test('GA externo só carrega após opção explícita e o quadro é removido na revogação', () => {
  const {d,w} = load('inicio','?token=nao-compartilhar'); const control=d.querySelector('[data-miura-analytics]');
  assert.equal(control.hidden,false); assert.equal(d.querySelector('iframe, script[src*="google"]'),null);
  control.click(); const frame=d.querySelector('iframe'); assert.ok(frame); assert.match(frame.srcdoc,/G-DEMO12345/);
  assert.doesNotMatch(frame.srcdoc,/nao-compartilhar/); assert.equal(frame.referrerPolicy,'no-referrer');
  control.click(); assert.equal(d.querySelector('iframe'),null); assert.equal(w.localStorage.getItem('miura.analytics.google.v1'),null); w.close();
});
test('páginas desconhecidas, preferências de privacidade e referrer sensível não geram sinal nativo', () => {
  for(const fixture of [load('contato','admin/cliente/joao'),load('inicio','',{gpc:true}),load('contato','contato',{referrer:'https://example.com/cliente/secreto?email=exemplo'})]){
    fixture.click('/servicos'); assert.equal(fixture.actions().length,0);
    assert.equal(fixture.d.querySelector('script[src*="_vercel"]'),null); fixture.w.close();
  }
  const free=load('inicio','',{custom:'off'}); free.click('/servicos'); assert.equal(free.actions().length,0); free.w.close();
});

test('confirmação só conta quando o fluxo identifica uma ficha recém-aceita', () => {
  const direct = load('cadastro-recebido');
  assert.equal(direct.d.querySelector('script[src*="_vercel"]'), null); direct.w.close();
  const confirmed = load('cadastro-recebido','cadastro-recebido',{confirmed:true});
  assert.ok(confirmed.d.querySelector('script[src*="_vercel"]'));
  assert.equal(confirmed.w.vaq[0][1]({type:'pageview'}).url,'https://www.miuramktdigital.com.br/cadastro-recebido');
  confirmed.w.close();
});
