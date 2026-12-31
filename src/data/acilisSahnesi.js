/* بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
   وَبِهِ نَسْتَعِينُ * */
/* ═══════════════════════════════════════════════════════════════════════════
   VUKUF — AÇILIŞ SAHNESİ (WebGL2 zerre motoru)
   src/data/acilisSahnesi.js

   Harfler girdap hâlinde döner, ortada şemse belirir, ciltli kitap harf harf örülür; kitap Arapça kitap gibi
   (sırtı sağda) açılır, yapraklar çevrilir. Tam sürümde sayfalardan bir ağaç çıkar; dalları uzarken kamera
   geri çekilir, dallar ekranın kenarlarına kadar uzanır, kitap ve ağaç solarak kaybolur. Son kare düz tema
   zeminidir; üstündeki giriş çerçevesi ve rozet (AcilisSahnesi) eski giriş ekranının aynısıdır.
   Kitabın renkleri sabit; zemin, harfler ve ağaç temanın renkleri.
   • Her zerre bir harf (atlas): uzaktan doku, yakından yazı. Yüzeyler dolgu noktası + üstünde harfler.
   • Sahne bir kez üretilir (tek VBO); her nesne kendi dönüşümüyle tek çağrıda çizilir.
   • Parıltı: sahne dokusu → 1/4 ve 1/16 bulanık kopya → birleştirme. V maskesi birleştirmede.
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
uniform mat4 u_vp, u_model;
uniform vec4 u_hinge;  // açı, kıvrım, sayfa kabarması, menteşeli mi
uniform vec4 u_asm;    // t0, süre, yayılma, kip (0 girdap, 1 yükseliş, 2 yok, 3 nur sarmalı, 4 pırıltı)
uniform vec4 u_misc;   // zaman, px/dünya, saydamlık, pencere ışığı
uniform vec4 u_clip;   // ölçek, kaydırma x, kaydırma y
uniform vec3 u_kam;    // kamera konumu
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
  if(u_hinge.w>0.5){
    float a=u_hinge.x+u_hinge.y*sin(u*PI);
    float c=cos(a), s=sin(a);
    p=vec3(p.x*c-p.y*s, p.x*s+p.y*c, p.z);
  }
  vec4 w=u_model*vec4(p,1.);
  float q=1., al=u_misc.z, boy=1.;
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
  } else if(u_asm.w>2.5 && u_asm.w<3.5){
    float h=fract(a_sc.z+t*a_sc.w);
    float th=a_sc.y+h*5.5+t*1.3;
    float r=a_sc.x*(.35+h*1.1);
    w.xyz=(u_model*vec4(r*cos(th), h*1.5, r*sin(th),1.)).xyz;
    al*=sin(h*PI);
  } else if(u_asm.w>3.5){
    al*=pow(.5+.5*sin(t*a_sc.x+a_sc.y),10.);
    boy=.6+al*1.6;
  }
  if((fl&2)!=0) col=mix(col,vec3(1.,.74,.36)*1.25,u_misc.w);
  if((fl&8)!=0) w.xyz+=normalize(u_kam-w.xyz)*.012;   // mürekkep/yaldız: komşu dolgu noktalarının altında kalmasın
  vec4 cp=u_vp*w;
  cp.xy=cp.xy*u_clip.x+u_clip.yz*cp.w;
  gl_Position=cp;
  gl_PointSize=clamp(a_prm.z*u_misc.y*u_clip.x/max(cp.w,.05)*boy,1.,96.);
  v_ps=gl_PointSize;
  v_col=vec4(col*al,al);
  v_glyph=((fl&1)!=0 && q>.72)?1.:a_prm.y;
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
uniform vec4 u_p;     // zaman, parıltı, zemin ışığı
uniform vec3 u_zm, u_ac;
uniform float u_koyu;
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
  vec3 c=z*(1.-s.a)*(1.-g*mix(.26,.45,u_koyu))+s.rgb;
  c+=b*u_p.y;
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

function sahneUret(kisa, ac255, zm255, sonKamera) {
  const r = uretec(1453)
  const veri = []   // [x,y,z, s0,s1,s2,s3, R,G,B, gecikme, glyph, boy, bayrak]
  const nesneler = []
  let bas = 0
  const harf = () => 2 + Math.floor(r() * HARF_SAY)
  const N = (x, y, z, c, gl, boy, gec, sc, fl) => veri.push(x, y, z, sc[0], sc[1], sc[2], sc[3], c[0], c[1], c[2], gec, gl, boy, fl)
  const nesne = (o) => { o.bas = bas; o.adet = veri.length / 14 - bas; bas = veri.length / 14; nesneler.push(o); return o }

  // Girdap başlangıcı: kapalı kitaptaki dünya konumuna göre
  const girdap = (X, Z) => {
    const d = Math.hypot(X, Z)
    const rr = d * 1.08 + r() * 0.14
    return [rr, Math.atan2(Z, X) - (0.9 + r() * 1.3), r() * 0.08 - 0.04,
      kisa ? r() * 0.1 + rr * 0.12 : 0.03 + rr * 0.62 + r() * 0.3]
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
    const cer = Math.min(Math.abs(u - 0.075), Math.abs(u - 0.94), Math.abs(Math.abs(w) - 0.62))
    const icinde = u > 0.06 && u < 0.955 && Math.abs(w) < 0.635
    if (icinde && cer < 0.004) return tone(ALTIN_K, 1.1)
    const cer2 = Math.min(Math.abs(u - 0.088), Math.abs(u - 0.927), Math.abs(Math.abs(w) - 0.607))
    if (icinde && cer2 < 0.0025 && u > 0.085 && u < 0.93 && Math.abs(w) < 0.61) return [168, 52, 40]
    const kenarKarart = (0.6 + 0.4 * kis(u * 6)) * (0.94 + 0.06 * kis((1 - u) * 10))   // cilt yerinde gölge
    return tone([178, 158, 118], kenarKarart, n)
  }
  function sayfa(gec, sc0, ust, adim, yazi, fl0, dunya) {
    for (let u = 0.012; u < PW; u += adim) for (let w = -PZ + 0.01; w < PZ; w += adim) {
      const uu = u + (r() - 0.5) * adim * 0.4, ww = w + (r() - 0.5) * adim * 0.4
      const [X, Z] = dunya(uu, ww)
      const ton = (1 - 0.22 * Math.hypot((uu - 0.5) * 1.3, ww)) * (0.93 + r() * 0.1)
      N(uu, ust, ww, tone(kagitRengi(uu, ww), ton), harf(), adim * 1.45, gec(X, Z), sc0(X, Z), 1 | fl0)
    }
    if (!yazi) return
    for (let s = 0; s < 15; s++) {
      const w = -0.56 + s * 0.08
      const kirmizi = s === 0 || s === 8
      let kelime = 3 + Math.floor(r() * 4)
      for (let u = 0.11; u < 0.91; u += 0.026) {
        if (--kelime < 0) { kelime = 3 + Math.floor(r() * 5); continue }
        const [X, Z] = dunya(u, w)
        N(u, ust + 0.0015, w, kirmizi ? [150, 40, 34] : [40, 26, 18], harf(), 0.036, gec(X, Z), sc0(X, Z), fl0 | 8)
      }
    }
  }
  const merkezGec = (X, Z) => kis(Math.hypot(X, Z) / 0.95)
  const kalinGec = () => 0.7 + r() * 0.3

  // 1) Arka kapak + sırt
  {
    const adim = 0.02
    for (let u = 0; u < 1.02; u += adim) for (let w = -0.7; w < 0.7; w += adim) {
      const [X, Z] = sabitDunya(u, w)
      N(u, 0.001, w, tone(DERI, 0.7, (r() - .5) * 12), harf(), adim * 1.5, kalinGec(), girdap(X, Z), 1)
    }
    nesne({ ad: "arka", tur: "kati", parca: "sabit", asm: kisa ? [0.2, 0.4, 0.4, 0] : [1.2, 0.55, 0.7, 0] })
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
    nesne({ ad: "sirt", tur: "kati", parca: "sirt", asm: kisa ? [0.2, 0.4, 0.4, 0] : [1.2, 0.55, 0.7, 0] })
  }
  // 2) Sağ blok (sabit): üst sayfa + kenarlar
  {
    sayfa(merkezGec, (X, Z) => girdap(X, Z), YH, kisa ? 0.016 : 0.0115, true, 4, sabitDunya)
    // ayraç şeridi: sırtın üst ucundan sayfa boyunca iner, alt kenardan sarkar
    for (let z = -0.69; z < 0.8; z += 0.004) for (let w = -0.012; w <= 0.012; w += 0.006) {
      const u = 0.3 + (z + 0.69) * 0.06 + w
      const sark = z > PZ ? (z - PZ) : 0
      const [X, Z] = sabitDunya(u, z)
      const kat2 = 0.75 + 0.25 * Math.sin(z * 40) * 0 + (Math.abs(w) > 0.008 ? -0.15 : 0)
      N(u, YH + 0.004 + KABARMA * Math.sin(kis(u) * PI) * (sark ? 1 : 0) - sark * 0.9, Math.min(z, PZ + sark * 0.25), [Math.round(158 * kat2), Math.round(30 * kat2), Math.round(38 * kat2)], harf(), 0.011, merkezGec(X, Z), girdap(X, Z), sark ? 1 | 8 : 1 | 4 | 8)
    }
    nesne({ ad: "sagSayfa", tur: "kati", parca: "sabit", sayfa: true, asm: kisa ? [0.15, 0.45, 0.4, 0] : [1.0, 0.6, 1.0, 0] })
    const kat = (y) => (Math.floor(y * 900) % 2 ? [176, 156, 116] : [128, 110, 78])
    for (let y = KAPAK; y < YH; y += 0.0035) {
      for (let w = -PZ; w < PZ; w += 0.009) { const [X, Z] = sabitDunya(PW, w); N(PW, y, w, tone(kat(y), 0.9, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
      for (let u = 0.01; u < PW; u += 0.009) for (const s of [-1, 1]) {
        const [X, Z] = sabitDunya(u, s * PZ); N(u, y, s * PZ, tone(kat(y), 0.85, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1)
      }
    }
    nesne({ ad: "sagKenar", tur: "kati", parca: "sabit", asm: kisa ? [0.25, 0.4, 0.4, 0] : [1.3, 0.5, 0.6, 0] })
  }
  // Menteşeli yarı: kapalıyken dünya konumu
  const onDunya = (u, w) => sabitDunya(u, w)
  // 3) Sol sayfalar (kapakla birlikte döner)
  {
    sayfa(merkezGec, (X, Z) => girdap(X, Z), 0, kisa ? 0.016 : 0.0115, true, 4, onDunya)
    const kat = (y) => (Math.floor(y * 900) % 2 ? [176, 156, 116] : [128, 110, 78])
    for (let y = 0.002; y < BLOK; y += 0.0035) {
      for (let w = -PZ; w < PZ; w += 0.009) { const [X, Z] = onDunya(PW, w); N(PW, y, w, tone(kat(y), 0.9, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
      for (let u = 0.01; u < PW; u += 0.009) for (const s of [-1, 1]) {
        const [X, Z] = onDunya(u, s * PZ); N(u, y, s * PZ, tone(kat(y), 0.85, (r() - .5) * 10), harf(), 0.011, kalinGec(), girdap(X, Z), 1)
      }
    }
    nesne({ ad: "solSayfa", tur: "kati", parca: "on", sayfa: true, asm: kisa ? [0.2, 0.45, 0.4, 0] : [1.1, 0.6, 0.9, 0] })
  }
  // 4) Ön kapak (dış yüz + kalınlık)
  {
    const adim = kisa ? 0.013 : 0.0095
    for (let u = 0; u < 1.02; u += adim) for (let w = -0.7; w < 0.7; w += adim) {
      const uu = u + (r() - .5) * adim * .3, ww = w + (r() - .5) * adim * .3
      const [c, alt] = kapakRengi(uu, ww)
      const [X, Z] = onDunya(uu, ww)
      N(uu, BLOK + KAPAK, ww, c, harf(), adim * (alt ? 1.7 : 1.5), merkezGec(X, Z), girdap(X, Z), alt ? 8 : 1)
    }
    for (let y = BLOK; y <= BLOK + KAPAK; y += 0.005) {
      for (let w = -0.7; w < 0.7; w += 0.008) { const [X, Z] = onDunya(1.02, w); N(1.02, y, w, tone(DERI, 0.6), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
      for (let u = 0; u < 1.02; u += 0.008) for (const s of [-1, 1]) { const [X, Z] = onDunya(u, s * .7); N(u, y, s * .7, tone(DERI, 0.6), harf(), 0.011, kalinGec(), girdap(X, Z), 1) }
    }
    nesne({ ad: "kapak", tur: "kati", parca: "on", asm: kisa ? [0.05, 0.45, 0.5, 0] : [0.55, 0.65, 1.15, 0] })
  }
  // 5) Çevrilen yapraklar
  const YAPRAK = kisa ? 2 : 4
  for (let i = 0; i < YAPRAK; i++) {
    const adim = 0.017
    for (let u = 0.01; u < PW; u += adim) for (let w = -PZ + 0.01; w < PZ; w += adim) {
      N(u, 0.001, w, kagitRengi(u, w), harf(), adim * 1.5, 0, [0, 0, 0, 0], 1)
    }
    for (let s = 0; s < 15; s++) for (let u = 0.11; u < 0.91; u += 0.026) {
      if (r() < 0.18) continue
      N(u, 0.0025, -0.56 + s * 0.08, [52, 36, 26], harf(), 0.032, 0, [0, 0, 0, 0], 8)
    }
    nesne({ ad: "yaprak" + i, tur: "kati", parca: "yaprak", sira: i, asm: [0, 1, 0, 2] })
  }

  if (!kisa) agacUret(r, N, nesne, harf, ac255, zm255, sonKamera)
  return { veri: new Float32Array(veri), nesneler }
}

/* ── Ağaç ─────────────────────────────────────────────────────────────────
   Sayfaların ortasından (cilt yeri) çıkan, gölgeli, kabuk dokulu bir ağaç: gövde → dallar → yaprak öbekleri
   (yapraklar da harf zerresi). Taç tamamlanınca dört uzun dal ekranın dört köşesine uzanır; uçları köşeye
   vardığında giriş çerçevesinin köşebent ve dalları oradan çizilmeye başlar (AcilisSahnesi).
   Köşe hedefleri, kameranın son konumundan geri izdüşümle bulunur. Renkler temadan; ışık sol-üst-önden. */
const ISIK = (() => { const v = [-0.5, 0.85, 0.38], l = Math.hypot(...v); return v.map(x => x / l) })()
function agacUret(r, N, nesne, harf, AC, ZM, kam) {
  const karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  const kat = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]
  const KABUK = karis(kat(AC, 0.62), [86, 60, 40], 0.45), YAPRAK = karis(AC, [104, 128, 66], 0.5)
  const golgeK = (nx, ny, nz) => 0.42 + 0.58 * Math.max(0, nx * ISIK[0] + ny * ISIK[1] + nz * ISIK[2])
  const sayfaY = (x) => YH + KABARMA * Math.sin(kis(Math.abs(x)) * PI)
  const odun = [], yaprak = [], golge = []   // [x,y,z,renk,boy,gecikme]
  const golgeAt = (x, y, z, boy, gec) => {
    const zy = sayfaY(x), d = (y - zy) / ISIK[1]
    const gx = x - ISIK[0] * d, gz = z - ISIK[2] * d
    if (Math.abs(gx) < 0.98 && Math.abs(gz) < 0.66) golge.push([gx, sayfaY(gx) + 0.004, gz, [0, 0, 0], boy, gec])
  }
  // Boru (gövde/dal kesiti): halkalar, kabuk oyukları, yöne göre gölge
  const boru = (a, b, ra, rb, g0, g1, oyuk) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz)
    const t = [dx / L, dy / L, dz / L]
    const yrd = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    let u = [t[1] * yrd[2] - t[2] * yrd[1], t[2] * yrd[0] - t[0] * yrd[2], t[0] * yrd[1] - t[1] * yrd[0]]
    const ul = Math.hypot(...u); u = u.map(v => v / ul)
    const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]
    const adimL = 0.007
    for (let s2 = 0; s2 <= L; s2 += adimL) {
      const f = s2 / L, rr = ra + (rb - ra) * f
      const p = [a[0] + dx * f, a[1] + dy * f, a[2] + dz * f]
      const halka = Math.max(3, Math.round(2 * PI * rr / 0.0075))
      for (let k = 0; k < halka; k++) {
        const an = k / halka * 2 * PI + s2 * 3
        const n = [u[0] * Math.cos(an) + v[0] * Math.sin(an), u[1] * Math.cos(an) + v[1] * Math.sin(an), u[2] * Math.cos(an) + v[2] * Math.sin(an)]
        const ol = oyuk ? 0.72 + 0.28 * Math.abs(Math.sin(an * 7 + Math.sin(s2 * 40) * 1.5)) : 1
        odun.push([p[0] + n[0] * rr, p[1] + n[1] * rr, p[2] + n[2] * rr, kat(KABUK, golgeK(...n) * ol * (0.92 + r() * 0.16)), Math.max(0.008, rr * 0.5), g0 + (g1 - g0) * f])
      }
      if (Math.floor(s2 / adimL) % 3 === 0) golgeAt(p[0], p[1], p[2], rr * 3 + 0.02, g0 + (g1 - g0) * f)
    }
  }
  // gövde ve kökler
  const TB = [0, sayfaY(0) - 0.01, 0]
  const govde = [TB, [0.02, TB[1] + 0.16, 0.012], [-0.012, TB[1] + 0.31, -0.008], [0.012, TB[1] + 0.44, 0]]
  const yaricap = [0.11, 0.082, 0.066, 0.054]
  for (let i = 0; i < 3; i++) boru(govde[i], govde[i + 1], yaricap[i], yaricap[i + 1], i * 0.05, (i + 1) * 0.05, true)
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * 2 * PI + 0.4, L = 0.22 + r() * 0.12
    const uc = [Math.cos(a) * L, sayfaY(Math.cos(a) * L) + 0.004, Math.sin(a) * L * 0.8]
    boru([Math.cos(a) * 0.06, TB[1] + 0.05, Math.sin(a) * 0.045], uc, 0.045, 0.008, 0.02, 0.1, true)
  }
  // dallanma
  const uclar = []
  const dal = (p, yon, L, rr, derin, g) => {
    const uc = [p[0] + yon[0] * L, p[1] + yon[1] * L, p[2] + yon[2] * L]
    const g1 = g + L * 0.45
    boru(p, uc, rr, rr * 0.66, g, g1, derin < 2)
    if (derin >= 3) { uclar.push([uc, g1, yon]); return }
    const say = derin === 0 ? 5 : 2 + (r() < 0.6 ? 1 : 0)
    for (let k = 0; k < say; k++) {
      const az = (k / say) * 2 * PI + r() * 0.9
      const ac = (derin === 0 ? 0.8 : 0.55) + r() * 0.3
      let ny = [yon[0] * Math.cos(ac) + Math.cos(az) * Math.sin(ac), yon[1] * Math.cos(ac) + 0.25, yon[2] * Math.cos(ac) + Math.sin(az) * Math.sin(ac) * 0.85]
      const l = Math.hypot(...ny); ny = ny.map(v => v / l)
      dal(uc, ny, L * (0.7 + r() * 0.15), rr * 0.66, derin + 1, g1)
    }
  }
  dal(govde[3], [0, 1, 0], 0.3, 0.054, 0, 0.15)
  // yaprak öbekleri
  const tac = [0, 0, 0]
  for (const [p] of uclar) { tac[0] += p[0] / uclar.length; tac[1] += p[1] / uclar.length; tac[2] += p[2] / uclar.length }
  for (const [p, g] of uclar) {
    const R = 0.1 + r() * 0.06
    for (let i = 0; i < 240; i++) {
      let n = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]
      const l = Math.hypot(...n) || 1; n = n.map(v => v / l)
      const d = R * (0.55 + 0.45 * Math.sqrt(r()))
      const q = [p[0] + n[0] * d, p[1] + n[1] * d * 0.8 + 0.02, p[2] + n[2] * d]
      // dış ve ışığa bakan yapraklar açık, taç içi koyu
      const dis = Math.hypot(q[0] - tac[0], (q[1] - tac[1]) * 1.2, q[2] - tac[2])
      const ao = 0.5 + 0.5 * kis(dis / 0.55)
      const ton = golgeK(...n) * ao * (0.85 + r() * 0.3)
      yaprak.push([q[0], q[1], q[2], kat(r() < 0.12 ? karis(YAPRAK, ZM, 0.3) : YAPRAK, ton), 0.022 + r() * 0.01, g + 0.04 + r() * 0.08])
      if (i % 3 === 0) golgeAt(q[0], q[1], q[2], 0.1, g + 0.06)
    }
  }
  // köşe dalları: kameranın son konumunda ekran köşelerine düşen noktalara
  const { en, D, egim, hy } = kam
  const g = [0, Math.sin(egim) * D + hy, Math.cos(egim) * D]
  let ileri = [0 - g[0], hy - g[1], 0 - g[2]]; const il = Math.hypot(...ileri); ileri = ileri.map(v => v / il)
  const sag = [1, 0, 0]
  const ust = [sag[1] * ileri[2] - sag[2] * ileri[1], sag[2] * ileri[0] - sag[0] * ileri[2], sag[0] * ileri[1] - sag[1] * ileri[0]].map(v => -v)
  const vt = Math.tan(0.34)
  const kose = (nx, ny) => [0, hy, 0].map((c, k) => c + sag[k] * nx * D * vt * en + ust[k] * ny * D * vt)
  const KOSE = [[-0.93, 0.95], [0.93, 0.95], [-0.93, -0.95], [0.93, -0.95]]
  const vurgu2 = kat(KABUK, 1.05)
  KOSE.forEach(([kx, ky]) => {
    // köşe yönüne en yakın taç ucu
    const hedef = kose(kx, ky)
    let en1 = uclar[0], skor = -1e9
    for (const u of uclar) { const sk = (u[0][0] - tac[0]) * kx + (u[0][1] - tac[1]) * ky; if (sk > skor) { skor = sk; en1 = u } }
    const [p0, g0] = en1
    const hwW = D * vt * en, hhW = D * vt
    const c1 = [0, 1, 2].map(k => p0[k] + sag[k] * kx * hwW * 0.6 + ust[k] * ky * hhW * 0.05)
    const c2 = [0, 1, 2].map(k => hedef[k] - ust[k] * ky * hhW * 0.5 + sag[k] * kx * hwW * 0.08)
    const L = Math.hypot(hedef[0] - p0[0], hedef[1] - p0[1], hedef[2] - p0[2])
    const adim = Math.ceil(L / 0.006)
    let onceki = p0
    for (let i = 0; i <= adim; i++) {
      const t = i / adim, m = 1 - t
      let q = [0, 1, 2].map(k => m * m * m * p0[k] + 3 * m * m * t * c1[k] + 3 * m * t * t * c2[k] + t * t * t * hedef[k])
      // hafif dalga (köşeye yaklaşınca söner)
      const dl = Math.sin(t * 11 + kx * 2) * 0.09 * (1 - t) * (0.25 + t)
      q = [q[0] + dl * ky, q[1] - dl * kx, q[2]]
      const kal = 0.04 * Math.pow(1 - t, 1.4) + 0.008
      const gec = 0.55 + 0.45 * t
      odun.push([q[0], q[1], q[2], kat(vurgu2, 0.9 + r() * 0.2), kal, gec])
      if (i % 16 === 8 && t < 0.95) {
        const tx = q[0] - onceki[0], ty = q[1] - onceki[1], tl = Math.hypot(tx, ty) || 1
        const yan = (i / 16) % 2 < 1 ? 1 : -1
        const nx = -ty / tl * yan, ny = tx / tl * yan
        const Ly = 0.06 + 0.1 * (1 - t)
        for (let s2 = 0; s2 <= 1; s2 += 0.1) {
          const gw = Math.sin(s2 * PI) * Ly * 0.28
          for (let w = -gw; w <= gw + 1e-6; w += Math.max(0.005, gw / 2)) {
            const ux = nx * 0.8 + tx / tl * 0.2, uy = ny * 0.8 + ty / tl * 0.2
            yaprak.push([q[0] + ux * s2 * Ly - uy * w, q[1] + uy * s2 * Ly + ux * w, q[2], kat(YAPRAK, 0.85 + r() * 0.25), 0.012, gec + 0.03])
          }
        }
      }
      onceki = q
    }
  })
  const ekle = (liste, ad, tur) => {
    for (const [x, y, z, c, boy, gec] of liste) N(x, y, z, c, harf(), boy, gec, [0, -0.015, 0, 0], tur === "golge" ? 0 : 0)
    nesne({ ad, tur, parca: "agac", asm: [3.45, 0.25, 2.0, 1] })
  }
  ekle(odun, "agacOdun", "kati")
  ekle(yaprak, "agacYaprak", "kati")
  for (const [x, y, z, c, boy, gec] of golge) N(x, y, z, c, 0, boy, gec, [0, 0, 0, 0], 0)
  nesne({ ad: "agacGolge", tur: "golge", parca: "agac", asm: [3.45, 0.25, 2.0, 1] })
}

/* ═════════════════════════ MOTOR ═════════════════════════ */
export function webglVarMi() {
  try { const c = document.createElement("canvas"); return !!c.getContext("webgl2") } catch { return false }
}

/**
 * @param canvas    tam ekran tuval
 * @param kisa      kitap açılışı için kısa sürüm (ağaç yok)
 * @param olay      (ad) => void : "cerceve" (giriş çerçevesi), "rozet" (simge öne gelir), "bitti"
 */
export function acilisMotoru(canvas, { kisa = false, olay = () => {}, font = "Vukuf", zemin = [243, 234, 215], vurgu = [139, 94, 60] } = {}) {
  const zm = zemin.map(v => v / 255), ac = vurgu.map(v => v / 255)
  const koyu = (zm[0] * 0.3 + zm[1] * 0.59 + zm[2] * 0.11) < 0.45 ? 1 : 0
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, preserveDrawingBuffer: false, powerPreference: "high-performance" })
  if (!gl) return null
  let zerre, suz, birles
  try {
    zerre = derle(gl, ZERRE_VS, ZERRE_FS)
    suz = derle(gl, EKRAN_VS, SUZ_FS)
    birles = derle(gl, EKRAN_VS, BIRLES_FS)
  } catch (e) { console.warn("açılış sahnesi:", e); return null }

  // Ağacın dalları, kamera en geriye çekildiğinde ekran kenarını geçecek uzunlukta üretilir
  const en = Math.max(0.3, (canvas.clientWidth || 390) / (canvas.clientHeight || 844)), vt0 = Math.tan(0.34)
  const DGERI = Math.max(2.45 / 2 / (vt0 * en), 1.55 / 2 / vt0) * 2.4
  const { veri, nesneler } = sahneUret(kisa, vurgu, zemin, { en, D: DGERI, egim: 0.36, hy: 0.42 })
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

  /* ── Zaman çizelgesi ── */
  const T = kisa
    ? { kamEgim0: 1.05, kamEgim1: 0.72, kamBas: 0.25, kamBit: 0.95, ac0: 0.85, ac1: 1.5, yap0: 0.95, yapAra: 0.13, yapSure: 0.5, son: 1.85 }
    : { kamEgim0: 1.47, kamEgim1: 0.68, kamBas: 1.55, kamBit: 2.85, ac0: 2.55, ac1: 3.45, yap0: 2.75, yapAra: 0.14, yapSure: 0.72, cizimSon: 6.5, son: 8.3 }

  // Kadraj: gereken genişlik/yüksekliği (dünya birimi) ekrana sığdıran uzaklık; dikey telefonda kamera geri çekilir
  const sigdir = (gen, yuk) => {
    const vt = Math.tan(0.34), ht = vt * W / H
    return Math.max(gen / 2 / ht, yuk / 2 / vt)
  }
  function kamera(t) {
    let egim, yaw, uzak, hy
    const kapali = sigdir(1.4, 1.8), yari = sigdir(1.75, 1.45), acik = sigdir(2.45, 1.55)
    if (kisa) {
      egim = ara(T.kamEgim0, T.kamEgim1, evre(t, T.kamBas, T.kamBit))
      yaw = -0.35 * evre(t, 0.2, 1.4)
      uzak = ara(ara(kapali, yari, evre(t, 0.2, 0.9)), acik, evre(t, 0.8, 1.6)); hy = 0.06
    } else {
      egim = ara(T.kamEgim0, T.kamEgim1, evre(t, T.kamBas, T.kamBit))
      egim = ara(egim, 0.36, evre(t, 3.9, 5.7))
      yaw = ara(0.25, -0.5, evre(t, 1.2, 3.2))
      yaw = ara(yaw, 0, evre(t, 3.2, 4.6)) + 0.05 * Math.sin(t * 0.6) * (1 - evre(t, 3.6, 5))
      uzak = ara(kapali, yari, evre(t, 1.5, 2.8))
      uzak = ara(uzak, acik, evre(t, 2.6, 3.5))
      uzak = ara(uzak, acik * 2.4, Math.pow(evre(t, 4.0, 5.7), 1.3))   // ağaç büyürken geri çekilme
      hy = ara(0.07, 0.42, evre(t, 3.7, 5.7))
    }
    const g = [Math.cos(egim) * Math.sin(yaw) * uzak, Math.sin(egim) * uzak + hy, Math.cos(egim) * Math.cos(yaw) * uzak]
    const v = M.bak(g, [0, hy, 0], [0, 1, 0])
    const p = M.persp(0.68, W / H, 0.05, 60)
    return { vp: M.carp(p, v), pxDunya: (H / 2) / Math.tan(0.34), g }
  }

  /* ── Nesne başına dönüşüm ── */
  function durum(o, t) {
    const acik = evre(t, T.ac0, T.ac1)
    const kay = 0.5 * (1 - acik)
    const kitap = M.carp(M.tas(kay, 0, 0), M.olc(-1, 1, 1))
    let model = kitap, hinge = [0, 0, 0, 0], alfa = kisa ? 1 : 1 - evre(t, 4.9, 5.75), isik = 0, cizilsin = true
    const kab = KABARMA * evre(t, T.ac0 + 0.4, T.ac1 + 0.5)
    if (o.parca === "sabit") { hinge = [0, 0, o.sayfa ? kab : 0, 0] }
    else if (o.parca === "sirt") { model = M.carp(kitap, M.olc(1, 1 - 0.55 * acik, 1)) }
    else if (o.parca === "agac") { model = M.bir(); alfa = 1 - evre(t, 5.75, 6.45) }
    if (alfa <= 0.004) cizilsin = false
    else if (o.parca === "on") {
      const a = PI * acik
      model = M.carp(kitap, M.tas(0, YH, 0)); hinge = [a, (o.sayfa ? 0.08 : 0.03) * Math.sin(acik * PI), o.sayfa ? kab : 0, 1]
    } else if (o.parca === "yaprak") {
      const v = evre(t, T.yap0 + o.sira * T.yapAra, T.yap0 + o.sira * T.yapAra + T.yapSure)
      if (v <= 0.001 || v >= 0.999) cizilsin = false
      model = M.carp(kitap, M.tas(0, YH + 0.002, 0)); hinge = [v * PI, Math.sin(v * PI) * 0.6, kab * v, 1]
    }
    return { model, hinge, alfa, isik, cizilsin }
  }

  /* ── Çizim ── */
  let t0 = null, sonT = 0, rafId = 0, bitti = false, olaylar = {}
  const tetik = (ad) => { if (!olaylar[ad]) { olaylar[ad] = true; olay(ad) } }
  function ciz(t) {
    boyutla()
    const kam = kamera(t)
    const clip = [1, 0, 0]
    // 1) sahne
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb[0].f); gl.viewport(0, 0, W, H)
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(zerre.p); gl.bindVertexArray(vao)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(zerre.yer.u_atlas, 0)
    gl.uniformMatrix4fv(zerre.yer.u_vp, false, kam.vp)
    gl.uniform4f(zerre.yer.u_clip, clip[0], clip[1], clip[2], 0)
    gl.uniform3f(zerre.yer.u_kam, kam.g[0], kam.g[1], kam.g[2])
    gl.uniform3f(zerre.yer.u_ac, ac[0], ac[1], ac[2]); gl.uniform3f(zerre.yer.u_zm, zm[0], zm[1], zm[2])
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
        gl.drawArrays(gl.POINTS, o.bas, o.adet)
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
    const mor = kisa ? 0.5 + 0.5 * evre(t, 0.3, 1.2) : (0.35 + 0.65 * evre(t, 0.8, 3.0)) * (1 - evre(t, 5.2, 6.4))
    gl.uniform4f(birles.yer.u_p, t, koyu ? 0.55 : 0.16, mor, 0)
    gl.uniform3f(birles.yer.u_zm, zm[0], zm[1], zm[2]); gl.uniform3f(birles.yer.u_ac, ac[0], ac[1], ac[2]); gl.uniform1f(birles.yer.u_koyu, koyu)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function kare(z) {
    if (bitti) return
    t0 ??= z
    const t = (z - t0) / 1000
    sonT = t
    if (!kisa) {
      if (t > 5.5) tetik("cerceve")     // köşe dallarının uçları köşelere varırken
      if (t > 5.85) tetik("rozet")
    }
    if (!(T.cizimSon && t > T.cizimSon + 0.1)) ciz(t)   // sahne söndükten sonra çizim durur (zemin sabit)
    if (t >= T.son) { tetik("bitti"); bitti = true; return }
    rafId = requestAnimationFrame(kare)
  }
  rafId = requestAnimationFrame(kare)

  return {
    durdur() {
      bitti = true; cancelAnimationFrame(rafId)
      const kayip = gl.getExtension("WEBGL_lose_context")
      try { gl.deleteBuffer(vbo); gl.deleteBuffer(ebuf); gl.deleteTexture(atlas) } catch { /* yoksay */ }
      if (kayip) kayip.loseContext()
    },
    zaman: () => sonT,
    // Belirli bir anı çiz (deneme ve ekran görüntüsü için)
    kareCiz(t) { bitti = true; cancelAnimationFrame(rafId); ciz(t) },
    sure: T.son,
  }
}
