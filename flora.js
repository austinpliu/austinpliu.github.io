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
    var o=this.o, s=o.len/o.n, x=o.x, y=o.y, a=-PI/2+o.a0, P=this.P, b=w*o.flex+Math.sin(t*1.9+this.ph)*o.flex*.12*w;
    var lean=(o.a0+b)>=0?1:-1, droop=this.load*.22*lean;
    for(var i=0;i<o.n;i++){ var k=(i+1)/o.n;
      a+=o.curve+(o.curl||0)*Math.pow(k,4)+(b+droop)*2*k/o.n;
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
      var x=p[0]+(q[0]-p[0])*u, y=p[1]+(q[1]-p[1])*u, A=p[2]+a.rest+a.flut*Math.sin(t*2.3+a.ph)*(.4+.6*Math.abs(w));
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

  /* ---------- what grows where ---------- */
  // u = distance from the page's outer edge, so each side can be laid out the same way and mirrored
  function plant(p,R,U){
    var W=p.W, H=p.H, s=p.side==='pl'?-1:1, k=clamp(W/330,.62,1.25), top=clamp(H-380,120,620)/Math.max(1,k);
    var X=function(u){ return s<0?u:W-u; }, base=H-4, g=p.g;
    function stem(o){ var st=new Stem(E('g',null,g),o); p.stems.push(st); return st; }
    function flower(a,st){ a.st=st; p.flowers.push(a); }
    var kind=p.kind;

    if(kind==='fern'){               // Work, left: botanical fern fronds
      [[50,.95,-.1],[118,.78,.06],[24,.62,-.26]].forEach(function(f,i){
        var len=top*f[1]*k*.9, n=16, st=stem({x:X(f[0]*k),y:base,len:len,n:n,a0:s*-1*f[2]+s*.08,curve:s*.012,curl:s*.5,flex:.07,width:1,stroke:INK,ph:i});
        for(var q=.9;q<n-.6;q+=.78){ var side=(Math.round(q/.78)%2)?1:-1, L=len*.22*Math.pow(1-q/n,.75)*(q<2?.75:1);
          st.add(q,side*1.12,pinna(E('g'),L),.05); }
      });
      for(var i=0;i<4;i++){ var len=top*(.22+R()*.18)*k;
        stem({x:X((150+R()*80)*k),y:base,len:len,n:7,a0:s*(-.05+R()*.25),curve:s*.02,flex:.15,kind:'blade',width:3.2,fill:WASH,stroke:INK,sw:.6,ph:i}); }
    }
    if(kind==='grass'){              // Work, right: natural grasses with seed heads
      for(var i2=0;i2<9;i2++){ var len2=top*(.3+R()*.45)*k;
        stem({x:X((24+R()*170)*k),y:base,len:len2,n:9,a0:s*(-.18+R()*.4),curve:s*(.015+R()*.03),flex:.16,kind:'blade',width:3.5+R()*2.5,fill:U('blade'),ph:i2}); }
      for(var j=0;j<3;j++){ var len3=top*(.55+R()*.35)*k, st3=stem({x:X((50+R()*130)*k),y:base,len:len3,n:10,a0:s*(.04+R()*.2),curve:s*.02,flex:.18,width:.9,stroke:'#8E9468',ph:j+3});
        for(var q2=6.5;q2<10;q2+=.45) st3.add(q2,(Math.round(q2/.45)%2?1:-1)*(1.9+R()*.4),spikelet(E('g'),11*k,U),.15); }
    }
    if(kind==='cosmos'){             // Campus, left: botanical cosmos with buds
      for(var c=0;c<5;c++){ var lenc=top*(.45+R()*.5)*k, r=(17+R()*5)*k,
          stc=stem({x:X((26+c*34+R()*20)*k),y:base,len:lenc,n:12,a0:s*(-.2+R()*.42),curve:s*(R()-.5)*.03,flex:.1,width:1.1,stroke:INK,ph:c});
        for(var l=2;l<9;l+=2.3) stc.add(l,(l%2?1:-1)*.7,leafB(E('g'),(24+R()*12)*k,3*k,false),.08);
        if(R()<.5) stc.add(7.5,(R()<.5?1:-1)*.5,bud(E('g'),8*k),.1);
        flower(stc.add(12,0,cosmos(E('g'),r,r*.5),.05,r*.5),stc); }
    }
    if(kind==='meadow'){             // Campus, right: natural lavender and daisies
      for(var v=0;v<7;v++){ var lenv=top*(.4+R()*.35)*k, stv=stem({x:X((28+R()*150)*k),y:base,len:lenv,n:10,a0:s*(-.12+R()*.34),curve:s*(R()-.5)*.02,flex:.12,width:1.3,stroke:'#7E9070',ph:v});
        stv.add(.6,s*-1.1,leafR(E('g'),16*k,2*k,U),.04); stv.add(1.1,s*1.1,leafR(E('g'),14*k,1.8*k,U),.04);
        var L4=lenv*.26; flower(stv.add(10,0,lavender(E('g'),L4,U),.04,L4*.45),stv); }
      for(var dz=0;dz<3;dz++){ var lend=top*(.3+R()*.3)*k, rd=(16+R()*4)*k, std=stem({x:X((70+R()*130)*k),y:base,len:lend,n:10,a0:s*(-.1+R()*.3),curve:s*(R()-.5)*.03,flex:.11,width:1.7,stroke:'#6E8C5A',ph:dz+7});
        std.add(2.5,.8,leafR(E('g'),20*k,3.6*k,U),.06); std.add(4.5,-.8,leafR(E('g'),18*k,3.2*k,U),.06);
        flower(std.add(10,0,daisy(E('g'),rd,rd*.4,U),.04,rd*.4),std); }
    }
    if(kind==='pondB'||kind==='pondR'){  // Photos: a pond with lily pads, reeds on one side and iris leaves on the other
      var b=kind==='pondB';
      for(var r2=0;r2<(b?6:7);r2++){ var lr=top*(.35+R()*.5)*k;
        stem({x:X((14+R()*120)*k),y:base,len:lr,n:9,a0:s*(-.12+R()*.3),curve:s*(R()-.4)*.02,flex:.1,kind:'blade',width:(b?4:5.5)+R()*2,fill:b?WASH:U('blade'),stroke:b?INK:'none',sw:.7,ph:r2}); }
      if(b) for(var ct=0;ct<3;ct++){ var lct=top*(.55+R()*.35)*k, stt=stem({x:X((34+ct*30)*k),y:base,len:lct,n:10,a0:s*(-.05+R()*.15),curve:s*.008,flex:.07,width:1.2,stroke:INK,ph:ct+4});
        stt.add(7.6,0,cattail(E('g'),lct*.16),.02); }
      var py0=Math.max(410,H*.5), cnt=H-26-py0>80?5:0;
      for(var pd=0;pd<cnt;pd++){ var pr=(24+R()*12)*k, pu=(40+R()*(W-170))*1, pyy=py0+(H-26-py0)*(pd+R()*.6)/cnt;
        p.pads.push(new Pad(g,X(clamp(pu,30,W-110)),pyy,pr,R()*6.28,b?'b':'r',U)); }
      if(!b){ var lp=p.pads[1]; if(lp) p.extra.push(lotus(g,lp.x+lp.r*.15,lp.y-2,15*k,U)); }
    }
    if(kind==='bambooR'||kind==='bambooB'){  // Outside: bamboo, natural on one side and drawn on the other
      var nat=kind==='bambooR';
      for(var bc=0;bc<(nat?3:2);bc++){ var lb=top*(.7+R()*.3)*k*(bc===2?.65:1), wb=(nat?7:6)*k*(bc===2?.8:1), nb=9;
        var stb=stem({x:X((46+bc*44+R()*12)*k),y:base+8,len:lb,n:nb,a0:s*(.02+bc*.05),curve:s*.004,flex:.045,width:wb,stroke:nat?'#7E9A59':'#D3DCC0',under:nat?null:INK,hl:nat?'rgba(240,244,214,.35)':null,ph:bc});
        for(var nd=1;nd<nb;nd++) stb.add(nd,0,node(E('g'),wb,nat?'#56713F':INK),0);
        for(var lf=4;lf<nb;lf+=(nat?1:1.5)){ var cl=E('g'); for(var m=0;m<(nat?3:2);m++){ var Lb=(34+R()*16)*k, gr=E('g',{transform:'rotate('+((R()<.5?-1:1)*(95+R()*50))+')'},cl);
            if(nat) leafR(gr,Lb,4.4*k,U); else leafB(gr,Lb,4.2*k,false); }
          stb.add(lf+.05,0,cl,.1); }
      }
    }
  }

  /* ---------- panes, one in each side margin of a section ---------- */
  var PLAN={'s-work':['fern','grass'],'s-campus':['cosmos','meadow'],'s-photos':['pondB','pondR'],'s-outside':['bambooR','bambooB']};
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
  function frame(ts){ var t=ts/1000, any=false;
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
