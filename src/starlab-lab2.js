/* DIONYSTY · Star Lab v2: the illustrated sky
   Hand-drawn, animation-like: a galaxy painted in long sweeping strokes (blue → violet → magenta → pink),
   dark painted ribbons, crisp dot stars with drawn ✦ sparkles, shooting stars, flat-shaded floating rocks,
   fine grain. Warm gold people stay warm. */
import * as THREE from 'three';
import { EffectComposer } from '/fx/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/fx/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/fx/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '/fx/jsm/postprocessing/ShaderPass.js';

const DEF = {
  /* art-directed 30 Nov: dark, true black visible, light only where it earns its place */
  exposure: 0.58, base: 0.04, band: 0.82, bandWidth: 0.085, strokes: 0.8, strokeLen: 0.9, swirl: 0.35,
  ribbons: 0.85, wisps: 0.22, blueUnder: 0.55, hue: 0.0,
  stars: 6000, gain: 1.25, sparkles: 0.4, sparkleSize: 1.0, twinkle: 0.2,
  meteors: 0.3, rocks: 5, glow: 0.45, grain: 0.4,
  drift: 0.15, parallax: 1.4, people: 1, peopleGlow: 1.8,
  key: 0.85, cel: 0.85, rim: 1.3, rays: 0.45, raysLen: 0.45, dust: 0.3, vignette: 0.85, grade: 0.6, contrast: 0.5,
  darkNeb: 1.0, darkSize: 0.62, darkRim: 1.3, shadowRays: 0.55
};
let S = Object.assign({}, DEF);
try { const q = new URLSearchParams(location.search).get('s'); if (q) Object.assign(S, JSON.parse(atob(q))); } catch (e) {}

const cv = document.getElementById('sky');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
R.setClearColor(0x000000, 1);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
R.setPixelRatio(DPR);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(62, 1, 1, 20000);
const rig = new THREE.Group(); rig.add(cam); scene.add(rig);

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
 vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
 vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
 i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
 float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
 vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
 vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
 vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
 vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
 vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
 return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;

const BAND_N = new THREE.Vector3(0.56, 0.83, 0.0).normalize();
const BAND_C = new THREE.Vector3(0, 0, -1).projectOnPlane(BAND_N).normalize();

/* ---------- the painted galaxy, plus shooting stars, on a sphere around us ---------- */
const MAXM = 2;
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false,
  uniforms: {
    uN: { value: BAND_N }, uC: { value: BAND_C }, uT: { value: 0 },
    uBand: { value: S.band }, uW: { value: S.bandWidth }, uStrokes: { value: S.strokes }, uLen: { value: S.strokeLen },
    uSwirl: { value: S.swirl }, uRib: { value: S.ribbons }, uWisp: { value: S.wisps }, uBlue: { value: S.blueUnder },
    uHue: { value: S.hue }, uBase: { value: S.base }, uDark: { value: S.darkNeb }, uDSize: { value: S.darkSize }, uDRim: { value: S.darkRim },
    uMA: { value: [new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -1)] },
    uMB: { value: [new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -1)] },
    uMP: { value: [-1, -1] }
  },
  vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: NOISE + `
  uniform vec3 uN,uC; uniform float uT,uBand,uW,uStrokes,uLen,uSwirl,uRib,uWisp,uBlue,uHue,uBase,uDark,uDSize,uDRim;
  uniform vec3 uMA[${MAXM}]; uniform vec3 uMB[${MAXM}]; uniform float uMP[${MAXM}];
  varying vec3 vD;
  vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
  vec3 paint(float t){ /* deep blue → violet → magenta → pink → pale pink core */
    vec3 c=vec3(.10,.09,.42);
    c=mix(c,vec3(.34,.16,.82),smoothstep(.10,.38,t));
    c=mix(c,vec3(.80,.26,.86),smoothstep(.32,.62,t));
    c=mix(c,vec3(1.,.55,.92),smoothstep(.58,.84,t));
    c=mix(c,vec3(1.,.86,1.),smoothstep(.82,1.,t));
    return c;}
  void main(){
    vec3 d=normalize(vD);
    float b=asin(clamp(dot(d,uN),-1.,1.));
    vec3 e=normalize(d-uN*dot(d,uN)); vec3 cB=cross(uN,uC);
    float l=atan(dot(e,cB),dot(e,uC));
    /* the band bends like a brushstroke, and sweeps slowly */
    float bb=b+uSwirl*(.10*sin(l*1.2+.6)+.04*sin(l*3.1+1.7))+.02*snoise(vec3(l*.6,uT*.01,4.));
    float w=uW*(1.+.5*exp(-l*l/.8));
    /* strokes: noise stretched hard along the band, so it reads as brushwork */
    float L=mix(.35,2.2,1.-uLen);
    float s1=fbm(vec3(l*L*1.6,bb*26.,1.3));
    float s2=fbm(vec3(l*L*.9+3.,bb*11.,7.1));
    float strokes=.5+.5*(s1*.65+s2*.55);
    float body=exp(-bb*bb/(w*w));
    float I=body*mix(.8,.15+1.0*strokes,uStrokes)*.82;
    I+=exp(-bb*bb/(w*w*.12))*.16*exp(-l*l/.6);                     /* the bright core */
    I*=uBand;
    vec3 col=paint(clamp(I,0.,1.))*smoothstep(0.,.12,I)*(.35+.65*smoothstep(0.,.7,I));
    /* blue undertone on one side of the band, like light falling off into cool shadow */
    col=mix(col,vec3(.14,.20,.75)*(.25+.75*body),uBlue*.55*smoothstep(0.,-w*1.4,bb)*smoothstep(-w*3.,-w*.4,bb));
    /* sweeping outer wisps */
    float wf=fbm(vec3(l*.9*L,bb*7.,11.));
    float wisp=smoothstep(.12,.32,wf)*exp(-bb*bb/(w*w*7.))*(1.-body*.7);
    col+=vec3(.30,.14,.62)*wisp*uWisp*.45;
    /* dark painted ribbons with crisp edges */
    float rf=fbm(vec3(l*.75*L+9.,bb*9.5,3.3));
    float rib=smoothstep(.18,.24,rf)*smoothstep(w*3.2,w*.5,abs(bb-.35*w));
    col=mix(col,vec3(.03,.025,.10),rib*uRib*.75);
    /* dark nebulae: dense clouds in front of the glow, black at the heart, rimmed with the light behind them */
    float ds=mix(2.6,.9,uDSize);
    float sel=smoothstep(-.05,.35,snoise(vec3(l*.55*ds,1.7,33.)));                 /* only a few big masses */
    float dv=snoise(vec3(l*.8*ds,bb*2.6*ds,21.))*.7+fbm(vec3(l*3.2*ds,bb*11.*ds,5.))*.22+.6*sel-.33;   /* big shapes, ragged edges */
    float near=exp(-bb*bb/(w*w*3.2));
    float outer=smoothstep(.08,.15,dv)*near;
    float inner=smoothstep(.15,.22,dv)*near;
    float glowBehind=clamp(I,0.,1.2);
    vec3 rimCol=mix(vec3(.55,.35,1.),vec3(1.,.70,.95),smoothstep(.3,.9,glowBehind));
    col+=rimCol*(outer-inner)*glowBehind*uDRim*.9*uDark;                          /* the lit edge */
    col=mix(col,vec3(.006,.005,.024),inner*uDark);                                  /* the silhouette */
    /* the night itself: deep indigo near the band, falling to black */
    vec3 base=vec3(.016,.012,.055)*uBase*(.35+.65*exp(-bb*bb/(w*w*30.)));
    col=max(col,base)+base*.3;
    col=hueRot(col,uHue);
    /* shooting stars: thin bright streaks along great-circle arcs */
    for(int k=0;k<${MAXM};k++){
      if(uMP[k]<0.) continue;
      vec3 A=uMA[k],B=uMB[k]; vec3 n=normalize(cross(A,B)); float ang=acos(clamp(dot(A,B),-1.,1.));
      float dist=abs(asin(clamp(dot(d,n),-1.,1.)));
      vec3 dp=normalize(d-n*dot(d,n));
      float t=atan(dot(cross(A,dp),n),dot(A,dp))/ang;
      float p=uMP[k];
      float tail=smoothstep(p-.45,p,t)*step(t,p)*step(0.,t);
      float fade=sin(3.14159*clamp(p,0.,1.));
      float line=exp(-dist*dist/(0.0016*0.0016))*tail*fade;
      col+=vec3(1.,.9,1.)*line*1.6;
    }
    gl_FragColor=vec4(max(col,0.),1.);
  }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(9000, 64, 48), skyMat);
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- stars: crisp dots, drawn ✦ sparkles ---------- */
function rng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }
const PAL = [[1, 1, 1], [1, .92, 1], [.9, .92, 1], [1, .85, .95], [.88, .95, 1]];

const starMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uGain: { value: S.gain }, uSp: { value: S.sparkleSize }, uTw: { value: S.twinkle }, uDpr: { value: DPR }, uPeople: { value: S.peopleGlow }, uSpN: { value: S.sparkles } },
  vertexShader: `
  attribute float aF; attribute vec3 aCol; attribute float aSeed; attribute float aWarm; attribute float aRank;
  uniform float uT,uGain,uSp,uTw,uDpr,uPeople,uSpN;
  varying vec3 vCol; varying float vA; varying float vSpark; varying float vSize;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    float tw=1.+uTw*.5*sin(uT*(.5+aSeed*1.3)+aSeed*40.)*sin(uT*(.31+aSeed*.7)+aSeed*13.);
    float warm=aWarm;
    float sp=(aRank<uSpN*.02||warm>.5&&aRank<.25)?1.:0.;        /* a small share become drawn sparkles */
    float px=(1.2+1.1*sqrt(aF))*uDpr;                            /* crisp dot size grows gently with brightness */
    float size=sp>.5?uDpr*uSp*(9.+7.*fract(aSeed*7.3)):px+uDpr*1.5;
    vCol=aCol; vA=clamp(aF*.55,0.,1.)*uGain*tw*(warm>.5?uPeople:1.); vSpark=sp; vSize=size;
    gl_PointSize=size;
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader: `
  varying vec3 vCol; varying float vA; varying float vSpark; varying float vSize;
  void main(){
    vec2 p=(gl_PointCoord-.5)*2.;
    float a;
    if(vSpark>.5){
      /* the classic drawn sparkle: a four-point star with curved (astroid) sides, plus a bright centre */
      float q=sqrt(abs(p.x))+sqrt(abs(p.y));
      a=smoothstep(1.,.86,q)*1.1+exp(-dot(p,p)*30.)*1.5;
    } else {
      float r=length(p)*vSize*.5;                                /* distance in pixels */
      a=smoothstep(vSize*.5-1.2,vSize*.5-2.2,r)+exp(-r*r*.9)*.6;
    }
    a*=vA;
    if(a<.004)discard;
    gl_FragColor=vec4(vCol*a,1.);
  }`
});
let stars = null;
function buildStars() {
  if (stars) { scene.remove(stars); stars.geometry.dispose(); }
  const r = rng(20261130), N = S.stars | 0, NP = S.people ? 60 : 0, T = N + NP;
  const pos = new Float32Array(T * 3), F = new Float32Array(T), col = new Float32Array(T * 3), seed = new Float32Array(T), warm = new Float32Array(T), rank = new Float32Array(T);
  const v = new THREE.Vector3();
  let i = 0;
  while (i < N) {
    v.set(gauss(r), gauss(r), gauss(r)).normalize();
    const b = Math.asin(v.dot(BAND_N));
    if (r() > 0.12 + 0.88 * Math.exp(-(b * b) / (0.22 * 0.22))) continue;      /* glitter crowds into the band */
    const dist = 500 + 5000 * Math.pow(r(), 0.6);
    pos[i * 3] = v.x * dist; pos[i * 3 + 1] = v.y * dist; pos[i * 3 + 2] = v.z * dist;
    F[i] = Math.min(4, 0.25 * Math.pow(1 - r() * 0.999, -1 / 1.5));
    const c = PAL[(r() * PAL.length) | 0]; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    seed[i] = r(); rank[i] = r(); i++;
  }
  for (let k = 0; k < NP; k++, i++) {
    v.set(gauss(r), gauss(r) * 0.6, gauss(r)).normalize();
    const dist = 350 + 900 * r();
    pos[i * 3] = v.x * dist; pos[i * 3 + 1] = v.y * dist; pos[i * 3 + 2] = v.z * dist;
    F[i] = 1.6 + 1.4 * r(); col[i * 3] = 1; col[i * 3 + 1] = 0.72; col[i * 3 + 2] = 0.38;
    seed[i] = r(); warm[i] = 1; rank[i] = r();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aF', new THREE.BufferAttribute(F, 1));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  g.setAttribute('aWarm', new THREE.BufferAttribute(warm, 1));
  g.setAttribute('aRank', new THREE.BufferAttribute(rank, 1));
  stars = new THREE.Points(g, starMat); stars.frustumCulled = false; stars.renderOrder = 0;
  scene.add(stars);
}
buildStars();

/* ---------- floating rocks: flat-shaded, rim-lit by the galaxy ---------- */
const rockMat = new THREE.ShaderMaterial({
  uniforms: { uN: { value: BAND_N }, uC: { value: BAND_C }, uHue: { value: S.hue }, uKey: { value: S.key }, uCel: { value: S.cel }, uRim: { value: S.rim } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `
  uniform vec3 uN,uC; uniform float uHue,uKey,uCel,uRim; varying vec3 vW;
  vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
  void main(){
    vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));               /* flat facets */
    vec3 V=normalize(cameraPosition-vW);
    if(dot(n,V)<0.) n=-n;
    /* the light comes from the nearest part of the galaxy band */
    vec3 dirW=normalize(vW);
    vec3 e=normalize(dirW-uN*dot(dirW,uN));
    float l=atan(dot(e,cross(uN,uC)),dot(e,uC));
    float core=exp(-l*l/.7);
    vec3 L=normalize(e*4000.-vW);
    vec3 lightCol=mix(vec3(.26,.30,1.),vec3(1.,.42,.92),core);  /* blue at the band's ends, pink-white near the core */
    float ndl=dot(n,L);
    /* cel shading: shadow / mid / light in painted steps, softened by the cel slider */
    float smoothL=clamp(ndl*.5+.5,0.,1.);
    float steps=smoothstep(.36,.40,smoothL)*.45+smoothstep(.62,.66,smoothL)*.55;
    float lit=mix(smoothL,steps,uCel);
    vec3 shadow=vec3(.014,.012,.062), mid=vec3(.09,.055,.30);
    vec3 c=mix(shadow,mid,smoothstep(0.,.5,lit));
    c+=lightCol*.50*smoothstep(.45,1.,lit)*uKey;
    /* backlit rim: bright where the rock stands in front of the glow */
    float ndv=max(dot(n,V),0.);
    float back=smoothstep(-.2,.7,dot(-V,L));
    float rim=pow(1.-ndv,3.)*(.35+.65*back);
    c+=lightCol*rim*uRim*.9;
    /* cool bounce light in the shadows */
    c+=vec3(.05,.07,.26)*max(-ndl,0.)*.45;
    gl_FragColor=vec4(hueRot(c,uHue),1.);
  }`
});
const rocks = new THREE.Group(); scene.add(rocks);
function buildRocks() {
  rocks.clear();
  const r = rng(77), n = S.rocks | 0;
  for (let k = 0; k < n; k++) {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const p = g.attributes.position;
    const key = new Map();
    for (let i = 0; i < p.count; i++) {   /* jitter shared corners identically so the rock stays closed */
      const id = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
      if (!key.has(id)) key.set(id, 0.72 + 0.5 * r());
      const s = key.get(id); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * 0.85, p.getZ(i) * s);
    }
    const m = new THREE.Mesh(g, rockMat);
    /* place rocks around the view, at the sides more than the middle */
    const yaw = (r() * 2 - 1) * 1.4, pitch = (r() * 2 - 1) * 0.65, dist = 110 + 520 * r();
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    if (Math.abs(yaw) < 0.25 && Math.abs(pitch) < 0.2) dir.x += 0.5 * Math.sign(r() - 0.5);
    m.position.copy(dir.normalize().multiplyScalar(dist));
    const sz = (10 + 55 * r() * r()) * (dist / 300);
    m.scale.set(sz * (0.8 + 0.5 * r()), sz * (0.7 + 0.4 * r()), sz * (0.8 + 0.5 * r()));
    m.rotation.set(r() * 6, r() * 6, r() * 6);
    m.userData.spin = new THREE.Vector3((r() - .5) * 0.08, (r() - .5) * 0.08, (r() - .5) * 0.05);
    m.renderOrder = 1;
    rocks.add(m);
  }
}
buildRocks();

/* ---------- dust: specks near the camera that catch the galaxy's light ---------- */
const dustMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uA: { value: S.dust }, uDpr: { value: DPR }, uScale: { value: 1 } },
  vertexShader: `
  attribute float aSeed; uniform float uT,uDpr,uScale; varying float vSeed; varying float vF;
  void main(){
    vec3 p=position+vec3(sin(uT*.07+aSeed*40.),cos(uT*.05+aSeed*21.),sin(uT*.06+aSeed*9.))*6.;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float d=-mv.z;
    vF=smoothstep(20.,60.,d)*(1.-smoothstep(300.,420.,d));
    vSeed=aSeed;
    gl_PointSize=clamp((1.+2.2*aSeed)*uScale/max(d,1.),1.5,26.)*uDpr;
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader: `
  uniform float uA; varying float vSeed; varying float vF;
  void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float disc=smoothstep(1.,.75,r)*(.55+.45*smoothstep(.5,.95,r));   /* soft bokeh with a brighter edge */
    vec3 c=mix(vec3(1.,.55,.95),vec3(.45,.5,1.),fract(vSeed*7.1));
    float a=disc*vF*uA*.12;
    if(a<.003)discard;
    gl_FragColor=vec4(c*a,1.);
  }`
});
let dust = null;
function buildDust() {
  if (dust) { scene.remove(dust); dust.geometry.dispose(); }
  const r = rng(909), N = 260, pos = new Float32Array(N * 3), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3(gauss(r), gauss(r) * 0.7, gauss(r)).normalize(), d = 40 + 360 * r();
    pos[i * 3] = v.x * d; pos[i * 3 + 1] = v.y * d; pos[i * 3 + 2] = v.z * d; sd[i] = r();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
  dust = new THREE.Points(g, dustMat); dust.frustumCulled = false; dust.renderOrder = 2; scene.add(dust);
}
buildDust();

/* ---------- post: soft glow → gentle tone curve → grain ---------- */
const composer = new EffectComposer(R);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), S.glow, 0.5, 0.55);
composer.addPass(bloom);
/* light rays streaming from the galaxy's bright core (screen-space) */
const raysPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tSrc: { value: null }, uSun: { value: new THREE.Vector2(.5, .5) }, uRays: { value: S.rays }, uLen: { value: S.raysLen }, uVis: { value: 1 }, uShadow: { value: S.shadowRays } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
  uniform sampler2D tDiffuse,tSrc; uniform vec2 uSun; uniform float uRays,uLen,uVis,uShadow; varying vec2 vUv;
  void main(){
    vec3 base=texture2D(tDiffuse,vUv).rgb;
    vec2 dir=(vUv-uSun)*(.25+uLen*.75)/40.;
    vec2 uv=vUv; vec3 acc=vec3(0.); float w=1.;
    for(int i=0;i<40;i++){
      uv-=dir;
      vec3 s=texture2D(tSrc,clamp(uv,0.,1.)).rgb;
      acc+=s*w;
      w*=.955;
    }
    vec3 ray=acc/40.;
    /* shadow rays: where the light from the core is blocked, the glow behind falls into dark shafts */
    float rl=max(max(ray.r,ray.g),ray.b);
    float bl=max(max(base.r,base.g),base.b);
    float shade=mix(1.,.28+.72*smoothstep(.0,.10,rl),uShadow*uVis*smoothstep(.04,.30,bl));
    gl_FragColor=vec4(base*shade+ray*uRays*uVis*2.2,1.);
  }`
});
composer.addPass(raysPass);
raysPass.uniforms.tSrc.value = bloom.renderTargetsVertical[1].texture;
const finalPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uExp: { value: S.exposure }, uGrain: { value: S.grain }, uT: { value: 0 }, uVig: { value: S.vignette }, uGrade: { value: S.grade }, uCon: { value: S.contrast }, uAsp: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform float uExp,uGrain,uT,uVig,uGrade,uCon,uAsp; varying vec2 vUv;
  vec3 toSRGB(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  float hash(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  void main(){
    vec3 c=texture2D(tDiffuse,vUv).rgb*uExp;
    c=c/(1.+c*.22)*1.12;                                       /* gentle shoulder, keeps painted colours flat */
    c=clamp(c,0.,1.);
    /* grade: cool blue shadows, warm pink highlights, a gentle S-curve */
    float Y=dot(c,vec3(.3,.59,.11));
    vec3 tone=mix(vec3(-.010,-.004,.030),vec3(.030,-.004,.012),smoothstep(.05,.6,Y));
    c+=tone*uGrade*smoothstep(0.,.04,Y);
    c=mix(c,c*c*(3.-2.*c),uCon);
    /* vignette: the corners fall into the night */
    vec2 q=(vUv-.5)*vec2(uAsp,1.);
    c*=1.-uVig*.75*smoothstep(.35,1.05,length(q)*1.25);
    c=toSRGB(clamp(c,0.,1.));
    float lum=max(max(c.r,c.g),c.b);
    float g=hash(gl_FragCoord.xy*.5+floor(uT*12.)*17.)-.5;     /* paper-like grain, a little alive */
    c+=g*uGrain*.06*smoothstep(0.,.08,lum);
    gl_FragColor=vec4(max(c,0.),1.);
  }`
});
composer.addPass(finalPass);

/* ---------- motion ---------- */
let px = 0, py = 0, tx = 0, ty = 0;
addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
function onTilt(e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }
document.getElementById('tilt').addEventListener('click', async () => {
  try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') return; } addEventListener('deviceorientation', onTilt); document.getElementById('tilt').textContent = 'tilt on'; } catch (e) {}
});
function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); finalPass.uniforms.uAsp.value = w / h; dustMat.uniforms.uScale.value = h / (2 * Math.tan(31 * Math.PI / 180)); }
addEventListener('resize', resize); resize();

/* shooting stars */
const M = [{ p: -1 }, { p: -1 }];
let nextM = 2;
function spawnMeteor(k, t) {
  const r = Math.random;
  const yaw = rig.rotation.y + (r() * 2 - 1) * 0.6, pitch = 0.1 + r() * 0.35;
  const A = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).normalize();
  const B = A.clone().applyAxisAngle(new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(), 0.12 + 0.12 * r());
  M[k] = { A, B, t0: t, dur: 0.7 + 0.6 * r() };
}

const SUN = new THREE.Vector3();
const t0 = performance.now();
let yaw = 0.18, frames = 0, fpsT = performance.now(), last = t0;
function frame(now) {
  const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
  yaw += 0.00006 * S.drift * 16;
  px += (tx - px) * 0.04; py += (ty - py) * 0.04;
  rig.rotation.set(py * 0.04 * S.parallax, yaw + px * 0.06 * S.parallax, 0);
  cam.position.set(px * 60 * S.parallax, -py * 40 * S.parallax, 0);
  rocks.children.forEach(m => { m.rotation.x += m.userData.spin.x * dt; m.rotation.y += m.userData.spin.y * dt; m.rotation.z += m.userData.spin.z * dt; });
  /* meteors */
  if (S.meteors > 0 && t > nextM) { const k = M[0].p < 0 ? 0 : (M[1].p < 0 ? 1 : -1); if (k >= 0) spawnMeteor(k, t); nextM = t + (3 + 6 * Math.random()) / S.meteors; }
  for (let k = 0; k < 2; k++) {
    const m = M[k];
    if (m.A) { const p = (t - m.t0) / m.dur; if (p > 1.3) { M[k] = { p: -1 }; skyMat.uniforms.uMP.value[k] = -1; } else { skyMat.uniforms.uMA.value[k].copy(m.A); skyMat.uniforms.uMB.value[k].copy(m.B); skyMat.uniforms.uMP.value[k] = p; } }
    else skyMat.uniforms.uMP.value[k] = -1;
  }
  starMat.uniforms.uT.value = t; skyMat.uniforms.uT.value = t; finalPass.uniforms.uT.value = t; dustMat.uniforms.uT.value = t;
  rig.updateMatrixWorld(true);
  SUN.copy(BAND_C).multiplyScalar(8000).project(cam);
  const inFront = SUN.z < 1;
  raysPass.uniforms.uSun.value.set(SUN.x * 0.5 + 0.5, SUN.y * 0.5 + 0.5);
  raysPass.uniforms.uVis.value = inFront ? 1 : 0;
  raysPass.uniforms.tSrc.value = bloom.renderTargetsVertical[1].texture;
  composer.render();
  frames++; if (now - fpsT > 1000) { document.getElementById('fps').textContent = Math.round(frames * 1000 / (now - fpsT)) + ' fps'; frames = 0; fpsT = now; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- the panel ---------- */
const CTRL = [
  ['exposure', 'Brightness', 0.3, 2.5, 0.01], ['base', 'Night colour (indigo vs black)', 0, 2, 0.01],
  ['band', 'Galaxy band', 0, 2.5, 0.01], ['bandWidth', 'Band width', 0.05, 0.5, 0.01], ['strokes', 'Brushstrokes', 0, 1.5, 0.01],
  ['strokeLen', 'Stroke length', 0, 1, 0.01], ['swirl', 'Swirl / bend', 0, 2, 0.01], ['ribbons', 'Dark ribbons', 0, 1.5, 0.01],
  ['wisps', 'Outer wisps', 0, 2, 0.01], ['blueUnder', 'Blue undertone', 0, 1.5, 0.01], ['hue', 'Hue shift', -1.6, 1.6, 0.01],
  ['stars', 'Star count', 1000, 25000, 500], ['gain', 'Star brightness', 0.2, 4, 0.01], ['sparkles', 'Sparkles ✦ (how many)', 0, 3, 0.01],
  ['sparkleSize', 'Sparkle size', 0.4, 2.5, 0.01], ['twinkle', 'Twinkle', 0, 1.5, 0.01], ['meteors', 'Shooting stars', 0, 3, 0.01],
  ['rocks', 'Floating rocks', 0, 16, 1], ['glow', 'Glow', 0, 2, 0.01], ['grain', 'Grain', 0, 2, 0.01],
  ['drift', 'Drift speed', 0, 2, 0.01], ['parallax', 'Parallax', 0, 4, 0.01],
  ['peopleGlow', 'People (warm) brightness', 0, 4, 0.01], ['people', 'Show people (warm)', 0, 1, 1],
  ['key', 'LIGHT · galaxy light on rocks', 0, 2.5, 0.01], ['cel', 'LIGHT · cel shading (painted steps)', 0, 1, 0.01],
  ['rim', 'LIGHT · backlit rims', 0, 2.5, 0.01], ['rays', 'LIGHT · light rays', 0, 2.5, 0.01], ['raysLen', 'LIGHT · ray length', 0, 1, 0.01],
  ['dust', 'LIGHT · floating dust', 0, 3, 0.01], ['vignette', 'LIGHT · vignette', 0, 1.2, 0.01],
  ['grade', 'LIGHT · colour grade (cool shadows, warm highlights)', 0, 2, 0.01], ['contrast', 'LIGHT · contrast', 0, 1, 0.01],
  ['darkNeb', 'DARK · dark nebulae', 0, 1.5, 0.01], ['darkSize', 'DARK · nebula size', 0, 1, 0.01],
  ['darkRim', 'DARK · lit edges on the dark', 0, 2.5, 0.01], ['shadowRays', 'DARK · shadow rays', 0, 1.5, 0.01]
];
const box = document.getElementById('ctrl');
let rebuildT = 0;
const U = skyMat.uniforms;
function apply(k) {
  const v = S[k];
  const map = { band: 'uBand', bandWidth: 'uW', strokes: 'uStrokes', strokeLen: 'uLen', swirl: 'uSwirl', ribbons: 'uRib', wisps: 'uWisp', blueUnder: 'uBlue', base: 'uBase' };
  if (map[k]) U[map[k]].value = v;
  else if (k === 'hue') { U.uHue.value = v; rockMat.uniforms.uHue.value = v; }
  else if (k === 'exposure') finalPass.uniforms.uExp.value = v;
  else if (k === 'grain') finalPass.uniforms.uGrain.value = v;
  else if (k === 'gain') starMat.uniforms.uGain.value = v;
  else if (k === 'sparkles') starMat.uniforms.uSpN.value = v;
  else if (k === 'sparkleSize') starMat.uniforms.uSp.value = v;
  else if (k === 'twinkle') starMat.uniforms.uTw.value = v;
  else if (k === 'peopleGlow') starMat.uniforms.uPeople.value = v;
  else if (k === 'glow') bloom.strength = v;
  else if (k === 'key') rockMat.uniforms.uKey.value = v;
  else if (k === 'cel') rockMat.uniforms.uCel.value = v;
  else if (k === 'rim') rockMat.uniforms.uRim.value = v;
  else if (k === 'rays') raysPass.uniforms.uRays.value = v;
  else if (k === 'raysLen') raysPass.uniforms.uLen.value = v;
  else if (k === 'dust') dustMat.uniforms.uA.value = v;
  else if (k === 'vignette') finalPass.uniforms.uVig.value = v;
  else if (k === 'grade') finalPass.uniforms.uGrade.value = v;
  else if (k === 'contrast') finalPass.uniforms.uCon.value = v;
  else if (k === 'darkNeb') U.uDark.value = v;
  else if (k === 'darkSize') U.uDSize.value = v;
  else if (k === 'darkRim') U.uDRim.value = v;
  else if (k === 'shadowRays') raysPass.uniforms.uShadow.value = v;
  else if (k === 'rocks') { clearTimeout(rebuildT); rebuildT = setTimeout(buildRocks, 200); }
  else if (k === 'stars' || k === 'people') { clearTimeout(rebuildT); rebuildT = setTimeout(buildStars, 250); }
}
CTRL.forEach(([k, label, mn, mx, st]) => {
  const row = document.createElement('label'); row.className = 'row';
  const name = document.createElement('span'); name.textContent = label;
  const val = document.createElement('b');
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = mn; inp.max = mx; inp.step = st; inp.value = S[k];
  const show = () => { val.textContent = st >= 1 ? (k === 'people' ? (S[k] ? 'on' : 'off') : S[k]) : (+S[k]).toFixed(2); };
  inp.addEventListener('input', () => { S[k] = +inp.value; show(); apply(k); });
  show(); row.append(name, val, inp); box.appendChild(row);
});
document.getElementById('toggle').addEventListener('click', () => document.body.classList.toggle('open'));
document.getElementById('copy').addEventListener('click', async () => {
  const url = location.origin + location.pathname + '?s=' + btoa(JSON.stringify(S));
  try { await navigator.clipboard.writeText(url); document.getElementById('copy').textContent = 'link copied ✓'; } catch (e) { prompt('Copy this link', url); }
  setTimeout(() => { document.getElementById('copy').textContent = 'copy my settings'; }, 2500);
});
document.getElementById('reset').addEventListener('click', () => { location.href = location.pathname; });
window.__labReady = true;
