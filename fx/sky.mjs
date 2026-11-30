import*as t from"/fx/three.module.js";import{EffectComposer as se}from"/fx/jsm/postprocessing/EffectComposer.js";import{RenderPass as le}from"/fx/jsm/postprocessing/RenderPass.js";import{UnrealBloomPass as ce}from"/fx/jsm/postprocessing/UnrealBloomPass.js";import{ShaderPass as ee}from"/fx/jsm/postprocessing/ShaderPass.js";var ue={exposure:.58,base:.04,band:.82,bandWidth:.085,strokes:.8,strokeLen:.9,swirl:.35,ribbons:.85,wisps:.22,blueUnder:.55,hue:0,stars:6e3,gain:1.25,sparkles:.4,sparkleSize:1,twinkle:.2,meteors:.3,rocks:3,glow:.45,grain:.4,drift:.15,parallax:1.4,people:1,peopleGlow:1.8,key:.85,cel:.85,rim:1.3,rays:.45,raysLen:.45,dust:.3,vignette:.85,grade:.6,contrast:.5,darkNeb:1,darkSize:.62,darkRim:1.3,shadowRays:.55},o=Object.assign({},ue),ve=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);ve&&(o.drift=0,o.meteors=0,o.twinkle=0,o.parallax=.4);var m=document.createElement("canvas");m.id="onesky";m.setAttribute("aria-hidden","true");m.style.cssText="position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:-1;pointer-events:none;display:block;opacity:0;transition:opacity 1.2s ease";var x;try{x=new t.WebGLRenderer({canvas:m,antialias:!0})}catch{throw new Error("onesky: no webgl")}document.body.insertBefore(m,document.body.firstChild);x.setClearColor(0,1);x.outputColorSpace=t.LinearSRGBColorSpace;x.toneMapping=t.NoToneMapping;var U=Math.min(window.devicePixelRatio||1,1.75);x.setPixelRatio(U);var w=new t.Scene,k=new t.PerspectiveCamera(62,1,1,2e4),T=new t.Group;T.add(k);w.add(T);var de=`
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
`,V=new t.Vector3(.56,.83,0).normalize(),j=new t.Vector3(0,0,-1).projectOnPlane(V).normalize(),A=2,E=new t.ShaderMaterial({side:t.BackSide,depthWrite:!1,depthTest:!1,uniforms:{uN:{value:V},uC:{value:j},uT:{value:0},uBand:{value:o.band},uW:{value:o.bandWidth},uStrokes:{value:o.strokes},uLen:{value:o.strokeLen},uSwirl:{value:o.swirl},uRib:{value:o.ribbons},uWisp:{value:o.wisps},uBlue:{value:o.blueUnder},uHue:{value:o.hue},uBase:{value:o.base},uDark:{value:o.darkNeb},uDSize:{value:o.darkSize},uDRim:{value:o.darkRim},uMA:{value:[new t.Vector3(0,0,-1),new t.Vector3(0,0,-1)]},uMB:{value:[new t.Vector3(0,0,-1),new t.Vector3(0,0,-1)]},uMP:{value:[-1,-1]}},vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:de+`
  uniform vec3 uN,uC; uniform float uT,uBand,uW,uStrokes,uLen,uSwirl,uRib,uWisp,uBlue,uHue,uBase,uDark,uDSize,uDRim;
  uniform vec3 uMA[${A}]; uniform vec3 uMB[${A}]; uniform float uMP[${A}];
  varying vec3 vD;
  vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
  vec3 paint(float t){ /* deep blue \u2192 violet \u2192 magenta \u2192 pink \u2192 pale pink core */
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
    for(int k=0;k<${A};k++){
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
  }`}),q=new t.Mesh(new t.SphereGeometry(9e3,64,48),E);q.frustumCulled=!1;q.renderOrder=-10;w.add(q);function I(e){let i=e>>>0;return function(){i=i+1831565813>>>0;let a=i;return a=Math.imul(a^a>>>15,a|1),a^=a+Math.imul(a^a>>>7,a|61),((a^a>>>14)>>>0)/4294967296}}function h(e){let i=0,a=0;for(;i===0;)i=e();return a=e(),Math.sqrt(-2*Math.log(i))*Math.cos(6.2831853*a)}var K=[[1,1,1],[1,.92,1],[.9,.92,1],[1,.85,.95],[.88,.95,1]],te=new t.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!1,blending:t.AdditiveBlending,uniforms:{uT:{value:0},uGain:{value:o.gain},uSp:{value:o.sparkleSize},uTw:{value:o.twinkle},uDpr:{value:U},uPeople:{value:o.peopleGlow},uSpN:{value:o.sparkles}},vertexShader:`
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
  }`,fragmentShader:`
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
  }`}),g=null;function pe(){g&&(w.remove(g),g.geometry.dispose());let e=I(20261130),i=o.stars|0,a=o.people?60:0,c=i+a,n=new Float32Array(c*3),r=new Float32Array(c),s=new Float32Array(c*3),v=new Float32Array(c),b=new Float32Array(c),S=new Float32Array(c),d=new t.Vector3,l=0;for(;l<i;){d.set(h(e),h(e),h(e)).normalize();let f=Math.asin(d.dot(V));if(e()>.12+.88*Math.exp(-(f*f)/(.22*.22)))continue;let p=500+5e3*Math.pow(e(),.6);n[l*3]=d.x*p,n[l*3+1]=d.y*p,n[l*3+2]=d.z*p,r[l]=Math.min(4,.25*Math.pow(1-e()*.999,-1/1.5));let _=K[e()*K.length|0];s[l*3]=_[0],s[l*3+1]=_[1],s[l*3+2]=_[2],v[l]=e(),S[l]=e(),l++}for(let f=0;f<a;f++,l++){d.set(h(e),h(e)*.6,h(e)).normalize();let p=350+900*e();n[l*3]=d.x*p,n[l*3+1]=d.y*p,n[l*3+2]=d.z*p,r[l]=1.6+1.4*e(),s[l*3]=1,s[l*3+1]=.72,s[l*3+2]=.38,v[l]=e(),b[l]=1,S[l]=e()}let u=new t.BufferGeometry;u.setAttribute("position",new t.BufferAttribute(n,3)),u.setAttribute("aF",new t.BufferAttribute(r,1)),u.setAttribute("aCol",new t.BufferAttribute(s,3)),u.setAttribute("aSeed",new t.BufferAttribute(v,1)),u.setAttribute("aWarm",new t.BufferAttribute(b,1)),u.setAttribute("aRank",new t.BufferAttribute(S,1)),g=new t.Points(u,te),g.frustumCulled=!1,g.renderOrder=0,w.add(g)}pe();var me=new t.ShaderMaterial({uniforms:{uN:{value:V},uC:{value:j},uHue:{value:o.hue},uKey:{value:o.key},uCel:{value:o.cel},uRim:{value:o.rim}},vertexShader:"varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:`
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
  }`}),P=new t.Group;w.add(P);function fe(){P.clear();let e=I(77),i=o.rocks|0;for(let a=0;a<i;a++){let c=new t.IcosahedronGeometry(1,0),n=c.attributes.position,r=new Map;for(let u=0;u<n.count;u++){let f=n.getX(u).toFixed(3)+","+n.getY(u).toFixed(3)+","+n.getZ(u).toFixed(3);r.has(f)||r.set(f,.72+.5*e());let p=r.get(f);n.setXYZ(u,n.getX(u)*p,n.getY(u)*p*.85,n.getZ(u)*p)}let s=new t.Mesh(c,me),v=(e()*2-1)*1.4,b=(e()*2-1)*.65,S=110+520*e(),d=new t.Vector3(Math.sin(v)*Math.cos(b),Math.sin(b),-Math.cos(v)*Math.cos(b));Math.abs(v)<.25&&Math.abs(b)<.2&&(d.x+=.5*Math.sign(e()-.5)),s.position.copy(d.normalize().multiplyScalar(S));let l=(10+55*e()*e())*(S/300);s.scale.set(l*(.8+.5*e()),l*(.7+.4*e()),l*(.8+.5*e())),s.rotation.set(e()*6,e()*6,e()*6),s.userData.spin=new t.Vector3((e()-.5)*.08,(e()-.5)*.08,(e()-.5)*.05),s.renderOrder=1,P.add(s)}}fe();var Y=new t.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,blending:t.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:o.dust},uDpr:{value:U},uScale:{value:1}},vertexShader:`
  attribute float aSeed; uniform float uT,uDpr,uScale; varying float vSeed; varying float vF;
  void main(){
    vec3 p=position+vec3(sin(uT*.07+aSeed*40.),cos(uT*.05+aSeed*21.),sin(uT*.06+aSeed*9.))*6.;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float d=-mv.z;
    vF=smoothstep(20.,60.,d)*(1.-smoothstep(300.,420.,d));
    vSeed=aSeed;
    gl_PointSize=clamp((1.+2.2*aSeed)*uScale/max(d,1.),1.5,26.)*uDpr;
    gl_Position=projectionMatrix*mv;
  }`,fragmentShader:`
  uniform float uA; varying float vSeed; varying float vF;
  void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float disc=smoothstep(1.,.75,r)*(.55+.45*smoothstep(.5,.95,r));   /* soft bokeh with a brighter edge */
    vec3 c=mix(vec3(1.,.55,.95),vec3(.45,.5,1.),fract(vSeed*7.1));
    float a=disc*vF*uA*.12;
    if(a<.003)discard;
    gl_FragColor=vec4(c*a,1.);
  }`}),y=null;function he(){y&&(w.remove(y),y.geometry.dispose());let e=I(909),i=260,a=new Float32Array(i*3),c=new Float32Array(i);for(let r=0;r<i;r++){let s=new t.Vector3(h(e),h(e)*.7,h(e)).normalize(),v=40+360*e();a[r*3]=s.x*v,a[r*3+1]=s.y*v,a[r*3+2]=s.z*v,c[r]=e()}let n=new t.BufferGeometry;n.setAttribute("position",new t.BufferAttribute(a,3)),n.setAttribute("aSeed",new t.BufferAttribute(c,1)),y=new t.Points(n,Y),y.frustumCulled=!1,y.renderOrder=2,w.add(y)}he();var M=new se(x);M.addPass(new le(w,k));var O=new ce(new t.Vector2(256,256),o.glow,.5,.55);M.addPass(O);var z=new ee({uniforms:{tDiffuse:{value:null},tSrc:{value:null},uSun:{value:new t.Vector2(.5,.5)},uRays:{value:o.rays},uLen:{value:o.raysLen},uVis:{value:1},uShadow:{value:o.shadowRays}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});M.addPass(z);z.uniforms.tSrc.value=O.renderTargetsVertical[1].texture;var X=new ee({uniforms:{tDiffuse:{value:null},uExp:{value:o.exposure},uGrain:{value:o.grain},uT:{value:0},uVig:{value:o.vignette},uGrade:{value:o.grade},uCon:{value:o.contrast},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});M.addPass(X);var H=0,C=0,oe=0,ae=0;addEventListener("pointermove",e=>{oe=e.clientX/innerWidth*2-1,ae=e.clientY/innerHeight*2-1},{passive:!0});function we(){let e=document.getElementById("lvh");return e&&e.offsetHeight||innerHeight}function re(){let e=innerWidth,i=we();x.setSize(e,i,!1),M.setSize(e,i),k.aspect=e/i,k.updateProjectionMatrix(),X.uniforms.uAsp.value=e/i,Y.uniforms.uScale.value=i/(2*Math.tan(31*Math.PI/180))}addEventListener("resize",re);re();var R=[{p:-1},{p:-1}],Z=2;function xe(e,i){let a=Math.random,c=T.rotation.y+(a()*2-1)*.6,n=.1+a()*.35,r=new t.Vector3(-Math.sin(c)*Math.cos(n),Math.sin(n),-Math.cos(c)*Math.cos(n)).normalize(),s=r.clone().applyAxisAngle(new t.Vector3(a()-.5,a()-.5,a()-.5).normalize(),.12+.12*a());R[e]={A:r,B:s,t0:i,dur:.7+.6*a()}}var D=new t.Vector3,ie=performance.now(),L=.2,W=0,B=0,N=0,J=!1,Q=.18;var Se=performance.now(),G=ie;function $(e){let i=(e-ie)/1e3,a=Math.min(.05,(e-G)/1e3);G=e,Q+=6e-5*o.drift*16,H+=(oe-H)*.04,C+=(ae-C)*.04;let c=Math.min(1,(window.scrollY||0)/Math.max(1,document.documentElement.scrollHeight-innerHeight));if(L+=(.2+c*.42-L)*.06,T.rotation.set(L+C*.04*o.parallax,Q+H*.06*o.parallax,0),k.position.set(H*60*o.parallax,-C*40*o.parallax,0),P.children.forEach(r=>{r.rotation.x+=r.userData.spin.x*a,r.rotation.y+=r.userData.spin.y*a,r.rotation.z+=r.userData.spin.z*a}),o.meteors>0&&i>Z){let r=R[0].p<0?0:R[1].p<0?1:-1;r>=0&&xe(r,i),Z=i+(3+6*Math.random())/o.meteors}for(let r=0;r<2;r++){let s=R[r];if(s.A){let v=(i-s.t0)/s.dur;v>1.3?(R[r]={p:-1},E.uniforms.uMP.value[r]=-1):(E.uniforms.uMA.value[r].copy(s.A),E.uniforms.uMB.value[r].copy(s.B),E.uniforms.uMP.value[r]=v)}else E.uniforms.uMP.value[r]=-1}te.uniforms.uT.value=i,E.uniforms.uT.value=i,X.uniforms.uT.value=i,Y.uniforms.uT.value=i,T.updateMatrixWorld(!0),D.copy(j).multiplyScalar(8e3).project(k);let n=D.z<1;if(z.uniforms.uSun.value.set(D.x*.5+.5,D.y*.5+.5),z.uniforms.uVis.value=n?1:0,z.uniforms.tSrc.value=O.renderTargetsVertical[1].texture,M.render(),J||(J=!0,window.__oneSky=!0,document.documentElement.classList.add("onesky"),m.style.opacity="1",window.dispatchEvent(new Event("onesky"))),a>0&&a<.25&&!/[?&]skykeep/.test(location.search)&&(B+=a,N++,B>2&&(B/N>.045?W++:W=0,B=0,N=0,W>=2))){ne();return}F=requestAnimationFrame($)}var F=requestAnimationFrame($);function ne(){cancelAnimationFrame(F),window.__oneSky=!1,document.documentElement.classList.remove("onesky"),m.parentNode&&m.parentNode.removeChild(m);try{x.dispose()}catch{}window.dispatchEvent(new Event("onesky"))}document.addEventListener("visibilitychange",()=>{document.hidden?cancelAnimationFrame(F):(G=performance.now(),F=requestAnimationFrame($))});m.addEventListener("webglcontextlost",e=>{e.preventDefault(),ne()});window.__oneSkyModule=!0;
