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
test('Trello: contato, lista certa, confirmação e falha segura',async()=>{
 const config={TRELLO_API_KEY:'testkey',TRELLO_TOKEN:'testtoken'};
 Object.assign(process.env,config);
 try{
  const requests=[];
  const cardId='6b1c6a3805d1b5c85063c5f4';
  const target={idBoard:'6b1bf587896096b9bd53f250',idList:'6b1bfea8917e1b3e19f4c5a8',closed:false};
  const handler=createHandler({send:async(url,opts)=>{
   requests.push({url,opts});
   return {ok:true,json:async()=>url.endsWith('/comments')?{id:'new',data:{card:{id:cardId}}}:target};
  }});
  assert.equal((await call(handler,{...lead,email:'invalido'})).status,400);
  assert.equal((await call(handler)).body.status,'accepted');
  assert.equal(requests.length,2);
  const card=JSON.parse(requests[1].opts.body);
  assert.equal(requests[1].url,'https://api.trello.com/1/cards/'+cardId+'/actions/comments');assert.ok(card.text.includes(lead.name));
  for(const value of ['https://wa.me/5561999990000',lead.email,lead.goal,lead.income])assert.ok(card.text.includes(value));
  assert.ok(!card.text.includes('private'));
  target.idList='unrelated';
  assert.equal((await call(handler)).body.status,'manual');
  assert.equal(requests.length,3);
 }finally{for(const k of Object.keys(config))delete process.env[k];}
});
