/* 진행: 걷기, 빛, 렌더 */
{
const T=THREE,S=SAYU,U=S.U,D=SAYU_ROOM,$=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const small=matchMedia('(pointer:coarse)').matches||innerWidth<700, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const emb=new URLSearchParams(location.search).has('embed'); if(emb) document.body.classList.add('emb');
const EYE=1.6, START=V(9.7,EYE,-4.6), P=S.PLAT, DARK=2.6, M=P.m; // 복도에서 쓰는 노출. 영상 벽과 벽 밑 조명이 복도를 밝힌다
async function boot(){
  const canvas=$('view'); let R;
  try{ R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'}); }catch(e){ $('load').textContent='이 브라우저에서는 3D(WebGL)를 열 수 없습니다. 최신 Chrome, Safari, Edge에서 열어 주세요.'; return; }
  R.toneMapping=T.ACESFilmicToneMapping; R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; R.shadowMap.autoUpdate=false;
  const say=async s=>{ $('load').textContent=s; await new Promise(r=>setTimeout(r,20)); };
  await say('천장에 봉을 다는 중'); const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.05,60); scene.background=new T.Color(0x010101); const W=await S.build(scene,R);
  await say('불상 3D 스캔을 불러오는 중 (약 15MB)'); S.statues&&await S.statues(scene,R);
  /* 불상을 비추는 실제 빛 셋과, 방을 담은 반사 */
  const spot=(x,y,z,tx,ty,tz,c,i,a,sh)=>{ const l=new T.SpotLight(c,i,14,a,.85,2); l.position.set(x,y,z); l.target.position.set(tx,ty,tz); if(sh){ l.castShadow=true; l.shadow.mapSize.set(2048,2048); l.shadow.camera.near=1; l.shadow.camera.far=6; l.shadow.radius=6; l.shadow.bias=-.0006; l.shadow.normalBias=.006; } scene.add(l,l.target); return l; };
  const mid=.05; S.keys=[spot(-1.5,4.36,3.3,mid,1.81,.1,0xffdcb4,80,.68,1),spot(2.3,4.36,2.5,mid,1.81,.1,0xffe6c8,62,.68,1),spot(.2,4.26,-2.7,mid,1.76,0,0xffd6a8,36,.68,0),spot(.1,3.66,5.6,mid,1.86,.1,0xffe4c6,44,.36,0)];
  { const es=new T.Scene(), box=new T.Mesh(new T.SphereGeometry(9,48,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;void main(){ vec3 n=normalize(d); float h=n.y; vec3 wall=vec3(.12,.075,.05)*(.55+.45*smoothstep(-.6,.1,h)); wall*=mix(1.15,.45,smoothstep(-.2,1.,n.z)); vec3 fl=vec3(.026,.019,.014); vec3 ce=vec3(.006,.008,.014); vec3 c=mix(fl,wall,smoothstep(-.32,-.12,h)); c=mix(c,ce,smoothstep(.18,.42,h)); gl_FragColor=vec4(c,1.); }`})); es.add(box);
    D.lamps.slice(0,14).forEach(l=>{ const m=new T.Mesh(new T.SphereGeometry(.17,12,8),new T.MeshBasicMaterial({color:new T.Color(26,20.5,14.5)})); m.position.set(l[0]*1.15,l[1]-1.4,l[2]*1.15); es.add(m); });
    const pm=new T.PMREMGenerator(R); const tm=R.toneMapping; R.toneMapping=T.NoToneMapping; scene.environment=pm.fromScene(es,.02,.1,30).texture; R.toneMapping=tm; }
  R.shadowMap.needsUpdate=true;
  const comp=new T.EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4})), bloom=new T.UnrealBloomPass(new T.Vector2(4,4),.16,.75,.85);
  comp.addPass(new T.RenderPass(scene,cam)); comp.addPass(bloom); comp.addPass(new T.OutputPass());
  let dpr=Math.min(devicePixelRatio||1,small?1.6:1.8);
  const size=()=>{ const w=innerWidth,h=innerHeight,a=w/h; R.setPixelRatio(dpr); R.setSize(w,h,false); comp.setPixelRatio(dpr); comp.setSize(w,h); cam.aspect=a; cam.fov=a<.8?66:a<1.4?58:50; cam.updateProjectionMatrix(); }; size(); addEventListener('resize',size);

  const baseFov=()=>cam.aspect<.8?66:cam.aspect<1.4?58:50;
  let entered=false,yaw=Math.PI,pitch=0,walk=null,tour=null,bob=0,stepD=0,exp=1.62,hint='',zoom=0,zoomT=0,done=0; const pos=START.clone(),keys={};
  let gone=0; const quiet=()=>{ clearTimeout(gone); hint=''; $('cap').classList.add('out'); };
  const tell=(a,b,ms)=>{ if(hint===a) return; hint=a; $('say').textContent=a; $('tip').textContent=b||''; const c=$('cap'); clearTimeout(gone); c.classList.remove('in','out'); void c.offsetWidth; c.classList.add('in'); if(ms) gone=setTimeout(quiet,ms); };
  /* 지금 자리 표시. 자리를 벗어나면 표시와 설명을 거둔다 */
  const spots=['#spots button','#more button'].flatMap(q=>[...document.querySelectorAll(q)]); let here=-1; const mark=i=>{ here=i; spots.forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')); $('more').hidden=i<3; }, off=()=>{ riseT=0; if(here>=0){ mark(-1); quiet(); } };
  /* 부딪힘: 벽에서 30cm, 차단봉 바깥 */
  const segs=[]; for(const w of D.walls) for(let i=1;i<w.p.length;i++) segs.push([w.p[i-1][0],w.p[i-1][1],w.p[i][0],w.p[i][1]]);
  const free=p=>{ for(let k=0;k<3;k++){ const ex=(p.x-P.x)/(P.a+M),ez=(p.z-P.z)/(P.b+M),l=Math.hypot(ex,ez); if(l<1){ p.x=P.x+ex/(l||1)*(P.a+M); p.z=P.z+ez/(l||1)*(P.b+M); }
    for(const [a,b,c,d] of segs){ const vx=c-a,vz=d-b,t=clamp(((p.x-a)*vx+(p.z-b)*vz)/(vx*vx+vz*vz),0,1),dx=p.x-a-vx*t,dz=p.z-b-vz*t,r=Math.hypot(dx,dz); if(r<.34&&r>1e-5){ p.x+=dx/r*(.34-r); p.z+=dz/r*(.34-r); } } } p.z=Math.max(p.z,p.x>7?-5.4:-9); p.x=Math.max(p.x,-13.2); };
  const step=(dx,dz)=>{ const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15)); for(let i=0;i<n;i++){ pos.x+=dx/n; pos.z+=dz/n; free(pos); } };
  let rise=0,riseT=0; const aim=(x,y,z)=>[Math.atan2(pos.x-x,pos.z-z),Math.atan2(y-pos.y-riseT,Math.hypot(x-pos.x,z-pos.z))];
  const go=(pts,look,d,cb)=>{ walk=null; const Q=[pos.clone(),...pts.map(p=>V(p[0],0,p[1]))]; tour={c:new T.CatmullRomCurve3(Q,false,'centripetal'),t:0,d:calm?.01:d,look,cb}; };
  const LOOK=[0,1.75,.1];
  /* 자리: 누르면 설명이 먼저 나오고, 가까우면 1.5초쯤 걸어가고 멀거나 복도에 있으면 바로 바뀐다 */
  const wide=()=>innerWidth>innerHeight, near=()=>{ const b=baseFov(); return (b-(wide()?9:10))/(b-14); }, VIEW=[
    ()=>[[0,wide()?5.7:7.9],[0,wide()?1.62:1.5,.1],0,0],
    ()=>[[-1.0,3.45],[-1.38,1.84,.45],.45,0,'금동반가사유상, 본관 2789','6세기 후반, 높이 81.5cm. 해와 초승달을 합친 모양의 관을 썼습니다. 속이 빈 주조이고 두께는 2~4mm입니다.'],
    ()=>[[1.8,3.2],[1.4,1.84,-.08],.45,0,'금동반가사유상, 덕수 3312','7세기 전반, 높이 90.8cm. 낮고 단순한 관을 썼습니다. 일본 고류사의 목조반가사유상과 모습이 비슷합니다.'],
    ()=>[[.1,wide()?-4.2:-5.7],[0,wide()?1.6:1.3,0],0,0,'뒷모습','유리 진열장이 없어 등까지 볼 수 있습니다. 두 불상의 뒷머리에는 서로 다른 흔적이 있습니다.'],
    ()=>[[-1.33,-2.95],[-1.38,wide()?2.16:2.15,.41],near(),1.0,'본관 2789의 뒷머리','위쪽에 작은 구멍이 있습니다. 무엇에 쓰였는지는 자료로 확인하지 못했습니다.'],
    ()=>[[2.72,-2.62],[1.4,wide()?2.3:2.3,-.12],near(),.7,'덕수 3312의 뒷머리','위로 솟은 촉이 있습니다. 머리 뒤의 빛을 나타낸 장식인 광배를 달았던 자리로 추정합니다.']];
  let cut=0; const visit=i=>{ const [[x,z],look,zm,up,a,b]=VIEW[i](); clearTimeout(cut); $('fade').className=''; mark(i); quiet(); if(a) tell(a,b); tour=walk=null;
    const back=pos.z<-1.2, walkable=!(pos.x>7.05&&pos.z<14.9)&&back===(z<0)&&Math.hypot(pos.x-x,pos.z-z)<5; zoomT=zm; riseT=up;
    if(walkable&&!calm) return go([[x,z]],look,1.5);
    $('fade').className='in quick'; cut=setTimeout(()=>{ if(!entered) return; pos.set(x,EYE+S.floorY(x,z),z); rise=up; zoom=zm; exp=1.62; [yaw,pitch]=aim(...look); $('fade').className='quick'; },200); };
  /* 입력 */
  const ray=new T.Raycaster(),ndc=new T.Vector2(),fp=new T.Plane(V(0,1,0),0),hit=V(0,0,0),ptr=new Map(); let moved=0,last=[0,0],pinch=0;
  canvas.addEventListener('pointerdown',e=>{ canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId,[e.clientX,e.clientY]); moved=0; last=[e.clientX,e.clientY]; if(ptr.size===2){ const [a,b]=[...ptr.values()]; pinch=Math.hypot(a[0]-b[0],a[1]-b[1]); moved=99; } });
  canvas.addEventListener('pointermove',e=>{ if(!ptr.has(e.pointerId)||!entered) return; ptr.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptr.size===2){ const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]); zoomT=clamp(zoomT+(d-pinch)*.004,0,1); pinch=d; return; }
    const dx=e.clientX-last[0],dy=e.clientY-last[1]; last=[e.clientX,e.clientY]; moved+=Math.abs(dx)+Math.abs(dy); if(moved<5) return; if(tour) tour.look=null; const k=.0036*(cam.fov/50)*(small?1.25:1); yaw+=dx*k; pitch=clamp(pitch+dy*k,-1.1,1.35); });
  const up=e=>{ if(!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if(moved>8||e.type==='pointercancel'||!entered) return; tour=null; off();
    ndc.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2); ray.setFromCamera(ndc,cam); fp.constant=-(pos.y-EYE); const h=ray.ray.intersectPlane(fp,hit); if(h&&h.distanceTo(pos)<30){ walk=h.clone(); free(walk); } };
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{ if(!entered) return; e.preventDefault(); zoomT=clamp(zoomT-e.deltaY*.0012,0,1); },{passive:false}); canvas.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{ if(!entered||e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key.toLowerCase(); keys[k]=1; if(k==='escape'){ const p=document.querySelector('.panel:not([hidden])'); if(p) p.hidden=true; else if(emb) return leave(); } if(k==='h') document.body.classList.toggle('bare'); const n='123456'.indexOf(k); if(n>=0) spots[n].click(); });
  addEventListener('keyup',e=>{ keys[e.key.toLowerCase()]=0; }); addEventListener('blur',()=>{ for(const k in keys) keys[k]=0; });
  spots.forEach((b,i)=>b.onclick=()=>visit(i));
  const HOW='바닥을 누르면 걷고, 끌면 둘러봅니다. 휠이나 두 손가락으로 가까이 봅니다.', enter=()=>{ entered=true; document.body.classList.add('on'); S.sound.hide(false); };
  $('go').onclick=()=>{ enter(); visit(0); tell('두 반가사유상',HOW,7000); };
  const corridor=()=>{ enter(); mark(-1); quiet(); clearTimeout(cut); tour=walk=null; zoomT=riseT=0; $('fade').className='in quick'; cut=setTimeout(()=>{ $('fade').className='quick'; if(!entered) return; pos.copy(START); pos.z=1; yaw=Math.PI; pitch=0; zoom=rise=0; exp=DARK; tell('입구에서 불상 앞으로 걷는 중','아래 버튼을 누르면 불상으로 바로 갑니다.');
    go([[9.6,6],[9.6,12],[9.0,15.6],[7.2,16.9],[4.6,16.7],[2.2,15.2],[.6,10],[0,wide()?5.7:7.9]],'path',14,()=>{ mark(0); tell('두 반가사유상',HOW,7000); }); },200); };
  $('go2').onclick=$('walk').onclick=corridor;
  let snd=false; $('snd').onclick=()=>{ snd=!snd; S.sound.set(snd); $('snd').textContent=snd?'소리 끄기':'소리 켜기'; };
  for(const [b,p] of [['info','about'],['tale','story']]){ const c=$(p).querySelector('.close'); $(b).onclick=()=>{ $('about').hidden=$('story').hidden=true; $(p).hidden=false; c.focus(); }; c.onclick=()=>{ $(p).hidden=true; $(b).focus(); }; }
  document.addEventListener('visibilitychange',()=>S.sound.hide(document.hidden||!entered));
  /* 글 안에서 볼 때: 들어가기 전에는 글 스크롤을 막지 않고, 나오면 첫 화면으로 돌아간다 */
  let home=()=>{}; const leave=()=>{ entered=false; tour=walk=null; mark(-1); quiet(); for(const k in keys) keys[k]=0; document.body.classList.remove('on','bare'); clearTimeout(cut); $('fade').className=''; $('about').hidden=$('story').hidden=true; S.sound.hide(true); home(); };
  $('leave').onclick=leave;
  /* 한 프레임 */
  const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k)), turn=(a,b,k,dt)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-dt*k)), f0=V(0,0,0);
  function frame(dt){
    U.uT.value+=calm?dt*.3:dt; const ox=pos.x,oz=pos.z;
    const f=(keys.w||keys.arrowup||keys['ㅈ']?1:0)-(keys.s||keys.arrowdown||keys['ㄴ']?1:0),s=(keys.d||keys['ㅇ']?1:0)-(keys.a||keys['ㅁ']?1:0),r=(keys.arrowleft?1:0)-(keys.arrowright?1:0); yaw+=r*dt*1.1;
    if(entered&&(f||s)){ tour=walk=null; off(); const sp=(keys.shift?3.2:1.5)*dt; step((-Math.sin(yaw)*f+Math.cos(yaw)*s)*sp,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*sp); }
    else if(tour){ tour.t=Math.min(1,tour.t+dt/tour.d); const k=tour.t,e=tour.look==='path'?k*.7+k*k*(3-2*k)*.3:k*k*(3-2*k),p=tour.c.getPointAt(Math.min(1,e)); pos.x=p.x; pos.z=p.z; free(pos);
      let y1=yaw,p1=pitch; if(tour.look==='path'){ if(pos.x<7.4) [y1,p1]=aim(...LOOK); else { const q=tour.c.getPointAt(Math.min(1,e+.07)); y1=Math.atan2(pos.x-q.x,pos.z-q.z); p1=0; if(pos.z<13.5) [y1,p1]=aim(10.0+.6*Math.sin(Math.min(1,Math.max(0,(pos.z-1)/9))*3.14),1.55,pos.z+5); } } else if(tour.look) [y1,p1]=aim(...tour.look);
      const q=tour.d<.1?99:tour.look==='path'?1.9:6+70*k**4; yaw=turn(yaw,y1,q,dt); pitch=ease(pitch,p1,q,dt); if(k>=1){ const c=tour.cb; tour=null; c&&c(); } }
    else if(walk){ const dx=walk.x-pos.x,dz=walk.z-pos.z,d=Math.hypot(dx,dz),v=Math.min(d,clamp(d*.8,.5,1.7)*dt); if(d<.08) walk=null; else { step(dx/d*v,dz/d*v); if(Math.hypot(pos.x-ox,pos.z-oz)<v*.1) walk=null; } }
    const mv=Math.hypot(pos.x-ox,pos.z-oz); if(mv>1e-4&&!calm){ bob+=mv*4.4; stepD+=mv; if(stepD>.72){ stepD=0; S.sound.step(); } }
    if(pos.x<-12.4){ $('fade').className='in'; if(!done){ done=1; setTimeout(()=>{ pos.copy(START); yaw=Math.PI; pitch=0; tour=walk=null; $('fade').className=''; done=0; mark(-1); tell('다시 입구','나오는 길은 들어온 길과 다릅니다. 복도를 지나 다시 들어갈 수 있습니다.',7000); },900); } }
    pos.y=ease(pos.y,EYE+S.floorY(pos.x,pos.z),6,dt||1);
    zoom=ease(zoom,zoomT,5,dt); rise=ease(rise,riseT,5,dt); exp=ease(exp,pos.x>7.05&&pos.z<14.8?DARK:1.62,.7,dt); R.toneMappingExposure=exp;
    cam.position.copy(pos); cam.position.y+=rise+Math.sin(bob)*.009; cam.rotation.set(pitch,yaw+(entered||calm?0:Math.sin(U.uT.value*.22)*.05),0,'YXZ'); const b=baseFov(); cam.fov=lerp(b,14,zoom); cam.updateProjectionMatrix(); W.floorM.uniforms.cam.value.copy(cam.position);
    if(!S.skip) comp.render(dt);
  }
  S.dbg={frame,pos,cam,R,scene,tell,VIEW,look:(y,p)=>{yaw=y;pitch=p;},place(x,z,l,zm){ tour=walk=null; entered=true; document.body.classList.add('on'); pos.set(x,EYE+S.floorY(x,z),z); exp=x>7.05&&z<14.8?DARK:1.62; if(l) [yaw,pitch]=aim(...l); zoom=zoomT=zm||0; },state:()=>({x:pos.x,z:pos.z,yaw,pitch,tour:!!tour})};
  // 첫 화면은 방 안에서 두 상을 바라본다
  { home=()=>{ const wide=innerWidth>innerHeight; pos.set(-.5,EYE+S.floorY(0,6),wide?6.3:8.6); zoom=zoomT=rise=riseT=0; exp=1.62; [yaw,pitch]=aim(wide?-1.1:.05,wide?1.35:1.1,0); }; home(); frame(0); document.body.classList.add('ready'); }
  if(window.STEP) return;
  let t0=performance.now(),acc=0,cnt=0; const loop=now=>{ requestAnimationFrame(loop); const raw=(now-t0)/1000; t0=now; if(document.hidden) return; frame(clamp(raw,0,.05));  /* 첫 프레임이 길면 raw가 음수가 되어 카메라가 튄다 */ if(raw<.25){ acc+=raw; if(++cnt===45){ const a=acc/45; acc=cnt=0; if(a>.029&&dpr>.75){ dpr=Math.max(.75,dpr*.84); size(); } } } }; requestAnimationFrame(loop);
}
boot().catch(e=>{ console.error(e); $('load').textContent='장면을 여는 중 문제가 생겼습니다. 새로고침해 주세요.'; });
}
