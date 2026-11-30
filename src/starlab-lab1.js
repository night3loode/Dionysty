/* DIONYSTY · Star Lab v1
   Violet space, warm people. A standalone sky to tune before it goes into the site.
   - true black where nothing is; a violet→magenta galaxy band with a white-hot core, cyan accents, dust lanes
   - cool cosmic stars: power-law brightness, sub-pixel Gaussian cores, soft halos, four-point sparkles on the brightest
   - warm gold "people" stars (the signature: every person is warm, every cosmic star is cool)
   - HDR → bloom → ACES tone map → sRGB → dither (no banding in the black)
   - depth parallax from pointer / phone tilt, slow drift */
import * as THREE from 'three';
import { EffectComposer } from '/fx/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/fx/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/fx/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '/fx/jsm/postprocessing/ShaderPass.js';

const DEF = {
  /* the founder's tuned look, 30 Nov 2026 */
  exposure: 1.02, stars: 3500, sigma: 0.35, gain: 3, sparkle: 0.19, twinkle: 0.12,
  band: 1.61, bandWidth: 0.19, hue: 0.6, dust: 0.63, cyan: 1.5, haze: 0.31,
  bloom: 2, bloomRadius: 1, bloomThreshold: 0.43, drift: 0.25, parallax: 2,
  people: 1, peopleGlow: 2.5, dither: 1
};
let S = Object.assign({}, DEF);
try { const q = new URLSearchParams(location.search).get('s'); if (q) Object.assign(S, JSON.parse(atob(q))); } catch (e) {}

const cv = document.getElementById('sky');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
R.setClearColor(0x000000, 1);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
const DPR = Math.min(window.devicePixelRatio || 1, 2);
R.setPixelRatio(DPR);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(62, 1, 1, 20000);
const rig = new THREE.Group(); rig.add(cam); scene.add(rig);

/* ---------- noise (GLSL) ---------- */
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
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;

/* the galactic plane: tilted, so the band crosses the view diagonally */
const BAND_N = new THREE.Vector3(0.56, 0.83, 0.0).normalize();
const BAND_C = new THREE.Vector3(0, 0, -1).projectOnPlane(BAND_N).normalize(); /* bulge direction: ahead */

/* ---------- 1 · the galaxy band and nebula (a sphere around us) ---------- */
const nebMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false,
  uniforms: {
    uN: { value: BAND_N }, uC: { value: BAND_C }, uT: { value: 0 },
    uBand: { value: S.band }, uW: { value: S.bandWidth }, uHue: { value: S.hue }, uDust: { value: S.dust },
    uCyan: { value: S.cyan }, uHaze: { value: S.haze }
  },
  vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
  fragmentShader: NOISE + `
  uniform vec3 uN; uniform vec3 uC; uniform float uT,uBand,uW,uHue,uDust,uCyan,uHaze; varying vec3 vD;
  vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
  vec3 ramp(float t){ /* black → indigo → violet → magenta → pink → white-hot */
    vec3 c=mix(vec3(0.),vec3(.035,.012,.10),smoothstep(0.,.18,t));
    c=mix(c,vec3(.20,.07,.55),smoothstep(.12,.42,t));
    c=mix(c,vec3(.70,.16,.62),smoothstep(.30,.58,t));
    c=mix(c,vec3(1.,.46,.80),smoothstep(.55,.85,t));
    c=mix(c,vec3(1.25,1.05,1.2),smoothstep(.86,1.05,t));
    return c;}
  void main(){
    vec3 d=normalize(vD);
    float b=asin(clamp(dot(d,uN),-1.,1.));                 /* galactic latitude */
    vec3 e=normalize(d-uN*dot(d,uN)); vec3 cB=cross(uN,uC);
    float l=atan(dot(e,cB),dot(e,uC));                       /* longitude, 0 = bulge */
    float bulge=exp(-l*l/.55);
    float w=uW*(1.+.9*bulge)*(1.+.35*fbm(d*1.3+7.));
    float warp=.08*fbm(d*2.2+vec3(0.,uT*.004,0.));
    float bb=b+warp;
    float body=exp(-bb*bb/(w*w));
    float clouds=pow(clamp(.55+.55*fbm(d*3.1+vec3(3.,1.,uT*.003)),0.,1.3),2.2);
    float fine=.75+.25*fbm(d*9.+11.);
    float I=body*clouds*fine*(.45+.55*bulge);
    /* dust lanes: dark filaments along the plane */
    float lane=exp(-pow(bb/(w*.38),2.))*smoothstep(-.1,.45,fbm(d*5.5+vec3(5.,2.,1.)));
    I*=1.-uDust*.85*lane;
    /* the core: hotter and whiter */
    I+=bulge*exp(-bb*bb/(w*w*.12))*.22*clouds;
    I*=uBand;
    vec3 col=ramp(clamp(I,0.,1.1));
    /* cyan threads at the band's edges */
    float edge=body*(1.-body)*4.;
    float cy=smoothstep(.25,.75,fbm(d*4.+vec3(9.,4.,2.)))*edge;
    col+=vec3(.10,.55,.75)*cy*cy*uCyan*.35*uBand;
    /* faint indigo haze so the dark has a colour, but the emptiest places stay true black */
    float hz=smoothstep(-.2,.8,fbm(d*1.6+21.))*exp(-bb*bb/(w*w*9.));
    col+=vec3(.025,.008,.06)*hz*uHaze*4.;
    col=hueRot(col,uHue);
    gl_FragColor=vec4(max(col,0.),1.);
  }`
});
const neb = new THREE.Mesh(new THREE.SphereGeometry(9000, 64, 48), nebMat);
neb.frustumCulled = false; neb.renderOrder = -10;
scene.add(neb);

/* ---------- 2 · the stars ---------- */
function rng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }

/* star colour: cool cosmic palette, saturation earned by brightness */
const COOL = [[0.80, 0.84, 1.00], [0.86, 0.80, 1.00], [1.00, 0.97, 1.00], [0.76, 0.88, 1.00], [0.94, 0.82, 1.00]];

const starMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uSigma: { value: S.sigma }, uGain: { value: S.gain }, uSpark: { value: S.sparkle }, uTw: { value: S.twinkle }, uDpr: { value: DPR }, uPeople: { value: S.peopleGlow } },
  vertexShader: `
  attribute float aF; attribute vec3 aCol; attribute float aSeed; attribute float aWarm;
  uniform float uT,uSigma,uGain,uSpark,uTw,uDpr,uPeople;
  varying vec3 vCol; varying float vF; varying float vSize; varying float vSpk; varying float vSig;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    /* scintillation: slow, small, mostly in faint stars */
    float faint=1.-smoothstep(.5,6.,aF);
    float tw=1.+uTw*(.18+.35*faint)*sin(uT*(.35+aSeed*.9)+aSeed*61.)*sin(uT*(.21+aSeed*.5)+aSeed*17.);
    float F=aF*uGain*tw*(aWarm>.5?uPeople*1.4:1.);
    float sig=uSigma*uDpr*(1.+.10*log(1.+F));             /* every star is a point; bright ones just spread more */
    float spk=uSpark*smoothstep(3.,14.,F);                 /* sparkles only on the brightest */
    float size=sig*7.+spk*uDpr*(10.+3.*sqrt(F))+uDpr*2.;
    vCol=aCol; vF=F; vSize=size; vSpk=spk; vSig=sig;
    gl_PointSize=size;
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader: `
  varying vec3 vCol; varying float vF; varying float vSize; varying float vSpk; varying float vSig;
  void main(){
    vec2 p=(gl_PointCoord-.5)*vSize;                      /* offset from the true (sub-pixel) centre, in pixels */
    float r2=dot(p,p);
    float core=exp(-r2/(2.*vSig*vSig))/(6.2831853*vSig*vSig); /* energy-conserving Gaussian */
    float halo=exp(-sqrt(r2)/(vSig*2.2))*.018;
    float ax=abs(p.x),ay=abs(p.y),L=vSize*.32;
    float spikes=vSpk*(exp(-ax/L)*exp(-ay*ay/.55)+exp(-ay/L)*exp(-ax*ax/.55))*.09;
    float I=vF*(core+halo)+vF*spikes;
    if(I<.0015)discard;
    gl_FragColor=vec4(vCol*I,1.);
  }`
});
let stars = null;
function buildStars() {
  if (stars) { scene.remove(stars); stars.geometry.dispose(); }
  const r = rng(20261130), N = S.stars | 0, NP = S.people ? 60 : 0;
  const pos = new Float32Array((N + NP) * 3), F = new Float32Array(N + NP), col = new Float32Array((N + NP) * 3), seed = new Float32Array(N + NP), warm = new Float32Array(N + NP);
  const tmp = new THREE.Vector3(), cB = new THREE.Vector3().crossVectors(BAND_N, BAND_C);
  /* clusters: a share of stars sit in clumps, mostly near the band */
  const CL = []; for (let k = 0; k < 70; k++) { const l = (r() * 2 - 1) * Math.PI, b = gauss(r) * 0.16; CL.push(new THREE.Vector3().copy(BAND_C).multiplyScalar(Math.cos(l) * Math.cos(b)).addScaledVector(cB, Math.sin(l) * Math.cos(b)).addScaledVector(BAND_N, Math.sin(b)).normalize()); }
  let i = 0;
  while (i < N) {
    if (r() < 0.32) { const c = CL[(r() * CL.length) | 0], s = 0.035 + 0.05 * r(); tmp.set(c.x + gauss(r) * s, c.y + gauss(r) * s, c.z + gauss(r) * s).normalize(); }
    else {
      tmp.set(gauss(r), gauss(r), gauss(r)).normalize();
      const b = Math.asin(tmp.dot(BAND_N));
      if (r() > 0.22 + 0.78 * Math.exp(-(b * b) / (0.30 * 0.30))) continue;   /* denser in the band, sparse in the voids */
    }
    const dist = 400 + 5200 * Math.pow(r(), 0.6);
    pos[i * 3] = tmp.x * dist; pos[i * 3 + 1] = tmp.y * dist; pos[i * 3 + 2] = tmp.z * dist;
    /* power law: N(>F) ∝ F^-1.5, like a real sky */
    let f = 0.35 * Math.pow(1 - r() * 0.9995, -1 / 1.5); f = Math.min(f, 60);
    F[i] = f;
    const c = COOL[(r() * COOL.length) | 0], sat = Math.min(1, 0.25 + f / 10);
    col[i * 3] = 1 + (c[0] - 1) * sat; col[i * 3 + 1] = 1 + (c[1] - 1) * sat; col[i * 3 + 2] = 1 + (c[2] - 1) * sat;
    seed[i] = r(); i++;
  }
  /* the people: warm gold, nearer, steady */
  for (let k = 0; k < NP; k++, i++) {
    tmp.set(gauss(r), gauss(r) * 0.6, gauss(r)).normalize();
    const dist = 350 + 900 * r();
    pos[i * 3] = tmp.x * dist; pos[i * 3 + 1] = tmp.y * dist; pos[i * 3 + 2] = tmp.z * dist;
    F[i] = 2.2 + 4 * r() * r();
    col[i * 3] = 1.0; col[i * 3 + 1] = 0.70 + 0.08 * r(); col[i * 3 + 2] = 0.36 + 0.08 * r();
    seed[i] = r(); warm[i] = 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aF', new THREE.BufferAttribute(F, 1));
  g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  g.setAttribute('aWarm', new THREE.BufferAttribute(warm, 1));
  stars = new THREE.Points(g, starMat); stars.frustumCulled = false;
  scene.add(stars);
}
buildStars();

/* ---------- 3 · post: bloom → ACES → sRGB → dither ---------- */
const composer = new EffectComposer(R);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), S.bloom, S.bloomRadius, S.bloomThreshold);
composer.addPass(bloom);
const finalPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uExp: { value: S.exposure }, uDither: { value: S.dither }, uT: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform float uExp,uDither,uT; varying vec2 vUv;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  vec3 toSRGB(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  float hash(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  void main(){
    vec3 c=texture2D(tDiffuse,vUv).rgb*uExp;
    c=toSRGB(aces(c));
    /* dither the gradients, but leave true black untouched (OLED pixels stay off) */
    float lum=max(max(c.r,c.g),c.b);
    if(uDither>.5){ float n=hash(gl_FragCoord.xy+fract(uT)*61.)+hash(gl_FragCoord.xy*1.7+3.)-1.; c+=n/255.*smoothstep(0.,3./255.,lum); }
    gl_FragColor=vec4(max(c,0.),1.);
  }`
});
composer.addPass(finalPass);

/* ---------- 4 · motion: drift, pointer and tilt parallax ---------- */
let px = 0, py = 0, tx = 0, ty = 0;
addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
function onTilt(e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }
document.getElementById('tilt').addEventListener('click', async () => {
  try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') return; } addEventListener('deviceorientation', onTilt); document.getElementById('tilt').textContent = 'tilt on'; } catch (e) {}
});

function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w * DPR / 2, h * DPR / 2); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const t0 = performance.now();
let yaw = 0.42, frames = 0, fpsT = performance.now();
function frame(now) {
  const t = (now - t0) / 1000;
  yaw += 0.00006 * S.drift * 16;
  px += (tx - px) * 0.04; py += (ty - py) * 0.04;
  rig.rotation.set(0.0 + py * 0.04 * S.parallax, yaw + px * 0.06 * S.parallax, 0);
  cam.position.set(px * 60 * S.parallax, -py * 40 * S.parallax, 0);
  starMat.uniforms.uT.value = t; nebMat.uniforms.uT.value = t; finalPass.uniforms.uT.value = t;
  composer.render();
  frames++; if (now - fpsT > 1000) { document.getElementById('fps').textContent = Math.round(frames * 1000 / (now - fpsT)) + ' fps'; frames = 0; fpsT = now; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- 5 · the panel ---------- */
const CTRL = [
  ['exposure', 'Exposure', 0.3, 2.5, 0.01], ['gain', 'Star brightness', 0.2, 6, 0.01], ['stars', 'Star count', 1000, 30000, 500],
  ['sigma', 'Star sharpness (core size)', 0.2, 1.4, 0.01], ['sparkle', 'Sparkles on bright stars', 0, 1.5, 0.01], ['twinkle', 'Twinkle', 0, 1.5, 0.01],
  ['band', 'Galaxy band', 0, 2, 0.01], ['bandWidth', 'Band width', 0.06, 0.5, 0.01], ['dust', 'Dust lanes', 0, 1, 0.01],
  ['cyan', 'Cyan threads', 0, 3, 0.01], ['haze', 'Indigo haze', 0, 1, 0.01], ['hue', 'Hue shift', -1.6, 1.6, 0.01],
  ['bloom', 'Glow (bloom)', 0, 4, 0.01], ['bloomRadius', 'Glow spread', 0, 1, 0.01], ['bloomThreshold', 'Glow threshold', 0, 1.5, 0.01],
  ['drift', 'Drift speed', 0, 2, 0.01], ['parallax', 'Parallax', 0, 4, 0.01], ['peopleGlow', 'People (warm) brightness', 0, 5, 0.01],
  ['people', 'Show people (warm)', 0, 1, 1], ['dither', 'Dither', 0, 1, 1]
];
const box = document.getElementById('ctrl');
let rebuildT = 0;
function apply(k) {
  const v = S[k];
  if (k === 'exposure') finalPass.uniforms.uExp.value = v;
  else if (k === 'dither') finalPass.uniforms.uDither.value = v;
  else if (k === 'gain') starMat.uniforms.uGain.value = v;
  else if (k === 'sigma') starMat.uniforms.uSigma.value = v;
  else if (k === 'sparkle') starMat.uniforms.uSpark.value = v;
  else if (k === 'twinkle') starMat.uniforms.uTw.value = v;
  else if (k === 'peopleGlow') starMat.uniforms.uPeople.value = v;
  else if (k === 'band') nebMat.uniforms.uBand.value = v;
  else if (k === 'bandWidth') nebMat.uniforms.uW.value = v;
  else if (k === 'dust') nebMat.uniforms.uDust.value = v;
  else if (k === 'cyan') nebMat.uniforms.uCyan.value = v;
  else if (k === 'haze') nebMat.uniforms.uHaze.value = v;
  else if (k === 'hue') nebMat.uniforms.uHue.value = v;
  else if (k === 'bloom') bloom.strength = v;
  else if (k === 'bloomRadius') bloom.radius = v;
  else if (k === 'bloomThreshold') bloom.threshold = v;
  else if (k === 'stars' || k === 'people') { clearTimeout(rebuildT); rebuildT = setTimeout(buildStars, 250); }
}
CTRL.forEach(([k, label, mn, mx, st]) => {
  const row = document.createElement('label'); row.className = 'row';
  const name = document.createElement('span'); name.textContent = label;
  const val = document.createElement('b');
  const inp = document.createElement('input'); inp.type = 'range'; inp.min = mn; inp.max = mx; inp.step = st; inp.value = S[k];
  const show = () => { val.textContent = st >= 1 ? (k === 'stars' ? S[k] : (S[k] ? 'on' : 'off')) : (+S[k]).toFixed(2); };
  inp.addEventListener('input', () => { S[k] = +inp.value; show(); apply(k); });
  show(); row.append(name, val, inp); box.appendChild(row);
});
document.getElementById('toggle').addEventListener('click', () => document.body.classList.toggle('open'));
document.getElementById('copy').addEventListener('click', async () => {
  const code = btoa(JSON.stringify(S));
  const url = location.origin + location.pathname + '?s=' + code;
  try { await navigator.clipboard.writeText(url); document.getElementById('copy').textContent = 'link copied ✓'; } catch (e) { prompt('Copy this link', url); }
  setTimeout(() => { document.getElementById('copy').textContent = 'copy my settings'; }, 2500);
});
document.getElementById('reset').addEventListener('click', () => { location.href = location.pathname; });
window.__labReady = true;
