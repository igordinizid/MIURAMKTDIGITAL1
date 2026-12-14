'use strict';const {test}=require('node:test');const assert=require('node:assert/strict');const {createHandler,validateLead}=require('../api/leads');
const lead={email:'contato@example.com',name:'Cliente de teste',phone:'(61) 99999-0000',goal:'Aumentar as vendas',income:'Até R$ 10 mil',consent:true,site:'https://empresa.com.br/?token=private'};
test('2027 video, events and consulting goals remain valid and reach the WhatsApp handoff',async()=>{
 for(const goal of ['Produzir vídeos para minha marca','Organizar um evento','Receber consultoria estratégica']){
  const r=await call(createHandler(),{...lead,goal});
  assert.equal(r.status,200);
  assert.equal(r.body.status,'manual');
  assert.ok(new URL(r.body.whatsappUrl).searchParams.get('text').includes(goal));
 }
});
async function call(h,body=lead){const out={};await h({method:'POST',body,headers:{origin:'https://miura.vercel.app',host:'miura.vercel.app','content-type':'application/json'}},{setHeader(){},status(c){out.status=c;return this},json(d){out.body=d;return this}});return out;}
test('validates contact, consent, fields and strips site query',()=>{assert.equal(validateLead(lead).site,'https://empresa.com.br/');assert.equal(validateLead(lead).phone,'5561999990000');for(const bad of [{...lead,consent:false},{...lead,phone:'1'},{...lead,goal:'x'},{...lead,name:'ab\ncd'},{...lead,website:'spam'}])assert.throws(()=>validateLead(bad));});
test('without integration, prepares correct WhatsApp and never reports delivered',async()=>{const r=await call(createHandler({send:()=>{throw new Error('Unexpected')}}));assert.equal(r.status,200);assert.equal(r.body.status,'manual');assert.ok(r.body.whatsappUrl.startsWith('https://wa.me/5561999704242?text='));assert.ok(decodeURIComponent(r.body.whatsappUrl).includes('Cliente de teste'));});
test('webhook receives complete lead and correct Igor recipient',async()=>{process.env.LEADS_WEBHOOK_URL='https://hooks.empresa.com/test';try{const r=await call(createHandler({send:async(url,options)=>{const p=JSON.parse(options.body);assert.equal(p.recipient,'5561999704242');assert.equal(p.lead.goal,lead.goal);assert.ok(p.message.includes(lead.name));return {ok:true};}}));assert.equal(r.body.status,'accepted');}finally{delete process.env.LEADS_WEBHOOK_URL;}});
test('provider failures expose manual contact without fake success',async()=>{process.env.LEADS_WEBHOOK_URL='https://hooks.empresa.com/test';try{const r=await call(createHandler({send:async()=>({ok:false,status:500})}));assert.equal(r.status,502);assert.equal(r.body.status,'manual');assert.ok(r.body.whatsappUrl);}finally{delete process.env.LEADS_WEBHOOK_URL;}});
test('approved Meta template uses five parameters and checks acceptance',async()=>{const config={WHATSAPP_ACCESS_TOKEN:'TEST',WHATSAPP_PHONE_NUMBER_ID:'1234',WHATSAPP_TEMPLATE_NAME:'novo_lead_miura',WHATSAPP_GRAPH_VERSION:'v23.0'};Object.assign(process.env,config);try{const r=await call(createHandler({send:async(url,opts)=>{assert.equal(url,'https://graph.facebook.com/v23.0/1234/messages');const p=JSON.parse(opts.body);assert.equal(p.to,'5561999704242');assert.equal(p.template.components[0].parameters.length,5);return {ok:true,json:async()=>({messages:[{id:'TEST_ID'}]})};}}));assert.equal(r.body.status,'accepted');}finally{for(const key of Object.keys(config))delete process.env[key];}});
const BOARD = '6b1bf587896096b9bd53f250';
const LIST = '6b1bfea8917e1b3e19f4c5a8';
const COVER = '6b1c6a3805d1b5c85063c5f4';
const NEW_CARD = '6b2067e696b068088588e8a3';
const configured = new WeakSet();
function trelloFixture(t, {coverPatch={},createdPatch={},writeStatus=200,includeCover=true,includeNext=true}={}) {
 const env = {TRELLO_API_KEY:'testkey',TRELLO_TOKEN:'testtoken'};
 if(!configured.has(t)) {
  configured.add(t);
  for (const [key,value] of Object.entries(env)) {
   const original=process.env[key];
   process.env[key]=value;
   t.after(()=>{if(original===undefined) delete process.env[key]; else process.env[key]=original;});
  }
 }
 const cover={id:COVER,idBoard:BOARD,idList:LIST,closed:false,pos:1000,...coverPatch};
 const next={id:'6b2068e70a0b8c725685d73c',idBoard:BOARD,idList:LIST,closed:false,pos:2000};
 const writes=[],calls=[];
 const reply=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data,text:async()=>JSON.stringify(data)});
 const handler=createHandler({send:async(raw,options={})=>{
  const url=new URL(raw),method=options.method||'GET';
  calls.push([method,url.pathname]);
  if(url.origin!=='https://api.trello.com') throw Error('unexpected origin');
  if(method==='GET'&&url.pathname==='/1/lists/'+LIST+'/cards') return reply([...(includeCover?[cover]:[]),...(includeNext?[next]:[])]);
  if(method==='POST'&&url.pathname==='/1/cards') {
   const body=JSON.parse(options.body);
   writes.push(body);
   return reply({...body,id:NEW_CARD,idBoard:BOARD,...createdPatch},writeStatus);
  }
  throw Error('unexpected Trello request: '+method+' '+url.pathname);
 }});
 return {handler,calls,writes};
}
test('Trello: cria um cartão para o contato entre a capa e o próximo cartão, com os dados na descrição',async(t)=>{
 const {handler,calls,writes}=trelloFixture(t);
 assert.equal((await call(handler,{...lead,email:'invalido'})).status,400);
 assert.deepEqual(calls,[]);
 const r=await call(handler);
 assert.equal(r.status,200);
 assert.equal(r.body.status,'accepted');
 assert.equal(writes.length,1);
 assert.deepEqual(calls.filter(([method])=>method!=='GET'),[['POST','/1/cards']]);
 const [card]=writes;
 assert.equal(card.idList,LIST);
 assert.ok(card.name.includes(lead.name));
 assert.ok(Number(card.pos)>1000&&Number(card.pos)<2000,'o novo cartão deve ficar logo abaixo da capa');
 for(const value of ['https://wa.me/5561999990000','+5561999990000',lead.email,lead.goal,lead.income,'https://empresa.com.br/']) assert.ok(card.desc.includes(value),value);
 assert.ok(!card.desc.includes('private'));
});
test('Trello: capa movida ou arquivada impede a gravação',async(t)=>{
 for (const settings of [{coverPatch:{idList:'outra-lista'}},{coverPatch:{idBoard:'outro-quadro'}},{includeCover:false}]) {
  const {handler,writes}=trelloFixture(t,settings);
  const r=await call(handler);
  assert.equal(r.status,502);
  assert.equal(r.body.status,'manual');
  assert.deepEqual(writes,[]);
 }
});
test('Trello: quando só há a capa, acrescenta o cartão ao fim da lista',async(t)=>{
 const {handler,writes}=trelloFixture(t,{includeNext:false});
 assert.equal((await call(handler)).body.status,'accepted');
 assert.equal(writes.length,1);
 assert.equal(writes[0].pos,'bottom');
});
test('Trello: recusa, ausência de ID ou destino incorreto na resposta não confirmam o cadastro',async(t)=>{
 for(const overrides of [{writeStatus:403},{createdPatch:{id:null}},{createdPatch:{idList:'outra-lista'}},{createdPatch:{idBoard:'outro-quadro'}}]) {
  const {handler,writes}=trelloFixture(t,overrides);
  const r=await call(handler);
  assert.equal(r.status,502);
  assert.equal(r.body.status,'manual');
  assert.match(r.body.whatsappUrl,/^https:\/\/wa\.me\//);
  assert.equal(writes.length,1);
 }
});

