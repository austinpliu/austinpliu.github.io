/* flora.js
 * Plants in the side margins of each section, moving in a shared wind.
 * Some are drawn like botanical plates (ink line and a light wash), some are shaded to look more natural.
 * Also lets the butterflies land on the flowers and the frogs hop onto the lily pads.
 * Only shows from 1180px wide, where the side margins exist, and stays out of the text column.
 */
(function(){
  'use strict';
  var NS='http://www.w3.org/2000/svg', PI=Math.PI, DEG=180/PI;
  var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  var INK='#3e4a3b', WASH='rgba(124,156,100,.30)';

  function rng(seed){ return function(){ seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function E(tag,a,p){ var e=document.createElementNS(NS,tag); if(a) for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }
  function n1(v){ return Math.round(v*10)/10; }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }

  /* ---------- wind: a steady breeze with gusts that travel across the page ---------- */
  function wind(t,x){
    var a=Math.sin(t*.41+x*.0023)*.55+Math.sin(t*1.07+x*.0051+1.3)*.25+Math.sin(t*.19+.7)*.2;
    var g=Math.sin(t*.27-x*.0018); g=g>0?g*g*g:0;
    return .25+.45*a+1.1*g;
  }

  /* ---------- gradients for the natural-looking plants ---------- */
  var uid=0;
  function defs(svg){
    var id='fl'+(uid++)+'-', d=E('defs',null,svg);
    function lin(n,stops,x2,y2){ var g=E('linearGradient',{id:id+n,x1:0,y1:0,x2:x2,y2:y2},d); stops.forEach(function(s){ E('stop',{offset:s[0],'stop-color':s[1]},g); }); }
    function rad(n,stops){ var g=E('radialGradient',{id:id+n,cx:.42,cy:.4,r:.66},d); stops.forEach(function(s){ E('stop',{offset:s[0],'stop-color':s[1]},g); }); }
    lin('leaf',[[0,'#A2BC88'],[.5,'#7A9A66'],[1,'#4C7045']],0,1);
    lin('blade',[[0,'#B4C697'],[1,'#5B7B4F']],1,0);
    lin('lav',[[0,'#B6A8D8'],[1,'#6A5A9B']],0,1);
    lin('petal',[[0,'#E3DDCE'],[.35,'#FBFAF5'],[1,'#FFFFFF']],1,0);
    lin('seed',[[0,'#D9C99A'],[1,'#A88F5C']],0,1);
    lin('mon',[[0,'#5F8C5A'],[.6,'#3F6B47'],[1,'#2C5236']],0,1);
    lin('pothos',[[0,'#8DB26A'],[1,'#4D7A3E']],0,1);
    lin('orch',[[0,'#FFFFFF'],[1,'#F1D3E3']],1,0);
    lin('ban',[[0,'#9DBB74'],[1,'#5E8448']],0,1);
    lin('cal',[[0,'#A9C08C'],[1,'#6F8C5E']],0,1);
    lin('brom',[[0,'#7FA060'],[.75,'#5B7F4A'],[1,'#B85A7A']],1,0);
    lin('pink',[[0,'#FBE3EC'],[1,'#E58AAE']],1,0);
    lin('coral',[[0,'#FBD9CF'],[1,'#E2725F']],1,0);
    lin('bop',[[0,'#F7C064'],[1,'#E8792F']],1,0);
    lin('lotus',[[0,'#FBEFF1'],[.55,'#F2C3CF'],[1,'#DE8AA2']],1,0);
    rad('disc',[[0,'#F6D66C'],[1,'#CF8F28']]);
    rad('pad',[[0,'#9BB980'],[.7,'#648C55'],[1,'#4B7041']]);
    return function(n){ return 'url(#'+id+n+')'; };
  }

  /* ---------- shapes, all drawn pointing along +x from the point where they attach ---------- */
  function leafD(L,w){ return 'M0 0C'+n1(L*.22)+' '+n1(-w)+' '+n1(L*.62)+' '+n1(-w*.92)+' '+n1(L)+' 0C'+n1(L*.62)+' '+n1(w*.92)+' '+n1(L*.22)+' '+n1(w)+' 0 0Z'; }
  function leafB(p,L,w,veins){
    var g=E('g',null,p);
    E('path',{d:leafD(L,w),fill:WASH,stroke:INK,'stroke-width':.8,'stroke-linejoin':'round'},g);
    var v='M0 0Q'+n1(L*.5)+' '+n1(-w*.06)+' '+n1(L*.93)+' 0';
    if(veins!==false) for(var k=1;k<=4;k++){ var x=L*k/5.3, h=w*.62*(1-k/6); v+='M'+n1(x)+' 0L'+n1(x+L*.13)+' '+n1(-h)+'M'+n1(x)+' 0L'+n1(x+L*.13)+' '+n1(h); }
    E('path',{d:v,fill:'none',stroke:INK,'stroke-width':.5,opacity:.7,'stroke-linecap':'round'},g);
    return g;
  }
  function leafR(p,L,w,U){
    var g=E('g',null,p);
    E('path',{d:leafD(L,w),fill:U('leaf')},g);
    var v='M0 0Q'+n1(L*.5)+' '+n1(-w*.06)+' '+n1(L*.95)+' 0';
    E('path',{d:v,fill:'none',stroke:'rgba(236,242,214,.5)','stroke-width':.7,'stroke-linecap':'round'},g);
    var s=''; for(var k=1;k<=4;k++){ var x=L*k/5.3, h=w*.55*(1-k/6); s+='M'+n1(x)+' 0Q'+n1(x+L*.05)+' '+n1(-h*.4)+' '+n1(x+L*.12)+' '+n1(-h); }
    E('path',{d:s,fill:'none',stroke:'rgba(236,242,214,.25)','stroke-width':.5},g);
    return g;
  }
  function pinna(p,L){            // one fern leaflet, lightly lobed, botanical
    var w=L*.2, d='M0 0', k, N=5;
    for(k=1;k<=N;k++){ var x=L*k/N; d+='Q'+n1(x-L/N*.5)+' '+n1(-w*(1.25-k/N))+' '+n1(x)+' '+n1(-w*(1-k/N)*.55); }
    for(k=N-1;k>=0;k--){ var x2=L*k/N; d+='Q'+n1(x2+L/N*.5)+' '+n1(w*(1.25-(k+1)/N))+' '+n1(x2)+' '+n1(k?w*(1-k/N)*.55:0); }
    var g=E('g',null,p);
    E('path',{d:d+'Z',fill:WASH,stroke:INK,'stroke-width':.65,'stroke-linejoin':'round'},g);
    E('path',{d:'M0 0L'+n1(L*.85)+' 0',stroke:INK,'stroke-width':.45,opacity:.7},g);
    return g;
  }
  function cosmos(p,r,off){       // botanical: pink wash, ink outline, notched petals
    var g=E('g',{transform:'translate('+n1(off)+' 0) scale(.72 1)'},p), h=r*.36, d='M0 0C'+n1(.3*r)+' '+n1(-1.1*h)+' '+n1(.8*r)+' '+n1(-1.15*h)+' '+n1(r)+' '+n1(-.6*h)+'L'+n1(.92*r)+' 0L'+n1(r)+' '+n1(.6*h)+'C'+n1(.8*r)+' '+n1(1.15*h)+' '+n1(.3*r)+' '+n1(1.1*h)+' 0 0Z';
    for(var k=0;k<8;k++){ var q=E('g',{transform:'rotate('+(k*45+12)+')'},g);
      E('path',{d:d,fill:'rgba(226,150,170,.5)',stroke:INK,'stroke-width':.7,'stroke-linejoin':'round'},q);
      E('path',{d:'M'+n1(r*.2)+' 0L'+n1(r*.7)+' 0',stroke:INK,'stroke-width':.4,opacity:.55},q); }
    E('circle',{r:n1(r*.22),fill:'#E6B84A',stroke:INK,'stroke-width':.7},g);
    for(var j=0;j<5;j++) E('circle',{cx:n1(Math.cos(j*1.26)*r*.1),cy:n1(Math.sin(j*1.26)*r*.1),r:.7,fill:INK},g);
    return g;
  }
  function bud(p,r){               // closed cosmos bud, botanical
    var g=E('g',null,p);
    E('path',{d:'M0 0C'+n1(r*.4)+' '+n1(-r*.55)+' '+n1(r*1.2)+' '+n1(-r*.45)+' '+n1(r*1.3)+' 0C'+n1(r*1.2)+' '+n1(r*.45)+' '+n1(r*.4)+' '+n1(r*.55)+' 0 0Z',fill:'rgba(226,150,170,.45)',stroke:INK,'stroke-width':.7},g);
    E('path',{d:'M0 0L'+n1(r*.5)+' '+n1(-r*.4)+'M0 0L'+n1(r*.5)+' '+n1(r*.4),stroke:INK,'stroke-width':.6},g);
    return g;
  }
  function daisy(p,r,off,U){       // natural: white petals with soft shading, warm center
    var g=E('g',{transform:'translate('+n1(off)+' 0) scale(.62 1)'},p);
    var d='M0 0C'+n1(.3*r)+' '+n1(-.17*r)+' '+n1(.85*r)+' '+n1(-.18*r)+' '+n1(r)+' 0C'+n1(.85*r)+' '+n1(.18*r)+' '+n1(.3*r)+' '+n1(.17*r)+' 0 0Z';
    for(var k=0;k<15;k++) E('path',{d:d,fill:U('petal'),stroke:'rgba(110,100,80,.22)','stroke-width':.4,transform:'rotate('+(k*24+7)+')'},g);
    E('circle',{r:n1(r*.3),cx:.6,cy:.8,fill:'rgba(60,50,20,.12)'},g);
    E('circle',{r:n1(r*.28),fill:U('disc')},g);
    return g;
  }
  function lavender(p,L,U){        // natural: purple buds stacked along the tip
    var g=E('g',null,p), N=13;
    for(var k=0;k<N;k++){ var x=L*k/(N-1), s=1-k/(N+3), side=k%2?1:-1;
      E('ellipse',{cx:n1(x),cy:n1(side*2.1*s),rx:n1(3.4*s+.7),ry:n1(2.2*s+.6),fill:U('lav'),transform:'rotate('+(side*-32)+' '+n1(x)+' '+n1(side*1.7*s)+')'},g); }
    return g;
  }
  function cattail(p,L){           // botanical: brown spike with hatching
    var g=E('g',null,p), h=L*.11;
    E('rect',{x:0,y:n1(-h),width:n1(L),height:n1(h*2),rx:n1(h),fill:'rgba(140,100,58,.5)',stroke:INK,'stroke-width':.8},g);
    var s=''; for(var x=h;x<L-h*.5;x+=L/9) s+='M'+n1(x)+' '+n1(-h*.75)+'L'+n1(x+L/18)+' '+n1(h*.75);
    E('path',{d:s+'M'+n1(L)+' 0L'+n1(L*1.45)+' 0',stroke:INK,'stroke-width':.5,fill:'none'},g);
    return g;
  }
  function spikelet(p,L,U){        // natural: a grass seed hanging off its stem
    var g=E('g',null,p);
    E('path',{d:'M0 0L'+n1(L*.3)+' 0',stroke:'#9A9468','stroke-width':.6},g);
    E('path',{d:'M'+n1(L*.25)+' 0C'+n1(L*.45)+' '+n1(-L*.2)+' '+n1(L*.85)+' '+n1(-L*.14)+' '+n1(L)+' 0C'+n1(L*.85)+' '+n1(L*.14)+' '+n1(L*.45)+' '+n1(L*.2)+' '+n1(L*.25)+' 0Z',fill:U('seed')},g);
    return g;
  }
  function node(p,w,col){          // bamboo joint ring across the culm
    return E('path',{d:'M0 '+n1(-w*.62)+'L0 '+n1(w*.62),stroke:col,'stroke-width':1.6,'stroke-linecap':'round'},p);
  }

  /* ---------- a stem that bends with the wind, with things attached along it ---------- */
  function Stem(g,o){
    this.g=g; this.o=o; this.P=[]; this.att=[]; this.load=0; this.loadT=0; this.ph=o.ph||0;
    for(var i=0;i<=o.n;i++) this.P.push([0,0,0]);
    this.paths=(o.kind==='blade')?[E('path',{fill:o.fill,stroke:o.stroke||'none','stroke-width':o.sw||0,'stroke-linejoin':'round'},g)]
      :(o.under?[E('path',{fill:'none',stroke:o.under,'stroke-width':o.width+1.7,'stroke-linecap':'round'},g)]:[])
        .concat([E('path',{fill:'none',stroke:o.stroke,'stroke-width':o.width,'stroke-linecap':'round'},g)])
        .concat(o.hl?[E('path',{fill:'none',stroke:o.hl,'stroke-width':o.width*.24,'stroke-linecap':'round'},g)]:[]);
  }
  Stem.prototype.add=function(f,rest,node,flut,probe){ var w=E('g',null,this.g); w.appendChild(node); var a={f:f,rest:rest,node:w,flut:flut==null?.06:flut,probe:probe||0,wx:0,wy:0,ph:Math.random()*6.28}; this.att.push(a); return a; };
  Stem.prototype.solve=function(w,t){
    var o=this.o, s=o.len/o.n, x=o.x, y=o.y, a=-PI/2+o.a0, P=this.P; if(o.parent){ var T=o.parent.P[o.parent.o.n]; x=T[0]; y=T[1]; a=T[2]+o.a0; } var b=w*o.flex+Math.sin(t*1.9+this.ph)*o.flex*.12*w;
    var lean=(o.a0+b)>=0?1:-1, droop=this.load*.22*lean;
    for(var i=0;i<o.n;i++){ var k=(i+1)/o.n;
      a+=o.curve+(o.curl||0)*Math.pow(k,4)+(o.wig?o.wig*Math.sin(i*1.7+this.ph*2.3+t*.6):0)+(b+droop)*2*k/o.n;
      P[i][0]=x; P[i][1]=y; P[i][2]=a; x+=Math.cos(a)*s; y+=Math.sin(a)*s; }
    P[o.n][0]=x; P[o.n][1]=y; P[o.n][2]=a;
  };
  function smooth(pts){ var d='M'+n1(pts[0][0])+' '+n1(pts[0][1]);
    for(var i=1;i<pts.length-1;i++) d+='Q'+n1(pts[i][0])+' '+n1(pts[i][1])+' '+n1((pts[i][0]+pts[i+1][0])/2)+' '+n1((pts[i][1]+pts[i+1][1])/2);
    var l=pts[pts.length-1]; return d+'L'+n1(l[0])+' '+n1(l[1]); }
  Stem.prototype.draw=function(t,w){
    var o=this.o, P=this.P, i;
    if(o.kind==='blade'){ var L=[], R=[];
      for(i=0;i<=o.n;i++){ var hw=o.width*Math.pow(1-i/o.n,.8)/2, nx=-Math.sin(P[i][2]), ny=Math.cos(P[i][2]);
        L.push([P[i][0]+nx*hw,P[i][1]+ny*hw]); R.unshift([P[i][0]-nx*hw,P[i][1]-ny*hw]); }
      this.paths[0].setAttribute('d',smooth(L)+smooth(R).replace('M','L')+'Z');
    } else {
      var d=smooth(P); for(i=0;i<this.paths.length-(o.hl?1:0);i++) this.paths[i].setAttribute('d',d);
      if(o.hl){ var off=o.width*.24, H=P.map(function(p){ return [p[0]-Math.sin(p[2])*off*-1,p[1]+Math.cos(p[2])*off*-1]; }); this.paths[this.paths.length-1].setAttribute('d',smooth(H)); }
    }
    for(i=0;i<this.att.length;i++){ var a=this.att[i], j=Math.min(Math.floor(a.f),o.n-1), u=a.f-j, p=P[j], q=P[j+1];
      var x=p[0]+(q[0]-p[0])*u, y=p[1]+(q[1]-p[1])*u, A=(a.up?0:p[2])+a.rest+a.flut*Math.sin(t*2.3+a.ph)*(.4+.6*Math.abs(w));
      a.node.setAttribute('transform','translate('+n1(x)+' '+n1(y)+') rotate('+n1(A*DEG)+')');
      if(a.probe){ a.wx=x+Math.cos(A)*a.probe; a.wy=y+Math.sin(A)*a.probe; } }
  };

  /* ---------- lily pads (flat on the water, bob a little, ripple when a frog lands) ---------- */
  function Pad(g,x,y,r,rot,style,U){
    this.x=x; this.y=y; this.r=r; this.kick=0; this.occ=null; this.ph=Math.random()*6.28;
    this.g=E('g',null,g); this.ring=E('ellipse',{rx:r,ry:n1(r*.42),fill:'none',stroke:style==='b'?INK:'rgba(255,255,255,.7)','stroke-width':.8,opacity:0},this.g);
    this.inner=E('g',null,this.g);
    var n=.22, d='M0 0L'+n1(r*Math.cos(rot+n))+' '+n1(r*Math.sin(rot+n))+'A'+r+' '+r+' 0 1 1 '+n1(r*Math.cos(rot-n))+' '+n1(r*Math.sin(rot-n))+'Z';
    var flat=E('g',{transform:'scale(1 .42)'},this.inner);
    E('path',style==='b'?{d:d,fill:WASH,stroke:INK,'stroke-width':1.6,'stroke-linejoin':'round'}:{d:d,fill:U('pad')},flat);
    var v=''; for(var k=1;k<9;k++){ var a=rot+n+k*(2*PI-2*n)/9; v+='M0 0L'+n1(Math.cos(a)*r*.86)+' '+n1(Math.sin(a)*r*.86); }
    E('path',{d:v,fill:'none',stroke:style==='b'?INK:'rgba(225,236,200,.38)','stroke-width':style==='b'?1:1.1,opacity:style==='b'?.6:1},flat);
  }
  Pad.prototype.draw=function(t){
    this.kick*=.965; var s=1+.012*Math.sin(t*1.3+this.ph)-.05*this.kick*Math.cos((1-this.kick)*14);
    this.inner.setAttribute('transform','translate('+n1(this.x)+' '+n1(this.y)+') scale('+s.toFixed(3)+')');
    var k=1-this.kick; this.ring.setAttribute('transform','translate('+n1(this.x)+' '+n1(this.y)+') scale('+(1+k*1.4).toFixed(3)+')');
    this.ring.setAttribute('opacity',this.kick>.03?(this.kick*.7).toFixed(2):0);
  };
  function lotus(g,x,y,r,U){       // natural: a pink flower sitting on the water
    var o=E('g',{transform:'translate('+n1(x)+' '+n1(y)+')'},g);
    var d='M0 0C'+n1(r*.35)+' '+n1(-r*.42)+' '+n1(r*.8)+' '+n1(-r*.3)+' '+n1(r)+' 0C'+n1(r*.8)+' '+n1(r*.3)+' '+n1(r*.35)+' '+n1(r*.42)+' 0 0Z';
    [-160,-20,-140,-40,-120,-60,-90].forEach(function(a,i){ E('path',{d:d,fill:U('lotus'),stroke:'rgba(160,80,100,.22)','stroke-width':.5,transform:'rotate('+a+') scale('+(i>4?.92:1)+')'},o); });
    E('ellipse',{cx:0,cy:n1(-r*.12),rx:n1(r*.16),ry:n1(r*.08),fill:'#E6BE4E'},o);
    return o;
  }

  /* ---------- greenhouse shapes ---------- */
  function monstera(p,L,bot,U,R){   // split leaf with holes, drawn along +x from the petiole
    var W=L*.52, cx=L*.46, rx=L*.56, d0=.32, pts=[], holes='', veins='';
    function ed(ps){ var x=cx-rx*Math.cos(ps), y=-W*Math.sin(ps), t=(x-cx)/rx; if(t>.3) y*=1-.45*(t-.3)/.7; return [x,y]; }
    var splits=[]; for(var q=0;q<5;q++){ splits.push(.55+q*.42+R()*.12); splits.push(2*PI-(.55+q*.42+R()*.12)); }
    for(var ps=d0;ps<=2*PI-d0+1e-6;ps+=.06){
      var hit=null; for(var j=0;j<splits.length;j++) if(Math.abs(ps-splits[j])<.03) hit=splits[j];
      if(hit!==null){ var a=ed(hit-.05), b=ed(hit), c=ed(hit+.05), dep=.45+R()*.25; pts.push(a,[b[0]+(cx*.55-b[0])*dep*.25,b[1]*(1-dep)],c); ps=hit+.05; }
      else pts.push(ed(ps)); }
    var d='M0 0L'+pts.map(function(q){ return n1(q[0])+' '+n1(q[1]); }).join('L')+'Z';
    for(var k=0;k<5;k++){ var s=(splits[k*2]+splits[k*2+2<splits.length?k*2+2:k*2])/2+.21;
      [s,2*PI-s].forEach(function(z){ var e=ed(z), hx=e[0]*.85+cx*.15, hy=e[1]*.52, rot=Math.atan2(e[1],e[0]-cx*.6)*DEG, a=W*.085, b=W*.035, c=Math.cos(rot/DEG)*a, sn=Math.sin(rot/DEG)*a;
        if(R()<.75) holes+='M'+n1(hx-c)+' '+n1(hy-sn)+'A'+n1(a)+' '+n1(b)+' '+n1(rot)+' 1 0 '+n1(hx+c)+' '+n1(hy+sn)+'A'+n1(a)+' '+n1(b)+' '+n1(rot)+' 1 0 '+n1(hx-c)+' '+n1(hy-sn)+'Z'; }); }
    for(var v=0;v<splits.length;v++){ var e2=ed(splits[v]+(v%2?-.12:.12)); veins+='M'+n1(e2[0]*.5+cx*.25)+' 0Q'+n1(e2[0]*.8)+' '+n1(e2[1]*.4)+' '+n1(e2[0])+' '+n1(e2[1]*.92); }
    var g=E('g',null,p);
    E('path',{d:d+holes,'fill-rule':'evenodd',fill:bot?WASH:U('mon'),stroke:bot?INK:'none','stroke-width':.9,'stroke-linejoin':'round'},g);
    E('path',{d:'M0 0Q'+n1(L*.5)+' '+n1(-W*.05)+' '+n1(L*.98)+' 0'+veins,fill:'none',stroke:bot?INK:'rgba(214,232,196,.42)','stroke-width':bot?.6:.9,opacity:bot?.7:1},g);
    return g;
  }
  function heartD(L){ return 'M'+n1(L*.1)+' 0C'+n1(-L*.06)+' '+n1(-L*.42)+' '+n1(L*.64)+' '+n1(-L*.46)+' '+n1(L)+' 0C'+n1(L*.64)+' '+n1(L*.46)+' '+n1(-L*.06)+' '+n1(L*.42)+' '+n1(L*.1)+' 0Z'; }
  function heart(p,L,bot,U){        // pothos / philodendron leaf
    var g=E('g',null,p);
    E('path',{d:heartD(L),fill:bot?WASH:U('pothos'),stroke:bot?INK:'none','stroke-width':.7},g);
    E('path',{d:'M'+n1(L*.1)+' 0Q'+n1(L*.5)+' '+n1(-L*.03)+' '+n1(L*.95)+' 0',stroke:bot?INK:'rgba(236,242,214,.45)','stroke-width':.6,fill:'none'},g);
    return g;
  }
  function orchid(p,r,bot,U){       // moth orchid, face on
    var g=E('g',null,p), fill=bot?'rgba(232,190,214,.5)':U('orch'), st=bot?INK:'rgba(150,80,120,.25)', sw=bot?.6:.4;
    var sep='M0 0C'+n1(r*.25)+' '+n1(-r*.22)+' '+n1(r*.8)+' '+n1(-r*.2)+' '+n1(r)+' 0C'+n1(r*.8)+' '+n1(r*.2)+' '+n1(r*.25)+' '+n1(r*.22)+' 0 0Z';
    [-90,150,30].forEach(function(a){ E('path',{d:sep,fill:fill,stroke:st,'stroke-width':sw,transform:'rotate('+a+') scale(.9)'},g); });
    var pet='M0 0C'+n1(r*.1)+' '+n1(-r*.55)+' '+n1(r*.95)+' '+n1(-r*.6)+' '+n1(r*.95)+' 0C'+n1(r*.95)+' '+n1(r*.5)+' '+n1(r*.2)+' '+n1(r*.4)+' 0 0Z';
    [-15,195].forEach(function(a){ E('path',{d:pet,fill:fill,stroke:st,'stroke-width':sw,transform:'rotate('+a+')'+(a>90?' scale(1 -1)':'')},g); });
    E('path',{d:'M0 '+n1(r*.05)+'C'+n1(-r*.28)+' '+n1(r*.2)+' '+n1(-r*.18)+' '+n1(r*.52)+' 0 '+n1(r*.55)+'C'+n1(r*.18)+' '+n1(r*.52)+' '+n1(r*.28)+' '+n1(r*.2)+' 0 '+n1(r*.05)+'Z',fill:bot?'rgba(190,80,130,.55)':'#B4487C',stroke:st,'stroke-width':sw},g);
    E('circle',{r:n1(r*.1),cy:n1(-r*.02),fill:'#E9C25A'},g);
    return g;
  }
  function spathe(p,L,U){           // peace lily: white spathe with a cream spadix
    var g=E('g',null,p);
    E('path',{d:'M0 0C'+n1(L*.3)+' '+n1(-L*.36)+' '+n1(L*.82)+' '+n1(-L*.3)+' '+n1(L)+' 0C'+n1(L*.82)+' '+n1(L*.3)+' '+n1(L*.3)+' '+n1(L*.36)+' 0 0Z',fill:U('petal'),stroke:'rgba(110,100,80,.2)','stroke-width':.5},g);
    E('rect',{x:n1(L*.08),y:n1(-L*.045),width:n1(L*.38),height:n1(L*.09),rx:n1(L*.045),fill:'#E8DDA8'},g);
    return g;
  }
  function banana(p,L,w,bot,U,R){  // long torn leaf with dense parallel veins
    var g=E('g',null,p), v='';
    E('path',{d:leafD(L,w),fill:bot?WASH:U('ban'),stroke:bot?INK:'none','stroke-width':.8},g);
    for(var x=L*.06;x<L*.95;x+=L/26){ var h=w*Math.sin(PI*x/L)*.92; v+='M'+n1(x)+' 0L'+n1(x+w*.5)+' '+n1(-h)+'M'+n1(x)+' 0L'+n1(x+w*.5)+' '+n1(h); }
    E('path',{d:'M0 0L'+n1(L)+' 0'+v,stroke:bot?INK:'rgba(220,236,200,.3)','stroke-width':bot?.35:.6,opacity:bot?.6:1,fill:'none'},g);
    var t=''; for(var k=0;k<4;k++){ var x2=L*(.25+R()*.6), sd=R()<.5?-1:1, h2=w*Math.sin(PI*x2/L); t+='M'+n1(x2+w*.5)+' '+n1(sd*h2*1.02)+'L'+n1(x2+w*.12)+' '+n1(sd*h2*.25); }
    return g;
  }
  function calathea(p,L,U){         // patterned ground leaf
    var g=E('g',null,p), w=L*.3;
    E('path',{d:leafD(L,w),fill:U('cal')},g);
    for(var k=1;k<6;k++){ var x=L*k/6.4; E('path',{d:'M'+n1(x)+' 0L'+n1(x+L*.08)+' '+n1(-w*.55*(1-k/7))+'L'+n1(x+L*.1)+' 0L'+n1(x+L*.08)+' '+n1(w*.55*(1-k/7))+'Z',fill:'rgba(46,74,48,.55)'},g); }
    E('path',{d:'M0 0L'+n1(L*.95)+' 0',stroke:'rgba(240,236,220,.6)','stroke-width':.6},g);
    return g;
  }
  function begonia(p,L,R){          // botanical: lopsided leaf with silver spots
    var g=E('g',null,p), w=L*.42;
    E('path',{d:'M0 0C'+n1(-L*.1)+' '+n1(-w*1.1)+' '+n1(L*.7)+' '+n1(-w*1.05)+' '+n1(L)+' 0C'+n1(L*.6)+' '+n1(w*.7)+' '+n1(L*.1)+' '+n1(w*.6)+' 0 0Z',fill:WASH,stroke:INK,'stroke-width':.8},g);
    var s=''; for(var k=0;k<7;k++) s+='M'+n1(L*(.2+R()*.6))+' '+n1(-w*(R()*.7))+'m-1.2 0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0';
    E('path',{d:s+'M0 0Q'+n1(L*.5)+' '+n1(-w*.2)+' '+n1(L*.95)+' 0',fill:'none',stroke:INK,'stroke-width':.5,opacity:.7},g);
    return g;
  }
  function bract(p,L){              // bromeliad centre: a pink flower spike
    var g=E('g',null,p);
    for(var k=0;k<7;k++){ var x=L*k/6, s=1-k/9; E('path',{d:'M'+n1(x)+' 0l'+n1(5*s)+' '+n1(-4*s)+'l'+n1(-1.5*s)+' '+n1(4*s)+'Z M'+n1(x)+' 0l'+n1(5*s)+' '+n1(4*s)+'l'+n1(-1.5*s)+' '+n1(-4*s)+'Z',fill:'#D2668C'},g); }
    return g;
  }

  function blossom(p,r,col,bot,U){  // five round petals, face on (impatiens, mandevilla)
    var g=E('g',null,p), d='M0 0C'+n1(r*.15)+' '+n1(-r*.55)+' '+n1(r*1.05)+' '+n1(-r*.6)+' '+n1(r)+' 0C'+n1(r*1.05)+' '+n1(r*.6)+' '+n1(r*.15)+' '+n1(r*.55)+' 0 0Z';
    for(var k=0;k<5;k++) E('path',{d:d,fill:bot?'rgba(230,140,170,.5)':U(col),stroke:bot?INK:'rgba(140,60,80,.2)','stroke-width':bot?.6:.4,transform:'rotate('+(k*72+18)+')'},g);
    E('circle',{r:n1(r*.2),fill:bot?'#E6B84A':'#F4E3A0',stroke:bot?INK:'none','stroke-width':.5},g);
    return g;
  }
  function hibiscus(p,r,bot,U){     // large five-petal flower with a long stamen
    var g=E('g',{transform:'scale(.8 1)'},p), d='M0 0C'+n1(r*.1)+' '+n1(-r*.7)+' '+n1(r*1.1)+' '+n1(-r*.75)+' '+n1(r)+' 0C'+n1(r*1.1)+' '+n1(r*.75)+' '+n1(r*.1)+' '+n1(r*.7)+' 0 0Z';
    for(var k=0;k<5;k++) E('path',{d:d,fill:bot?'rgba(232,140,120,.45)':U('coral'),stroke:bot?INK:'rgba(150,60,40,.2)','stroke-width':bot?.7:.4,transform:'rotate('+(k*72-90)+')'},g);
    E('circle',{r:n1(r*.22),fill:bot?'rgba(150,40,50,.55)':'#A8344A'},g);
    E('path',{d:'M0 0L'+n1(r*.95)+' '+n1(-r*.25),stroke:bot?INK:'#C9474F','stroke-width':1.4,'stroke-linecap':'round'},g);
    E('circle',{cx:n1(r*.95),cy:n1(-r*.25),r:1.8,fill:'#E9C25A'},g);
    return g;
  }
  function anthurium(p,L,bot,U){    // pink heart spathe with a yellow spadix
    var g=E('g',null,p);
    E('path',{d:heartD(L),fill:bot?'rgba(230,140,170,.45)':U('pink'),stroke:bot?INK:'rgba(140,60,80,.25)','stroke-width':bot?.7:.4},g);
    E('path',{d:'M'+n1(L*.12)+' 0L'+n1(L*.55)+' '+n1(-L*.18),stroke:'#E7C860','stroke-width':n1(L*.07),'stroke-linecap':'round'},g);
    return g;
  }
  function bird(p,L,bot,U){         // bird of paradise: a green beak with orange and blue crest
    var g=E('g',null,p);
    E('path',{d:'M0 0C'+n1(L*.3)+' '+n1(-L*.12)+' '+n1(L*.7)+' '+n1(-L*.1)+' '+n1(L)+' '+n1(-L*.02)+'C'+n1(L*.7)+' '+n1(L*.06)+' '+n1(L*.3)+' '+n1(L*.08)+' 0 0Z',fill:bot?WASH:'#5F7D52',stroke:bot?INK:'none','stroke-width':.7},g);
    [[.35,-1.2,.55],[.42,-1.45,.6],[.5,-1.7,.5],[.4,-1.0,.45]].forEach(function(q,i){
      E('path',{d:'M0 0C'+n1(L*.08)+' '+n1(-L*.05)+' '+n1(L*q[2]*.8)+' '+n1(-L*.05)+' '+n1(L*q[2])+' 0C'+n1(L*q[2]*.8)+' '+n1(L*.04)+' '+n1(L*.08)+' '+n1(L*.04)+' 0 0Z',fill:i===3?(bot?'rgba(90,110,190,.5)':'#4F67B8'):(bot?'rgba(240,160,80,.55)':U('bop')),stroke:bot?INK:'none','stroke-width':.6,transform:'translate('+n1(L*q[0])+' '+n1(-L*.06)+') rotate('+n1(q[1]*DEG)+')'},g); });
    return g;
  }

  /* ---------- what grows where ---------- */
  // u = distance from the page's outer edge, so each side lays out the same way and mirrors
  function plant(p,R,U){
    var W=p.W, H=p.H, s=p.side==='pl'?-1:1, k=clamp(W/330,.62,1.25), top=clamp(H-380,120,620)/Math.max(1,k);
    var X=function(u){ return s<0?u:W-u; }, base=H-2, kind=p.kind, bot=/B$/.test(kind);
    var back=E('g',{opacity:.5},p.g), g=E('g',null,p.g), layer=g;
    function stem(o){ var st=new Stem(E('g',null,layer),o); p.stems.push(st); return st; }
    function wall(real,n){           // a soft plant wall climbing the outer edge, behind everything else
      layer=back;
      for(var c=0;c<n;c++){ var len=H-40-R()*120, st=stem({x:X((4+c*13+R()*6)*k),y:base,len:len,n:24,a0:s*(-.02+R()*.03),curve:0,wig:.07,flex:.03,width:1.2,stroke:real?'#6F8256':INK,ph:60+c});
        for(var q=1;q<24;q+=.55+R()*.35) st.add(q,(Math.round(q*3)%2?1:-1)*(.8+R()*.7),real?heart(E('g'),(10+R()*9)*k,false,U):leafB(E('g'),(12+R()*9)*k,3.4*k,false),.08);
        for(var fq=3;fq<23;fq+=2.2+R()*2) st.add(fq,(R()<.5?1:-1)*.9,blossom(E('g'),(5+R()*2.5)*k,R()<.5?'pink':'coral',!real,U),.1);
        for(var e=0;e<2;e++){ var r=E('g'); for(var m=0;m<7;m++){ var gr=E('g',{transform:'rotate('+(-150+m*20+R()*8)+')'},r); if(real) leafR(gr,(14+R()*8)*k,2.6*k,U); else pinna(gr,(14+R()*8)*k); } st.add(5+R()*16,0,r,.04); } }
      layer=g; }
    function flower(a,st){ a.st=st; p.flowers.push(a); }
    function fernFrond(o,len,real){  // a frond with leaflets, botanical or natural
      var st=stem(o); for(var q=.9;q<o.n-.6;q+=real?.55:.78){ var sd=(Math.round(q/(real?.55:.78))%2)?1:-1, L=len*(real?.17:.22)*Math.pow(1-q/o.n,.75)*(q<2?.75:1);
        st.add(q,sd*(real?1.25:1.12),real?leafR(E('g'),L,L*.2,U):pinna(E('g'),L),.05); } return st; }
    function vine(u,len,real,ph){    // a liana hanging from the top with heart leaves
      var st=stem({x:X(u),y:-4,len:len,n:16,a0:PI+s*(.04+R()*.08),curve:-s*.006,wig:.05,flex:.16,width:1.4,stroke:real?'#6F8256':INK,ph:ph});
      for(var q=1.2;q<16;q+=1.05+R()*.4) st.add(q,(Math.round(q)%2?1:-1)*(.9+R()*.4),heart(E('g'),(14+R()*8)*k*(1-q/30),!real,U),.14);
      for(var q3=4;q3<16;q3+=2.4+R()*1.5){ var fa=st.add(q3,(R()<.5?1:-1)*1.2,blossom(E('g'),(8+R()*3)*k,'pink',!real,U),.12,.01); fa.up=true; }
      return st; }
    function moss(u,len,ph){         // Spanish moss strands
      for(var m=0;m<5;m++) stem({x:X(u+m*4-8),y:-4,len:len*(.55+R()*.45),n:12,a0:PI+(R()-.5)*.12,curve:0,wig:.18,flex:.28,width:.8,stroke:'rgba(150,160,138,.8)',ph:ph+m}); }
    function ground(n,u0,u1,real){   // carpet of leaves along the floor
      for(var c=0;c<n*2;c++){ var L=(26+R()*16)*k, st=stem({x:X(u0+R()*(u1-u0)),y:base+2,len:(6+R()*16)*k,n:3,a0:(R()-.5)*2.2,curve:0,flex:.05,width:1,stroke:real?'#6B7F55':INK,ph:c});
        st.add(3,(R()-.5)*.8,real?calathea(E('g'),L,U):begonia(E('g'),L,R),.05); }
      for(var c2=0;c2<n;c2++){ var sf=stem({x:X(u0+R()*(u1-u0)),y:base+2,len:(22+R()*36)*k,n:4,a0:(R()-.5)*.8,curve:0,flex:.1,width:.9,stroke:real?'#6B7F55':INK,ph:c2+30});
        var fb=sf.add(4,0,blossom(E('g'),(7+R()*3)*k,R()<.6?'pink':'coral',!real,U),.06,.01); fb.up=true; flower(fb,sf); } }

    wall(!bot,bot?3:4);
    if(kind==='fernsB'){             // Work, left: the fern house, drawn. A tree fern over a bed of fronds
      var tl=top*.62*k, tr=stem({x:X(70*k),y:base,len:tl,n:8,a0:s*.06,curve:-s*.004,flex:.02,width:10*k,stroke:'#D9CDB4',under:INK,ph:1});
      for(var t=1;t<8;t++) tr.add(t,0,E('path',{d:'M'+n1(-2)+' '+n1(-5*k)+'q3 '+n1(5*k)+' 0 '+n1(10*k),stroke:INK,'stroke-width':.6,fill:'none'}),0);
      [-1.45,-1.0,-.5,0,.5,1.0,1.45].forEach(function(a,i){ var len=top*(.42+R()*.12)*k; fernFrond({parent:tr,x:tr.o.x,y:0,len:len,n:14,a0:a+s*.1,curve:(a<0?-1:1)*.05,flex:.08,width:.9,stroke:INK,ph:i+2},len,false); });
      [[24,.5,-.25],[130,.42,.2],[175,.34,.05]].forEach(function(f,i){ var len=top*f[1]*k; fernFrond({x:X(f[0]*k),y:base,len:len,n:14,a0:s*f[2],curve:s*.014,curl:s*.4,flex:.08,width:.9,stroke:INK,ph:i+9},len,false); });
      moss(16*k,Math.min(H*.36,300),20); vine(36*k,Math.min(H*.3,260),false,21);
      ground(4,40*k,200*k,false);
    }
    if(kind==='fernsR'){             // Work, right: natural Boston ferns spilling over, with a liana
      for(var f2=0;f2<9;f2++){ var len2=top*(.3+R()*.32)*k; fernFrond({x:X((40+R()*120)*k),y:base,len:len2,n:13,a0:s*(-.9+f2*.22),curve:(f2<4?-s:s)*.07,flex:.1,width:1,stroke:'#5D7A49',ph:f2},len2,true); }
      vine(10*k,Math.min(H*.5,440),true,30); vine(48*k,Math.min(H*.3,260),true,31);
      ground(3,150*k,230*k,true);
    }
    if(kind==='aroidsB'||kind==='aroidsR'){  // On campus: orchids and aroids
      var real=kind==='aroidsR';
      for(var m2=0;m2<4;m2++){ var lm=top*(.26+R()*.2)*k, sm=stem({x:X((30+m2*42+R()*20)*k),y:base,len:lm,n:6,a0:s*(-.6+m2*.38),curve:s*(m2<2?-.05:.05),flex:.04,width:2*k,stroke:real?'#4E6E44':INK,ph:m2});
        sm.add(6,0,monstera(E('g'),(70+R()*30)*k,!real,U,R),.04); }
      for(var o2=0;o2<5;o2++){ var lo=top*(.45+R()*.4)*k, so=stem({x:X((40+o2*34+R()*20)*k),y:base,len:lo,n:12,a0:s*(-.25+o2*.12+R()*.1),curve:s*.05,flex:.1,width:1.2,stroke:real?'#6D7A50':INK,ph:o2+5});
        for(var q2=7.2;q2<=12;q2+=1.15){ var a=so.add(q2,PI/2*(s<0?-1:1)*.3,orchid(E('g'),(10+R()*3)*k,!real,U),.08,.01); a.up=true; if(q2>8) flower(a,so); } }
      if(real){ for(var pl=0;pl<3;pl++){ var lp=top*(.34+R()*.18)*k, sp=stem({x:X((140+pl*26)*k),y:base,len:lp,n:9,a0:s*(-.1+R()*.2),curve:0,flex:.09,width:1.5,stroke:'#557A48',ph:pl+9});
          var ls=(30+R()*8)*k; flower(sp.add(9,0,spathe(E('g'),ls,U),.05,ls*.32),sp);
          sp.add(1,(R()<.5?1:-1)*.5,leafR(E('g'),(48+R()*14)*k,9*k,U),.05); }
        vine(14*k,Math.min(H*.42,420),true,40); }
      else { vine(14*k,Math.min(H*.42,420),false,40); moss(52*k,Math.min(H*.25,220),44); }
      for(var an=0;an<3;an++){ var la=top*(.25+R()*.15)*k, sa=stem({x:X((90+an*40+R()*20)*k),y:base,len:la,n:6,a0:s*(-.3+an*.25),curve:0,flex:.08,width:1.3,stroke:real?'#557A48':INK,ph:an+20});
        var aa2=(20+R()*6)*k; flower(sa.add(6,-.4,anthurium(E('g'),aa2,!real,U),.06,aa2*.4),sa); }
      ground(real?5:4,30*k,220*k,real);
    }
    if(kind==='rainB'||kind==='rainR'){      // Lately: the rainforest pond, with lianas and moss overhead
      var b=kind==='rainB';
      for(var r2=0;r2<(b?6:7);r2++){ var lr=top*(.35+R()*.5)*k;
        stem({x:X((14+R()*120)*k),y:base,len:lr,n:9,a0:s*(-.12+R()*.3),curve:s*(R()-.4)*.02,flex:.1,kind:'blade',width:(b?4:5.5)+R()*2,fill:b?WASH:U('blade'),stroke:b?INK:'none',sw:.7,ph:r2}); }
      if(b) for(var ct=0;ct<3;ct++){ var lct=top*(.55+R()*.35)*k, stt=stem({x:X((34+ct*30)*k),y:base,len:lct,n:10,a0:s*(-.05+R()*.15),curve:s*.008,flex:.07,width:1.2,stroke:INK,ph:ct+4});
        stt.add(7.6,0,cattail(E('g'),lct*.16),.02); }
      else for(var br=0;br<2;br++){ var bx=X((150+br*50)*k); for(var bl=0;bl<9;bl++){ var aa=(bl/8-.5)*2.4; stem({x:bx,y:base,len:(40+R()*30)*k*(1-Math.abs(aa)*.25),n:5,a0:aa,curve:aa*.06,flex:.04,kind:'blade',width:7*k,fill:U('brom'),ph:bl}); }
        stem({x:bx,y:base,len:30*k,n:3,a0:0,curve:0,flex:.03,width:1.2,stroke:'#6E7F55',ph:br}).add(3,0,bract(E('g'),18*k),.03); }
      for(var bp=0;bp<2;bp++){ var lbp=top*(.4+R()*.2)*k, sb=stem({x:X((110+bp*45+R()*20)*k),y:base,len:lbp,n:8,a0:s*(-.15+bp*.2),curve:0,flex:.07,width:1.8,stroke:b?INK:'#5F7D52',ph:bp+40});
        sb.add(3,(bp?1:-1)*.5,leafR(E('g'),(40+R()*12)*k,8*k,U),.05); var lb2=(38+R()*8)*k; flower(sb.add(8,s*1.25,bird(E('g'),lb2,b,U),.04,lb2*.35),sb); }
      vine(8*k,Math.min(H*.55,560),!b,50); vine(40*k,Math.min(H*.34,340),!b,51); vine(96*k,Math.min(H*.22,220),!b,52); moss(72*k,Math.min(H*.3,300),55); moss(130*k,Math.min(H*.18,180),58);
      var py0=Math.max(410,H*.5), cnt=H-26-py0>80?(b?4:4):0;
      for(var pd=0;pd<cnt;pd++){ var pr=(24+R()*12)*k, pu=40+R()*(W-170), pyy=py0+(H-26-py0)*(pd+R()*.6)/cnt;
        p.pads.push(new Pad(g,X(clamp(pu,30,W-110)),pyy,pr,R()*6.28,b?'b':'r',U)); }
      if(!b){ var lp2=p.pads[1]; if(lp2) p.extra.push(lotus(g,lp2.x+lp2.r*.15,lp2.y-2,15*k,U)); }
    }
    if(kind==='foodR'||kind==='foodB'){      // Outside: bamboo with a banana plant, as in the tropical food plants house
      var nat=kind==='foodR';
      for(var bc=0;bc<2;bc++){ var lb=top*(.75+R()*.25)*k, wb=(nat?7:6)*k, nb=9;
        var stb=stem({x:X((26+bc*36+R()*10)*k),y:base+8,len:lb,n:nb,a0:s*(.02+bc*.05),curve:s*.004,flex:.045,width:wb,stroke:nat?'#7E9A59':'#D3DCC0',under:nat?null:INK,hl:nat?'rgba(240,244,214,.35)':null,ph:bc});
        for(var nd=1;nd<nb;nd++) stb.add(nd,0,node(E('g'),wb,nat?'#56713F':INK),0);
        for(var lf=4;lf<nb;lf+=(nat?1:1.5)){ var cl=E('g'); for(var m=0;m<(nat?3:2);m++){ var Lb=(34+R()*16)*k, gr=E('g',{transform:'rotate('+((R()<.5?-1:1)*(95+R()*50))+')'},cl);
            if(nat) leafR(gr,Lb,4.4*k,U); else leafB(gr,Lb,4.2*k,false); }
          stb.add(lf+.05,0,cl,.1); } }
      var bt=stem({x:X(130*k),y:base,len:top*.42*k,n:6,a0:s*-.04,curve:0,flex:.03,width:9*k,stroke:nat?'#8FA06B':'#DED6BD',under:nat?null:INK,ph:7});
      [-1.25,-.55,.15,.9,1.5].forEach(function(a,i){ var pt=stem({parent:bt,x:bt.o.x,y:0,len:(30+R()*20)*k,n:4,a0:a,curve:(a<0?-1:1)*.08,flex:.06,width:2.2*k,stroke:nat?'#7C9459':INK,ph:i+12});
        pt.add(4,0,banana(E('g'),(120+R()*50)*k,(20+R()*6)*k,!nat,U,R),.05); });
      for(var hb=0;hb<4;hb++){ var lh=top*(.25+R()*.2)*k, sh=stem({x:X((80+hb*30+R()*20)*k),y:base,len:lh,n:7,a0:s*(-.4+hb*.25),curve:s*(R()-.5)*.04,flex:.08,width:1.6,stroke:nat?'#5D7A49':INK,ph:hb+80});
        sh.add(3,.8,nat?leafR(E('g'),24*k,7*k,U):leafB(E('g'),24*k,7*k),.06); sh.add(5,-.8,nat?leafR(E('g'),22*k,6*k,U):leafB(E('g'),22*k,6*k),.06);
        var hr=(17+R()*5)*k, fh=sh.add(7,0,hibiscus(E('g'),hr,!nat,U),.05,.01); fh.up=true; flower(fh,sh); }
      vine(10*k,Math.min(H*.34,300),nat,70);
      ground(4,90*k,230*k,nat);
    }
  }

  /* ---------- panes, one in each side margin of a section ---------- */
  var PLAN={'s-work':['fernsB','fernsR'],'s-campus':['aroidsB','aroidsR'],'s-photos':['rainB','rainR'],'s-outside':['foodR','foodB']};
  var panes=[], running=false, raf=0, seed=7;
  function build(p){
    var W=p.el.clientWidth, H=p.el.clientHeight; if(W===p.W&&H===p.H) return; p.W=W; p.H=H;
    p.flowers.forEach(function(f){ f.dead=true; }); p.pads.forEach(function(f){ f.dead=true; });
    while(p.svg.firstChild) p.svg.removeChild(p.svg.firstChild);
    p.stems=[]; p.flowers=[]; p.pads=[]; p.extra=[];
    if(W<120||H<300) return;
    p.svg.setAttribute('width',W); p.svg.setAttribute('height',H);
    var U=defs(p.svg); p.g=E('g',null,p.svg);
    plant(p,rng(p.seed),U);
    p.left=p.side==='pl'?0:p.sec.clientWidth-W; p.pageX=p.side==='pl'?0:innerWidth-W;
    p.flowers.forEach(function(f){ f.pane=p; f.ok=function(){ var u=p.side==='pl'?f.wx:p.W-f.wx; return u<p.W-90&&f.wy>400; }; f.sx=function(){ return p.left+f.wx; }; f.sy=function(){ return f.wy; }; });
    p.pads.forEach(function(f){ f.pane=p; var u=p.side==='pl'?f.x:p.W-f.x; f.ok=u<p.W-90&&f.y>400; f.sx=function(){ return p.left+f.x; }; f.sy=function(){ return f.y; }; });
    draw(p,performance.now()/1000);
  }
  function draw(p,t){
    if(!p.stems) return;
    for(var i=0;i<p.stems.length;i++){ var s=p.stems[i], w=RM.matches?.35:wind(t,p.pageX+s.o.x); s.load+=(s.loadT-s.load)*.04; s.solve(w,RM.matches?0:t); s.draw(RM.matches?0:t,w); }
    for(var j=0;j<p.pads.length;j++) p.pads[j].draw(RM.matches?0:t);
  }
  var lastF=0; function frame(ts){ var t=ts/1000, any=false; if(ts-lastF<30){ raf=requestAnimationFrame(frame); return; } lastF=ts;
    panes.forEach(function(p){ if(p.vis){ any=true; draw(p,t); } });
    raf=any&&!RM.matches?requestAnimationFrame(frame):0; running=!!raf; }
  function wake(){ if(!running&&!RM.matches){ running=true; raf=requestAnimationFrame(frame); } }

  function init(){
    if(!document.querySelector('main')) return;
    var io='IntersectionObserver' in window?new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.__p.vis=e.isIntersecting; }); wake(); }):null;
    Object.keys(PLAN).forEach(function(cls,si){ var sec=document.querySelector('main section.'+cls); if(!sec) return;
      ['pl','pr'].forEach(function(side,ii){
        var el=document.createElement('i'); el.className='flora '+side; el.setAttribute('aria-hidden','true');
        var svg=E('svg',null,el), cv=sec.querySelector(':scope > canvas.aa');
        sec.insertBefore(el,cv||sec.querySelector(':scope > .wrap'));
        var p={el:el,svg:svg,sec:sec,side:side,kind:PLAN[cls][ii],seed:seed+si*31+ii*7,W:-1,H:-1,stems:null,flowers:[],pads:[],extra:[],vis:!io};
        el.__p=p; panes.push(p); if(io) io.observe(el); }); });
    var t; function later(){ clearTimeout(t); t=setTimeout(function(){ panes.forEach(build); wake(); },150); }
    panes.forEach(build); addEventListener('resize',later); addEventListener('load',later);
    if('ResizeObserver' in window) new ResizeObserver(later).observe(document.querySelector('main'));
    if(RM.addEventListener) RM.addEventListener('change',function(){ panes.forEach(function(p){ draw(p,0); }); wake(); });
    wake();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();

  /* ---------- the animals use the plants ---------- */
  function spots(sec,type){ var out=[]; panes.forEach(function(p){ if(p.sec===sec) (type==='pad'?p.pads:p.flowers).forEach(function(s){ out.push(s); }); }); return out; }
  function turn(a,b,k){ var d=Math.atan2(Math.sin(b-a),Math.cos(b-a)); return a+d*k; }

  // butterflies: now and then one picks a flower, flutters over, settles with its wings slowly opening and closing, then flies off
  function butterflies(sec,inst){
    var fl=inst.flock, A=fl.animal, up=A.update;
    fl.animal=Object.assign({},A,{update:function(b,e,dt){
      var S=b.__fl||(b.__fl={mode:'free',cool:e.time+2+Math.random()*6});
      if(S.mode!=='free'&&(!S.f||S.f.dead||!S.f.pane.el.clientWidth)){ S.mode='free'; if(S.f){ S.f.occ=null; S.f.st.loadT=0; } S.f=null; }
      if(S.mode==='free'){ up.call(A,b,e,dt);
        if(e.time>S.cool&&Math.random()<dt*.22){ var best=null, bd=1e9;
          spots(sec,'flower').forEach(function(f){ if(f.dead||f.occ||!f.ok()) return; var d=Math.hypot(f.sx()-b.x,f.sy()-b.y)*(.6+Math.random()*.8); if(d<900&&d<bd){ bd=d; best=f; } });
          if(best){ S.mode='seek'; S.f=best; best.occ=b; } else S.cool=e.time+3; }
        return; }
      var x=b.x, y=b.y; up.call(A,b,e,dt); b.x=x; b.y=y;
      var tx=S.f.sx(), ty=S.f.sy(), dx=tx-x, dy=ty-y, d=Math.hypot(dx,dy);
      if(S.mode==='seek'){
        if(d<2.5){ S.mode='perch'; S.until=e.time+3+Math.random()*6; S.f.st.loadT=1; }
        else { var sp=Math.min(e.cruise(b)*1.25,d*2.6+20)*dt, wob=Math.sin(e.time*7+b.id)*Math.min(1,d/90)*.9;
          var ux=dx/d, uy=dy/d; b.x+=ux*sp-uy*wob; b.y+=uy*sp+ux*wob; b.vx=ux*sp/dt; b.vy=uy*sp/dt;
          b.heading=turn(b.heading,Math.atan2(dy,dx),Math.min(1,dt*6)); }
      }
      if(S.mode==='perch'){
        b.x=tx; b.y=ty; b.vx=0; b.vy=0; b.glide=0;
        b.open=.25+.75*(.5+.5*Math.cos(e.time*1.4+b.id));
        b.heading=turn(b.heading,-PI/2+.35*Math.sin(b.id),Math.min(1,dt*2.5));
        if(e.time>S.until){ S.mode='free'; S.f.occ=null; S.f.st.loadT=0; S.f=null; S.cool=e.time+6+Math.random()*10;
          var a=-PI/2+(Math.random()-.5)*1.6; b.vx=Math.cos(a)*e.cruise(b); b.vy=Math.sin(a)*e.cruise(b); }
      }
    }});
  }
  // frogs: when a lily pad is within reach of a hop, they aim for it and sit there a while; the pad dips and ripples
  function frogs(sec,inst){
    var fl=inst.flock, A=fl.animal, up=A.update;
    fl.animal=Object.assign({},A,{update:function(f,e,dt){
      var was=f.leaping; up.call(A,f,e,dt);
      if(!was&&f.leaping){
        if(f.__pad){ f.__pad.occ=null; f.__pad=null; }
        var reach=Math.hypot(f.toX-f.fromX,f.toY-f.fromY), best=null, bd=1e9;
        spots(sec,'pad').forEach(function(p){ if(p.dead||!p.ok||p.occ) return; var dd=Math.hypot(p.sx()-f.x,p.sy()-f.y);
          if(dd<f.span*.5||dd>Math.max(reach*1.8,f.span*3.5)) return; var sc=dd*(.6+Math.random()*.8); if(sc<bd){ bd=sc; best=p; } });
        if(best&&Math.random()<.85){ f.toX=best.sx()+(Math.random()-.5)*best.r*.3; f.toY=best.sy()-best.r*.05;
          f.heading=Math.atan2(f.toY-f.fromY,f.toX-f.fromX); f.vx=(f.toX-f.fromX)/f.dur; f.vy=(f.toY-f.fromY)/f.dur; f.__goal=best; best.occ=f; }
      } else if(was&&!f.leaping&&f.__goal){
        f.__pad=f.__goal; f.__goal=null; if(!f.__pad.dead){ f.__pad.kick=1; f.until=e.time+2+Math.random()*4; }
      }
    }});
  }
  window.Flora={bind:function(canvas,inst,kind){ if(!inst||!inst.flock) return; var sec=canvas.parentElement;
    try{ if(kind==='butterflies') butterflies(sec,inst); else if(kind==='frogs') frogs(sec,inst); }catch(err){} }};
})();
