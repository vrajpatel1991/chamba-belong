/* Depth stage: moves a camera through a real photograph using its depth map, with mist and snow placed behind near objects. */
window.Stage = (() => {
  const FS = `precision highp float;
uniform sampler2D A,B,dA,dB;uniform vec2 R,sA,sB,fA,fB,M;uniform float mixv,T,pA,pB,mist,snow,ember,shade,amp;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 cov(vec2 u,vec2 s,vec2 f){float r=R.x/R.y,q=s.x/s.y;vec2 k=r>q?vec2(1.,q/r):vec2(r/q,1.);return f+(u-.5)*k+ (vec2(.5)-f)*k*0.;}
vec3 smp(sampler2D t,sampler2D dt,vec2 u,vec2 s,vec2 f,float p,out float d){
  float r=R.x/R.y,q=s.x/s.y;vec2 k=r>q?vec2(1.,q/r):vec2(r/q,1.);
  vec2 c=mix(k*.5,1.-k*.5,f);vec2 b=c+(u-.5)*k*.93;vec2 x=b;d=.5;
  for(int i=0;i<6;i++){d=texture2D(dt,x).r;
    vec2 o=M*k*(d-.35)*.030*amp; x=c+(u-.5)*k*(.93-p*(.03+.15*d)*amp)-o;x=clamp(x,.002,.998);}
  return texture2D(t,x).rgb;}
float sn(vec2 u,float sc,float sp){u*=sc;u.y+=T*sp;u.x+=sin(T*.4+u.y*.6)*.35;vec2 i=floor(u),f=fract(u)-.5;vec2 o=vec2(h(i),h(i+9.))-.5;float r=.03+.05*h(i+3.);return smoothstep(r,0.,length(f-o*.7))*step(.45,h(i+5.));}
void main(){vec2 u=v;float a,b;vec3 ca=smp(A,dA,u,sA,fA,pA,a),cb=smp(B,dB,u,sB,fB,pB,b);
  float w=fb(u*vec2(R.x/R.y,1.)*3.+T*.03);
  float th=a*.55+w*.45;float m=smoothstep(th-.16,th+.16,mixv*1.36-.18);m=mixv<=0.?0.:mixv>=1.?1.:m;
  vec3 c=mix(ca,cb,m);float d=mix(a,b,m);
  float edge=m*(1.-m)*4.;
  vec2 fu=vec2(u.x*R.x/R.y,u.y);float fog=fb(fu*vec2(1.6,3.2)+vec2(T*.035,-T*.006)+fb(fu*2.+T*.02));
  float band=smoothstep(.95,.25,u.y)*smoothstep(-.1,.25,u.y);
  float far=1.-smoothstep(.04,.75,d);
  c=mix(c,vec3(.86,.89,.90)*(.55+.45*dot(c,vec3(.33))+.1),clamp(smoothstep(.42,.85,fog)*far*band*mist+edge*.34*fog,0.,.8));
  if(snow>0.){vec2 q=vec2(u.x*R.x/R.y,u.y);float s=sn(q,9.,.55)*.9+sn(q+3.,16.,.9)*.6*far+sn(q+7.,28.,1.2)*.45*far;c+=s*snow*.8;}
  if(ember>0.){vec2 q=vec2(u.x*R.x/R.y,u.y);float s=sn(vec2(q.x,-q.y)+2.,12.,.5)+sn(vec2(q.x,-q.y)+5.,20.,.8)*.6;c+=s*ember*vec3(1.,.55,.18)*.7*smoothstep(.9,.1,u.y);}
  float g=smoothstep(.75,0.,u.y)*.62+smoothstep(.75,1.,u.y)*.28;g=max(g,smoothstep(.8,0.,u.x)*.35*smoothstep(1.,.2,u.y));
  c*=1.-g*shade;c*=1.-.28*pow(length((u-.5)*vec2(1.,.9)),2.)*1.6;
  c+=(h(u*R+fract(T))-.5)*.022;gl_FragColor=vec4(c,1.);}`;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

  function create(canvas, scenes, { reduced = false } = {}) {
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__CAPTURE });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); } catch (e) { console.error(e); return null; }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['A','B','dA','dB','R','sA','sB','fA','fB','M','mixv','T','pA','pB','mist','snow','ember','shade','amp'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const tex = img => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    // small: render cap for phones; lowres: use the 1100px photos only where the canvas is too small to need more
    const small = Math.min(screen.width, screen.height) < 600, lowres = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 1.5) < 1100;
    const st = scenes.map(() => null), pending = [];
    const need = i => { if (i < 0 || i >= scenes.length) return; return pending[i] ||= Promise.all([load(`img/${scenes[i].img}${lowres ? '-s' : ''}.webp?v=e6c8418`), load(`img/${scenes[i].img}-d.webp?v=e6c8418`)]).then(([a, d]) => { st[i] = { t: tex(a), d: tex(d), s: [a.naturalWidth, a.naturalHeight] }; }).catch(() => { pending[i] = null; }); };
    let m = [0, 0], mt = [0, 0], shown = -1;
    addEventListener('pointermove', e => { mt = [(e.clientX / innerWidth - .5) * 2, (.5 - e.clientY / innerHeight) * 2]; }, { passive: true });
    const lerp = (a, b, t) => a + (b - a) * t;
    function draw(pos, time) {
      const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75), w = Math.round(canvas.clientWidth * dpr), hh = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; gl.viewport(0, 0, w, hh); }
      const N = scenes.length, p = Math.max(0, Math.min(N - 1e-4, pos)), i = Math.floor(p), f = p - i;
      need(i); need(i + 1); if (f > .4) need(i + 2);
      // free photos far from the current scene so phones keep GPU memory low
      st.forEach((s, k) => { if (s && k !== shown && (k < i - 1 || k > i + 2)) { gl.deleteTexture(s.t); gl.deleteTexture(s.d); st[k] = null; pending[k] = null; } });
      const a = st[i] || st[shown]; if (!a) return false; if (st[i]) shown = i;
      const j = Math.min(N - 1, i + 1), bR = st[j] && st[i] ? st[j] : a;
      const x = i < N - 1 && st[j] && st[i] ? Math.max(0, Math.min(1, (f - .68) / .32)) : 0;
      m = m.map((q, k) => q + (mt[k] - q) * .045);
      const idle = reduced ? [0, 0] : [Math.sin(time * .23) * .55, Math.cos(time * .19) * .3];
      const A = scenes[i], B = scenes[j], k = (key, d) => lerp(A[key] ?? d, B[key] ?? d, x);
      [[0, a.t, 'A'], [1, bR.t, 'B'], [2, a.d, 'dA'], [3, bR.d, 'dB']].forEach(([n, t, u]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U[u], n); });
      gl.uniform2f(U.R, w, hh); gl.uniform2fv(U.sA, a.s); gl.uniform2fv(U.sB, bR.s);
      gl.uniform2fv(U.fA, A.f || [.5, .5]); gl.uniform2fv(U.fB, B.f || [.5, .5]);
      gl.uniform2f(U.M, reduced ? 0 : m[0] + idle[0], reduced ? 0 : m[1] + idle[1]);
      gl.uniform1f(U.mixv, x); gl.uniform1f(U.T, reduced ? 12 : time); gl.uniform1f(U.pA, reduced ? 0 : f + .12); gl.uniform1f(U.pB, reduced ? 0 : x * .12);
      gl.uniform1f(U.mist, k('mist', .35)); gl.uniform1f(U.snow, reduced ? 0 : k('snow', 0)); gl.uniform1f(U.ember, reduced ? 0 : k('ember', 0)); gl.uniform1f(U.shade, k('shade', 1)); gl.uniform1f(U.amp, A.amp ?? 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.classList.add('lost'); });
    return { draw, need, setPointer(x, y) { mt = [x, y]; } };
  }
  return { create };
})();
