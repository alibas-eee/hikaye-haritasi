/* Hikâye Haritası Harici Modu: ✈️ Uçuş Simülatörü (mods/ucus-sim-modu.js)
   Haritada serbest uçuş: 3 uçak sınıfı (Pervaneli, Savaş Jeti, Çift Kanatlı),
   6-DOF aerodinamik fizik (tırmanış/dalış/yatış/stall/iniş/kalkış),
   yapay ufuk & kokpit göstergeleri, 3 kamera modu, 3B bulutlar, halka parkuru ve online kol uçuşu. */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const FLT_CSS=`
#fltTopBar,#fltBottomBar,#fltMinimapBox,#fltLeftGauge,#fltRightGauge,#fltHelpBox,#fltQuickBar,#fltMobPad{pointer-events:auto}
#fltQuickBar{position:absolute;top:10px;left:10px;display:flex;gap:5px;z-index:25;padding:4px 6px;border-radius:10px}
#fltQuickBar button{font-size:11.5px;padding:4px 8px;background:var(--glass-btn);border-color:var(--glass-line)}
#fltQuickBar button.on{background:var(--panel);border-color:var(--acc)}
#fltMobPad{position:absolute;left:10px;right:10px;bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;z-index:20}
.fltMobCol{display:flex;flex-direction:column;gap:6px;pointer-events:auto;touch-action:none}
.fltMobGrid{display:grid;grid-template-columns:repeat(3,44px);grid-template-rows:repeat(3,44px);gap:4px}
.fltMobRow{display:flex;gap:5px;justify-content:flex-end}
.fltMobBtn{min-width:44px;min-height:44px;border-radius:11px;font:700 12.5px system-ui,sans-serif;background:rgba(12,20,30,.78);color:#f8fafc;border:1px solid rgba(148,163,184,.45);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;padding:0 8px}
.fltMobBtn:active{background:rgba(56,189,248,.45);transform:scale(.95)}
.fltMobBtn.fire{background:linear-gradient(135deg,#dc2626,#ea580c);border-color:#fca5a5;min-width:68px;min-height:52px;font-size:13.5px}
.fltMobBtn.flare{background:linear-gradient(135deg,#d97706,#ca8a04);border-color:#fde68a}
#fltTopBar{align-self:center;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 11px;font-size:12px;z-index:14}
#fltTopBar button{font-size:12px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
#fltTopBar button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#fltBottomBar{align-self:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 13px;font-size:11.5px;z-index:14;max-width:calc(100vw - 20px)}
#fltLeftGauge,#fltRightGauge{position:absolute;top:50%;transform:translateY(-50%);padding:8px 10px;width:128px;font:600 11.5px/1.45 Consolas,monospace;display:flex;flex-direction:column;gap:4px;z-index:12;pointer-events:none}
#fltLeftGauge{left:12px}
#fltRightGauge{right:12px;text-align:right}
.fltBarWrap{height:7px;border-radius:99px;background:rgba(0,0,0,.32);border:1px solid var(--glass-line);overflow:hidden}
.fltBarFill{height:100%;background:#38bdf8;transition:width .08s}
.fltBarFill.ab{background:linear-gradient(90deg,#f59e0b,#ef4444)}
#fltHorizonWrap{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:260px;height:260px;pointer-events:none;z-index:11}
#view #fltHorizonCanvas,#fltHorizonCanvas{position:static !important;display:block;width:260px;height:260px;background:transparent;pointer-events:none}
#fltWarnBanner{position:absolute;left:50%;top:72px;transform:translateX(-50%);padding:6px 15px;border-radius:8px;background:rgba(127,29,29,.92);border:2px solid #f87171;color:#fee2e2;font:700 13px system-ui,sans-serif;pointer-events:none;z-index:16;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#fltWarnBanner.ok{background:rgba(14,74,52,.92);border-color:#34d399;color:#d1fae5}
#fltMinimapBox{position:absolute;right:12px;bottom:64px;padding:6px;display:flex;flex-direction:column;gap:4px;z-index:13}
#view #fltMinimapCanvas,#fltMinimapCanvas{position:static !important;display:block;width:min(156px,24vh);height:min(156px,24vh);aspect-ratio:1/1;border-radius:6px;border:1px solid var(--glass-line);background:#0c1722;flex:none}
.fltMmHead{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700}
.fltMmHead button{padding:1px 6px;font-size:10.5px;min-width:20px}
#fltCompass{position:absolute;left:50%;top:48px;transform:translateX(-50%);padding:2px 12px;border-radius:99px;background:rgba(8,16,24,.72);border:1px solid rgba(125,211,252,.4);color:#e0f2fe;font:700 11.5px Consolas,monospace;pointer-events:none;z-index:12;white-space:nowrap}
#fltTargetBox{position:absolute;width:48px;height:48px;transform:translate(-50%,-50%);border:2px dashed #fbbf24;border-radius:6px;pointer-events:none;z-index:13;transition:border-color .12s,box-shadow .12s}
#fltTargetBox.locking{border-style:solid;border-color:#f97316;box-shadow:0 0 10px rgba(249,115,22,.65)}
#fltTargetBox.locked{border-style:solid;border-color:#ef4444;box-shadow:0 0 14px rgba(239,68,68,.92)}
#fltTargetBox.off{width:34px;height:34px;border-style:dotted;border-color:#f87171;opacity:.88}
#fltTargetLbl{position:absolute;left:50%;top:-22px;transform:translateX(-50%);padding:1px 7px;border-radius:99px;background:rgba(10,14,20,.82);color:#fde68a;font:700 10.5px Consolas,monospace;white-space:nowrap;border:1px solid rgba(251,191,36,.45)}
#fltTargetBox.locked #fltTargetLbl{color:#fecaca;border-color:#ef4444;background:rgba(127,29,29,.88)}
#fltScoreBox{position:absolute;top:52px;left:12px;padding:7px 10px;min-width:190px;max-width:260px;font:600 11.5px/1.4 system-ui,sans-serif;z-index:13;display:flex;flex-direction:column;gap:4px;pointer-events:auto}
.fltScRow{display:flex;align-items:center;gap:6px;padding:2px 5px;border-radius:5px;background:var(--glass-btn)}
.fltScRow.me{box-shadow:inset 3px 0 0 var(--acc)}
.fltScRow .nm{margin-right:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:740px){
  #fltLeftGauge,#fltRightGauge{width:104px;font-size:10.5px;padding:6px 7px}
  #fltHorizonWrap,#view #fltHorizonCanvas,#fltHorizonCanvas{width:190px;height:190px}
  #fltMinimapBox{right:8px;bottom:auto;top:52px}
  #view #fltMinimapCanvas,#fltMinimapCanvas{width:110px;height:110px}
}
`;

  const AIRCRAFT_TYPES={
    prop:{
      id:'prop',icon:'🛩️',name:'Pervaneli (Keşif)',
      maxSpeed:24,cruiseSpeed:15,stallSpeed:5.2,
      accel:13,climbPower:1.2,rollRate:2.35,pitchRate:1.55,yawRate:1.15,bankTurn:1.45,
      color:0xf8fafc,accent:0x2563eb,wingSpan:2.35,len:1.75
    },
    jet:{
      id:'jet',icon:'✈️',name:'Savaş Jeti',
      maxSpeed:44,cruiseSpeed:26,stallSpeed:8.8,
      accel:26,climbPower:1.85,rollRate:3.7,pitchRate:2.25,yawRate:1.35,bankTurn:1.85,
      color:0x94a3b8,accent:0x0ea5e9,wingSpan:2.10,len:2.25
    },
    biplane:{
      id:'biplane',icon:'🛸',name:'Çift Kanatlı',
      maxSpeed:20,cruiseSpeed:12.5,stallSpeed:4.2,
      accel:12,climbPower:1.1,rollRate:2.8,pitchRate:1.85,yawRate:1.45,bankTurn:1.7,
      color:0xdc2626,accent:0xfef3c7,wingSpan:2.15,len:1.58
    }
  };

  let A=null,mounted=false;
  let rootGroup=null,fxGroup=null,cloudGroup=null,ringGroup=null;
  let rafId=0,lastTs=0,lastRafMs=0,bgTimer=0,savedCam=null,savedFogDensity=null;

  /* Uçak durumu */
  const plane={
    typeId:'prop',
    x:0,y:18,z:0,
    yaw:0,pitch:0,roll:0,
    speed:15,throttle:0.62,
    vy:0,onGround:false,crashed:false,crashTimer:0,
    airbrake:false,gearDown:true,
    camYawOff:0,camPitchOff:0,
    mesh:null
  };

  let camMode=0; /* 0: Takip (3. şahıs), 1: Kokpit (1. şahıs), 2: Sinematik (yandan) */
  const CAM_NAMES=['🎥 Takip','🪟 Kokpit','🎬 Sinematik'];
  let invertPitch=false; /* false: S/↓ burun yukarı, W/↑ burun aşağı; true: tersi */
  let mouseYoke=false;   /* İsteğe bağlı fare ile kanat/burun kontrolü */
  let showHud=true,showMinimap=true,showClouds=true,menusVisible=true,mobPadOn=false;
  const isTouchDevice=()=>((typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)||(typeof window!=='undefined'&&window.innerWidth<=820));
  let ringsActive=false,ringsCleared=0;
  const skyRings=[]; /* {x,y,z,rotY,cleared,mesh} */
  /* Kaçan Hedef Uçak, Online PvP İt Dalaşı & Güdümlü Füze Sistemi */
  let targetMode=false,targetsShot=0,targetRespawnTimer=0;
  let pvpEnabled=true,showPvpScore=true;
  let targetJet=null; /* {x,y,z,yaw,pitch,roll,speed,evadePhase,evadeSide,flareCd,alive,mesh} */
  let lockProgress=0,lockedTargetKey='',missileCooldown=0,flareCooldown=0,missileSide=1,missileSeq=1,lockWarnCd=0;
  const missiles=[]; /* {id,isLocal,ownerId,ownerName,targetKind,targetId,x,y,z,vx,vy,vz,speed,locked,turnRate,age,maxAge,trailCd,mesh} */
  const handledHits=new Set();
  const pvpScores=new Map(); /* peerId -> {id,name,kills,deaths} */
  const fxList=[],trailClock={t:0};
  const keysDown=new Set();
  const remotePlanes=new Map(); /* peerId -> {id,name,typeId,x,y,z,yaw,pitch,roll,thr,netX,netY,netZ,netYaw,netPitch,netRoll,ts,mesh} */
  let netUnsubs=[],netTimer=0,mmClock=0,hudClock=0,warnTimer=0,warnText='',warnIsOk=false;
  let mmBgCanvas=null,mmBgN=0;
  let dragLook=false,lastDrag=null,ptrDownPos=null,ptrDownBtn=-1;
  let mobStick={pid:null,sx:0,sy:0,roll:0,pitch:0,moved:false};
  const touchPts=new Map();
  let twoFingerMy=null,lastTapMs=0;
  let keyDownFn=null,keyUpFn=null,wheelFn=null,blurFn=null,ptrDownFn=null,ptrMoveFn=null,ptrUpFn=null;

  const el=id=>document.getElementById(id);
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function angleDiff(t,c){let d=t-c;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
  function isOnline(){return !!(A?.net&&A.net.isOnline&&A.net.isOnline())}
  function myPeerId(){return (A?.net&&typeof A.net.myId==='function'?A.net.myId():'')||''}
  function escHtml(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  function canUseWeapons(){return targetMode||(isOnline()&&pvpEnabled)}
  function ensurePvpScore(pid,name){
    if(!pid)return null;
    let s=pvpScores.get(pid);
    if(!s){s={id:pid,name:name||'Pilot',kills:0,deaths:0};pvpScores.set(pid,s)}
    else if(name)s.name=name;
    return s;
  }
  function getLockTargetObj(kind,id){
    if(kind==='ai')return (targetMode&&targetJet&&targetJet.alive)?targetJet:null;
    if(kind==='peer'){
      if(id===myPeerId())return !plane.crashed?{id,name:myPilotName(),x:plane.x,y:plane.y,z:plane.z,yaw:plane.yaw,pitch:plane.pitch,speed:plane.speed,alive:true}:null;
      const rp=remotePlanes.get(id);
      return (rp&&!rp.crashed)?{id:rp.id,name:rp.name,x:rp.x,y:rp.y,z:rp.z,yaw:rp.yaw,pitch:rp.pitch,speed:rp.speed||18,alive:true}:null;
    }
    return null;
  }
  function pickBestLockCandidate(){
    const cands=[];
    if(targetMode&&targetJet&&targetJet.alive){
      cands.push({kind:'ai',id:'__ai__',key:'ai:__ai__',name:'HEDEF JET',x:targetJet.x,y:targetJet.y,z:targetJet.z,yaw:targetJet.yaw,pitch:targetJet.pitch,speed:targetJet.speed});
    }
    if(isOnline()&&pvpEnabled){
      remotePlanes.forEach(rp=>{
        if(!rp.crashed){
          cands.push({kind:'peer',id:rp.id,key:'peer:'+rp.id,name:rp.name||'Pilot',x:rp.x,y:rp.y,z:rp.z,yaw:rp.yaw,pitch:rp.pitch,speed:rp.speed||18});
        }
      });
    }
    if(!cands.length)return null;
    const pcp=Math.cos(plane.pitch);
    const pfx=Math.sin(plane.yaw)*pcp,pfy=Math.sin(plane.pitch),pfz=Math.cos(plane.yaw)*pcp;
    let best=null,bestScore=-1e9;
    for(const c of cands){
      const dx=c.x-plane.x,dy=c.y-plane.y,dz=c.z-plane.z;
      const dist=Math.max(0.1,Math.hypot(dx,dy,dz));
      const cosAng=(pfx*dx+pfy*dy+pfz*dz)/dist;
      const inCone=dist<140&&cosAng>0.78;
      let sc=(inCone?100:0)+cosAng*40-dist*0.25;
      if(c.key===lockedTargetKey&&inCone)sc+=18; /* Kilit kararlılığı */
      if(sc>bestScore){bestScore=sc;best={...c,dist,cosAng,inCone}}
    }
    return best;
  }
  function updateSeekerLock(dt){
    if(flareCooldown>0)flareCooldown=Math.max(0,flareCooldown-dt);
    if(lockWarnCd>0)lockWarnCd=Math.max(0,lockWarnCd-dt);
    const cand=pickBestLockCandidate();
    if(!cand||plane.crashed){
      lockProgress=0;lockedTargetKey='';
      return null;
    }
    if(cand.key!==lockedTargetKey){
      lockedTargetKey=cand.key;
      lockProgress=0;
    }
    if(cand.inCone){
      const prevLocked=lockProgress>=0.98;
      lockProgress=clamp(lockProgress+dt*1.25,0,1);
      if(lockProgress>0.12)A?.sfx?.lockTone(lockProgress>=0.95,0.65);
      if(!prevLocked&&lockProgress>=0.98){
        showBanner(`🔴 ${cand.name} KİLİTLENDİ! [F] veya [Sol Tık] ile ateşle!`,false,1.4);
      }
      if(cand.kind==='peer'&&lockProgress>=0.45&&lockWarnCd<=0&&isOnline()){
        lockWarnCd=0.7;
        A.net.send('lockWarn',{targetId:cand.id,fromName:myPilotName()});
      }
    }else{
      lockProgress=clamp(lockProgress-dt*0.65,0,1);
    }
    return cand;
  }
  function deployFlares(){
    if(!mounted||plane.crashed)return false;
    if(flareCooldown>0){
      showBanner(`⏳ Fişek doluyor (${flareCooldown.toFixed(1)}s)…`,false,0.7);
      return false;
    }
    flareCooldown=4.5;
    const fx=plane.x-Math.sin(plane.yaw)*1.3,fy=plane.y-0.35,fz=plane.z-Math.cos(plane.yaw)*1.3;
    spawnFxBurst(fx,fy,fz,0xfef08a,14,0.34);
    spawnFxBurst(fx,fy-0.2,fz,0xff9f1c,8,0.28);
    A?.sfx?.flare(0.95);
    /* Bize doğru gelen füzelerin kilidini boz! */
    let decoyed=0;
    const myId=myPeerId();
    for(const m of missiles){
      if(m.locked&&m.targetKind==='peer'&&m.targetId===myId){
        if(Math.hypot(m.x-plane.x,m.y-plane.y,m.z-plane.z)<36){
          m.locked=false;decoyed++;
        }
      }
    }
    if(isOnline())A.net.send('flare',{ownerId:myId,x:+fx.toFixed(2),y:+fy.toFixed(2),z:+fz.toFixed(2)});
    showBanner(decoyed?'🔥 FİŞEK ATILDI! Gelen füze şaşırtıldı!':'🔥 Savunma fişekleri atıldı!',true,1.6);
    return true;
  }
  function spawnMissile3D(cfg){
    ensureSceneRoot();
    const THREE=A.THREE;
    const mg=new THREE.Group();
    const mBody=new THREE.MeshLambertMaterial({color:0xf8fafc});mBody.userData={ownMat:true};
    const mTip=new THREE.MeshBasicMaterial({color:cfg.isLocal?0xef4444:0xf97316});mTip.userData={ownMat:true};
    const mPlume=new THREE.MeshBasicMaterial({color:0xff9f1c,transparent:true,opacity:0.95});mPlume.userData={ownMat:true};
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,1.05,6),mBody);
    body.rotation.x=Math.PI/2;
    const tip=new THREE.Mesh(new THREE.ConeGeometry(0.065,0.28,6),mTip);
    tip.rotation.x=Math.PI/2;tip.position.z=0.65;
    const plume=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.75,6),mPlume);
    plume.rotation.x=-Math.PI/2;plume.position.z=-0.88;
    mg.add(body,tip,plume);
    mg.position.set(cfg.x,cfg.y,cfg.z);
    if(typeof mg.lookAt==='function')mg.lookAt(cfg.x+cfg.vx,cfg.y+cfg.vy,cfg.z+cfg.vz);
    fxGroup.add(mg);
    spawnFxBurst(cfg.x,cfg.y,cfg.z,0xffe066,6,0.28);
    missiles.push({...cfg,age:0,maxAge:7.0,trailCd:0,mesh:mg});
  }
  function applyPvpHit(msg){
    if(!msg||!msg.missileId||handledHits.has(msg.missileId))return;
    handledHits.add(msg.missileId);
    for(let i=missiles.length-1;i>=0;i--){
      if(missiles[i].id===msg.missileId){
        if(missiles[i].mesh&&fxGroup){fxGroup.remove(missiles[i].mesh);disposeGroup(missiles[i].mesh)}
        missiles.splice(i,1);
      }
    }
    spawnFxBurst(msg.x,msg.y,msg.z,0xff5400,26,0.68);
    spawnFxBurst(msg.x,msg.y+0.4,msg.z,0xfde047,16,0.52);
    spawnFxBurst(msg.x,msg.y+0.2,msg.z,0x475569,12,0.48);
    A?.sfx?.explosion(1.4,0.95,msg.x,msg.z);
    const sh=ensurePvpScore(msg.shooterId,msg.shooterName);
    const vc=ensurePvpScore(msg.victimId,msg.victimName);
    if(sh)sh.kills++;
    if(vc)vc.deaths++;
    const myId=myPeerId();
    if(msg.victimId===myId){
      triggerCrash(`💥 ${msg.shooterName||'Rakip'} seni güdümlü füze ile vurdu! Yeniden doğuluyor…`);
    }else if(msg.shooterId===myId){
      A?.sfx?.chime(true,0.85);
      showBanner(`💥 ${msg.victimName||'Rakip'} DÜŞÜRÜLDÜ! (+1 Vurma)`,true,2.8);
    }else{
      showBanner(`💥 ${msg.shooterName||'Pilot'} → ${msg.victimName||'Pilot'} düşürdü!`,true,2.0);
    }
    renderPvpScoreboard();
  }
  function renderPvpScoreboard(){
    const box=el('fltScoreBox');if(!box)return;
    const onl=isOnline()&&pvpEnabled&&showPvpScore;
    box.hidden=!onl;
    if(!onl)return;
    const myId=myPeerId();
    ensurePvpScore(myId,myPilotName());
    const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    peers.forEach(p=>{if(p?.id)ensurePvpScore(p.id,p.name)});
    const rows=[...pvpScores.values()].sort((a,b)=>(b.kills-a.kills)||(a.deaths-b.deaths));
    const listHtml=rows.map((r,i)=>`<div class="fltScRow ${r.id===myId?'me':''}">
      <span>${i===0&&r.kills>0?'🏆':(i+1)+'.'}</span>
      <span class="nm">${escHtml(r.name)}${r.id===myId?' (Sen)':''}</span>
      <span style="color:#4ee8a0">${r.kills}🎯</span>
      <span style="color:#f87171">${r.deaths}💀</span>
    </div>`).join('');
    box.innerHTML=`<div style="display:flex;align-items:center;gap:6px"><b style="margin-right:auto">⚔️ İt Dalaşı Skoru</b><button id="fltScResetBtn" type="button" style="font-size:10px;padding:1px 5px">Sıfırla</button></div>${listHtml}`;
    if(el('fltScResetBtn'))el('fltScResetBtn').onclick=()=>{
      pvpScores.forEach(s=>{s.kills=0;s.deaths=0});
      renderPvpScoreboard();
    };
  }

  function myPilotName(){
    const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    const me=peers.find(p=>p.id===myPeerId());
    return me?.name||'Pilot';
  }

  function showBanner(msg,isOk=false,dur=2.2){
    warnText=msg;warnIsOk=!!isOk;warnTimer=dur;
    const b=el('fltWarnBanner');
    if(b){b.textContent=msg;b.classList.toggle('ok',warnIsOk);b.hidden=false}
  }

  function mapPeakY(){
    if(!A?.S?.h)return 4;
    let mx=0;
    const h=A.S.h;
    const step=Math.max(1,Math.floor(h.length/1024));
    for(let i=0;i<h.length;i+=step)if(h[i]>mx)mx=h[i];
    return mx*0.4+0.4;
  }

  function groundYAt(wx,wz){
    if(!A)return 0.4;
    const N=A.getN();
    if(Math.abs(wx)>=N*0.5||Math.abs(wz)>=N*0.5)return 0.4;
    return A.surfY(wx,wz);
  }

  function isWaterAt(wx,wz){
    const ci=A?.cellAt?.(wx,wz);
    return ci!=null&&A.S.t[ci]===0&&A.S.o[ci]!=='bridge';
  }

  /* ─── 3B Uçak Modelleri (Pervaneli / Savaş Jeti / Çift Kanatlı) ─── */
  function disposeGroup(g){
    if(!g)return;
    g.traverse(o=>{
      if(o.geometry&&!Object.values(A?.G||{}).includes(o.geometry))try{o.geometry.dispose()}catch(_){}
      if(o.material){
        const ms=Array.isArray(o.material)?o.material:[o.material];
        ms.forEach(m=>{
          if(m.map&&m.userData?.ownMap)try{m.map.dispose()}catch(_){}
          if(m.userData?.ownMat)try{m.dispose()}catch(_){}
        });
      }
    });
  }

  function makeNameSprite(label){
    const c=document.createElement('canvas');c.width=192;c.height=40;
    const g=c.getContext('2d');if(!g)return null;
    g.fillStyle='rgba(8,16,26,0.78)';g.fillRect(6,6,180,28);
    g.strokeStyle='#38bdf8';g.lineWidth=2;g.strokeRect(6,6,180,28);
    g.fillStyle='#f1f5f9';g.font='bold 14px system-ui,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(label.slice(0,18),96,20);
    const tx=new A.THREE.CanvasTexture(c);tx.needsUpdate=true;
    const mat=new A.THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false});
    mat.userData={ownMat:true,ownMap:true};
    const sp=new A.THREE.Sprite(mat);
    sp.scale.set(2.4,0.5,1);sp.position.set(0,1.4,0);
    return sp;
  }

  function buildAircraftMesh(typeId,pilotLabel=''){
    const THREE=A.THREE;
    const sp=AIRCRAFT_TYPES[typeId]||AIRCRAFT_TYPES.prop;
    const grp=new THREE.Group();
    if(grp.rotation)grp.rotation.order='YXZ';

    const mkMat=(col,basic=false,op=1)=>{
      const cfg={color:col};
      if(op<1){cfg.transparent=true;cfg.opacity=op}
      const m=basic?new THREE.MeshBasicMaterial(cfg):new THREE.MeshLambertMaterial(cfg);
      m.userData={ownMat:true};return m;
    };
    const matBody=mkMat(sp.color);
    const matAcc=mkMat(sp.accent);
    const matDark=mkMat(0x1f2937);
    const matGlass=mkMat(0x38bdf8,false,0.75);
    const matFlame=mkMat(0xff9f1c,true,0.88);
    const matFlameCore=mkMat(0xe0f2fe,true,0.92);

    let propPivot=null,afterburner=null;

    if(typeId==='jet'){
      /* ✈️ Savaş Jeti */
      const fuse=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.28,1.95),matBody);
      const nose=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.68,8),matDark);
      nose.rotation.x=Math.PI/2;nose.position.set(0,-0.01,1.30);
      const canopy=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.18,0.68),matGlass);
      canopy.position.set(0,0.18,0.38);
      /* Ok açılı delta kanatlar */
      const wMain=new THREE.Mesh(new THREE.BoxGeometry(2.05,0.055,0.68),matBody);
      wMain.position.set(0,-0.02,-0.08);
      const wStripe=new THREE.Mesh(new THREE.BoxGeometry(2.08,0.06,0.14),matAcc);
      wStripe.position.set(0,-0.015,-0.25);
      /* Kanat ucu füzeleri */
      [-1.04,1.04].forEach(sx=>{
        const mis=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.032,0.62,6),matAcc);
        mis.rotation.x=Math.PI/2;mis.position.set(sx,-0.02,-0.10);
        grp.add(mis);
      });
      /* Çift açılı dikey kuyruk + yatay stabilize */
      const hStab=new THREE.Mesh(new THREE.BoxGeometry(1.05,0.045,0.34),matBody);
      hStab.position.set(0,0.02,-0.88);
      [-0.20,0.20].forEach(sx=>{
        const fin=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.44,0.38),matAcc);
        fin.position.set(sx,0.24,-0.82);
        fin.rotation.z=sx>0?-0.24:0.24;
        grp.add(fin);
      });
      /* Motor nozulu + dinamik art yakıcı (afterburner) alevi */
      const noz=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.14,0.24,8),matDark);
      noz.rotation.x=Math.PI/2;noz.position.set(0,0,-1.04);
      afterburner=new THREE.Group();
      afterburner.position.set(0,0,-1.14);
      const fl1=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.75,8),matFlame);
      fl1.rotation.x=-Math.PI/2;fl1.position.z=-0.36;
      const fl2=new THREE.Mesh(new THREE.ConeGeometry(0.065,0.48,8),matFlameCore);
      fl2.rotation.x=-Math.PI/2;fl2.position.z=-0.22;
      afterburner.add(fl1,fl2);
      grp.add(fuse,nose,canopy,wMain,wStripe,hStab,noz,afterburner);
    }else if(typeId==='biplane'){
      /* 🛸 Klasik Çift Kanatlı */
      const fuse=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.30,1.45),matBody);
      const cowling=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.19,0.28,10),matAcc);
      cowling.rotation.x=Math.PI/2;cowling.position.set(0,0,0.78);
      const wingBot=new THREE.Mesh(new THREE.BoxGeometry(2.05,0.05,0.42),matBody);
      wingBot.position.set(0,-0.08,0.18);
      const wingTop=new THREE.Mesh(new THREE.BoxGeometry(2.18,0.05,0.44),matAcc);
      wingTop.position.set(0,0.38,0.22);
      /* Kanat arası dikmeler */
      [-0.78,-0.28,0.28,0.78].forEach(sx=>{
        const strut=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.46,0.04),matDark);
        strut.position.set(sx,0.15,0.20);
        grp.add(strut);
      });
      const tailH=new THREE.Mesh(new THREE.BoxGeometry(0.82,0.04,0.26),matAcc);
      tailH.position.set(0,0.06,-0.68);
      const tailV=new THREE.Mesh(new THREE.BoxGeometry(0.045,0.34,0.30),matBody);
      tailV.position.set(0,0.22,-0.68);
      const wind=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.12,0.04),matGlass);
      wind.position.set(0,0.20,-0.05);wind.rotation.x=-0.35;
      /* İniş takımı tekerlekleri */
      [-0.22,0.22].forEach(sx=>{
        const leg=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.24,0.04),matDark);
        leg.position.set(sx,-0.22,0.28);
        const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.05,8),matDark);
        wh.rotation.z=Math.PI/2;wh.position.set(sx,-0.32,0.28);
        grp.add(leg,wh);
      });
      propPivot=new THREE.Group();propPivot.position.set(0,0,0.94);
      const blade=new THREE.Mesh(new THREE.BoxGeometry(0.76,0.07,0.025),matDark);
      const hub=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.12,6),matAcc);
      hub.rotation.x=Math.PI/2;hub.position.z=0.05;
      propPivot.add(blade,hub);
      grp.add(fuse,cowling,wingBot,wingTop,tailH,tailV,wind,propPivot);
    }else{
      /* 🛩️ Pervaneli Keşif Uçağı (Cessna tarzı üstten kanatlı) */
      const fuse=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.32,1.58),matBody);
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.08,1.50),matAcc);
      stripe.position.set(0,0.01,-0.02);
      const nose=new THREE.Mesh(new THREE.BoxGeometry(0.30,0.26,0.34),matAcc);
      nose.position.set(0,-0.02,0.88);
      const canopy=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.20,0.52),matGlass);
      canopy.position.set(0,0.18,0.22);
      const wing=new THREE.Mesh(new THREE.BoxGeometry(2.38,0.06,0.48),matBody);
      wing.position.set(0,0.28,0.12);
      const wingTips=new THREE.Mesh(new THREE.BoxGeometry(2.42,0.065,0.14),matAcc);
      wingTips.position.set(0,0.285,0.12);
      [-0.55,0.55].forEach(sx=>{
        const st=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.42,0.03),matDark);
        st.position.set(sx*0.65,0.09,0.12);st.rotation.z=sx>0?-0.68:0.68;
        grp.add(st);
      });
      const tailH=new THREE.Mesh(new THREE.BoxGeometry(0.92,0.045,0.28),matBody);
      tailH.position.set(0,0.06,-0.72);
      const tailV=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.42,0.32),matAcc);
      tailV.position.set(0,0.24,-0.72);
      [-0.24,0.24].forEach(sx=>{
        const leg=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.22,0.04),matDark);
        leg.position.set(sx,-0.22,0.20);
        const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.05,8),matDark);
        wh.rotation.z=Math.PI/2;wh.position.set(sx,-0.31,0.20);
        grp.add(leg,wh);
      });
      propPivot=new THREE.Group();propPivot.position.set(0,-0.01,1.07);
      const b1=new THREE.Mesh(new THREE.BoxGeometry(0.84,0.065,0.022),matDark);
      const hub=new THREE.Mesh(new THREE.ConeGeometry(0.065,0.13,6),matBody);
      hub.rotation.x=Math.PI/2;hub.position.z=0.05;
      propPivot.add(b1,hub);
      grp.add(fuse,stripe,nose,canopy,wing,wingTips,tailH,tailV,propPivot);
    }

    if(pilotLabel){
      const spLbl=makeNameSprite(pilotLabel);
      if(spLbl)grp.add(spLbl);
    }
    return {grp,propPivot,afterburner};
  }

  function ensureSceneRoot(){
    if(rootGroup||!A?.scene)return;
    const THREE=A.THREE;
    rootGroup=new THREE.Group();rootGroup.name='flightSimRoot';
    fxGroup=new THREE.Group();
    cloudGroup=new THREE.Group();
    ringGroup=new THREE.Group();
    rootGroup.add(fxGroup,cloudGroup,ringGroup);
    A.scene.add(rootGroup);
    buildClouds();
  }

  function buildClouds(){
    if(!cloudGroup||!A?.THREE)return;
    disposeGroup(cloudGroup);
    while(cloudGroup.children.length)cloudGroup.remove(cloudGroup.children[0]);
    const THREE=A.THREE;
    const N=A.getN();
    const baseAlt=Math.max(24,mapPeakY()+10);
    const cnt=clamp(Math.round(N*0.28),14,34);
    const cMat=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0.82});
    cMat.userData={ownMat:true};
    for(let i=0;i<cnt;i++){
      const cg=new THREE.Group();
      const cx=(Math.random()-0.5)*N*1.15;
      const cz=(Math.random()-0.5)*N*1.15;
      const cy=baseAlt+Math.random()*16;
      const sc=1.4+Math.random()*2.0;
      const puffs=3+Math.floor(Math.random()*3);
      for(let p=0;p<puffs;p++){
        const m=new THREE.Mesh(new THREE.BoxGeometry((1.8+Math.random()*1.6)*sc,(0.65+Math.random()*0.45)*sc,(1.5+Math.random()*1.4)*sc),cMat);
        m.position.set((p-puffs*0.5)*1.2*sc,(Math.random()-0.5)*0.4*sc,(Math.random()-0.5)*1.1*sc);
        cg.add(m);
      }
      cg.position.set(cx,cy,cz);
      cg.userData={drift:0.35+Math.random()*0.45};
      cloudGroup.add(cg);
    }
    cloudGroup.visible=showClouds;
  }

  function rebuildSkyRings(){
    if(!ringGroup||!A?.THREE)return;
    disposeGroup(ringGroup);
    while(ringGroup.children.length)ringGroup.remove(ringGroup.children[0]);
    skyRings.length=0;
    ringsCleared=0;
    if(!ringsActive)return;

    const THREE=A.THREE;
    const N=A.getN();
    const radSpan=Math.min(N*0.36,42);
    const ringCount=10;
    for(let i=0;i<ringCount;i++){
      const ang=(i/ringCount)*Math.PI*2;
      const r=radSpan*(0.55+0.4*Math.sin(i*1.9));
      const rx=Math.cos(ang)*r,rz=Math.sin(ang)*r;
      const gy=groundYAt(rx,rz);
      const ry=gy+6.5+(i%3)*4.5;
      const g=new THREE.Group();
      const mat=new THREE.MeshBasicMaterial({color:0xfbbf24,transparent:true,opacity:0.9,side:THREE.DoubleSide});
      mat.userData={ownMat:true};
      const ringGeo=new THREE.RingGeometry(2.35,2.95,24);
      const m=new THREE.Mesh(ringGeo,mat);
      g.add(m);
      g.position.set(rx,ry,rz);
      g.rotation.y=-ang;
      ringGroup.add(g);
      skyRings.push({x:rx,y:ry,z:rz,rotY:-ang,cleared:false,mesh:g,mat});
    }
    showBanner(`🎯 Halka Parkuru: 10 altın halka yerleştirildi!`,true,2.4);
  }

  /* ─── Kaçan Hedef Uçak (Aggressor Jet) & Güdümlü Füze ─── */
  function clearTargetAndMissiles(){
    if(targetJet?.mesh&&rootGroup){
      rootGroup.remove(targetJet.mesh.grp);
      disposeGroup(targetJet.mesh.grp);
    }
    targetJet=null;lockProgress=0;targetRespawnTimer=0;
    for(const ms of missiles){
      if(ms.mesh&&fxGroup){fxGroup.remove(ms.mesh);disposeGroup(ms.mesh)}
    }
    missiles.length=0;
    if(el('fltTargetBox'))el('fltTargetBox').hidden=true;
  }

  function buildAggressorJetMesh(){
    const THREE=A.THREE;
    const grp=new THREE.Group();
    if(grp.rotation)grp.rotation.order='YXZ';
    const mkMat=(col,basic=false,op=1)=>{
      const cfg={color:col};if(op<1){cfg.transparent=true;cfg.opacity=op}
      const m=basic?new THREE.MeshBasicMaterial(cfg):new THREE.MeshLambertMaterial(cfg);
      m.userData={ownMat:true};return m;
    };
    const matBody=mkMat(0xb91c1c);
    const matDark=mkMat(0x18181b);
    const matTrim=mkMat(0xfbbf24);
    const matFlame=mkMat(0xff4500,true,0.92);
    const fuse=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.32,2.15),matBody);
    const nose=new THREE.Mesh(new THREE.ConeGeometry(0.20,0.75,8),matDark);
    nose.rotation.x=Math.PI/2;nose.position.set(0,-0.01,1.42);
    const wMain=new THREE.Mesh(new THREE.BoxGeometry(2.35,0.06,0.74),matBody);
    wMain.position.set(0,-0.02,-0.10);
    const wBand=new THREE.Mesh(new THREE.BoxGeometry(2.38,0.068,0.16),matTrim);
    wBand.position.set(0,-0.015,-0.28);
    const hStab=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.05,0.36),matDark);
    hStab.position.set(0,0.02,-0.96);
    [-0.22,0.22].forEach(sx=>{
      const fin=new THREE.Mesh(new THREE.BoxGeometry(0.055,0.48,0.42),matTrim);
      fin.position.set(sx,0.26,-0.90);fin.rotation.z=sx>0?-0.24:0.24;
      grp.add(fin);
    });
    const ab=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.95,8),matFlame);
    ab.rotation.x=-Math.PI/2;ab.position.set(0,0,-1.55);
    const lbl=makeNameSprite('🎯 HEDEF JET');
    if(lbl)grp.add(lbl);
    grp.add(fuse,nose,wMain,wBand,hStab,ab);
    return {grp,afterburner:ab};
  }

  function spawnTargetJet(){
    if(!targetMode||!A)return;
    ensureSceneRoot();
    if(targetJet?.mesh&&rootGroup){
      rootGroup.remove(targetJet.mesh.grp);disposeGroup(targetJet.mesh.grp);
    }
    const N=A.getN();
    const fwdX=Math.sin(plane.yaw),fwdZ=Math.cos(plane.yaw);
    const sx=clamp(plane.x+fwdX*30,-N*0.42,N*0.42);
    const sz=clamp(plane.z+fwdZ*30,-N*0.42,N*0.42);
    const sy=Math.max(groundYAt(sx,sz)+10,Math.max(plane.y+0.8,mapPeakY()+5));
    const mesh=buildAggressorJetMesh();
    rootGroup.add(mesh.grp);
    targetJet={
      x:sx,y:sy,z:sz,
      yaw:plane.yaw+(Math.random()-0.5)*0.2,
      pitch:0,roll:0,
      speed:plane.typeId==='jet'?26:16,
      evadePhase:0.2,
      evadeSide:Math.random()<0.5?1:-1,
      flareCd:1.5,trailCd:0,alive:true,mesh
    };
    lockProgress=0;
    showBanner('🎯 Kaçan hedef uçak belirdi! Burnunu ona çevirip kilitle ve F (veya Sol Tık) ile güdümlü füze at!',true,2.8);
  }

  function stepTargetJet(dt){
    if(!targetMode)return;
    if(!targetJet||!targetJet.alive){
      if(targetRespawnTimer>0){
        targetRespawnTimer-=dt;
        if(targetRespawnTimer<=0)spawnTargetJet();
      }
      lockProgress=0;
      if(el('fltTargetBox'))el('fltTargetBox').hidden=true;
      return;
    }

    const tj=targetJet;
    const N=A.getN();
    tj.evadePhase+=dt*1.35;
    if(tj.flareCd>0)tj.flareCd=Math.max(0,tj.flareCd-dt);

    /* Oyuncudan kaçış + harita içi kalma + tehdit altında keskin manevra */
    const dxP=tj.x-plane.x,dyP=tj.y-plane.y,dzP=tj.z-plane.z;
    const distP=Math.max(0.1,Math.hypot(dxP,dyP,dzP));
    const incomingMissile=missiles.some(m=>m.locked&&Math.hypot(m.x-tj.x,m.y-tj.y,m.z-tj.z)<26);

    let desiredYaw=tj.yaw;
    const lim=N*0.44;
    if(Math.abs(tj.x)>lim||Math.abs(tj.z)>lim){
      /* Harita sınırından merkeze zarif dönüş */
      desiredYaw=Math.atan2(-tj.x,-tj.z);
    }else if(incomingMissile){
      /* Füze yaklaşınca sert kaçış dönüşü + ısı şaşırtıcı fişek (flare) */
      desiredYaw=tj.yaw+tj.evadeSide*1.8;
      if(tj.flareCd<=0){
        tj.flareCd=1.8;
        spawnFxBurst(tj.x,tj.y-0.3,tj.z,0xfef08a,6,0.28);
      }
    }else if(distP<34){
      /* Oyuncu yaklaşınca önden kaç + S çiz */
      const awayYaw=Math.atan2(dxP,dzP);
      desiredYaw=awayYaw+Math.sin(tj.evadePhase)*0.95;
    }else{
      /* Geniş devriye kavisleri (oyuncu yetişebilsin diye aşırı uzaklaşmaz) */
      const toPlayerYaw=Math.atan2(-dxP,-dzP);
      desiredYaw=(distP>68?toPlayerYaw:tj.yaw)+Math.sin(tj.evadePhase*0.7)*0.55;
    }

    const yawDiff=angleDiff(desiredYaw,tj.yaw);
    const turnRate=incomingMissile?1.55:1.20;
    tj.yaw+=clamp(yawDiff,-turnRate*dt,turnRate*dt);
    const targetRoll=clamp(-yawDiff*1.1,-1.15,1.15);
    tj.roll+=(targetRoll-tj.roll)*Math.min(1,dt*5);

    /* İrtifa yönetimi: dağların üzerinden rahatça süzül */
    const aheadX=tj.x+Math.sin(tj.yaw)*10,aheadZ=tj.z+Math.cos(tj.yaw)*10;
    const safeAlt=Math.max(groundYAt(tj.x,tj.z),groundYAt(aheadX,aheadZ))+9.0+Math.sin(tj.evadePhase*0.6)*4.5;
    const targetAlt=clamp(safeAlt,11,Math.max(36,mapPeakY()+14));
    const altErr=targetAlt-tj.y;
    const desiredPitch=clamp(altErr*0.09,-0.45,0.52);
    tj.pitch+=(desiredPitch-tj.pitch)*Math.min(1,dt*3.5);

    /* Oyuncunun uçağına göre dengeli kaçış hızı (kovalamaca keyifli ve yakalanabilir olsun!) */
    const pSp=AIRCRAFT_TYPES[plane.typeId]||AIRCRAFT_TYPES.prop;
    const baseSpd=pSp.cruiseSpeed*(incomingMissile?1.18:0.96);
    tj.speed+=(baseSpd-tj.speed)*Math.min(1,dt*2.5);

    const cp=Math.cos(tj.pitch);
    tj.x+=Math.sin(tj.yaw)*cp*tj.speed*dt;
    tj.y+=Math.sin(tj.pitch)*tj.speed*dt;
    tj.z+=Math.cos(tj.yaw)*cp*tj.speed*dt;
    const minY=groundYAt(tj.x,tj.z)+2.5;
    if(tj.y<minY)tj.y=minY;

    if(tj.mesh){
      tj.mesh.grp.position.set(tj.x,tj.y,tj.z);
      tj.mesh.grp.rotation.set(-tj.pitch,tj.yaw,-tj.roll);
      if(tj.mesh.afterburner){
        tj.mesh.afterburner.scale.set(0.95,0.95,0.8+Math.random()*0.45);
      }
    }

    /* Kırmızı/turuncu egzoz duman izi (gökyüzünde kolay seçilsin) */
    tj.trailCd+=dt;
    if(tj.trailCd>=0.065&&fxGroup&&A?.THREE){
      tj.trailCd=0;
      const mat=new A.THREE.MeshBasicMaterial({color:0xfca5a5,transparent:true,opacity:0.52});
      mat.userData={ownMat:true};
      const m=new A.THREE.Mesh(A.G?.ball||new A.THREE.SphereGeometry(0.14,5,4),mat);
      m.position.set(tj.x-Math.sin(tj.yaw)*1.4,tj.y,tj.z-Math.cos(tj.yaw)*1.4);
      m.scale.setScalar(0.24);
      fxGroup.add(m);
      fxList.push({mesh:m,age:0,max:0.95,vx:0,vy:0.08,vz:0,s0:0.24});
    }
  }

  function fireHomingMissile(){
    if(!mounted||plane.crashed||!canUseWeapons())return false;
    if(missileCooldown>0){
      showBanner(`⏳ Füze hazırlanıyor (${missileCooldown.toFixed(1)}s)…`,false,0.7);
      return false;
    }
    ensureSceneRoot();
    missileCooldown=2.0;
    missileSide=-missileSide;

    const cp=Math.cos(plane.pitch);
    const fx=Math.sin(plane.yaw)*cp,fy=Math.sin(plane.pitch),fz=Math.cos(plane.yaw)*cp;
    const rx=Math.cos(plane.yaw)*missileSide*0.95,rz=-Math.sin(plane.yaw)*missileSide*0.95;
    const sx=plane.x+rx+fx*0.6,sy=plane.y-0.12+fy*0.6,sz=plane.z+rz+fz*0.6;
    const initSpd=Math.max(plane.speed+14,32);

    const cand=pickBestLockCandidate();
    const hasLock=!!(cand&&cand.key===lockedTargetKey&&lockProgress>=0.40);
    const fullLock=hasLock&&lockProgress>=0.95;
    const msId='ms_'+(myPeerId()||'loc')+'_'+(missileSeq++);
    const turnRate=fullLock?11.5:(hasLock?5.5:0);
    const msCfg={
      id:msId,isLocal:true,
      ownerId:myPeerId()||'loc',ownerName:myPilotName(),
      targetKind:hasLock?cand.kind:'',targetId:hasLock?cand.id:'',
      x:sx,y:sy,z:sz,
      vx:fx*initSpd,vy:fy*initSpd,vz:fz*initSpd,
      speed:initSpd,locked:hasLock,turnRate
    };
    spawnMissile3D(msCfg);
    A?.sfx?.missile(1.0);
    if(isOnline()&&pvpEnabled){
      A.net.send('missile',{
        id:msId,ownerId:msCfg.ownerId,ownerName:msCfg.ownerName,
        targetKind:msCfg.targetKind,targetId:msCfg.targetId,
        x:+sx.toFixed(2),y:+sy.toFixed(2),z:+sz.toFixed(2),
        vx:+msCfg.vx.toFixed(2),vy:+msCfg.vy.toFixed(2),vz:+msCfg.vz.toFixed(2),
        speed:+initSpd.toFixed(2),locked:hasLock,turnRate
      });
    }
    showBanner(fullLock?`🚀 ${cand.name} ÜZERİNE GÜDÜMLÜ FÜZE ATEŞLENDİ!`:(hasLock?'🚀 Güdümlü füze fırlatıldı (kısmi kilit)!':'🚀 Füze ateşlendi (kilitsiz — düz uçuş)'),true,1.2);
    return true;
  }

  function stepMissiles(dt){
    if(missileCooldown>0)missileCooldown=Math.max(0,missileCooldown-dt);
    for(let i=missiles.length-1;i>=0;i--){
      const m=missiles[i];
      m.age+=dt;
      m.speed=Math.min(72,m.speed+42*dt);

      const tgt=m.locked?getLockTargetObj(m.targetKind,m.targetId):null;
      /* Orantılı güdüm (homing): hedef uçağın (AI veya Online Oyuncu) öngörülen konumuna keskin yönel */
      if(m.locked&&tgt&&tgt.alive){
        const d=Math.hypot(tgt.x-m.x,tgt.y-m.y,tgt.z-m.z);
        const leadT=clamp(d/Math.max(24,m.speed),0,0.45);
        const tcp=Math.cos(tgt.pitch||0);
        const tx=tgt.x+Math.sin(tgt.yaw||0)*tcp*(tgt.speed||18)*leadT;
        const ty=tgt.y+Math.sin(tgt.pitch||0)*(tgt.speed||18)*leadT;
        const tz=tgt.z+Math.cos(tgt.yaw||0)*tcp*(tgt.speed||18)*leadT;

        const dx=tx-m.x,dy=ty-m.y,dz=tz-m.z;
        const dl=Math.max(0.001,Math.hypot(dx,dy,dz));
        const curL=Math.max(0.001,Math.hypot(m.vx,m.vy,m.vz));
        const cx=m.vx/curL,cy=m.vy/curL,cz=m.vz/curL;
        const blend=1-Math.exp(-(m.turnRate||8)*dt);
        let nx=cx+(dx/dl-cx)*blend,ny=cy+(dy/dl-cy)*blend,nz=cz+(dz/dl-cz)*blend;
        const nl=Math.max(0.001,Math.hypot(nx,ny,nz));
        m.vx=(nx/nl)*m.speed;m.vy=(ny/nl)*m.speed;m.vz=(nz/nl)*m.speed;
      }else{
        const curL=Math.max(0.001,Math.hypot(m.vx,m.vy,m.vz));
        m.vx=(m.vx/curL)*m.speed;m.vy=(m.vy/curL)*m.speed;m.vz=(m.vz/curL)*m.speed;
      }

      const prevX=m.x,prevY=m.y,prevZ=m.z;
      m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;
      if(m.mesh){
        m.mesh.position.set(m.x,m.y,m.z);
        if(typeof m.mesh.lookAt==='function')m.mesh.lookAt(m.x+m.vx,m.y+m.vy,m.z+m.vz);
      }

      /* Yoğun beyaz roket duman izi */
      m.trailCd+=dt;
      if(m.trailCd>=0.022&&fxGroup&&A?.THREE){
        m.trailCd=0;
        const mat=new A.THREE.MeshBasicMaterial({color:0xf8fafc,transparent:true,opacity:0.78});
        mat.userData={ownMat:true};
        const sm=new A.THREE.Mesh(A.G?.ball||new A.THREE.SphereGeometry(0.14,5,4),mat);
        sm.position.set(m.x,m.y,m.z);sm.scale.setScalar(0.22);
        fxGroup.add(sm);
        fxList.push({mesh:sm,age:0,max:0.75,vx:0,vy:0.15,vz:0,s0:0.22});
      }

      const segDistTo=(px,py,pz)=>{
        const sx=m.x-prevX,sy=m.y-prevY,sz=m.z-prevZ;
        const sl2=sx*sx+sy*sy+sz*sz;
        const tProj=sl2>1e-6?clamp(((px-prevX)*sx+(py-prevY)*sy+(pz-prevZ)*sz)/sl2,0,1):1;
        return Math.hypot(prevX+sx*tProj-px,prevY+sy*tProj-py,prevZ+sz*tProj-pz);
      };

      /* 1. AI Kaçan Uçak isabet kontrolü */
      let hitAi=false,hitPeer=null;
      if(m.isLocal&&targetMode&&targetJet&&targetJet.alive){
        if(segDistTo(targetJet.x,targetJet.y,targetJet.z)<3.8)hitAi=true;
      }
      /* 2. Online PvP Oyuncu isabet kontrolü (ateşleyen oyuncu otoritatif olarak onaylar!) */
      if(!hitAi&&m.isLocal&&isOnline()&&pvpEnabled){
        for(const rp of remotePlanes.values()){
          if(rp.crashed)continue;
          if(segDistTo(rp.x,rp.y,rp.z)<3.8){hitPeer=rp;break}
        }
      }
      const hitGround=m.y<=groundYAt(m.x,m.z)+0.25||m.age>=m.maxAge;

      if(hitAi||hitPeer||hitGround){
        if(m.mesh&&fxGroup){fxGroup.remove(m.mesh);disposeGroup(m.mesh)}
        missiles.splice(i,1);
        if(hitAi&&targetJet){
          targetJet.alive=false;
          targetsShot++;
          lockProgress=0;
          A?.sfx?.explosion(1.35,1.0);
          A?.sfx?.chime(true,0.8);
          if(targetJet.mesh&&rootGroup){rootGroup.remove(targetJet.mesh.grp);disposeGroup(targetJet.mesh.grp);targetJet.mesh=null}
          spawnFxBurst(targetJet.x,targetJet.y,targetJet.z,0xff5400,26,0.68);
          spawnFxBurst(targetJet.x,targetJet.y+0.4,targetJet.z,0xfde047,16,0.52);
          spawnFxBurst(targetJet.x,targetJet.y+0.2,targetJet.z,0x475569,12,0.48);
          targetRespawnTimer=2.2;
          showBanner(`💥 HEDEF VURULDU! Toplam Düşürülen: ${targetsShot} — Yeni hedef geliyor…`,true,2.6);
        }else if(hitPeer){
          const hitMsg={
            missileId:m.id,shooterId:m.ownerId,shooterName:m.ownerName,
            victimId:hitPeer.id,victimName:hitPeer.name,
            x:+hitPeer.x.toFixed(2),y:+hitPeer.y.toFixed(2),z:+hitPeer.z.toFixed(2)
          };
          A.net.send('hit',hitMsg);
          applyPvpHit(hitMsg);
        }else{
          spawnFxBurst(m.x,m.y,m.z,0xf97316,10,0.36);
        }
      }
    }
  }

  function renderTargetLockOverlay(cand){
    const box=el('fltTargetBox'),lbl=el('fltTargetLbl');
    if(!box||!lbl)return;
    if(!cand||!A?.cam||!A?.THREE?.Vector3){
      box.hidden=true;return;
    }
    try{
      if(typeof A.cam.updateMatrixWorld==='function')A.cam.updateMatrixWorld();
      const rect=A.view?.getBoundingClientRect?A.view.getBoundingClientRect():{width:1000,height:600};
      const v=new A.THREE.Vector3(cand.x,cand.y,cand.z).project(A.cam);
      const distM=Math.round(Math.hypot(cand.x-plane.x,cand.y-plane.y,cand.z-plane.z)*10);
      let sx=(v.x*0.5+0.5)*rect.width;
      let sy=(-v.y*0.5+0.5)*rect.height;
      let offScreen=v.z>=1||sx<24||sx>rect.width-24||sy<24||sy>rect.height-24;
      if(v.z>=1){sx=rect.width-sx;sy=rect.height-sy}
      sx=clamp(sx,28,Math.max(28,rect.width-28));
      sy=clamp(sy,64,Math.max(64,rect.height-68));
      box.style.left=sx+'px';
      box.style.top=sy+'px';
      box.hidden=false;
      const isLocked=lockProgress>=0.95;
      const isLocking=!isLocked&&lockProgress>0.08;
      box.classList.toggle('locked',isLocked);
      box.classList.toggle('locking',isLocking);
      box.classList.toggle('off',offScreen);
      const tag=cand.name||'HEDEF';
      if(isLocked)lbl.textContent=`🔴 ${tag} KİLİTLİ! [F] · ${distM}m`;
      else if(isLocking)lbl.textContent=`🟡 ${tag} %${Math.round(lockProgress*100)} · ${distM}m`;
      else lbl.textContent=`🎯 ${tag} · ${distM}m`;
    }catch(_){box.hidden=true}
  }

  function spawnFxBurst(x,y,z,hex,count=12,scale=0.35){
    if(!fxGroup||!A?.THREE)return;
    const THREE=A.THREE;
    for(let i=0;i<count;i++){
      const mat=new THREE.MeshBasicMaterial({color:hex,transparent:true,opacity:0.9});
      mat.userData={ownMat:true};
      const m=new THREE.Mesh(A.G?.ball||new THREE.SphereGeometry(0.18,5,4),mat);
      m.position.set(x,y,z);
      m.scale.setScalar(scale*(0.5+Math.random()*0.8));
      fxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=1.5+Math.random()*4.2;
      fxList.push({mesh:m,age:0,max:0.5+Math.random()*0.4,vx:Math.cos(a)*sp,vy:(Math.random()-0.2)*3.5,vz:Math.sin(a)*sp,s0:scale});
    }
  }

  function mountPlayerAircraft(typeId){
    plane.typeId=AIRCRAFT_TYPES[typeId]?typeId:'prop';
    if(plane.mesh&&rootGroup){
      rootGroup.remove(plane.mesh.grp);
      disposeGroup(plane.mesh.grp);
      plane.mesh=null;
    }
    ensureSceneRoot();
    plane.mesh=buildAircraftMesh(plane.typeId);
    rootGroup.add(plane.mesh.grp);
    syncHudButtons();
  }

  function resetPlaneInAir(){
    const N=A.getN();
    const sp=AIRCRAFT_TYPES[plane.typeId]||AIRCRAFT_TYPES.prop;
    plane.x=0;plane.z=-Math.min(18,N*0.24);
    const gy=groundYAt(plane.x,plane.z);
    plane.y=Math.max(gy+10,mapPeakY()+6);
    plane.yaw=0;plane.pitch=0;plane.roll=0;
    plane.speed=sp.cruiseSpeed;
    plane.throttle=0.65;
    plane.vy=0;plane.onGround=false;plane.crashed=false;plane.crashTimer=0;
    plane.airbrake=false;plane.camYawOff=0;plane.camPitchOff=0;
    if(plane.mesh)plane.mesh.grp.visible=camMode!==1;
    showBanner(`✈️ ${sp.name} havalandı!`,true,1.8);
  }

  function placeOnRunway(){
    const N=A.getN();
    let bestX=0,bestZ=0,bestFlat=1e9;
    for(let r=0;r<N*0.35;r+=2){
      for(let a=0;a<8;a++){
        const wx=Math.cos(a*Math.PI/4)*r,wz=Math.sin(a*Math.PI/4)*r;
        if(isWaterAt(wx,wz))continue;
        const ci=A.cellAt(wx,wz);
        if(ci==null||A.S.o[ci])continue;
        const y0=groundYAt(wx,wz);
        const diff=Math.abs(groundYAt(wx,wz+3)-y0)+Math.abs(groundYAt(wx,wz+6)-y0);
        if(diff<bestFlat){bestFlat=diff;bestX=wx;bestZ=wz}
        if(diff<0.1)break;
      }
      if(bestFlat<0.1)break;
    }
    plane.x=bestX;plane.z=bestZ;
    plane.y=groundYAt(bestX,bestZ)+0.34;
    plane.yaw=0;plane.pitch=0;plane.roll=0;
    plane.speed=0;plane.throttle=0;plane.vy=0;
    plane.onGround=true;plane.crashed=false;plane.crashTimer=0;
    plane.airbrake=false;
    if(plane.mesh)plane.mesh.grp.visible=camMode!==1;
    showBanner('🛫 Kalkışa hazır! Shift ile gazı arttır, S/↓ ile yüksel.',true,2.8);
  }

  /* ─── 6-DOF Aerodinamik Uçuş Fiziği ─── */
  function stepFlightPhysics(dt){
    const sp=AIRCRAFT_TYPES[plane.typeId]||AIRCRAFT_TYPES.prop;

    if(plane.crashed){
      plane.crashTimer-=dt;
      if(plane.crashTimer<=0)resetPlaneInAir();
      return;
    }

    /* Gaz (Shift / + / R: artır, Ctrl / -: azalt) */
    const thrUp=keysDown.has('shift')||keysDown.has('=')||keysDown.has('+');
    const thrDn=keysDown.has('control')||keysDown.has('-');
    if(thrUp)plane.throttle=clamp(plane.throttle+0.55*dt,0,1);
    if(thrDn)plane.throttle=clamp(plane.throttle-0.55*dt,0,1);

    /* Hava freni (B) */
    plane.airbrake=keysDown.has('b');

    /* Yatış (Roll: A/D veya ←/→) + Burun (Pitch: W/S veya ↑/↓) + Dümen (Yaw: Q/E) */
    let rollIn=(keysDown.has('a')||keysDown.has('arrowleft')?1:0)-(keysDown.has('d')||keysDown.has('arrowright')?1:0);
    let pitchRaw=(keysDown.has('s')||keysDown.has('arrowdown')?1:0)-(keysDown.has('w')||keysDown.has('arrowup')?1:0);
    if(mobPadOn){
      if(!rollIn)rollIn=mobStick.roll;
      if(!pitchRaw)pitchRaw=mobStick.pitch;
    }
    let pitchIn=invertPitch?-pitchRaw:pitchRaw; /* Varsayılan: S/↓ burun yukarı (tırman), W/↑ burun aşağı (dal) */
    const yawIn=(keysDown.has('q')?1:0)-(keysDown.has('e')?1:0);
    const autoLevel=keysDown.has(' ')||keysDown.has('l');

    if(plane.onGround){
      /* Pistte taksi & kalkış fiziği */
      const targetSpd=plane.throttle*sp.maxSpeed*0.85;
      const brakeDrag=plane.airbrake?14:3.2;
      if(plane.speed<targetSpd)plane.speed+=sp.accel*plane.throttle*dt;
      else plane.speed=Math.max(0,plane.speed-brakeDrag*dt);
      plane.yaw+=((rollIn*0.75)+yawIn)*1.2*dt*(clamp(plane.speed/6,0.2,1));
      plane.roll+=(0-plane.roll)*Math.min(1,dt*8);

      const liftOffSpd=sp.stallSpeed*1.15;
      if(plane.speed>=liftOffSpd&&pitchIn>0.1){
        plane.pitch=clamp(plane.pitch+pitchIn*1.2*dt,0,0.42);
        plane.onGround=false;
        plane.vy=Math.sin(plane.pitch)*plane.speed*0.65;
        showBanner('🛫 Havalandın!',true,1.4);
      }else{
        plane.pitch+=(0-plane.pitch)*Math.min(1,dt*6);
      }

      plane.x+=Math.sin(plane.yaw)*plane.speed*dt;
      plane.z+=Math.cos(plane.yaw)*plane.speed*dt;
      const gy=groundYAt(plane.x,plane.z);
      if(isWaterAt(plane.x,plane.z)&&plane.speed>2){
        triggerCrash('🌊 Suya düştün! Yeniden havalanılıyor…');
        return;
      }
      plane.y=gy+0.34;
    }else{
      /* Serbest 3B uçuş */
      const ctrlScale=clamp(plane.speed/Math.max(1,sp.stallSpeed*1.15),0.35,1.15);
      if(autoLevel){
        plane.roll+=(0-plane.roll)*Math.min(1,dt*5.5);
        plane.pitch+=(0-plane.pitch)*Math.min(1,dt*4.5);
      }else{
        if(Math.abs(rollIn)>0.01)plane.roll+=rollIn*sp.rollRate*ctrlScale*dt;
        else plane.roll*=Math.exp(-0.55*dt); /* Hafif doğal denge */
        plane.roll=clamp(plane.roll,-Math.PI*0.92,Math.PI*0.92);

        if(Math.abs(pitchIn)>0.01)plane.pitch+=pitchIn*sp.pitchRate*ctrlScale*dt;
        plane.pitch=clamp(plane.pitch,-1.28,1.28);
      }

      /* Koordineli yatış dönüşü (kanat yatırınca uçak doğal kavis çizer!) + dümen */
      plane.yaw+=Math.sin(plane.roll)*sp.bankTurn*ctrlScale*dt+yawIn*sp.yawRate*dt;

      /* İtki, sürüklenme ve tırmanış/dalış enerji dönüşümü */
      const thrustSpd=sp.maxSpeed*(0.15+0.85*plane.throttle);
      const gravityAccel=-Math.sin(plane.pitch)*11.5; /* Dalış hızlandırır, tırmanış yavaşlatır */
      const drag=plane.airbrake?9.5:1.65;
      const desiredAccel=(thrustSpd-plane.speed)*(plane.airbrake?0.4:0.85)+gravityAccel;
      plane.speed+=desiredAccel*dt;
      if(plane.airbrake)plane.speed-=drag*0.35*dt;
      plane.speed=clamp(plane.speed,2.5,sp.maxSpeed*1.18);

      /* İleri uçuş vektörü (yaw + pitch) */
      const cp=Math.cos(plane.pitch),spP=Math.sin(plane.pitch);
      const fwdX=Math.sin(plane.yaw)*cp;
      const fwdY=spP;
      const fwdZ=Math.cos(plane.yaw)*cp;

      /* Stall (hız kaybı) uyarısı ve yumuşak burun düşmesi */
      let sinkVy=0;
      if(plane.speed<sp.stallSpeed){
        const stallRatio=1-(plane.speed/sp.stallSpeed);
        sinkVy=-stallRatio*6.5;
        plane.pitch=Math.max(-0.5,plane.pitch-stallRatio*0.65*dt);
        if(warnTimer<=0.1)showBanner('⚠ STALL! Gazı arttır (Shift) veya burnu hafif indir!',false,0.6);
      }

      plane.vy=fwdY*plane.speed+sinkVy;
      plane.x+=fwdX*plane.speed*dt;
      plane.y+=plane.vy*dt;
      plane.z+=fwdZ*plane.speed*dt;

      /* Maksimum tavan irtifa (y=120m) */
      if(plane.y>120){plane.y=120;if(plane.pitch>0)plane.pitch*=0.9}

      /* Harita sınırı yumuşak uyarı */
      const N=A.getN();
      const lim=N*0.5+38;
      if(Math.abs(plane.x)>lim||Math.abs(plane.z)>lim){
        plane.x=clamp(plane.x,-lim,lim);
        plane.z=clamp(plane.z,-lim,lim);
        const toCenter=Math.atan2(-plane.x,-plane.z);
        plane.yaw+=angleDiff(toCenter,plane.yaw)*Math.min(1,dt*3.5);
        if(warnTimer<=0.1)showBanner('🧭 Harita sınırındasın — merkeze dönülüyor!',false,1.2);
      }

      /* Zemin teması: yumuşak iniş mi yoksa çarpışma mı? */
      const gy=groundYAt(plane.x,plane.z);
      if(plane.y<=gy+0.36){
        const water=isWaterAt(plane.x,plane.z);
        const softLanding=!water&&plane.vy>-4.2&&Math.abs(plane.roll)<0.38&&Math.abs(plane.pitch)<0.35&&plane.speed<sp.cruiseSpeed*1.1;
        if(softLanding){
          plane.y=gy+0.34;plane.onGround=true;plane.vy=0;plane.pitch=0;plane.roll=0;
          plane.throttle=Math.min(plane.throttle,0.2);
          showBanner('🛬 İNİŞ BAŞARILI! Tekrar kalkmak için Shift ile gaz ver.',true,2.6);
        }else{
          triggerCrash(water?'🌊 Suya çarptın! Yeniden havalanılıyor…':'💥 Araziye çarptın! Yeniden havalanılıyor…');
          return;
        }
      }
    }

    /* Halka Parkuru kontrolü */
    if(ringsActive&&skyRings.length){
      for(const r of skyRings){
        if(r.cleared)continue;
        if(Math.hypot(plane.x-r.x,plane.y-r.y,plane.z-r.z)<3.4){
          r.cleared=true;ringsCleared++;
          A?.sfx?.chime(true,0.85);
          if(r.mat)r.mat.color.setHex(0x34d399);
          if(r.mesh)r.mesh.visible=false;
          spawnFxBurst(r.x,r.y,r.z,0xfbbf24,14,0.42);
          if(ringsCleared>=skyRings.length){
            showBanner(`🏆 TEBRİKLER! Tüm ${skyRings.length} halkadan geçtin!`,true,3.5);
          }else{
            showBanner(`🎯 Halka ${ringsCleared}/${skyRings.length} geçildi!`,true,1.6);
          }
          break;
        }
      }
    }

    /* 3B Uçak Mesh + Pervane / Art Yakıcı + Kanat Ucu İzi */
    if(plane.mesh){
      plane.mesh.grp.visible=camMode!==1&&!plane.crashed;
      plane.mesh.grp.position.set(plane.x,plane.y,plane.z);
      plane.mesh.grp.rotation.set(-plane.pitch,plane.yaw,-plane.roll);
      if(plane.mesh.propPivot){
        plane.mesh.propPivot.rotation.z+=(10+plane.throttle*38)*dt;
      }
      if(plane.mesh.afterburner){
        const scZ=0.25+plane.throttle*1.25+(Math.random()-0.5)*0.18;
        plane.mesh.afterburner.visible=plane.throttle>0.22;
        plane.mesh.afterburner.scale.set(0.75+plane.throttle*0.35,0.75+plane.throttle*0.35,scZ);
      }
    }

    /* Hızlı uçuşta / keskin dönüşte kanat ucu izleri (contrails) */
    trailClock.t+=dt;
    if(!plane.onGround&&trailClock.t>=0.045&&(plane.speed>sp.cruiseSpeed*0.95||Math.abs(plane.roll)>0.55)){
      trailClock.t=0;
      const halfSpan=(sp.wingSpan||2.1)*0.48;
      const cosY=Math.cos(plane.yaw),sinY=Math.sin(plane.yaw);
      const cosR=Math.cos(plane.roll),sinR=Math.sin(plane.roll);
      [-halfSpan,halfSpan].forEach(side=>{
        const wx=plane.x+cosY*side*cosR;
        const wy=plane.y-side*sinR;
        const wz=plane.z-sinY*side*cosR;
        const mat=new A.THREE.MeshBasicMaterial({color:0xf1f5f9,transparent:true,opacity:0.48});
        mat.userData={ownMat:true};
        const m=new A.THREE.Mesh(A.G?.ball||new A.THREE.SphereGeometry(0.12,5,4),mat);
        m.position.set(wx,wy,wz);m.scale.setScalar(0.16);
        fxGroup.add(m);
        fxList.push({mesh:m,age:0,max:0.85,vx:0,vy:0.05,vz:0,s0:0.16});
      });
    }
  }

  function triggerCrash(msg){
    plane.crashed=true;plane.crashTimer=1.6;plane.speed=0;
    if(plane.mesh)plane.mesh.grp.visible=false;
    spawnFxBurst(plane.x,plane.y+0.3,plane.z,0xff5400,22,0.55);
    spawnFxBurst(plane.x,plane.y+0.5,plane.z,0xfbbf24,12,0.42);
    A?.sfx?.explosion(1.45,1.0);
    showBanner(msg,false,1.6);
  }

  /* ─── 3 Kamera Modu (Takip / Kokpit / Sinematik) ─── */
  function updateFlightCamera(dt){
    if(!A?.cam)return;
    const sp=AIRCRAFT_TYPES[plane.typeId]||AIRCRAFT_TYPES.prop;
    const targetFov=camMode===1?56:clamp(44+(plane.speed/sp.maxSpeed)*18,44,64);
    if(Math.abs((A.cam.fov||44)-targetFov)>0.15){
      A.cam.fov=(A.cam.fov||44)+(targetFov-(A.cam.fov||44))*Math.min(1,dt*6);
      if(typeof A.cam.updateProjectionMatrix==='function')A.cam.updateProjectionMatrix();
    }

    const cp=Math.cos(plane.pitch),spP=Math.sin(plane.pitch);
    const fx=Math.sin(plane.yaw)*cp,fy=spP,fz=Math.cos(plane.yaw)*cp;

    let camX,camY,camZ,lx,ly,lz;
    if(camMode===1){
      /* 🪟 Kokpit Kamerası (1. şahıs) */
      camX=plane.x+fx*0.55;
      camY=plane.y+0.32+fy*0.55;
      camZ=plane.z+fz*0.55;
      lx=camX+fx*35;ly=camY+fy*35;lz=camZ+fz*35;
    }else if(camMode===2){
      /* 🎬 Sinematik Yan/Çapraz Kamera */
      const orbAng=plane.yaw+0.85+plane.camYawOff;
      const dist=8.2;
      camX=plane.x-Math.sin(orbAng)*dist;
      camZ=plane.z-Math.cos(orbAng)*dist;
      camY=Math.max(groundYAt(camX,camZ)+1.2,plane.y+2.6+plane.camPitchOff*4);
      lx=plane.x+fx*4;ly=plane.y+fy*4;lz=plane.z+fz*4;
    }else{
      /* 🎥 Takip Kamerası (3. şahıs — yumuşak yaylı takip) */
      const backDist=plane.typeId==='jet'?7.4:6.6;
      const viewYaw=plane.yaw+plane.camYawOff;
      const viewPitch=clamp(plane.pitch*0.45+plane.camPitchOff,-0.65,0.65);
      const bx=Math.sin(viewYaw)*Math.cos(viewPitch);
      const bz=Math.cos(viewYaw)*Math.cos(viewPitch);
      const desiredX=plane.x-bx*backDist;
      const desiredZ=plane.z-bz*backDist;
      const desiredY=Math.max(groundYAt(desiredX,desiredZ)+1.0,plane.y+2.15-Math.sin(viewPitch)*backDist*0.55);
      const alpha=1-Math.exp(-12*dt);
      if(plane._cx==null){plane._cx=desiredX;plane._cy=desiredY;plane._cz=desiredZ}
      plane._cx+=(desiredX-plane._cx)*alpha;
      plane._cy+=(desiredY-plane._cy)*alpha;
      plane._cz+=(desiredZ-plane._cz)*alpha;
      camX=plane._cx;camY=Math.max(groundYAt(camX,plane._cz)+0.8,plane._cy);camZ=plane._cz;
      lx=plane.x+fx*14;ly=plane.y+0.35+fy*14;lz=plane.z+fz*14;
    }

    if(A.cam.position?.set)A.cam.position.set(camX,camY,camZ);
    if(typeof A.cam.lookAt==='function')A.cam.lookAt(lx,ly,lz);
    if(A.target?.set)A.target.set(plane.x,plane.y,plane.z);
  }

  /* ─── Yapay Ufuk (Artificial Horizon) & Mini Radar ─── */
  function renderHorizonHud(){
    const wrap=el('fltHorizonWrap'),cv=el('fltHorizonCanvas');
    if(!wrap||!cv)return;
    wrap.hidden=!showHud;
    if(!showHud)return;
    const g=cv.getContext('2d');if(!g)return;
    const w=cv.width,h=cv.height,cx=w*0.5,cy=h*0.5;
    g.clearRect(0,0,w,h);

    g.save();
    g.translate(cx,cy);
    g.rotate(plane.roll);
    const pitchPx=plane.pitch*(180/Math.PI)*2.4;

    /* Ufuk çizgisi */
    g.strokeStyle='rgba(78,232,160,0.85)';
    g.lineWidth=2;
    g.beginPath();
    g.moveTo(-78,pitchPx);g.lineTo(-22,pitchPx);
    g.moveTo(22,pitchPx);g.lineTo(78,pitchPx);
    g.stroke();

    /* +10° / +20° / -10° / -20° pitch merdiveni */
    g.lineWidth=1.3;
    g.font='bold 10px Consolas,monospace';
    g.fillStyle='rgba(78,232,160,0.85)';
    for(const deg of [-20,-10,10,20]){
      const py=pitchPx-deg*2.4;
      if(py<-105||py>105)continue;
      g.setLineDash(deg<0?[4,4]:[]);
      g.beginPath();
      g.moveTo(-36,py);g.lineTo(-16,py);
      g.moveTo(16,py);g.lineTo(36,py);
      g.stroke();
      g.fillText(String(Math.abs(deg)),40,py+3);
    }
    g.setLineDash([]);
    g.restore();

    /* Sabit merkez uçak kanatçık nişangâhı */
    g.strokeStyle='#fde047';
    g.lineWidth=2.2;
    g.beginPath();
    g.moveTo(cx-24,cy);g.lineTo(cx-8,cy);g.lineTo(cx-4,cy+5);
    g.moveTo(cx+24,cy);g.lineTo(cx+8,cy);g.lineTo(cx+4,cy+5);
    g.stroke();
    g.fillStyle='#fde047';
    g.beginPath();g.arc(cx,cy,2.4,0,Math.PI*2);g.fill();
  }

  function buildMinimapBg(force=false){
    if(!A?.S?.t)return;
    const N=A.getN();
    if(!force&&mmBgCanvas&&mmBgN===N)return;
    mmBgN=N;
    const cv=document.createElement('canvas');cv.width=N;cv.height=N;
    const g=cv.getContext('2d');if(!g||!g.createImageData)return;
    const img=g.createImageData(N,N),d=img.data;
    const cols=[[36,92,138],[198,176,118],[98,142,74],[56,102,62],[122,126,130],[220,232,238],[144,110,74],[178,164,138],[88,92,98]];
    for(let z=0;z<N;z++){
      for(let x=0;x<N;x++){
        const ci=z*N+x,ti=A.S.t[ci]||0,hi=A.S.h[ci]||0;
        const c=cols[ti]||cols[2];
        const shade=0.72+Math.min(0.65,hi*0.018);
        const p=ci*4;
        d[p]=clamp(Math.round(c[0]*shade),0,255);
        d[p+1]=clamp(Math.round(c[1]*shade),0,255);
        d[p+2]=clamp(Math.round(c[2]*shade),0,255);
        d[p+3]=255;
      }
    }
    g.putImageData(img,0,0);
    mmBgCanvas=cv;
  }

  function renderMinimap(){
    const box=el('fltMinimapBox'),cv=el('fltMinimapCanvas');
    if(!box||!cv)return;
    box.hidden=!showMinimap;
    if(!showMinimap||!A)return;
    const g=cv.getContext('2d');if(!g)return;
    const sz=cv.width,N=A.getN();
    buildMinimapBg(false);
    g.clearRect(0,0,sz,sz);
    if(mmBgCanvas&&g.drawImage)g.drawImage(mmBgCanvas,0,0,sz,sz);

    const toMm=(wx,wz)=>[clamp((wx/N+0.5)*sz,4,sz-4),clamp((wz/N+0.5)*sz,4,sz-4)];

    /* Altın halkalar */
    if(ringsActive){
      for(const r of skyRings){
        if(r.cleared)continue;
        const [rx,ry]=toMm(r.x,r.z);
        g.strokeStyle='#fbbf24';g.lineWidth=1.8;
        g.beginPath();g.arc(rx,ry,4,0,Math.PI*2);g.stroke();
      }
    }
    /* Kaçan hedef uçak & güdümlü füzeler (Radar) */
    if(targetMode&&targetJet&&targetJet.alive){
      const [tx,ty]=toMm(targetJet.x,targetJet.z);
      g.save();g.translate(tx,ty);g.rotate(-targetJet.yaw);
      g.fillStyle='#ef4444';g.strokeStyle='#fef08a';g.lineWidth=1.4;
      g.beginPath();g.moveTo(0,6);g.lineTo(-4.5,-4.5);g.lineTo(4.5,-4.5);g.closePath();
      g.fill();g.stroke();g.restore();
    }
    for(const m of missiles){
      const [mx,my]=toMm(m.x,m.z);
      g.fillStyle='#ffffff';
      g.beginPath();g.arc(mx,my,2.3,0,Math.PI*2);g.fill();
    }
    /* Online diğer uçaklar (PvP açıksa kırmızı-turuncu üçgen) */
    remotePlanes.forEach(rp=>{
      if(rp.crashed)return;
      const [rx,ry]=toMm(rp.x,rp.z);
      g.save();g.translate(rx,ry);g.rotate(-(rp.yaw||0));
      g.fillStyle=pvpEnabled?'#f43f5e':'#38bdf8';g.strokeStyle='#ffffff';g.lineWidth=1.2;
      g.beginPath();g.moveTo(0,6);g.lineTo(-4.5,-4.5);g.lineTo(4.5,-4.5);g.closePath();
      g.fill();g.stroke();g.restore();
    });
    /* Oyuncu uçağı yön oku */
    const [px,py]=toMm(plane.x,plane.z);
    g.save();
    g.translate(px,py);
    g.rotate(-plane.yaw);
    g.fillStyle='#fde047';g.strokeStyle='#0f172a';g.lineWidth=1.4;
    g.beginPath();
    g.moveTo(0,7);g.lineTo(-5,-5);g.lineTo(0,-2);g.lineTo(5,-5);g.closePath();
    g.fill();g.stroke();
    g.restore();
  }

  function renderTelemetry(){
    const lg=el('fltLeftGauge'),rg=el('fltRightGauge'),cmp=el('fltCompass');
    if(lg)lg.hidden=!showHud;
    if(rg)rg.hidden=!showHud;
    if(cmp)cmp.hidden=!showHud;
    if(!showHud)return;

    const sp=AIRCRAFT_TYPES[plane.typeId]||AIRCRAFT_TYPES.prop;
    const kts=Math.round(plane.speed*12);
    const thrPct=Math.round(plane.throttle*100);
    const agl=Math.max(0,plane.y-groundYAt(plane.x,plane.z));
    const altFt=Math.round(plane.y*35);
    const aglFt=Math.round(agl*35);
    const vs=Math.round(plane.vy*30);
    const hdg=((Math.round((plane.yaw*180/Math.PI)%360))+360)%360;
    const dirs=['G','GB','B','KB','K','KD','D','GD'];
    const dirLbl=dirs[Math.round(hdg/45)%8];

    if(cmp){
      const ringStr=ringsActive?` · 🎯 Halka ${ringsCleared}/${skyRings.length}`:'';
      const tgtStr=targetMode?` · 🚀 Vurulan: ${targetsShot}`:'';
      cmp.textContent=`🧭 ${String(hdg).padStart(3,'0')}° (${dirLbl}) · ${sp.icon} ${sp.name}${ringStr}${tgtStr}`;
    }
    if(lg){
      const isStall=!plane.onGround&&plane.speed<sp.stallSpeed;
      const wepOn=canUseWeapons();
      const misStr=wepOn?`<div style="color:${missileCooldown<=0.02?(lockProgress>=0.95?'#f87171':'#4ee8a0'):'#fbbf24'}">${missileCooldown<=0.02?(lockProgress>=0.95?'🔴 FÜZE KİLİTLİ [F]':'🚀 FÜZE HAZIR [F]'):`⏳ FÜZE ${missileCooldown.toFixed(1)}s`}</div>`:'';
      const flrStr=isOnline()&&pvpEnabled?`<div style="color:${flareCooldown<=0.02?'#fde047':'var(--mute)'}">${flareCooldown<=0.02?'🔥 FİŞEK HAZIR [X]':`⏳ FİŞEK ${flareCooldown.toFixed(1)}s`}</div>`:'';
      lg.innerHTML=`
        <div style="color:${isStall?'#f87171':'#7dd3fc'}">SPD: <b>${kts} kt</b></div>
        <div>GAZ: <b>%${thrPct}</b></div>
        <div class="fltBarWrap"><div class="fltBarFill ${plane.typeId==='jet'&&thrPct>=85?'ab':''}" style="width:${thrPct}%"></div></div>
        <div style="color:${plane.airbrake?'#fbbf24':'var(--mute)'}">${plane.airbrake?'🛑 HAVA FRENİ':(plane.onGround?'🛞 YERDE':'✈ HAVADA')}</div>
        ${misStr}${flrStr}
      `;
    }
    if(rg){
      rg.innerHTML=`
        <div style="color:#4ee8a0">ALT: <b>${altFt} ft</b></div>
        <div>AGL: <b>${aglFt} ft</b></div>
        <div style="color:${vs>=0?'#86efac':'#fca5a5'}">V/S: <b>${vs>=0?'+':''}${vs}</b></div>
        <div class="mute">Eğim: ${Math.round(plane.pitch*57.3)}° · Yatış: ${Math.round(plane.roll*57.3)}°</div>
      `;
    }
  }

  /* ─── Online Kol Uçuşu & PvP İt Dalaşı (A.net) ─── */
  function sendMyPos(){
    if(!mounted||!isOnline()||!A?.net)return;
    A.net.send('pos',{
      name:myPilotName(),typeId:plane.typeId,
      x:+plane.x.toFixed(2),y:+plane.y.toFixed(2),z:+plane.z.toFixed(2),
      yaw:+plane.yaw.toFixed(3),pitch:+plane.pitch.toFixed(3),roll:+plane.roll.toFixed(3),
      thr:+plane.throttle.toFixed(2),spd:+plane.speed.toFixed(1),cr:plane.crashed?1:0
    });
  }

  function wireNet(){
    unwireNet();
    if(!A?.net)return;
    netUnsubs.push(A.net.on('reqPos',()=>{sendMyPos()}));
    netUnsubs.push(A.net.on('pos',(p,fromId)=>{
      if(!p||!fromId||fromId===myPeerId())return;
      ensurePvpScore(fromId,p.name);
      let rp=remotePlanes.get(fromId);
      if(!rp){
        ensureSceneRoot();
        const mesh=buildAircraftMesh(p.typeId||'prop',p.name||'Pilot');
        rootGroup.add(mesh.grp);
        rp={
          id:fromId,name:p.name||'Pilot',typeId:p.typeId||'prop',
          x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,roll:p.roll,thr:p.thr||0.5,speed:p.spd||18,crashed:!!p.cr,
          netX:p.x,netY:p.y,netZ:p.z,netYaw:p.yaw,netPitch:p.pitch,netRoll:p.roll,
          ts:Date.now(),mesh
        };
        remotePlanes.set(fromId,rp);
        renderPvpScoreboard();
      }else{
        if(p.typeId&&p.typeId!==rp.typeId){
          rootGroup.remove(rp.mesh.grp);disposeGroup(rp.mesh.grp);
          rp.typeId=p.typeId;rp.mesh=buildAircraftMesh(rp.typeId,p.name||rp.name);
          rootGroup.add(rp.mesh.grp);
        }
        rp.netX=p.x;rp.netY=p.y;rp.netZ=p.z;
        rp.netYaw=p.yaw;rp.netPitch=p.pitch;rp.netRoll=p.roll;
        rp.thr=p.thr||0.5;rp.speed=p.spd||rp.speed||18;rp.crashed=!!p.cr;rp.ts=Date.now();
      }
    }));
    netUnsubs.push(A.net.on('missile',(msg,fromId)=>{
      if(!msg||!fromId||fromId===myPeerId())return;
      spawnMissile3D({
        id:msg.id,isLocal:false,
        ownerId:msg.ownerId||fromId,ownerName:msg.ownerName||'Pilot',
        targetKind:msg.targetKind||'',targetId:msg.targetId||'',
        x:msg.x,y:msg.y,z:msg.z,vx:msg.vx,vy:msg.vy,vz:msg.vz,
        speed:msg.speed||35,locked:!!msg.locked,turnRate:msg.turnRate||8
      });
      if(msg.targetKind==='peer'&&msg.targetId===myPeerId()){
        A?.sfx?.warnBeep(0.9);
        showBanner(`🚨 FÜZE GELİYOR! (${msg.ownerName||'Rakip'}) — [X] Fişek at + Sert dön!`,false,2.5);
      }
    }));
    netUnsubs.push(A.net.on('lockWarn',(msg,fromId)=>{
      if(!msg||fromId===myPeerId()||msg.targetId!==myPeerId())return;
      A?.sfx?.warnBeep(0.7);
      if(warnTimer<=0.15)showBanner(`⚠ ${msg.fromName||'Rakip'} SANA KİLİTLENİYOR! Sert dön!`,false,0.9);
    }));
    netUnsubs.push(A.net.on('flare',(msg,fromId)=>{
      if(!msg||fromId===myPeerId())return;
      spawnFxBurst(msg.x,msg.y,msg.z,0xfef08a,12,0.32);
      for(const m of missiles){
        if(m.locked&&m.targetKind==='peer'&&m.targetId===(msg.ownerId||fromId)){
          if(Math.hypot(m.x-msg.x,m.y-msg.y,m.z-msg.z)<36)m.locked=false;
        }
      }
    }));
    netUnsubs.push(A.net.on('hit',(msg)=>applyPvpHit(msg)));
    if(A.net.onState)netUnsubs.push(A.net.onState(()=>{syncHudButtons();renderPvpScoreboard();sendMyPos();if(isOnline())A.net.send('reqPos',{})}));
    if(A.net.onPeers)netUnsubs.push(A.net.onPeers(()=>{syncHudButtons();renderPvpScoreboard();sendMyPos();if(isOnline())A.net.send('reqPos',{})}));
    if(isOnline()){sendMyPos();A.net.send('reqPos',{})}
  }
  function unwireNet(){netUnsubs.forEach(f=>{try{f()}catch(_){}});netUnsubs=[]}

  /* ─── Ana Döngü ─── */
  function stepLoop(now){
    if(!mounted)return;
    rafId=requestAnimationFrame(stepLoop);
    lastRafMs=Date.now();
    const dt=lastTs?clamp((now-lastTs)/1000,0.001,0.05):0.016;
    lastTs=now;

    if(A.stepWaterFlow)A.stepWaterFlow(dt);
    if(warnTimer>0){
      warnTimer=Math.max(0,warnTimer-dt);
      if(warnTimer===0&&el('fltWarnBanner'))el('fltWarnBanner').hidden=true;
    }

    /* Bulutları hafifçe sürükle */
    if(cloudGroup&&showClouds){
      const N=A.getN(),lim=N*0.65;
      for(const cg of cloudGroup.children){
        cg.position.x+=(cg.userData?.drift||0.4)*dt;
        if(cg.position.x>lim)cg.position.x=-lim;
      }
    }

    /* Parçacık efektleri */
    for(let i=fxList.length-1;i>=0;i--){
      const p=fxList[i];p.age+=dt;
      if(p.age>=p.max){
        if(fxGroup)fxGroup.remove(p.mesh);
        if(p.mesh.material)try{p.mesh.material.dispose()}catch(_){}
        fxList.splice(i,1);continue;
      }
      p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
      p.mesh.scale.setScalar(Math.max(0.01,(1-p.age/p.max)*p.s0));
    }

    stepFlightPhysics(dt);
    stepTargetJet(dt);
    const activeCand=updateSeekerLock(dt);
    stepMissiles(dt);
    if(A?.sfx){
      const engType=plane.typeId==='jet'?'jetEngine':'propEngine';
      A.sfx.startLoop('flightEngine',engType);
      A.sfx.updateLoop('flightEngine',{throttle:plane.throttle,active:!plane.crashed});
    }
    updateFlightCamera(dt);
    renderTargetLockOverlay(activeCand);

    /* Online diğer uçakları yumuşak enterpole et (odada hâlâ bağlı olan pilot arka sekmede bile kaybolmaz!) */
    const nowMs=Date.now();
    const livePeers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    const liveIds=new Set(livePeers.map(p=>p.id));
    for(const [pid,rp] of [...remotePlanes.entries()]){
      const leftRoom=liveIds.size>0&&!liveIds.has(pid)&&nowMs-rp.ts>3000;
      const deadTimeout=liveIds.size===0&&nowMs-rp.ts>45000;
      if(leftRoom||deadTimeout){
        if(rp.mesh&&rootGroup){rootGroup.remove(rp.mesh.grp);disposeGroup(rp.mesh.grp)}
        remotePlanes.delete(pid);continue;
      }
      const a=1-Math.exp(-12*dt);
      rp.x+=(rp.netX-rp.x)*a;rp.y+=(rp.netY-rp.y)*a;rp.z+=(rp.netZ-rp.z)*a;
      rp.yaw+=angleDiff(rp.netYaw,rp.yaw)*a;
      rp.pitch+=(rp.netPitch-rp.pitch)*a;
      rp.roll+=(rp.netRoll-rp.roll)*a;
      if(rp.mesh){
        rp.mesh.grp.visible=!rp.crashed;
        rp.mesh.grp.position.set(rp.x,rp.y,rp.z);
        rp.mesh.grp.rotation.set(-rp.pitch,rp.yaw,-rp.roll);
        if(rp.mesh.propPivot)rp.mesh.propPivot.rotation.z+=(12+rp.thr*35)*dt;
      }
    }
    if(isOnline()){
      netTimer+=dt;
      if(netTimer>=0.065){
        netTimer=0;
        sendMyPos();
      }
    }

    hudClock+=dt;
    if(hudClock>=0.04){hudClock=0;renderHorizonHud();renderTelemetry()}
    mmClock+=dt;
    if(mmClock>=0.08){mmClock=0;renderMinimap()}

    if(A.R&&A.scene&&A.cam)A.R.render(A.scene,A.cam);
  }

  /* ─── HUD Arayüzü ─── */
  function syncHudButtons(){
    if(el('fltPropBtn'))el('fltPropBtn').classList.toggle('on',plane.typeId==='prop');
    if(el('fltJetBtn'))el('fltJetBtn').classList.toggle('on',plane.typeId==='jet');
    if(el('fltBiBtn'))el('fltBiBtn').classList.toggle('on',plane.typeId==='biplane');
    if(el('fltCamBtn'))el('fltCamBtn').textContent=CAM_NAMES[camMode]+' (C)';
    if(el('fltRingBtn'))el('fltRingBtn').classList.toggle('on',ringsActive);
    if(el('fltTargetBtn'))el('fltTargetBtn').classList.toggle('on',targetMode);
    if(el('fltPvpBtn')){
      el('fltPvpBtn').hidden=!isOnline();
      el('fltPvpBtn').classList.toggle('on',pvpEnabled);
      el('fltPvpBtn').textContent=pvpEnabled?'⚔️ PvP: Açık':'🕊️ PvP: Kapalı';
    }
    if(el('fltFireBtn'))el('fltFireBtn').hidden=!canUseWeapons();
    if(el('fltFlareBtn'))el('fltFlareBtn').hidden=!(isOnline()&&pvpEnabled);
    if(el('fltCloudBtn'))el('fltCloudBtn').classList.toggle('on',showClouds);
    if(el('fltInvBtn'))el('fltInvBtn').classList.toggle('on',invertPitch);
    if(el('fltHudBtn'))el('fltHudBtn').classList.toggle('on',showHud);
    if(el('fltTopBar'))el('fltTopBar').hidden=!menusVisible;
    if(el('fltBottomBar'))el('fltBottomBar').hidden=!menusVisible||mobPadOn;
    if(el('fltMobPad'))el('fltMobPad').hidden=!mobPadOn;
    if(el('fltMobFireBtn'))el('fltMobFireBtn').hidden=!canUseWeapons();
    if(el('fltMobFlareBtn'))el('fltMobFlareBtn').hidden=!(isOnline()&&pvpEnabled);
    if(el('fltQuickMenuBtn')){
      el('fltQuickMenuBtn').classList.toggle('on',menusVisible);
      el('fltQuickMenuBtn').textContent=menusVisible?'✕ Menü':'☰ Menü';
    }
    if(el('fltQuickMapBtn')){
      el('fltQuickMapBtn').classList.toggle('on',showMinimap);
      el('fltQuickMapBtn').textContent=showMinimap?'🗺 Harita':'🗺+ Harita';
    }
    if(el('fltQuickMobBtn'))el('fltQuickMobBtn').classList.toggle('on',mobPadOn);
    renderPvpScoreboard();
  }

  function buildHud(){
    const host=A.hudHost;if(!host)return;

    const top=document.createElement('div');
    top.id='fltTopBar';top.className='gGlass';
    top.innerHTML=`
      <button id="fltPropBtn" type="button" class="on">🛩️ Pervaneli</button>
      <button id="fltJetBtn" type="button">✈️ Savaş Jeti</button>
      <button id="fltBiBtn" type="button">🛸 Çift Kanatlı</button>
      <button id="fltCamBtn" type="button">🎥 Takip (C)</button>
      <button id="fltAirBtn" type="button" title="Havada güvenli irtifada başlat (R)">☁ Havada Başla (R)</button>
      <button id="fltRunwayBtn" type="button" title="Düz zemine koy, sıfırdan kalkış yap">🛫 Yerden Kalk</button>
      <button id="fltRingBtn" type="button" title="Gökyüzüne 10 altın halka parkuru yerleştir">🎯 Halka Parkuru</button>
      <button id="fltTargetBtn" type="button" title="Önden kaçan düşman jeti çıkar ve güdümlü füze (F / Sol Tık) ile vur!">✈️🎯 Kaçan Uçak</button>
      <button id="fltPvpBtn" type="button" class="on" hidden title="Online odadaki arkadaşlara güdümlü füze kilitleyip it dalaşı yap">⚔️ PvP: Açık</button>
      <button id="fltFireBtn" type="button" class="on" hidden title="Güdümlü füze fırlat (F veya Sol Tık)">🚀 Füze (F)</button>
      <button id="fltFlareBtn" type="button" hidden title="Gelen güdümlü füzeyi şaşırtmak için ısı fişeği at (X)">🔥 Fişek (X)</button>
      <button id="fltCloudBtn" type="button" class="on">☁ Bulutlar</button>
      <button id="fltInvBtn" type="button" title="W/S burun kontrol yönünü ters çevir">⇅ Ters Y</button>
      <button id="fltHudBtn" type="button" class="on" title="Kokpit göstergelerini aç/kapat (H)">📊 HUD (H)</button>
    `;

    const cmp=document.createElement('div');
    cmp.id='fltCompass';

    const warn=document.createElement('div');
    warn.id='fltWarnBanner';warn.hidden=true;

    const lg=document.createElement('div');
    lg.id='fltLeftGauge';lg.className='gGlass';

    const rg=document.createElement('div');
    rg.id='fltRightGauge';rg.className='gGlass';

    const hWrap=document.createElement('div');
    hWrap.id='fltHorizonWrap';
    hWrap.innerHTML=`<canvas id="fltHorizonCanvas" width="260" height="260"></canvas>`;

    const tBox=document.createElement('div');
    tBox.id='fltTargetBox';tBox.hidden=true;
    tBox.innerHTML=`<div id="fltTargetLbl">🎯 HEDEF</div>`;

    const scBox=document.createElement('div');
    scBox.id='fltScoreBox';scBox.className='gGlass';scBox.hidden=true;

    const mmBox=document.createElement('div');
    mmBox.id='fltMinimapBox';mmBox.className='gGlass';
    mmBox.innerHTML=`
      <div class="fltMmHead"><span style="margin-right:auto">🗺 Radar (M)</span><button id="fltMmHideBtn" type="button">×</button></div>
      <canvas id="fltMinimapCanvas" width="160" height="160"></canvas>
    `;

    const quick=document.createElement('div');quick.id='fltQuickBar';quick.className='gGlass';
    quick.innerHTML=`
      <button id="fltQuickMenuBtn" type="button" class="on" title="Üst menüyü gizle veya göster">✕ Menü</button>
      <button id="fltQuickMapBtn" type="button" class="on" title="Mini haritayı gizle veya göster (M)">🗺 Harita</button>
      <button id="fltQuickMobBtn" type="button" title="Dokunmatik uçuş kontrollerini aç/kapat">🕹️ Mobil</button>
    `;

    const mob=document.createElement('div');mob.id='fltMobPad';mob.hidden=!mobPadOn;
    mob.innerHTML=`
      <div class="fltMobCol">
        <div class="fltMobRow" style="justify-content:flex-start">
          <button id="fltMobThrUp" type="button" class="fltMobBtn">🔥 Gaz+</button>
          <button id="fltMobThrDn" type="button" class="fltMobBtn">⬇ Gaz−</button>
        </div>
        <div class="fltMobGrid">
          <span></span><button id="fltMobDown" type="button" class="fltMobBtn" title="Burun aşağı / Dal">▲</button><span></span>
          <button id="fltMobLeft" type="button" class="fltMobBtn">◀</button>
          <button id="fltMobLvl" type="button" class="fltMobBtn" title="Kanatları düzle">⚖</button>
          <button id="fltMobRight" type="button" class="fltMobBtn">▶</button>
          <span></span><button id="fltMobUp" type="button" class="fltMobBtn" title="Burun yukarı / Tırman">▼</button><span></span>
        </div>
      </div>
      <div class="fltMobCol" style="align-items:flex-end">
        <div class="fltMobRow">
          <button id="fltMobCamBtn" type="button" class="fltMobBtn">🎥</button>
          <button id="fltMobBrkBtn" type="button" class="fltMobBtn">🛑 Fren</button>
          <button id="fltMobFlareBtn" type="button" class="fltMobBtn flare" hidden>🔥 Fişek</button>
        </div>
        <div class="fltMobRow">
          <button id="fltMobFireBtn" type="button" class="fltMobBtn fire" hidden>🚀 FÜZE</button>
        </div>
      </div>
    `;

    const bot=document.createElement('div');
    bot.id='fltBottomBar';bot.className='gGlass';
    bot.innerHTML=`<span><b>W/S</b> (↑/↓): Dal / Tırman · <b>A/D</b> (←/→): Yatış & Dönüş · <b>Q/E</b>: Dümen · <b>Shift / Ctrl</b>: Gaz ± · <b>F / Sol Tık</b>: Güdümlü Füze · <b>X</b>: Fişek · <b>B</b>: Fren · <b>Boşluk</b>: Düzle · <b>C</b>: Kamera</span>`;

    host.append(quick,top,cmp,warn,scBox,lg,rg,hWrap,tBox,mmBox,mob,bot);
    [quick,top,scBox,mmBox,mob,bot].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));

    el('fltQuickMenuBtn').onclick=()=>{menusVisible=!menusVisible;syncHudButtons()};
    el('fltQuickMapBtn').onclick=()=>{showMinimap=!showMinimap;syncHudButtons();renderMinimap()};
    el('fltQuickMobBtn').onclick=()=>{
      mobPadOn=!mobPadOn;
      mobStick={pid:null,sx:0,sy:0,roll:0,pitch:0,moved:false};touchPts.clear();twoFingerMy=null;
      if(mobPadOn)showBanner('📱 Mobil Mod: 1 Parmak Sürükle=Uçuş Lövyesi · 2 Parmak Yukarı/Aşağı=Gaz · Çift Dokun=Füze/Kamera',true,3.2);
      syncHudButtons();
    };

    const bindHold=(id,key)=>{
      const b=el(id);if(!b)return;
      const on=e=>{e.stopPropagation();if(e.preventDefault)e.preventDefault();keysDown.add(key)};
      const off=e=>{e.stopPropagation();keysDown.delete(key)};
      b.addEventListener('pointerdown',on);
      b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);
      b.addEventListener('pointerleave',off);
    };
    bindHold('fltMobDown','w');bindHold('fltMobUp','s');
    bindHold('fltMobLeft','a');bindHold('fltMobRight','d');
    bindHold('fltMobThrUp','shift');bindHold('fltMobThrDn','control');
    bindHold('fltMobLvl',' ');bindHold('fltMobBrkBtn','b');
    if(el('fltMobCamBtn'))el('fltMobCamBtn').onclick=()=>el('fltCamBtn')?.onclick?.();
    if(el('fltMobFireBtn'))el('fltMobFireBtn').onclick=fireHomingMissile;
    if(el('fltMobFlareBtn'))el('fltMobFlareBtn').onclick=deployFlares;

    el('fltPropBtn').onclick=()=>{mountPlayerAircraft('prop');showBanner('🛩️ Pervaneli Keşif Uçağı seçildi',true,1.5)};
    el('fltJetBtn').onclick=()=>{mountPlayerAircraft('jet');showBanner('✈️ Savaş Jeti seçildi — Art yakıcı hazır!',true,1.6)};
    el('fltBiBtn').onclick=()=>{mountPlayerAircraft('biplane');showBanner('🛸 Çift Kanatlı Klasik seçildi',true,1.5)};
    el('fltCamBtn').onclick=()=>{camMode=(camMode+1)%3;plane.camYawOff=0;plane.camPitchOff=0;syncHudButtons()};
    el('fltAirBtn').onclick=resetPlaneInAir;
    el('fltRunwayBtn').onclick=placeOnRunway;
    el('fltRingBtn').onclick=()=>{ringsActive=!ringsActive;rebuildSkyRings();syncHudButtons()};
    el('fltTargetBtn').onclick=()=>{
      targetMode=!targetMode;
      if(targetMode){
        targetsShot=0;
        if(plane.onGround)resetPlaneInAir();
        spawnTargetJet();
      }else{
        clearTargetAndMissiles();
        showBanner('Kaçan hedef uçak kapatıldı.',true,1.4);
      }
      syncHudButtons();
    };
    el('fltPvpBtn').onclick=()=>{
      pvpEnabled=!pvpEnabled;
      lockProgress=0;lockedTargetKey='';
      syncHudButtons();
      showBanner(pvpEnabled?'⚔️ Online PvP İt Dalaşı AÇIK — arkadaşlarına F ile füze atabilirsin!':'🕊️ PvP Kapalı — barışçıl kol uçuşu modu.',true,2.0);
    };
    el('fltFireBtn').onclick=fireHomingMissile;
    el('fltFlareBtn').onclick=deployFlares;
    el('fltCloudBtn').onclick=()=>{showClouds=!showClouds;if(cloudGroup)cloudGroup.visible=showClouds;syncHudButtons()};
    el('fltInvBtn').onclick=()=>{invertPitch=!invertPitch;syncHudButtons();showBanner(invertPitch?'⇅ Ters Y: W/↑ tırmanır, S/↓ dalar':'⇅ Normal Y: S/↓ tırmanır, W/↑ dalar',true,1.8)};
    el('fltHudBtn').onclick=()=>{showHud=!showHud;syncHudButtons();renderHorizonHud();renderTelemetry()};
    el('fltMmHideBtn').onclick=()=>{showMinimap=false;syncHudButtons();renderMinimap()};
    syncHudButtons();
  }

  function clearAll3D(){
    clearTargetAndMissiles();
    if(rootGroup&&A?.scene){
      disposeGroup(rootGroup);
      A.scene.remove(rootGroup);
    }
    rootGroup=fxGroup=cloudGroup=ringGroup=null;
    plane.mesh=null;
    fxList.length=0;skyRings.length=0;remotePlanes.clear();pvpScores.clear();handledHits.clear();
  }

  HaritaMods.register({
    id:'flightsim',
    name:'Uçuş Simülatörü',
    icon:'✈️',
    version:'1.0',
    description:'Haritada 3 farklı uçakla (Pervaneli, Savaş Jeti, Çift Kanatlı) serbest uçuş, yapay ufuk & kokpit göstergeleri, 3 kamera açısı, bulutlar ve halka parkuru.',
    styles:FLT_CSS,
    mount(api){
      A=api;mounted=true;
      mobPadOn=isTouchDevice();menusVisible=!mobPadOn;showMinimap=true;
      if(A?.cam?.position?.clone&&A?.target?.clone){
        savedCam={pos:A.cam.position.clone(),target:A.target.clone(),fov:A.cam.fov||44};
      }
      if(A?.scene?.fog&&typeof A.scene.fog.density==='number'){
        savedFogDensity=A.scene.fog.density;
        A.scene.fog.density=Math.min(savedFogDensity,0.00075); /* Yüksekten daha uzak görüş */
      }
      buildHud();
      mountPlayerAircraft('prop');
      resetPlaneInAir();
      wireNet();

      keyDownFn=e=>{
        if(!mounted)return;
        if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
        const k=(e.key||'').toLowerCase();
        keysDown.add(k);
        if(k==='c'&&!e.repeat){camMode=(camMode+1)%3;plane.camYawOff=0;plane.camPitchOff=0;syncHudButtons()}
        else if(k==='f'&&!e.repeat){fireHomingMissile()}
        else if(k==='x'&&!e.repeat){deployFlares()}
        else if(k==='r'&&!e.repeat){resetPlaneInAir()}
        else if(k==='h'&&!e.repeat){showHud=!showHud;syncHudButtons();renderHorizonHud();renderTelemetry()}
        else if(k==='m'&&!e.repeat){showMinimap=!showMinimap;renderMinimap()}
        if(['w','a','s','d','q','e','f','x','b',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
          if(e.preventDefault)e.preventDefault();
        }
      };
      keyUpFn=e=>keysDown.delete((e.key||'').toLowerCase());
      blurFn=()=>keysDown.clear();
      wheelFn=e=>{
        if(!mounted)return;
        plane.throttle=clamp(plane.throttle+(e.deltaY<0?0.06:-0.06),0,1);
        if(e.preventDefault)e.preventDefault();
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };
      ptrDownFn=e=>{
        if(!mounted)return;
        if(mobPadOn){
          const pid=e.pointerId??0;
          touchPts.set(pid,{x:e.clientX,y:e.clientY});
          if(touchPts.size>=2){
            const [p1,p2]=[...touchPts.values()];
            twoFingerMy=(p1.y+p2.y)*0.5;
            mobStick={pid:null,sx:0,sy:0,roll:0,pitch:0,moved:true};
          }else{
            mobStick={pid,sx:e.clientX,sy:e.clientY,roll:0,pitch:0,moved:false};
          }
          if(e.preventDefault)e.preventDefault();
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          return;
        }
        if(e.button===0||e.button===2){
          dragLook=true;lastDrag={x:e.clientX,y:e.clientY};
          ptrDownPos={x:e.clientX,y:e.clientY};ptrDownBtn=e.button;
        }
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };
      ptrMoveFn=e=>{
        if(!mounted)return;
        if(mobPadOn){
          const pid=e.pointerId??0;
          if(touchPts.has(pid))touchPts.set(pid,{x:e.clientX,y:e.clientY});
          if(touchPts.size>=2){
            const [p1,p2]=[...touchPts.values()];
            const my=(p1.y+p2.y)*0.5;
            if(twoFingerMy!=null){
              plane.throttle=clamp(plane.throttle-(my-twoFingerMy)*0.0045,0,1);
            }
            twoFingerMy=my;
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
          if(mobStick.pid===pid){
            const dx=e.clientX-mobStick.sx,dy=e.clientY-mobStick.sy;
            if(Math.hypot(dx,dy)>8)mobStick.moved=true;
            mobStick.roll=clamp(-dx/62,-1,1);
            mobStick.pitch=clamp(dy/62,-1,1);
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          }
          return;
        }
        if(!dragLook||!lastDrag)return;
        const dx=e.clientX-lastDrag.x,dy=e.clientY-lastDrag.y;
        lastDrag={x:e.clientX,y:e.clientY};
        plane.camYawOff=clamp(plane.camYawOff-dx*0.006,-2.4,2.4);
        plane.camPitchOff=clamp(plane.camPitchOff+dy*0.005,-0.55,0.55);
      };
      ptrUpFn=e=>{
        if(mobPadOn){
          const pid=e.pointerId??0;
          touchPts.delete(pid);
          if(touchPts.size<2)twoFingerMy=null;
          if(mobStick.pid===pid){
            const wasTap=!mobStick.moved;
            mobStick={pid:null,sx:0,sy:0,roll:0,pitch:0,moved:false};
            if(wasTap&&mounted){
              const nowMs=Date.now();
              if(nowMs-lastTapMs<320){
                lastTapMs=0;
                if(canUseWeapons())fireHomingMissile();
                else el('fltCamBtn')?.onclick?.();
              }else lastTapMs=nowMs;
            }
          }
          return;
        }
        if(mounted&&ptrDownBtn===0&&ptrDownPos&&canUseWeapons()){
          const moved=Math.hypot((e?.clientX??ptrDownPos.x)-ptrDownPos.x,(e?.clientY??ptrDownPos.y)-ptrDownPos.y);
          if(moved<7)fireHomingMissile();
        }
        dragLook=false;lastDrag=null;ptrDownPos=null;ptrDownBtn=-1;
      };

      if(typeof addEventListener==='function'){
        addEventListener('keydown',keyDownFn,true);
        addEventListener('keyup',keyUpFn,true);
        addEventListener('blur',blurFn);
      }
      if(A.view?.addEventListener){
        A.view.addEventListener('wheel',wheelFn,{capture:true,passive:false});
        A.view.addEventListener('pointerdown',ptrDownFn,true);
        A.view.addEventListener('pointermove',ptrMoveFn,true);
        A.view.addEventListener('pointerup',ptrUpFn,true);
        A.view.addEventListener('pointercancel',ptrUpFn,true);
      }

      lastTs=0;lastRafMs=Date.now();
      rafId=requestAnimationFrame(stepLoop);
      /* Sekme arka plana alındığında rAF durur — konum nabzını ve respawn sayacını arka planda canlı tut! */
      if(typeof setInterval==='function'){
        bgTimer=setInterval(()=>{
          if(!mounted)return;
          if(Date.now()-lastRafMs>300){
            if(plane.crashed){
              plane.crashTimer-=0.45;
              if(plane.crashTimer<=0)resetPlaneInAir();
            }
            sendMyPos();
          }
        },450);
      }
      A.notify('✈️ Uçuş Simülatörü hazır! W/S: Dal/Tırman · A/D: Yatış & Dönüş · Shift/Ctrl: Gaz · C: Kamera · R: Havada Başla');
    },
    unmount(){
      mounted=false;
      if(rafId){cancelAnimationFrame(rafId);rafId=0}
      A?.sfx?.stopLoop('flightEngine');
      if(bgTimer&&typeof clearInterval==='function'){clearInterval(bgTimer);bgTimer=0}
      if(typeof removeEventListener==='function'){
        if(keyDownFn)removeEventListener('keydown',keyDownFn,true);
        if(keyUpFn)removeEventListener('keyup',keyUpFn,true);
        if(blurFn)removeEventListener('blur',blurFn);
      }
      mobStick={pid:null,sx:0,sy:0,roll:0,pitch:0,moved:false};touchPts.clear();twoFingerMy=null;
      if(A?.view?.removeEventListener){
        if(wheelFn)A.view.removeEventListener('wheel',wheelFn,{capture:true});
        if(ptrDownFn)A.view.removeEventListener('pointerdown',ptrDownFn,true);
        if(ptrMoveFn)A.view.removeEventListener('pointermove',ptrMoveFn,true);
        if(ptrUpFn)A.view.removeEventListener('pointerup',ptrUpFn,true);
        if(ptrUpFn)A.view.removeEventListener('pointercancel',ptrUpFn,true);
      }
      keysDown.clear();
      unwireNet();
      if(A?.scene?.fog&&savedFogDensity!=null)A.scene.fog.density=savedFogDensity;
      if(savedCam&&A?.cam){
        if(savedCam.pos&&A.cam.position?.copy)A.cam.position.copy(savedCam.pos);
        if(savedCam.target&&A.target?.copy)A.target.copy(savedCam.target);
        A.cam.fov=savedCam.fov||44;
        if(typeof A.cam.updateProjectionMatrix==='function')A.cam.updateProjectionMatrix();
        if(typeof A.draw==='function')A.draw();
      }
      savedCam=null;savedFogDensity=null;
      clearAll3D();
      A=null;
    },
    onKeydown(k){
      return ['w','a','s','d','q','e','f','x','b','c','r','h','m',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k);
    },
    isLoopRunning:()=>mounted
  });
})();
