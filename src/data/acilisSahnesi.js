/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AÇILIŞ SAHNESİ (WebGL2 zerre motoru)
   src/data/acilisSahnesi.js

   Harfler girdap hâlinde döner, ortada şemse belirir, ciltli kitap harf harf örülür; kitap Arapça kitap gibi
   (sırtı sağda) açılır, yapraklar çevrilir. İki bitiş var (BITIS), her açılışta biri gelir: zerreler giriş çerçevesinin ve rozetin
   gerçek çiziminden örneklenen noktalara iner, sonra asıl çizim (AcilisSahnesi) onların yerini alır.
   Kitabın renkleri sabit; zemin, harfler ve yıldızlar temanın renkleri.
   • Her zerre bir harf (atlas): uzaktan doku, yakından yazı. Yüzeyler dolgu noktası + üstünde harfler.
   • Sahne bir kez üretilir (tek VBO); her nesne kendi dönüşümüyle tek çağrıda çizilir.
   • Parıltı: sahne dokusu → 1/4 ve 1/16 bulanık kopya → birleştirme.
   • WebGL2 yoksa null döner; çağıran eski giriş ekranını gösterir.
   ═══════════════════════════════════════════════════════════════════════════ */

const PI = Math.PI
const kis = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const yum = (v) => { v = kis(v); return v * v * (3 - 2 * v) }
const ara = (a, b, t) => a + (b - a) * t
const evre = (t, a, b) => yum((t - a) / (b - a))

function uretec(tohum) {
  let a = tohum >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ── Matris yardımcıları (sütun öncelikli) ── */
const M = {
  bir: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  carp(a, b) {
    const o = new Array(16)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]
      o[i * 4 + j] = s
    }
    return o
  },
  tas: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  olc: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  donZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] },
  donX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] },
  donY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] },
  persp(fov, en, n, f) {
    const g = 1 / Math.tan(fov / 2), d = 1 / (n - f)
    return [g / en, 0, 0, 0, 0, g, 0, 0, 0, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0]
  },
  bak(g, h, y) {
    let zx = g[0] - h[0], zy = g[1] - h[1], zz = g[2] - h[2]
    let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l
    let xx = y[1] * zz - y[2] * zy, xy = y[2] * zx - y[0] * zz, xz = y[0] * zy - y[1] * zx
    l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * g[0] + xy * g[1] + xz * g[2]), -(yx * g[0] + yy * g[1] + yz * g[2]), -(zx * g[0] + zy * g[1] + zz * g[2]), 1]
  },
  uygula(m, x, y, z) {
    return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]
  },
}

/* ── Gölgelendiriciler ── */
const ZERRE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos;
layout(location=1) in vec4 a_sc;
layout(location=2) in vec4 a_col;
layout(location=3) in vec4 a_prm;
layout(location=4) in vec4 a_gal;  // yarıçap, açı, gecikme, küme (0 dağılır, 1 şemse/yerinde)
layout(location=5) in vec4 a_hed;  // hedef x, y (NDC), saydamlık (0: hedefsiz), boy (px)
layout(location=6) in vec4 a_yol;  // yol sapması x, y (NDC), gecikme, galakside görünürlük
uniform mat4 u_vp, u_model;
uniform vec4 u_hinge;  // açı, kıvrım, sayfa kabarması, menteşeli mi (1 ön yarı, 2 sabit yarı)
uniform vec4 u_asm;    // t0, süre, yayılma, kip (0 girdap, 1 yükseliş, 2 yok, 4 pırıltı)
uniform vec4 u_misc;   // zaman, px/dünya, saydamlık, pencere ışığı
uniform vec3 u_kam;    // kamera konumu
uniform vec4 u_gal;    // dağılma: t0, süre, yayılma, var mı
uniform vec4 u_hed;    // hedefe iniş: t0, süre, yayılma, var mı
uniform vec4 u_ek;     // en/boy, kıvrılma, şemse dönüşü, şemse ölçeği
uniform vec3 u_ac, u_zm; // tema vurgu ve zemin rengi (0–1)
out vec4 v_col;
out float v_glyph;
out float v_ps;
const float PI=3.14159265;
void main(){
  float t=u_misc.x;
  vec3 p=a_pos;
  int fl=int(a_prm.w+0.5);
  float u=clamp(p.x,0.,1.);
  if((fl&4)!=0) p.y+=u_hinge.z*sin(u*PI);
  if((fl&128)!=0) p.y+=u_hinge.z*sin(u*PI)*(u_hinge.w>.5&&u_hinge.w<1.5?1.-p.y/.122:p.y/.122);   // blok kenarı sayfanın kavisini izler
  vec3 yon=vec3(0.,1.,0.);
  if(u_hinge.w>1.5) p.y-=0.122;   // YH: sabit yarı da menteşe ekseninden döner (kitap bitip kapanırken)
  if(u_hinge.w>0.5){
    float a=u_hinge.x+u_hinge.y*sin(u*PI);
    float c=cos(a), s=sin(a);
    p=vec3(p.x*c-p.y*s, p.x*s+p.y*c, p.z); yon=vec3(-s,c,0.);
  }
  vec4 w=u_model*vec4(p,1.);
  float q=1., al=u_misc.z, boy=1.;
  // yalnız bir yüze ait olanlar (yaprağın yazıları, ayraç) öbür yüzden görünmez
  if((fl&96)!=0){ float bak=dot(mat3(u_model)*yon,u_kam-w.xyz); if(((fl&32)!=0)==(bak<0.)) al=0.; }
  vec3 col=a_col.rgb;
  if(u_asm.w<0.5){
    q=clamp((t-u_asm.x-a_prm.x*u_asm.z)/u_asm.y,0.,1.); q=q*q*(3.-2.*q);
    float r=a_sc.x, th=a_sc.y+t*(1.25/(0.32+r));
    vec3 sc=vec3(r*cos(th), a_sc.z+0.05*sin(th*3.+t), r*sin(th));
    w.xyz=mix(sc,w.xyz,q);
    al*=smoothstep(a_sc.w,a_sc.w+0.35,t);
    // girdapta zerrelerin yalnız bir kısmı harf olarak görünür (seyrek, okunur); kalanı yerine otururken belirir
    float gor=step(fract(a_sc.y*13.7+a_sc.x*3.1),.11);
    al*=max(gor,smoothstep(.05,.6,q));
    boy=mix(2.+3.2*exp(-a_sc.w*2.),1.,q);
    vec3 hc=mix(u_ac*1.12,mix(u_ac,u_zm,.35),smoothstep(.12,.8,r));
    col=mix(hc*(.8+.35*fract(a_sc.y*7.3)),col,q);
  } else if(u_asm.w<1.5){
    q=clamp((t-u_asm.x-a_prm.x*u_asm.z)/u_asm.y,0.,1.); q=q*q*(3.-2.*q);
    w.xyz+=a_sc.xyz*(1.-q);
    al*=q;
    col=mix(col*1.3,col,smoothstep(.3,1.,q));
  } else if(u_asm.w>3.5){
    al*=pow(.5+.5*sin(t*a_sc.x+a_sc.y),10.);
    boy=.6+al*1.6;
  }
  if((fl&2)!=0) col=mix(col,vec3(1.,.74,.36)*1.25,u_misc.w);
  if((fl&8)!=0) w.xyz+=normalize(u_kam-w.xyz)*.012;   // mürekkep/yaldız: komşu dolgu noktalarının altında kalmasın
  float h=0., yil=0., rnd=fract(sin(dot(a_gal.xy,vec2(12.9898,78.233)))*43758.5453);
  if(u_gal.w>.5){
    float g=clamp((t-u_gal.x-a_gal.z*u_gal.z)/u_gal.y,0.,1.); g=g*g*(3.-2.*g);
    if(a_gal.w<.5){
      // kutupsal ara değer: zerre ileri doğru dönerek kendi yörüngesine açılır
      float r0=length(w.xz), a0=atan(w.z,w.x), ro=a_gal.x;
      float a=a0+(mod(a_gal.y-a0,2.*PI)+max(t-u_gal.x,0.)*(.22+.42/(.35+ro)))*g;
      float r=mix(r0,ro,g)+sin(g*PI)*.1;
      w.xyz=vec3(r*cos(a), mix(w.y, .22+(rnd-.5)*.16*exp(-ro*2.5), g), r*sin(a));
      col=mix(col,mix(col*1.1,mix(u_ac*(.75+.5*rnd),vec3(.93,.72,.36),step(.8,fract(rnd*7.7))),.68),g);
      boy*=mix(1.,.72+1.3*pow(rnd,7.),g); yil=g;   // yıldızlar da harf; birkaçı iri
      al*=mix(1.,a_yol.w,smoothstep(0.,.8,g));
    } else {
      float c=cos(u_ek.z), s=sin(u_ek.z);
      w.xz=mat2(c,s,-s,c)*w.xz*u_ek.w;
      boy*=u_ek.w; if(u_hed.w<.5) al*=a_yol.w;
    }
  }
  vec4 cp=u_vp*w;
  float ps=a_prm.z*u_misc.y/max(cp.w,.05)*boy;
  if(u_hed.w>.5){
    h=clamp((t-u_hed.x-a_yol.z*u_hed.z)/u_hed.y,0.,1.); h=h*h*(3.-2.*h);
    if(a_hed.z>0.){
      vec2 en=vec2(u_ek.x,1.), a=cp.xy/cp.w*en, b=a_hed.xy*en, m=mix(a,b,.45);
      float c=cos(u_ek.y), s=sin(u_ek.y);
      m=mat2(c,-s,s,c)*m+a_yol.xy*en;
      vec2 p=mix(mix(a,m,h),mix(m,b,h),h);
      cp.xy=p/en*cp.w;
      col=mix(col,u_ac,smoothstep(.1,.9,h));
      al=mix(al,a_hed.z,smoothstep(0.,1.,h));
      ps=mix(ps,a_hed.w,smoothstep(.2,1.,h));
    } else if((fl&24)==8) ps*=1.-clamp(h*3.,0.,1.);   // mürekkep küçülerek gider (saydamlaşsa altındaki kâğıdı deler)
    else { al*=1.-h; if(u_gal.w>.5) ps*=1.-h*.8; }   // sönen yıldız büyümez, küçülür
    if(u_gal.w<.5) al*=max(a_yol.w,step(.004,h));     // henüz kalkmamış mürekkep zerresi görünmez
    else if(a_gal.w>.5) al*=mix(a_yol.w,1.,smoothstep(.3,.7,h));
  }
  gl_Position=cp;
  if(ps<.35) al=0.;
  gl_PointSize=clamp(ps,1.,96.);
  v_ps=gl_PointSize;
  v_col=vec4(col*al,al);
  v_glyph=(((fl&1)!=0 && q>.72 && yil<.35) || (h>.75 && a_hed.z>0.))?1.:a_prm.y;
}`
const ZERRE_FS = `#version 300 es
precision mediump float;
in vec4 v_col;
in float v_glyph;
in float v_ps;
uniform sampler2D u_atlas;
uniform float u_add;
out vec4 o;
void main(){
  vec2 cell=vec2(mod(v_glyph,8.),floor(v_glyph/8.));
  // küçük zerrede harf, yüksek mip düzeyinde silinmesin: düzey sınırlı, eşik boya göre
  float lod=clamp(log2(64./v_ps)-1.,0.,2.5);
  float a=textureLod(u_atlas,(cell+gl_PointCoord)/8.,lod).a;
  if(u_add<.5){
    float esik=mix(.12,.42,smoothstep(3.,12.,v_ps));
    if(a<esik || v_col.a<.02) discard;
    o=v_col;
  } else if(u_add>1.5) o=vec4(0.,0.,0.,a*v_col.a*.025);   // gölge: altındaki rengi koyulaştırır
  else o=vec4(v_col.rgb*a,0.);
}`
const EKRAN_VS = `#version 300 es
layout(location=0) in vec2 a;
out vec2 v_uv;
void main(){ v_uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`
const SUZ_FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_t;
uniform vec2 u_px;
uniform float u_esik;
out vec4 o;
void main(){
  vec3 s=vec3(0.); float al=0.;
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec4 c=texture(u_t,v_uv+vec2(i,j)*u_px*1.5);
    s+=max(c.rgb-u_esik,0.); al+=c.a;
  }
  o=vec4(s/9.,al/9.);
}`
const BIRLES_FS = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_s, u_b1, u_b2;
uniform vec2 u_ekran;
uniform vec4 u_p;     // zaman, parıltı, zemin ışığı, gölge
uniform vec3 u_zm, u_ac;
uniform float u_koyu;
uniform vec4 u_nur;   // çekirdek parıltısı: merkez (uv), güç, genişlik
out vec4 o;
vec3 zemin(vec2 uv){
  vec2 p=(uv-vec2(.5,.52))*vec2(u_ekran.x/u_ekran.y,1.);
  float r=length(p);
  vec3 c=u_zm;
  c=mix(c,mix(c*1.05+.015,u_ac,.08+.1*u_koyu),exp(-r*r*4.)*u_p.z*smoothstep(0.,.2,uv.y)*smoothstep(0.,.2,1.-uv.y));   // üst/alt kenar düz tema zemini: tuvalin bittiği yer belli olmaz
  return c;
}
void main(){
  vec4 s=texture(u_s,v_uv);
  vec3 b=texture(u_b1,v_uv).rgb*.9+texture(u_b2,v_uv).rgb*1.3;
  vec3 z=zemin(v_uv);
  float g=texture(u_b2,v_uv+vec2(0.,.022)).a;      // yumuşak gölge (sahnenin bulanık alfası, biraz aşağıda)
  vec3 c=z*(1.-s.a)*(1.-g*mix(.26,.45,u_koyu)*u_p.w)+s.rgb;
  c+=b*u_p.y;
  if(u_nur.z>0.){
    vec2 d=(v_uv-u_nur.xy)*vec2(u_ekran.x/u_ekran.y,1.);
    float m=exp(-dot(d,d)/(u_nur.w*u_nur.w))*u_nur.z*mix(1.,.6,u_koyu);
    c=mix(c,mix(mix(u_zm,vec3(1.,.985,.94),.8),mix(u_ac,vec3(1.,.9,.7),.35),u_koyu),m);
  }
  o=vec4(c,1.);
}`

function derle(gl, vs, fs) {
  const p = gl.createProgram()
  for (const [tur, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(tur)
    gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  const yer = {}
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); yer[u.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, u.name) }
  return { p, yer }
}

/* ── Harf atlası: 0 yumuşak nokta, 1 dolgu, 2… harfler ── */
const HARFLER = "ابتثجحخدذرزسشصضطظعغفقكلمنهويپچژگڭءةلاىئؤأإ".split("")
function atlasUret(font) {
  const H = 64, c = document.createElement("canvas")
  c.width = c.height = H * 8
  const x = c.getContext("2d")
  x.fillStyle = "#fff"
  const g = x.createRadialGradient(H / 2, H / 2, 0, H / 2, H / 2, H / 2)
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)")
  x.fillStyle = g; x.fillRect(0, 0, H, H)
  x.fillStyle = "#fff"
  x.beginPath(); x.roundRect ? x.roundRect(H + 6, 6, H - 12, H - 12, 14) : x.rect(H + 6, 6, H - 12, H - 12); x.fill()
  x.font = `bold ${H * 0.62}px ${font}, "Noto Naskh Arabic", serif`
  x.textAlign = "center"; x.textBaseline = "middle"
  HARFLER.forEach((h, i) => {
    const k = i + 2
    x.fillText(h, (k % 8) * H + H / 2, Math.floor(k / 8) * H + H * 0.56)
  })
  return c
}
const HARF_SAY = HARFLER.length

/* ═════════════════════════ SAHNE ÜRETİMİ ═════════════════════════ */
const KAPAK = 0.022
const BLOK = 0.1          // yarım sayfa bloğu kalınlığı
const YH = KAPAK + BLOK   // sabit yarının üst yüzü (menteşe yüksekliği)
const KABARMA = 0.055     // açık sayfaların sırttan yükselişi
const PW = 1.0, PZ = 0.68 // sayfa genişliği, yarı boy

const ALTIN = [238, 192, 104], ALTIN_K = [176, 128, 58]
const DERI = [20, 30, 74]

function sahneUret() {
  const r = uretec(1453)
  const veri = []   // [x,y,z, s0,s1,s2,s3, R,G,B, gecikme, glyph, boy, bayrak]
  const nesneler = []
  let bas = 0
  const harf = () => 2 + Math.floor(r() * HARF_SAY)
  const N = (x, y, z, c, gl, boy, gec, sc, fl) => veri.push(x, y, z, sc[0], sc[1], sc[2], sc[3], c[0], c[1], c[2], gec, gl, boy, fl)
  const yazilar = []        // sayfa harfleri: {i, u, w, satir, taraf}
  const nesne = (o) => { o.bas = bas; o.adet = veri.length / 14 - bas; bas = veri.length / 14; nesneler.push(o); return o }

  // Girdap başlangıcı: kapalı kitaptaki dünya konumuna göre
  const girdap = (X, Z) => {
    const d = Math.hypot(X, Z)
    const rr = d * 1.08 + r() * 0.14
    return [rr, Math.atan2(Z, X) - (0.9 + r() * 1.3), r() * 0.08 - 0.04,
      0.03 + rr * 0.62 + r() * 0.3]
  }
  const sabitDunya = (x, z) => [0.5 - x, z]             // aynalı + ortalı (kapalıyken)
  const tone = (c, k, n = 0) => [Math.min(255, c[0] * k + n), Math.min(255, c[1] * k + n), Math.min(255, c[2] * k + n)]

  /* ── Kapak deseni ── */
  function kapakRengi(u, w) {
    const cx = u - 0.51, cz = w
    const kenar = Math.min(u, 1.02 - u, 0.7 - Math.abs(w))
    const n = (r() - 0.5) * 16
    let c = tone(DERI, 0.85 + 0.25 * kis(kenar * 6), n)
    let altin = false
    if ((kenar > 0.034 && kenar < 0.05) || (kenar > 0.078 && kenar < 0.085)) altin = true
    else if (kenar >= 0.05 && kenar <= 0.078) {
      const s = (Math.abs(cx) > 0.44 ? w : cx) * 70
      if (Math.abs(Math.sin(s)) < 0.35 && Math.abs(kenar - 0.064) < 0.007) altin = true
    }
    // köşebentler
    const kx = Math.abs(cx) - (0.51 - 0.085), kz = Math.abs(cz) - (0.7 - 0.085)
    const kd = Math.hypot(kx, kz)
    if (kx < 0 && kz < 0 && kd < 0.2) {
      const a = Math.atan2(-kz, -kx) * 4
      if (Math.abs(kd - 0.185) < 0.008 || (kd < 0.17 && Math.abs(Math.sin(kd * 70 + a)) < 0.28) || kd < 0.035) altin = true
    }
    // şemse (dilimli badem) + salbekler
    const ex = cx / 0.21, ez = cz / 0.3
    const er = Math.hypot(ex, ez), ea = Math.atan2(ez, ex)
    const dil = 1 + 0.07 * Math.cos(ea * 16)
    if (er < dil) {
      c = tone(DERI, 0.6, n * 0.5)
      if (er > dil - 0.07) altin = true
      else {
        const yild = 0.42 * (1 + 0.3 * Math.abs(Math.cos(ea * 4)))
        if (Math.abs(er - yild) < 0.035 || er < 0.12 || (er < yild && Math.abs(Math.sin(ea * 8)) < 0.2)) altin = true
        else if (er > yild && Math.sin(er * 38 + ea * 3) > 0.35) altin = true
      }
    }
    const sz = Math.abs(cz) - 0.36
    if (sz > -0.02 && sz < 0.09 && Math.hypot(cx / 0.06, (sz - 0.035) / 0.055) < 1 + 0.12 * Math.cos(Math.atan2(sz - 0.035, cx) * 8)) altin = true
    if (Math.abs(cx) < 0.004 && Math.abs(cz) > 0.3 && Math.abs(cz) < 0.37) altin = true
    if (altin) c = tone(r() < 0.5 ? ALTIN : ALTIN_K, 0.9 + r() * 0.2)
    return [c, altin]
  }
  /* ── Sayfa deseni ── */
  function kagitRengi(u, w) {
    const n = (r() - 0.5) * 18
    const kenarKarart = (0.6 + 0.4 * kis(u * 6)) * (0.94 + 0.06 * kis((1 - u) * 10))   // cilt yerinde gölge
    return tone([178, 158, 118], kenarKarart, n)
  }
  /* Cetvel (altın + ince kırmızı) doku örneklemesine bırakılmaz, çizgi olarak çizilir: çevrilen yaprakla altındaki
     sayfada birebir aynı olunca yaprak yerine oturduğunda çizgi kaybolmuyor */
  const CIZGI = 4 | 8 | 16
  function cetvel(y, gec, sc0, dunya) {
    for (const [u0, u1, wk, boy, renk] of [[0.075, 0.94, 0.62, 0.0105, tone(ALTIN_K, 1.12)], [0.088, 0.927, 0.607, 0.0072, [168, 52, 40]]]) {
      const ekle = (u, w) => { const [X, Z] = dunya(u, w); N(u, y, w, tone(renk, (0.92 + r() * 0.12) * (0.75 + 0.25 * kis(u * 6))), 1, boy, gec(X, Z), sc0(X, Z), CIZGI | 1) }
      for (let w = -wk; w <= wk; w += 0.006) { ekle(u0, w); ekle(u1, w) }
      for (let u = u0; u <= u1; u += 0.006) { ekle(u, -wk); ekle(u, wk) }
    }
  }
  const sayfaTonu = (u, w) => (1 - 0.22 * Math.hypot((u - 0.5) * 1.3, w)) * (0.93 + r() * 0.1)
  function sayfa(gec, sc0, ust, adim, yazi, fl0, dunya, taraf) {
    for (let u = 0.012; u < PW; u += adim) for (let w = -PZ + 0.01; w < PZ; w += adim) {
      const uu = u + (r() - 0.5) * adim * 0.4, ww = w + (r() - 0.5) * adim * 0.4
      const [X, Z] = dunya(uu, ww)
      N(uu, ust, ww, tone(kagitRengi(uu, ww), sayfaTonu(uu, ww)), harf(), adim * 1.45, gec(X, Z), sc0(X, Z), 1 | fl0)
    }
    cetvel(ust + 0.001, gec, sc0, dunya)
    if (!yazi) return
    for (let s = 0; s < 15; s++) {
      const w = -0.56 + s * 0.08
      const kirmizi = s === 0 || s === 8
      let kelime = 3 + Math.floor(r() * 4)
      for (let u = 0.11; u < 0.91; u += 0.026) {
        if (--kelime < 0) { kelime = 3 + Math.floor(r() * 5); continue }
        const [X, Z] = dunya(u, w)
        const h = harf(), renk = kirmizi ? [150, 40, 34] : [40, 26, 18]
        yazilar.push({ i: veri.length / 14, u, w, satir: s, taraf, ust, h, renk })
        N(u, ust + 0.0015, w, renk, h, 0.036, gec(X, Z), sc0(X, Z), fl0 | 8)
      }
    }
  }
  const merkezGec = (X, Z) => kis(Math.hypot(X, Z) / 0.95)
  const kalinGec = () => 0.7 + r() * 0.3

  function kapakYuzu(y, gec) {
    const adim = 0.0095
    for (let u = 0; u < 1.02; u += adim) for (let w = -0.7; w < 0.7; w += adim) {
      const uu = u + (r() - .5) * adim * .3, ww = w + (r() - .5) * adim * .3
      const [c, alt] = kapakRengi(uu, ww), [X, Z] = sabitDunya(uu, ww)
      // yaldızın altı da dolu; harf biçimli yaldızın aralığından içteki kırmızı ayraç görünmesin
      if (alt) N(uu, y, ww, tone(c, 0.82), harf(), adim * 1.5, gec(X, Z), girdap(X, Z), 1)
      N(uu, y, ww, c, harf(), adim * (alt ? 1.7 : 1.5), gec(X, Z), girdap(X, Z), alt ? 8 : 1)
    }
  }
  function kapakKenari(y0, y1) {
    const kose = (u, y, w) => { const [X, Z] = sabitDunya(u, w); N(u, y, w, tone(DERI, 0.6), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
    for (let y = y0; y <= y1; y += 0.005) {
      for (let w = -0.7; w < 0.7; w += 0.008) kose(1.02, y, w)
      for (let u = 0; u < 1.02; u += 0.008) for (const s of [-1, 1]) kose(u, y, s * .7)
    }
  }

  // 1) Arka kapak + sırt
  {
    // Osmanlı cildinde arka kapak da aynı desendedir; kitap bitip kapanınca üstte bu yüz görünür
    kapakYuzu(0.001, kalinGec)
    kapakKenari(0, KAPAK)
    nesne({ ad: "arka", tur: "kati", parca: "sabit", asm: [1.2, 0.55, 0.7, 0] })
    for (let ph = 0; ph <= PI; ph += 0.07) for (let w = -0.7; w < 0.7; w += 0.011) {
      const rr = (YH + BLOK + KAPAK) / 2
      const x = -rr * Math.sin(ph) * 0.55, y = rr - rr * Math.cos(ph)
      const bant = [0, 0.25, 0.5].some(b => Math.abs(Math.abs(w) - b) < 0.016)
      const [X, Z] = sabitDunya(x, w)
      N(x, y, w, bant ? tone(ALTIN, 0.9) : tone(DERI, 0.8 + 0.3 * Math.sin(ph), (r() - .5) * 14), harf(), 0.016, kalinGec(), girdap(X, Z), bant ? 0 : 1)
    }
    // şirazeler (sırtın iki ucunda örgülü baş bantları)
    for (const zs of [-1, 1]) for (let y = KAPAK; y < YH + BLOK; y += 0.004) for (let x = 0; x < 0.035; x += 0.006) {
      const [X, Z] = sabitDunya(x, zs * 0.692)
      N(x, y, zs * 0.692, Math.floor(y * 250) % 2 ? [170, 40, 40] : ALTIN, harf(), 0.008, kalinGec(), girdap(X, Z), 0)
    }
    nesne({ ad: "sirt", tur: "kati", parca: "sirt", asm: [1.2, 0.55, 0.7, 0] })
  }
  // 2) Sağ blok (sabit): üst sayfa + kenarlar
  {
    sayfa(merkezGec, (X, Z) => girdap(X, Z), YH, 0.0115, true, 4, sabitDunya, 0)
    nesne({ ad: "sagSayfa", tur: "kati", parca: "sabit", sayfa: true, asm: [1.0, 0.6, 1.0, 0] })
    const kat = (y) => (Math.floor(y * 900) % 2 ? [176, 156, 116] : [128, 110, 78])
    for (let y = KAPAK; y < YH; y += 0.0035) {
      for (let w = -PZ; w < PZ; w += 0.009) { const [X, Z] = sabitDunya(PW, w); N(PW, y, w, tone(kat(y), 0.9, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
      for (let u = 0.01; u < PW; u += 0.009) for (const s of [-1, 1]) {
        const [X, Z] = sabitDunya(u, s * PZ); N(u, y, s * PZ, tone(kat(y), 0.85, (r() - .5) * 10), harf(), 0.0125, kalinGec(), girdap(X, Z), 1 | 128)
      }
    }
    nesne({ ad: "sagKenar", tur: "kati", parca: "sabit", sayfa: true, asm: [1.3, 0.5, 0.6, 0] })
  }
  // Menteşeli yarı: kapalıyken dünya konumu
  const onDunya = (u, w) => sabitDunya(u, w)
  // 3) Sol sayfalar (kapakla birlikte döner)
  {
    sayfa(merkezGec, (X, Z) => girdap(X, Z), 0, 0.0115, true, 4, onDunya, 1)
    const kat = (y) => (Math.floor(y * 900) % 2 ? [176, 156, 116] : [128, 110, 78])
    for (let y = 0.002; y < BLOK; y += 0.0035) {
      for (let w = -PZ; w < PZ; w += 0.009) { const [X, Z] = onDunya(PW, w); N(PW, y, w, tone(kat(y), 0.9, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
      for (let u = 0.01; u < PW; u += 0.009) for (const s of [-1, 1]) {
        const [X, Z] = onDunya(u, s * PZ); N(u, y, s * PZ, tone(kat(y), 0.85, (r() - .5) * 10), harf(), 0.0125, kalinGec(), girdap(X, Z), 1 | 128)
      }
    }
    nesne({ ad: "solSayfa", tur: "kati", parca: "on", sayfa: true, asm: [1.1, 0.6, 0.9, 0] })
  }
  // 4) Ön kapak (dış yüz + kalınlık)
  {
    kapakYuzu(BLOK + KAPAK, merkezGec)
    kapakKenari(BLOK, BLOK + KAPAK)
    nesne({ ad: "kapak", tur: "kati", parca: "on", asm: [0.55, 0.65, 1.15, 0] })
  }
  // 5) Çevrilen yapraklar. Ön yüzün yazısı sağ sayfanın, arka yüzünki sol sayfanın aynısı: yaprak kalkarken ve
  //    yerine otururken altındaki sayfayla çakışır, geçiş belli olmaz
  const sifir = () => 0, duz = () => [0, 0, 0, 0]
  for (let i = 0; i < YAPRAK; i++) {
    const adim = 0.0155
    // kıvrılırken uca doğru esneyen yerde noktalar sıklaşır, yaprak delik deşik görünmez
    for (let u = 0.012; u < PW; u += adim / Math.hypot(1, u * 1.7 * Math.cos(u * PI))) for (let w = -PZ + 0.01; w < PZ; w += adim) {
      const uu = u + (r() - 0.5) * adim * 0.4, ww = w + (r() - 0.5) * adim * 0.4
      N(uu, 0.001, ww, tone(kagitRengi(uu, ww), sayfaTonu(uu, ww)), harf(), adim * 1.45, 0, duz(), 1 | 4)
    }
    cetvel(0.0015, sifir, duz, sabitDunya)
    for (const y of yazilar) N(y.u, y.taraf ? 0 : 0.002, y.w, y.renk, y.h, 0.036, 0, duz(), 4 | 8 | (y.taraf ? 64 : 32))
    nesne({ ad: "yaprak" + i, tur: "kati", parca: "yaprak", no: i, asm: [0, 1, 0, 2] })
  }
  /* Ayraç: sırtın tepesinden çıkan saten kurdele, cilt boşluğundan aşağı iner, alt kenardan sarkar. Yalnız kitabın
     ortasında durur (BITIS.ayrac). Noktalar baştan uca sıralı: çizilen nokta sayısı kurdelenin boyudur. */
  {
    const BOY = PZ * 2, EN = 0.019, KUYRUK = 0.17
    let sayfaSonu = 0
    for (let s = 0; s < BOY + KUYRUK; s += 0.0042) {
      const z = -PZ + s, k = kis(s / BOY), sark = Math.max(0, s - BOY)
      if (!sark) sayfaSonu = veri.length / 14 - bas
      const orta = 0.022 + 0.026 * k * k + 0.007 * Math.sin(s * 5.2)
      for (let e = -EN; e <= EN + 1e-6; e += EN / 4) {
        if (sark > KUYRUK - 0.03 && Math.abs(e) < (sark - KUYRUK + 0.03) * 0.62) continue   // kırlangıç kuyruğu uç
        const parla = 0.84 + 0.3 * Math.pow(0.5 + 0.5 * Math.cos(e / EN * 2.1 + Math.sin(s * 9) * 0.9), 3) - (Math.abs(e) > EN * 0.9 ? 0.2 : 0)
        const ton = parla * (0.82 + 0.18 * kis(k * 5)) * (1 - 0.25 * kis(sark / 0.03) * kis(1 - sark / 0.09))
        // kenardan dönüp bloğun önünden aşağı düşer, ucu hafif öne kıvrılır
        const dus = Math.max(0, sark - 0.012)
        N(orta + e + 0.1 * sark, 0.005 - dus * 0.72, z - sark + Math.min(sark, 0.02) + dus * dus * 2.2, [138 * ton, 24 * ton, 30 * ton].map(Math.round), 1, 0.0085, 0, duz(), 1 | 4 | 8 | 16 | 32)
      }
    }
    const o = nesne({ ad: "ayrac", tur: "kati", parca: "ayrac", asm: [0, 1, 0, 2] })
    o.sayfaSonu = sayfaSonu
  }

  // 6) Mürekkep: her sayfa harfinden kalkan zerreler ("satir" bitişi); kalkana dek görünmez
  const kapakBas = nesneler.find(o => o.ad === "arka")
  for (const taraf of [0, 1]) {
    for (const y of yazilar.filter(y => y.taraf === taraf)) {
      y.zerre = veri.length / 14
      for (let k = 0; k < MUREKKEP; k++) N(y.u + (r() - .5) * 0.02, y.ust + 0.003, y.w + (r() - .5) * 0.022, y.satir % 8 ? [40, 26, 18] : [150, 40, 34], harf(), 0.014 + r() * 0.008, 0, [0, 0, 0, 0], 4 | 8)
    }
    nesne({ ad: "murekkep" + taraf, tur: "kati", parca: taraf ? "on" : "sabit", sayfa: true, yalniz: "satir", asm: [0, 1, 0, 2] })
  }
  return { veri: new Float32Array(veri), nesneler, yazilar, kapakBas }
}
const MUREKKEP = 20
const YAPRAK = 6

/* ═════════════════════════ MOTOR ═════════════════════════ */
export function webglVarMi() {
  try { const c = document.createElement("canvas"); return !!c.getContext("webgl2") } catch { return false }
}

/* ── Bitişler ──────────────────────────────────────────────────────────────
   gal: kapağın dağılması [t0, süre, yayılma]; hed: zerrelerin son ekranın çizgilerine inişi; ortu: asıl çizimin
   belirmesi [baş, son]; son: sahnenin bittiği an (sn). İlk 3,9 saniye aynıdır.
   samanyolu: yapraklar biter, kitap arka kapağı üste gelerek kapanır; galaksiye çözülür, şemse çekirdek kalır.
   satir: kitap açık kalır, yazılar satır satır kalkıp çerçeveyi ve rozeti çizer.
   cevir: çevrilen yapraklar [başlangıç, süre]; aralıklar yumuşak açılıp kapanır, arada hareketsiz an kalmaz.
   ayrac: [kaçıncı yaprağın altından çıkar, kaçıncı yaprakla karşıya geçer (-1: ortada kalır)] */
export const BITIS = {
  samanyolu: {
    ad: "Samanyolu", kapan: true,
    cevir: [[2.75, 0.7], [2.88, 0.7], [3.03, 0.7], [3.21, 0.7], [3.46, 0.88], [3.66, 0.82], [3.81, 0.78], [3.94, 0.76]], ayrac: [3, 4],
    gal: [4.95, 0.75, 0.55], hed: [6.25, 0.85, 0.5], ortu: [7.4, 7.85], son: 8.2,
  },
  satir: {
    ad: "Satırların akışı", cevir: [[2.75, 0.72], [2.88, 0.72], [3.02, 0.72], [3.17, 0.72]], ayrac: [3, -1],
    hed: [4.0, 1.15, 1.5], ortu: [6.5, 7.0], son: 7.4,
  },
}

/**
 * @param canvas  tam ekran tuval
 * @param bitis   BITIS anahtarı
 * @param olay    (ad) => void : "bitti"
 * @param ortu    (0–1) => void : asıl giriş çiziminin (çerçeve + rozet) o andaki görünürlüğü
 */
export function acilisMotoru(canvas, { bitis = "samanyolu", olay = () => {}, ortu = () => {}, font = "Vukuf", zemin = [243, 234, 215], vurgu = [139, 94, 60] } = {}) {
  let zm, ac, koyu
  const renkSec = (z, v) => {
    zm = z.map(x => x / 255); ac = v.map(x => x / 255)
    koyu = (zm[0] * 0.3 + zm[1] * 0.59 + zm[2] * 0.11) < 0.45 ? 1 : 0
  }
  renkSec(zemin, vurgu)
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, preserveDrawingBuffer: false, powerPreference: "high-performance" })
  if (!gl) return null
  let zerre, suz, birles
  try {
    zerre = derle(gl, ZERRE_VS, ZERRE_FS)
    suz = derle(gl, EKRAN_VS, SUZ_FS)
    birles = derle(gl, EKRAN_VS, BIRLES_FS)
  } catch (e) { console.warn("açılış sahnesi:", e); return null }

  const { veri, nesneler, yazilar, kapakBas } = sahneUret()
  const adet = veri.length / 14
  // Ara belleğe paketle: konum(3f) başlangıç(4f) renk(4ub) parametre(4f) = 48 bayt
  const buf = new ArrayBuffer(adet * 48), f = new Float32Array(buf), b = new Uint8Array(buf)
  for (let i = 0; i < adet; i++) {
    const s = i * 14, o = i * 12
    f[o] = veri[s]; f[o + 1] = veri[s + 1]; f[o + 2] = veri[s + 2]
    f[o + 3] = veri[s + 3]; f[o + 4] = veri[s + 4]; f[o + 5] = veri[s + 5]; f[o + 6] = veri[s + 6]
    b[o * 4 + 28] = veri[s + 7]; b[o * 4 + 29] = veri[s + 8]; b[o * 4 + 30] = veri[s + 9]; b[o * 4 + 31] = 255
    f[o + 8] = veri[s + 10]; f[o + 9] = veri[s + 11]; f[o + 10] = veri[s + 12]; f[o + 11] = veri[s + 13]
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
  const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0)
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 12)
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 48, 28)
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32)
  // Bitiş özellikleri (galaksi yörüngesi, hedef nokta, yol): bitiş ve ekran ölçüsüne göre sonradan dolar
  const bbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bbo); gl.bufferData(gl.ARRAY_BUFFER, adet * 48, gl.DYNAMIC_DRAW)
  for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, k * 16) }
  const evao = gl.createVertexArray(); gl.bindVertexArray(evao)
  const ebuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ebuf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(null)

  const atlas = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, atlas)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasUret(font))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  // Çerçeve tamponları
  let W = 0, H = 0, fb = []
  const doku = (w, h) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }
  const tampon = (w, h, derin) => {
    const t = doku(w, h), f2 = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f2)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    if (derin) {
      const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d)
    }
    return { t, f: f2, w, h }
  }
  function boyutla() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    const sinir = 1.9e6
    if (w * h > sinir) { const k = Math.sqrt(sinir / (w * h)); w = Math.round(w * k); h = Math.round(h * k) }
    if (w === W && h === H) return
    W = canvas.width = w; H = canvas.height = h
    fb = [tampon(W, H, true), tampon(W >> 2, H >> 2), tampon(W >> 4, H >> 4)]
  }
  boyutla()

  /* ── Zaman çizelgesi (ortak bölüm) ── */
  const T = { kamEgim0: 1.47, kamEgim1: 0.68, kamBas: 1.55, kamBit: 2.85, ac0: 2.55, ac1: 3.45, kap0: 4.05, kap1: 4.85 }
  let B = BITIS[bitis] || BITIS.samanyolu, ad = BITIS[bitis] ? bitis : "samanyolu", hedefler = [], hazir = false

  /* ── Bitişin zerre başına hesabı ──
     Hedefler son ekranın çizgilerinden örneklenmiş noktalardır (cer: çerçeve, değilse rozet). Zerre–hedef eşlemesi
     açı sırasıyla yapılır: yollar birbirini kesmez, kollar kenarlara düzgün açılır. */
  const GDON = (t, ro) => Math.max(0, t) * (0.22 + 0.42 / (0.35 + ro))
  let F = null, dis = [], sem = []
  const yukle = (bas, son) => { gl.bindBuffer(gl.ARRAY_BUFFER, bbo); gl.bufferSubData(gl.ARRAY_BUFFER, bas * 48, F.subarray(bas * 12, son * 12)) }
  /* 1. kısım (sahne başlamadan): ekrandan bağımsız olan her şey. Hepsi birden hedefler gelince yapılırken kitap
     açılırken kısa bir takılma oluyordu; o ana yalnız eşleme kaldı */
  const DIS_YETER = 30000
  function bitisHazirla() {
    const r = uretec(785)
    F = new Float32Array(adet * 12); dis = []; sem = []; hazir = false
    for (let i = 0; i < adet; i++) { F[i * 12 + 10] = 1 + r() * 0.1; F[i * 12 + 11] = 1; F[i * 12 + 2] = 1 }
    if (B.gal) {
      const donus = (ro) => GDON(B.hed[0] + 0.3 - B.gal[0], ro)
      const sarmal = (i, d) => {
        // iki ana kollu logaritmik sarmal + dağınık disk; çekirdeği şemse tutar
        const o = i * 12, s2 = r(), TABAN = 0.2
        let ro, a
        if (s2 < 0.07) { ro = TABAN + Math.abs(r() + r() - 1) * 0.2; a = r() * 2 * PI }
        else {
          do ro = TABAN + 0.05 - Math.log(1 - r()) * 0.29; while (ro > 1.05 + r() * 0.25)   // keskin dış sınır olmasın
          const sac = (r() + r() + r() - 1.5) * (0.42 + 0.25 * ro)
          a = s2 < 0.86 ? (r() < 0.5 ? 0 : PI) - 2.35 * Math.log(ro / 0.12) + sac * (r() < 0.3 ? 2 : 0.8) : r() * 2 * PI
        }
        F[o] = ro; F[o + 1] = a; F[o + 2] = kis(1 - d / 0.85) * 0.85 + r() * 0.15; F[o + 11] = 0
        a += donus(ro)
        return Math.atan2(Math.sin(a), Math.cos(a))
      }
      const sira = [kapakBas, ...nesneler.filter(o => o !== kapakBas && !o.yalniz && o.parca !== "ayrac")]   // önce görünen kapak
      for (const o of sira) {
        const kap = o === kapakBas, grup = []
        for (let i = o.bas; i < o.bas + o.adet; i++) {
          const x = veri[i * 14] - 0.5, z = veri[i * 14 + 2]
          if (Math.hypot(x / 0.225, z / 0.32) < 1) {
            F[i * 12 + 3] = 1; F[i * 12 + 1] = r() * 6.28; F[i * 12 + 11] = kap ? 1 : 0   // alttaki sayfa zerreleri inişe dek görünmez
            if (kap || sem.length < DIS_YETER) { const a = Math.atan2(z, x) + 1.2; sem.push({ i, a: Math.atan2(Math.sin(a), Math.cos(a)) }) }
          } else { const a = sarmal(i, Math.hypot(x, z)); if (dis.length + grup.length < DIS_YETER) grup.push({ i, a }) }
        }
        for (let k = grup.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [grup[k], grup[j]] = [grup[j], grup[k]] }
        for (const g of grup) dis.push(g)
      }
      for (const g of dis) F[g.i * 12 + 11] = 1
    }
    yukle(0, adet)
  }
  function bitisKur() {
    const r = uretec(786), en = W / H
    const px = W / canvas.clientWidth
    for (let i = 0; i < adet; i++) F[i * 12 + 6] = 0
    const ata = (i, h, gec, kx = 0, ky = 0) => { const o = i * 12; F[o + 4] = h.x; F[o + 5] = h.y; F[o + 6] = h.a; F[o + 7] = h.boy * px; F[o + 8] = kx; F[o + 9] = ky; F[o + 10] = gec }
    const aci = (h) => Math.atan2(-h.y, h.x * en)
    // Zerreleri ve hedefleri açıya göre sıralayıp eşler
    const esle = (zer, hed, gec) => {
      const z = [...zer].sort((a, b) => a.a - b.a)
      const h = hed.map(h => ({ h, a: aci(h) + (r() - .5) * 0.05 })).sort((a, b) => a.a - b.a)
      const n = Math.min(z.length, h.length)
      for (let k = 0; k < n; k++) ata(z[Math.floor(k * z.length / n)].i, h[Math.floor(k * h.length / n)].h, gec())
    }
    const cer = hedefler.filter(h => h.cer), roz = hedefler.filter(h => !h.cer)
    if (B.gal) {
      esle(dis.slice(0, cer.length), cer, () => r() * 0.7)
      esle(sem.slice(0, roz.length), roz, () => 0.3 + r() * 0.7)
    } else if (ad === "satir") {
      // Üst satırlar önce kalkar: ilk 11 satır kendi yanındaki çerçeveye (yukarıdan aşağı), son 4 satır rozete akar
      const yolla = (harfler, hed) => {
        const z = []
        harfler.forEach(y => { for (let k = 0; k < MUREKKEP; k++) z.push([y.zerre + k, y, k]) })
        const n = Math.min(z.length, hed.length)
        for (let q = 0; q < n; q++) {
          const [i, y, k] = z[Math.floor(q * z.length / n)]
          ata(i, hed[q], (y.g + k / MUREKKEP * 0.16) / 1.16, y.kx, y.ky)
        }
      }
      yazilar.forEach(y => {
        const disa = y.taraf ? y.u : -y.u   // ekrandaki yatay yer
        y.g = kis(y.satir / 14 * 0.82 + (1 - y.u) * 0.18)
        y.kx = Math.sin(y.satir * 1.3) * 0.12 * (disa < 0 ? -1 : 1); y.ky = 0.2 + 0.12 * Math.cos(y.satir * 0.9)
        F[y.i * 12 + 10] = y.g / 1.16
        for (let k = 0; k < MUREKKEP; k++) { const o = (y.zerre + k) * 12; F[o + 10] = y.g; F[o + 11] = 0 }
      })
      const sira = (l) => [...l].sort((a, b) => a.satir - b.satir || b.u - a.u)
      const yay = (l) => l.map(h => ({ h, y: h.y + (r() - .5) * 0.1 })).sort((a, b) => b.y - a.y).map(x => x.h)
      for (const t of [0, 1]) yolla(sira(yazilar.filter(y => y.taraf === t && y.satir < 10)), yay(cer.filter(h => (h.x > 0) === !!t)))
      yolla(sira(yazilar.filter(y => y.satir >= 10)), yay(roz))
    }
    // yalnız hedef alan nesneler yeniden yüklenir
    for (const o of nesneler) {
      let var_ = o.parca === "ayrac" ? false : ad === "satir" && /Sayfa|murekkep/.test(o.ad)
      for (let i = o.bas; !var_ && i < o.bas + o.adet; i++) var_ = F[i * 12 + 6] > 0 || kirli.has(o)
      if (var_) { yukle(o.bas, o.bas + o.adet); kirli.add(o) }
    }
    hazir = true
  }
  const kirli = new Set()   // önceki eşlemede hedef almış nesneler (ekran ölçüsü değişince sıfırlanmaları gerekir)
  bitisHazirla()

  // Kadraj: gereken genişlik/yüksekliği (dünya birimi) ekrana sığdıran uzaklık; dikey telefonda kamera geri çekilir
  const sigdir = (gen, yuk) => {
    const vt = Math.tan(0.34), ht = vt * W / H
    return Math.max(gen / 2 / ht, yuk / 2 / vt)
  }
  function kamera(t) {
    let egim, yaw, uzak, hy
    const kapali = sigdir(1.4, 1.8), yari = sigdir(1.75, 1.45), acik = sigdir(2.45, 1.55)
    egim = ara(T.kamEgim0, T.kamEgim1, evre(t, T.kamBas, T.kamBit))
    yaw = ara(0.25, -0.5, evre(t, 1.2, 3.2))
    yaw = ara(yaw, 0, evre(t, 3.2, 4.6)) + 0.05 * Math.sin(t * 0.6) * (1 - evre(t, 3.6, 5))
    uzak = ara(kapali, yari, evre(t, 1.5, 2.8))
    uzak = ara(uzak, acik, evre(t, 2.6, 3.5))
    hy = 0.07
    if (B.kapan) {   // kitap kapanırken arka kapağın tam üstüne (ilk kapakla aynı kadraj); galakside hafif yatık, inişte yeniden dik
      const k = evre(t, T.kap0, T.kap1 + 0.15), y = evre(t, T.kap0 - 0.75, T.kap1 + 0.15)   // yükseliş yapraklar sürerken başlar
      const yat = evre(t, B.gal[0] + 0.25, B.gal[0] + 1.05) * (1 - evre(t, B.hed[0] - 0.1, B.hed[0] + 0.9))
      egim = ara(egim, 1.5, y) - 0.42 * yat
      uzak = ara(uzak, kapali, k) * (1 + 0.1 * yat); hy = ara(0.07, 0.2, k)
    }
    const g = [Math.cos(egim) * Math.sin(yaw) * uzak, Math.sin(egim) * uzak + hy, Math.cos(egim) * Math.cos(yaw) * uzak]
    const v = M.bak(g, [0, hy, 0], [0, 1, 0])
    const p = M.persp(0.68, W / H, 0.05, 60)
    return { vp: M.carp(p, v), pxDunya: (H / 2) / Math.tan(0.34), g }
  }

  /* ── Nesne başına dönüşüm ── */
  function durum(o, t) {
    const kapan = B.kapan ? evre(t, T.kap0, T.kap1) : 0
    const acik = evre(t, T.ac0, T.ac1)
    const kay = 0.5 * (1 - acik) - 0.5 * kapan   // kapanınca öbür yanda duran kitap yeniden ortalanır
    const kitap = M.carp(M.tas(kay, 0, 0), M.olc(-1, 1, 1))
    let model = kitap, hinge = [0, 0, 0, 0], alfa = 1 - evre(t, B.ortu[0] + 0.3, B.ortu[1] + 0.15), isik = 0, cizilsin = true
    const kab = KABARMA * evre(t, T.ac0 + 0.4, T.ac1 + 0.5) * (1 - kapan)
    if (o.yalniz && (o.yalniz !== ad || t < 3.9)) return { cizilsin: false }
    if (o.parca === "sabit") {
      if (kapan > 0) { model = M.carp(kitap, M.tas(0, YH, 0)); hinge = [PI * kapan, 0.05 * Math.sin(kapan * PI), o.sayfa ? kab : 0, 2] }
      else hinge = [0, 0, o.sayfa ? kab : 0, 0]
    }
    else if (o.parca === "sirt") {
      const boy = M.olc(1, 1 - 0.55 * acik * (1 - kapan), 1)
      model = M.carp(kitap, kapan > 0 ? M.carp(M.tas(0, YH, 0), M.carp(M.donZ(PI * kapan), M.carp(M.tas(0, -YH, 0), boy))) : boy)
    }
    if (alfa <= 0.004) cizilsin = false
    else if (o.parca === "on") {
      const a = PI * acik
      model = M.carp(kitap, M.tas(0, YH, 0)); hinge = [a, (o.sayfa ? 0.08 : 0.03) * Math.sin(acik * PI), o.sayfa ? -kab : 0, 1]   // öbür yüz: kavis ters işaretle yine yukarı
    } else if (o.parca === "yaprak") {
      // aynı yaprak, yerine oturduktan sonra yeniden sağdan kalkabilir (durağanken sayfayla çakışıktır)
      let v = 0
      B.cevir.forEach(([b, s], k) => { if (k % YAPRAK === o.no && t > b) v = evre(t, b, b + s) })
      // dağılmada yıldız olarak yeniden çizilir
      if ((v <= 0.001 || v >= 0.999) && !(B.gal && t > B.gal[0])) cizilsin = false
      model = M.carp(kitap, M.tas(0, YH + 0.002, 0)); hinge = [v * PI, Math.sin(v * PI) * 0.6, kab * (1 - 2 * v), 1]
    } else if (o.parca === "ayrac") {
      const [ust, tasir] = B.ayrac, [b, s] = B.cevir[ust]
      const ac2 = evre(t, b, b + s), v = tasir < 0 ? 0 : evre(t, B.cevir[tasir][0], B.cevir[tasir][0] + B.cevir[tasir][1])
      // üstündeki yaprak henüz onu örterken belirir; taşıyan yaprakla karşıya geçince iki sayfa arasında kalır
      if (ac2 < 0.3 || v > 0.9) cizilsin = false
      model = M.carp(kitap, M.tas(0, YH + 0.002, 0)); hinge = [v * PI, Math.sin(v * PI) * 0.6, kab * (1 - 2 * v), 1]
      // ucu sayfadan kayıp aşağı düşer; taşınırken toplanır
      const boy = tasir < 0 ? evre(t, b + s * 0.45, b + s * 0.45 + 0.6) : 0
      return { model, hinge, alfa, isik, cizilsin, adet: Math.round(ara(o.sayfaSonu, o.adet, boy)) }
    }
    return { model, hinge, alfa, isik, cizilsin }
  }

  /* ── Çizim ── */
  let t0 = null, sonT = 0, rafId = 0, bitti = false, olaylar = {}
  const tetik = (ad) => { if (!olaylar[ad]) { olaylar[ad] = true; olay(ad) } }
  function ciz(t) {
    boyutla()
    const kam = kamera(t)
    // 1) sahne
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0].f); gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(zerre.p); gl.bindVertexArray(vao)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(zerre.yer.u_atlas, 0)
    gl.uniformMatrix4fv(zerre.yer.u_vp, false, kam.vp)
    gl.uniform3f(zerre.yer.u_kam, kam.g[0], kam.g[1], kam.g[2])
    gl.uniform3f(zerre.yer.u_ac, ac[0], ac[1], ac[2]); gl.uniform3f(zerre.yer.u_zm, zm[0], zm[1], zm[2])
    const bas = hazir && B.gal && t > B.gal[0], inis = hazir && B.hed && t > B.hed[0]
    gl.uniform4f(zerre.yer.u_gal, ...(bas ? [...B.gal, 1] : [0, 1, 0, 0]))
    gl.uniform4f(zerre.yer.u_hed, ...(hazir && B.hed && (inis || ad === "satir") ? [...B.hed, 1] : [0, 1, 0, 0]))
    const sd = B.gal ? evre(t, B.gal[0], B.hed[0] + 0.9) : 0
    gl.uniform4f(zerre.yer.u_ek, W / H, B.gal ? 1 : 0, 1.5 * sd, B.gal ? ara(1, 0.6, evre(t, B.gal[0], B.gal[0] + 1)) : 1)
    gl.enable(gl.DEPTH_TEST)
    for (const tur of ["kati", "golge", "isik"]) {
      if (tur === "kati") { gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(zerre.yer.u_add, 0) }
      else if (tur === "golge") { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); gl.uniform1f(zerre.yer.u_add, 2) }
      else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniform1f(zerre.yer.u_add, 1) }
      for (const o of nesneler) {
        if (o.tur !== tur) continue
        const d = durum(o, t)
        if (!d.cizilsin) continue
        if (o.asm[3] === 1 && t < o.asm[0] - 0.05) continue
        gl.uniformMatrix4fv(zerre.yer.u_model, false, d.model)
        gl.uniform4f(zerre.yer.u_hinge, d.hinge[0], d.hinge[1], d.hinge[2], d.hinge[3])
        gl.uniform4f(zerre.yer.u_asm, o.asm[0], o.asm[1], o.asm[2], o.asm[3])
        gl.uniform4f(zerre.yer.u_misc, t, kam.pxDunya, d.alfa, d.isik)
        gl.drawArrays(gl.POINTS, o.bas, d.adet ?? o.adet)
      }
    }
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true)
    // 2) parıltı
    gl.useProgram(suz.p); gl.bindVertexArray(evao)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[1].f); gl.viewport(0, 0, fb[1].w, fb[1].h)
    gl.bindTexture(gl.TEXTURE_2D, fb[0].t); gl.uniform1i(suz.yer.u_t, 0)
    gl.uniform2f(suz.yer.u_px, 1 / W, 1 / H); gl.uniform1f(suz.yer.u_esik, 0.6)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[2].f); gl.viewport(0, 0, fb[2].w, fb[2].h)
    gl.bindTexture(gl.TEXTURE_2D, fb[1].t)
    gl.uniform2f(suz.yer.u_px, 1 / fb[1].w, 1 / fb[1].h); gl.uniform1f(suz.yer.u_esik, 0.0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // 3) birleştir
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H)
    gl.useProgram(birles.p)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fb[0].t); gl.uniform1i(birles.yer.u_s, 0)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fb[1].t); gl.uniform1i(birles.yer.u_b1, 1)
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, fb[2].t); gl.uniform1i(birles.yer.u_b2, 2)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform2f(birles.yer.u_ekran, W, H)
    gl.uniform3f(birles.yer.u_zm, zm[0], zm[1], zm[2]); gl.uniform3f(birles.yer.u_ac, ac[0], ac[1], ac[2]); gl.uniform1f(birles.yer.u_koyu, koyu)
    const mor = (0.35 + 0.65 * evre(t, 0.8, 3.0)) * (1 - evre(t, B.ortu[0] - 0.7, B.ortu[0] + 0.2))
    gl.uniform4f(birles.yer.u_p, t, koyu ? 0.55 : 0.16, mor, 1 - (B.hed ? evre(t, B.hed[0] + 0.5, B.ortu[0]) : 0))
    // galaksinin çekirdeğindeki parıltı
    const orta = M.uygula(kam.vp, 0, 0.2, 0)
    const guc = B.gal ? (koyu ? 0.5 : 0.42) * evre(t, B.gal[0] + 0.25, B.gal[0] + 1.15) * (1 - evre(t, B.hed[0] + 0.1, B.hed[0] + 0.8)) : 0
    gl.uniform4f(birles.yer.u_nur, orta[0] / orta[3] * 0.5 + 0.5, orta[1] / orta[3] * 0.5 + 0.5, guc, 0.13)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    ortu(evre(t, B.ortu[0], B.ortu[1]))
  }

  function kare(z) {
    if (bitti) return
    t0 ??= z
    const t = (z - t0) / 1000
    sonT = t
    if (t < B.ortu[1] + 0.3) ciz(t)   // sonrasında ekranda yalnız asıl çizim var, tuval durur
    if (t >= B.son) { tetik("bitti"); bitti = true; return }
    rafId = requestAnimationFrame(kare)
  }
  rafId = requestAnimationFrame(kare)

  return {
    durdur() {
      bitti = true; cancelAnimationFrame(rafId)
      const kayip = gl.getExtension("WEBGL_lose_context")
      try { gl.deleteBuffer(vbo); gl.deleteBuffer(bbo); gl.deleteBuffer(ebuf); gl.deleteTexture(atlas) } catch { /* yoksay */ }
      if (kayip) kayip.loseContext()
    },
    zaman: () => sonT,
    // Belirli bir anı çiz (deneme ve ekran görüntüsü için)
    kareCiz(t) { bitti = true; cancelAnimationFrame(rafId); ciz(t) },
    // Son ekranın çizgilerinden örneklenmiş noktalar: [{ x, y (NDC), a, boy (CSS px), cer }]
    hedefKur(l) { hedefler = l; boyutla(); bitisKur() },
    bitisSec(yeni) { if (!BITIS[yeni]) return; ad = yeni; B = BITIS[yeni]; bitisHazirla(); bitisKur() },
    renkSec,
    sure: () => B.son,
  }
}
