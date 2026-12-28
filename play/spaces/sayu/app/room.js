/* 전시실: 흙벽과 빛 띠, 참나무 마루, 천장 봉 21,000개, 떠 있는 타원 전시대, 진입 복도
   박물관이 보도자료로 낸 건축사무소 사진(2021)을 보고 맞췄다 */
{
const T=THREE, D=SAYU_ROOM, V=(x,y,z)=>new T.Vector3(x,y,z);
const S=window.SAYU={U:{uT:{value:0},uTw:{value:1}}}, U=S.U;
S.floorY=(x,z)=>x>7.05&&z<D.zr?0:D.k*Math.min(D.zr,Math.max(0,D.zr-z));
S.topY=z=>D.top[0]+D.top[1]*z;                              // 벽 윗선. 불상 쪽으로 낮아진다
S.PLAT={x:0,z:.15,a:3.45,b:2.25,h:.4,m:.75};                 // 타원 전시대 (사진에서 잰 비례)
S.PLACE=[{x:-1.38,z:.45,r:.325,top:1.28,yaw:.17},{x:1.4,z:-.08,r:.325,top:1.28,yaw:-.15}]; // 왼쪽 본관2789가 조금 앞, 오른쪽 덕수3312
const un=s=>{ const b=atob(s),a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }; S.un=un;
S.img=k=>new Promise((ok,no)=>{ const e=document.createElement('script'); e.src='data/'+k+'.img.js?v=5'; e.onerror=()=>no(new Error(k)); e.onload=()=>{ const u=URL.createObjectURL(new Blob([un(SAYU_IMG[k])],{type:'image/jpeg'})); delete SAYU_IMG[k]; new T.TextureLoader().load(u,t=>{ URL.revokeObjectURL(u); ok(t); },undefined,no); }; document.head.append(e); });
const lm=o=>{ const t=new T.DataTexture(un(o.lm),o.w,o.h,T.RGBAFormat); t.magFilter=t.minFilter=T.LinearFilter; t.needsUpdate=true; return t; };
const HASH=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
S.HASH=HASH;
/* 삼각형 묶음 하나로 모으기: 상자, 띠처럼 단색으로 끝나는 부재들 */
const bag=()=>({p:[],c:[],i:[]}), quad=(b,a,c,d,e,col,col2)=>{ const n=b.p.length/3; b.p.push(...a,...c,...d,...e); for(const k of [col,col,col2||col,col2||col]) b.c.push(...k); b.i.push(n,n+1,n+2,n,n+2,n+3); };
const bagMesh=b=>{ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(b.p,3)); g.setAttribute('color',new T.Float32BufferAttribute(b.c,3)); g.setIndex(b.i); const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})); m.frustumCulled=false; return m; };
S.build=async(scene,R)=>{
  const [earth,wood]=await Promise.all([S.img('earth'),S.img('wood')]); for(const t of [earth,wood]){ t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; }
  const P=S.PLAT,NP=12,ra=P.a+.33,rb=P.b+.33,fyP=S.floorY(0,P.z);
  const vs=`attribute vec2 luv;attribute vec4 ea;varying vec2 vL,vP;varying vec4 vE;varying float vD;varying vec3 vW;void main(){vL=luv;vP=uv;vE=ea;vW=position;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`;
  const hd=`uniform sampler2D lm,tx;varying vec2 vL,vP;varying vec4 vE;varying float vD;varying vec3 vW;${HASH}`;
  /* 벽: 해남 붉은 흙에 계피와 편백을 섞어 흙손으로 바른 면. 위쪽 틈에서 빛이 내려온다. ea=(흙/숯, 빛 띠 세기, 윗선까지, 바탕빛) */
  const wallM=l=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lm:{value:l},tx:{value:earth}},vertexShader:vs,fragmentShader:hd+`
  void main(){ vec3 L=texture2D(lm,vL).rgb; L=L*L*4.*vE.w; float d=max(vE.z,0.); vec2 p=vP/3.2, q=vec2(-vP.x,vP.y)/2.17+.37; float e=.0013;
    vec3 a=texture2D(tx,p).rgb,b=texture2D(tx,q).rgb; float mx=smoothstep(.35,.65,ns(vP*.8+3.));
    float dy=mix(texture2D(tx,p+vec2(0,e)).r-texture2D(tx,p-vec2(0,e)).r,texture2D(tx,q+vec2(0,e)).r-texture2D(tx,q-vec2(0,e)).r,mx);
    float dx=mix(texture2D(tx,p+vec2(e,0)).r-texture2D(tx,p-vec2(e,0)).r,texture2D(tx,q+vec2(e,0)).r-texture2D(tx,q-vec2(e,0)).r,mx);
    float graze=vE.y*exp(-d/1.1), rel=clamp(1.+(dy*(1.5+3.2*graze)+dx*.7)/(1.+vD*.07),.45,1.8);
    float tone=mix(a.g,b.g,mx)-.5, big=fb(vP*vec2(.22,.75)+7.)-.48;                       // 옆으로 길게 번진 얼룩
    float pool=.86+.30*ns(vec2(vP.x*1.35,3.))*exp(-d*.5)+.08*ns(vec2(vP.x*5.,9.));        // 등마다 조금씩 다른 세기
    L+=vE.y*pool*(vec3(1.,.70,.38)*2.7*exp(-d/.12)+vec3(1.,.66,.35)*1.28*exp(-d/.92));
    vec3 soil=mix(vec3(.44,.135,.052),vec3(.50,.20,.088),clamp(.5+tone*.9+big*1.1,0.,1.)); soil*=1.+tone*.42+big*.5; soil=mix(soil,vec3(.55,.32,.17),max(a.b,b.b)*.14);
    vec3 coal=vec3(.052,.050,.050)*(1.+tone*.9+big*1.5);
    vec3 c=mix(coal,soil,smoothstep(0.,1.,vE.x))*rel*L; c+=(h1(gl_FragCoord.xy)-.5)*.0012; gl_FragColor=vec4(max(c,0.),1.); }`});
  const trim=bag(), BLACK=[.004,.0035,.003];
  for(const w of D.walls){ const n=w.p.length,pos=[],luv=[],uv=[],ea=[],ix=[],m=8,M0=lm(w); let pv=null;
    for(let i=0;i<n;i++){ const [x,z,e,le,cv,nx,nz]=w.p[i],u=w.len*i/(n-1),f=S.floorY(x-nx*.3,z),tp=S.topY(z),lit=x>7.24&&z<15&&nx>0, y0=f+(lit?.17:.115);
      for(let j=0;j<=m;j++){ const h=y0+(tp-y0)*j/m,o=(h-f)*D.lean*le; pos.push(x-nx*o,h,z-nz*o); luv.push(i/(n-1),(h-f)/(tp-f)); uv.push(u,h); ea.push(e,cv,tp-h,1); if(i&&j){ const a=i*(m+1)+j; ix.push(a,a-1,a-m-2,a,a-m-2,a-m-1); } }
      // 밑단: 전시실은 움푹한 검은 걸레받이, 복도 안쪽은 따뜻한 빛이 새는 틈
      const k=lit?[.62,.36,.155]:BLACK,k2=lit?[1.5,.92,.42]:BLACK, ot=(tp-f)*D.lean*le, r={x,z,nx,nz,f,y0,tp,cv,k,k2,wx:x-nx*ot,wz:z-nz*ot,lit}, at=(q,dn,y,top)=>[(top?q.wx:q.x)+q.nx*dn,y,(top?q.wz:q.z)+q.nz*dn];
      if(pv){ const a=pv; quad(trim,at(a,-.035,a.f-.02),at(r,-.035,r.f-.02),at(r,-.035,r.y0),at(a,-.035,a.y0),k2,k); quad(trim,at(a,-.035,a.y0),at(r,-.035,r.y0),at(r,0,r.y0),at(a,0,a.y0),lit?[.3,.17,.07]:BLACK);
        // 윗단: 벽과 천장 사이 틈, 빛나는 줄, 그 앞을 가리는 어두운 금속 띠
        const g=(a.cv+r.cv)/2; if(g>.04){ const G=[3.4*g,2.5*g,1.5*g],F=[.085*g,.045*g,.02*g]; quad(trim,at(a,0,a.tp,1),at(r,0,r.tp,1),at(r,.13,r.tp+.035,1),at(a,.13,a.tp+.035,1),G);
          quad(trim,at(a,.13,a.tp-.028,1),at(r,.13,r.tp-.028,1),at(r,.13,r.tp+.12,1),at(a,.13,a.tp+.12,1),F,BLACK); quad(trim,at(a,.13,a.tp-.028,1),at(r,.13,r.tp-.028,1),at(r,.145,r.tp-.028,1),at(a,.145,a.tp-.028,1),[.5*g,.33*g,.17*g]); quad(trim,at(a,.145,a.tp-.028,1),at(r,.145,r.tp-.028,1),at(r,.145,r.tp+.12,1),at(a,.145,a.tp+.12,1),BLACK); }
        else quad(trim,at(a,0,a.tp,1),at(r,0,r.tp,1),at(r,0,r.tp+.5,1),at(a,0,a.tp+.5,1),BLACK); }
      pv=r; }
    const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.Float32BufferAttribute(v,s)); A('position',pos,3);A('luv',luv,2);A('uv',uv,2);A('ea',ea,4); g.setIndex(ix); const M=new T.Mesh(g,wallM(M0)); M.frustumCulled=false; scene.add(M); }
  /* 복도에서 전시실로 들어가는 문틀 */
  { const one=new T.DataTexture(new Uint8Array([44,30,22,255]),1,1,T.RGBAFormat); one.needsUpdate=true; const Y=2.62,za=15.6,zb=18.2,x0=6.5,x1=7.12,tp=S.topY(17),pos=[],uv=[],ea=[],luv=[],ix=[];
    const face=(a,b,c,d,ua,e,cv,k)=>{ const n=pos.length/3; [a,b,c,d].forEach(q=>{ pos.push(...q); uv.push(q[ua]+20,q[ua===1?0:1]); luv.push(.5,.5); ea.push(e,cv,tp-q[1],k); }); ix.push(n,n+1,n+2,n,n+2,n+3); };
    face([x0,Y,za],[x0,Y,zb],[x0,tp,zb],[x0,tp,za],2,1,1,1); face([x1,Y,zb],[x1,Y,za],[x1,tp+.4,za],[x1,tp+.4,zb],2,0,0,1); face([x0,Y,za],[x1,Y,za],[x1,Y,zb],[x0,Y,zb],2,1,0,.8);
    const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.Float32BufferAttribute(v,s)); A('position',pos,3);A('luv',luv,2);A('uv',uv,2);A('ea',ea,4); g.setIndex(ix); scene.add(new T.Mesh(g,wallM(one)));
    quad(trim,[x0,tp,za],[x0,tp,zb],[x0-.13,tp+.035,zb],[x0-.13,tp+.035,za],[3.4,2.5,1.5]); quad(trim,[x0-.13,tp-.028,za],[x0-.13,tp-.028,zb],[x0-.13,tp+.12,zb],[x0-.13,tp+.12,za],[.085,.045,.02],BLACK); }
  /* 나가는 문: 어두운 문틀 너머 밝은 석회암 로비 */
  { const x=-13.05,y0=S.floorY(-13,16.2),K=[.012,.009,.007]; quad(trim,[x,y0-.1,14.6],[x,y0-.1,15.45],[x,4.4,15.45],[x,4.4,14.6],K); quad(trim,[x,y0-.1,17.05],[x,y0-.1,18],[x,4.4,18],[x,4.4,17.05],K); quad(trim,[x,2.35,15.45],[x,2.35,17.05],[x,4.4,17.05],[x,4.4,15.45],K); quad(trim,[x,2.35,15.45],[x,2.35,17.05],[x-.5,2.35,17.05],[x-.5,2.35,15.45],[.1,.075,.05]);
    const m=new T.Mesh(new T.PlaneGeometry(5,3.4),new T.ShaderMaterial({vertexShader:`varying vec2 vU;void main(){vU=uv*vec2(5.,3.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vU;${HASH}void main(){ vec2 p=vU; float fl=smoothstep(.76,.74,p.y); vec2 b=mix(p/vec2(1.2,.6),vec2(p.x*(1.+.6*(.75-p.y)),p.y*3.),fl); b.x+=.5*mod(floor(b.y),2.); vec2 f=fract(b); float j=smoothstep(0.,.012,min(min(f.x,1.-f.x)*1.2,min(f.y,1.-f.y)*.6)); float t=fb(p*vec2(1.5,9.)+h1(floor(b))*9.); vec3 c=vec3(.62,.50,.34)*(.75+.35*t+.12*h1(floor(b)))*mix(.7,1.,j)*mix(1.,1.25,fl); gl_FragColor=vec4(c*.30*vec3(1.,.93,.80),1.); }`})); m.position.set(-15,1.72+y0-.75,16.2); m.rotation.y=Math.PI/2; scene.add(m); }
  /* 바닥: 길이가 제각각인 참나무 널. 불상 쪽으로 1도 오른다 */
  const [x0,x1]=D.fx,[z0,z1]=D.fz,floorM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lm:{value:lm(D.floor)},tx:{value:earth},wd:{value:wood},cam:{value:V(0,0,0)}},vertexShader:vs,fragmentShader:hd+`uniform vec3 cam;uniform sampler2D wd;
  void main(){ vec3 L=texture2D(lm,vL).rgb; L=L*L*4.; const float W=.185; float r=floor(vP.x/W),o=h1(vec2(r,1.7)),len=1.5+1.0*h1(vec2(r,5.1)),k=vP.y/len+o*7.,s=floor(k),id=h1(vec2(r*.731+.13,s*.377)); vec2 f=vec2(fract(vP.x/W),fract(k));
    vec2 g=vec2((vP.x-r*W)/.75+floor(id*4.)*.25+id*.03,vP.y/2.+id*13.7),gx=dFdx(vP)*vec2(1.333,.5),gy=dFdy(vP)*vec2(1.333,.5); vec3 w=textureGrad(wd,g,gx,gy).rgb;
    float px=fwidth(vP.x)/W+.004, ja=min(f.x,1.-f.x), jb=min(f.y,1.-f.y)*len/W, seam=(1.-smoothstep(.006,.016+px,ja))/(1.+px*26.)+(1.-smoothstep(.006,.014+px,jb))/(1.+px*26.);
    vec3 c=mix(vec3(.050,.027,.016),vec3(.205,.118,.066),clamp(w.g*1.35-.12,0.,1.))*(.52+.80*id)*mix(vec3(1.),vec3(1.12,.95,.80),h1(vec2(id,r))); c*=1.-.72*clamp(seam,0.,1.);
    // 전시대 밑에서 새는 빛과 차단봉 기둥의 그림자
    vec2 q=vec2(vP.x-${P.x.toFixed(2)},vP.y-${P.z.toFixed(2)}); float el=length(q/vec2(${P.a.toFixed(2)},${P.b.toFixed(2)})), ed=(el-1.)*length(q)/max(el,.01), an=atan(q.y/${rb.toFixed(3)},q.x/${ra.toFixed(3)})/6.28318*${NP}.;
    float ps=abs(fract(an+.5)-.5)*2.*length(q)*6.28318/${NP}./2., sh=smoothstep(.30,.42,ed)*(1.-smoothstep(.012,.03+max(ed-.33,0.)*.10,ps))*.62; float lum=.80+.2*sin(an*3.14159*2.*1.5+.8);
    vec3 under=vec3(1.,.83,.55)*(ed<0.?1.35*exp(ed/.75):1.35*exp(-ed/.34))*lum*(1.-sh); if(vW.x>7.05||vP.y>8.) under*=0.;
    // 전시대가 가리는 방의 빛
    L*=1.-.72*exp(-max(ed+.1,0.)/.55)*step(vW.x,7.05);
    vec3 v=normalize(cam-vW); float F=.035+.55*pow(1.-max(v.y,0.),5.); vec3 room=vW.x>7.05&&vP.y<15.5?vec3(.05,.06,.08):vec3(.34,.13,.045);
    // 등을 켠 벽과 전시대 밑이 결을 따라 어른거리는 반사
    float gl=(.35+.9*w.r)*(.75+.5*id); c=c*(L+under)+F*gl*(1.-.8*clamp(seam,0.,1.))*(room*(.35+L*2.)+under*.55); c+=(h1(gl_FragCoord.xy)-.5)*.0010; gl_FragColor=vec4(max(c,0.),1.); }`});
  const slab=(xa,xb,za,zb,nz)=>{ const pos=[],luv=[],uv=[],ea=[],ix=[]; for(let i=0;i<=nz;i++) for(let j=0;j<2;j++){ const z=za+(zb-za)*i/nz,x=j?xb:xa; pos.push(x,S.floorY((xa+xb)/2,z),z); luv.push((x-x0)/(x1-x0),(z-z0)/(z1-z0)); uv.push(x,z); ea.push(0,0,0,0); if(i){ const a=i*2+j; if(j) ix.push(a,a-2,a-3,a,a-3,a-1); } }
    const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.Float32BufferAttribute(v,s)); A('position',pos,3);A('luv',luv,2);A('uv',uv,2);A('ea',ea,4); g.setIndex(ix); scene.add(new T.Mesh(g,floorM)); };
  slab(-14,7.4,-7,14.8,12); slab(7.4,12,-7,14.8,1); slab(-14,12,14.8,20,1);
  /* 천장: 검은 판에 매단 봉. 불상 위는 타원으로 움푹 올라간다 */
  const CY=5.05,top=new T.Mesh(new T.PlaneGeometry(27,28),new T.MeshBasicMaterial({color:0x020202})); top.rotation.x=Math.PI/2; top.position.set(-1,CY,6.5); scene.add(top);
  const pg=[...D.walls[0].p,...D.walls[1].p].map(p=>[p[0],p[1]]), inside=(x,z)=>{ let c=false; for(let i=0,j=pg.length-1;i<pg.length;j=i++){ const a=pg[i],b=pg[j]; if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; };
  let seed=5; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, smooth=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
  const dome=(x,z)=>1-smooth(.93,1.07,Math.hypot(x/3.7,(z-.15)/2.75));
  S.canopy=(x,z)=>S.topY(z)+.13+.10*Math.sin(x*.9+z*.35)*Math.sin(z*.6)+dome(x,z)*(.52+.16*Math.cos(x*.8));
  const cove=[]; for(const w of D.walls) for(let i=0;i<w.p.length;i+=3) if(w.p[i][4]>.4) cove.push(w.p[i][0],w.p[i][1]);
  const cand=[],pitch=.1445; for(let r=0,z=-6.2;z<19.2;z+=pitch*.866,r++) for(let x=-9;x<12;x+=pitch){ const X=x+(r%2)*pitch/2+(rnd()-.5)*.035,Z=z+(rnd()-.5)*.035; if(X>-9&&inside(X,Z)) cand.push([X,Z]); }
  for(let i=cand.length-1;i>0;i--){ const j=rnd()*(i+1)|0; [cand[i],cand[j]]=[cand[j],cand[i]]; }
  const N=Math.min(21000,cand.length); S.rods=N;
  const rg=new T.CylinderGeometry(1,1,1,6,1,false); rg.translate(0,.5,0); const ig=new T.InstancedBufferGeometry(); ig.index=rg.index; ig.attributes={...rg.attributes}; ig.instanceCount=N;
  const io=new Float32Array(N*4),il=new Float32Array(N*4); let n0=0;
  for(let i=0;i<N;i++){ const [x,z]=cand[i]; let d=99; for(let k=0;k<cove.length;k+=2) d=Math.min(d,(cove[k]-x)**2+(cove[k+1]-z)**2); d=Math.sqrt(d); if(d<.17) continue;
    const dm=dome(x,z), y=S.canopy(x,z)+(rnd()**1.4)*.17, cor=x>7.05&&z<15.6; io.set([x,y,z,rnd()],n0*4);
    const g=cor?.05:.20+1.15*Math.exp(-d/1.5); il.set(cor?[.30,.36,.46,0]:[g*(1-dm*.55),g*(.56+.12*dm)*(1-dm*.45),g*(.27+.30*dm),dm],n0*4); n0++; }
  ig.instanceCount=S.rods=n0;
  ig.setAttribute('io',new T.InstancedBufferAttribute(io,4)); ig.setAttribute('il',new T.InstancedBufferAttribute(il,4));
  const rodM=new T.ShaderMaterial({uniforms:{uT:U.uT,uTw:U.uTw},vertexShader:`attribute vec4 io,il;varying vec3 vN,vW;varying vec4 vI;varying float vR,vH,vC,vK;void main(){ float ds=distance(cameraPosition,io.xyz),r=.0072,rr=max(r,ds*.00105); vK=r/rr; float len=${CY.toFixed(2)}-io.y; vec3 p=vec3(position.x*rr,position.y*len,position.z*rr)+io.xyz; vN=normal;vW=p;vI=il;vR=io.w;vH=position.y*len;vC=step(normal.y,-.5); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uT,uTw;varying vec3 vN,vW;varying vec4 vI;varying float vR,vH,vC,vK;${HASH}
   void main(){ vec3 v=normalize(cameraPosition-vW),n=normalize(vN); float hh=max(vH,0.), fr=pow(clamp(1.-abs(dot(n,v)),0.,1.),2.), t=.72+.5*vR+.10*sin(uT*(.4+vR)+vR*60.)*uTw;
     vec3 alu=mix(vec3(.075,.07,.068),vec3(.085,.10,.15),vI.w);
     vec3 side=alu*vI.rgb*(.42+1.1*fr)*(.28+.72*exp(-hh*2.6))+vI.rgb*t*.40*exp(-hh*110.);    // 끝 1cm만 밝다
     vec3 cap=vI.rgb*t*.60*(.55+.45*v.y*-1.); vec3 c=mix(side,cap,vC); gl_FragColor=vec4(c*mix(.55,1.,vK),1.); }`});
  const rods=new T.Mesh(ig,rodM); rods.frustumCulled=false; scene.add(rods); S.rodMesh=rods;
  /* 두 불상을 둥글게 둘러싼 작은 등. 아래에서 보면 8자로 이어진다 */
  { const g=new T.CylinderGeometry(.021,.021,.05,14),h=new T.CylinderGeometry(.03,.03,.14,14),a=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:new T.Color(5.2,4.8,4.1)}),D.ring.length),b=new T.InstancedMesh(h,new T.MeshBasicMaterial({color:0x050505,side:T.DoubleSide}),D.ring.length),m=new T.Matrix4();
    D.ring.forEach(([x,z],i)=>{ const y=S.canopy(x,z)-.03; a.setMatrixAt(i,m.makeTranslation(x,y,z)); b.setMatrixAt(i,m.makeTranslation(x,y+.075,z)); }); a.frustumCulled=b.frustumCulled=false; scene.add(a,b); }
  /* 전시대: 바닥에서 떠 있는 옻칠 타원판. 모서리는 둥글고 붓자국이 남아 있다 */
  const brush=(m,k,am)=>{ m.onBeforeCompile=s=>{ s.uniforms.eTx={value:earth}; s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='varying vec3 vWp;uniform sampler2D eTx;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 bp=${k}; vec3 b1=texture2D(eTx,bp).rgb,b2=texture2D(eTx,bp.yx*1.7+.3).rgb; float bt=(b1.r+b2.r-1.); diffuseColor.rgb*=clamp(1.+bt*${am}+(b1.g-.5)*${am}*.7,.4,2.2);`)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-bt*.35,.2,1.);'); }; return m; };
  const plate=brush(new T.MeshPhysicalMaterial({color:0x17100c,roughness:.62,metalness:0,specularIntensity:.45,envMapIntensity:.6,side:T.DoubleSide}),'vWp.xz/2.6','1.5');
  const lac=brush(new T.MeshPhysicalMaterial({color:0x070504,roughness:.62,specularIntensity:.35,envMapIntensity:.6,clearcoat:.12,clearcoatRoughness:.4}),'vec2(atan(vWp.x,vWp.z)*.4,vWp.y)/1.1','.55'), cap=new T.MeshPhysicalMaterial({color:0x3a1c10,roughness:.34,clearcoat:.5,clearcoatRoughness:.25}); S.lac=lac;
  const tilt=(x,z)=>-(z-P.z)*.012+(x-P.x)*.004, H=P.h, seg=160;
  S.platY=(x,z)=>{ const r=Math.min(1,Math.hypot((x-P.x)/P.a,(z-P.z)/P.b)); return fyP+H-.014*r*r+tilt(x,z); };
  const lathe=(prof,mat)=>{ const pp=[],pi=[]; prof.forEach(([d,h,f],j)=>{ for(let i=0;i<=seg;i++){ const a=i/seg*2*Math.PI,A=(P.a+d)*(f??1),B=(P.b+d)*(f??1),x=P.x+Math.cos(a)*A,z=P.z+Math.sin(a)*B; pp.push(x,fyP+h+(h>.1?tilt(x,z):0),z); if(i&&j){ const c=j*(seg+1)+i; pi.push(c,c-seg-2,c-1,c,c-seg-1,c-seg-2); } } }); const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pp,3)); g.setIndex(pi); g.computeVertexNormals(); const m=new T.Mesh(g,mat); scene.add(m); return m; };
  const e=.062,y1=H-.014-e,edge=[]; for(let i=0;i<=12;i++){ const a=i/12*Math.PI; edge.push([-e+Math.sin(a)*e,y1-Math.cos(a)*e]); }
  const prof=[[-.9,y1-e],...edge.map(([d,h])=>[d,h]),[-.2,H-.0125],[0,H-.008,.75],[0,H-.0035,.5],[0,H-.001,.25],[0,H,.002]]; const plat=lathe(prof,plate); plat.receiveShadow=plat.castShadow=true; S.solids=[plat];
  // 받침: 안으로 물린 돌 띠. 위에서 새는 빛을 받는다
  lathe([[-.62,-.05],[-.62,.03],[-.62,H-.14]],new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vW;${HASH}void main(){ vec2 q=vec2(vW.x-${P.x.toFixed(2)},vW.z-${P.z.toFixed(2)}); float a=atan(q.y/${(P.b-.62).toFixed(2)},q.x/${(P.a-.62).toFixed(2)})/6.28318*26., j=abs(fract(a)-.5)*2., h=vW.y-${fyP.toFixed(3)}; float s=smoothstep(.985,.995,j); vec3 c=vec3(.36,.33,.27)*(.72+.5*fb(vec2(a*2.3,h*14.))+.12*h1(vec2(floor(a),2.)))*(1.-.6*s)*mix(.55,1.5,smoothstep(0.,.26,h)); gl_FragColor=vec4(c*vec3(1.,.88,.66),1.); }`}));
  lathe([[-.60,H-.139],[-.10,H-.139]],new T.MeshBasicMaterial({color:new T.Color(.55,.45,.29),side:T.DoubleSide}));
  /* 옻칠 나무 원기둥 둘 */
  S.PLACE.forEach(p=>{ const b=S.platY(p.x,p.z)-.012,t=fyP+p.top,h=t-b,r=p.r,mk=(pts,m)=>{ const o=new T.Mesh(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),96),m); o.position.set(p.x,b,p.z); o.castShadow=o.receiveShadow=true; scene.add(o); S.solids.push(o); };
    mk([[r-.006,0],[r-.006,.016],[r,.017],[r,h-.030],[r-.003,h-.026],[r-.012,h-.026]],lac); mk([[r-.012,h-.026],[r-.010,h-.006],[r-.014,h-.001],[r-.02,h],[0,h]],cap);
    const s=new T.Mesh(new T.TorusGeometry(r+.001,.0022,6,96),new T.MeshStandardMaterial({color:0x57483a,roughness:.6})); s.rotation.x=Math.PI/2; s.position.set(p.x,b+.016,p.z); scene.add(s); p.y=t; });
  /* 차단봉: 납작한 기둥 12개가 바깥에서 가는 고리를 받친다 */
  const rail=new T.MeshStandardMaterial({color:0x1a1613,roughness:.42,metalness:.75}),pts=[]; for(let i=0;i<120;i++){ const a=i/120*2*Math.PI,x=P.x+Math.cos(a)*ra,z=P.z+Math.sin(a)*rb; pts.push(V(x,S.floorY(0,z)+.40,z)); }
  const curve=new T.CatmullRomCurve3(pts,true); scene.add(new T.Mesh(new T.TubeGeometry(curve,260,.0105,10,true),rail));
  { const q=[],add=(g,m)=>{ g.applyMatrix4(m); q.push(g); },o=new T.Object3D(); for(let i=0;i<NP;i++){ const a=i/NP*2*Math.PI,cx=Math.cos(a),sz=Math.sin(a),x=P.x+cx*ra,z=P.z+sz*rb,y=S.floorY(0,z),nx=cx/ra,nz=sz/rb,l=Math.hypot(nx,nz),yaw=Math.atan2(nx/l,nz/l); const put=(g,dn,h)=>{ o.position.set(x+nx/l*dn,y+h,z+nz/l*dn); o.rotation.set(0,yaw,0); o.updateMatrix(); add(g,o.matrix); };
      put(new T.BoxGeometry(.032,.43,.010),.034,.215); put(new T.BoxGeometry(.022,.010,.034),.018,.400); put(new T.CylinderGeometry(.036,.040,.010,24),.034,.005); put(new T.CylinderGeometry(.007,.007,.006,8),.034+.022,.013); put(new T.CylinderGeometry(.007,.007,.006,8),.034-.022,.013); }
    for(const g of q){ const m=new T.Mesh(g,rail); m.matrixAutoUpdate=false; scene.add(m); } }
  /* 복도 영상 벽: 물, 얼음, 수증기의 순환을 이 화면용으로 새로 그린 것. 벽감 안에 들어가 있다 */
  const s=D.screen,scr=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;varying vec2 vU;${HASH}
   float water(vec2 p,float t){ float a=fb(p*vec2(1.6,6.)+vec2(t*.10,t*.16)),b=fb(p*vec2(2.1,9.)-vec2(t*.13,-t*.05)+a*1.5); return pow(max(1.-abs(a-b)*2.6,0.),5.)*.75+.13; }
   float ice(vec2 p,float t){ float s=0.,m=9.,m2=9.; vec2 q=p*2.6+fb(p*3.)*.5,i=floor(q); for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 c=i+vec2(x,y); float d=length(c+vec2(h1(c),h1(c+7.))-q); if(d<m){m2=m;m=d;}else m2=min(m2,d);} float cr=smoothstep(.05,0.,m2-m); return .20+.35*fb(p*7.)*fb(p*2.+3.)*2.+cr*.5; }
   float mist(vec2 p,float t){ vec2 w=vec2(fb(p*1.5+t*.05),fb(p*1.5+9.-t*.04)); return .08+.95*smoothstep(.28,.92,fb(p*1.7+w*2.2+vec2(t*.03,-t*.10))); }
   void main(){ vec2 p=(vU-.5)*vec2(3.44,1.); float t=uT,c=mod(t/16.+2.05,3.),k=fract(c); int i=int(c); float e=smoothstep(.55,1.,k+(fb(p*3.)-.5)*.3);
     float w=water(p,t),z=ice(p,t),m=mist(p,t),x=i==0?mix(w,z,e):i==1?mix(z,m,e):mix(m,w,e);
     gl_FragColor=vec4(vec3(.74,.86,1.)*x*x*.62+.004,1.); }`}));
  scr.position.set(...s.c); scr.rotation.y=-Math.PI/2; scene.add(scr); S.screen=scr;
  { const za=s.c[2]-s.w/2,zb=s.c[2]+s.w/2,yb=s.c[1]-s.h/2,yt=s.c[1]+s.h/2,xi=10.92,xo=11.45,G=[.030,.034,.042],G2=[.011,.012,.015],K=[.006,.006,.007];
    quad(trim,[xi,yt+.02,za-.35],[xi,yt+.02,zb+.35],[xo,yt+.02,zb+.35],[xo,yt+.02,za-.35],G2,G); quad(trim,[xi,yt+.02,za-.35],[xi,yt+.02,zb+.35],[xi,5,zb+.35],[xi,5,za-.35],G2,K);
    for(const [z,o] of [[za-.02,-.33],[zb+.02,.33]]){ quad(trim,[xi,0,z],[xi,yt+.02,z],[xo,yt+.02,z],[xo,0,z],G2,G); quad(trim,[xi,0,z],[xi,0,z+o],[xi,yt+.02,z+o],[xi,yt+.02,z],G2,K); }
    quad(trim,[s.c[0]-.02,0,za],[s.c[0]-.02,0,zb],[s.c[0]-.02,yb,zb],[s.c[0]-.02,yb,za],K); }
  /* 복도 벽의 금빛 글씨 */
  { const c=document.createElement('canvas'),m=new T.MeshBasicMaterial({transparent:true,color:new T.Color(.42,.30,.13),depthWrite:false}); c.width=1024; c.height=256; const g=c.getContext('2d'),draw=()=>{ g.clearRect(0,0,1024,256); g.fillStyle='#fff'; g.font="700 66px 'Gowun Batang','Nanum Myeongjo','Noto Serif CJK KR',serif"; g.fillText('두루 헤아리며,',10,90); g.fillText('깊은 생각에 잠기는 시간',10,185); if(m.map) m.map.needsUpdate=true; }; draw(); m.map=new T.CanvasTexture(c); m.map.anisotropy=8; document.fonts?.load("700 66px 'Gowun Batang'",'사유').then(draw).catch(()=>{});
    const w=D.walls[0].p,q=w.reduce((a,b)=>b[0]>7.25&&Math.abs(b[1]-4.6)<Math.abs(a[1]-4.6)?b:a,w[w.length-1]),t=new T.Mesh(new T.PlaneGeometry(2.0,.5),m); t.position.set(q[0]+q[5]*.012,1.78,q[1]+q[6]*.012); t.rotation.y=Math.atan2(q[5],q[6]); scene.add(t); }
  scene.add(bagMesh(trim));
  return {floorM};
};
}
