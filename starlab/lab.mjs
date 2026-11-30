import*as a from"../fx/three.module.js";import{EffectComposer as X}from"../fx/jsm/postprocessing/EffectComposer.js";import{RenderPass as Y}from"../fx/jsm/postprocessing/RenderPass.js";import{UnrealBloomPass as K}from"../fx/jsm/postprocessing/UnrealBloomPass.js";import{ShaderPass as Q}from"../fx/jsm/postprocessing/ShaderPass.js";var Z={exposure:1.02,stars:3500,sigma:.35,gain:3,sparkle:.19,twinkle:.12,band:1.61,bandWidth:.19,hue:.6,dust:.63,cyan:1.5,haze:.31,bloom:2,bloomRadius:1,bloomThreshold:.43,drift:.25,parallax:2,people:1,peopleGlow:2.5,dither:1},o=Object.assign({},Z);try{let e=new URLSearchParams(location.search).get("s");e&&Object.assign(o,JSON.parse(atob(e)))}catch{}var $=document.getElementById("sky"),b=new a.WebGLRenderer({canvas:$,antialias:!1});b.setClearColor(0,1);b.outputColorSpace=a.LinearSRGBColorSpace;b.toneMapping=a.NoToneMapping;var M=Math.min(window.devicePixelRatio||1,2);b.setPixelRatio(M);var z=new a.Scene,T=new a.PerspectiveCamera(62,1,1,2e4),G=new a.Group;G.add(T);z.add(G);var ee=`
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
`,E=new a.Vector3(.56,.83,0).normalize(),A=new a.Vector3(0,0,-1).projectOnPlane(E).normalize(),d=new a.ShaderMaterial({side:a.BackSide,depthWrite:!1,depthTest:!1,uniforms:{uN:{value:E},uC:{value:A},uT:{value:0},uBand:{value:o.band},uW:{value:o.bandWidth},uHue:{value:o.hue},uDust:{value:o.dust},uCyan:{value:o.cyan},uHaze:{value:o.haze}},vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:ee+`
  uniform vec3 uN; uniform vec3 uC; uniform float uT,uBand,uW,uHue,uDust,uCyan,uHaze; varying vec3 vD;
  vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca);}
  vec3 ramp(float t){ /* black \u2192 indigo \u2192 violet \u2192 magenta \u2192 pink \u2192 white-hot */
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
  }`}),L=new a.Mesh(new a.SphereGeometry(9e3,64,48),d);L.frustumCulled=!1;L.renderOrder=-10;z.add(L);function te(e){let t=e>>>0;return function(){t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}function c(e){let t=0,n=0;for(;t===0;)t=e();return n=e(),Math.sqrt(-2*Math.log(t))*Math.cos(6.2831853*n)}var O=[[.8,.84,1],[.86,.8,1],[1,.97,1],[.76,.88,1],[.94,.82,1]],m=new a.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!1,blending:a.AdditiveBlending,uniforms:{uT:{value:0},uSigma:{value:o.sigma},uGain:{value:o.gain},uSpark:{value:o.sparkle},uTw:{value:o.twinkle},uDpr:{value:M},uPeople:{value:o.peopleGlow}},vertexShader:`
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
  }`,fragmentShader:`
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
  }`}),g=null;function q(){g&&(z.remove(g),g.geometry.dispose());let e=te(20261130),t=o.stars|0,n=o.people?60:0,u=new Float32Array((t+n)*3),f=new Float32Array(t+n),s=new Float32Array((t+n)*3),x=new Float32Array(t+n),w=new Float32Array(t+n),r=new a.Vector3,R=new a.Vector3().crossVectors(E,A),F=[];for(let v=0;v<70;v++){let l=(e()*2-1)*Math.PI,p=c(e)*.16;F.push(new a.Vector3().copy(A).multiplyScalar(Math.cos(l)*Math.cos(p)).addScaledVector(R,Math.sin(l)*Math.cos(p)).addScaledVector(E,Math.sin(p)).normalize())}let i=0;for(;i<t;){if(e()<.32){let y=F[e()*F.length|0],I=.035+.05*e();r.set(y.x+c(e)*I,y.y+c(e)*I,y.z+c(e)*I).normalize()}else{r.set(c(e),c(e),c(e)).normalize();let y=Math.asin(r.dot(E));if(e()>.22+.78*Math.exp(-(y*y)/(.3*.3)))continue}let v=400+5200*Math.pow(e(),.6);u[i*3]=r.x*v,u[i*3+1]=r.y*v,u[i*3+2]=r.z*v;let l=.35*Math.pow(1-e()*.9995,-1/1.5);l=Math.min(l,60),f[i]=l;let p=O[e()*O.length|0],P=Math.min(1,.25+l/10);s[i*3]=1+(p[0]-1)*P,s[i*3+1]=1+(p[1]-1)*P,s[i*3+2]=1+(p[2]-1)*P,x[i]=e(),i++}for(let v=0;v<n;v++,i++){r.set(c(e),c(e)*.6,c(e)).normalize();let l=350+900*e();u[i*3]=r.x*l,u[i*3+1]=r.y*l,u[i*3+2]=r.z*l,f[i]=2.2+4*e()*e(),s[i*3]=1,s[i*3+1]=.7+.08*e(),s[i*3+2]=.36+.08*e(),x[i]=e(),w[i]=1}let h=new a.BufferGeometry;h.setAttribute("position",new a.BufferAttribute(u,3)),h.setAttribute("aF",new a.BufferAttribute(f,1)),h.setAttribute("aCol",new a.BufferAttribute(s,3)),h.setAttribute("aSeed",new a.BufferAttribute(x,1)),h.setAttribute("aWarm",new a.BufferAttribute(w,1)),g=new a.Points(h,m),g.frustumCulled=!1,z.add(g)}q();var C=new X(b);C.addPass(new Y(z,T));var S=new K(new a.Vector2(256,256),o.bloom,o.bloomRadius,o.bloomThreshold);C.addPass(S);var B=new Q({uniforms:{tDiffuse:{value:null},uExp:{value:o.exposure},uDither:{value:o.dither},uT:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});C.addPass(B);var D=0,H=0,N=0,W=0;addEventListener("pointermove",e=>{N=e.clientX/innerWidth*2-1,W=e.clientY/innerHeight*2-1},{passive:!0});function ae(e){e.gamma!=null&&(N=Math.max(-1,Math.min(1,e.gamma/30)),W=Math.max(-1,Math.min(1,(e.beta-45)/30)))}document.getElementById("tilt").addEventListener("click",async()=>{try{if(typeof DeviceOrientationEvent<"u"&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=="granted")return;addEventListener("deviceorientation",ae),document.getElementById("tilt").textContent="tilt on"}catch{}});function U(){let e=innerWidth,t=innerHeight;b.setSize(e,t,!1),C.setSize(e,t),S.resolution.set(e*M/2,t*M/2),T.aspect=e/t,T.updateProjectionMatrix()}addEventListener("resize",U);U();var oe=performance.now(),V=.42,_=0,k=performance.now();function J(e){let t=(e-oe)/1e3;V+=6e-5*o.drift*16,D+=(N-D)*.04,H+=(W-H)*.04,G.rotation.set(0+H*.04*o.parallax,V+D*.06*o.parallax,0),T.position.set(D*60*o.parallax,-H*40*o.parallax,0),m.uniforms.uT.value=t,d.uniforms.uT.value=t,B.uniforms.uT.value=t,C.render(),_++,e-k>1e3&&(document.getElementById("fps").textContent=Math.round(_*1e3/(e-k))+" fps",_=0,k=e),requestAnimationFrame(J)}requestAnimationFrame(J);var ne=[["exposure","Exposure",.3,2.5,.01],["gain","Star brightness",.2,6,.01],["stars","Star count",1e3,3e4,500],["sigma","Star sharpness (core size)",.2,1.4,.01],["sparkle","Sparkles on bright stars",0,1.5,.01],["twinkle","Twinkle",0,1.5,.01],["band","Galaxy band",0,2,.01],["bandWidth","Band width",.06,.5,.01],["dust","Dust lanes",0,1,.01],["cyan","Cyan threads",0,3,.01],["haze","Indigo haze",0,1,.01],["hue","Hue shift",-1.6,1.6,.01],["bloom","Glow (bloom)",0,4,.01],["bloomRadius","Glow spread",0,1,.01],["bloomThreshold","Glow threshold",0,1.5,.01],["drift","Drift speed",0,2,.01],["parallax","Parallax",0,4,.01],["peopleGlow","People (warm) brightness",0,5,.01],["people","Show people (warm)",0,1,1],["dither","Dither",0,1,1]],ie=document.getElementById("ctrl"),j=0;function re(e){let t=o[e];e==="exposure"?B.uniforms.uExp.value=t:e==="dither"?B.uniforms.uDither.value=t:e==="gain"?m.uniforms.uGain.value=t:e==="sigma"?m.uniforms.uSigma.value=t:e==="sparkle"?m.uniforms.uSpark.value=t:e==="twinkle"?m.uniforms.uTw.value=t:e==="peopleGlow"?m.uniforms.uPeople.value=t:e==="band"?d.uniforms.uBand.value=t:e==="bandWidth"?d.uniforms.uW.value=t:e==="dust"?d.uniforms.uDust.value=t:e==="cyan"?d.uniforms.uCyan.value=t:e==="haze"?d.uniforms.uHaze.value=t:e==="hue"?d.uniforms.uHue.value=t:e==="bloom"?S.strength=t:e==="bloomRadius"?S.radius=t:e==="bloomThreshold"?S.threshold=t:(e==="stars"||e==="people")&&(clearTimeout(j),j=setTimeout(q,250))}ne.forEach(([e,t,n,u,f])=>{let s=document.createElement("label");s.className="row";let x=document.createElement("span");x.textContent=t;let w=document.createElement("b"),r=document.createElement("input");r.type="range",r.min=n,r.max=u,r.step=f,r.value=o[e];let R=()=>{w.textContent=f>=1?e==="stars"?o[e]:o[e]?"on":"off":(+o[e]).toFixed(2)};r.addEventListener("input",()=>{o[e]=+r.value,R(),re(e)}),R(),s.append(x,w,r),ie.appendChild(s)});document.getElementById("toggle").addEventListener("click",()=>document.body.classList.toggle("open"));document.getElementById("copy").addEventListener("click",async()=>{let e=btoa(JSON.stringify(o)),t=location.origin+location.pathname+"?s="+e;try{await navigator.clipboard.writeText(t),document.getElementById("copy").textContent="link copied \u2713"}catch{prompt("Copy this link",t)}setTimeout(()=>{document.getElementById("copy").textContent="copy my settings"},2500)});document.getElementById("reset").addEventListener("click",()=>{location.href=location.pathname});window.__labReady=!0;
