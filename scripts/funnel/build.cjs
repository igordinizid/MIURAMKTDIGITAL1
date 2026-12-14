'use strict';
const fs=require('node:fs'),path=require('node:path'),{load}=require('cheerio');
const root=path.resolve(__dirname,'../..'),destination=path.join(root,'dist');
const {routes,url}=require('./routes.cjs'),home=require('./home.cjs'),pages=require('./pages.cjs'),shell=require('./shell.cjs');
const minis=require('./minis-showcase.cjs'),innerVisual=require('./inner-visual.cjs');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const {stores,terminals,terminal}=require('./exits.cjs');
const source=load(read('scripts/funnel/landing.html'));
source('#servicos').replaceWith(read('public/catalog-2027.html'));
fs.rmSync(destination,{force:true,recursive:true});fs.mkdirSync(destination,{recursive:true});
for(const f of ['assets','funnel','showcase','styles.css','catalog-2027.css','catalog-2027.js','config.js'])fs.cpSync(path.join(root,'public',f),path.join(destination,f),{recursive:true});
for(const id of [...Object.keys(routes),...Object.keys(terminals)]){
 const html=shell(id,id==='inicio'?home():id==='miura-minis'?minis():terminals[id]?terminal(id):pages(id,source),source);
 const $=load(html);
 if(routes[id] && id!=='inicio' && id!=='miura-minis')innerVisual(id,$);
 // Preserve deep-links within the page; cross-page actions use full HTML routes.
 $('a[href^="#"]').each((_,el)=>{const hash=$(el).attr('href').slice(1);
   if(routes[hash]&&hash!==id)$(el).attr('href',url(hash));
 });
 $('img[src="/assets/logo.svg"]').attr('src','/assets/miura-logo.webp');
 if(id==='miura-minis')for(const [slug,[,href]] of Object.entries(stores)){
    const selector=$('main a').filter((_,a)=>[$(a).attr('href')].some(v=>v===href||v==='/'+slug));
    if(!selector.length)throw Error('Loja ausente: '+slug);
    selector.attr('href','/'+slug);
 }
 const target=id==='inicio'?'index.html':id+'.html';
 if($('main h1').length!==1)throw Error(id+': esperado um título h1 em main.');
 fs.mkdirSync(path.dirname(path.join(destination,target)),{recursive:true});
 fs.writeFileSync(path.join(destination,target),$.html());
}
const base='https://www.miuramktdigital.com.br';
fs.writeFileSync(path.join(destination,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(routes).map(id=>'<url><loc>'+base+url(id)+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync(path.join(destination,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml\n');
console.log('MIURA: '+Object.keys(routes).length+' páginas do funil geradas em dist/.');
