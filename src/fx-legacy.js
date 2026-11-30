/* DIONYSTY · the 3D layer (Three.js), drawn over the 2D story as light.
   Progressive enhancement: if anything here fails, the 2D page stays exactly as it was.
   What it adds:
   1. depth: a real field of stars at many distances, so camera moves become flight
   2. Starlove's heart: an iridescent eight-pointed star (the Tear, where the fabric opens)
   3. kindling: each person flashes iridescent for a moment as they are born (beat 2)
   It reads the story's camera every frame, so the plane z=0 lines up with the 2D world. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, Mesh, PlaneGeometry
} from './three.module.js';

(function () {
  'use strict';
  var S = window.__dyStory;
  if (!S || !S.fx || window.__dyFXstarted) return;
  window.__dyFXstarted = true;

  var host = S.stage, cv2d = S.cv;
  var cv = document.createElement('canvas');
  cv.className = 'sty-fx';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;mix-blend-mode:screen;opacity:0;transition:opacity 1.2s ease';

  var R;
  try {
    R = new WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  R.setClearColor(0x000000, 0);
  if (cv2d && cv2d.nextSibling) host.insertBefore(cv, cv2d.nextSibling); else host.appendChild(cv);

  var FOV = 50, TANH = Math.tan(FOV * Math.PI / 360);
  var cam = new PerspectiveCamera(FOV, 1, 10, 20000);
  var scene = new Scene();

  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* shared GLSL: thin-film iridescence (the Tear palette: magenta, violet, cobalt, teal, lime) */
  var IRI = [
    'vec3 iri(float x){',
    '  x=fract(x);',
    '  vec3 c0=vec3(.878,.271,.608), c1=vec3(.482,.310,.839), c2=vec3(.235,.357,.847), c3=vec3(.247,.820,.761), c4=vec3(.718,.878,.290);',
    '  float s=x*5.;',
    '  vec3 c=mix(c0,c1,clamp(s,0.,1.));',
    '  c=mix(c,c2,clamp(s-1.,0.,1.)); c=mix(c,c3,clamp(s-2.,0.,1.)); c=mix(c,c4,clamp(s-3.,0.,1.)); c=mix(c,c0,clamp(s-4.,0.,1.));',
    '  return c;',
    '}'
  ].join('\n');

  /* 1 · the deep field */
  var N = 3600, pos = [], seed = [], size = [], tint = [];
  for (var i = 0; i < N; i++) {
    var r = hash(i * 3.1 + 1), z = 700 - 7700 * Math.pow(r, 0.75);
    var spread = 2600 + (900 - z) * 0.95;
    pos.push((hash(i * 7.3 + 2) * 2 - 1) * spread, (hash(i * 11.7 + 3) * 2 - 1) * spread, z);
    seed.push(hash(i * 13.3 + 4));
    var big = hash(i * 17.9 + 5);
    size.push(z > 0 ? 2.2 + 3 * big : 5 + 11 * Math.pow(big, 3));
    var tk = hash(i * 19.1 + 6);
    tint.push(tk < 0.025 ? 2 : tk < 0.2 ? 1 : 0);
  }
  var g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  g.setAttribute('aSize', new Float32BufferAttribute(size, 1));
  g.setAttribute('aTint', new Float32BufferAttribute(tint, 1));
  var starMat = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uT: { value: 0 }, uScale: { value: 1 }, uA: { value: 0 }, uDpr: { value: 1 } },
    vertexShader: [
      'attribute float aSeed; attribute float aSize; attribute float aTint;',
      'uniform float uT; uniform float uScale; uniform float uA; uniform float uDpr;',
      'varying float vA; varying float vTint; varying float vSeed;',
      'void main(){',
      '  vec4 mv=modelViewMatrix*vec4(position,1.);',
      '  float d=-mv.z;',
      '  float px=aSize*uScale/max(d,1.);',
      '  float near=smoothstep(30.,260.,d);',
      '  float tw=.72+.28*sin(uT*(.7+aSeed*1.6)+aSeed*40.);',
      '  vA=uA*near*tw*clamp(px/2.,.4,1.)*(aTint>1.5?1.:.85);',
      '  vTint=aTint; vSeed=aSeed;',
      '  gl_PointSize=clamp(px,1.,14.)*uDpr*1.6;',
      '  gl_Position=projectionMatrix*mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uT; varying float vA; varying float vTint; varying float vSeed;',
      IRI,
      'void main(){',
      '  float d=length(gl_PointCoord-.5)*2.;',
      '  float core=smoothstep(.55,0.,d), halo=exp(-d*d*5.)*.35;',
      '  float a=(core+halo)*vA; if(a<.003)discard;',
      '  vec3 ivory=vec3(.949,.906,.835), gold=vec3(.776,.639,.427);',
      '  vec3 c=vTint>1.5?iri(uT*.05+vSeed):(vTint>.5?gold:ivory);',
      '  gl_FragColor=vec4(c*a,a);',
      '}'
    ].join('\n')
  });
  scene.add(new Points(g, starMat));

  /* 2 · Starlove's heart: the Tear's eight-pointed star, iridescent, slowly turning */
  var HR = 70 * 2.4;
  var heartMat = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uHR: { value: HR } },
    vertexShader: 'uniform float uHR; varying vec2 vP; void main(){ vP=position.xy/uHR; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: [
      'uniform float uT; uniform float uA; varying vec2 vP;',
      IRI,
      'void main(){',
      '  float r=length(vP), a=atan(vP.y,vP.x)+uT*.05;',
      '  float spike=pow(abs(cos(a*4.)),9.);',
      '  float f=.05+.15*spike;',
      '  float star=smoothstep(f+.025,f-.01,r);',
      '  float halo=exp(-r*r*40.)*.5+exp(-r*r*6.)*.14;',
      '  float film=smoothstep(.42,.36,r)*smoothstep(.30,.36,r)*(.5+.5*sin(a*8.+uT*.6))*.10;',
      '  vec3 col=iri(r*3.2-uT*.06+a*.16)*(star*.95+halo*.8)+iri(a*.32+uT*.04)*film;',
      '  col+=vec3(1.,.97,.93)*smoothstep(.05,0.,r)*.55;',
      '  float al=clamp(max(max(col.r,col.g),col.b),0.,1.)*uA;',
      '  gl_FragColor=vec4(col*uA,al);',
      '}'
    ].join('\n')
  });
  var heart = new Mesh(new PlaneGeometry(HR * 2, HR * 2), heartMat);
  heart.position.set(0, 0, 1);
  scene.add(heart);

  /* 3 · kindling: each member flashes iridescent as the wave reaches them (beat 2) */
  var MEM = S.mem || [], kp = [], kr = [], ks = [];
  MEM.forEach(function (m, j) { kp.push(m.x, -m.y, 2); kr.push(m.r); ks.push(hash(j * 5.7 + 9)); });
  var kg = new BufferGeometry();
  kg.setAttribute('position', new Float32BufferAttribute(kp.length ? kp : [0, 0, 0], 3));
  kg.setAttribute('aR', new Float32BufferAttribute(kr.length ? kr : [1e9], 1));
  kg.setAttribute('aSeed', new Float32BufferAttribute(ks.length ? ks : [0], 1));
  var kinMat = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uBt: { value: -1e9 }, uScale: { value: 1 }, uDpr: { value: 1 }, uT: { value: 0 } },
    vertexShader: [
      'attribute float aR; attribute float aSeed; uniform float uBt; uniform float uScale; uniform float uDpr;',
      'varying float vK; varying float vSeed;',
      'void main(){',
      '  float k=(uBt-900.-aR/.42)/650.;',
      '  vK=(k>0.&&k<1.)?sin(3.14159*k)*(1.-k*.4):0.;',
      '  vSeed=aSeed;',
      '  vec4 mv=modelViewMatrix*vec4(position,1.);',
      '  gl_PointSize=vK>0.?clamp(46.*uScale/(-mv.z)*(.6+.6*vK),4.,90.)*uDpr:0.;',
      '  gl_Position=projectionMatrix*mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uT; varying float vK; varying float vSeed;',
      IRI,
      'void main(){',
      '  if(vK<=0.)discard;',
      '  vec2 p=gl_PointCoord-.5; float d=length(p)*2., a=atan(p.y,p.x);',
      '  float ring=exp(-pow((d-.55*vK-.2)*6.,2.))*.9, core=exp(-d*d*8.)*1.2;',
      '  vec3 c=iri(vSeed+a*.16+uT*.2)*(ring+core*.9)+vec3(1.)*core*.25;',
      '  float al=clamp((ring+core)*vK,0.,1.);',
      '  gl_FragColor=vec4(c*vK,al);',
      '}'
    ].join('\n')
  });
  scene.add(new Points(kg, kinMat));

  /* pointer parallax (desktop) and a slow breath (everywhere) */
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tmx = e.clientX / window.innerWidth * 2 - 1; tmy = e.clientY / window.innerHeight * 2 - 1;
  }, { passive: true });

  var W = 0, H = 0, dpr = 1, raf = 0, t0 = performance.now(), shown = false;
  var slow = 0, frames = 0, tAcc = 0, last = 0, KEEP = /[?&]fxkeep/.test(location.search);

  function resize(w, h) {
    if (w === W && h === H) return;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    R.setPixelRatio(dpr); R.setSize(W, H, false);
  }

  function giveUp() {
    window.__dyFX = false;
    cancelAnimationFrame(raf); raf = 0;
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    try { R.dispose(); } catch (e) {}
    if (S.kick) S.kick();
  }

  function frame(now) {
    raf = 0;
    var st = S.fx();
    if (!st || !st.W || !st.box) { raf = requestAnimationFrame(frame); return; }
    if (document.hidden || (st.released && (window.scrollY || 0) > st.H * 1.3)) { setTimeout(function () { if (!raf) raf = requestAnimationFrame(frame); }, 400); return; }
    resize(st.W, st.H);

    /* performance guard: if the phone struggles for 2 s, quietly hand the sky back to 2D */
    if (last && !KEEP && now - last < 250) { var dt = now - last; tAcc += dt; frames++; if (tAcc > 2000) { if (tAcc / frames > 45) slow++; else slow = 0; tAcc = 0; frames = 0; if (slow >= 2) { giveUp(); return; } } }
    last = now;

    var t = (now - t0) / 1000, c = st.cam, B = st.box, z = Math.max(c.z, 0.02);
    mx += (tmx - mx) * 0.04; my += (tmy - my) * 0.04;

    /* the plane z=0 is the story's world: put the camera where the 2D camera is */
    var dist = (H / 2) / (TANH * z);
    var px = (mx * 55 + Math.sin(t * 0.11) * 18) / Math.sqrt(z), py = (my * 40 + Math.cos(t * 0.09) * 14) / Math.sqrt(z);
    cam.aspect = W / H;
    cam.position.set(c.x + px, -(c.y + py), dist);
    /* shift the view so the world plane stays locked to the 2D drawing while depths parallax */
    var bcx = (B.l + B.r) / 2, bcy = (B.t + B.b) / 2;
    var offX = -(bcx - W / 2) - px * z, offY = -(bcy - H / 2) - py * z;
    cam.setViewOffset(W, H, offX, offY, W, H);
    cam.updateProjectionMatrix();

    var scale = H / (2 * TANH);
    var reveal = st.b === 0 && !st.rm ? Math.min(1, Math.max(0, (st.bt - 200) / 1500)) : 1;
    starMat.uniforms.uT.value = t; starMat.uniforms.uScale.value = scale; starMat.uniforms.uDpr.value = dpr;
    starMat.uniforms.uA.value = reveal * (st.b >= 11 ? 0.8 : 1);

    var hA = st.b === 0 && !st.rm ? Math.min(1, Math.max(0, (st.bt - 400) / 1600)) : 1;
    heartMat.uniforms.uT.value = t; heartMat.uniforms.uA.value = hA * Math.min(.9, st.stA);
    heart.scale.setScalar(1 + 0.03 * Math.sin(t * 1.3));

    kinMat.uniforms.uBt.value = st.b === 1 && !st.rm ? st.bt : -1e9;
    kinMat.uniforms.uScale.value = scale; kinMat.uniforms.uDpr.value = dpr; kinMat.uniforms.uT.value = t;

    R.render(scene, cam);
    if (!shown) {
      shown = true; window.__dyFX = true; cv.style.opacity = '1';
      if (S.kick) S.kick();
    }
    raf = requestAnimationFrame(frame);
  }

  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); giveUp(); });
  window.__dyFXdebug = { renderer: R, camera: cam };
  raf = requestAnimationFrame(frame);
})();
