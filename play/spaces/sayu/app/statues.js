/* 금동반가사유상 두 점: 국립중앙박물관이 공개한 3D 스캔(공공누리 1유형)을 웹용으로 줄인 것 */
{
const T=THREE,S=SAYU;
async function mesh(m){
  const st=new Blob([S.un(m.z)]).stream().pipeThrough(new DecompressionStream('gzip')), b=new Uint8Array(await new Response(st).arrayBuffer()), n=m.nv; let o=0;
  const pl=k=>{ const a=new Uint16Array(n*k); for(let c=0;c<k;c++){ let v=0; for(let i=0;i<n;i++){ v=(v+b[o+i]+(b[o+n+i]<<8))&65535; a[i*k+c]=v; } o+=2*n; } return a; };
  const q=pl(3),uv=pl(2),pos=new Float32Array(n*3),nr=new Int8Array(n*4); for(let i=0;i<n*3;i++){ const c=i%3; pos[i]=m.lo[c]+q[i]/65535*(m.hi[c]-m.lo[c]); }
  for(let c=0;c<3;c++) for(let i=0;i<n;i++) nr[i*4+c]=b[o++]<<24>>24; const ao=b.slice(o,o+n); o+=n;
  const ix=new Uint32Array(m.ni),L=m.ni; let hw=0; for(let i=0;i<L;i++){ const v=hw-(b[o+i]|b[o+L+i]<<8|b[o+2*L+i]<<16); ix[i]=v; if(v>=hw) hw=v+1; }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3)); g.setAttribute('normal',new T.BufferAttribute(nr,4,true)); g.setAttribute('uv',new T.BufferAttribute(uv,2,true)); g.setAttribute('ao',new T.BufferAttribute(ao,1,true)); g.setIndex(new T.BufferAttribute(ix,1)); return g;
}
S.statues=async(scene,R)=>{
  const big=!(matchMedia('(pointer:coarse)').matches||innerWidth<700)&&R.capabilities.maxTextureSize>=4096?4:2;
  const tex=(f,c)=>S.img(f).then(t=>{ t.anisotropy=8; if(c) t.colorSpace=T.SRGBColorSpace; return t; });
  await Promise.all([['bon2789',0,1.3],['deok3312',1,1.45]].map(async([k,i,gain])=>{
    const [g,c,n]=await Promise.all([mesh(SAYU_MESH[k]),tex(`${k}-c${big}`,1),tex(`${k}-n${big}`)]); delete SAYU_MESH[k];
    const m=new T.MeshStandardMaterial({map:c,normalMap:n,metalness:.5,roughness:.43,color:i?new T.Color(gain*.96,gain,gain*1.02):new T.Color(gain,gain,gain)}); m.normalScale.set(1,1);
    m.onBeforeCompile=s=>{ s.vertexShader='attribute float ao;varying float vAo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;');
      s.fragmentShader='varying float vAo;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); roughnessFactor=mix(.56,.34,smoothstep(.03,.28,lum)); // 닳아 금빛이 도는 곳이 더 매끈하다`)
       .replace('#include <aomap_fragment>',`float A=mix(.10,1.,vAo); reflectedLight.indirectDiffuse*=A; reflectedLight.indirectSpecular*=clamp(pow(saturate(dot(geometryNormal,geometryViewDir))+A,exp2(-16.*roughnessFactor-1.))-1.+A,0.,1.); float As=smoothstep(.0,.35,vAo); reflectedLight.directSpecular*=mix(.25,1.,As); reflectedLight.directDiffuse*=mix(.45,1.,As);`); };
    const o=new T.Mesh(g,m),p=S.PLACE[i]; o.position.set(p.x,p.y,p.z); o.rotation.y=p.yaw; o.castShadow=o.receiveShadow=true; scene.add(o); (S.figs=S.figs||[])[i]=o;
  }));
};
}
