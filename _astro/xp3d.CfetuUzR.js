import{A as e,B as t,E as n,J as r,O as i,V as a,Y as o,Z as s,_ as c,a as l,at as u,b as d,c as f,g as p,h as m,i as h,j as g,o as _,ot as v,st as y,t as b,w as x,y as S,z as ee}from"./BufferGeometryUtils.DTieEH8s.js";import{a as te,d as ne,f as re,i as ie,l as ae,s as oe,u as se}from"./kit.wFWyh0-h.js";var C=30,w=1.2,ce=.5,le=.8,T=1.1,ue=11,de=[38,150],fe=[262,150],pe=(e,t)=>new u((e-150)/10,(t-150)/10);function me(){return new o({transparent:!0,depthWrite:!1,uniforms:{uHeat:{value:1},uTime:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,fragmentShader:`
      uniform float uHeat; uniform float uTime; varying vec2 vUv;
      float g(vec2 p, vec2 c, float s) { vec2 d = p - c; return exp(-dot(d, d) / (2.0 * s * s)); }
      void main() {
        vec2 p = vUv;
        float t = 0.0;
        // 運算核心群（四個）＋ 次要熱源，彼此分開但有擴散
        t += 0.95 * g(p, vec2(0.36, 0.40), 0.075);
        t += 1.00 * g(p, vec2(0.64, 0.40), 0.075);
        t += 0.90 * g(p, vec2(0.36, 0.62), 0.075);
        t += 0.92 * g(p, vec2(0.64, 0.62), 0.075);
        t += 0.45 * g(p, vec2(0.50, 0.82), 0.06);
        t += 0.30 * g(p, vec2(0.50, 0.51), 0.22);
        t += 0.015 * sin(uTime * 1.3 + p.x * 9.0) * sin(p.y * 7.0);
        t = clamp(t, 0.0, 1.15);
        float k = clamp(t * 0.85, 0.0, 1.0);
        // 熱：深 → 暗橘 → 橘 → 淡黃
        vec3 c0 = vec3(0.010, 0.011, 0.013);
        // 低飽和的熱色階：避免「電爐」感
        vec3 c1 = vec3(0.09, 0.045, 0.03);
        vec3 c2 = vec3(0.30, 0.15, 0.08);
        vec3 c3 = vec3(0.50, 0.34, 0.24);
        vec3 hot = k < 0.4 ? mix(c0, c1, k / 0.4) : (k < 0.75 ? mix(c1, c2, (k - 0.4) / 0.35) : mix(c2, c3, (k - 0.75) / 0.25));
        // 冷：晶片原本的表面，只留一層很淡的藍
        vec3 col = mix(vec3(0.06, 0.24, 0.38), hot, uHeat);
        // 等溫線：極細的工程分析圖語言
        float iso = abs(fract(k * 7.0) - 0.5);
        float line = 1.0 - smoothstep(0.0, 0.035, iso);
        col += line * 0.09 * uHeat * step(0.08, k);
        // 邊緣淡出
        float edge = smoothstep(0.0, 0.04, p.x) * smoothstep(1.0, 0.96, p.x) * smoothstep(0.0, 0.04, p.y) * smoothstep(1.0, 0.96, p.y);
        gl_FragColor = vec4(col, edge * mix(0.2 * smoothstep(0.0, 0.7, k), smoothstep(0.02, 0.42, k), uHeat));
        #include <colorspace_fragment>
      }
    `})}var he=13206852;function ge(e,t,n,r=e){return new o({transparent:!0,depthWrite:!1,side:2,uniforms:{uTime:{value:0},uOpacity:{value:0},uColor:{value:new f(e)},uColor2:{value:new f(r)},uSpeed:{value:t},uDensity:{value:n}},vertexShader:`
      attribute float aDist; attribute float aT; varying float vDist; varying float vAcross; varying float vT;
      void main() { vDist = aDist; vT = aT; vAcross = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,fragmentShader:`
      uniform float uTime; uniform float uOpacity; uniform vec3 uColor; uniform vec3 uColor2; uniform float uSpeed; uniform float uDensity;
      varying float vDist; varying float vAcross; varying float vT;
      void main() {
        float s = fract(vDist * uDensity - uTime * uSpeed);
        // 粒子：前端銳利、尾巴漸淡
        float head = smoothstep(0.0, 0.04, s) * (1.0 - smoothstep(0.04, 0.42, s));
        float across = 1.0 - abs(vAcross * 2.0 - 1.0);
        float a = min(1.0, 0.62 + 0.6 * head) * smoothstep(0.0, 0.5, across) * uOpacity;
        vec3 base = mix(uColor, uColor2, smoothstep(0.0, 1.0, vT));
        vec3 col = mix(base, vec3(1.0), head * 0.22);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }
    `})}function _e(e,t){let n=[],r=[],i=[],a=[],o=[],s=0;e.forEach(e=>{let c=0;for(let t=1;t<e.length;t++)c+=e[t].distanceTo(e[t-1]);let l=Math.random()*20,u=l;for(let d=1;d<e.length;d++){let f=e[d-1],p=e[d],m=p.clone().sub(f),h=m.length();if(h<1e-4)continue;m.normalize();let g=new v(-m.z,0,m.x).normalize().multiplyScalar(t/2),_=[f.clone().add(g),f.clone().sub(g),p.clone().add(g),p.clone().sub(g)];for(let e of _)n.push(e.x,e.y,e.z);r.push(0,0,0,1,1,0,1,1),i.push(u,u,u+h,u+h);let y=(u-l)/(c||1),b=(u+h-l)/(c||1);a.push(y,y,b,b),o.push(s,s+1,s+2,s+2,s+1,s+3),s+=4,u+=h}});let l=new _;return l.setAttribute(`position`,new c(n,3)),l.setAttribute(`uv`,new c(r,2)),l.setAttribute(`aDist`,new c(i,1)),l.setAttribute(`aT`,new c(a,1)),l.setIndex(o),l}function ve(e,t){let n=11.2,r=[];for(let i=0;i<=120;i++){let a=-11.2+2*n*i/120,o=Math.min(1,(n-Math.abs(a))/6);r.push(new v(a,t,e*(.04+.96*o*o*(3-2*o))))}return r}function E(u,E,D,O,ye){let k=ie(u,`xp3d-canvas`),A=new r,j=new t(22,1,10,400);te(A,k,26);let M=oe(),be=M.top,xe=M.mid,Se=M.die,N=new e(new a(60,60),new o({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        varying vec2 vP;
        void main() {
          vec2 q = abs(vP) - vec2(${(C/2-4).toFixed(1)});
          float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
          float a = 1.0 - smoothstep(-2.0, 11.0, d);
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.42 * a * a);
        }
      `}));N.rotation.x=-Math.PI/2,A.add(N);let P=new S,F=new e(new h(C,w,C),Se);F.castShadow=F.receiveShadow=!0,P.add(F);let I=me(),L=new e(new a(29,29),I);L.rotation.x=-Math.PI/2,L.position.y=.612,L.renderOrder=2,P.add(L),A.add(P);let R=new S,z=[],Ce=new h(C,ce,C);Ce.translate(0,ce/2,0),z.push(Ce);for(let e=-14;e<=14.000001;e+=1.16){let t=new h(.3,le,28);t.translate(e,.9,0),z.push(t)}for(let[e,t,n,r]of[[C,1,0,-14.5],[C,1,0,C/2-.5],[1,C,-14.5,0],[1,C,C/2-.5,0]]){let i=new h(e,le,t);i.translate(n,.9,r),z.push(i)}let B=new e(b(z),xe);B.castShadow=B.receiveShadow=!0,R.add(B);let we=new g({vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1}),V=new a(27.8,27.8,12,1);{let e=new f(2594249),t=new f(he),n=new f,r=V.attributes.position,a=[];for(let o=0;o<r.count;o++)n.lerpColors(e,t,i.smoothstep(r.getX(o),-4,13)),a.push(n.r,n.g,n.b);V.setAttribute(`color`,new c(a,3))}let Te=new e(V,we);Te.rotation.x=-Math.PI/2,Te.position.y=.51,R.add(Te);let Ee=ge(2594249,.5,.16,he),De=Array.from({length:6},(e,t)=>ve(-11.5+t*4.6,1.3+.1)),Oe=new e(_e(De,.34),Ee);Oe.renderOrder=3,R.add(Oe),A.add(R);let H=new S,U=new s;U.moveTo(-15,-15),U.lineTo(C/2,-15),U.lineTo(C/2,C/2),U.lineTo(-15,C/2),U.closePath();let ke=(e,t)=>{let n=pe(e,t),r=new ee;return r.absarc(n.x,-n.y,1.5,0,Math.PI*2,!0),r};U.holes.push(ke(de[0],de[1]),ke(fe[0],fe[1]));let Ae=new p(U,{depth:T,bevelEnabled:!0,bevelThickness:.06,bevelSize:.06,bevelSegments:2,curveSegments:40});Ae.rotateX(-Math.PI/2);let je=new e(Ae,be);je.castShadow=je.receiveShadow=!0,H.add(je),A.add(H);let Me=new x({color:10726324,transparent:!0,opacity:.28,toneMapped:!1});for(let[e,t]of[[P,F.geometry],[H,Ae]]){let r=new n(new m(t,30),Me);e===P&&r.position.copy(F.position),e.add(r)}{let e=new h(C,1.3,C);e.translate(0,1.3/2,0),R.add(new n(new m(e),Me))}let Ne=(e=>(e.depthTest=!1,e.transparent=!0,e.toneMapped=!1,e))(new x({color:10726324,opacity:0})),Pe=new _;Pe.setAttribute(`position`,new l(new Float32Array(18),3));let Fe=new n(Pe,Ne);Fe.renderOrder=11,A.add(Fe);let Ie=new y(1,1,{type:d,samples:4}),W=new re(k,Ie);W.addPass(new ne(A,j));let Le=new se(A,j,1,1);Le.blendIntensity=.9,Le.updateGtaoMaterial({radius:.9,thickness:1.2,scale:1,samples:12}),W.addPass(Le),W.addPass(new ae);let G=1,K=1,Re=()=>{let e=u.getBoundingClientRect();G=Math.max(1,e.width),K=Math.max(1,e.height),k.setSize(G,K,!1),W.setSize(G,K),j.aspect=G/K,j.setViewOffset(G,K,G*.06,0,G,K),j.updateProjectionMatrix()};Re();let ze=new ResizeObserver(Re);ze.observe(u);let q={cam:0,sep:0,push:0,dof:0,ch:0,flow:0,heat:1,lbl:0,dim:1,step:0},J=i.lerp,Be=new v,Y=new v,X=new v,Ve=new v,He=new v,Ue=[[-15,-15],[C/2,-15],[C/2,C/2],[-15,C/2]],Z=e=>(Y.copy(e).project(j),[(Y.x*.5+.5)*G,(-Y.y*.5+.5)*K]);function We(e,t,n,r){let i=-1/0,a=0,o=0;for(let[e,r]of Ue){let[s,c]=Z(new v(e+t.position.x,t.position.y+n,r+t.position.z));s>i&&(i=s,a=s,o=c)}let s=e.offsetWidth||160,c=Math.min(a+14,G-s-8);e.style.transform=`translate(${c}px, ${o-10}px)`,e.style.opacity=String(q.lbl*(r?1:.62)),e.classList.toggle(`is-active`,r)}let Q=!0,$=0,Ge=!1,Ke=performance.now(),qe=Pe.attributes.position,Je=()=>{if($=0,!Q)return;let e=(performance.now()-Ke)/1e3,t=q.sep,n=i.degToRad(J(-30,34,q.cam)),r=Math.sin(n),a=Math.cos(n);P.position.set(r*7*t,-9*t,a*7*t),N.position.y=P.position.y-w/2-.02,N.position.x=P.position.x-a*2.5+r*1.5,N.position.z=P.position.z+r*2.5+a*1.5,F.position.y=0,R.position.y=.61,H.position.set(-r*7*t,R.position.y+ce+le+.01+ue*t,-a*7*t);let o=H.position.y+T,s=P.position.y-w/2,c=i.degToRad(J(26,36,q.cam)+q.push*6),l=i.degToRad(J(-30,34,q.cam));X.set(Math.cos(c)*Math.sin(l),Math.sin(c),Math.cos(c)*Math.cos(l)),Ve.set(Math.cos(l),0,-Math.sin(l)),He.crossVectors(X,Ve);let u=Math.tan(i.degToRad(j.fov)/2),d=u*J(.86,.93,q.push),f=G/K*u*.72,p=-1/0,m=-1/0,h=0;for(let[e,t,n]of[[P,-1.2/2,w/2],[R,0,1.3],[H,0,T]])for(let[r,i]of Ue)for(let a of[t,n]){Y.set(r,a,i).add(e.position);let t=Y.dot(X),n=Y.dot(He);p=Math.max(p,n+d*t),m=Math.max(m,-n+d*t),h=Math.max(h,t+Math.abs(Y.dot(Ve))/f)}let g=Math.max(J(98,70,t),(p+m)/(2*d),h);Be.copy(He).multiplyScalar((p-m)/2),j.position.copy(Be).addScaledVector(X,g),j.lookAt(Be),we.opacity=q.ch*.32,Ee.uniforms.uOpacity.value=q.flow,Ee.uniforms.uTime.value=e,I.uniforms.uHeat.value=q.heat,I.uniforms.uTime.value=e;let _=17.2,y=C/2,b=s,x=o,S=[_,b,y,_,x,y,16.4,b,y,18,b,y,16.4,x,y,18,x,y];for(let e=0;e<S.length;e++)qe.array[e]=S[e];qe.needsUpdate=!0,Ne.opacity=q.dim*.9,W.render(),We(E[0],H,T,q.step===0),We(E[1],R,1.3,q.step===1),We(E[2],P,w/2,q.step===2);for(let[e,[t,n]]of[de,fe].entries()){let r=pe(t,n),i=H.position.y+T,[a,o]=Z(new v(r.x+H.position.x,i,r.y+H.position.z)),s=Ue.map(([e,t])=>Z(new v(e+H.position.x,i,t+H.position.z))),c=o;s.forEach((e,t)=>{let n=s[(t+1)%4];(e[0]-a)*(n[0]-a)<0&&(c=Math.min(c,e[1]+(n[1]-e[1])*(a-e[0])/(n[0]-e[0])))});let l=c-34;D[e].style.transform=`translate(${a-D[e].offsetWidth/2}px, ${l}px)`,D[e].style.setProperty(`--lead`,`${Math.max(0,o-l-24)}px`),D[e].style.opacity=String(q.lbl)}if(O){let[e,t]=Z(new v(18.4,(b+x)/2,y));O.style.transform=`translate(${e+6}px, ${t-9}px)`,O.style.opacity=String(q.dim)}Ge||(Ge=!0,ye()),$=requestAnimationFrame(Je)},Ye=()=>{$||=requestAnimationFrame(Je)},Xe=new IntersectionObserver(([e])=>{Q=e.isIntersecting,Q&&Ye()});return Xe.observe(u),Ye(),{state:q,destroy:()=>{Xe.disconnect(),ze.disconnect(),$&&cancelAnimationFrame($),W.dispose(),k.dispose()}}}export{E as createXp3D};