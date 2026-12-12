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
}`;function s(e,t,o){let a=e.createShader(t);if(!a)throw Error("shader");return e.shaderSource(a,o),e.compileShader(a),a}function l(e,t,o){let a=e.createProgram();if(!a)throw Error("program");let r=s(e,e.VERTEX_SHADER,t),i=s(e,e.FRAGMENT_SHADER,o);return e.attachShader(a,r),e.attachShader(a,i),e.linkProgram(a),e.deleteShader(r),e.deleteShader(i),a}async function c(e,t){let o=e.getExtension("KHR_parallel_shader_compile"),a=()=>new Promise(e=>setTimeout(e,16));if(o)for(let r=0;r<600;r++){if(e.isContextLost())return!1;if(t.every(t=>e.getProgramParameter(t,o.COMPLETION_STATUS_KHR)))break;await a()}else await a();return!e.isContextLost()&&t.every(t=>e.getProgramParameter(t,e.LINK_STATUS))}async function u(e,o){let s,u,f=window.matchMedia("(max-width: 767px), (pointer: coarse)").matches,m={antialias:!1,alpha:!1,depth:!1,powerPreference:"low-power"},v=e.getContext("webgl2",m)??e.getContext("webgl",m);if(!v)return o.onFail(),null;try{s=l(v,a,r),u=l(v,i,n)}catch{return o.onFail(),null}if(!await c(v,[s,u]))return o.onFail(),null;let h=Math.min(window.devicePixelRatio||1,f?1:1.5),g=v.createBuffer();v.bindBuffer(v.ARRAY_BUFFER,g),v.bufferData(v.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),v.STATIC_DRAW);let d=f?1200:4e3,p=v.createBuffer();v.bindBuffer(v.ARRAY_BUFFER,p),v.bufferData(v.ARRAY_BUFFER,function(e){let t=new Float32Array(5*e),o=0;for(;o<e;){let e=2*Math.random()-1,a=2*Math.random()-1;if(Math.random()>.22+.78*Math.pow((e+1)/2,.8)*Math.pow((a+1)/2,1.1))continue;let r=5*o;t[r]=e,t[r+1]=a,t[r+2]=1.6+5.5*Math.pow(Math.random(),6),t[r+3]=Math.random(),t[r+4]=.2+.8*Math.random(),o++}return t}(d),v.STATIC_DRAW);let P={aPos:v.getAttribLocation(s,"aPos"),uTime:v.getUniformLocation(s,"uTime"),uProgress:v.getUniformLocation(s,"uProgress"),uRes:v.getUniformLocation(s,"uRes")},A={aPos:v.getAttribLocation(u,"aPos"),aSize:v.getAttribLocation(u,"aSize"),aPhase:v.getAttribLocation(u,"aPhase"),aDepth:v.getAttribLocation(u,"aDepth"),uTime:v.getUniformLocation(u,"uTime"),uPixelRatio:v.getUniformLocation(u,"uPixelRatio"),uProgress:v.getUniformLocation(u,"uProgress"),uGather:v.getUniformLocation(u,"uGather"),uHorizon:v.getUniformLocation(u,"uHorizon"),uMouse:v.getUniformLocation(u,"uMouse")},b=[A.aPos,A.aSize,A.aPhase,A.aDepth],x=1,R=1,T=()=>{x=Math.max(1,Math.round((e.clientWidth||1)*h)),R=Math.max(1,Math.round((e.clientHeight||1)*h)),(e.width!==x||e.height!==R)&&(e.width=x,e.height=R)};T();let w=new ResizeObserver(()=>{T(),O||B(0)});w.observe(e);let y={x:0,y:0},_={x:0,y:0},L=e=>{_.x=e.clientX/window.innerWidth*2-1,_.y=-(e.clientY/window.innerHeight*2-1)};f||window.addEventListener("pointermove",L,{passive:!0});let F=100*Math.random(),S=t.J.progress,M=t.J.gather,E=!1;function B(e){if(C)return;F+=e;let a=0===e?1:Math.min(1,4*e);S+=(t.J.progress-S)*a,M+=(t.J.gather-M)*(0===e?1:Math.min(1,6*e));let r=Math.min(1,2.5*e);for(let e of(y.x+=(_.x-y.x)*r,y.y+=(_.y-y.y)*r,v.viewport(0,0,x,R),v.disable(v.BLEND),v.useProgram(s),v.bindBuffer(v.ARRAY_BUFFER,g),b))e>=0&&v.disableVertexAttribArray(e);v.enableVertexAttribArray(P.aPos),v.vertexAttribPointer(P.aPos,2,v.FLOAT,!1,0,0),v.uniform1f(P.uTime,F),v.uniform1f(P.uProgress,S),v.uniform2f(P.uRes,x,R),v.drawArrays(v.TRIANGLE_STRIP,0,4),v.disableVertexAttribArray(P.aPos),v.enable(v.BLEND),v.blendFunc(v.SRC_ALPHA,v.ONE),v.useProgram(u),v.bindBuffer(v.ARRAY_BUFFER,p);let i=(e,t,o)=>{e<0||(v.enableVertexAttribArray(e),v.vertexAttribPointer(e,t,v.FLOAT,!1,20,4*o))};i(A.aPos,2,0),i(A.aSize,1,2),i(A.aPhase,1,3),i(A.aDepth,1,4),v.uniform1f(A.uTime,F),v.uniform1f(A.uPixelRatio,h),v.uniform1f(A.uProgress,S),v.uniform1f(A.uGather,M),v.uniform1f(A.uHorizon,t.J.horizon),v.uniform2f(A.uMouse,y.x,y.y),v.drawArrays(v.POINTS,0,d),E||(E=!0,o.onReady())}let D=o.paused,U=!0,O=0,N=performance.now(),C=!1,H=0,G=0,I=()=>!D&&U&&t.J.active&&"visible"===document.visibilityState&&!C,W=e=>{O=0;let t=Math.min((e-N)/1e3,.1);(N=e,B(t),H<70&&(++H>10&&(G+=t),70===H&&G/60>1/24))?K():I()&&(O=requestAnimationFrame(W))},z=()=>{!O&&I()&&(N=performance.now(),O=requestAnimationFrame(W))},Y=new IntersectionObserver(([e])=>{U=e.isIntersecting,z()});Y.observe(e);let J=()=>{"visible"===document.visibilityState&&H<70&&(H=Math.min(H,10),G=0),z()};document.addEventListener("visibilitychange",J);let q=e=>{e.preventDefault(),K()};function K(){C||(C=!0,o.onFail(),V())}function V(){C=!0,O&&cancelAnimationFrame(O),O=0,w.disconnect(),Y.disconnect(),window.removeEventListener("pointermove",L),document.removeEventListener("visibilitychange",J),e.removeEventListener("webglcontextlost",q),v.isContextLost()||(v.deleteBuffer(g),v.deleteBuffer(p),v.deleteProgram(s),v.deleteProgram(u))}return e.addEventListener("webglcontextlost",q),B(0),D&&(H=70),z(),{setPaused(e){(D=e)?(H=70,O&&cancelAnimationFrame(O),O=0):z()},refresh:z,dispose:V}}e.s(["createSky",0,u])}]);