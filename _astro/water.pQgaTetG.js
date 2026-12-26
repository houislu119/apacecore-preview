var e={tech:{w:1200,h:392,x0:2,x1:1198,collar:84,pad:40,top:128,seam:170,ceil:180,fin:230,floor:388,in:[96,166],out:[1034,1104],g0:160,g1:1040,n:11,finw:14},home:{w:800,h:354,x0:10,x1:790,collar:84,pad:32,top:122,seam:156,ceil:166,fin:210,floor:350,in:[82,136],out:[664,718],g0:131,g1:669,n:7,finw:14}},t=12,n=`precision highp float;
uniform sampler2D geo, flow; uniform vec2 size, res; uniform float t, fin, floorY, topY, seamY, colY, ax, ex, pitch, g0;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// 值雜訊＋解析導數（xy 為梯度，z 為值）
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.), du = 30.*f*f*(f*(f-2.)+1.);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return vec3(du*(vec2(b-a, c-a)+(a-b-c+d)*u.yx), a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y); }
vec3 surf(vec2 p){ return nd(p*vec2(.017,.026)); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 gam(vec3 c){ return pow(max(c, 0.), vec3(1./2.2)); }
// 顏色都是顯示值（sRGB）：藍 → 乾淨的淺中性色 → 橘
vec3 ramp(float x){ vec3 a = vec3(.153,.584,.788), m = vec3(.775,.82,.845), c = vec3(.925,.79,.67), b = vec3(.910,.522,.227);
  return x < .5 ? mix(a, m, smoothstep(.10,.50,x)) : x < .64 ? mix(m, c, smoothstep(.5,.64,x)) : mix(c, b, smoothstep(.64,.88,x)); }
// 溝槽底：深藍 → 深灰藍 → 深琥珀
vec3 deepRamp(float x){ vec3 a = vec3(.055,.215,.315), m = vec3(.285,.325,.355), b = vec3(.49,.270,.078); return x < .52 ? mix(a, m, smoothstep(.12,.52,x)) : mix(m, b, smoothstep(.50,.74,x)); }
float sd(vec2 p){ return (texture2D(geo, p/size).r*255.-128.)/5.; }
float brush(vec2 p){ vec2 q = vec2(p.x*.90+p.y*.44, -p.x*.44+p.y*.90); return nd(vec2(q.x*.018, q.y*1.5)).z*.6 + nd(vec2(q.x*.03+9., q.y*.8)).z*.4; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/res*size; float px = size.x/res.x;
  vec2 G = (texture2D(geo, p/size).rg*255.-128.)/5.; float s = G.x, bd = G.y;
  float wA = smoothstep(-.6*px, .6*px, s), bA = smoothstep(-.6*px, .6*px, bd);
  float X = clamp((p.x-ax)/(ex-ax), 0., 1.), dep = clamp((p.y-fin)/(floorY-fin), 0., 1.);
  float under = smoothstep(g0-70., g0+90., p.x)*(1.-smoothstep(ex+ax-g0-90., ex+ax-g0+70., p.x));   // 溝槽正上方＝1，兩側淡出

  // ---- 金屬：上層歧管較亮、微通道層較深，中間一條細接縫 ----
  float br = brush(p)-.5, up = 1.-smoothstep(-.5*px, .5*px, p.y-seamY);
  vec3 metal = mix(vec3(.205,.222,.244), vec3(.262,.281,.305), up);
  metal *= 1.+.065*br; metal *= mix(1.07, .94, smoothstep(topY, floorY, p.y));
  metal += .16*(1.-smoothstep(0., max(1.6, 1.2*px), bd));                                            // 外緣受光
  metal = mix(metal, vec3(.085,.095,.108), 1.-smoothstep(.4*px+.5, 1.1*px+.8, abs(p.y-seamY)));       // 接縫
  metal += .055*(1.-smoothstep(.3, 1.1*px+.6, abs(p.y-seamY-1.6*max(px,1.))))*(1.-up);               // 接縫下緣的亮邊
  metal += ramp(X)*.10*exp(min(s, 0.)/7.)*(1.-.75*dep);                                              // 水光映在金屬上
  metal += vec3(.13,.14,.15)*(1.-smoothstep(.2, 1.5, abs(s+.9)))*mix(1., .3, dep);
  float rise = exp(-(floorY-p.y)/52.)*under; metal += vec3(.40,.170,.045)*rise*.80;                  // 晶片的熱沿鰭片往上

  // ---- 水 ----
  vec3 col = metal;
  if (wA > 0.) {
    vec2 n = vec2(sd(p+vec2(2,0))-sd(p-vec2(2,0)), sd(p+vec2(0,2))-sd(p-vec2(0,2))); n /= max(length(n), .001);
    vec2 q = p - n*pow(clamp(1.-s/9., 0., 1.), 2.)*8.;                                                // 壁面折射
    vec2 e = texture2D(flow, p/size).rg*2.-1.004; vec2 v = e*pow(length(e)+1e-4, .5)*1.7;
    // 流場推動的細節：兩個相位輪流淡入淡出
    float P = t/4.6 + nd(p*.010).z*.7, f0 = fract(P), f1 = fract(P+.5), D = 84.;
    vec3 h = mix(surf(q - v*D*(f0-.5) + 31.*floor(P)), surf(q - v*D*(f1-.5) + 31.*floor(P+.5)+vec2(71., 13.)), abs(1.-2.*f0));
    // 一波波往右、往下沉進溝槽的柔和明暗
    float dn = max(p.y-fin, 0.), run = p.x + 1.55*dn - .35*min(p.y-fin, 0.);
    float ph = (run - t*46.)/215. + (h.z-.5)*.42 + (nd(p*vec2(.006,.011)+4.).z-.5)*.5;
    float w0 = .5+.5*cos(6.2832*ph), wv = w0*w0*(3.-2.*w0);
    // 溝槽由半深往下漸暗；中央的水沉得比壁邊深，每條溝槽略有不同
    float gi = floor((p.x-g0)/pitch), dd = dep - .13*smoothstep(0., 24., s) + .10*(hash(vec2(gi, 3.))-.5) - .02*(wv-.5) + .05;
    float fade = smoothstep(.10, 1.16, dd), lit = 1.-fade;
    float x1 = clamp(X + (h.z-.5)*.025, 0., 1.);
    vec3 base = ramp(x1), deep = deepRamp(X);
    vec2 rp = h.xy; float relief = dot(rp, vec2(-.32,-.55));
    vec3 w = base*(.865 + .135*wv + .11*relief);
    w *= 1.+.045*br;                                                                   // 透過水看到後壁
    w = mix(w, deep, fade);
    float gl = smoothstep(.34, .85, relief)*smoothstep(.55, .95, wv)*smoothstep(3., 12., s);                                    // 少量小亮點
    w += mix(vec3(1.), base, .45)*gl*.16*lit;
    w *= mix(.62, 1., smoothstep(0., 7., s));                                                         // 壁邊變暗＝有厚度
    w += base*.20*lit*smoothstep(1., 2.6, s)*(1.-smoothstep(2.6, 6., s))*(.35+.65*max(dot(n, vec2(.25,.97)), 0.)); // 壁邊的折射亮線
    w += vec3(.30,.125,.02)*smoothstep(.45,.8,X)*exp(-(floorY-p.y)/26.)*.22;                          // 右側溝槽底受熱
    col = mix(metal, w, wA);
  }
  // 鍵合面：一條細亮線
  float bl = (1.-smoothstep(.9, 1.0+1.2*px, abs(p.y-floorY)))*smoothstep(-.5, .5, texture2D(geo, vec2(p.x, floorY-6.)/size).g*51.-25.6);
  float A = max(bA, wA);
  A *= p.y < colY ? smoothstep(colY-50., colY+2., p.y) : 1.;                                          // 進出液口上方柔和淡出
  col = mix(col, vec3(.72,.80,.85), bl*.85); A = p.y > floorY ? bl : A;
  col += (hash(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor = vec4(col*A, A);
}`,r=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e});async function i(i,a){let o=e[i.dataset.water],s=document.createElement(`canvas`);s.setAttribute(`aria-hidden`,`true`);let c=s.getContext(`webgl`,{alpha:!0,antialias:!1,powerPreference:`low-power`});if(!c)return;let l=await Promise.all([r(i.dataset.geo),r(i.dataset.flow)]),u=c.createProgram();for(let[e,t]of[[c.VERTEX_SHADER,`attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`],[c.FRAGMENT_SHADER,n]]){let n=c.createShader(e);if(c.shaderSource(n,t),c.compileShader(n),!c.getShaderParameter(n,c.COMPILE_STATUS))throw Error(c.getShaderInfoLog(n)??`shader`);c.attachShader(u,n)}if(c.bindAttribLocation(u,0,`a`),c.linkProgram(u),!c.getProgramParameter(u,c.LINK_STATUS))throw Error(c.getProgramInfoLog(u)??`link`);c.useProgram(u),c.bindBuffer(c.ARRAY_BUFFER,c.createBuffer()),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW),c.enableVertexAttribArray(0),c.vertexAttribPointer(0,2,c.FLOAT,!1,0,0),c.pixelStorei(c.UNPACK_COLORSPACE_CONVERSION_WEBGL,c.NONE),l.forEach((e,t)=>{c.activeTexture(c.TEXTURE0+t),c.bindTexture(c.TEXTURE_2D,c.createTexture()),c.texImage2D(c.TEXTURE_2D,0,c.RGB,c.RGB,c.UNSIGNED_BYTE,e);for(let e of[c.TEXTURE_WRAP_S,c.TEXTURE_WRAP_T])c.texParameteri(c.TEXTURE_2D,e,c.CLAMP_TO_EDGE);for(let e of[c.TEXTURE_MIN_FILTER,c.TEXTURE_MAG_FILTER])c.texParameteri(c.TEXTURE_2D,e,c.LINEAR)});let d=e=>c.getUniformLocation(u,e);c.uniform1i(d(`geo`),0),c.uniform1i(d(`flow`),1),c.uniform2f(d(`size`),o.w,o.h);let f={fin:o.fin,floorY:o.floor,topY:o.top,seamY:o.seam,colY:o.collar,ax:o.in[0],ex:o.out[1],g0:o.g0,pitch:(o.g1-o.g0+o.finw)/o.n};for(let[e,t]of Object.entries(f))c.uniform1f(d(e),t);let p=d(`t`),m=d(`res`),h=(e,t,n)=>{(s.width!==t||s.height!==n)&&(s.width=t,s.height=n),c.viewport(0,0,t,n),c.uniform2f(m,t,n),c.uniform1f(p,e),c.drawArrays(c.TRIANGLES,0,3)},g=a?1.6:2,_=t,v=0,y=0,b=!1,x=!1,S=!1,C=0,w=0,T=e=>{y=requestAnimationFrame(T);let t=e-v;if(v=e,i.style.visibility===`hidden`)return;_+=Math.min(t,100)/1e3;let n=Math.min(devicePixelRatio||1,g),r=i.clientWidth;r&&(h(_,Math.round(r*n),Math.round(r*n*o.h/o.w)),S||(S=!0,i.append(s),i.classList.add(`live`)),t>42&&w++,++C===60&&(w>30&&(g>1?g=1:D()),C=w=0))},E=()=>{let e=b&&!document.hidden&&!x;e&&!y?(v=performance.now(),y=requestAnimationFrame(T)):!e&&y&&(cancelAnimationFrame(y),y=0)},D=()=>{x=!0,E(),s.remove(),i.classList.remove(`live`)};s.addEventListener(`webglcontextlost`,D),new IntersectionObserver(e=>{b=e[e.length-1].isIntersecting,E()},{rootMargin:`60px 0px`}).observe(i),document.addEventListener(`visibilitychange`,E)}function a(){if(matchMedia(`(prefers-reduced-motion: reduce)`).matches||!(`IntersectionObserver`in window))return;let e=matchMedia(`(max-width: 760px)`).matches;document.querySelectorAll(`[data-water]`).forEach(t=>{if(!t.offsetParent)return;let n=new IntersectionObserver(r=>{r.some(e=>e.isIntersecting)&&(n.disconnect(),i(t,e).catch(e=>console.warn(`水體動畫未啟動，維持靜態圖`,e)))},{rootMargin:`300px 0px`});n.observe(t)})}export{a as t};