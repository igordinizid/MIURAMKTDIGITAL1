'use strict';

/* Each drawing is deterministic and self-contained; all motion is optional CSS. */
const TAU = 2 * Math.PI;
const cos = Math.cos, sin = Math.sin;
const seq = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
const fmt = n => Number(n.toFixed(1));
const xy = ([x,y]) => fmt(x)+' '+fmt(y);
function curve(n, fn, close=false) {
  return Array.from({length:n+1},(_,i)=>(i?'L':'M')+xy(fn(i/n))).join('')+(close?'Z':'');
}
const path = (d, cl='', more='') => '<path class="'+cl+'" d="'+d+'" '+more+'/>';
const circle = (x,y,r,cl) => '<circle class="'+cl+'" cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+fmt(r)+'"/>';
const polygon = (points,cl,more='') => path('M'+points.map(xy).join('L')+'Z',cl,more);
const mesh = (cl,body) => '<g class="'+cl+'">'+body+'</g>';
const gleam = (mark,d,delay=0) => path(d,'plate-runner','pathLength="100" style="--plate-delay:'+delay+'s" stroke="url(#p-'+mark+'-beam)"');
function note(text,x,y,anchor='start') {
  return '<text class="plate-label" text-anchor="'+anchor+'" x="'+x+'" y="'+y+'">'+text+'</text>';
}
const cross = (x,y) => path('M'+(x-3)+' '+y+'h6M'+x+' '+(y-3)+'v6','plate-register');
function keypoint(x,y) { return circle(x,y,4.8,'plate-ring')+circle(x,y,1.6,'plate-hot'); }

function diagnostics(id) {
  const iso=(x,z,h)=>[302+.88*x-.76*z,131+.21*x+.35*z-h];
  const h=(x,z)=>16*Math.exp(-((x-32)**2+(z+5)**2)/1900)+7*Math.cos(x/26+z/32);
  const a=iso(-150,-87,0),b=iso(150,-87,0),c=iso(150,87,0),d=iso(-150,87,0);
  let out=polygon([a,b,c,d],'plate-veil');
  for(let k=0;k<17;k++){let x=-150+300*k/16;out+=path(curve(44,t=>iso(x,-87+t*174,h(x,-87+t*174))),'plate-gridwire');}
  for(let k=0;k<15;k++){let z=-87+174*k/14;out+=path(curve(52,t=>iso(-150+t*300,z,h(-150+t*300,z))),k%4?'plate-fiber':'plate-wire');}
  const scanX=15,q=[iso(scanX,-87,-11),iso(scanX,87,-11),iso(scanX,87,85),iso(scanX,-87,85)];
  let sheet=polygon(q,'plate-scanglass','fill="url(#p-'+id+'-wash)"');
  sheet+=seq(7,i=>path(curve(1,t=>iso(scanX,-87+174*t,i*13)),i===6?'plate-rim':'plate-thread'));
  sheet+=path(curve(65,t=>{const z=-87+174*t;return iso(scanX,z,h(scanX,z));}),'plate-laser');
  return out+mesh('plate-scanner',sheet)+path('M420 68h34l14-18h51','plate-callout')+note('PLANO DE LEITURA',521,45,'end')+keypoint(...iso(scanX,21,h(scanX,21)));
}
function services(id) {
  const iso=(x,y,z)=>[304+.93*x-.68*y,174+.25*x+.43*y-z];
  let out='';
  for(let layer=0;layer<4;layer++){
    const z=layer*37;
    const draw=(x,y,d=0)=>iso(x,y,z+d);
    const p=[[-118,-58],[93,-58],[120,-31],[120,55],[-96,55],[-118,35]];
    out+=polygon([...p.map(v=>draw(...v,-4)),...[]],'plate-skin');
    out+=polygon(p.map(v=>draw(...v)),'plate-foil','fill="url(#p-'+id+'-wash)"');
    out+=seq(14,j=>path(curve(1,t=>draw(-90+j*14,-47+90*t)),'plate-thread'));
    out+=seq(4,j=>path(curve(1,t=>draw(-96+197*t,-37+j*24)),'plate-thread'));
    const ribbon=curve(40,t=>draw(-91+175*t,-4+11*sin(t*TAU+layer*.6)+3*cos(t*TAU*2)));
    out+=path(ribbon,layer===3?'plate-rim':'plate-wire')+gleam(id,ribbon,-layer);
    out+=path('M'+[draw(-118,35),draw(-96,55),draw(120,55)].map(xy).join('L'),'plate-rim');
  }
  return mesh('plate-drift',out)+path('M448 108l23-12h49','plate-callout')+note('CAMADAS DE SERVIÇO',522,89,'end');
}
function results(id) {
  // Topographic isolines, not a chart of revenue or claims.
  let out='';
  const point=(t,level,thick=0)=>{
    const a=t*TAU,k=1-level*.042;
    let r=1+.14*sin(3*a+.7)+.09*cos(2*a-.4)+.07*sin(a+level*.10);
    let x=148*k*r*cos(a),z=84*k*r*sin(a);
    return [286+x+.24*z+level*1.85,172+z*.45-x*.15-level*6.25+thick];
  };
  for(let i=0;i<21;i++) {
    const ring=curve(90,t=>point(t,i),true);
    out+=path(ring,'plate-contour','fill="url(#p-'+id+'-contour)"');
    if(i%3===0)out+=path(curve(32,t=>point(.17+t*.37,i)),i%2===0?'plate-rim':'plate-wire');
    if(i%6===0)out+=gleam(id,ring,-i*.19);
  }
  const p=point(.7,20);
  return out+path('M'+xy(p)+'l33-18h86','plate-callout')+circle(...p,2,'plate-hot')+note('CURVAS DE NÍVEL',fmt(p[0]+37),fmt(p[1]-24))+path('M108 206l41-12','plate-callout');
}
function method(id) {
  let out='';
  const proj=(i,u,v,d=0)=>[145+i*67+u*.65+d,163-i*12+u*.28-v+d*.14];
  const arch=(i,t,d=0)=>{
    const a=t*Math.PI;
    return proj(i,-64*cos(a),13+73*sin(a),d);
  };
  const rail=curve(1,t=>[102+t*374,194-t*69]);
  out+=path(rail,'plate-axis')+gleam(id,rail,-3);
  for(let i=4;i>=0;i--) {
    const surround=curve(48,t=>arch(i,t,0))+curve(48,t=>arch(i,1-t,11)).replace(/^M/,'L')+'Z';
    out+=path(surround,'plate-foil','fill="url(#p-'+id+'-wash)"');
    out+=seq(8,j=>path(curve(2,t=>arch(i,j/7,11*t)),'plate-thread'));
    out+=path(curve(48,t=>arch(i,t)),i%2?'plate-wire':'plate-rim');
    for(let k of [0,1]){const [x,y]=arch(i,k);out+=path('M'+fmt(x-5)+' '+fmt(y+1)+'l11 2 8-3','plate-fiber');}
    const pt=proj(i,0,-21);out+=circle(...pt,2.3,'plate-hot')+note('0'+(i+1),fmt(pt[0]-1),fmt(pt[1]+16),'middle');
  }
  return out;
}
function reviews(id) {
  // An open wave surface: distinct voices rise, overlap and settle together.
  let out='';
  const wave=(t,k)=>{
    const x=(t-.5)*364, z=(k-13)*4.6;
    const envelope=Math.exp(-((x+27+.31*z)**2)/6300);
    const y=(31*sin(x/16+z/22)+14*sin(x/8.2+z/21))*envelope + 27*Math.exp(-((x-57+z*.35)**2)/950)*sin(x/14+z/18);
    return [300+x+.28*z,129+z*.55+y-z*.09-.055*x];
  };
  for(let k=0;k<27;k++){
    const w=curve(120,t=>wave(t,k));
    out+=path(w,k%8===0?'plate-rim':k%3===0?'plate-wire':'plate-fiber');
    if(k%10===0)out+=gleam(id,w,-k*.34);
  }
  out+=seq(17,i=>path(curve(26,t=>wave(.1+i*.05,t*26)),'plate-thread'));
  return out+path('M437 160l17 24h56','plate-callout')+note('RESSONÂNCIA',511,200,'end');
}
function contact(id) {
  // Two opposed signal apertures and a pulse travelling between them.
  let out='';
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const f=i/8;
      const cx=302+side*(162-87*f),cy=128-side*(18-22*f);
      const point=t=>[cx+(5+18*f)*cos(t*TAU)+12*f*sin(t*TAU),cy+(12+47*f)*sin(t*TAU)-3*cos(t*TAU)];
      out+=path(curve(62,point,true),i===8?'plate-rim':i%2?'plate-wire':'plate-fiber');
      if(!i||i===8)out+=circle(cx,cy,2,'plate-hot');
    }
    const sideLine=(t,d)=>[302+side*(162-87*t)+8.7*t*d,128-side*(18-22*t)+(12+47*t)*d];
    for(const d of [-1,1])out+=path(curve(2,t=>sideLine(t,d)),'plate-fiber');
  }
  const pulse=curve(118,t=>{
    const x=188+t*227,w=(12*sin(t*TAU*3)+4.5*sin(t*TAU*6))*Math.sin(t*Math.PI)**2;
    return [x,132-(t-.5)*16+w];
  });
  return out+path(pulse,'plate-wire')+gleam(id,pulse)+path('M110 68h44l19 34M433 164l27 21h49','plate-callout')+note('EMISSÃO',108,61)+note('RECEPÇÃO',508,199,'end');
}
const plates={
 diagnostico:['02','Leitura de superfície',diagnostics],
 servicos:['03','Arquitetura de soluções',services],
 resultados:['04','Topografia de crescimento',results],
 metodo:['05','Cinco etapas',method],
 avaliacoes:['06','Campo de vozes',reviews],
 contato:['07','Troca de sinais',contact]
};
function plate(slug){
 if(!Object.hasOwn(plates,slug))return '';
 const [n,name,draw]=plates[slug],id='plate-'+slug;
 const defs='<defs>'+
 '<linearGradient id="p-'+id+'-wash" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#a88e8f" stop-opacity=".22"/><stop offset=".48" stop-color="#1e1c22" stop-opacity=".72"/><stop offset="1" stop-color="#932a33" stop-opacity=".37"/></linearGradient>'+
 '<linearGradient id="p-'+id+'-beam"><stop stop-color="#df4648"/><stop offset=".53" stop-color="#fff2e7"/><stop offset="1" stop-color="#ed6964"/></linearGradient>'+
 '<linearGradient id="p-'+id+'-contour" x2="1" y2="1"><stop stop-color="#16151b"/><stop offset=".77" stop-color="#291c21"/><stop offset="1" stop-color="#46252a"/></linearGradient></defs>';
 return '<figure class="plate-art plate-'+slug+'" aria-hidden="true"><svg viewBox="50 8 500 234" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true" focusable="false">'+defs+
 mesh('plate-registration',cross(76,29)+cross(522,29)+cross(76,221)+cross(522,221))+
 draw(id)+'</svg><figcaption><span>MIURA <i></i> FIG. '+n+'</span><span>'+name+'</span></figcaption></figure>';
}

const agencyMark = '<figure class="ap-emblem" data-m-emblem data-emblem-travel role="img" aria-label="O M da Miura, em prata e vermelho, gira em três dimensões."><img class="ap-reserve" src="/assets/miura-symbol.png" width="620" height="330" alt=""></figure>';

/* Only attach visuals to the real, freshly rendered page. Interactive elements stay mounted. */
module.exports = function applyInteriorVisual(id, $) {
  const art = id === 'quem-somos' ? agencyMark : plate(id);
  if (!art) return;
  const main = $('main');
  const visual = '<div class="ap-inner-visual">' + art + '</div>';
  if (id === 'diagnostico') {
    main.find('.j-lab-head > .j-scan').replaceWith(visual);
  } else if (id === 'contato') {
    main.find('.j-contact-path').before(visual);
  } else {
    const title = main.find('.j-intro,.m27-section-heading').first();
    title.wrap('<div class="ap-inner-head"></div>');
    title.after(visual);
  }
};
