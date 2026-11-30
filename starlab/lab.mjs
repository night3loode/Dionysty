import*as l from"/fx/three.module.js";import{HalfFloatType as we,NoBlending as Te,Timer as Se,Vector2 as re,WebGLRenderTarget as Ce}from"/fx/three.module.js";var C={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};import{ShaderMaterial as ae,UniformsUtils as ye}from"/fx/three.module.js";import{BufferGeometry as pe,Float32BufferAttribute as ie,OrthographicCamera as ve,Mesh as ge}from"/fx/three.module.js";var d=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},xe=new ve(-1,1,1,-1,0,1),q=class extends pe{constructor(){super(),this.setAttribute("position",new ie([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ie([0,2,0,0,2,0],2))}},be=new q,M=class{constructor(e){this._mesh=new ge(be,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,xe)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var E=class extends d{constructor(e,s="tDiffuse"){super(),this.textureID=s,this.uniforms=null,this.material=null,e instanceof ae?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ye.clone(e.uniforms),this.material=new ae({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new M(this.material)}render(e,s,a){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=a.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(s),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var B=class extends d{constructor(e,s){super(),this.scene=e,this.camera=s,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,s,a){let o=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let r,c;this.inverse?(r=0,c=1):(r=1,c=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(o.REPLACE,o.REPLACE,o.REPLACE),i.buffers.stencil.setFunc(o.ALWAYS,r,4294967295),i.buffers.stencil.setClear(c),i.buffers.stencil.setLocked(!0),e.setRenderTarget(a),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(s),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(o.EQUAL,1,4294967295),i.buffers.stencil.setOp(o.KEEP,o.KEEP,o.KEEP),i.buffers.stencil.setLocked(!0)}},L=class extends d{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var V=class{constructor(e,s){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),s===void 0){let a=e.getSize(new re);this._width=a.width,this._height=a.height,s=new Ce(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:we}),s.texture.name="EffectComposer.rt1"}else this._width=s.width,this._height=s.height;this.renderTarget1=s,this.renderTarget2=s.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new E(C),this.copyPass.material.blending=Te,this.timer=new Se}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,s){this.passes.splice(s,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let s=this.passes.indexOf(e);s!==-1&&this.passes.splice(s,1)}isLastEnabledPass(e){for(let s=e+1;s<this.passes.length;s++)if(this.passes[s].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let s=this.renderer.getRenderTarget(),a=!1;for(let o=0,i=this.passes.length;o<i;o++){let r=this.passes[o];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(o),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,a),r.needsSwap){if(a){let c=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(c.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(c.EQUAL,1,4294967295)}this.swapBuffers()}B!==void 0&&(r instanceof B?a=!0:r instanceof L&&(a=!1))}}this.renderer.setRenderTarget(s)}reset(e){if(e===void 0){let s=this.renderer.getSize(new re);this._pixelRatio=this.renderer.getPixelRatio(),this._width=s.width,this._height=s.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,s){this._width=e,this._height=s;let a=this._width*this._pixelRatio,o=this._height*this._pixelRatio;this.renderTarget1.setSize(a,o),this.renderTarget2.setSize(a,o);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(a,o)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};import{Color as Me}from"/fx/three.module.js";var I=class extends d{constructor(e,s,a=null,o=null,i=null){super(),this.scene=e,this.camera=s,this.overrideMaterial=a,this.clearColor=o,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Me}render(e,s,a){let o=e.autoClear;e.autoClear=!1;let i,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:a),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=o}};import{AdditiveBlending as _e,Color as le,HalfFloatType as K,MeshBasicMaterial as ze,ShaderMaterial as k,UniformsUtils as ne,Vector2 as b,Vector3 as P,WebGLRenderTarget as Y}from"/fx/three.module.js";import{Color as Ee}from"/fx/three.module.js";var oe={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ee(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var _=class t extends d{constructor(e,s=1,a,o){super(),this.strength=s,this.radius=a,this.threshold=o,this.resolution=e!==void 0?new b(e.x,e.y):new b(256,256),this.clearColor=new le(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new Y(i,r,{type:K,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let f=0;f<this.nMips;f++){let h=new Y(i,r,{type:K,depthBuffer:!1});h.texture.name="UnrealBloomPass.h"+f,h.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(h);let p=new Y(i,r,{type:K,depthBuffer:!1});p.texture.name="UnrealBloomPass.v"+f,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),i=Math.round(i/2),r=Math.round(r/2)}let c=oe;this.highPassUniforms=ne.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new k({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let n=[6,10,14,18,22];i=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let f=0;f<this.nMips;f++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(n[f])),this.separableBlurMaterials[f].uniforms.invSize.value=new b(1/i,1/r),i=Math.round(i/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=s,this.compositeMaterial.uniforms.bloomRadius.value=.1;let g=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=g,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ne.clone(C.uniforms),this.blendMaterial=new k({uniforms:this.copyUniforms,vertexShader:C.vertexShader,fragmentShader:C.fragmentShader,premultipliedAlpha:!0,blending:_e,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new le,this._oldClearAlpha=1,this._basic=new ze,this._fsQuad=new M(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,s){let a=Math.round(e/2),o=Math.round(s/2);this.renderTargetBright.setSize(a,o);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(a,o),this.renderTargetsVertical[i].setSize(a,o),this.separableBlurMaterials[i].uniforms.invSize.value=new b(1/a,1/o),a=Math.round(a/2),o=Math.round(o/2)}render(e,s,a,o,i){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=a.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=a.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let c=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=c.texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),c=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(a),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){let s=[],a=e/3;for(let r=0;r<e;r++)s.push(.39894*Math.exp(-.5*r*r/(a*a))/a);let o=[],i=[];for(let r=1;r<e;r+=2){let c=s[r],n=r+1<e?s[r+1]:0,g=c+n;o.push((r*c+(r+1)*n)/g),i.push(g)}return new k({defines:{KERNEL_PAIRS:o.length},uniforms:{colorTexture:{value:null},invSize:{value:new b(.5,.5)},direction:{value:new b(.5,.5)},centerWeight:{value:s[0]},gaussianOffsets:{value:o},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new k({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};_.BlurDirectionX=new b(1,0);_.BlurDirectionY=new b(0,1);var Re={exposure:1.02,stars:3500,sigma:.35,gain:3,sparkle:.19,twinkle:.12,band:1.61,bandWidth:.19,hue:.6,dust:.63,cyan:1.5,haze:.31,bloom:2,bloomRadius:1,bloomThreshold:.43,drift:.25,parallax:2,people:1,peopleGlow:2.5,dither:1},u=Object.assign({},Re);try{let t=new URLSearchParams(location.search).get("s");t&&Object.assign(u,JSON.parse(atob(t)))}catch{}var Be=document.getElementById("sky"),R=new l.WebGLRenderer({canvas:Be,antialias:!1});R.setClearColor(0,1);R.outputColorSpace=l.LinearSRGBColorSpace;R.toneMapping=l.NoToneMapping;var N=Math.min(window.devicePixelRatio||1,2);R.setPixelRatio(N);var H=new l.Scene,A=new l.PerspectiveCamera(62,1,1,2e4),$=new l.Group;$.add(A);H.add($);var Pe=`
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
`,D=new l.Vector3(.56,.83,0).normalize(),Z=new l.Vector3(0,0,-1).projectOnPlane(D).normalize(),y=new l.ShaderMaterial({side:l.BackSide,depthWrite:!1,depthTest:!1,uniforms:{uN:{value:D},uC:{value:Z},uT:{value:0},uBand:{value:u.band},uW:{value:u.bandWidth},uHue:{value:u.hue},uDust:{value:u.dust},uCyan:{value:u.cyan},uHaze:{value:u.haze}},vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }",fragmentShader:Pe+`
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
  }`}),ee=new l.Mesh(new l.SphereGeometry(9e3,64,48),y);ee.frustumCulled=!1;ee.renderOrder=-10;H.add(ee);function De(t){let e=t>>>0;return function(){e=e+1831565813>>>0;let s=e;return s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296}}function v(t){let e=0,s=0;for(;e===0;)e=t();return s=t(),Math.sqrt(-2*Math.log(e))*Math.cos(6.2831853*s)}var ue=[[.8,.84,1],[.86,.8,1],[1,.97,1],[.76,.88,1],[.94,.82,1]],T=new l.ShaderMaterial({transparent:!0,depthWrite:!1,depthTest:!1,blending:l.AdditiveBlending,uniforms:{uT:{value:0},uSigma:{value:u.sigma},uGain:{value:u.gain},uSpark:{value:u.sparkle},uTw:{value:u.twinkle},uDpr:{value:N},uPeople:{value:u.peopleGlow}},vertexShader:`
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
  }`}),z=null;function fe(){z&&(H.remove(z),z.geometry.dispose());let t=De(20261130),e=u.stars|0,s=u.people?60:0,a=new Float32Array((e+s)*3),o=new Float32Array(e+s),i=new Float32Array((e+s)*3),r=new Float32Array(e+s),c=new Float32Array(e+s),n=new l.Vector3,g=new l.Vector3().crossVectors(D,Z),f=[];for(let x=0;x<70;x++){let m=(t()*2-1)*Math.PI,w=v(t)*.16;f.push(new l.Vector3().copy(Z).multiplyScalar(Math.cos(m)*Math.cos(w)).addScaledVector(g,Math.sin(m)*Math.cos(w)).addScaledVector(D,Math.sin(w)).normalize())}let h=0;for(;h<e;){if(t()<.32){let S=f[t()*f.length|0],j=.035+.05*t();n.set(S.x+v(t)*j,S.y+v(t)*j,S.z+v(t)*j).normalize()}else{n.set(v(t),v(t),v(t)).normalize();let S=Math.asin(n.dot(D));if(t()>.22+.78*Math.exp(-(S*S)/(.3*.3)))continue}let x=400+5200*Math.pow(t(),.6);a[h*3]=n.x*x,a[h*3+1]=n.y*x,a[h*3+2]=n.z*x;let m=.35*Math.pow(1-t()*.9995,-1/1.5);m=Math.min(m,60),o[h]=m;let w=ue[t()*ue.length|0],G=Math.min(1,.25+m/10);i[h*3]=1+(w[0]-1)*G,i[h*3+1]=1+(w[1]-1)*G,i[h*3+2]=1+(w[2]-1)*G,r[h]=t(),h++}for(let x=0;x<s;x++,h++){n.set(v(t),v(t)*.6,v(t)).normalize();let m=350+900*t();a[h*3]=n.x*m,a[h*3+1]=n.y*m,a[h*3+2]=n.z*m,o[h]=2.2+4*t()*t(),i[h*3]=1,i[h*3+1]=.7+.08*t(),i[h*3+2]=.36+.08*t(),r[h]=t(),c[h]=1}let p=new l.BufferGeometry;p.setAttribute("position",new l.BufferAttribute(a,3)),p.setAttribute("aF",new l.BufferAttribute(o,1)),p.setAttribute("aCol",new l.BufferAttribute(i,3)),p.setAttribute("aSeed",new l.BufferAttribute(r,1)),p.setAttribute("aWarm",new l.BufferAttribute(c,1)),z=new l.Points(p,T),z.frustumCulled=!1,H.add(z)}fe();var U=new V(R);U.addPass(new I(H,A));var F=new _(new l.Vector2(256,256),u.bloom,u.bloomRadius,u.bloomThreshold);U.addPass(F);var Q=new E({uniforms:{tDiffuse:{value:null},uExp:{value:u.exposure},uDither:{value:u.dither},uT:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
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
  }`});U.addPass(Q);var W=0,O=0,te=0,se=0;addEventListener("pointermove",t=>{te=t.clientX/innerWidth*2-1,se=t.clientY/innerHeight*2-1},{passive:!0});function Fe(t){t.gamma!=null&&(te=Math.max(-1,Math.min(1,t.gamma/30)),se=Math.max(-1,Math.min(1,(t.beta-45)/30)))}document.getElementById("tilt").addEventListener("click",async()=>{try{if(typeof DeviceOrientationEvent<"u"&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=="granted")return;addEventListener("deviceorientation",Fe),document.getElementById("tilt").textContent="tilt on"}catch{}});function me(){let t=innerWidth,e=innerHeight;R.setSize(t,e,!1),U.setSize(t,e),F.resolution.set(t*N/2,e*N/2),A.aspect=t/e,A.updateProjectionMatrix()}addEventListener("resize",me);me();var He=performance.now(),he=.42,X=0,J=performance.now();function de(t){let e=(t-He)/1e3;he+=6e-5*u.drift*16,W+=(te-W)*.04,O+=(se-O)*.04,$.rotation.set(0+O*.04*u.parallax,he+W*.06*u.parallax,0),A.position.set(W*60*u.parallax,-O*40*u.parallax,0),T.uniforms.uT.value=e,y.uniforms.uT.value=e,Q.uniforms.uT.value=e,U.render(),X++,t-J>1e3&&(document.getElementById("fps").textContent=Math.round(X*1e3/(t-J))+" fps",X=0,J=t),requestAnimationFrame(de)}requestAnimationFrame(de);var Ae=[["exposure","Exposure",.3,2.5,.01],["gain","Star brightness",.2,6,.01],["stars","Star count",1e3,3e4,500],["sigma","Star sharpness (core size)",.2,1.4,.01],["sparkle","Sparkles on bright stars",0,1.5,.01],["twinkle","Twinkle",0,1.5,.01],["band","Galaxy band",0,2,.01],["bandWidth","Band width",.06,.5,.01],["dust","Dust lanes",0,1,.01],["cyan","Cyan threads",0,3,.01],["haze","Indigo haze",0,1,.01],["hue","Hue shift",-1.6,1.6,.01],["bloom","Glow (bloom)",0,4,.01],["bloomRadius","Glow spread",0,1,.01],["bloomThreshold","Glow threshold",0,1.5,.01],["drift","Drift speed",0,2,.01],["parallax","Parallax",0,4,.01],["peopleGlow","People (warm) brightness",0,5,.01],["people","Show people (warm)",0,1,1],["dither","Dither",0,1,1]],Ue=document.getElementById("ctrl"),ce=0;function Le(t){let e=u[t];t==="exposure"?Q.uniforms.uExp.value=e:t==="dither"?Q.uniforms.uDither.value=e:t==="gain"?T.uniforms.uGain.value=e:t==="sigma"?T.uniforms.uSigma.value=e:t==="sparkle"?T.uniforms.uSpark.value=e:t==="twinkle"?T.uniforms.uTw.value=e:t==="peopleGlow"?T.uniforms.uPeople.value=e:t==="band"?y.uniforms.uBand.value=e:t==="bandWidth"?y.uniforms.uW.value=e:t==="dust"?y.uniforms.uDust.value=e:t==="cyan"?y.uniforms.uCyan.value=e:t==="haze"?y.uniforms.uHaze.value=e:t==="hue"?y.uniforms.uHue.value=e:t==="bloom"?F.strength=e:t==="bloomRadius"?F.radius=e:t==="bloomThreshold"?F.threshold=e:(t==="stars"||t==="people")&&(clearTimeout(ce),ce=setTimeout(fe,250))}Ae.forEach(([t,e,s,a,o])=>{let i=document.createElement("label");i.className="row";let r=document.createElement("span");r.textContent=e;let c=document.createElement("b"),n=document.createElement("input");n.type="range",n.min=s,n.max=a,n.step=o,n.value=u[t];let g=()=>{c.textContent=o>=1?t==="stars"?u[t]:u[t]?"on":"off":(+u[t]).toFixed(2)};n.addEventListener("input",()=>{u[t]=+n.value,g(),Le(t)}),g(),i.append(r,c,n),Ue.appendChild(i)});document.getElementById("toggle").addEventListener("click",()=>document.body.classList.toggle("open"));document.getElementById("copy").addEventListener("click",async()=>{let t=btoa(JSON.stringify(u)),e=location.origin+location.pathname+"?s="+t;try{await navigator.clipboard.writeText(e),document.getElementById("copy").textContent="link copied \u2713"}catch{prompt("Copy this link",e)}setTimeout(()=>{document.getElementById("copy").textContent="copy my settings"},2500)});document.getElementById("reset").addEventListener("click",()=>{location.href=location.pathname});window.__labReady=!0;
