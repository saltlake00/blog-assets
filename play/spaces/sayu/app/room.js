/* 전시실: 흙벽, 바닥, 천장 봉 21,000개, 전시대, 진입 영상 */
{
const T=THREE, D=SAYU_ROOM, V=(x,y,z)=>new T.Vector3(x,y,z);
const S=window.SAYU={U:{uT:{value:0},uTw:{value:1}}}, U=S.U;
S.floorY=(x,z)=>x>7.05&&z<D.zr?0:D.k*Math.min(D.zr,Math.max(0,D.zr-z));
S.PLAT={x:.05,z:.1,a:2.5,b:1.4,h:.2};                         // 타원 전시대 (추정 치수)
S.PLACE=[{x:-.95,z:.32,r:.255,top:.92,yaw:.17},{x:.98,z:-.06,r:.29,top:.86,yaw:-.15}]; // 왼쪽 본관2789가 조금 앞, 오른쪽 덕수3312. 바닥에서 윗면까지, 비스듬한 각도는 추정
const un=s=>{ const b=atob(s),a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i); return a; }; S.un=un;
// 질감 하나를 불러온다
S.img=k=>new Promise((ok,no)=>{ const e=document.createElement('script'); e.src='data/'+k+'.img.js'; e.onerror=()=>no(new Error(k)); e.onload=()=>{ const u=URL.createObjectURL(new Blob([un(SAYU_IMG[k])],{type:'image/jpeg'})); delete SAYU_IMG[k]; new T.TextureLoader().load(u,t=>{ URL.revokeObjectURL(u); ok(t); },undefined,no); }; document.head.append(e); });
const lm=o=>{ const t=new T.DataTexture(un(o.lm),o.w,o.h,T.RGBAFormat); t.magFilter=t.minFilter=T.LinearFilter; t.needsUpdate=true; return t; };
const HASH=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
S.HASH=HASH;
S.build=async(scene,R)=>{
  const earth=await S.img('earth'); earth.wrapS=earth.wrapT=T.RepeatWrapping; earth.anisotropy=8;
  const vs=`attribute vec2 luv;attribute float ea;varying vec2 vL,vP;varying float vE,vD;varying vec3 vW;void main(){vL=luv;vP=uv;vE=ea;vW=position;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`;
  const hd=`uniform sampler2D lm,tx;varying vec2 vL,vP;varying float vE,vD;varying vec3 vW;${HASH}`;
  /* 벽: 해남 붉은 흙에 계피와 편백을 섞은 손미장. 복도 쪽은 숯 */
  const wallM=l=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lm:{value:l},tx:{value:earth}},vertexShader:vs,fragmentShader:hd+`
  void main(){ vec3 L=texture2D(lm,vL).rgb; L=L*L*4.; vec2 p=vP/1.55, q=vP.yx/3.9+.37;
    vec3 a=texture2D(tx,p).rgb,b=texture2D(tx,q).rgb; float e=.0016; 
    float dy=(texture2D(tx,p+vec2(0,e)).r-texture2D(tx,p-vec2(0,e)).r)+.5*(texture2D(tx,q+vec2(e,0)).r-texture2D(tx,q-vec2(e,0)).r); // 빛은 위에서 스친다
    float dx=texture2D(tx,p+vec2(e,0)).r-texture2D(tx,p-vec2(e,0)).r;
    float near=1./(1.+vD*.05); float rel=1.+(dy*1.7+dx*.35)*near;
    float tone=mix(a.g,b.g,.5)-.5;
    vec3 soil=vec3(.33,.185,.125)*(1.+tone*.75)*mix(vec3(1),vec3(1.05,.95,.86),b.r); soil=mix(soil,vec3(.52,.33,.21),a.b*.22);
    vec3 coal=vec3(.045,.043,.042)*(1.+tone*.9); 
    float edge=smoothstep(.0,1.,vE+(a.r-.5)*.6*vE*(1.-vE)*4.);
    vec3 c=mix(coal,soil,edge)*clamp(rel,.35,1.9)*L; c+=(h1(gl_FragCoord.xy)-.5)*.0012; gl_FragColor=vec4(max(c,0.),1.); }`});
  for(const w of D.walls){ const n=w.p.length,pos=[],luv=[],uv=[],ea=[],ix=[],m=10;
    for(let i=0;i<n;i++){ const [x,z,e,le,nx,nz]=w.p[i],u=w.len*i/(n-1); for(let j=0;j<=m;j++){ const h=-.3+(D.H+.3)*j/m,o=h*D.lean*le; pos.push(x-nx*o,h,z-nz*o); luv.push(i/(n-1),Math.max(0,h)/D.H); uv.push(u,h); ea.push(e); if(i&&j){ const a=i*(m+1)+j; ix.push(a,a-1,a-m-2,a,a-m-2,a-m-1); } } }
    const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.Float32BufferAttribute(v,s)); A('position',pos,3);A('luv',luv,2);A('uv',uv,2);A('ea',ea,1); g.setIndex(ix); const M=new T.Mesh(g,wallM(lm(w))); M.frustumCulled=false; scene.add(M); }
  /* 바닥: 불상 쪽으로 1도 오른다 */
  const [x0,x1]=D.fx,[z0,z1]=D.fz,floorM=new T.ShaderMaterial({uniforms:{lm:{value:lm(D.floor)},tx:{value:earth},cam:{value:V(0,0,0)}},vertexShader:vs,fragmentShader:hd+`uniform vec3 cam;
  void main(){ vec3 L=texture2D(lm,vL).rgb; L=L*L*4.; vec3 a=texture2D(tx,vP/3.7).rgb,b=texture2D(tx,vP.yx/1.3).rgb; float sp=h1(floor(vP*260.));
    vec3 c=vec3(.12,.098,.082)*(1.+(a.g-.5)*.5+(b.r-.5)*.25+(sp-.5)*.22/(1.+vD*.35));
    vec3 v=normalize(cam-vW); float f=pow(1.-max(v.y,0.),5.); c+=vec3(.05,.045,.04)*f; c*=L; c+=(h1(gl_FragCoord.xy)-.5)*.0010; gl_FragColor=vec4(max(c,0.),1.); }`});
  const slab=(xa,xb,za,zb,nz)=>{ const pos=[],luv=[],uv=[],ea=[],ix=[]; for(let i=0;i<=nz;i++) for(let j=0;j<2;j++){ const z=za+(zb-za)*i/nz,x=j?xb:xa; pos.push(x,S.floorY((xa+xb)/2,z),z); luv.push((x-x0)/(x1-x0),(z-z0)/(z1-z0)); uv.push(x,z); ea.push(0); if(i){ const a=i*2+j; if(j) ix.push(a,a-2,a-3,a,a-3,a-1); } }
    const g=new T.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new T.Float32BufferAttribute(v,s)); A('position',pos,3);A('luv',luv,2);A('uv',uv,2);A('ea',ea,1); g.setIndex(ix); floorM.side=T.DoubleSide; scene.add(new T.Mesh(g,floorM)); };
  slab(-14,7.4,-7,14.8,12); slab(7.4,12,-7,14.8,1); slab(-14,12,14.8,20,1);
  /* 천장 */
  const top=new T.Mesh(new T.PlaneGeometry(26,27),new T.MeshBasicMaterial({color:0x010102})); top.rotation.x=Math.PI/2; top.position.set(-1,4.75,6.5); scene.add(top);
  const pg=[...D.walls[0].p.slice(0),...D.walls[1].p].map(p=>[p[0]-p[4]*-.0,p[1]]), inside=(x,z)=>{ let c=false; for(let i=0,j=pg.length-1;i<pg.length;j=i++){ const a=pg[i],b=pg[j]; if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; };
  let seed=5; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  // 봉 끝이 이루는 면: 불상 위에서 가장 낮고, 물러날수록 높아진다
  S.canopy=(x,z)=>{ const d=Math.hypot(x*1.05,(z-.1)); return 3.18+.98*(1-Math.exp(-((d/9)**2))); };
  const cand=[]; let pitch=.1395; for(let r=0,z=-5.6;z<19.6;z+=pitch*.866,r++) for(let x=-9;x<12;x+=pitch){ const X=x+(r%2)*pitch/2+(rnd()-.5)*.03,Z=z+(rnd()-.5)*.03; if(inside(X,Z)&&X>-8.6) cand.push([X,Z]); }
  for(let i=cand.length-1;i>0;i--){ const j=rnd()*(i+1)|0; [cand[i],cand[j]]=[cand[j],cand[i]]; }
  const N=Math.min(21000,cand.length); S.rods=N;
  const rg=new T.CylinderGeometry(.0125,.0125,1,7,1,false); rg.translate(0,.5,0); const ig=new T.InstancedBufferGeometry(); ig.index=rg.index; ig.attributes={...rg.attributes}; ig.instanceCount=N;
  const io=new Float32Array(N*4),il=new Float32Array(N*4); const fl=D.floor,FL=un(fl.lm);
  for(let i=0;i<N;i++){ const [x,z]=cand[i],y=S.canopy(x,z)+(rnd()**1.6)*.42; io.set([x,y,z,rnd()],i*4);
    const a=Math.min(fl.w-1,(x-x0)/(x1-x0)*fl.w|0),b=Math.min(fl.h-1,Math.max(0,(z-z0)/(z1-z0)*fl.h|0)),k=(b*fl.w+a)*4,q=c=>(FL[k+c]/255)**2*4; il.set([q(0),q(1),q(2),Math.exp(-((Math.hypot(x,z)/5.4)**4))],i*4); }
  ig.setAttribute('io',new T.InstancedBufferAttribute(io,4)); ig.setAttribute('il',new T.InstancedBufferAttribute(il,4));
  const rodM=new T.ShaderMaterial({uniforms:{uT:U.uT,uTw:U.uTw},vertexShader:`attribute vec4 io,il;varying vec3 vN,vW;varying vec4 vI;varying float vR,vH,vC;void main(){ float len=4.75-io.y; vec3 p=vec3(position.x,position.y*len,position.z)+io.xyz; vN=normal;vW=p;vI=il;vR=io.w;vH=position.y*len;vC=step(normal.y,-.5); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uT,uTw;varying vec3 vN,vW;varying vec4 vI;varying float vR,vH,vC;${HASH}
   void main(){ vec3 v=normalize(cameraPosition-vW),n=normalize(vN); float dist=distance(cameraPosition,vW);
     vec3 up=vI.rgb*.22+vec3(.02,.018,.016);                              // 바닥과 불상에서 되비친 빛
     vec3 alu=mix(vec3(.10,.10,.105),vec3(.085,.125,.24),vI.w);               // 불상 위의 봉은 옆면이 푸르다
     float hh=max(vH,0.),fall=exp(-hh*3.2), fr=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
     vec3 side=alu*up*(1.6+3.*fr)*fall+vec3(1.,.9,.78)*up*.9*exp(-hh*90.)*(.3+.7*vR);
     // 끝면은 빛을 줄인 거친 검정, 알갱이 하나씩만 반짝인다
     float g=h1(vec2(vR*91.7,vR*13.1)); vec3 fac=normalize(vec3(cos(vR*390.)*.8,-1.,sin(vR*570.)*.8));
     float gl=pow(clamp(dot(fac,v),0.,1.),10.)*smoothstep(.35,1.,g)*(.8+.2*sin(uT*(.5+vR)+vR*60.)*uTw);
     vec3 cap=vec3(.03)*up*2.+vec3(1.,.9,.76)*gl*(.12+min(vI.r,.35)*1.0)*(1.+.06*dist);
     gl_FragColor=vec4(mix(side,cap,vC),1.); }`});
  const rods=new T.Mesh(ig,rodM); rods.frustumCulled=false; scene.add(rods); S.rodMesh=rods;
  /* 전시대: 기울고 모서리가 없는 옻칠 타원, 그 위 옻칠 원기둥 둘 */
  const P=S.PLAT, fy=S.floorY(0,P.z);
  const lac=new T.MeshPhysicalMaterial({color:0x0b0706,roughness:.42,metalness:0,clearcoat:.7,clearcoatRoughness:.24,envMapIntensity:1}); S.lac=lac;
  const prof=[[.93,0],[.965,.05],[.99,.11],[1,.15],[.997,.18],[.985,.198],[.96,.208],[.9,.214],[.5,.222],[.001,.226]],seg=128,pp=[],pi=[]; // 가장자리에서 가운데로 살짝 부푼 면
  S.platY=(x,z)=>{ const r=Math.min(1,Math.hypot((x-P.x)/P.a,(z-P.z)/P.b)); return fy+.226-.012*r*r-(z-P.z)*.022+(x-P.x)*.006; };
  prof.forEach(([r,h],j)=>{ for(let i=0;i<=seg;i++){ const a=i/seg*2*Math.PI,x=P.x+Math.cos(a)*P.a*r,z=P.z+Math.sin(a)*P.b*r; pp.push(x,fy-.02+h+(j?(-(z-P.z)*.022+(x-P.x)*.006):0),z); if(i&&j){ const c=j*(seg+1)+i; pi.push(c,c-1,c-seg-2,c,c-seg-2,c-seg-1); } } });
  const pgm=new T.BufferGeometry(); pgm.setAttribute('position',new T.Float32BufferAttribute(pp,3)); pgm.setIndex(pi); pgm.computeVertexNormals(); { const n=pgm.attributes.normal; for(let i=0;i<n.count;i++) if(n.getY(i)<-.3) n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i)); }
  lac.side=T.DoubleSide; const plat=new T.Mesh(pgm,lac); plat.receiveShadow=true; scene.add(plat); S.solids=[plat];
  S.PLACE.forEach(p=>{ const b=S.platY(p.x,p.z)-.01,t=fy+p.top,h=t-b,r=p.r,g=new T.LatheGeometry([[r*1.0,0],[r,h-.012],[r-.004,h-.004],[r-.012,h],[0,h]].map(a=>new T.Vector2(...a)),96); const m=new T.Mesh(g,lac); m.position.set(p.x,b,p.z); m.castShadow=m.receiveShadow=true; scene.add(m); S.solids.push(m); p.y=t; });
  /* 낮은 차단봉 */
  const rail=new T.MeshStandardMaterial({color:0x14110f,roughness:.5,metalness:.7}); const ra=P.a+.62,rb=P.b+.62,pts=[]; for(let i=0;i<96;i++){ const a=i/96*2*Math.PI; pts.push(V(P.x+Math.cos(a)*ra,0,P.z+Math.sin(a)*rb)); }
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(p.x,S.floorY(0,p.z)+.36,p.z)),true); scene.add(new T.Mesh(new T.TubeGeometry(curve,240,.007,8,true),rail));
  for(let i=0;i<16;i++){ const p=curve.getPointAt(i/16),y=S.floorY(0,p.z),m=new T.Mesh(new T.CylinderGeometry(.008,.008,.36,10),rail); m.position.set(p.x,y+.18,p.z); scene.add(m); const f=new T.Mesh(new T.CylinderGeometry(.05,.055,.012,24),rail); f.position.set(p.x,y+.006,p.z); scene.add(f); }
  /* 진입 영상: 물, 얼음, 수증기의 순환을 이 화면용으로 새로 그린 것 */
  const s=D.screen,scr=new T.Mesh(new T.PlaneGeometry(s.w,s.h),new T.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;varying vec2 vU;${HASH}
   float water(vec2 p,float t){ float a=fb(p*vec2(1.6,6.)+vec2(t*.10,t*.16)),b=fb(p*vec2(2.1,9.)-vec2(t*.13,-t*.05)+a*1.5); return pow(1.-abs(a-b)*2.6,5.)*.9+.06; }
   float ice(vec2 p,float t){ float s=0.,m=9.,m2=9.; vec2 q=p*2.6+fb(p*3.)*.5,i=floor(q); for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 c=i+vec2(x,y); float d=length(c+vec2(h1(c),h1(c+7.))-q); if(d<m){m2=m;m=d;}else m2=min(m2,d);} float cr=smoothstep(.05,0.,m2-m); return .16+.35*fb(p*7.)*fb(p*2.+3.)*2.+cr*.6; }
   float mist(vec2 p,float t){ vec2 w=vec2(fb(p*1.5+t*.05),fb(p*1.5+9.-t*.04)); return smoothstep(.25,.95,fb(p*1.7+w*2.2+vec2(0,-t*.12)))*1.0; }
   void main(){ vec2 p=(vU-.5)*vec2(1.66,1.); float t=uT,c=mod(t/16.,3.),k=fract(c); int i=int(c); float e=smoothstep(.55,1.,k+(fb(p*3.)-.5)*.3);
     float w=water(p,t),z=ice(p,t),m=mist(p,t),x=i==0?mix(w,z,e):i==1?mix(z,m,e):mix(m,w,e);
     float v=smoothstep(.5,.40,abs(vU.x-.5))*smoothstep(.5,.38,abs(vU.y-.5)); gl_FragColor=vec4(vec3(.86,.94,1.)*x*x*v*.55+.002,1.); }`}));
  scr.position.set(...s.c); scr.position.z-=.02; scr.rotation.y=Math.PI; scene.add(scr); S.screen=scr;
  return {floorM};
};
}
