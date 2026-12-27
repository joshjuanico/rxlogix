(()=>{(()=>{let y=document.querySelector("[data-field]");if(!y)return;let l=y.querySelector("canvas"),D=y.querySelector(".labels"),H=document.querySelector("[data-pause]"),bt=document.body.dataset.lang==="ja",x=matchMedia("(prefers-reduced-motion: reduce)"),yt=matchMedia("(max-width: 1080px)").matches,o=l.getContext("webgl",{antialias:!1,alpha:!0,premultipliedAlpha:!0}),ot=()=>{let t=new Image;t.src=y.dataset.still,t.alt="",y.replaceChildren(t),H.hidden=!0};if(!o)return ot();let p=yt?5200:9800,at=Math.PI*(3-Math.sqrt(5)),_=0,I=1,nt=2,M=.46,w=.62,rt=.62,xt=1700,Mt=[3600,3e3,4200,3800,3600],wt=5,st=11,T=()=>(st=st*16807%2147483647)/2147483647,u=(t,e)=>bt?e:t,it=()=>l.clientWidth/l.clientHeight>1.15;function ct(t,e,a,n,r){return Array.from({length:n},(g,f)=>{let v=1-(f+.5)/n*2,i=Math.sqrt(1-v*v),s=f*at;return[t,e,Math.cos(s)*i*a,v*a,Math.sin(s)*i*a,r(f,n)]})}function Lt(){let t=[],e=(i,s,b)=>t.push([0,0,i,s,b,s>.02?I:nt]),a=4*Math.PI*M**2,n=4*Math.PI*M*w,r=Math.round(p*n/(a+n)),g=Math.round(Math.sqrt(r*w/(Math.PI*M))),f=Math.floor(r/g);for(let i=0;i<g;i++)for(let s=0;s<f;s++){let b=(s+i%2/2)/f*2*Math.PI;e(Math.cos(b)*M,-w+(i+.5)/g*2*w,Math.sin(b)*M)}let v=p-g*f;for(let i=0;i<v;i++){let s=1-(i+.5)/v*2,b=Math.sqrt(1-s*s),P=i*at;e(Math.cos(P)*b*M,s*M+(s>0?w:-w),Math.sin(P)*b*M)}return t}function $(t,e,a){let n=Math.floor(p/t.length);return t.flatMap(([r,g],f)=>{let v=f===t.length-1?p-n*(t.length-1):n;return ct(r,g,e,v,(i,s)=>a(f,i,s))})}function At(t){let e=()=>(T()+T()+T())/1.5-1;return Array.from({length:p},()=>[e()*t,e()*.95,0,0,0,_])}let E=(t,e,a)=>Array.from({length:t},(n,r)=>[(r-(t-1)/2)*a,e]),q=(t,e,a,n)=>({x:t,y:e,text:a,large:n});function lt(){let t=it(),e=t?E(3,.02,1.05):[[-.72,.3],[.72,.3],[0,-.56]],a=t?.45:.4,n=[u("Cases","\u75C7\u4F8B"),u("Reports","\u5831\u544A"),u("Signals","\u30B7\u30B0\u30CA\u30EB")],r=t?.52:.4,g=t?.155:.135,f=[...E(4,.72,r),...E(5,.2,r),...E(4,-.32,r),[0,-.84]],v=["Case Mgmt","Triage","Gateway","Portal","Reports","Central","Quality","Publisher","Agreements","Signal","Risk","Analytics","Clinical","DataHub"],i=[0,4,9],s=t?.8:.56,b=t?.28:.21,P=[...E(4,.42,s),...E(4,-.42,s)],Pt=[u("Human<br>Health","\u30D2\u30C8\u7528<br>\u533B\u85AC\u54C1"),u("Animal<br>Health","\u52D5\u7269\u7528<br>\u533B\u85AC\u54C1"),u("Medical<br>Devices","\u533B\u7642\u6A5F\u5668"),u("Cosmeto-<br>vigilance","\u5316\u7CA7\u54C1"),u("Product<br>Safety","\u88FD\u54C1\u5B89\u5168"),u("Medical<br>Affairs","\u30E1\u30C7\u30A3\u30AB\u30EB<br>\u30A2\u30D5\u30A7\u30A2\u30FC\u30BA"),u("Medical<br>Inquiries","\u60C5\u5831\u7167\u4F1A"),u("Medication<br>Errors","\u6295\u85AC\u904E\u8AA4")];return[{dots:Lt(),labels:[]},{dots:$(e,a,(c,h,Y)=>h<Y*.16?I:_),labels:n.map((c,h)=>q(e[h][0],e[h][1]-a-.1,c,!0))},{dots:$(f,g,c=>i.includes(c)?I:c===13?nt:_),labels:v.map((c,h)=>q(f[h][0],f[h][1]-g-.035,c))},{dots:$(P,b,(c,h,Y)=>h>Y*.47&&h<Y*.53?I:_),labels:Pt.map((c,h)=>q(P[h][0],P[h][1]-b-.04,c))},{dots:ct(0,.06,.78,p,()=>_).map(c=>(Math.abs(c[3]/.78-Math.sin(c[2]*3)*.12)<.075&&(c[5]=I),c)),labels:[q(0,-.8,"PVOne.AI",!0)]},{dots:At(t?1.45:.95),labels:[]}]}let Et=`
    attribute vec2 fromCentre, toCentre;
    attribute vec3 fromLocal, toLocal;
    attribute vec3 meta; // colour before, colour after, seed
    uniform float k, time, spin, dpr, unit, push;
    uniform vec2 aspect, look, pointer, half_, tilt;
    varying vec3 colour;
    varying float alpha;

    vec3 turn(vec3 p, float a, float t) {
      p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
      return vec3(p.x * cos(t) - p.y * sin(t), p.x * sin(t) + p.y * cos(t), p.z);
    }
    vec3 facing(vec3 p, float h) {
      vec3 n = vec3(p.x, p.y - clamp(p.y, -h, h), p.z);
      return n / max(length(n), .0001);
    }
    vec3 pick(float i) {
      return i < .5 ? vec3(.655, .682, .722) : i < 1.5 ? vec3(.969, .58, .114) : vec3(.09, .098, .114);
    }

    void main() {
      float seed = meta.z;

      // the change sweeps across the field, so groups form one after another
      float lane = clamp(.5 + (toCentre.x + toLocal.x - (toCentre.y + toLocal.y) * .5) * .28, 0., 1.);
      float e = clamp((k - lane * .32 - seed * .14) / .54, 0., 1.);
      e = e * e * e * (e * (e * 6. - 15.) + 10.);

      vec3 a = turn(fromLocal, spin, tilt.x), b = turn(toLocal, spin, tilt.y);
      vec3 na = turn(facing(fromLocal, half_.x), spin, tilt.x), nb = turn(facing(toLocal, half_.y), spin, tilt.y);
      a.xy += fromCentre;
      b.xy += toCentre;

      // each dot leaves on a shallow arc and lifts towards the viewer
      vec3 p = mix(a, b, e), n = normalize(mix(na, nb, e) + vec3(0., 0., .0001));
      float lift = sin(e * 3.14159);
      vec2 way = b.xy - a.xy;
      p.xy += lift * vec2(-way.y, way.x) * (seed - .5) * .55;
      p.z += lift * .5;

      // dots make room for the pointer
      vec2 away = p.xy - pointer;
      float near = smoothstep(.42, 0., length(away));
      p.xy += away / max(length(away), .001) * near * push * .085;
      p.xy += look * (p.z * .1 + .02);
      gl_Position = vec4(p.xy * aspect * (1. + p.z * .06), 0., 1.);

      float front = smoothstep(-.75, .85, n.z), loose = 1. - step(.0002, length(toLocal)) * step(.5, e) - step(.0002, length(fromLocal)) * step(e, .5);
      front = max(front, clamp(loose, 0., 1.) * .55);

      // now and then a report asks for someone, turns orange, and is settled in green
      vec3 rest = pick(meta.y);
      float beat = fract(time * .075 + seed * 37.), chosen = step(fract(seed * 91.7), .016) * step(meta.y, .5) * step(.999, k);
      float asks = chosen * smoothstep(0., .04, beat) * smoothstep(.62, .5, beat);
      rest = mix(rest, mix(vec3(.969, .58, .114), vec3(.373, .647, .169), smoothstep(.24, .3, beat)), asks);

      float light = dot(n, normalize(vec3(-.5, .72, .62)));
      vec3 base = mix(pick(meta.x), rest, smoothstep(.35, .75, e));
      colour = base * mix(.8, 1.1, smoothstep(-.5, .9, light)) + pow(max(light, 0.), 9.) * .2;
      alpha = mix(.14, 1., front);
      gl_PointSize = unit * dpr * mix(.4, 1.06, front) * (1. + asks * .7 + lift * .15 + near * push * .25);
    }`,Rt=`
    precision mediump float;
    varying vec3 colour;
    varying float alpha;
    void main() {
      float a = smoothstep(.5, .4, length(gl_PointCoord - .5)) * alpha;
      gl_FragColor = vec4(min(colour, 1.) * a, a);
    }`;function ft(t,e){let a=o.createShader(t);if(o.shaderSource(a,e),o.compileShader(a),!o.getShaderParameter(a,o.COMPILE_STATUS))throw new Error(o.getShaderInfoLog(a));return a}let R=o.createProgram();o.attachShader(R,ft(o.VERTEX_SHADER,Et)),o.attachShader(R,ft(o.FRAGMENT_SHADER,Rt)),o.linkProgram(R),o.useProgram(R),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE_MINUS_SRC_ALPHA);let V=13,ht=new Float32Array(p*V);o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer());for(let[t,e,a]of[["fromCentre",2,0],["toCentre",2,2],["fromLocal",3,4],["toLocal",3,7],["meta",3,10]]){let n=o.getAttribLocation(R,t);o.enableVertexAttribArray(n),o.vertexAttribPointer(n,e,o.FLOAT,!1,V*4,a*4)}let kt=t=>o.getUniformLocation(R,t),d=Object.fromEntries(["k","time","spin","dpr","unit","push","aspect","look","pointer","half_","tilt"].map(t=>[t,kt(t)])),St=Float32Array.from({length:p},T),k=[...Array(p).keys()];for(let t=p-1;t>0;t--){let e=Math.floor(T()*(t+1));[k[t],k[e]]=[k[e],k[t]]}let F=lt(),m=0,O=x.matches?0:wt,L=x.matches?1:0,X=null,N=1,A=1,K=!1,z=!1,Q=!0,B=0,J=0,U=0,W=0,Z=0,S=[0,0],j=[0,0],G=[0,0];function pt(){let t=F[O].dots,e=F[m].dots;for(let a=0;a<p;a++){let n=t[O?k[a]:a],r=e[m?k[a]:a];ht.set([n[0],n[1],r[0],r[1],n[2],n[3],n[4],r[2],r[3],r[4],n[5],r[5],St[a]],a*V)}o.bufferData(o.ARRAY_BUFFER,ht,o.DYNAMIC_DRAW)}function tt(){let t=l.clientWidth,e=l.clientHeight;D.innerHTML=F[m].labels.map((a,n)=>`<span class="${a.large?"lg":""}" style="left:${t/2+a.x*A}px;top:${e/2-a.y*A}px;--i:${n}">${a.text}</span>`).join(""),D.offsetWidth,D.classList.add("in")}function et(t){let e=l.clientWidth,a=l.clientHeight;o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.uniform1f(d.k,L),o.uniform1f(d.time,x.matches?0:t/1e3),o.uniform1f(d.spin,x.matches?.6:t*26e-5),o.uniform1f(d.dpr,N),o.uniform1f(d.unit,Math.max(3.1,A/50)),o.uniform1f(d.push,W),o.uniform2f(d.aspect,A*2/e,A*2/a),o.uniform2f(d.look,S[0],S[1]),o.uniform2f(d.pointer,G[0],G[1]),o.uniform2f(d.half_,O?0:w,m?0:w),o.uniform2f(d.tilt,O?0:-rt,m?0:-rt),o.drawArrays(o.POINTS,0,p)}let mt=[...document.querySelectorAll(".eq a")],Ct=()=>mt.forEach(t=>t.classList.toggle("on",+t.dataset.form===m));function ut(t,e=performance.now()){t===m&&L>=1||(O=m,m=t,pt(),X=e,L=x.matches?1:0,D.classList.remove("in"),Ct(),x.matches?(tt(),et(0)):C())}function dt(){let t=l.clientWidth,e=l.clientHeight;N=Math.min(devicePixelRatio||1,2),l.width=t*N,l.height=e*N,o.viewport(0,0,l.width,l.height),A=it()?Math.min(e/2.12,t/3.3):Math.min(e/2.12,t/2.2),F=lt(),pt(),L>=1&&F[m].labels.length&&tt(),et(performance.now())}function gt(t){if(B=0,!Q||document.hidden)return;let e=Math.min(50,t-J);J=t,L<1?(X??=t,L=Math.min(1,(t-X)/xt),L>=1&&(tt(),U=0)):!z&&!K&&(U+=e,U>Mt[m]&&ut((m+1)%5,t)),S[0]+=(j[0]-S[0])*.06,S[1]+=(j[1]-S[1])*.06,W+=(Z-W)*.09,et(t),z&&L>=1&&W<.01||(B=requestAnimationFrame(gt))}function C(){B||x.matches||(J=performance.now(),B=requestAnimationFrame(gt))}mt.forEach(t=>{let e=()=>{K=!0,ut(+t.dataset.form)},a=()=>{K=!1,U=0};t.addEventListener("pointerenter",n=>n.pointerType==="mouse"&&e()),t.addEventListener("pointerleave",a),t.addEventListener("focus",e),t.addEventListener("blur",a)});let vt=y.parentElement;vt.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;let e=y.getBoundingClientRect(),a=t.clientX-e.left,n=t.clientY-e.top;j[0]=a/e.width-.5,j[1]=.5-n/e.height,G[0]=(a-e.width/2)/A,G[1]=(e.height/2-n)/A,Z=1,C()}),vt.addEventListener("pointerleave",()=>{Z=0}),x.matches&&(H.hidden=!0),H.addEventListener("click",()=>{z=!z,H.setAttribute("aria-pressed",z),C()}),new IntersectionObserver(([t])=>{Q=t.isIntersecting,Q&&C()}).observe(y),document.addEventListener("visibilitychange",C),new ResizeObserver(dt).observe(y),l.addEventListener("webglcontextlost",t=>{t.preventDefault(),ot()}),dt(),C()})();})();