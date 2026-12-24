/* Web Audio API Prosedürel Ses Motoru (HaritaSFX — sıfır ses dosyası, saf frekans & filtre sentezi) */
(function(){
  const STORE_KEY='harita_sfx_v1';
  let ctx=null,masterGain=null,comp=null,noiseBuf=null;
  let muted=false,volume=0.55;
  const lastPlayed=new Map(); /* key -> ms */
  const loops=new Map();      /* name -> { type, gain, stop(), update(p) } */

  try{
    const saved=JSON.parse(localStorage.getItem(STORE_KEY)||'null');
    if(saved&&typeof saved==='object'){
      if(typeof saved.muted==='boolean')muted=saved.muted;
      if(typeof saved.volume==='number'&&Number.isFinite(saved.volume))volume=Math.max(0,Math.min(1,saved.volume));
    }
  }catch(_){}

  function savePrefs(){
    try{localStorage.setItem(STORE_KEY,JSON.stringify({muted,volume:+volume.toFixed(2)}))}catch(_){}
  }

  function AudioCtor(){
    return (typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext))||null;
  }

  function ensureCtx(){
    if(ctx){
      if(ctx.state==='suspended'&&typeof ctx.resume==='function'){try{ctx.resume()}catch(_){}}
      return ctx;
    }
    const Ctor=AudioCtor();
    if(!Ctor)return null;
    try{
      ctx=new Ctor();
      masterGain=ctx.createGain();
      masterGain.gain.value=muted?0:volume;
      if(typeof ctx.createDynamicsCompressor==='function'){
        comp=ctx.createDynamicsCompressor();
        comp.threshold.value=-14;
        comp.knee.value=18;
        comp.ratio.value=6;
        comp.attack.value=0.004;
        comp.release.value=0.16;
        masterGain.connect(comp);
        comp.connect(ctx.destination);
      }else{
        masterGain.connect(ctx.destination);
      }
      /* 2 saniyelik yeniden kullanılabilir beyaz gürültü tamponu */
      const len=Math.floor((ctx.sampleRate||44100)*2);
      noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate||44100);
      const data=noiseBuf.getChannelData(0);
      for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
    }catch(_){
      ctx=null;
    }
    return ctx;
  }

  function applyMasterGain(){
    if(!ctx||!masterGain)return;
    const t=ctx.currentTime||0;
    const target=muted?0:volume;
    try{
      masterGain.gain.cancelScheduledValues(t);
      masterGain.gain.setTargetAtTime(target,t,0.025);
    }catch(_){
      masterGain.gain.value=target;
    }
  }

  function canTrigger(key,minGapMs=40){
    if(muted||volume<=0.001)return false;
    const now=Date.now();
    const prev=lastPlayed.get(key)||0;
    if(now-prev<minGapMs)return false;
    lastPlayed.set(key,now);
    return true;
  }

  function distGain(wx,wz,maxDist=60){
    if(wx==null||wz==null)return 1;
    if(typeof cam==='undefined'||!cam?.position)return 1;
    const d=Math.hypot((cam.position.x||0)-wx,(cam.position.z||0)-wz);
    if(d>=maxDist)return 0;
    const k=1-d/maxDist;
    return Math.max(0.08,k*k);
  }

  function makeNoise(ac,loop=false){
    const src=ac.createBufferSource();
    src.buffer=noiseBuf;
    src.loop=loop;
    return src;
  }

  function tone(ac,type,f0,f1,dur,gainPeak,delay=0,attack=0.004){
    const t0=(ac.currentTime||0)+delay;
    const osc=ac.createOscillator();
    const g=ac.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(Math.max(18,f0),t0);
    if(f1!=null&&f1!==f0){
      osc.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t0+Math.max(0.015,dur));
    }
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002,gainPeak),t0+attack);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+Math.max(attack+0.01,dur));
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0+dur+0.03);
  }

  function noiseBurst(ac,filterType,f0,f1,q,dur,gainPeak,delay=0,attack=0.005){
    const t0=(ac.currentTime||0)+delay;
    const src=makeNoise(ac,false);
    const flt=ac.createBiquadFilter();
    const g=ac.createGain();
    flt.type=filterType;
    flt.frequency.setValueAtTime(Math.max(30,f0),t0);
    if(f1!=null&&f1!==f0){
      flt.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+Math.max(0.02,dur));
    }
    flt.Q.value=q;
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002,gainPeak),t0+attack);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+Math.max(attack+0.015,dur));
    src.connect(flt);
    flt.connect(g);
    g.connect(masterGain);
    src.start(t0,Math.random()*0.9,dur+0.04);
  }

  /* ─── Tek Atımlık Prosedürel Ses Efektleri ─── */
  function cannon(heavy=1,vol=1,wx=null,wz=null){
    const dg=distGain(wx,wz,72);
    const v=Math.min(1.2,vol*dg);
    if(v<0.04||!canTrigger('cannon',45))return;
    const ac=ensureCtx();if(!ac)return;
    const h=Math.max(0.5,Math.min(1.6,heavy));
    tone(ac,'triangle',145/Math.sqrt(h),28/Math.sqrt(h),0.32*h,0.48*v,0,0.003);
    tone(ac,'sine',95/Math.sqrt(h),24,0.38*h,0.42*v,0,0.004);
    noiseBurst(ac,'lowpass',980/Math.sqrt(h),110,1.2,0.40*h,0.46*v,0,0.003);
    noiseBurst(ac,'bandpass',1800,420,1.6,0.10,0.22*v,0,0.002);
  }

  function explosion(size=1,vol=1,wx=null,wz=null){
    const dg=distGain(wx,wz,80);
    const v=Math.min(1.2,vol*dg);
    if(v<0.04||!canTrigger('exp',55))return;
    const ac=ensureCtx();if(!ac)return;
    const s=Math.max(0.5,Math.min(1.8,size));
    tone(ac,'sine',82/Math.sqrt(s),19,0.52*s,0.50*v,0,0.006);
    noiseBurst(ac,'lowpass',760,75,0.9,0.68*s,0.52*v,0,0.008);
    noiseBurst(ac,'bandpass',1350,240,1.4,0.26*s,0.20*v,0.02,0.005);
  }

  function ricochet(vol=1,wx=null,wz=null){
    const dg=distGain(wx,wz,62);
    const v=Math.min(1.1,vol*dg);
    if(v<0.04||!canTrigger('rico',60))return;
    const ac=ensureCtx();if(!ac)return;
    const base=2150+Math.random()*550;
    tone(ac,'sine',base,base*0.42,0.24,0.24*v,0,0.002);
    tone(ac,'triangle',base*1.28,base*1.65,0.16,0.14*v,0.02,0.003);
    noiseBurst(ac,'bandpass',3200,1400,4.0,0.07,0.16*v,0,0.002);
  }

  function hitPen(vol=1,wx=null,wz=null){
    const dg=distGain(wx,wz,66);
    const v=Math.min(1.1,vol*dg);
    if(v<0.04||!canTrigger('hit',45))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'triangle',210,48,0.18,0.34*v,0,0.002);
    noiseBurst(ac,'bandpass',1650,360,1.8,0.16,0.30*v,0,0.002);
  }

  function moduleBreak(kind='track',vol=1,wx=null,wz=null){
    const dg=distGain(wx,wz,58);
    const v=Math.min(1.1,vol*dg);
    if(v<0.04||!canTrigger('mod_'+kind,90))return;
    const ac=ensureCtx();if(!ac)return;
    const f=kind==='gun'?920:(kind==='engine'?280:560);
    tone(ac,'sawtooth',f,f*0.32,0.28,0.22*v,0,0.003);
    tone(ac,'square',f*1.45,f*0.65,0.14,0.12*v,0.04,0.004);
    noiseBurst(ac,'bandpass',1200,260,2.2,0.22,0.24*v,0,0.004);
  }

  function reloadReady(vol=0.85){
    if(!canTrigger('rel',180))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'triangle',480,620,0.055,0.16*vol,0,0.002);
    tone(ac,'sine',780,960,0.075,0.18*vol,0.055,0.002);
  }

  function smash(vol=0.95,wx=null,wz=null){
    const dg=distGain(wx,wz,55);
    const v=Math.min(1.1,vol*dg);
    if(v<0.04||!canTrigger('smash',65))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'triangle',145,42,0.22,0.30*v,0,0.004);
    noiseBurst(ac,'bandpass',820,180,1.1,0.30,0.34*v,0,0.004);
  }

  function missile(vol=1){
    if(!canTrigger('mis',120))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'sawtooth',260,115,0.24,0.18*vol,0,0.004);
    noiseBurst(ac,'bandpass',460,2100,1.8,0.28,0.34*vol,0,0.008);
    noiseBurst(ac,'bandpass',1850,420,1.4,0.48,0.26*vol,0.16,0.02);
  }

  function flare(vol=0.95){
    if(!canTrigger('flr',140))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'sine',340,140,0.09,0.20*vol,0,0.002);
    noiseBurst(ac,'highpass',1600,900,0.9,0.26,0.26*vol,0,0.003);
  }

  function lockTone(locked=false,vol=0.65){
    if(!canTrigger(locked?'lock_hi':'lock_lo',locked?125:240))return;
    const ac=ensureCtx();if(!ac)return;
    if(locked){
      tone(ac,'sine',1340,1360,0.095,0.15*vol,0,0.004);
      tone(ac,'triangle',1680,1700,0.095,0.09*vol,0,0.004);
    }else{
      tone(ac,'sine',760,810,0.065,0.12*vol,0,0.004);
    }
  }

  function warnBeep(vol=0.75){
    if(!canTrigger('warn',420))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'square',920,880,0.075,0.11*vol,0,0.003);
    tone(ac,'square',700,660,0.085,0.11*vol,0.095,0.003);
  }

  function chuteOpen(vol=1){
    if(!canTrigger('chute',250))return;
    const ac=ensureCtx();if(!ac)return;
    /* Kumaş şaklaması (SNAP) + kubbe doluşu (WHOOSH) */
    noiseBurst(ac,'bandpass',2200,900,1.6,0.07,0.36*vol,0,0.002);
    tone(ac,'sine',105,38,0.32,0.36*vol,0.02,0.006);
    noiseBurst(ac,'lowpass',1150,210,0.8,0.68,0.42*vol,0.03,0.015);
  }

  function jumpWhoosh(vol=0.9){
    if(!canTrigger('jump',200))return;
    const ac=ensureCtx();if(!ac)return;
    noiseBurst(ac,'bandpass',320,1080,1.3,0.22,0.24*vol,0,0.01);
    noiseBurst(ac,'bandpass',980,300,1.1,0.24,0.18*vol,0.14,0.01);
  }

  function chime(ok=true,vol=0.85){
    if(!canTrigger('chime',160))return;
    const ac=ensureCtx();if(!ac)return;
    if(ok){
      tone(ac,'triangle',523.25,523.25,0.16,0.16*vol,0,0.005);
      tone(ac,'triangle',659.25,659.25,0.18,0.17*vol,0.09,0.005);
      tone(ac,'triangle',783.99,783.99,0.28,0.19*vol,0.18,0.005);
    }else{
      tone(ac,'sawtooth',290,220,0.18,0.14*vol,0,0.005);
      tone(ac,'sawtooth',210,130,0.28,0.16*vol,0.12,0.005);
    }
  }

  function sword(vol=0.8,wx=null,wz=null){
    const dg=distGain(wx,wz,44);
    const v=Math.min(1,vol*dg);
    if(v<0.04||!canTrigger('sword',60))return;
    const ac=ensureCtx();if(!ac)return;
    const b=1650+Math.random()*450;
    tone(ac,'triangle',b,b*0.62,0.14,0.14*v,0,0.002);
    noiseBurst(ac,'highpass',2400,1500,2.2,0.08,0.14*v,0,0.002);
  }

  function bow(vol=0.8,wx=null,wz=null){
    const dg=distGain(wx,wz,48);
    const v=Math.min(1,vol*dg);
    if(v<0.04||!canTrigger('bow',65))return;
    const ac=ensureCtx();if(!ac)return;
    tone(ac,'triangle',310,135,0.11,0.18*v,0,0.002);
    noiseBurst(ac,'bandpass',1900,720,2.0,0.09,0.12*v,0.01,0.003);
  }

  function toolHit(kind='wood',vol=0.85){
    if(!canTrigger('tool_'+kind,65))return;
    const ac=ensureCtx();if(!ac)return;
    if(kind==='stone'){
      tone(ac,'triangle',1180,680,0.11,0.18*vol,0,0.002);
      noiseBurst(ac,'bandpass',2200,900,2.5,0.07,0.14*vol,0,0.002);
    }else if(kind==='dirt'){
      noiseBurst(ac,'lowpass',620,180,0.9,0.14,0.22*vol,0,0.006);
    }else if(kind==='build'){
      tone(ac,'sine',145,62,0.12,0.26*vol,0,0.003);
      tone(ac,'triangle',420,560,0.09,0.12*vol,0.04,0.004);
    }else{
      tone(ac,'triangle',210,82,0.10,0.24*vol,0,0.002);
      noiseBurst(ac,'bandpass',950,320,1.4,0.08,0.16*vol,0,0.002);
    }
  }

  /* ─── Sürekli Dinamik Döngü Sesleri (Motor / Jet / Rüzgâr) ─── */
  function startLoop(name,type='wind'){
    if(loops.has(name)){
      if(loops.get(name).type===type)return;
      stopLoop(name);
    }
    const ac=ensureCtx();
    if(!ac)return;
    const out=ac.createGain();
    out.gain.value=0.0001;
    out.connect(masterGain);

    const nodes=[];
    let updateFn=()=>{};

    if(type==='tankEngine'){
      const osc1=ac.createOscillator(),osc2=ac.createOscillator(),flt=ac.createBiquadFilter();
      osc1.type='sawtooth';osc2.type='triangle';
      osc1.frequency.value=44;osc2.frequency.value=22;
      flt.type='lowpass';flt.frequency.value=190;flt.Q.value=2.0;
      const g2=ac.createGain();g2.gain.value=0.65;
      osc1.connect(flt);osc2.connect(g2);g2.connect(flt);flt.connect(out);
      osc1.start();osc2.start();
      nodes.push(osc1,osc2,g2,flt,out);
      updateFn=({intensity=0.2,active=true}={})=>{
        const t=ac.currentTime||0;
        const k=Math.max(0,Math.min(1,intensity));
        osc1.frequency.setTargetAtTime(38+k*58,t,0.08);
        osc2.frequency.setTargetAtTime(19+k*29,t,0.08);
        flt.frequency.setTargetAtTime(140+k*320,t,0.08);
        out.gain.setTargetAtTime(active?(0.045+k*0.095):0.0001,t,0.09);
      };
    }else if(type==='propEngine'){
      const osc=ac.createOscillator(),lfo=ac.createOscillator(),lfoG=ac.createGain(),flt=ac.createBiquadFilter();
      osc.type='sawtooth';osc.frequency.value=62;
      lfo.type='sine';lfo.frequency.value=18;lfoG.gain.value=14;
      flt.type='lowpass';flt.frequency.value=320;flt.Q.value=1.5;
      lfo.connect(lfoG);lfoG.connect(osc.frequency);
      osc.connect(flt);flt.connect(out);
      osc.start();lfo.start();
      nodes.push(osc,lfo,lfoG,flt,out);
      updateFn=({throttle=0.5,active=true}={})=>{
        const t=ac.currentTime||0;
        const k=Math.max(0,Math.min(1,throttle));
        osc.frequency.setTargetAtTime(46+k*76,t,0.08);
        lfo.frequency.setTargetAtTime(11+k*21,t,0.08);
        flt.frequency.setTargetAtTime(200+k*460,t,0.08);
        out.gain.setTargetAtTime(active?(0.03+k*0.075):0.0001,t,0.09);
      };
    }else if(type==='jetEngine'){
      const nSrc=makeNoise(ac,true),flt=ac.createBiquadFilter(),turb=ac.createOscillator(),tG=ac.createGain();
      flt.type='bandpass';flt.frequency.value=520;flt.Q.value=0.75;
      turb.type='sine';turb.frequency.value=210;tG.gain.value=0.05;
      nSrc.connect(flt);flt.connect(out);
      turb.connect(tG);tG.connect(out);
      nSrc.start();turb.start();
      nodes.push(nSrc,flt,turb,tG,out);
      updateFn=({throttle=0.5,active=true}={})=>{
        const t=ac.currentTime||0;
        const k=Math.max(0,Math.min(1,throttle));
        flt.frequency.setTargetAtTime(280+k*1250,t,0.09);
        turb.frequency.setTargetAtTime(160+k*320,t,0.09);
        tG.gain.setTargetAtTime(0.02+k*0.04,t,0.09);
        out.gain.setTargetAtTime(active?(0.04+k*0.14):0.0001,t,0.09);
      };
    }else{
      /* Rüzgâr uğultusu (Wingsuit dalış hızı & yakın uçuşla dinamik olarak yükselir!) */
      const nSrc=makeNoise(ac,true),flt=ac.createBiquadFilter(),whist=ac.createOscillator(),wG=ac.createGain();
      flt.type='bandpass';flt.frequency.value=480;flt.Q.value=1.1;
      whist.type='sine';whist.frequency.value=540;wG.gain.value=0.0001;
      nSrc.connect(flt);flt.connect(out);
      whist.connect(wG);wG.connect(out);
      nSrc.start();whist.start();
      nodes.push(nSrc,flt,whist,wG,out);
      updateFn=({speedNorm=0,proximity=false,active=true}={})=>{
        const t=ac.currentTime||0;
        const k=Math.max(0,Math.min(1.2,speedNorm));
        flt.frequency.setTargetAtTime(240+k*1150+(proximity?280:0),t,0.08);
        flt.Q.setTargetAtTime(0.9+k*1.1,t,0.08);
        whist.frequency.setTargetAtTime(420+k*560,t,0.08);
        wG.gain.setTargetAtTime(k>0.65?(k-0.65)*0.08:0.0001,t,0.1);
        out.gain.setTargetAtTime(active?(0.015+k*0.18+(proximity?0.05:0)):0.0001,t,0.08);
      };
    }

    loops.set(name,{
      type,
      update:updateFn,
      stop(){
        try{
          const t=ac.currentTime||0;
          out.gain.cancelScheduledValues(t);
          out.gain.setTargetAtTime(0.0001,t,0.02);
        }catch(_){}
        setTimeout(()=>{
          nodes.forEach(n=>{
            try{if(typeof n.stop==='function')n.stop()}catch(_){}
            try{if(typeof n.disconnect==='function')n.disconnect()}catch(_){}
          });
        },80);
      }
    });
  }

  function updateLoop(name,params){
    const lp=loops.get(name);
    if(!lp)return;
    if(muted||volume<=0.001){
      try{lp.update({...params,active:false})}catch(_){}
      return;
    }
    try{lp.update(params)}catch(_){}
  }

  function stopLoop(name){
    const lp=loops.get(name);
    if(!lp)return;
    loops.delete(name);
    lp.stop();
  }

  function stopAllLoops(){
    for(const name of [...loops.keys()])stopLoop(name);
  }

  /* ─── UI Senkronizasyonu (Üst Çubuk & Ayarlar) ─── */
  function syncAudioUI(){
    const btn=document.getElementById('sfxToggleBtn');
    if(btn){
      btn.textContent=muted||volume<=0.001?'🔇':'🔊';
      btn.title=muted?'Sesi aç (Web Audio)':'Sesi kapat (Web Audio)';
      btn.setAttribute('aria-pressed',muted?'false':'true');
      btn.classList.toggle('on',!muted&&volume>0.001);
    }
    const rng=document.getElementById('setSfxVol');
    const out=document.getElementById('setSfxVolVal');
    if(rng)rng.value=String(Math.round(volume*100));
    if(out)out.textContent=muted?'Kapalı':'%'+Math.round(volume*100);
  }

  function setMuted(m){
    muted=!!m;
    savePrefs();
    applyMasterGain();
    syncAudioUI();
    if(!muted&&volume>0.05)chime(true,0.45);
  }
  function setVolume(v){
    volume=Math.max(0,Math.min(1,+v||0));
    if(volume>0.01&&muted)muted=false;
    savePrefs();
    applyMasterGain();
    syncAudioUI();
  }

  /* İlk kullanıcı etkileşiminde tarayıcı AudioContext kilidini sessizce aç */
  function unlockOnce(){
    ensureCtx();
    if(ctx&&ctx.state==='running'){
      if(typeof removeEventListener==='function'){
        removeEventListener('pointerdown',unlockOnce,true);
        removeEventListener('keydown',unlockOnce,true);
      }
    }
  }
  if(typeof addEventListener==='function'){
    addEventListener('pointerdown',unlockOnce,true);
    addEventListener('keydown',unlockOnce,true);
  }

  const toggleBtn=document.getElementById('sfxToggleBtn');
  if(toggleBtn)toggleBtn.onclick=()=>setMuted(!muted);
  const volRng=document.getElementById('setSfxVol');
  if(volRng)volRng.oninput=()=>setVolume((+volRng.value||0)/100);
  const testBtn=document.getElementById('setSfxTestBtn');
  if(testBtn)testBtn.onclick=()=>{if(muted)setMuted(false);chime(true,0.8)};
  syncAudioUI();

  window.HaritaSFX={
    unlock:ensureCtx,
    isMuted:()=>muted,
    getVolume:()=>volume,
    setMuted,
    setVolume,
    cannon,
    explosion,
    ricochet,
    hitPen,
    moduleBreak,
    reloadReady,
    smash,
    missile,
    flare,
    lockTone,
    warnBeep,
    chuteOpen,
    jumpWhoosh,
    chime,
    sword,
    bow,
    toolHit,
    startLoop,
    updateLoop,
    stopLoop,
    stopAllLoops
  };
})();
