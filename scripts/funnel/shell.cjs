'use strict';
const {routes,url}=require('./routes.cjs');
const visual=require('./visual-theme.cjs');
const {terminals}=require('./exits.cjs');
const attr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const base='https://www.miuramktdigital.com.br';
const link=(id,current,custom)=>'<a href="'+url(id)+'"'+(id===current?' aria-current="page"':'')+'>'+attr(custom||routes[id][0])+'</a>';
const logo='<img src="/assets/miura-logo.webp" width="680" height="110" alt="Miura Marketing Digital">';
const arrow='<svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 12 4M4 4h8v8"/></svg>';
const brand='<a class="f-brand" href="/" aria-label="Miura Marketing Digital — início">'+logo+'</a>';
const paths=['quem-somos','diagnostico','servicos','resultados','metodo','avaliacoes','miura-minis','contato'];
module.exports=function shell(id,inside,$){
 const [label,title,desc]=(routes[id]||terminals[id]),canonical=base+url(id),ga=process.env.GA_MEASUREMENT_ID||process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID||'';
 const gaTag=/^G-[A-Z0-9]{4,24}$/.test(ga)?'<meta name="miura-ga-id" content="'+ga+'">':'';
 const events=process.env.MIURA_VERCEL_EVENTS==='on'?'<meta name="miura-vercel-events" content="on">':'';
 const nav=paths.map((key,i)=>'<a href="'+url(key)+'"'+(key===id?' aria-current="page"':'')+'><small aria-hidden="true">'+String(i+1).padStart(2,'0')+'</small><span>'+routes[key][0]+'</span>'+arrow+'</a>').join('');
 const socials=$('.miura-social').toArray().map(el=>{
   const item=$(el).clone();
   if(item.attr('id')==='tiktok-link') {
     item.attr('href','/miura-minis/tiktok-shop').attr('aria-label','TikTok Shop da MIURA MINIS').removeAttr('data-contact-detail');
     if(!terminals[id])item.attr('data-tiktok','').attr('aria-haspopup','dialog');
   }
   return $.html(item);
 }).join('');
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#121214">'+
 (terminals[id]?'<meta name="robots" content="noindex,follow">':'')+'<title>'+attr(title)+'</title><meta name="description" content="'+attr(desc)+'"><link rel="canonical" href="'+canonical+'"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Miura Marketing Digital"><meta property="og:title" content="'+attr(title)+'"><meta property="og:description" content="'+attr(desc)+'"><meta property="og:url" content="'+canonical+'"><link rel="icon" href="/assets/miura-symbol.png">'+gaTag+events+
 (id==='inicio'?'<script src="/funnel/legacy.js"></script>':'')+
 (id==='inicio'?'':'<link rel="stylesheet" href="/styles.css">'+(id==='servicos'||id==='metodo'||id==='miura-minis'?'<link rel="stylesheet" href="/catalog-2027.css">':''))+
 '<link rel="stylesheet" href="/funnel/shell.css"><link rel="stylesheet" href="/funnel/home.css">'+(id!=='inicio'?'<link rel="stylesheet" href="/funnel/pages.css">':'')+
 '<script defer src="/funnel/network.js"></script>'+(id==='servicos'?'<script defer src="/catalog-2027.js"></script>':'')+
 '<script defer src="/funnel/shell.js"></script><script defer src="/funnel/metrics.js"></script>'+(id==='inicio'?'':'<script defer src="/funnel/journeys.js"></script>')+(terminals[id]?'':visual.assets(id))+'</head>'+
 '<body data-page="'+id+'" data-route="'+id+'" class="f-body">'+(terminals[id]?'':'<div id="signal-field" aria-hidden="true"></div>')+'<a class="f-skip" href="#conteudo">Pular para o conteúdo</a>'+
 '<header class="f-header"><div class="f-bar">'+brand+'<nav class="f-quick" aria-label="Acesso rápido">'+['quem-somos','servicos','diagnostico','miura-minis'].map(key=>link(key,id)).join('')+'</nav><div class="f-actions"><a class="f-cta" href="/contato">Cadastrar interesse '+arrow+'</a><button type="button" class="f-menu" data-menu-open aria-expanded="false" aria-controls="f-navigation" aria-label="Abrir menu"><span class="f-burger" aria-hidden="true"></span><span>Menu</span></button></div></div>'+
 '<section class="f-drawer" id="f-navigation" hidden aria-label="Menu de navegação"><div class="f-drawer-inside"><div class="f-drawer-top"><span>MIURA &nbsp;/&nbsp; NAVEGAÇÃO</span><button data-menu-close type="button" aria-label="Fechar menu">Fechar ×</button></div><nav aria-label="Todas as páginas">'+nav+'</nav></div></section></header>'+
 '<main id="conteudo" tabindex="-1" class="'+(id==='inicio'?'f-home':'journey-page')+'">'+inside+'</main>'+
 '<footer class="f-footer"><div class="f-foot-inner"><div class="f-foot-brand">'+brand+'<p>Marketing digital, audiovisual e eventos.</p><div class="f-social">'+socials+'</div></div><nav aria-label="Explore a Miura"><strong>Explore a Miura</strong>'+['quem-somos','servicos','metodo','resultados'].map(key=>link(key,id)).join('')+'</nav><nav aria-label="Próximos passos"><strong>Próximos passos</strong>'+['diagnostico','contato','avaliacoes','miura-minis'].map(key=>link(key,id)).join('')+'</nav></div><div class="f-colophon"><small>© '+new Date().getFullYear()+' MIURA MKT DIGITAL</small><div><button type="button" data-miura-analytics hidden>Preferências de métricas</button><button type="button" data-motion-toggle id="motion-toggle" aria-pressed="false"><span data-motion-label>Pausar movimentos</span></button></div></div></footer>'+
 '<a class="f-whats" href="https://wa.me/5561999704242" target="_blank" rel="noopener noreferrer" aria-label="Conversar com a Miura no WhatsApp">'+($('.whatsapp-float svg').toString()||'WhatsApp')+'</a>'+(terminals[id]?'':visual.tiktokDialog)+'</body></html>';
};
