// Turns a small painted picture into characters. Every character cell covers a
// 2 x 4 patch of the painting. The glyph whose ink best matches the light in
// that patch is chosen, so edges, lines and shading survive the translation.
// Water, ripples and glow are worked out here too, on the graphics chip.
const GLYPHS =
  " .`'-_:,;~=+^\"!/\\|()<>?ivcxzosnuarjtfJYTLCXZOUVA0Q7123456#MWNHK&8%B@$*";
const ASPECT = 1.83;

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;

const MATCH = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D art, top, stamps, ink;
uniform vec2 size, grid;      // picture in px, picture in cells
uniform float time, line, smear, mirror, shine;
uniform int mode, count, glyphs;  // mode 0: lake below the line, 1: pond seen from above, 2: dry
uniform vec4 rings[32];       // x, y, age, strength
uniform vec3 tint;
layout(location=0) out vec4 glyph; layout(location=1) out vec4 light;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
// Slope of the water surface where the rings pass.
vec2 slope(vec2 p, float squash){
  vec2 s=vec2(0);
  for(int i=0;i<count;i++){ vec4 r=rings[i]; vec2 d=p-r.xy; d.y/=squash; float l=length(d)+.001;
    float x=l-r.z*(95.+r.w*30.), wide=9.+r.z*9.;
    s+=d/l*r.w*exp(-r.z*1.35)*exp(-x*x/(2.*wide*wide))*cos(x*.24); }
  return s; }
vec3 pick(sampler2D t, vec2 p){ return texture(t,clamp(p/size,.001,.999)).rgb; }
vec3 lake(vec2 p){
  float d=(p.y-line)/(size.y-line); vec2 ring=slope(p,.26)*step(.004,d);
  float t=time;
  vec2 off=vec2(noise(vec2(p.x*.018,p.y*.33+t*.9))-.5, noise(vec2(p.x*.026+7.,p.y*.4-t*.8))-.5)*(9.+74.*d)*vec2(.75,1.)+ring*vec2(34.,60.);
  float y=line-3.-(p.y-line)*(line/(size.y-line))*mirror+off.y;
  vec3 c=vec3(0); float sum=0.;
  for(int j=0;j<6;j++){ float f=float(j), k=1./(1.+f*.5); c+=pick(art,vec2(p.x+off.x*(1.+f*.18),min(line-2.,y-(f-1.5)*(6.+smear*(.4+d)))))*k; sum+=k; }
  c/=sum;
  float dash=smoothstep(.3,.8,noise(vec2(p.x*.055+sin(p.y)*9.+t*.35,floor(p.y/(size.y/grid.y))*1.7-t*.25)));
  float glint=max(0.,ring.x*.8-ring.y)*1.1;
  return c*shine*(.16+1.35*dash)*(1.-d*.25)+tint*(.35+.5*dash)*(1.-d*.45)+(c*1.6+tint*2.5)*glint; }
float caustic(vec2 p){
  float t=time*.5+20.; vec2 q=mod(p*.0125,6.2831853)-250., i=q; float c=1.;
  for(int n=0;n<4;n++){ float s=t*(1.-3.2/float(n+1)); i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
    c+=1./length(vec2(q.x/(sin(i.x+s)/.006),q.y/(cos(i.y+s)/.006))); }
  c=1.17-pow(c/4.,1.4); return clamp(pow(abs(c),8.)*1.3,0.,1.3); }
vec3 pond(vec2 p){
  vec2 s=slope(p,.92);
  s+=(vec2(noise(p*.012+time*.22),noise(p*.012+9.-time*.2))-.5)*.32;
  vec3 c=pick(art,p+s*17.);
  float k=caustic(p+s*30.);
  c*=.8+k*.75; c+=vec3(.02,.075,.075)*k;
  float g=dot(s,normalize(vec2(-.5,-.85)));
  return c+vec3(.62,.86,.84)*pow(max(0.,g),1.5)*.95; }
vec3 world(vec2 p){
  vec3 c = mode==1 ? pond(p) : (mode==0&&p.y>line ? lake(p) : pick(art,p));
  vec2 q=p; if(mode==1) q+=slope(p,.92)*4.;
  vec4 o=texture(top,q/size); return c*(1.-o.a)+o.rgb; }
void main(){
  ivec2 cell=ivec2(gl_FragCoord.x,grid.y-gl_FragCoord.y);
  vec2 unit=size/grid; vec3 all=vec3(0); float v[8]; float peak=0.;
  for(int i=0;i<8;i++){ vec2 q=vec2(float(i%2)*.5+.25,float(i/2)*.25+.125);
    vec3 c=max(vec3(0),world((vec2(cell)+q)*unit)); all+=c; v[i]=max(dot(c,vec3(.3,.55,.15)),max(c.r,max(c.g,c.b))*.8); peak=max(peak,v[i]); }
  all/=8.;
  vec4 st=texelFetch(stamps,cell,0);
  if(st.a>0.){ glyph=st; light=vec4(max(all,st.rgb),1.); return; }
  float mean=0.; for(int i=0;i<8;i++) mean+=v[i]/8.;
  float body=clamp(pow(peak,.74)*1.1,0.,1.), grain=hash(vec2(cell)*.37+.1);
  int best=0; float score=1e9, flatness=pow(mean/max(peak,.001),3.), loose=mix(.12,.42,flatness)*body, shape=mix(1.,.5,flatness), aim=0.;
  for(int i=0;i<8;i++) aim+=pow(v[i]/max(peak,.001),1.5)*body/8.;
  if(peak>.018) for(int k=0;k<glyphs;k++){
    vec4 a=texelFetch(ink,ivec2(k,0),0), b=texelFetch(ink,ivec2(k,1),0); float m=dot(a+b,vec4(.125)), e=(aim-m)*(aim-m)*9.;
    for(int i=0;i<8;i++){ float want=pow(v[i]/peak,1.5)*body, have=i<4?a[i]:b[i-4]; float x=(want-aim)-(have-m)+aim*flatness*(i<2?-.75:i<4?.35:i<6?.75:-.35); e+=x*x*shape; }
    e+=hash(vec2(float(k)*1.37+grain*57.,grain*91.+float(k)*.11))*loose;            // neighbours of equal light still differ a little
    if(e<score){ score=e; best=k; } }
  float gain=pow(max(peak,.001),-.22);
  glyph=vec4(min(vec3(1),all*gain*mix(1.,peak/max(mean,.001),.45)),float(best)/255.);
  light=vec4(all,1.); }`;

const SHOW = `#version 300 es
precision highp float;
uniform sampler2D cells, light, sheet, veil; uniform vec2 grid, screen; uniform float glyphs, bloom;
out vec4 color;
vec3 haze(vec2 u, float lod){ vec2 e=exp2(lod)*.5/grid; vec3 c=vec3(0);
  c+=textureLod(light,u+e*vec2(1,.5),lod).rgb; c+=textureLod(light,u+e*vec2(-1,-.5),lod).rgb;
  c+=textureLod(light,u+e*vec2(.5,-1),lod).rgb; c+=textureLod(light,u+e*vec2(-.5,1),lod).rgb; return c*.25; }
void main(){
  vec2 u=gl_FragCoord.xy/screen, g=vec2(u.x,1.-u.y)*grid, f=fract(g); ivec2 c=ivec2(g);
  vec4 s=texelFetch(cells,ivec2(c.x,int(grid.y)-1-c.y),0);
  float mark=texture(sheet,vec2((floor(s.a*255.+.5)+f.x)/glyphs,f.y)).r;
  vec3 b=haze(u,1.)*.3+haze(u,2.)*.28+haze(u,3.)*.26+haze(u,4.4)*.24;
  float q=texture(veil,vec2(u.x,1.-u.y)).r;
  vec3 floorLight=texture(light,u).rgb;
  vec3 o=s.rgb*mark*1.3*q+floorLight*.2*mix(.5,1.,q)+b*b*bloom*.85*mix(.3,1.,q)+b*.05*q;
  color=vec4(1.-exp(-o*1.3),1.); }`;

function makeRenderer(canvas) {
  const art = document.createElement("canvas"),
    top = document.createElement("canvas");
  const g = art.getContext("2d", { alpha: false }),
    o = top.getContext("2d");
  let W = 1, H = 1, width = 1, height = 1, stamps = new Uint8Array(4), veil = new Uint8Array(1), dirty = true, used = false;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  const index = Object.fromEntries([...GLYPHS].map((c, i) => [c, i]));
  const api = {
    art: g,
    top: o,
    cols: () => W,
    // Put one exact character on the picture, for sparks and drops.
    stamp(x, y, char, r, gr, b) {
      const i = Math.floor((x / width) * W), j = Math.floor((y / height) * H);
      if (i < 0 || j < 0 || i >= W || j >= H) return;
      const k = 4 * (i + j * W);
      if (stamps[k + 3] && stamps[k] + stamps[k + 1] + stamps[k + 2] > r + gr + b) return;
      stamps[k] = min(255, r); stamps[k + 1] = min(255, gr); stamps[k + 2] = min(255, b); stamps[k + 3] = index[char] || 1;
      used = true;
    },
    wipe() {
      if (used) stamps.fill(0);
      used = false;
    },
    resize(w, h, cell, density) {
      width = w; height = h;
      W = Math.max(8, Math.round(w / cell));
      H = Math.max(8, Math.round(h / (cell * ASPECT)));
      art.width = top.width = W * 2;
      art.height = top.height = H * 4;
      for (const c of [g, o]) c.setTransform((W * 2) / w, 0, 0, (H * 4) / h, 0, 0);
      canvas.width = Math.round(w * density);
      canvas.height = Math.round(h * density);
      stamps = new Uint8Array(W * H * 4);
      veil = new Uint8Array(W * H).fill(255);
      dirty = true;
      return { W, H, veil };
    },
  };
  const { min } = Math;

  // Draw each glyph once: a sheet for the screen, and its ink in 8 parts for matching.
  function sheet(scale) {
    const gw = Math.max(8, Math.ceil(scale)), gh = Math.ceil(gw * ASPECT), n = GLYPHS.length;
    const c = document.createElement("canvas");
    c.width = gw * n; c.height = gh;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#000"; x.fillRect(0, 0, c.width, gh);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "bold " + gw * 1.68 + "px Menlo,Consolas,'DejaVu Sans Mono',monospace";
    for (let i = 0; i < n; i++) {
      x.save(); x.beginPath(); x.rect(i * gw, 0, gw, gh); x.clip();
      x.fillText(GLYPHS[i], (i + 0.5) * gw, gh * 0.54);
      x.restore();
    }
    const data = x.getImageData(0, 0, c.width, gh).data, ink = new Float32Array(n * 8);
    let most = 0;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 8; k++) {
        const x0 = Math.floor(i * gw + ((k % 2) * gw) / 2), x1 = Math.floor(i * gw + ((k % 2) + 1) * gw / 2);
        const y0 = Math.floor((Math.floor(k / 2) * gh) / 4), y1 = Math.floor(((Math.floor(k / 2) + 1) * gh) / 4);
        let sum = 0;
        for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) sum += data[4 * (a + b * c.width)];
        ink[i * 8 + k] = sum / 255 / ((x1 - x0) * (y1 - y0));
        most = Math.max(most, ink[i * 8 + k]);
      }
    for (let i = 0; i < ink.length; i++) ink[i] = Math.min(1, ink[i] / (most * 0.82));
    return { canvas: c, ink, n };
  }

  if (!gl || !setup()) fallback();
  return api;

  function setup() {
    const build = (frag) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
        gl.attachShader(p, s);
      }
      gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
      const at = {};
      return { p, u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
    };
    let match, show, tex, frame;
    function start() {
      match = build(MATCH); show = build(SHOW);
      if (!match || !show) return false;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tex = {};
      for (const n of ["art", "top", "stamps", "ink", "sheet", "veil", "cells", "light"]) {
        tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[n]);
        const near = n === "stamps" || n === "ink" || n === "cells" ? gl.NEAREST : gl.LINEAR;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n === "light" ? gl.LINEAR_MIPMAP_LINEAR : near);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      frame = gl.createFramebuffer(); dirty = true;
      return true;
    }
    if (!start()) return false;
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", start);
    const put = (unit, name) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]); };
    let marks = 0;
    api.present = (s) => {
      if (gl.isContextLost()) return;
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (dirty) {
        const a = sheet(canvas.width / W); marks = a.n;
        put(0, "sheet"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a.canvas);
        const rows = new Float32Array(a.n * 8);
        for (let i = 0; i < a.n; i++) for (let k = 0; k < 8; k++) rows[(k < 4 ? 0 : a.n * 4) + i * 4 + (k % 4)] = a.ink[i * 8 + k];
        put(0, "ink"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, a.n, 2, 0, gl.RGBA, gl.FLOAT, rows);
        for (const n of ["cells", "light"]) { put(0, n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.cells, 0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex.light, 0);
        put(0, "veil"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, H, 0, gl.RED, gl.UNSIGNED_BYTE, veil);
        dirty = false;
      }
      put(0, "art"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      put(1, "top"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, top);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      put(2, "stamps"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, stamps);
      put(3, "ink");
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.viewport(0, 0, W, H); gl.useProgram(match.p);
      const u = match.u, rings = s.rings.slice(-32);
      ["art", "top", "stamps", "ink"].forEach((n, i) => gl.uniform1i(u(n), i));
      gl.uniform2f(u("size"), width, height); gl.uniform2f(u("grid"), W, H);
      gl.uniform1f(u("time"), s.time % 3600); gl.uniform1f(u("line"), s.line);
      gl.uniform1f(u("mirror"), s.mirror || 0.62); gl.uniform1f(u("shine"), s.shine || 1); gl.uniform1f(u("smear"), s.smear || 10);
      gl.uniform1i(u("mode"), s.mode); gl.uniform1i(u("count"), rings.length); gl.uniform1i(u("glyphs"), marks);
      gl.uniform3fv(u("tint"), s.tint);
      if (rings.length) gl.uniform4fv(u("rings"), rings.flatMap((r) => [r.x, r.y, s.time - r.t, r.size]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      put(0, "cells"); put(1, "light"); gl.generateMipmap(gl.TEXTURE_2D); put(2, "sheet"); put(3, "veil");
      gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(show.p);
      ["cells", "light", "sheet", "veil"].forEach((n, i) => gl.uniform1i(show.u(n), i));
      gl.uniform2f(show.u("grid"), W, H); gl.uniform2f(show.u("screen"), canvas.width, canvas.height);
      gl.uniform1f(show.u("glyphs"), marks); gl.uniform1f(show.u("bloom"), s.bloom || 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      api.wipe();
    };
    return true;
  }

  // Without WebGL the same painting is shown with plain shading and a mirrored lake.
  function fallback() {
    let c2 = canvas.getContext("2d");
    if (!c2) { const next = canvas.cloneNode(); canvas.replaceWith(next); canvas = next; c2 = canvas.getContext("2d"); }
    const small = document.createElement("canvas"), s2 = small.getContext("2d", { willReadFrequently: true });
    const ramp = " .:-=+*xo#%@";
    api.slow = true;
    api.canvas = canvas;
    api.present = (s) => {
      if (small.width !== W || small.height !== H) { small.width = W; small.height = H; }
      s2.drawImage(art, 0, 0, W, H);
      if (s.mode === 0) {
        const l = Math.round((s.line / height) * H);
        s2.save(); s2.translate(0, l); s2.scale(1, -1); s2.globalAlpha = 0.5;
        s2.fillStyle = "#04101a"; s2.fillRect(0, l - H, W, H - l);
        s2.drawImage(art, 0, art.height * (s.line / height) * 0.35, art.width, art.height * (s.line / height) * 0.65, 0, l - H, W, H - l);
        s2.restore();
      }
      s2.drawImage(top, 0, 0, W, H);
      const d = s2.getImageData(0, 0, W, H).data, u = canvas.width / W, v = canvas.height / H;
      c2.fillStyle = "#050c17"; c2.fillRect(0, 0, canvas.width, canvas.height);
      c2.font = "bold " + u * 1.68 + "px monospace"; c2.textAlign = "center"; c2.textBaseline = "middle";
      for (let k = 0; k < W * H; k++) {
        const mark = stamps[4 * k + 3], q = mark ? stamps : d;
        const r = q[4 * k], a = q[4 * k + 1], b = q[4 * k + 2], most = Math.max(r, a, b);
        if (most < 14) continue;
        const lift = (Math.pow(most / 255, 0.6) * 255) / most;
        c2.globalAlpha = veil[k] / 255;
        c2.fillStyle = `rgb(${r * lift},${a * lift},${b * lift})`;
        c2.fillText(mark ? GLYPHS[mark] : ramp[Math.min(11, Math.floor(Math.pow(most / 255, 0.7) * 12))], ((k % W) + 0.5) * u, (Math.floor(k / W) + 0.5) * v);
      }
      c2.globalAlpha = 1;
      api.wipe();
    };
  }
}
