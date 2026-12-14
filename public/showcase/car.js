/* MIURA MINIS — original parametric drawing inspired by the 1966 Lamborghini Miura P400.
   Coordinates are model units in metres: longitudinal X, height Y, lateral Z. */
(()=>{
'use strict';
const T=2*Math.PI,clamp=(v,min,max)=>Math.max(min,Math.min(v,max)),lerp=(a,b,t)=>a+(b-a)*t;
const strip=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function curve(keys){const m=keys.map(([x,y],i)=>{if(!i||i===keys.length-1)return 0;const p=keys[i-1],q=keys[i+1],a=(y-p[1])/(x-p[0]),b=(q[1]-y)/(q[0]-x);return a*b>0?2*a*b/(a+b):0});return x=>{let i=0;while(i+2<keys.length&&x>keys[i+1][0])i++;const [a,h]=keys[i],[b,k]=keys[i+1],dx=b-a,t=clamp((x-a)/dx,0,1);return (1-3*t*t+2*t*t*t)*h+(3*t*t-2*t*t*t)*k+dx*t*(1-t)*((1-t)*m[i]-t*m[i+1]);}}
const w=curve([[-2.18,.69],[-2.03,.775],[-1.7,.85],[-1.21,.875],[-.6,.829],[0,.812],[.64,.818],[1.29,.884],[1.74,.876],[2.18,.796]]);
const belt=curve([[-2.18,.354],[-2.03,.446],[-1.72,.603],[-1.24,.704],[-1,.692],[-.67,.614],[-.31,.59],[.19,.606],[.63,.655],[.97,.72],[1.35,.765],[1.73,.725],[2.18,.588]]);
const deck=curve([[-2.18,.313],[-1.94,.398],[-1.57,.463],[-1.22,.505],[-.87,.551],[-.54,.575],[.35,.595],[.79,.669],[1.27,.685],[1.72,.678],[2.18,.581]]);
const girth=curve([[-2.18,.277],[-2.04,.219],[-1.73,.153],[-1.55,.148],[-.85,.151],[.8,.151],[1.71,.178],[2.18,.255]]);
const skin=(x,u,dy=0)=>{const v=Math.abs(u);let d=deck(x),h=belt(x),rise=(h-d)*Math.sin(Math.PI*.54*v)**3+.034*Math.sin(v*Math.PI);let xx=x+.132*v**3*Math.exp(-(x+2.18)*4)-.052*v**3*Math.exp((x-2.18)*4);return[xx,d+rise+dy,u*w(x)]};
const wheels=[-1.22,1.28],hub=.315,rim=.315,arch=.354;
const bottom=x=>Math.max(girth(x),...wheels.map(c=>Math.abs(c-x)<arch?hub+Math.sqrt(Math.max(0,arch*arch-(c-x)**2)):girth(x)));
const side=(x,v,s=1,off=0)=>{const a=skin(x,s),y=lerp(bottom(x),a[1],v);return[a[0],y,s*(w(x)-.051*(1-clamp((y-.135)/(a[1]-.135),0,1))-.012*Math.sin(Math.PI*v)+off)]};
const edge=(x,y,s=1,off=.004)=>[x,y,s*(w(x)-.052*(1-clamp((y-.137)/(belt(x)-.137),0,1))+off)];
const palette={shadow:'#100f12',black:'#0b0c0f',body:'#30272b',mesh:'#8a727a',ash:'#c0b2b5',sil:'#e4d9d9',ice:'#fff3e8',ruby:'#ec3347',ember:'#a83146',blood:'#762338',gray:'#7c7079'};
const shapes=[];function add(poly,opt={}){shapes.push({poly,fill:'none',stroke:'none',width:1,opacity:1,closed:false,...opt})}
const line=(pts,stroke,width=1,opacity=1)=>add([pts],{stroke,width,opacity}),multi=(pts,stroke,width=1,opacity=1)=>add(pts,{stroke,width,opacity}),fill=(pts,color,stroke='none',width=1)=>add([pts],{closed:true,fill:color,stroke,width});
const cir=(cx,y,z,r)=>strip(48,t=>[cx+Math.cos(t*T)*r,y+Math.sin(t*T)*r,z]);
function wheel(c,s,near){
  // A thick period sidewall, softly dished cast centre with rectangular windows,
  // and a separate polished three-ear centre lock, in the same model space as the body.
  const r=rim,z0=s*(w(c)-r*.046),lipZ=z0+s*r*.035,dishZ=z0+s*r*.012,capZ=z0+s*r*.10;
  const pt=(rr,a,z=lipZ)=>[c+r*rr*Math.cos(a),hub+r*rr*Math.sin(a),z];
  const ring=(rr,z=lipZ)=>strip(42,t=>pt(rr,t*T,z));
  const silver=near?'#d5d0d0':'#666169',dark=near?'#555055':'#332f36',shine=near?'#f1e9e6':'#847f85';
  fill(ring(1,z0-s*.10),'#19171b');
  fill(ring(.995,z0),'#141318',near?'#8b8289':'#4e454c',.97);
  line(ring(.936,z0+s*r*.018),near?'#665f66':'#413b40',.68,.82);
  line(ring(.727,lipZ),near?'#5f595f':'#353138',.73,.94);
  fill(ring(.633,lipZ),dark,silver,1.26);
  line(ring(.610,lipZ),shine,1.08,.96);
  fill(ring(.563,dishZ),near?'#ada4a4':'#635d63',dark,.78);
  line(ring(.522,dishZ),near?'#837b80':'#514b52',.73,.88);
  const slot=(a,rr,aa,z)=>pt(rr,a+aa,z);
  for(let k=0;k<12;k++){
    const a=(k+.29)*T/12,inner=.315,outer=.51;
    // The end nearer the outer lip is wider; bevels keep these openings cast, not spokes.
    const spec=[[inner,-.104],[inner+.022,-.133],[outer-.032,-.166],[outer,-.133],
      [outer,.128],[outer-.027,.153],[inner+.021,.128],[inner,.101]];
    fill(spec.map(([rr,aa])=>slot(a,rr,aa,dishZ)),'#27252a',near?'#726a70':'#484149',.43);
    line([[inner,.097],[inner+.025,.127],[outer-.032,.157],[outer,.124]].map(([rr,aa])=>slot(a,rr,aa,dishZ)),shine,.76,.94);
  }
  fill(ring(.279,dishZ+s*r*.015),near?'#aaa1a1':'#646068','#80767b',.77);
  line(ring(.238,capZ),shine,.75,.9);
  fill(ring(.156,capZ),'#655e63',silver,.82);
  for(let k=0;k<3;k++){
    const a=k*T/3+.22,ref=[[.094,-.36],[.177,-.23],[.299,-.33],[.334,-.27],[.317,-.12],[.214,.044],[.135,.18],[.095,.28]];
    fill(ref.map(([rr,aa])=>pt(rr,a+aa,capZ)),near?'#b9aeb0':'#70656b',dark,.66);
    line([[.122,.12],[.224,-.005],[.306,-.18]].map(([rr,aa])=>pt(rr,a+aa,capZ)),shine,.93,.96);
  }
  fill(ring(.105,capZ+s*r*.026),near?'#d6cbcb':'#847980',shine,.69);
  line(ring(.073,capZ+s*r*.027),dark,.62);
}

wheels.forEach(x=>wheel(x,-1,false));
const xgrid=strip(120,t=>lerp(-2.18,2.18,t));const sides=s=>xgrid.map(x=>skin(x,s)).concat(xgrid.slice().reverse().map(x=>side(x,0,s)));
fill([[-2.05,.19,-.62],[1.99,.15,-.72],[2.13,.2,.7],[-2.10,.14,.64]],'#131114');
fill(sides(-1),'#231e24');
const surfaceGrid=strip(54,t=>lerp(-2.18,2.18,t));
for(let i=0;i<18;i++){const u=-1+2*i/18,v=u+2/18,br=Math.round(28+14*Math.abs(u)+12*Math.exp(-((Math.abs(u)-.62)**2)/.018));fill([...surfaceGrid.map(x=>skin(x,u)),...surfaceGrid.slice().reverse().map(x=>skin(x,v))],`rgb(${br+5},${br},${br+3})`)}
for(let i=0;i<=28;i++){const u=-1+i/14;line(surfaceGrid.map(x=>skin(x,u,.002)),i%7===0?palette.ash:palette.mesh,i%7===0?1.0:.68,i%7===0?.87:.61)}
multi(strip(40,t=>lerp(-2.16,2.17,t)).map(x=>strip(35,t=>skin(x,lerp(-1,1,t),.004))),palette.ash,.66,.52);
for(const s of [-1,1]){line(surfaceGrid.map(x=>skin(x,s,.006)),palette.sil,1.6);line(strip(38,t=>skin(lerp(-2.03,-.74,t),s*(.66+.11*Math.sin(t*2.65)),.006)),palette.sil,1.28,.85)}
// Twin rectangular grids on the top of the front clamshell, ahead of the windscreen.
for(const s of [-1,1]){const vent=(x,z)=>skin(x,s*z,.012);fill([vent(-1.42,.155),vent(-1.39,.36),vent(-.91,.375),vent(-.95,.164)],'#15151a','#9b858a',.95);
for(let i=0;i<9;i++){let x=-1.369+i*.05;line([vent(x,.179),vent(x+.015,.347)],palette.ash,1,.84)}}
// Separate low, rounded glasshouse and rear louvered fastback, leaving the low front uncluttered.
const topY=curve([[-.92,.573],[-.80,.674],[-.54,.886],[-.29,1.031],[-.09,1.073],[.20,1.088],[.40,1.082],[.62,1.055],[.82,.996],[1.17,.876],[1.55,.748],[1.75,.686]]);
const topW=curve([[-.92,.713],[-.74,.67],[-.39,.607],[-.15,.591],[.33,.599],[.62,.61],[1.38,.562],[1.75,.54]]);
const glassBase=curve([[-.92,.584],[-.47,.617],[0,.626],[.41,.655],[.76,.692],[1.14,.711],[1.75,.697]]);
const cw=x=>Math.min(w(x)-.056,.792);
const canopy=(x,u,dy=0)=>{const ua=Math.abs(u),wid=cw(x),z=u*wid,slope=topW(x)/wid;const q=clamp((ua-slope)/(1-slope),0,1),blend=Math.pow(q,.83);return [x,lerp(topY(x)-.033*ua**2,glassBase(x),blend)+dy,z]};
const foil=(f,n=34)=>strip(n,t=>f(t));const upper=strip(46,t=>lerp(-.92,1.75,t));
for(let k=0;k<14;k++){let a=-1+k/7,b=a+1/7;const val=Math.round(34+9*(1-Math.abs(a)));fill([...upper.map(x=>canopy(x,a)),...upper.slice().reverse().map(x=>canopy(x,b))],`rgb(${val+3},${val},${val+3})`);}
const panel=(xa,xb,ua,ub,clr,trace)=>{fill([...foil(t=>canopy(lerp(xa,xb,t),ua)),...foil(t=>canopy(xb,lerp(ua,ub,t))),...foil(t=>canopy(lerp(xb,xa,t),ub)),...foil(t=>canopy(xa,lerp(ub,ua,t)))],clr,trace,1.26)};
panel(-.889,-.257,-.947,.947,'#22242b','#c6b8bb');
for(const s of [-1,1]){const points=[[-.823,.982],[-.473,.852],[-.203,.791],[.11,.791],[.528,.806],[.675,.847],[.66,.984],[-.55,.985],[-.823,.982]];fill(points.map(([x,u])=>canopy(x,s*u,.006)),'#191a20','#d8c9c8',1.25);
line([canopy(-.444,s*.951,.008),canopy(-.464,s*.889,.008),canopy(-.459,s*.85,.008)],palette.gray,.9);
const sideIntake=[canopy(.56,s*.802),canopy(.75,s*.849),canopy(.754,s*.985),canopy(.499,s*.982),canopy(.508,s*.86)];fill(sideIntake,'#101013','#a99a9d',1);
for(let j=0;j<7;j++){const y=j/6;line([canopy(.53-.008*y,s*(.838+.139*y),.015),canopy(.724+.01*y,s*(.858+.112*y),.015)],'#c4b7b5',1.08,.95);}
line(upper.map(x=>canopy(x,s*.80,.004)),palette.sil,1.25,.85)}
for(let k=-8;k<=8;k++){let u=k*.092;line(upper.map(x=>canopy(x,u,.006)),k%3===0?palette.ash:palette.mesh,.65,k%3===0?.58:.37)}
for(let x=-.83;x<.68;x+=.13){line(foil(t=>canopy(x,lerp(-.96,.96,t),.006)),palette.ash,.66,.44)}
// Slatted rear engine cover framed in chrome, not a modern glass hatch or wing.
panel(.725,1.70,-.772,.772,'#1c1a1f','#b4a6ab');
for(let i=0;i<11;i++){const x=.75+i*.088;const q=foil(t=>canopy(x,lerp(-.766,.766,t),.016),24);const k=foil(t=>canopy(x+.044,lerp(.766,-.766,t),.012),24);fill(q.concat(k),'#30292d');line(q,palette.ash,1.48,.92)}
fill(sides(1),'#31262b');
for(let i=1;i<8;i++){const v=i/8;line(xgrid.map(x=>side(x,v,1,.002)),i===6?palette.ash:palette.mesh,i===6?1.1:.69,i===6?.82:.53)}
multi(strip(45,t=>lerp(-2.16,2.15,t)).map(x=>strip(12,t=>side(x,t,1,.002))),palette.mesh,.6,.54);
line(xgrid.map(x=>skin(x,1,.006)),palette.sil,1.6,.95);
for(const c of wheels){const ring=(r,extra)=>strip(54,t=>edge(c+Math.cos(t*Math.PI)*r,hub+Math.sin(t*Math.PI)*r,1,extra));line(ring(arch,.009),palette.black,4,.98);line(ring(arch+.005,.011),palette.sil,1.6,.98)}
// Wide metallic lower sill / rocker trim and a fine roof-to-sill curved door seam.
const rocker=pts=>pts.map(([x,y])=>edge(x,y,1,.011));
fill(rocker([[-.88,.18],[-.68,.16],[.84,.16],[.93,.188],[.92,.265],[-.88,.249]]),'#51474b',palette.ash,1);
line(rocker([[-.88,.246],[-.16,.239],[.88,.254]]),palette.sil,1.4);line(rocker([[-.87,.178],[-.53,.163],[.83,.171],[.92,.188]]),palette.ruby,1.35,.90);
const doorpoints=[[-.88,.603],[-.817,.546],[-.788,.439],[-.758,.322],[-.687,.27],[-.524,.25],[.35,.248],[.482,.266],[.543,.32],[.592,.481],[.645,.638]];
line(rocker(doorpoints),palette.black,3.35);line(rocker(doorpoints),palette.ash,1.00,.93);
line(rocker([[.698,.646],[.847,.667],[1.00,.698]]),palette.ember,1.03,.90);
wheels.forEach(x=>wheel(x,1,true));
// Thin low oval mouth, guards and chrome surround. Nothing like modern splitters or blade lamps.
const fascia=(ang,r)=>{const z=.689*r*Math.cos(ang),y=.324+.094*r*Math.sin(ang);let x=-2.183+.122*(Math.abs(z)/.689)**3;return[x,y,z]};
const loop=(r,n=60)=>strip(n,t=>fascia(t*T,r));
fill(loop(1.05),'#31292b','#cfc0bf',1.3);fill(loop(.88),'#111115','#998a8c',1.1);
for(const v of [-.48,-.15,.2,.52]){const bound=Math.sqrt(1-v*v);line(strip(25,t=>{let z=lerp(-bound,bound,t)*.627;return[-2.183+.122*(Math.abs(z)/.689)**3,.324+.080*v,z]}),palette.gray,.90,.84)}
line(strip(34,t=>{let z=lerp(-.52,.52,t);return[-2.182+.10*Math.abs(z/.68)**3,.220+.014*(z/.52)**2,z]}),palette.ruby,1,.75);
// Round glass headlamps on inclined pads, chrome rings and comb 'eyelashes' above and below.
for(const s of [-1,1]){
const eye=(q,r,dy=0)=>{let x=-1.82+.157*Math.cos(q)*r;let z=s*(.555+.122*Math.sin(q)*r);let p=skin(x,z/w(x),.011+dy);p[1]+=.027*(1+Math.cos(q)*r);return p};
const eyeLoop=(r,dy,n=48)=>strip(n,t=>eye(t*T,r,dy));
fill(eyeLoop(1.12,.007),'#15141a','#a39a9b',1.13);
const lash=[];for(let i=-7;i<=7;i++){let a=i/7*.88,b=Math.sqrt(Math.max(0,1-a*a));for(const sign of [-1,1]){const theta=Math.atan2(a,sign*b),to=lerp(1.06,1.43,b);lash.push([eye(theta,1.03,.014),eye(theta,to,.015)])}}multi(lash,'#ddd0c8',1.15,.96);
fill(eyeLoop(.90,.016),'#c8bcac',palette.ice,1.65);fill(eyeLoop(.76,.019),'#79777b','#d9d1c8',1.14);line(eyeLoop(.67,.021),'#d4c7be',1.0,.9);
for(let i=-3;i<=3;i++){const a=i/4,b=Math.sqrt(1-a*a),ref=[];for(let k=0;k<=8;k++){let b1=lerp(-b,b,k/8);ref.push(eye(Math.atan2(a,b1),Math.hypot(a,b1)*.66,.024));}line(ref,'#d9d2cb',.65,.83);}
line(strip(12,t=>eye(lerp(2.5,4,t),.68,.028)),palette.ice,1.65,.95);
}
// The classic clamshell cut, a small period indicator, and an unbadged interpretation in filaments.
line(strip(36,t=>skin(-.858+.024*Math.cos(t*Math.PI*2),lerp(-.92,.92,t),.01)),'#b2a5a5',1,.8);
line([edge(-1.962,.406),edge(-1.888,.427)],'#e0a5a1',2,.95);

const project=(angle,elev)=>{let a=Math.cos(angle),b=Math.sin(angle),c=Math.cos(elev),d=Math.sin(elev);return ([x,y,z])=>{const depth=(-x*b+z*a),vert=y-.49,fac=127*10.5/(10.5-depth*c-vert*d);return[(354+(x*a+z*b)*fac),(223+(-vert*c+depth*d)*fac)]}};
function coords(s,pr){let out='';for(const pts of s.poly){for(let i=0;i<pts.length;i++){const p=pr(pts[i]);out+=(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)}if(s.closed)out+='Z'}return out}
const angle0=.645,elev0=.255;
function body(pr){return shapes.map(s=>'<path d="'+coords(s,pr)+'" fill="'+s.fill+'" stroke="'+s.stroke+'" stroke-width="'+s.width+'" opacity="'+s.opacity+'" stroke-linejoin="round" stroke-linecap="round"/>').join('')}
if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports={body:()=>body(project(angle0,elev0)),bodyAt:(angle,elev)=>body(project(angle,elev)),angle0,elev0,shapes:shapes.length};return;}
document.querySelectorAll('[data-filament-car]').forEach(box=>{
const svg=box.querySelector('[data-car-paths]'),layers=Array.from(svg.children);if(layers.length!==shapes.length)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');let on=false,raf=0,clock=0,last=0,px=0,py=0,hx=0,hy=0;
function paint(angle,elev){const pr=project(angle,elev);for(let i=0;i<shapes.length;i++)layers[i].setAttribute('d',coords(shapes[i],pr))}
function frame(now){
 if(!on||document.hidden||reduce.matches||document.documentElement.dataset.motion==='paused'){raf=0;return}
 if(last===0)last=now;if(now-last>=1000/24){const dt=Math.min(.14,(now-last)/1000);last=now;clock+=dt;hx+=(px-hx)*.09;hy+=(py-hy)*.09;paint(angle0+.19*Math.sin(clock*.54)+hx*.14,elev0+.026*Math.sin(clock*.63)+hy*.036)}
 raf=requestAnimationFrame(frame);
}
function sync(){if(raf){cancelAnimationFrame(raf);raf=0}last=0;if(reduce.matches){paint(angle0,elev0);return}if(on&&!document.hidden&&document.documentElement.dataset.motion!=='paused')raf=requestAnimationFrame(frame)}
if('IntersectionObserver'in window){new IntersectionObserver(e=>{on=e[0].isIntersecting;sync()},{rootMargin:'35px'}).observe(box)}else{on=true;sync()}
box.addEventListener('pointermove',e=>{if(coarse.matches||reduce.matches)return;let b=box.getBoundingClientRect();px=clamp(2*(e.clientX-b.left)/b.width-1,-1,1);py=clamp(2*(e.clientY-b.top)/b.height-1,-1,1)},{passive:true});box.addEventListener('pointerleave',()=>{px=py=0},{passive:true});document.addEventListener('visibilitychange',sync);document.addEventListener('miura:motion',sync);window.addEventListener('miura:motion',sync);reduce.addEventListener?.('change',sync);
});
})();
