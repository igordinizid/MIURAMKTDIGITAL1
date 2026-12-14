/* MIURA / marca em filamentos. Cropspace: public/assets/simbolo.svg, 620 × 330.
   Edge positions measured from the high-resolution embedded original; four separate
   face strips preserve the central V, both lower wings and the red keyed terminal. */
(() => {
  'use strict';
  const boot = () => {
    const hosts = [...document.querySelectorAll('[data-m-emblem]')];
    if (!hosts.length) return;
    const tau=Math.PI*2, spinPeriod=5.0, reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    const strips = [
      { a:[[50,30],[154,30],[313,169],[473,30],[542,30]], b:[[50,73],[127,74],[313,230],[447,114],[496,72]], z:7 },
      { a:[[50,114],[136,114],[263,224]], b:[[50,154],[113,155],[263,281]], z:5 },
      { a:[[365,225],[493,114],[582,114]], b:[[365,280],[513,154],[582,154]], z:5 },
      { a:[[548,31],[583,31]], b:[[503,72],[582,72]], red:true,z:8 }
    ];
    const sin=Math.sin,cos=Math.cos,abs=Math.abs,mix=(a,b,t)=>a+(b-a)*t;
    const bounded=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
    // Precompute model-space geometry once, including bridge seams where the strips fold.
    for(const s of strips){
      s.cum=[0];for(let i=1;i<s.a.length;i++)s.cum.push(s.cum[i-1]+(Math.hypot(s.a[i][0]-s.a[i-1][0],s.a[i][1]-s.a[i-1][1])+Math.hypot(s.b[i][0]-s.b[i-1][0],s.b[i][1]-s.b[i-1][1]))*.5);
      s.len=s.cum[s.cum.length-1];
      s.perimeter=s.a.concat(s.b.slice().reverse());
    }
    function point(s,d,v){
      const len=bounded(d,0,s.len);
      let i=1;while(i<s.cum.length-1 && len>s.cum[i])i++;
      const t=(len-s.cum[i-1])/(s.cum[i]-s.cum[i-1]);
      const a=s.a[i-1],b=s.a[i],c=s.b[i-1],e=s.b[i];
      const curved=sin(Math.PI*v);
      return [mix(mix(a[0],b[0],t),mix(c[0],e[0],t),v),mix(mix(a[1],b[1],t),mix(c[1],e[1],t),v),s.z+curved*(s.red?3.1:5.7)];
    }
    // Avoid model-space interpolation jumping across the precise silhouette vertices.
    for(const s of strips){
      s.fibres=[];s.wefts=[];const rows=s.red?19:23;
      for(let j=1;j<rows;j++){
        const v=j/rows;
        const points=s.cum.map(d=>point(s,d,v));
        s.fibres.push({v,points});
      }
      for(let d=0;d<s.len;d+=6.2){
        const samples=[];
        for(let j=0;j<=8;j++){
          const v=j/8;
          samples.push(point(s, d + (v-.5)*15 + 2*sin(v*Math.PI),v));
        }
        s.wefts.push({d,points:samples});
      }
    }
    const models=[],overt=()=>document.documentElement.dataset.motion==='paused'||reduce.matches;
    let time=0, frameId=0, last=0;
    function trace(c,pts,close=false){
      c.beginPath();for(let i=0;i<pts.length;i++)if(i)c.lineTo(pts[i][0],pts[i][1]);else c.moveTo(pts[i][0],pts[i][1]);
      if(close)c.closePath();
    }
    function stroke(c,pts,color,width,closed=false){trace(c,pts,closed);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
    function draw(n){
      const {w,h,c}=n;if(!w||!h)return;
      c.clearRect(0,0,w,h);
      const t=reduce.matches?0:time, scale=Math.min(w/750,h/430);
      // One full physical revolution in five seconds; ease very slightly through the
      // face-on views. Both faces are clad in brushed fibres, joined by a fluted rim.
      const phase=tau*t/spinPeriod;
      const yaw=-.205+phase-.17*sin(phase*2), pitch=-.105+.038*cos(t*.62), roll=-.046+.021*sin(t*.58);
      const sy=sin(yaw),qy=cos(yaw),sp=sin(pitch),qp=cos(pitch),sr=sin(roll),qr=cos(roll);
      const cx=w*.5+(n.travel&&!reduce.matches?w*.044*sin(.79*t):0),cy=h*.505;
      const facing=qy*qp>=0?1:-1;
      const project=(x,y,z=0)=>{
        x-=317; y-=157;
        const X=x*qy+z*sy,Z=-x*sy+z*qy,Y=y*qp-Z*sp,depth=y*sp+Z*qp;
        const f=scale*1450/(1450-depth);
        return [cx+(X*qr-Y*sr)*f,cy+(X*sr+Y*qr)*f];
      };
      const shellPoint=(x,y,z)=>project(x,y,z);
      // Always paint the near face last. At the reverse of the rotation this is
      // the actual back surface, rather than the mirrored near face on top of a wall.
      const lift=(pts,z)=>pts.map(p=>shellPoint(p[0],p[1],facing*((z??p[2])+9)));
      const glow=c.createRadialGradient(cx,cy+2*scale,0,cx,cy,340*scale);
      glow.addColorStop(0,'rgba(180,26,40,.12)');glow.addColorStop(.6,'rgba(157,33,45,.058)');glow.addColorStop(1,'rgba(116,16,31,0)');c.fillStyle=glow;c.fillRect(0,0,w,h);
      c.lineCap='round';c.lineJoin='round';
      // Draw a subdued orbit in two partial arcs, entirely behind the sculpture.
      for(let r=0;r<3;r++){
        const a=.17+r*1.87+t*.24;
        const pts=[];
        for(let j=0;j<=49;j++){
          const q=a+j/49*(r===1?1.92:1.33),x=315+(320-r*3)*cos(q),y=159+(134+r*3)*sin(q)+27*cos(q);
          pts.push([cx+(x-317)*scale,cy+(y-157)*scale]);
        }
        stroke(c,pts,r===1?'rgba(195,91,100,.17)':'rgba(189,115,123,.21)',Math.max(.55,scale*.64));
        const e=pts[r%2?0:48];c.beginPath();c.arc(e[0],e[1],Math.max(.75,scale*1.55),0,tau);c.fillStyle='rgba(225,127,133,.64)';c.fill();
      }
      // Fine lines resolve into each wing like light being gathered by the metal.
      for(let side=0;side<2;side++){
        const dir=side?1:-1,bx=side?581:50;
        for(let j=0;j<8;j++){
          const endY=31+j*5.6;
          const p0=project(bx+dir*118,endY+(side?-26:22)+j*.65,-23);
          const p1=project(bx+dir*79,endY+(side?-34:29),-10);
          const p2=project(bx+dir*32,endY+5,4);
          const p3=project(bx,endY,6);
          const metal=c.createLinearGradient(p0[0],p0[1],p3[0],p3[1]);
          metal.addColorStop(0,'rgba(205,66,75,0)');metal.addColorStop(.6,'rgba(190,56,72,.21)');metal.addColorStop(1,'rgba(227,128,132,.46)');
          c.beginPath();c.moveTo(...p0);c.bezierCurveTo(...p1,...p2,...p3);c.strokeStyle=metal;c.lineWidth=Math.max(.48,.65*scale);c.stroke();
        }
      }
      const filWidth=Math.max(.43,scale*.79),borderWidth=Math.max(.65,scale*.94);
      // Far pieces first when the camera sees the wings overlap at grazing angles.
      const ordered=strips.map(s=>{
        const depth=s.perimeter.reduce((sum,p)=>sum+(p[1]-157)*sp-(p[0]-317)*sy*qp,0)/s.perimeter.length;
        return {s,depth};
      }).sort((a,b)=>a.depth-b.depth);
      for(const {s} of ordered){
        const depth=18+s.z, face=s.z;
        const bottom=lift(s.perimeter,-depth),top=lift(s.perimeter,face);
        // The source has a dark bevel under the face. A continuous side wall retains those gaps.
        for(let j=0;j<top.length;j++){
          const k=(j+1)%top.length,vec=s.perimeter[k][0]-s.perimeter[j][0];
          trace(c,[bottom[j],bottom[k],top[k],top[j]],true);c.fillStyle=vec<0?'#2a1822':'#602131';c.fill();
        }
        for(let layer=0;layer<8;layer++)stroke(c,lift(s.perimeter,mix(-depth,face,layer/8)),layer===0?'#df5d68':'rgba(221,91,103,.62)',Math.max(.44,.61*scale),true);
        for(let j=0;j<s.perimeter.length;j++){
          const k=(j+1)%top.length,a=s.perimeter[j],b=s.perimeter[k],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
          for(let d=3;d<len;d+=6.5){
            const u=d/len,x=mix(a[0],b[0],u),y=mix(a[1],b[1],u);
            stroke(c,[shellPoint(x,y,(9-depth)*facing),shellPoint(x,y,(9+s.z)*facing)],'rgba(219,98,102,.42)',Math.max(.42,.55*scale));
          }
        }
        // Gradient follows each piece across the frame, retaining polished silver and its red tip.
        const minX=Math.min(...top.map(p=>p[0])),maxX=Math.max(...top.map(p=>p[0])),minY=Math.min(...top.map(p=>p[1])),maxY=Math.max(...top.map(p=>p[1]));
        const g=c.createLinearGradient(minX,minY,maxX,maxY);
        const stops=s.red?[[0,'#6d0b19'],[.44,'#fb3b45'],[.61,'#ad1525'],[1,'#650918']]:[[0,'#79808a'],[.21,'#282a34'],[.43,'#712231'],[.64,'#393942'],[.85,'#78747e'],[1,'#a73342']];
        for(const [f,col] of stops)g.addColorStop(f,col);trace(c,top,true);c.fillStyle=g;c.fill();
        // Surface currents are anchored to the measured silhouette, never generic ribbons.
        for(let i=0;i<s.wefts.length;i++){
          const e=s.wefts[i],flare=Math.pow(Math.max(0,cos(e.d*.022-t*.93)),5);
          stroke(c,lift(e.points),s.red?'rgba(255,174,161,.44)':'rgba(242,188,192,'+(.16+flare*.23)+')',Math.max(.45,scale*.53));
        }
        for(let i=0;i<s.fibres.length;i++){
          const e=s.fibres[i];
          const pts=lift(e.points),grad=c.createLinearGradient(minX,minY,maxX,maxY);
          const phase=e.v,sw=.5+.5*sin(phase*7.5+t*.37);
          if (s.red) {
            grad.addColorStop(0,'rgba(255,51,62,.86)');grad.addColorStop(.57,'rgba(255,188,170,.91)');grad.addColorStop(1,'rgba(255,87,86,.82)');
          }else{
            const o=.59+.35*sw;const hot=.61+.07*sin(t*.25+phase*1.4);
            grad.addColorStop(0,'rgba(236,224,225,'+o+')');grad.addColorStop(.24,'rgba(186,171,185,.83)');
            grad.addColorStop(.42,'rgba(251,81,97,'+(.75+.2*sw)+')');grad.addColorStop(hot,'rgba(241,233,238,'+o+')');
            grad.addColorStop(.84,'rgba(211,202,215,.89)');grad.addColorStop(1,'rgba(255,110,129,'+o+')');
          }
          stroke(c,pts,grad,filWidth*(i%6===0?1.23:.88));
        }
        stroke(c,top,s.red?'#ff4c51':'#dd9fa2',borderWidth,true);
        stroke(c,lift(s.a,s.z+.25),s.red?'#ffa49b':'#ede8ec',Math.max(.65,1.12*scale));
        // Light beads travel along actual fibres; fixed reduced-motion rendering needs no RAF.
        for(let j=0;j<(s.red?2:5);j++){
          const u=(j*.214+t*.037+(s===strips[2]?.16:0))%1;
          const v=.14+(j*3%13)/18;
          const pt=point(s,s.len*u,v),p=project(pt[0],pt[1],(pt[2]+9)*facing);
          c.beginPath();c.arc(...p,Math.max(1.55,scale*3.15),0,tau);c.fillStyle='rgba(255,122,125,.15)';c.fill();
          c.beginPath();c.arc(...p,Math.max(.65,scale*1.13),0,tau);c.fillStyle='#ffe8dc';c.fill();
        }
      }
    }
    function size(n){
      const r=n.host.getBoundingClientRect(); if(r.width<=0||r.height<=0)return;
      n.w=r.width;n.h=r.height;
      const dpr=Math.min(1.8,window.devicePixelRatio||1);
      n.canvas.width=Math.round(n.w*dpr);n.canvas.height=Math.round(n.h*dpr);
      n.c.setTransform(n.canvas.width/n.w,0,0,n.canvas.height/n.h,0,0);draw(n);
      n.host.classList.add('m-ready');
    }
    for(const host of hosts){
      if(host.querySelector('canvas.miura-m-emblem'))continue;
      const canvas=document.createElement('canvas');canvas.className='miura-m-emblem';canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;';
      let c;try{c=canvas.getContext('2d');}catch(_){} if(!c)continue;
      if(getComputedStyle(host).position==='static')host.style.position='relative';
      host.prepend(canvas);const n={host,canvas,c,w:0,h:0,visible:true,travel:host.hasAttribute('data-emblem-travel')};models.push(n);size(n);
    }
    function tick(now){frameId=0;if(overt()||document.hidden||!models.some(n=>n.visible)){last=0;return}
      if(!last||now-last>=1000/30-1){
        if(last)time+=Math.min(.1,(now-last)/1000);last=now;for(const n of models)if(n.visible)draw(n);
      }queue();
    }
    function queue(){if(!frameId&&!overt()&&!document.hidden&&models.some(n=>n.visible))frameId=requestAnimationFrame(tick)}
    function change(){if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0;queue()}
    if(!models.length)return;
    if('ResizeObserver' in window){
      const ro=new ResizeObserver(items=>items.forEach(e=>{const n=models.find(x=>e.target===x.host);if(n)size(n)}));models.forEach(n=>ro.observe(n.host));
    }else window.addEventListener('resize',()=>models.forEach(size),{passive:true});
    if('IntersectionObserver' in window){const io=new IntersectionObserver(items=>{
      for(const e of items){const n=models.find(x=>e.target===x.host);if(n)n.visible=e.isIntersecting}change();
    });models.forEach(n=>io.observe(n.host))}
    new MutationObserver(change).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
    document.addEventListener('visibilitychange',change);
    function reducedChange(){for(const n of models)draw(n);change()}
    if(reduce.addEventListener)reduce.addEventListener('change',reducedChange);else if(reduce.addListener)reduce.addListener(reducedChange);
    queue();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
