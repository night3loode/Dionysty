import*as t from"../fx/three.module.js";import{EffectComposer as ie}from"../fx/jsm/postprocessing/EffectComposer.js";import{RenderPass as ne}from"../fx/jsm/postprocessing/RenderPass.js";import{UnrealBloomPass as le}from"../fx/jsm/postprocessing/UnrealBloomPass.js";import{ShaderPass as ee}from"../fx/jsm/postprocessing/ShaderPass.js";var ue={exposure:.58,base:.04,band:.82,bandWidth:.085,strokes:.8,strokeLen:.9,swirl:.35,ribbons:.85,wisps:.22,blueUnder:.55,hue:0,stars:6e3,gain:1.25,sparkles:.4,sparkleSize:1,twinkle:.2,meteors:.3,rocks:5,glow:.45,grain:.4,drift:.15,parallax:1.4,people:1,peopleGlow:1.8,key:.85,cel:.85,rim:1.3,rays:.45,raysLen:.45,dust:.3,vignette:.85,grade:.6,contrast:.5,darkNeb:1,darkSize:.62,darkRim:1.3,shadowRays:.55},o=Object.assign({},ue);try{let e=new URLSearchParams(location.search).get("s");e&&Object.assign(o,JSON.parse(atob(e)))}catch{}var ce=document.getElementById("sky"),R=new t.WebGLRenderer({canvas:ce,antialias:!0});R.setClearColor(0,1);R.outputColorSpace=t.LinearSRGBColorSpace;R.toneMapping=t.NoToneMapping;var q=Math.min(window.devicePixelRatio||1,2);R.setPixelRatio(q);var y=new t.Scene,T=new t.PerspectiveCamera(62,1,1,2e4),C=new t.Group;C.add(T);y.add(C);var de=`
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
`,V=new t.Vector3(.56,.83,0).normalize(),j=new t.Vector3(0,0,-1).projectOnPlane(V).normalize(),B=2,w=new t.ShaderMaterial({side:t.BackSide,depthWrite:!1,depthTest:!1,uniforms:{uN:{value:V},uC:{value:j},uT:{value:0},uBand:{value:o.band},uW:{value:o.bandWidth},uStrokes:{value:o.strokes},uLen:{value:o.strokeLen},uSwirl:{value:o.swirl},uRib:{value:o.ribbons},uWisp:{value:o.wisps},uBlue:{value:o.blueUnder},uHue:{value:o.hue},uBase:{value:o.base},uDark:{value:o.darkNeb},uDSize:{value:o.darkSize},uDRim:{value:o.darkRim},uMA:{value:[new t.Vector3(0,0,-1),new t.Vector3(0,0,-1)]},uMB:{value:[new t.Vector3(0,0,-1),new t.Vector3(0,0,-1)]},uMP:{value:[-1,-1]}},vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:de+`
  uniform vec3 uN,uC; uniform float uT,uBand,uW,uStrokes,uLen,uSwirl,uRib,uWisp,uBlue,uHue,uBase,uDark,uDSize,uDRim;
  uniform vec3 uMA[${B}]; uniform vec3 uMB[${B}]; uniform float uMP[${B}];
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
    for(int k=0;k<${B};k++){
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
  }`}),O=new t.Mesh(new t.SphereGeometry(9e3,64,48),w);O.frustumCulled=!1;O.renderOrder=-10;y.add(O);function K(e){let a=e>>>0;return function(){a=a+1831565813>>>0;let s=a;return s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296}}function g(e){let a=0,s=0;for(;a===0;)a=e();return s=e(),Math.sqrt(-2*Math.log(a))*Math.cos(6.2831853*s)}var $=[[1,1,1],[1,.92,1],[.9,.92,1],[1,.85,.95],[.88,.95,1]],k=new t.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!1,blending:t.AdditiveBlending,uniforms:{uT:{value:0},uGain:{value:o.gain},uSp:{value:o.sparkleSize},uTw:{value:o.twinkle},uDpr:{value:q},uPeople:{value:o.peopleGlow},uSpN:{value:o.sparkles}},vertexShader:`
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
  }`}),E=null;function te(){E&&(y.remove(E),E.geometry.dispose());let e=K(20261130),a=o.stars|0,s=o.people?60:0,u=a+s,r=new Float32Array(u*3),i=new Float32Array(u),n=new Float32Array(u*3),v=new Float32Array(u),d=new Float32Array(u),f=new Float32Array(u),m=new t.Vector3,l=0;for(;l<a;){m.set(g(e),g(e),g(e)).normalize();let h=Math.asin(m.dot(V));if(e()>.12+.88*Math.exp(-(h*h)/(.22*.22)))continue;let p=500+5e3*Math.pow(e(),.6);r[l*3]=m.x*p,r[l*3+1]=m.y*p,r[l*3+2]=m.z*p,i[l]=Math.min(4,.25*Math.pow(1-e()*.999,-1/1.5));let I=$[e()*$.length|0];n[l*3]=I[0],n[l*3+1]=I[1],n[l*3+2]=I[2],v[l]=e(),f[l]=e(),l++}for(let h=0;h<s;h++,l++){m.set(g(e),g(e)*.6,g(e)).normalize();let p=350+900*e();r[l*3]=m.x*p,r[l*3+1]=m.y*p,r[l*3+2]=m.z*p,i[l]=1.6+1.4*e(),n[l*3]=1,n[l*3+1]=.72,n[l*3+2]=.38,v[l]=e(),d[l]=1,f[l]=e()}let c=new t.BufferGeometry;c.setAttribute("position",new t.BufferAttribute(r,3)),c.setAttribute("aF",new t.BufferAttribute(i,1)),c.setAttribute("aCol",new t.BufferAttribute(n,3)),c.setAttribute("aSeed",new t.BufferAttribute(v,1)),c.setAttribute("aWarm",new t.BufferAttribute(d,1)),c.setAttribute("aRank",new t.BufferAttribute(f,1)),E=new t.Points(c,k),E.frustumCulled=!1,E.renderOrder=0,y.add(E)}te();var H=new t.ShaderMaterial({uniforms:{uN:{value:V},uC:{value:j},uHue:{value:o.hue},uKey:{value:o.key},uCel:{value:o.cel},uRim:{value:o.rim}},vertexShader:"varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:`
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
  }`}),F=new t.Group;y.add(F);function ae(){F.clear();let e=K(77),a=o.rocks|0;for(let s=0;s<a;s++){let u=new t.IcosahedronGeometry(1,0),r=u.attributes.position,i=new Map;for(let c=0;c<r.count;c++){let h=r.getX(c).toFixed(3)+","+r.getY(c).toFixed(3)+","+r.getZ(c).toFixed(3);i.has(h)||i.set(h,.72+.5*e());let p=i.get(h);r.setXYZ(c,r.getX(c)*p,r.getY(c)*p*.85,r.getZ(c)*p)}let n=new t.Mesh(u,H),v=(e()*2-1)*1.4,d=(e()*2-1)*.65,f=110+520*e(),m=new t.Vector3(Math.sin(v)*Math.cos(d),Math.sin(d),-Math.cos(v)*Math.cos(d));Math.abs(v)<.25&&Math.abs(d)<.2&&(m.x+=.5*Math.sign(e()-.5)),n.position.copy(m.normalize().multiplyScalar(f));let l=(10+55*e()*e())*(f/300);n.scale.set(l*(.8+.5*e()),l*(.7+.4*e()),l*(.8+.5*e())),n.rotation.set(e()*6,e()*6,e()*6),n.userData.spin=new t.Vector3((e()-.5)*.08,(e()-.5)*.08,(e()-.5)*.05),n.renderOrder=1,F.add(n)}}ae();var W=new t.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!0,blending:t.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:o.dust},uDpr:{value:q},uScale:{value:1}},vertexShader:`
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
  }`}),S=null;function ve(){S&&(y.remove(S),S.geometry.dispose());let e=K(909),a=260,s=new Float32Array(a*3),u=new Float32Array(a);for(let i=0;i<a;i++){let n=new t.Vector3(g(e),g(e)*.7,g(e)).normalize(),v=40+360*e();s[i*3]=n.x*v,s[i*3+1]=n.y*v,s[i*3+2]=n.z*v,u[i]=e()}let r=new t.BufferGeometry;r.setAttribute("position",new t.BufferAttribute(s,3)),r.setAttribute("aSeed",new t.BufferAttribute(u,1)),S=new t.Points(r,W),S.frustumCulled=!1,S.renderOrder=2,y.add(S)}ve();var z=new ie(R);z.addPass(new ne(y,T));var N=new le(new t.Vector2(256,256),o.glow,.5,.55);z.addPass(N);var x=new ee({uniforms:{tDiffuse:{value:null},tSrc:{value:null},uSun:{value:new t.Vector2(.5,.5)},uRays:{value:o.rays},uLen:{value:o.raysLen},uVis:{value:1},uShadow:{value:o.shadowRays}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});z.addPass(x);x.uniforms.tSrc.value=N.renderTargetsVertical[1].texture;var b=new ee({uniforms:{tDiffuse:{value:null},uExp:{value:o.exposure},uGrain:{value:o.grain},uT:{value:0},uVig:{value:o.vignette},uGrade:{value:o.grade},uCon:{value:o.contrast},uAsp:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});z.addPass(b);var D=0,L=0,Y=0,X=0;addEventListener("pointermove",e=>{Y=e.clientX/innerWidth*2-1,X=e.clientY/innerHeight*2-1},{passive:!0});function me(e){e.gamma!=null&&(Y=Math.max(-1,Math.min(1,e.gamma/30)),X=Math.max(-1,Math.min(1,(e.beta-45)/30)))}document.getElementById("tilt").addEventListener("click",async()=>{try{if(typeof DeviceOrientationEvent<"u"&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=="granted")return;addEventListener("deviceorientation",me),document.getElementById("tilt").textContent="tilt on"}catch{}});function oe(){let e=innerWidth,a=innerHeight;R.setSize(e,a,!1),z.setSize(e,a),T.aspect=e/a,T.updateProjectionMatrix(),b.uniforms.uAsp.value=e/a,W.uniforms.uScale.value=a/(2*Math.tan(31*Math.PI/180))}addEventListener("resize",oe);oe();var A=[{p:-1},{p:-1}],Z=2;function pe(e,a){let s=Math.random,u=C.rotation.y+(s()*2-1)*.6,r=.1+s()*.35,i=new t.Vector3(-Math.sin(u)*Math.cos(r),Math.sin(r),-Math.cos(u)*Math.cos(r)).normalize(),n=i.clone().applyAxisAngle(new t.Vector3(s()-.5,s()-.5,s()-.5).normalize(),.12+.12*s());A[e]={A:i,B:n,t0:a,dur:.7+.6*s()}}var P=new t.Vector3,re=performance.now(),J=.18,_=0,U=performance.now(),Q=re;function se(e){let a=(e-re)/1e3,s=Math.min(.05,(e-Q)/1e3);if(Q=e,J+=6e-5*o.drift*16,D+=(Y-D)*.04,L+=(X-L)*.04,C.rotation.set(L*.04*o.parallax,J+D*.06*o.parallax,0),T.position.set(D*60*o.parallax,-L*40*o.parallax,0),F.children.forEach(r=>{r.rotation.x+=r.userData.spin.x*s,r.rotation.y+=r.userData.spin.y*s,r.rotation.z+=r.userData.spin.z*s}),o.meteors>0&&a>Z){let r=A[0].p<0?0:A[1].p<0?1:-1;r>=0&&pe(r,a),Z=a+(3+6*Math.random())/o.meteors}for(let r=0;r<2;r++){let i=A[r];if(i.A){let n=(a-i.t0)/i.dur;n>1.3?(A[r]={p:-1},w.uniforms.uMP.value[r]=-1):(w.uniforms.uMA.value[r].copy(i.A),w.uniforms.uMB.value[r].copy(i.B),w.uniforms.uMP.value[r]=n)}else w.uniforms.uMP.value[r]=-1}k.uniforms.uT.value=a,w.uniforms.uT.value=a,b.uniforms.uT.value=a,W.uniforms.uT.value=a,C.updateMatrixWorld(!0),P.copy(j).multiplyScalar(8e3).project(T);let u=P.z<1;x.uniforms.uSun.value.set(P.x*.5+.5,P.y*.5+.5),x.uniforms.uVis.value=u?1:0,x.uniforms.tSrc.value=N.renderTargetsVertical[1].texture,z.render(),_++,e-U>1e3&&(document.getElementById("fps").textContent=Math.round(_*1e3/(e-U))+" fps",_=0,U=e),requestAnimationFrame(se)}requestAnimationFrame(se);var fe=[["exposure","Brightness",.3,2.5,.01],["base","Night colour (indigo vs black)",0,2,.01],["band","Galaxy band",0,2.5,.01],["bandWidth","Band width",.05,.5,.01],["strokes","Brushstrokes",0,1.5,.01],["strokeLen","Stroke length",0,1,.01],["swirl","Swirl / bend",0,2,.01],["ribbons","Dark ribbons",0,1.5,.01],["wisps","Outer wisps",0,2,.01],["blueUnder","Blue undertone",0,1.5,.01],["hue","Hue shift",-1.6,1.6,.01],["stars","Star count",1e3,25e3,500],["gain","Star brightness",.2,4,.01],["sparkles","Sparkles \u2726 (how many)",0,3,.01],["sparkleSize","Sparkle size",.4,2.5,.01],["twinkle","Twinkle",0,1.5,.01],["meteors","Shooting stars",0,3,.01],["rocks","Floating rocks",0,16,1],["glow","Glow",0,2,.01],["grain","Grain",0,2,.01],["drift","Drift speed",0,2,.01],["parallax","Parallax",0,4,.01],["peopleGlow","People (warm) brightness",0,4,.01],["people","Show people (warm)",0,1,1],["key","LIGHT \xB7 galaxy light on rocks",0,2.5,.01],["cel","LIGHT \xB7 cel shading (painted steps)",0,1,.01],["rim","LIGHT \xB7 backlit rims",0,2.5,.01],["rays","LIGHT \xB7 light rays",0,2.5,.01],["raysLen","LIGHT \xB7 ray length",0,1,.01],["dust","LIGHT \xB7 floating dust",0,3,.01],["vignette","LIGHT \xB7 vignette",0,1.2,.01],["grade","LIGHT \xB7 colour grade (cool shadows, warm highlights)",0,2,.01],["contrast","LIGHT \xB7 contrast",0,1,.01],["darkNeb","DARK \xB7 dark nebulae",0,1.5,.01],["darkSize","DARK \xB7 nebula size",0,1,.01],["darkRim","DARK \xB7 lit edges on the dark",0,2.5,.01],["shadowRays","DARK \xB7 shadow rays",0,1.5,.01]],he=document.getElementById("ctrl"),G=0,M=w.uniforms;function ge(e){let a=o[e],s={band:"uBand",bandWidth:"uW",strokes:"uStrokes",strokeLen:"uLen",swirl:"uSwirl",ribbons:"uRib",wisps:"uWisp",blueUnder:"uBlue",base:"uBase"};s[e]?M[s[e]].value=a:e==="hue"?(M.uHue.value=a,H.uniforms.uHue.value=a):e==="exposure"?b.uniforms.uExp.value=a:e==="grain"?b.uniforms.uGrain.value=a:e==="gain"?k.uniforms.uGain.value=a:e==="sparkles"?k.uniforms.uSpN.value=a:e==="sparkleSize"?k.uniforms.uSp.value=a:e==="twinkle"?k.uniforms.uTw.value=a:e==="peopleGlow"?k.uniforms.uPeople.value=a:e==="glow"?N.strength=a:e==="key"?H.uniforms.uKey.value=a:e==="cel"?H.uniforms.uCel.value=a:e==="rim"?H.uniforms.uRim.value=a:e==="rays"?x.uniforms.uRays.value=a:e==="raysLen"?x.uniforms.uLen.value=a:e==="dust"?W.uniforms.uA.value=a:e==="vignette"?b.uniforms.uVig.value=a:e==="grade"?b.uniforms.uGrade.value=a:e==="contrast"?b.uniforms.uCon.value=a:e==="darkNeb"?M.uDark.value=a:e==="darkSize"?M.uDSize.value=a:e==="darkRim"?M.uDRim.value=a:e==="shadowRays"?x.uniforms.uShadow.value=a:e==="rocks"?(clearTimeout(G),G=setTimeout(ae,200)):(e==="stars"||e==="people")&&(clearTimeout(G),G=setTimeout(te,250))}fe.forEach(([e,a,s,u,r])=>{let i=document.createElement("label");i.className="row";let n=document.createElement("span");n.textContent=a;let v=document.createElement("b"),d=document.createElement("input");d.type="range",d.min=s,d.max=u,d.step=r,d.value=o[e];let f=()=>{v.textContent=r>=1?e==="people"?o[e]?"on":"off":o[e]:(+o[e]).toFixed(2)};d.addEventListener("input",()=>{o[e]=+d.value,f(),ge(e)}),f(),i.append(n,v,d),he.appendChild(i)});document.getElementById("toggle").addEventListener("click",()=>document.body.classList.toggle("open"));document.getElementById("copy").addEventListener("click",async()=>{let e=location.origin+location.pathname+"?s="+btoa(JSON.stringify(o));try{await navigator.clipboard.writeText(e),document.getElementById("copy").textContent="link copied \u2713"}catch{prompt("Copy this link",e)}setTimeout(()=>{document.getElementById("copy").textContent="copy my settings"},2500)});document.getElementById("reset").addEventListener("click",()=>{location.href=location.pathname});window.__labReady=!0;
