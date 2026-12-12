(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,79407,e=>{"use strict";var t=e.i(49482);let o=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`,a=`
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,r=`${o}
uniform float uTime;
uniform float uProgress;
uniform vec2 uRes;
varying vec2 vUv;

const vec3 NIGHT_TOP = vec3(0.020, 0.031, 0.102); // #05081A
const vec3 NIGHT_BOT = vec3(0.071, 0.102, 0.227); // #121A3A
const vec3 DAWN_TOP  = vec3(0.169, 0.227, 0.478); // #2B3A7A
const vec3 DAWN_BOT  = vec3(0.227, 0.247, 0.420); // #3A3F6B
const vec3 DAWN_GLOW = vec3(0.949, 0.722, 0.502); // #F2B880

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 q = vec2(uv.x * aspect, uv.y);
  float p = smoothstep(0.0, 1.0, uProgress);

  vec3 top = mix(NIGHT_TOP, DAWN_TOP, p);
  vec3 bot = mix(NIGHT_BOT, DAWN_BOT, p);
  vec3 col = mix(bot, top, smoothstep(0.0, 1.0, uv.y));

  // ゆっくり流れる夜の靄
  float n = fbm(q * 1.6 + vec2(uTime * 0.012, uTime * 0.004));
  col += vec3(0.10, 0.13, 0.28) * n * 0.32 * (1.0 - uv.y * 0.4);

  // 右上の藍のにじみ（星の密度が高い側）
  float d = distance(q, vec2(aspect * 0.78, 0.82));
  col += vec3(0.09, 0.12, 0.30) * exp(-d * d * 2.2) * 0.55;

  // 夜明けの地平線の光（足し算だと白く飛ぶため、琥珀へ寄せる混色にする）
  float h = exp(-pow(uv.y * 3.0, 2.0));
  col = mix(col, DAWN_GLOW, h * p * 0.75);

  // 帯状のムラ（バンディング）を消すディザ
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`,i=`
attribute vec2 aPos;
attribute float aSize;
attribute float aPhase;
attribute float aDepth;
uniform float uTime;
uniform float uPixelRatio;
uniform float uProgress;
uniform float uGather;
uniform float uHorizon;
uniform vec2 uMouse;
varying float vAlpha;
varying float vWarm;
void main() {
  vec2 pos = aPos;
  pos += uMouse * aDepth * 0.025;
  pos.x += sin(uTime * 0.02 + aPhase * 6.2831) * 0.002 * aDepth;

  // CONCEPT：散らばった星が、1本の地平線に集まる（星ごとに少しずつ遅らせる）
  float g = clamp(uGather * 1.5 - aDepth * 0.5, 0.0, 1.0);
  g = g * g * (3.0 - 2.0 * g);
  vec2 target = vec2(aPhase * 2.0 - 1.0, uHorizon + (fract(aPhase * 13.7) - 0.5) * 0.012);
  pos = mix(pos, target, g);

  float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aPhase * 0.9) + aPhase * 6.2831);
  tw = mix(tw, 0.9, g);
  vAlpha = tw * (0.45 + 0.55 * aDepth) * (1.0 - smoothstep(0.35, 0.95, uProgress)) * (1.0 + g * 0.6);
  vWarm = fract(aPhase * 7.13);
  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = aSize * uPixelRatio * (0.8 + 0.2 * tw) * (1.0 - g * 0.35);
}`,n=`${o}
varying float vAlpha;
varying float vWarm;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float halo = smoothstep(0.5, 0.0, d);
  float core = smoothstep(0.2, 0.0, d);
  float a = halo * halo * 0.55 + core;
  vec3 col = mix(vec3(0.85, 0.90, 1.0), vec3(1.0, 0.92, 0.82), step(0.86, vWarm));
  gl_FragColor = vec4(col, a * vAlpha);
}`;function s(e,t,o){let a=e.createShader(t);if(!a)throw Error("shader");return e.shaderSource(a,o),e.compileShader(a),a}function l(e,t,o){let a=e.createProgram();if(!a)throw Error("program");let r=s(e,e.VERTEX_SHADER,t),i=s(e,e.FRAGMENT_SHADER,o);return e.attachShader(a,r),e.attachShader(a,i),e.linkProgram(a),e.deleteShader(r),e.deleteShader(i),a}async function c(e,t){let o=e.getExtension("KHR_parallel_shader_compile"),a=()=>new Promise(e=>setTimeout(e,16));if(o)for(let r=0;r<600;r++){if(e.isContextLost())return!1;if(t.every(t=>e.getProgramParameter(t,o.COMPLETION_STATUS_KHR)))break;await a()}else await a();return!e.isContextLost()&&t.every(t=>e.getProgramParameter(t,e.LINK_STATUS))}async function u(e,o){let s,u,f,m,v=window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,h={antialias:!1,alpha:!1,depth:!1,powerPreference:"low-power"},d=e.getContext("webgl2",h)??e.getContext("webgl",h);if(!d||(f=d.getExtension("WEBGL_debug_renderer_info"),m=`${d.getParameter(d.RENDERER)??""} ${f?d.getParameter(f.UNMASKED_RENDERER_WEBGL)??"":""}`,/swiftshader|llvmpipe|softpipe|software|basic render/i.test(m)))return o.onFail(),null;try{s=l(d,a,r),u=l(d,i,n)}catch{return o.onFail(),null}if(!await c(d,[s,u]))return o.onFail(),null;let g=Math.min(window.devicePixelRatio||1,v?1:1.5),p=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,p),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),d.STATIC_DRAW);let P=v?1200:4e3,A=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,A),d.bufferData(d.ARRAY_BUFFER,function(e){let t=new Float32Array(5*e),o=0;for(;o<e;){let e=2*Math.random()-1,a=2*Math.random()-1;if(Math.random()>.22+.78*Math.pow((e+1)/2,.8)*Math.pow((a+1)/2,1.1))continue;let r=5*o;t[r]=e,t[r+1]=a,t[r+2]=1.6+5.5*Math.pow(Math.random(),6),t[r+3]=Math.random(),t[r+4]=.2+.8*Math.random(),o++}return t}(P),d.STATIC_DRAW);let b={aPos:d.getAttribLocation(s,"aPos"),uTime:d.getUniformLocation(s,"uTime"),uProgress:d.getUniformLocation(s,"uProgress"),uRes:d.getUniformLocation(s,"uRes")},R={aPos:d.getAttribLocation(u,"aPos"),aSize:d.getAttribLocation(u,"aSize"),aPhase:d.getAttribLocation(u,"aPhase"),aDepth:d.getAttribLocation(u,"aDepth"),uTime:d.getUniformLocation(u,"uTime"),uPixelRatio:d.getUniformLocation(u,"uPixelRatio"),uProgress:d.getUniformLocation(u,"uProgress"),uGather:d.getUniformLocation(u,"uGather"),uHorizon:d.getUniformLocation(u,"uHorizon"),uMouse:d.getUniformLocation(u,"uMouse")},x=[R.aPos,R.aSize,R.aPhase,R.aDepth],w=1,T=1,_=()=>{w=Math.max(1,Math.round((e.clientWidth||1)*g)),T=Math.max(1,Math.round((e.clientHeight||1)*g)),(e.width!==w||e.height!==T)&&(e.width=w,e.height=T)};_();let y=new ResizeObserver(()=>{_(),C||N(0)});y.observe(e);let E={x:0,y:0},L={x:0,y:0},F=e=>{L.x=e.clientX/window.innerWidth*2-1,L.y=-(e.clientY/window.innerHeight*2-1)};v||window.addEventListener("pointermove",F,{passive:!0});let S=100*Math.random(),M=t.J.progress,B=t.J.gather,D=!1;function N(e){if(H)return;S+=e;let a=0===e?1:Math.min(1,4*e);M+=(t.J.progress-M)*a,B+=(t.J.gather-B)*(0===e?1:Math.min(1,6*e));let r=Math.min(1,2.5*e);for(let e of(E.x+=(L.x-E.x)*r,E.y+=(L.y-E.y)*r,d.viewport(0,0,w,T),d.disable(d.BLEND),d.useProgram(s),d.bindBuffer(d.ARRAY_BUFFER,p),x))e>=0&&d.disableVertexAttribArray(e);d.enableVertexAttribArray(b.aPos),d.vertexAttribPointer(b.aPos,2,d.FLOAT,!1,0,0),d.uniform1f(b.uTime,S),d.uniform1f(b.uProgress,M),d.uniform2f(b.uRes,w,T),d.drawArrays(d.TRIANGLE_STRIP,0,4),d.disableVertexAttribArray(b.aPos),d.enable(d.BLEND),d.blendFunc(d.SRC_ALPHA,d.ONE),d.useProgram(u),d.bindBuffer(d.ARRAY_BUFFER,A);let i=(e,t,o)=>{e<0||(d.enableVertexAttribArray(e),d.vertexAttribPointer(e,t,d.FLOAT,!1,20,4*o))};i(R.aPos,2,0),i(R.aSize,1,2),i(R.aPhase,1,3),i(R.aDepth,1,4),d.uniform1f(R.uTime,S),d.uniform1f(R.uPixelRatio,g),d.uniform1f(R.uProgress,M),d.uniform1f(R.uGather,B),d.uniform1f(R.uHorizon,t.J.horizon),d.uniform2f(R.uMouse,E.x,E.y),d.drawArrays(d.POINTS,0,P),D||(D=!0,o.onReady())}let U=o.paused,O=!0,C=0,G=performance.now(),H=!1,W=0,I=0,z=()=>!U&&O&&t.J.active&&"visible"===document.visibilityState&&!H,Y=e=>{C=0;let t=(e-G)/1e3,o=Math.min(t,.1);if(G=e,N(o),W<70){++W>10&&(I+=t);let e=W-10;if(e>0&&e%10==0&&I/e>1/24)return void $()}z()&&(C=requestAnimationFrame(Y))},J=()=>{!C&&z()&&(G=performance.now(),C=requestAnimationFrame(Y))},K=new IntersectionObserver(([e])=>{O=e.isIntersecting,J()});K.observe(e);let q=()=>{"visible"===document.visibilityState&&W<70&&(W=Math.min(W,10),I=0),J()};document.addEventListener("visibilitychange",q);let V=e=>{e.preventDefault(),$()};function $(){H||(H=!0,o.onFail(),k())}function k(){H=!0,C&&cancelAnimationFrame(C),C=0,y.disconnect(),K.disconnect(),window.removeEventListener("pointermove",F),document.removeEventListener("visibilitychange",q),e.removeEventListener("webglcontextlost",V),d.isContextLost()||(d.deleteBuffer(p),d.deleteBuffer(A),d.deleteProgram(s),d.deleteProgram(u))}return e.addEventListener("webglcontextlost",V),N(0),U&&(W=70),J(),{setPaused(e){(U=e)?(W=70,C&&cancelAnimationFrame(C),C=0):J()},refresh:J,dispose:k}}e.s(["createSky",0,u])}]);