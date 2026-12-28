/* 방의 소리: 낮은 공기 소리와 드문 울림. 파일 없이 합성 */
{ let A,out,on=false;
SAYU.sound={start(){ if(A){ A.resume(); return; } try{ A=new (window.AudioContext||webkitAudioContext)(); out=A.createGain(); out.gain.value=0; out.connect(A.destination); out.gain.linearRampToValueAtTime(on?.5:0,A.currentTime+1.5);
  const n=A.sampleRate*6,b=A.createBuffer(2,n,A.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); let l=0; for(let i=0;i<n;i++){ l=l*.985+(Math.random()*2-1)*.015; d[i]=l*4; } for(let i=0;i<8000;i++){ const k=i/8000; d[i]=d[i]*k+d[n-8000+i]*(1-k); } }
  const s=A.createBufferSource(); s.buffer=b; s.loop=true; s.loopEnd=(n-8000)/A.sampleRate; const f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=210; const g=A.createGain(); g.gain.value=.16; s.connect(f).connect(g).connect(out); s.start(); }catch(e){ A=null; } },
 step(){ if(!A||!on) return; const t=A.currentTime,o=A.createOscillator(),g=A.createGain(); o.frequency.setValueAtTime(82+Math.random()*14,t); o.frequency.exponentialRampToValueAtTime(48,t+.09); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+.16); o.connect(g).connect(out); o.start(t); o.stop(t+.18); },
 set(v){ on=v; if(v&&!A) this.start(); else if(A){ out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(v?.5:0,A.currentTime,.3); } },
 hide(h){ if(A) h?A.suspend():A.resume(); } }; }
