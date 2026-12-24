/* Hikâye Haritası Harici Modu: 🛡️ Tank Savaşı Modu (mods/tank-savas-modu.js)
   Hafif, Orta ve Ağır tank sınıfları: zırh (ön/yan/arka), motor gücü, arazi sürtünmesi,
   gövde & taret dönme hızı, balistik mermi (hız/deliş/hasar/sekiş), doğrudan sürüş & Online PvP. */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const TANK_CSS=`
#tankScore,#tankPrepBox,#tankDeployBar,#tankCmdBar,#tankBanner,#tankTelemetry,#tankMinimapBox,#tankQuickBar,#tankMobPad{pointer-events:auto}
#tankQuickBar{position:absolute;top:10px;left:10px;display:flex;gap:5px;z-index:25;padding:4px 6px;border-radius:10px}
#tankQuickBar button{font-size:11.5px;padding:4px 8px;background:var(--glass-btn);border-color:var(--glass-line)}
#tankQuickBar button.on{background:var(--panel);border-color:var(--acc)}
#tankMobPad{position:absolute;left:10px;right:10px;bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;z-index:22}
.tankMobCol{display:flex;flex-direction:column;gap:6px;pointer-events:auto;touch-action:none}
.tankMobGrid{display:grid;grid-template-columns:repeat(3,46px);grid-template-rows:repeat(3,46px);gap:4px}
.tankMobRow{display:flex;gap:5px;justify-content:flex-end}
.tankMobBtn{min-width:46px;min-height:46px;border-radius:11px;font:700 13px system-ui,sans-serif;background:rgba(12,20,30,.78);color:#f8fafc;border:1px solid rgba(148,163,184,.45);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;padding:0 10px}
.tankMobBtn:active{background:rgba(56,189,248,.45);transform:scale(.95)}
.tankMobBtn.fire{background:linear-gradient(135deg,#dc2626,#ea580c);border-color:#fca5a5;min-width:74px;min-height:56px;font-size:14px}
#tankFloatJoy{position:absolute;width:96px;height:96px;border-radius:50%;border:2px solid rgba(78,232,160,.65);background:rgba(12,20,30,.32);transform:translate(-50%,-50%);pointer-events:none;z-index:21}
#tankFloatJoyKnob{position:absolute;left:50%;top:50%;width:38px;height:38px;border-radius:50%;background:rgba(78,232,160,.75);border:2px solid #fff;transform:translate(-50%,-50%)}
#tankScore{align-self:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:5px 14px;font-size:12.5px;font-weight:600}
.tankTag.blue{color:#2d74e6}
.tankTag.red{color:#d63c4b}
#tankBar{width:140px;height:8px;border-radius:99px;overflow:hidden;display:flex;background:rgba(0,0,0,.25);border:1px solid var(--glass-line)}
#tankBlueFill{background:#2d74e6;height:100%;transition:width .2s}
#tankRedFill{background:#d63c4b;height:100%;transition:width .2s}
#tankPrepBox{position:absolute;top:52px;left:10px;width:min(385px,calc(100vw - 24px));max-height:calc(100% - 110px);overflow-y:auto;padding:11px;display:flex;flex-direction:column;gap:8px}
.tankHead{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.tankRow{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--glass-line);border-radius:7px;background:var(--glass-btn)}
.tankMeta{flex:1;min-width:0}
.tankMeta b{font-size:13px;display:block;line-height:1.25}
.tankMeta small{font-size:11px;color:var(--mute);display:block;line-height:1.3}
.tankStep{display:inline-flex;align-items:center;gap:3px}
.tankStep button{padding:2px 7px;font-size:12px;min-width:24px}
.tankStep span{min-width:22px;text-align:center;font-weight:700;font-size:13px}
.tankTotals{font-size:11.5px;padding:6px 8px;border-radius:7px;background:var(--bg);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
#tankDeployBar{align-self:center;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 12px}
#tankTelemetry{position:absolute;top:52px;right:10px;width:min(285px,calc(100vw - 24px));padding:9px 10px;font-size:11.5px;display:flex;flex-direction:column;gap:4px}
.tankStatGrid{display:grid;grid-template-columns:1fr 1fr;gap:3px 8px}
.tankStatGrid span{color:var(--mute)}
.tankStatGrid b{text-align:right}
#tankCmdBar{align-self:center;max-width:calc(100% - 14px);padding:7px 11px;display:flex;flex-direction:column;gap:5px}
#tankSelInfo{font-size:12px;text-align:center;font-weight:600}
.tankCmdRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
.tankGrp{display:inline-flex;gap:4px;flex-wrap:wrap;align-items:center}
.tankGrp button{font-size:12px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
.tankGrp button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#tankBanner{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 20px;text-align:center;border-color:var(--acc);box-shadow:0 10px 32px rgba(0,0,0,.48);font-family:Alegreya,Georgia,serif;z-index:20;width:min(760px,calc(100vw - 24px));max-height:calc(100vh - 80px);overflow-y:auto}
#tankOnlineLobby{display:flex;flex-direction:column;gap:6px;padding:7px 8px;border-radius:8px;background:var(--bg);border:1px solid var(--line)}
.tankPeerList{display:flex;flex-direction:column;gap:4px;max-height:142px;overflow-y:auto}
.tankPeerRow{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:4px 7px;border-radius:6px;background:var(--glass-btn);border:1px solid var(--glass-line)}
.tankPeerRow.blue{border-left:3px solid #3b82f6}
.tankPeerRow.red{border-left:3px solid #ef4444}
.tankPeerRow .nm{font-weight:700;margin-right:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tankSbSums{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0 10px;font-family:system-ui,sans-serif;font-size:12px}
.tankSbPill{padding:5px 11px;border-radius:99px;background:var(--glass-btn);border:1px solid var(--glass-line);font-weight:600}
.tankSbPill.blue{border-color:#3b82f6;color:#93c5fd}
.tankSbPill.red{border-color:#ef4444;color:#fca5a5}
.tankSbWrap{overflow-x:auto;margin:6px 0 12px;font-family:system-ui,sans-serif}
.tankSbTbl{width:100%;border-collapse:collapse;font-size:12px;text-align:left}
.tankSbTbl th,.tankSbTbl td{padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
.tankSbTbl th{font-size:11px;color:var(--mute);text-transform:uppercase;letter-spacing:.3px}
.tankSbTbl tr.mvp{background:rgba(251,191,36,.12)}
.tankSbTbl tr.me{box-shadow:inset 3px 0 0 var(--acc)}
.tankSbTbl td.num,.tankSbTbl th.num{text-align:right;font-variant-numeric:tabular-nums}
#tankReticle{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:28px;height:28px;pointer-events:none;z-index:12}
#tankReticle::before,#tankReticle::after{content:'';position:absolute;background:rgba(255,255,255,.88);box-shadow:0 0 4px rgba(0,0,0,.85)}
#tankReticle::before{left:13px;top:2px;width:2px;height:24px}
#tankReticle::after{top:13px;left:2px;height:2px;width:24px}
#tankTurretRing{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:36px;height:36px;border-radius:50%;border:2px dashed #fbbf24;box-shadow:0 0 6px rgba(0,0,0,.65);pointer-events:none;z-index:11;transition:border-color .15s}
#tankTurretRing.ready{border-color:#4ee8a0;border-style:solid}
#tankScopeOverlay{position:absolute;inset:0;pointer-events:none;z-index:10;background:radial-gradient(circle at center,transparent 42%,rgba(4,9,14,.62) 72%,rgba(2,5,8,.92) 100%)}
#tankScopeOverlay::before{content:'';position:absolute;left:18%;right:18%;top:50%;height:1px;background:linear-gradient(90deg,transparent,rgba(120,255,180,.55) 28%,transparent 48%,transparent 52%,rgba(120,255,180,.55) 72%,transparent)}
#tankScopeOverlay::after{content:'';position:absolute;top:20%;bottom:20%;left:50%;width:1px;background:linear-gradient(180deg,transparent,rgba(120,255,180,.55) 28%,transparent 48%,transparent 52%,rgba(120,255,180,.55) 72%,transparent)}
#tankScopeInfo{position:absolute;left:50%;top:calc(50% + 42px);transform:translateX(-50%);padding:2px 9px;border-radius:99px;background:rgba(6,12,18,.78);border:1px solid rgba(120,255,180,.45);color:#bbf7d0;font:700 11.5px Consolas,monospace;pointer-events:none;z-index:12;white-space:nowrap}
#tankLockBox{position:absolute;width:44px;height:44px;transform:translate(-50%,-50%);border:2px solid #ef4444;border-radius:6px;box-shadow:0 0 10px rgba(239,68,68,.75);pointer-events:none;z-index:12}
#tankLockBox::after{content:'🔒';position:absolute;top:-18px;left:50%;transform:translateX(-50%);font-size:12px;text-shadow:0 1px 4px #000}
body.tankDriveNoCursor #view{cursor:none !important}
#tankDrownWarn{position:absolute;left:50%;top:64px;transform:translateX(-50%);padding:8px 16px;border-radius:9px;background:rgba(15,45,74,.92);border:2px solid #38bdf8;color:#e0f2fe;font-weight:700;font-size:13.5px;pointer-events:none;z-index:15;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#tankDrownWarn.crit{background:rgba(127,29,29,.94);border-color:#f87171;color:#fee2e2}
#tankModWarn{position:absolute;left:50%;top:106px;transform:translateX(-50%);padding:6px 14px;border-radius:8px;background:rgba(38,24,10,.92);border:2px solid #f59e0b;color:#fef3c7;font-weight:700;font-size:12.5px;pointer-events:none;z-index:15;box-shadow:0 5px 18px rgba(0,0,0,.38);white-space:nowrap}
#tankTurretRing.dmg{width:62px;height:62px;border-color:#f97316}
#tankTurretRing.locked{border-color:#ef4444;border-style:dotted}
#tankMinimapBox{position:absolute;right:10px;bottom:10px;padding:6px;display:flex;flex-direction:column;gap:4px;z-index:13}
.tankMmHead{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700}
.tankMmHead button{padding:1px 6px;font-size:11px;min-width:22px}
#view #tankMinimapCanvas,#tankMinimapCanvas{position:static !important;display:block;width:min(172px,26vh);height:min(172px,26vh);aspect-ratio:1/1;border-radius:6px;border:1px solid var(--glass-line);cursor:crosshair;background:#101820;flex:none}
#view #tankMinimapBox.big #tankMinimapCanvas,#tankMinimapBox.big #tankMinimapCanvas{width:min(248px,40vh);height:min(248px,40vh)}
.tankMmLeg{display:flex;gap:8px;justify-content:center;font-size:10px;color:var(--mute)}
#tankJsonDlg{width:min(920px,96vw);max-height:90vh}
.tankTbl{width:100%;border-collapse:collapse;font-size:11.5px}
.tankTbl th,.tankTbl td{border:1px solid var(--line);padding:4px 6px;text-align:left;white-space:nowrap}
.tankTbl th{background:var(--bg);font-weight:600}
@media (max-width:740px){
  #tankTelemetry{top:auto;bottom:128px;right:8px;width:min(260px,calc(100vw - 16px))}
  #tankMinimapBox{right:auto;left:8px;bottom:auto;top:52px}
  #view #tankMinimapCanvas,#tankMinimapCanvas{width:124px;height:124px}
}
`;

  /* ─── Arazi Türü Eşlemesi (TERR indeksi -> sürtünme anahtarı) ─── */
  const TERR_KEYS=['su','kum','cimen','orman','kaya','kar','toprak','yol','demiryolu'];
  const TERR_LABELS={su:'Su',kum:'Kum',cimen:'Çimen',orman:'Orman',kaya:'Kaya',kar:'Kar',toprak:'Toprak',yol:'Yol/Köprü',demiryolu:'Demiryolu'};

  /* ─── Varsayılan Tank Sınıfları Veri Yapısı (JSON ile canlı düzenlenebilir) ─── */
  let TANK_DATA={
    tanklar:[
      {
        id:'tekerli',
        isim:'Tekerlekli Tank (Keşif)',
        sinif:'tekerli',
        maliyet:{altin:110,celik:50,yakit:45},
        can:220,
        zirh:{on:30,yan:16,arka:12},
        vurus_gucu:65,
        isabet:0.98,
        hiz:8.6,
        motor_gucu:480,
        agirlik:11,
        govde_donme_hizi:3.1,
        taret_donme_hizi:4.2,
        dolum_suresi:2.0,
        menzil:22,
        gorus_mesafesi:74,
        kamuflaj:0.42,
        arazi_surtunme:{yol:0.09,demiryolu:0.13,cimen:0.18,toprak:0.24,kum:0.34,orman:0.38,kar:0.40,kaya:0.44,su:0.52},
        shell:{hiz:36,delis_gucu:74,hasar:65,patlama_yaricap:0.75}
      },
      {
        id:'hafif',
        isim:'Hafif Tank (Akıncı)',
        sinif:'hafif',
        maliyet:{altin:120,celik:60,yakit:40},
        can:320,
        zirh:{on:45,yan:25,arka:18},
        vurus_gucu:65,
        isabet:0.86,
        hiz:6.2,
        motor_gucu:420,
        agirlik:14,
        govde_donme_hizi:2.6,
        taret_donme_hizi:3.8,
        dolum_suresi:2.0,
        menzil:18,
        gorus_mesafesi:68,
        kamuflaj:0.38,
        arazi_surtunme:{yol:0.14,demiryolu:0.18,cimen:0.24,toprak:0.30,kum:0.36,orman:0.42,kar:0.44,kaya:0.48,su:0.56},
        shell:{hiz:28,delis_gucu:68,hasar:65,patlama_yaricap:0.8}
      },
      {
        id:'orta',
        isim:'Orta Tank (Muharebe)',
        sinif:'orta',
        maliyet:{altin:240,celik:140,yakit:75},
        can:560,
        zirh:{on:95,yan:55,arka:32},
        vurus_gucu:125,
        isabet:0.90,
        hiz:4.4,
        motor_gucu:650,
        agirlik:34,
        govde_donme_hizi:1.65,
        taret_donme_hizi:2.2,
        dolum_suresi:3.0,
        menzil:24,
        gorus_mesafesi:56,
        kamuflaj:0.22,
        arazi_surtunme:{yol:0.16,demiryolu:0.20,cimen:0.30,toprak:0.38,kum:0.48,kar:0.52,orman:0.54,kaya:0.62,su:0.68},
        shell:{hiz:34,delis_gucu:118,hasar:125,patlama_yaricap:1.2}
      },
      {
        id:'agir',
        isim:'Ağır Tank (Zırhlı)',
        sinif:'agir',
        maliyet:{altin:420,celik:290,yakit:120},
        can:980,
        zirh:{on:165,yan:95,arka:52},
        vurus_gucu:230,
        isabet:0.84,
        hiz:2.8,
        motor_gucu:880,
        agirlik:62,
        govde_donme_hizi:0.95,
        taret_donme_hizi:1.15,
        dolum_suresi:5.0,
        menzil:29,
        gorus_mesafesi:46,
        kamuflaj:0.10,
        arazi_surtunme:{yol:0.18,demiryolu:0.22,cimen:0.38,toprak:0.50,kum:0.66,kar:0.68,orman:0.72,kaya:0.78,su:0.80},
        shell:{hiz:40,delis_gucu:185,hasar:230,patlama_yaricap:1.8}
      }
    ]
  };

  let SPEC_BY_ID=new Map(TANK_DATA.tanklar.map(t=>[t.id,t]));
  const TANK_ICON={tekerli:'🛞',hafif:'⚡',orta:'🛡',agir:'🔥'};
  const PRESETS={
    solo:{blue:{tekerli:0,hafif:0,orta:1,agir:0},red:{tekerli:0,hafif:0,orta:1,agir:0}},
    recon:{blue:{tekerli:2,hafif:3,orta:1,agir:0},red:{tekerli:2,hafif:3,orta:1,agir:0}},
    armored:{blue:{tekerli:1,hafif:1,orta:3,agir:1},red:{tekerli:1,hafif:1,orta:3,agir:1}},
    heavy:{blue:{tekerli:0,hafif:1,orta:3,agir:3},red:{tekerli:0,hafif:1,orta:3,agir:3}}
  };

  let A=null,mounted=false,phase='prep'; /* prep | deploy | battle | over */
  let freeRoam=false,dummyCycle=0;
  let prepTeam='blue',deployTeam='blue',pendingMoveClick=false;
  let driveTankId=null; /* Doğrudan sürüş (WASD + Fare + Boşluk) */
  let budgetLimit=2000; /* 0 = sınırsız */
  const roster={blue:{...PRESETS.armored.blue},red:{...PRESETS.armored.red}};
  const myOnlineRoster={tekerli:0,hafif:1,orta:1,agir:0};
  const readyState={blue:false,red:false};
  const onlinePlayers=new Map(); /* peerId -> {id,name,isHost,team,roster,placed,ready,kills,deaths,damage,shots,hits,ricochets} */
  const remoteDrives=new Map();  /* peerId -> {tankId,throttle,turn,aimX,aimZ,fire,ts} */
  let matchStartTs=0,matchEndTs=0,lastScoreboard=null;
  const tanks=[],shells=[],fxList=[],floatTexts=[];
  const demolishedObjs=new Map(); /* cell -> {o,or} — savaş/sıfırlama bitince haritayı geri yükler */
  const selectedIds=new Set();
  const keysDown=new Set();
  const lastKnownEnemies=new Map(); /* tankId -> {x,z,typeId,team,ts} (Oyuncunun mini haritası için) */
  const teamIntel={blue:new Map(),red:new Map()}; /* tankId -> {id,x,z,yaw,speed,typeId,t,searched,approx,swept,sweepX,sweepZ} */
  const teamSearchGrid={blue:{dim:4,N:0,visited:null},red:{dim:4,N:0,visited:null}};
  let simTime=1.0;
  let minimapBgCanvas=null,minimapBgN=0,minimapBig=false,minimapHidden=false,minimapClock=0;
  let menusVisible=true,mobPadOn=false,mobTurretTurn=0;
  let mobJoy={pid:null,sx:0,sy:0,throttle:0,turn:0};
  let mobAim={pid:null,sx:0,sy:0,lx:0,ly:0,moved:false,longTimer:0,longFired:false};
  let lastRightTapMs=0,upPointerFn=null;
  const isTouchDevice=()=>((typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)||(typeof window!=='undefined'&&window.innerWidth<=820));

  let rootGroup=null,fxGroup=null,markerMesh=null;
  let rafId=0,lastTs=0,tankSeq=1,shellSeq=1,snapTimer=0,spotTimer=0,driveNetTimer=0,winnerTeam='';
  let revealAllEnemies=false; /* true: gözlemci modu (gizli düşmanlar da şeffaf/etiketli görünür) */
  let aimWorld={x:0,z:0};
  let driveCamYaw=0,driveCamPitch=0.22,driveCamDist=8.8;
  let sniperLevel=0; /* 0: 3. şahıs, 1: 2x, 2: 4x, 3: 8x dürbün zoom */
  let lockedTargetId=null; /* Sağ tıkla kilitlenilen düşman tank ID */
  const SNIPER_FOVS=[44,22,12,7];
  const SNIPER_LABELS=['1x','2x','4x','8x'];
  let lastDriveMouse=null,driveEdgeTurn=0,savedCam=null,freeCursorHold=false;
  let cruiseThrottle=0,lastTapFwdTs=0,lastTapBackTs=0; /* Çift W/↑ veya S/↓ otomatik sürüş */
  let netUnsubs=[];
  let movePointerFn=null,downPointerFn=null,wheelDriveFn=null,keyDownCtrlFn=null,keyUpFn=null,blurFn=null;

  const el=id=>document.getElementById(id);
  function escHtml(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  function isOnline(){return !!(A?.net&&A.net.isOnline&&A.net.isOnline())}
  function isHost(){return !isOnline()||!!(A?.net&&A.net.isHost&&A.net.isHost())}
  function isGuest(){return isOnline()&&!isHost()}
  function myPeerId(){return (A?.net&&typeof A.net.myId==='function'?A.net.myId():'')||''}
  function myTeam(){
    if(!isOnline())return 'blue';
    const me=onlinePlayers.get(myPeerId());
    if(me&&(me.team==='blue'||me.team==='red'))return me.team;
    return isHost()?'blue':'red';
  }
  function activeRosterForPrep(){
    if(!isOnline())return roster[prepTeam];
    const me=onlinePlayers.get(myPeerId());
    if(me&&me.roster)return me.roster;
    return myOnlineRoster;
  }
  function normRosterObj(r){
    const out={tekerli:0,hafif:0,orta:0,agir:0};
    if(!r||typeof r!=='object')return out;
    (TANK_DATA.tanklar||[]).forEach(sp=>{out[sp.id]=A.clamp(Math.round(Number(r[sp.id])||0),0,12)});
    return out;
  }
  function syncOnlinePlayersFromPeers(){
    if(!isOnline()||!isHost())return;
    const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    const liveIds=new Set();
    peers.forEach(pr=>{
      if(!pr||!pr.id)return;
      liveIds.add(pr.id);
      let p=onlinePlayers.get(pr.id);
      if(!p){
        let bCnt=0,rCnt=0;
        onlinePlayers.forEach(x=>{if(x.team==='blue')bCnt++;else rCnt++});
        const defTeam=pr.isHost?'blue':(bCnt<=rCnt?'blue':'red');
        const defRoster=pr.isHost?normRosterObj(roster.blue):{tekerli:0,hafif:1,orta:1,agir:0};
        p={
          id:pr.id,name:pr.name||(pr.isHost?'Oda Sahibi':'Oyuncu'),isHost:!!pr.isHost,
          team:defTeam,roster:defRoster,placed:false,ready:false,
          kills:0,deaths:0,damage:0,shots:0,hits:0,ricochets:0,_fromPeers:true
        };
        onlinePlayers.set(pr.id,p);
      }else{
        if(pr.name)p.name=pr.name;
        p.isHost=!!pr.isHost;
        p._fromPeers=true;
      }
    });
    for(const [pid,pl] of [...onlinePlayers.entries()]){
      if(liveIds.size&&!liveIds.has(pid)&&pl._fromPeers){
        onlinePlayers.delete(pid);
        remoteDrives.delete(pid);
        if(phase!=='battle'&&phase!=='over'){
          for(let i=tanks.length-1;i>=0;i--){
            if(tanks[i].ownerId===pid){
              if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
              tanks.splice(i,1);
            }
          }
        }
      }
    }
    /* Takım hazır bayraklarını güncelle */
    const blues=[...onlinePlayers.values()].filter(x=>x.team==='blue');
    const reds=[...onlinePlayers.values()].filter(x=>x.team==='red');
    readyState.blue=blues.length>0&&blues.every(x=>x.ready);
    readyState.red=reds.length>0&&reds.every(x=>x.ready);
  }
  function ensureOnlinePlayer(pid,fallbackTeam='red'){
    if(!pid)return null;
    let p=onlinePlayers.get(pid);
    if(!p){
      const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
      const pr=peers.find(x=>x.id===pid);
      p={
        id:pid,name:pr?.name||'Oyuncu',isHost:!!pr?.isHost,
        team:fallbackTeam,roster:{tekerli:0,hafif:1,orta:1,agir:0},
        placed:false,ready:false,kills:0,deaths:0,damage:0,shots:0,hits:0,ricochets:0
      };
      onlinePlayers.set(pid,p);
    }
    return p;
  }
  function chooseOnlineTeam(team){
    if(!isOnline()||(team!=='blue'&&team!=='red'))return;
    if(phase==='battle'||phase==='over'){A.notify('Savaş devam ederken takım değiştirilemez.');return}
    const pid=myPeerId();
    if(isGuest()){
      const me=onlinePlayers.get(pid);
      if(me){me.team=team;me.placed=false;me.ready=false}
      prepTeam=team;deployTeam=team;
      A.net.send('cmd',{kind:'setTeam',team});
      syncHud();
      A.notify(`Takımın değişti: ${team==='blue'?'🔵 Mavi Takım':'🔴 Kırmızı Takım'}`);
      return;
    }
    syncOnlinePlayersFromPeers();
    const me=ensureOnlinePlayer(pid,team);
    if(me){
      me.team=team;me.placed=false;me.ready=false;
      for(let i=tanks.length-1;i>=0;i--){
        if(tanks[i].ownerId===pid){
          if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
          tanks.splice(i,1);
        }
      }
    }
    prepTeam=team;deployTeam=team;
    syncOnlinePlayersFromPeers();
    syncEnemyMeshVisibility();
    broadcastSnap();
    syncHud();
    A.notify(`Takımın değişti: ${team==='blue'?'🔵 Mavi Takım':'🔴 Kırmızı Takım'}`);
  }
  function resetMatchStats(){
    onlinePlayers.forEach(p=>{p.kills=0;p.deaths=0;p.damage=0;p.shots=0;p.hits=0;p.ricochets=0});
    tanks.forEach(t=>{t.kills=0;t.damage=0;t.shots=0;t.hits=0;t.ricochets=0});
    lastScoreboard=null;
  }
  function recordTankStat(tankId,ownerId,field,delta=1){
    if(tankId){
      const tk=tanks.find(x=>x.id===tankId);
      if(tk)tk[field]=(tk[field]||0)+delta;
    }
    if(ownerId&&onlinePlayers.has(ownerId)){
      const pl=onlinePlayers.get(ownerId);
      pl[field]=(pl[field]||0)+delta;
    }
  }
  function buildScoreboard(){
    const durSec=Math.max(1,Math.round(((matchEndTs||Date.now())-(matchStartTs||Date.now()))/1000));
    const rows=[];
    if(isOnline()&&onlinePlayers.size>0){
      onlinePlayers.forEach(p=>{
        const owned=tanks.filter(t=>t.ownerId===p.id);
        const alive=owned.filter(t=>t.alive).length;
        const total=owned.length;
        const acc=p.shots>0?Math.round((p.hits/p.shots)*100):0;
        const score=(p.kills||0)*250+Math.round((p.damage||0)*0.5)+(p.hits||0)*15+(p.ricochets||0)*20+(alive>0?100:0);
        rows.push({
          id:p.id,name:p.name||'Oyuncu',team:p.team,isHost:!!p.isHost,
          kills:p.kills||0,deaths:p.deaths||0,damage:Math.round(p.damage||0),
          shots:p.shots||0,hits:p.hits||0,acc,ricochets:p.ricochets||0,
          alive,total,score
        });
      });
    }else{
      tanks.forEach((t,idx)=>{
        const sp=SPEC_BY_ID.get(t.typeId);
        const acc=(t.shots||0)>0?Math.round(((t.hits||0)/t.shots)*100):0;
        const score=(t.kills||0)*250+Math.round((t.damage||0)*0.5)+(t.hits||0)*15+(t.ricochets||0)*20+(t.alive?100:0);
        rows.push({
          id:t.id,
          name:`${TANK_ICON[t.typeId]||''} ${sp?.isim||t.typeId} #${idx+1}`,
          team:t.team,isHost:false,
          kills:t.kills||0,deaths:t.alive?0:1,damage:Math.round(t.damage||0),
          shots:t.shots||0,hits:t.hits||0,acc,ricochets:t.ricochets||0,
          alive:t.alive?1:0,total:1,score
        });
      });
    }
    rows.sort((a,b)=>(b.score-a.score)||(b.kills-a.kills)||(b.damage-a.damage));
    const sumTeam=tm=>{
      const r=rows.filter(x=>x.team===tm);
      return {
        kills:r.reduce((s,x)=>s+x.kills,0),
        damage:r.reduce((s,x)=>s+x.damage,0),
        alive:r.reduce((s,x)=>s+x.alive,0),
        total:r.reduce((s,x)=>s+x.total,0)
      };
    };
    return {
      winnerTeam,durSec,isOnline:isOnline(),
      blue:sumTeam('blue'),red:sumTeam('red'),
      rows
    };
  }
  function checkAllOnlinePlayersReady(){
    if(!isOnline()||!isHost()||phase==='battle'||phase==='over')return false;
    syncOnlinePlayersFromPeers();
    const list=[...onlinePlayers.values()];
    const hasB=tanks.some(t=>t.alive&&t.team==='blue');
    const hasR=tanks.some(t=>t.alive&&t.team==='red');
    if(!hasB||!hasR||list.length<2)return false;
    if(list.every(p=>p.ready&&tanks.some(t=>t.alive&&(t.ownerId===p.id||t.team===p.team)))){
      beginBattle();
      return true;
    }
    return false;
  }

  function angleDiff(targetA,curA){
    let d=(targetA-curA)%(Math.PI*2);
    if(d>Math.PI)d-=Math.PI*2;
    if(d<-Math.PI)d+=Math.PI*2;
    return d;
  }

  function rebuildSpecMap(){
    SPEC_BY_ID=new Map((TANK_DATA.tanklar||[]).map(t=>[t.id,t]));
  }

  /* ─── Köprü & Arazi Yardımcıları ─── */
  function isBridgeObj(o){
    if(!o)return false;
    if(o==='bridge')return true;
    const co=A?.customObjById?.(o);
    return !!(co&&/köprü|kopru|bridge/i.test(co.name||''));
  }

  const DROWN_LIMIT=10.0; /* Suda 10 saniyeden fazla kalırsa mürettebat boğulur */
  function getTerrainInfoAt(wx,wz){
    const N=A.getN();
    const cell=A.cellAt(wx,wz);
    if(cell==null)return {walkable:false,inWater:false,key:'su',y:0.4,isBridge:false};
    const ti=A.S.t[cell];
    const obj=A.S.o[cell];
    const br=isBridgeObj(obj);
    if(ti===0&&!br){
      /* Tanklar suya girebilir ve karşıya geçebilir; 10 sn'den uzun kalırsa mürettebat boğulur */
      return {walkable:true,inWater:true,key:'su',y:A.surfY(wx,wz)-0.14,isBridge:false,cell};
    }
    const key=br?'yol':(TERR_KEYS[ti]||'cimen');
    const y=A.surfY(wx,wz)+(br?0.26:0);
    return {walkable:true,inWater:false,key,y,isBridge:br,cell};
  }

  function getFriction(spec,terrKey){
    const map=spec.arazi_surtunme||{};
    return typeof map[terrKey]==='number'?map[terrKey]:0.30;
  }

  /* ─── Katı Engel & Yıkılabilir Yapı (Çadır / Küçük Ev) Algılama + A* Yol Bulma ─── */
  function isCrushableObj(o){
    if(!o)return false;
    /* Çadır / Ordugâh, küçük 1x1 köy evi, tahta kutu ve büyük fıçı tank altında yıkılır */
    if(o==='camp'||o==='house'||o==='crate'||o==='barrel')return true;
    /* Kaya, kule, liman, bitki örtüsü, köprü ve çok hücreli kale ayak izi (@:...) yıkılmaz */
    if(o==='rock'||o==='tower'||o==='port'||o==='bush'||o==='tree'||isBridgeObj(o))return false;
    if(typeof o==='string'&&o.startsWith('@:'))return false;
    /* Özel tasarım evler: yalnızca 1x1 tek katlı küçük evler yıkılır; kale, şato veya çok katlı/büyük yapılar yıkılmaz! */
    const h=A?.houseById?.(o);
    if(h){
      const fp=h.footprint||1,st=h.stories||1;
      const isBigOrCastle=fp>1||st>1||h.style?.roofType==='castle'||/kale|hisar|sur|şato|sato|castle|fort|saray|kule/i.test(h.name||'');
      return !isBigOrCastle;
    }
    /* Özel nesneler: yalnızca çadır/kulübe/baraka/çit gibi küçük hafif nesneler yıkılır; kale/cami/yel değirmeni vb. yıkılmaz */
    const co=A?.customObjById?.(o);
    if(co&&co.solid!==false){
      return /çadır|cadir|tent|kulübe|kulube|baraka|çit|cit|fıçı|fici|sandık|sandik|tezgah/i.test(co.name||'');
    }
    return false;
  }

  function isSolidObstacleObj(o){
    if(!o)return false;
    if(o==='bush'||o==='tree'||isBridgeObj(o)||isCrushableObj(o))return false;
    if(o==='rock'||o==='tower'||o==='port')return true;
    if(typeof o==='string'&&o.startsWith('@:'))return true;
    if(A?.houseById?.(o))return true; /* Kale / çok katlı / büyük yapılar */
    const co=A?.customObjById?.(o);
    if(co)return !(co.solid===false||(co.behaviors||[]).some(b=>b.type==='nearOpen'));
    return true;
  }

  function spawnRubblePile(x,y,z,col=0xb97a57){
    if(!rootGroup||!A?.THREE)return;
    const THREE=A.THREE;
    const grp=new THREE.Group();
    grp.position.set(x,y+0.04,z);
    const m1=new THREE.MeshLambertMaterial({color:col});m1.userData={ownMat:true};
    const m2=new THREE.MeshLambertMaterial({color:0x6b5b4d});m2.userData={ownMat:true};
    for(let i=0;i<4;i++){
      const ang=i*1.57+Math.random()*0.6;
      const piece=new THREE.Mesh(new THREE.BoxGeometry(0.26+Math.random()*0.18,0.08+Math.random()*0.06,0.22+Math.random()*0.16),i%2?m2:m1);
      piece.position.set(Math.cos(ang)*0.24,0.03,Math.sin(ang)*0.24);
      piece.rotation.y=ang;
      piece.rotation.z=(Math.random()-0.5)*0.35;
      grp.add(piece);
    }
    rootGroup.add(grp);
  }

  function demolishCellObj(cell,tank=null,fromNet=false){
    if(cell==null||!A?.S?.o)return false;
    const o=A.S.o[cell];
    if(!fromNet&&!isCrushableObj(o))return false;
    if(!o&&!fromNet)return false;

    if(!demolishedObjs.has(cell)&&o){
      demolishedObjs.set(cell,{o,or:A.S.or?.[cell]});
    }
    if(Array.isArray(A.S.o))A.S.o[cell]=null;
    else delete A.S.o[cell];
    if(A.S.or&&!Array.isArray(A.S.or))delete A.S.or[cell];

    if(typeof A.mark==='function')A.mark(cell);
    if(typeof A.refresh==='function')A.refresh();
    buildMinimapBg(true);

    const [cx,cz]=A.pos(cell);
    const cy=A.surfY(cx,cz);
    const isTent=o==='camp'||(typeof o==='string'&&/çadır|cadir|tent/i.test(A?.customObjById?.(o)?.name||''));
    const isCrate=o==='crate';
    const isBarrel=o==='barrel';
    const col=isTent?0xd6c7a1:(isCrate?0xb88246:(isBarrel?0x8f5b2d:0xb97a57));
    const label=isTent?'💥 ÇADIR YIKILDI!':(isCrate?'💥 KUTU PARÇALANDI!':(isBarrel?'💥 FIÇI PARÇALANDI!':'💥 EV YIKILDI!'));

    spawnExplosion(cx,cy+0.15,cz,col,12,0.34);
    spawnExplosion(cx,cy+0.25,cz,0x8b6f56,7,0.28);
    spawnRubblePile(cx,cy,cz,col);
    spawnFloatText(cx,cy+0.45,cz,label,'#fde68a');
    A?.sfx?.smash(0.95,cx,cz);

    if(tank){
      /* Çarpışma direnci: ağır tank neredeyse yavaşlamadan ezer, hafif/tekerlekli biraz sarsılır */
      const keep=tank.typeId==='agir'?0.88:(tank.typeId==='orta'?0.78:0.66);
      tank.speed*=keep;
    }
    if(!fromNet&&isHost()&&isOnline()){
      broadcastFx({kind:'smash',cell,x:+cx.toFixed(2),y:+cy.toFixed(2),z:+cz.toFixed(2),label,col});
    }
    return true;
  }

  function restoreDemolishedObjs(){
    if(!demolishedObjs.size||!A?.S?.o)return;
    demolishedObjs.forEach((rec,cell)=>{
      A.S.o[cell]=rec.o;
      if(A.S.or&&rec.or!==undefined)A.S.or[cell]=rec.or;
      if(typeof A.mark==='function')A.mark(cell);
    });
    demolishedObjs.clear();
    if(typeof A.refresh==='function')A.refresh();
  }

  function isSolidObstacleCell(ci){
    if(ci==null)return true;
    return isSolidObstacleObj(A.S.o[ci]);
  }

  function isSolidObstacleAt(wx,wz){
    return isSolidObstacleCell(A.cellAt(wx,wz));
  }

  function tankMaxClimb(typeId){
    return typeId==='tekerli'?0.62:(typeId==='hafif'?0.58:(typeId==='orta'?0.48:0.40));
  }

  function tankCellY(ci){
    if(ci==null)return 0.4;
    const o=A.S.o[ci];
    const br=isBridgeObj(o);
    const h=A.S.h[ci]||0;
    if(A.S.t[ci]===0&&!br)return h*0.4+0.11;
    return h*0.4+0.4+(br?0.26:0);
  }

  function isTankFootprintClear(wx,wz,rad=0.45){
    if(isSolidObstacleAt(wx,wz))return false;
    if(rad<=0)return true;
    if(isSolidObstacleAt(wx+rad,wz)||isSolidObstacleAt(wx-rad,wz)||isSolidObstacleAt(wx,wz+rad)||isSolidObstacleAt(wx,wz-rad))return false;
    const d=rad*0.72;
    return !isSolidObstacleAt(wx+d,wz+d)&&!isSolidObstacleAt(wx-d,wz+d)&&!isSolidObstacleAt(wx+d,wz-d)&&!isSolidObstacleAt(wx-d,wz-d);
  }

  function findNearestNavCell(wx,wz,avoidWater=false){
    const N=A.getN();
    const scx=A.clamp(Math.floor(wx+N/2),1,N-2);
    const scz=A.clamp(Math.floor(wz+N/2),1,N-2);
    const ok=ci=>!isSolidObstacleCell(ci)&&(!avoidWater||A.S.t[ci]!==0||isBridgeObj(A.S.o[ci]));
    const c0=scz*N+scx;
    if(ok(c0))return c0;
    for(let r=1;r<=16;r++){
      for(let dz=-r;dz<=r;dz++){
        for(let dx=-r;dx<=r;dx++){
          if(Math.abs(dx)!==r&&Math.abs(dz)!==r)continue;
          const nx=scx+dx,nz=scz+dz;
          if(nx<1||nz<1||nx>=N-1||nz>=N-1)continue;
          const ci=nz*N+nx;
          if(ok(ci))return ci;
        }
      }
    }
    return null;
  }

  function canStepTankCell(fromCi,toCi,maxClimb){
    if(isSolidObstacleCell(toCi))return false;
    const br=isBridgeObj(A.S.o[toCi])||isBridgeObj(A.S.o[fromCi]);
    if(!br){
      const dy=tankCellY(toCi)-tankCellY(fromCi);
      if(dy>maxClimb*1.02)return false;
      if(dy<-1.05)return false;
    }
    return true;
  }

  function hasClearTankLine(sx,sz,tx,tz,maxClimb,avoidWater=true){
    const d=Math.hypot(tx-sx,tz-sz);
    const steps=Math.max(2,Math.ceil(d/0.55));
    let prevY=getTerrainInfoAt(sx,sz).y;
    let prevBridge=getTerrainInfoAt(sx,sz).isBridge;
    for(let i=1;i<=steps;i++){
      const k=i/steps,px=sx+(tx-sx)*k,pz=sz+(tz-sz)*k;
      if(!isTankFootprintClear(px,pz,0.48))return false;
      const ti=getTerrainInfoAt(px,pz);
      if(!ti.walkable)return false;
      if(avoidWater&&ti.inWater)return false;
      if(!ti.isBridge&&!prevBridge){
        const dy=ti.y-prevY;
        if(dy>maxClimb*1.05||dy<-1.05)return false;
      }
      prevY=ti.y;prevBridge=ti.isBridge;
    }
    return true;
  }

  const NAV_DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
  function findTankPath(sx,sz,tx,tz,spec,maxExp=3200){
    const N=A.getN();
    const sCi=findNearestNavCell(sx,sz,false);
    const gCi=findNearestNavCell(tx,tz,true)??findNearestNavCell(tx,tz,false);
    if(sCi==null||gCi==null||sCi===gCi)return null;

    const maxClimb=tankMaxClimb(spec?.id||'orta');
    const total=N*N;
    const gScore=new Float32Array(total);
    gScore.fill(1e9);
    const parent=new Int32Array(total);
    parent.fill(-1);
    const closed=new Uint8Array(total);

    const gx=gCi%N,gz=Math.floor(gCi/N);
    const heur=ci=>{
      const dx=Math.abs((ci%N)-gx),dz=Math.abs(Math.floor(ci/N)-gz);
      return Math.max(dx,dz)+0.414*Math.min(dx,dz);
    };

    /* Hızlı ikili min-heap (128x128 haritalarda <1ms) */
    const heapN=[],heapF=[];
    const hPush=(ci,f)=>{
      let i=heapN.length;heapN.push(ci);heapF.push(f);
      while(i>0){
        const p=(i-1)>>1;
        if(heapF[p]<=heapF[i])break;
        let tn=heapN[p];heapN[p]=heapN[i];heapN[i]=tn;
        let tf=heapF[p];heapF[p]=heapF[i];heapF[i]=tf;
        i=p;
      }
    };
    const hPop=()=>{
      const top=heapN[0];
      const ln=heapN.pop(),lf=heapF.pop();
      if(heapN.length){
        heapN[0]=ln;heapF[0]=lf;
        let i=0,len=heapN.length;
        while(true){
          let l=i*2+1,r=l+1,s=i;
          if(l<len&&heapF[l]<heapF[s])s=l;
          if(r<len&&heapF[r]<heapF[s])s=r;
          if(s===i)break;
          let tn=heapN[s];heapN[s]=heapN[i];heapN[i]=tn;
          let tf=heapF[s];heapF[s]=heapF[i];heapF[i]=tf;
          i=s;
        }
      }
      return top;
    };

    gScore[sCi]=0;
    const h0=heur(sCi);
    hPush(sCi,h0);
    let bestNode=sCi,bestH=h0,exp=0,found=false;

    while(heapN.length&&exp<maxExp){
      const cur=hPop();
      if(closed[cur])continue;
      closed[cur]=1;
      exp++;
      if(cur===gCi){found=true;bestNode=cur;break}
      const ch=heur(cur);
      if(ch<bestH){bestH=ch;bestNode=cur}

      const cx=cur%N,cz=Math.floor(cur/N);
      const curG=gScore[cur];

      for(let d=0;d<8;d++){
        const dx=NAV_DIRS[d][0],dz=NAV_DIRS[d][1],baseStep=NAV_DIRS[d][2];
        const nx=cx+dx,nz=cz+dz;
        if(nx<1||nz<1||nx>=N-1||nz>=N-1)continue;
        const ni=nz*N+nx;
        if(closed[ni])continue;
        if(!canStepTankCell(cur,ni,maxClimb))continue;
        /* Çapraz geçişte iki kaya/engel köşesinin arasından sıkışmayı önle */
        if(dx&&dz){
          const cA=cz*N+nx,cB=nz*N+cx;
          if(isSolidObstacleCell(cA)||isSolidObstacleCell(cB))continue;
          if(!canStepTankCell(cur,cA,maxClimb)&&!canStepTankCell(cur,cB,maxClimb))continue;
        }

        let cost=baseStep;
        /* Kaya / bina bitişik hücrelere yumuşak kaçınma cezası (geniş kavis al) */
        if(isSolidObstacleCell(ni-1)||isSolidObstacleCell(ni+1)||isSolidObstacleCell(ni-N)||isSolidObstacleCell(ni+N)){
          cost+=1.35;
        }
        /* Suyu olabildiğince dolan (köprü varsa köprüyü seç) */
        const br=isBridgeObj(A.S.o[ni]);
        if(A.S.t[ni]===0&&!br)cost+=9.0;
        else if(spec){
          const tk=br?'yol':(TERR_KEYS[A.S.t[ni]]||'cimen');
          cost+=getFriction(spec,tk)*0.85;
        }

        const ng=curG+cost;
        if(ng<gScore[ni]){
          gScore[ni]=ng;
          parent[ni]=cur;
          hPush(ni,ng+heur(ni));
        }
      }
    }

    const endNode=found?gCi:bestNode;
    if(endNode===sCi)return null;
    const raw=[];
    let p=endNode;
    while(p>=0&&p!==sCi){
      raw.push(A.pos(p));
      p=parent[p];
    }
    raw.reverse();
    if(raw.length<=2)return raw;

    /* Gereksiz ara noktaları çizgi kontrolüyle sadeleştir (düzgün sürüş) */
    const smooth=[];
    let anchorX=sx,anchorZ=sz,idx=0;
    while(idx<raw.length){
      let far=idx;
      const limit=Math.min(raw.length-1,idx+8);
      for(let j=limit;j>idx;j--){
        if(hasClearTankLine(anchorX,anchorZ,raw[j][0],raw[j][1],maxClimb,true)){
          far=j;break;
        }
      }
      smooth.push(raw[far]);
      anchorX=raw[far][0];anchorZ=raw[far][1];
      idx=far+1;
    }
    return smooth;
  }

  function evalDirectionClearance(t,ang,maxDist,maxClimb){
    const N=A.getN();
    const curTi=getTerrainInfoAt(t.x,t.z);
    const sx=Math.sin(ang),sz=Math.cos(ang);
    const probes=[0.85,1.55,2.35,3.2];
    let prevY=curTi.y,prevBridge=curTi.isBridge,clearDist=maxDist,hitWater=false,hitSolid=false,hitTank=false,hitCliff=false;
    for(const d of probes){
      if(d>maxDist)break;
      const px=t.x+sx*d,pz=t.z+sz*d;
      if(Math.abs(px)>N/2-1.5||Math.abs(pz)>N/2-1.5){clearDist=Math.min(clearDist,d-0.5);hitSolid=true;break}
      if(!isTankFootprintClear(px,pz,0.48)){clearDist=Math.min(clearDist,d-0.45);hitSolid=true;break}
      const pti=getTerrainInfoAt(px,pz);
      if(!pti.walkable){clearDist=Math.min(clearDist,d-0.45);hitSolid=true;break}
      if(!pti.isBridge&&!prevBridge){
        const dy=pti.y-prevY;
        if(dy>maxClimb*1.05||dy<-1.05){clearDist=Math.min(clearDist,d-0.45);hitCliff=true;break}
      }
      if(pti.inWater&&!curTi.inWater)hitWater=true;
      /* Diğer canlı tanklarla çarpışmayı öngör */
      let tBlock=false;
      for(const o of tanks){
        if(!o.alive||o.id===t.id)continue;
        const minSep=((t.mesh?.sc||1)+(o.mesh?.sc||1))*0.86+0.32;
        if(Math.hypot(px-o.x,pz-o.z)<minSep){tBlock=true;break}
      }
      if(tBlock){clearDist=Math.min(clearDist,d-0.45);hitTank=true;break}
      prevY=pti.y;prevBridge=pti.isBridge;
    }
    return {clearDist:Math.max(0,clearDist),hitSolid,hitTank,hitCliff,hitWater};
  }

  const STEER_OFFSETS=[0,0.34,-0.34,0.72,-0.72,1.15,-1.15,1.62,-1.62,2.15,-2.15];
  function computeAvoidSteer(t,goalX,goalZ,maxClimb){
    const baseAng=Math.atan2(goalX-t.x,goalZ-t.z);
    const distToGoal=Math.hypot(goalX-t.x,goalZ-t.z);
    const lookDist=Math.min(3.2,Math.max(1.6,distToGoal));
    const direct=evalDirectionClearance(t,baseAng,lookDist,maxClimb);
    if(direct.clearDist>=lookDist-0.15&&!direct.hitWater){
      return {steerAng:baseAng,blockedAhead:false,frontClear:direct.clearDist};
    }
    let bestAng=baseAng,bestScore=-1e9,bestOff=0;
    for(const off of STEER_OFFSETS){
      const ang=baseAng+off;
      const ev=evalDirectionClearance(t,ang,lookDist,maxClimb);
      let sc=ev.clearDist*2.3-Math.abs(off)*1.05;
      if(ev.hitWater)sc-=2.6;
      if(ev.hitSolid||ev.hitCliff)sc-=0.65;
      if(off!==0&&Math.sign(off)===(t.avoidSide||1))sc+=0.32;
      if(sc>bestScore){bestScore=sc;bestAng=ang;bestOff=off}
    }
    if(bestOff!==0)t.avoidSide=Math.sign(bestOff);
    const noseEv=evalDirectionClearance(t,t.hullYaw,1.65,maxClimb);
    return {steerAng:bestAng,blockedAhead:noseEv.clearDist<1.25,frontClear:noseEv.clearDist};
  }

  /* ─── Görüş Hattı (LOS), Tepe/Kaya Engeli & Çalı/Ağaç Kamuflaj Motoru ─── */
  function getLocalFoliageCover(wx,wz){
    const N=A.getN();
    const cx=Math.floor(wx+N/2),cz=Math.floor(wz+N/2);
    let bonus=0,hasBush=false,hasTree=false;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      const ux=cx+dx,uz=cz+dz;
      if(ux<0||uz<0||ux>=N||uz>=N)continue;
      const o=A.S.o[uz*N+ux];
      if(o!=='bush'&&o!=='tree')continue;
      const [ox,oz]=A.pos(uz*N+ux);
      if(Math.hypot(ox-wx,oz-wz)<=1.55){
        if(o==='bush'){bonus=Math.max(bonus,0.34);hasBush=true}
        else if(o==='tree'){bonus=Math.max(bonus,0.22);hasTree=true}
      }
    }
    const label=hasBush?'🌿 Çalı':(hasTree?'🌲 Ağaç':'Açık');
    return {bonus,label,hasBush,hasTree};
  }

  function calcEffectiveCamo(t,rayFoliageBonus=0){
    const spec=SPEC_BY_ID.get(t.typeId);
    const base=spec?.kamuflaj??0.20;
    const moving=Math.abs(t.speed||0)>0.35;
    const moveFactor=moving?(t.typeId==='tekerli'?0.90:(t.typeId==='hafif'?0.86:0.62)):1.0;
    const local=getLocalFoliageCover(t.x,t.z);
    const foliage=Math.min(0.52,local.bonus+rayFoliageBonus);
    const firePen=(t.fireRevealTimer||0)>0?0.34:0;
    const eff=A.clamp(base*moveFactor+foliage-firePen,0,0.85);
    let coverLbl=local.label;
    if(rayFoliageBonus>0&&coverLbl==='Açık')coverLbl='🌿 Bitki Arkası';
    if(firePen>0)coverLbl+=' · 🔥 Ateş';
    return {base,foliage,eff,coverLbl};
  }

  function evaluateVisibility(observer,target){
    const obsSpec=SPEC_BY_ID.get(observer.typeId);
    const viewRange=obsSpec?.gorus_mesafesi??52;
    const dx=target.x-observer.x,dz=target.z-observer.z;
    const dist=Math.hypot(dx,dz);
    if(dist>viewRange+1.5)return {visible:false,blockedBy:'mesafe',dist,effCamo:0,spotRange:viewRange};

    const obsY=observer.y+0.96*(observer.mesh?.sc||1);
    const tgtY=target.y+0.74*(target.mesh?.sc||1);
    const steps=Math.max(2,Math.ceil(dist/0.55));
    const seenFoliage=new Set();
    let rayFoliage=0;

    for(let i=1;i<steps;i++){
      const u=i/steps;
      const dFromObs=dist*u;
      if(dFromObs<0.95||dist-dFromObs<0.8)continue;
      const rx=observer.x+dx*u,rz=observer.z+dz*u;
      const ry=obsY+(tgtY-obsY)*u;
      const gY=A.surfY(rx,rz);

      /* 1. Tepe / yükselti görüşü keser! */
      if(gY>ry+0.14){
        return {visible:false,blockedBy:'tepe',dist,effCamo:1,spotRange:0};
      }
      const cell=A.cellAt(rx,rz);
      if(cell==null)continue;
      const o=A.S.o[cell];
      if(!o)continue;

      /* 2. Kaya veya katı/sağlam bina görüşü keser (yıkılan çadır/ev artık görüşü kesmez!) */
      if(o==='rock'){
        if(gY+1.05>ry)return {visible:false,blockedBy:'kaya',dist,effCamo:1,spotRange:0};
      }else if(isSolidObstacleObj(o)||isCrushableObj(o)){
        return {visible:false,blockedBy:'bina',dist,effCamo:1,spotRange:0};
      }else if((o==='bush'||o==='tree')&&dFromObs>1.65&&!seenFoliage.has(cell)){
        /* 3. Ağaç veya çalı arkasındaysa kamuflaj bonusu artar (gözlemcinin burnunun dibindeki çalı kendini kör etmez) */
        seenFoliage.add(cell);
        rayFoliage+=o==='bush'?0.28:0.18;
      }
    }

    const camo=calcEffectiveCamo(target,Math.min(0.45,rayFoliage));
    const spotRange=Math.max(3.2,viewRange*(1-camo.eff));
    const visible=dist<=3.2||dist<=spotRange;
    return {visible,blockedBy:visible?'':(camo.foliage>0?'kamuflaj':'mesafe'),dist,effCamo:camo.eff,spotRange,foliage:camo.foliage};
  }

  function ensureTeamSearchGrid(team){
    const N=A.getN();
    const g=teamSearchGrid[team];
    if(!g||g.N!==N||!g.visited||!g.visited.length){
      const dim=Math.max(4,Math.min(6,Math.round(N/18)));
      teamSearchGrid[team]={dim,N,visited:new Float32Array(dim*dim)};
    }
    return teamSearchGrid[team];
  }

  function resetTeamSearchState(){
    teamIntel.blue.clear();
    teamIntel.red.clear();
    simTime=1.0;
    if(A?.getN){
      const N=A.getN();
      const dim=Math.max(4,Math.min(6,Math.round(N/18)));
      teamSearchGrid.blue={dim,N,visited:new Float32Array(dim*dim)};
      teamSearchGrid.red={dim,N,visited:new Float32Array(dim*dim)};
    }else{
      teamSearchGrid.blue={dim:4,N:0,visited:null};
      teamSearchGrid.red={dim:4,N:0,visited:null};
    }
  }

  function worldToSector(wx,wz,g){
    const N=g.N||A.getN(),dim=g.dim;
    const sx=A.clamp(Math.floor(((wx+N/2)/N)*dim),0,dim-1);
    const sz=A.clamp(Math.floor(((wz+N/2)/N)*dim),0,dim-1);
    return {sx,sz,idx:sz*dim+sx};
  }

  function sectorCenterWorld(sx,sz,g){
    const N=g.N||A.getN(),dim=g.dim,step=N/dim;
    return [-N/2+(sx+0.5)*step,-N/2+(sz+0.5)*step];
  }

  function findSectorDryPoint(sx,sz,g,seed=0){
    const N=g.N||A.getN(),dim=g.dim,step=N/dim;
    const [cx,cz]=sectorCenterWorld(sx,sz,g);
    const jAng=(seed*2.399963)%(Math.PI*2);
    const jRad=step*0.22;
    const tries=[
      [A.clamp(cx+Math.cos(jAng)*jRad,-N/2+2.5,N/2-2.5),A.clamp(cz+Math.sin(jAng)*jRad,-N/2+2.5,N/2-2.5)],
      [A.clamp(cx,-N/2+2.5,N/2-2.5),A.clamp(cz,-N/2+2.5,N/2-2.5)]
    ];
    for(const [tx,tz] of tries){
      const ci=findNearestNavCell(tx,tz,true);
      if(ci!=null){
        const [ax,az]=A.pos(ci);
        if(Math.hypot(ax-cx,az-cz)<=step*0.85)return [ax,az];
      }
    }
    return null;
  }

  function markTeamSectorsObserved(){
    if(!A?.getN)return;
    for(const t of tanks){
      if(!t.alive)continue;
      const g=ensureTeamSearchGrid(t.team);
      const sec=worldToSector(t.x,t.z,g);
      if(g.visited[sec.idx]>=0)g.visited[sec.idx]=simTime;
      const step=g.N/g.dim;
      const clearRad=step*0.52;
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dz)continue;
        const nx=sec.sx+dx,nz=sec.sz+dz;
        if(nx<0||nz<0||nx>=g.dim||nz>=g.dim)continue;
        const nIdx=nz*g.dim+nx;
        if(g.visited[nIdx]<0)continue;
        const [cx,cz]=sectorCenterWorld(nx,nz,g);
        if(Math.hypot(cx-t.x,cz-t.z)<=clearRad)g.visited[nIdx]=simTime;
      }
    }
  }

  function recordFireHintIntel(victimTeam,attackerId,srcX,srcZ){
    if(!victimTeam||!attackerId)return;
    const attacker=tanks.find(o=>o.id===attackerId&&o.alive&&o.team!==victimTeam);
    if(!attacker)return;
    const alreadySpotted=victimTeam==='blue'?attacker.spottedByBlue:attacker.spottedByRed;
    if(alreadySpotted)return;
    const map=teamIntel[victimTeam];
    const prev=map.get(attackerId);
    if(prev&&!prev.approx&&(simTime-prev.t)<4.0)return;
    const N=A.getN();
    const hx=A.clamp(srcX+(Math.random()-0.5)*4.5,-N/2+2.5,N/2-2.5);
    const hz=A.clamp(srcZ+(Math.random()-0.5)*4.5,-N/2+2.5,N/2-2.5);
    map.set(attackerId,{
      id:attackerId,x:hx,z:hz,yaw:attacker.hullYaw,speed:0,typeId:attacker.typeId,
      t:simTime,searched:false,approx:true,swept:false,sweepX:hx,sweepZ:hz
    });
  }

  function acquireBotSearchTarget(t,spec){
    const map=teamIntel[t.team];
    const g=ensureTeamSearchGrid(t.team);

    /* 1. Öncelik: Takımın SON GÖRDÜĞÜ (veya ateş yönünü tespit ettiği) düşman konumuna git! */
    if(map){
      for(const [eid,lk] of [...map.entries()]){
        const live=tanks.find(o=>o.id===eid&&o.alive);
        if(!live||(lk.searched&&simTime-lk.t>45)){map.delete(eid);continue}
      }
      /* Eğer mevcut LKP görevindeyse varış / zaman aşımı / başarısızlık kontrolü yap */
      if(t.searchState?.mode==='lkp'){
        const curLk=map.get(t.searchState.lkpId);
        if(!curLk||curLk.searched){
          t.searchState=null;
        }else{
          const tx=curLk.swept?curLk.sweepX:curLk.x;
          const tz=curLk.swept?curLk.sweepZ:curLk.z;
          const d=Math.hypot(tx-t.x,tz-t.z);
          const timedOut=(simTime-(t.searchState.startedAt||0))>16||(t.searchState.fails||0)>=2;
          if(d<3.6){
            /* Hedef son görüldüğünde hareket ediyorduysa gidiş yönünde kısa bir süpürme (iz sürme) yap */
            if(!curLk.swept&&!curLk.approx&&Math.abs(curLk.speed||0)>0.45){
              const N=A.getN();
              const predX=A.clamp(curLk.x+Math.sin(curLk.yaw)*6.5,-N/2+2.5,N/2-2.5);
              const predZ=A.clamp(curLk.z+Math.cos(curLk.yaw)*6.5,-N/2+2.5,N/2-2.5);
              const ci=findNearestNavCell(predX,predZ,true)??findNearestNavCell(predX,predZ,false);
              if(ci!=null){
                const [sx,sz]=A.pos(ci);
                curLk.swept=true;curLk.sweepX=sx;curLk.sweepZ=sz;
                t.searchState={mode:'lkp',lkpId:curLk.id,x:sx,z:sz,startedAt:simTime,fails:0};
                t.aiStatus='🔎 İz Sürüyor';
                return {x:sx,z:sz,mode:'lkp'};
              }
            }
            curLk.searched=true;
            t.searchState=null;
          }else if(timedOut){
            curLk.searched=true;
            t.searchState=null;
          }else{
            t.searchState.x=tx;t.searchState.z=tz;
            t.aiStatus=curLk.approx?'🎯 Atış Yönüne Gidiyor':(curLk.swept?'🔎 İz Sürüyor':'🔍 Son Görülen Konuma Gidiyor');
            return {x:tx,z:tz,mode:'lkp'};
          }
        }
      }

      /* Yeni bir araştırılmamış LKP seç (farklı düşmanlar varsa takım arkadaşlarıyla bölüş!) */
      let bestLk=null,bestScore=1e9;
      for(const [,lk] of map){
        if(lk.searched)continue;
        const tx=lk.swept?lk.sweepX:lk.x,tz=lk.swept?lk.sweepZ:lk.z;
        const d=Math.hypot(tx-t.x,tz-t.z);
        if(d<2.6&&!lk.swept){lk.searched=true;continue}
        let assigned=0;
        for(const o of tanks){
          if(o.alive&&o.team===t.team&&o.id!==t.id&&o.searchState?.mode==='lkp'&&o.searchState.lkpId===lk.id)assigned++;
        }
        const age=Math.max(0,simTime-lk.t);
        const sc=d+age*0.55+(lk.approx?4.5:0)+assigned*14;
        if(sc<bestScore){bestScore=sc;bestLk=lk}
      }
      if(bestLk){
        const rawX=bestLk.swept?bestLk.sweepX:bestLk.x;
        const rawZ=bestLk.swept?bestLk.sweepZ:bestLk.z;
        const ci=findNearestNavCell(rawX,rawZ,true)??findNearestNavCell(rawX,rawZ,false);
        const [gx,gz]=ci!=null?A.pos(ci):[rawX,rawZ];
        t.searchState={mode:'lkp',lkpId:bestLk.id,x:gx,z:gz,startedAt:simTime,fails:0};
        t.aiStatus=bestLk.approx?'🎯 Atış Yönüne Gidiyor':(bestLk.swept?'🔎 İz Sürüyor':'🔍 Son Görülen Konuma Gidiyor');
        return {x:gx,z:gz,mode:'lkp'};
      }
    }

    /* 2. Öncelik: Bilinen düşman yoksa Sistematik Sektör Tarama (Arama Faaliyeti) */
    if(t.searchState?.mode==='sector'){
      const d=Math.hypot(t.searchState.x-t.x,t.searchState.z-t.z);
      const timedOut=(simTime-(t.searchState.startedAt||0))>18||(t.searchState.fails||0)>=2;
      if(d<3.6||timedOut){
        if(g.visited[t.searchState.sectorIdx]>=0)g.visited[t.searchState.sectorIdx]=simTime;
        t.searchState=null;
      }else{
        t.aiStatus='🧭 Sektör Taraması';
        return {x:t.searchState.x,z:t.searchState.z,mode:'sector'};
      }
    }

    const isScout=(t.typeId==='tekerli'||t.typeId==='hafif');
    const distWeight=isScout?0.38:0.68;
    const totalSec=g.dim*g.dim;
    const cands=[];
    for(let idx=0;idx<totalSec;idx++){
      if(g.visited[idx]<0)continue;
      const sx=idx%g.dim,sz=Math.floor(idx/g.dim);
      const [cx,cz]=sectorCenterWorld(sx,sz,g);
      const d=Math.hypot(cx-t.x,cz-t.z);
      const unvisited=(g.visited[idx]===0);
      const ageSec=unvisited?999:Math.max(0,simTime-g.visited[idx]);
      let claimedBy=0;
      for(const o of tanks){
        if(o.alive&&o.team===t.team&&o.id!==t.id&&o.searchState?.mode==='sector'&&o.searchState.sectorIdx===idx)claimedBy++;
      }
      /* İlk taramada düşman yarı sahasına hafif öncelik ver, ardından tüm haritayı süpür */
      const enemySideBias=(unvisited&&((t.team==='blue'&&cx>0)||(t.team==='red'&&cx<0)))?(isScout?20:14):0;
      const score=(unvisited?120:Math.min(95,ageSec*2.4))+enemySideBias-d*distWeight-claimedBy*68;
      cands.push({idx,sx,sz,score});
    }
    cands.sort((a,b)=>b.score-a.score);

    const seed=parseInt(String(t.id).replace(/\D/g,''),10)||1;
    for(const c of cands){
      const pt=findSectorDryPoint(c.sx,c.sz,g,seed+Math.floor(simTime));
      if(!pt){g.visited[c.idx]=-1;continue}
      t.searchState={mode:'sector',sectorIdx:c.idx,x:pt[0],z:pt[1],startedAt:simTime,fails:0};
      t.aiStatus='🧭 Sektör Taraması';
      return {x:pt[0],z:pt[1],mode:'sector'};
    }
    t.aiStatus='🔭 Gözetleme';
    return null;
  }

  function updateAllSpotting(){
    const blues=tanks.filter(t=>t.alive&&t.team==='blue');
    const reds=tanks.filter(t=>t.alive&&t.team==='red');

    tanks.forEach(t=>{
      if(!t.alive){
        teamIntel.blue.delete(t.id);
        teamIntel.red.delete(t.id);
        return;
      }
      const localC=calcEffectiveCamo(t,0);
      t.effCamo=localC.eff;
      t.coverLabel=localC.coverLbl;
      if(t.team==='blue'){
        t.spottedByBlue=true;
        const prevR=t.spottedByRed;
        let seen=false,maxCamoSeen=localC.eff;
        for(const obs of reds){
          const v=evaluateVisibility(obs,t);
          if(v.foliage>0)maxCamoSeen=Math.max(maxCamoSeen,v.effCamo);
          if(v.visible){seen=true;break}
        }
        t.spottedByRed=seen;
        t.effCamo=Math.max(t.effCamo,maxCamoSeen);
        if(seen){
          teamIntel.red.set(t.id,{id:t.id,x:t.x,z:t.z,yaw:t.hullYaw,speed:t.speed||0,typeId:t.typeId,t:simTime,searched:false,approx:false,swept:false,sweepX:t.x,sweepZ:t.z});
        }
        if(seen&&!prevR&&myTeam()==='red')spawnFloatText(t.x,t.y+0.4,t.z,'👁 TESPİT!','#fde047');
      }else{
        t.spottedByRed=true;
        const prevB=t.spottedByBlue;
        let seen=false,maxCamoSeen=localC.eff;
        for(const obs of blues){
          const v=evaluateVisibility(obs,t);
          if(v.foliage>0)maxCamoSeen=Math.max(maxCamoSeen,v.effCamo);
          if(v.visible){seen=true;break}
        }
        t.spottedByBlue=seen;
        t.effCamo=Math.max(t.effCamo,maxCamoSeen);
        if(seen){
          teamIntel.blue.set(t.id,{id:t.id,x:t.x,z:t.z,yaw:t.hullYaw,speed:t.speed||0,typeId:t.typeId,t:simTime,searched:false,approx:false,swept:false,sweepX:t.x,sweepZ:t.z});
        }
        if(seen&&!prevB&&myTeam()==='blue')spawnFloatText(t.x,t.y+0.4,t.z,'👁 TESPİT!','#fde047');
      }
    });
    if(phase==='battle')markTeamSectorsObserved();
    syncEnemyMeshVisibility();
  }

  function syncEnemyMeshVisibility(){
    const mine=myTeam();
    tanks.forEach(t=>{
      if(!t.alive){lastKnownEnemies.delete(t.id);return}
      const isMine=t.team===mine;
      const spotted=mine==='blue'?t.spottedByBlue:t.spottedByRed;
      if(!isMine&&phase==='battle'&&spotted){
        lastKnownEnemies.set(t.id,{x:t.x,z:t.z,typeId:t.typeId,team:t.team,ts:Date.now()});
      }
      if(!t.mesh)return;
      if(phase==='deploy'&&isOnline()){
        /* Online konuşlandırmada rakibin pusu/konumunu gizle */
        t.mesh.grp.visible=isMine;
        return;
      }
      if(phase!=='battle'){t.mesh.grp.visible=true;return}
      t.mesh.grp.visible=isMine||spotted||revealAllEnemies;
      if(!isMine&&t.mesh.hpSp)t.mesh.hpSp.visible=spotted||revealAllEnemies;
    });
  }

  /* ─── Taktik Mini Harita (Dostlar + Tespit Edilenler + Düşman Son Görülen Konum) ─── */
  const MM_TERR_RGB=[
    [48,118,154],  /* 0 Su */
    [206,184,126], /* 1 Kum */
    [104,146,76],  /* 2 Çimen */
    [60,104,64],   /* 3 Orman */
    [122,126,130], /* 4 Kaya */
    [216,226,230], /* 5 Kar */
    [146,112,76],  /* 6 Toprak */
    [186,172,140], /* 7 Yol */
    [88,92,98]     /* 8 Demiryolu */
  ];

  function buildMinimapBg(force=false){
    if(!A?.S)return;
    const N=A.getN();
    if(!force&&minimapBgCanvas&&minimapBgN===N)return;
    minimapBgN=N;
    const sz=192;
    const c=document.createElement('canvas');c.width=sz;c.height=sz;
    const g=c.getContext('2d');if(!g)return;
    if(g.createImageData){
      const img=g.createImageData(sz,sz),d=img.data;
      for(let py=0;py<sz;py++){
        const cz=Math.min(N-1,Math.floor((py/sz)*N));
        for(let px=0;px<sz;px++){
          const cx=Math.min(N-1,Math.floor((px/sz)*N));
          const ci=cz*N+cx;
          const ti=A.S.t[ci]||0,hi=A.S.h[ci]||0,obj=A.S.o[ci];
          const base=MM_TERR_RGB[ti]||MM_TERR_RGB[2];
          const shade=0.84+Math.min(14,hi)*0.024;
          let r=base[0]*shade,gr=base[1]*shade,b=base[2]*shade;
          if(obj==='bridge'){r=195;gr=175;b=135}
          else if(obj==='bush'||obj==='tree'){r*=0.68;gr=Math.min(255,gr*0.92);b*=0.66}
          else if(obj==='rock'){r=92;gr=96;b=100}
          else if(obj){r=190;gr=165;b=132}
          const idx=(py*sz+px)*4;
          d[idx]=A.clamp(Math.round(r),0,255);
          d[idx+1]=A.clamp(Math.round(gr),0,255);
          d[idx+2]=A.clamp(Math.round(b),0,255);
          d[idx+3]=255;
        }
      }
      g.putImageData(img,0,0);
    }else{
      g.fillStyle='#2a3f34';g.fillRect(0,0,sz,sz);
    }
    /* Hafif 4x4 taktik sektör ızgarası */
    g.strokeStyle='rgba(255,255,255,0.14)';g.lineWidth=1;
    for(let k=1;k<4;k++){
      const p=Math.round((k/4)*sz)+0.5;
      if(g.beginPath){
        g.beginPath();g.moveTo(p,0);g.lineTo(p,sz);g.stroke();
        g.beginPath();g.moveTo(0,p);g.lineTo(sz,p);g.stroke();
      }
    }
    minimapBgCanvas=c;
  }

  function worldToMm(wx,wz,sz){
    const N=A.getN();
    return [((wx+N/2)/N)*sz,((wz+N/2)/N)*sz];
  }

  function drawMmTankIcon(g,x,y,typeId,fill,stroke,yaw=null,dashed=false){
    if(!g.beginPath)return;
    g.save&&g.save();
    g.fillStyle=fill;
    g.strokeStyle=stroke;
    g.lineWidth=dashed?1.4:1.6;
    if(g.setLineDash)g.setLineDash(dashed?[2,2]:[]);
    const r=typeId==='agir'?5.6:(typeId==='orta'?4.6:4.0);
    g.beginPath();
    if(typeId==='tekerli'){
      /* Tekerlekli tank: sivri keşif üçgeni */
      g.moveTo(x,y-r-1.5);g.lineTo(x+r+1,y+r);g.lineTo(x-r-1,y+r);g.closePath();
    }else if(typeId==='hafif'){
      /* Hafif tank: baklava (diamond) */
      g.moveTo(x,y-r-1);g.lineTo(x+r+1,y);g.lineTo(x,y+r+1);g.lineTo(x-r-1,y);g.closePath();
    }else if(typeId==='agir'){
      /* Ağır tank: kalın kalkan/kare */
      g.rect(x-r,y-r,r*2,r*2);
    }else{
      /* Orta tank: yuvarlak/kare */
      g.arc(x,y,r,0,Math.PI*2);
    }
    g.fill();g.stroke();
    if(typeId==='agir'&&!dashed){
      g.beginPath();g.moveTo(x-r+1.5,y);g.lineTo(x+r-1.5,y);g.stroke();
    }
    if(yaw!=null&&!dashed){
      g.beginPath();
      g.moveTo(x,y);
      g.lineTo(x+Math.sin(yaw)*(r+5.5),y+Math.cos(yaw)*(r+5.5));
      g.strokeStyle='#ffffff';g.lineWidth=1.5;g.stroke();
    }
    if(dashed&&g.fillText){
      g.fillStyle='#ffe4c4';g.font='bold 9px system-ui,sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      g.fillText('?',x,y+0.5);
    }
    g.restore&&g.restore();
  }

  function renderMinimap(){
    const cv=el('tankMinimapCanvas'),box=el('tankMinimapBox');
    if(!cv||!box||box.hidden||!A)return;
    buildMinimapBg(false);
    const sz=cv.width||192;
    const g=cv.getContext('2d');if(!g)return;
    g.clearRect(0,0,sz,sz);
    if(minimapBgCanvas&&g.drawImage)g.drawImage(minimapBgCanvas,0,0,sz,sz);
    else{g.fillStyle='#1d2e28';g.fillRect(0,0,sz,sz)}

    const mine=myTeam();
    const N=A.getN();
    const activeId=driveTankId||[...selectedIds][0];

    /* 1. Aktif/seçili dost tankın görüş mesafesi çemberi ve kamera konisi */
    const activeTank=activeId?tanks.find(t=>t.id===activeId&&t.alive&&t.team===mine):null;
    if(activeTank&&g.beginPath){
      const [ax,ay]=worldToMm(activeTank.x,activeTank.z,sz);
      const sp=SPEC_BY_ID.get(activeTank.typeId);
      const vrPx=((sp?.gorus_mesafesi||26)/N)*sz;
      g.save&&g.save();
      g.beginPath();g.arc(ax,ay,vrPx,0,Math.PI*2);
      g.strokeStyle='rgba(78,232,160,0.45)';g.lineWidth=1.2;
      if(g.setLineDash)g.setLineDash([4,3]);
      g.stroke();
      if(g.setLineDash)g.setLineDash([]);
      if(driveTankId===activeTank.id){
        /* Kamera bakış konisi */
        const cAng=Math.atan2(Math.cos(driveCamYaw),Math.sin(driveCamYaw));
        const halfFov=(sniperLevel>0?0.12:0.36);
        g.beginPath();g.moveTo(ax,ay);
        g.arc(ax,ay,Math.min(sz*0.42,vrPx*1.1),cAng-halfFov,cAng+halfFov);
        g.closePath();
        g.fillStyle='rgba(255,235,140,0.16)';g.fill();
      }
      g.restore&&g.restore();
    }

    /* 2. Düşman tanklarının SON GÖRÜLDÜĞÜ yerler (şu an görünmeyen ama hâlâ hayatta olanlar) */
    lastKnownEnemies.forEach((lk,tid)=>{
      const live=tanks.find(t=>t.id===tid&&t.alive);
      if(!live){lastKnownEnemies.delete(tid);return}
      const spotted=mine==='blue'?live.spottedByBlue:live.spottedByRed;
      if(spotted)return; /* Zaten canlı görülüyor */
      const [lx,ly]=worldToMm(lk.x,lk.z,sz);
      drawMmTankIcon(g,lx,ly,lk.typeId,'rgba(245,120,90,0.38)','rgba(255,190,140,0.88)',null,true);
    });

    /* 3. Şu an TESPİT EDİLEN düşmanlar (veya gözlemci modundakiler) */
    tanks.forEach(t=>{
      if(!t.alive||t.team===mine)return;
      if(phase==='deploy'&&isOnline())return;
      const spotted=mine==='blue'?t.spottedByBlue:t.spottedByRed;
      if(phase==='battle'&&!spotted&&!revealAllEnemies)return;
      const [ex,ey]=worldToMm(t.x,t.z,sz);
      const col=t.team==='red'?'#ef4444':'#3b82f6';
      drawMmTankIcon(g,ex,ey,t.typeId,spotted?col:'rgba(239,68,68,0.42)','#ffffff',t.turretYaw,!spotted);
      if(lockedTargetId===t.id&&g.beginPath){
        g.beginPath();g.arc(ex,ey,9,0,Math.PI*2);
        g.strokeStyle='#fde047';g.lineWidth=1.8;g.stroke();
      }
    });

    /* 4. Dost tanklar (en üstte, net görünsün) */
    tanks.forEach(t=>{
      if(!t.alive||t.team!==mine)return;
      const [fx,fy]=worldToMm(t.x,t.z,sz);
      const isMe=t.id===driveTankId||selectedIds.has(t.id);
      if(isMe&&t.id!==driveTankId&&t.searchState&&g.beginPath){
        const [tx,ty]=worldToMm(t.searchState.x,t.searchState.z,sz);
        g.save&&g.save();
        g.beginPath();g.moveTo(fx,fy);g.lineTo(tx,ty);
        g.strokeStyle=t.searchState.mode==='lkp'?'rgba(251,191,36,0.72)':'rgba(56,189,248,0.62)';
        g.lineWidth=1.2;
        if(g.setLineDash)g.setLineDash([3,3]);
        g.stroke();
        if(g.setLineDash)g.setLineDash([]);
        g.beginPath();g.arc(tx,ty,3.5,0,Math.PI*2);
        g.stroke();
        g.restore&&g.restore();
      }
      const fill=isMe?'#ffd166':(mine==='blue'?'#38bdf8':'#fb7185');
      drawMmTankIcon(g,fx,fy,t.typeId,fill,isMe?'#111827':'#ffffff',t.turretYaw,false);
    });
  }

  /* ─── Zırh & Deliş Hesabı (Ön / Yan / Arka + Mesafe Düşüşü + Sekiş) ─── */
  function computeShellImpact(shell,target){
    const spec=SPEC_BY_ID.get(target.typeId);
    if(!spec)return {pen:true,ricochet:false,damage:shell.hasar,zone:'on',effArmor:0,effPen:shell.delis_gucu};
    /* Mermi geliş açısının tank gövdesine göre konumu */
    const incomingAngle=Math.atan2(shell.x-target.x,shell.z-target.z);
    const rel=Math.abs(angleDiff(incomingAngle,target.hullYaw));
    let zone='yan',armorVal=spec.zirh?.yan??40;
    if(rel<Math.PI*0.26){zone='on';armorVal=spec.zirh?.on??80}
    else if(rel>Math.PI*0.74){zone='arka';armorVal=spec.zirh?.arka??25}

    /* Eğim açısı bonusu (hafif açı zırhı kalınlaştırır) */
    const dist=Math.hypot(shell.x-shell.sx,shell.z-shell.sz);
    const effPen=Math.max(10,Math.round(shell.delis_gucu*(1-Math.min(0.32,dist*0.008))));
    const effArmor=Math.round(armorVal*(zone==='on'?1.05:1.0));

    if(effPen>=effArmor){
      const rearCrit=zone==='arka'?1.18:1.0;
      const dmg=Math.round(shell.hasar*rearCrit*(0.94+Math.random()*0.12));
      return {pen:true,ricochet:false,partial:false,damage:dmg,zone,effArmor,effPen};
    }
    if(effPen>=effArmor*0.65){
      const ratio=(effPen-effArmor*0.65)/(effArmor*0.35);
      const dmg=Math.max(8,Math.round(shell.hasar*(0.24+ratio*0.34)));
      return {pen:false,ricochet:false,partial:true,damage:dmg,zone,effArmor,effPen};
    }
    return {pen:false,ricochet:true,partial:false,damage:0,zone,effArmor,effPen};
  }

  /* ─── 3B İsabet Noktasına Göre Modül Hasarı (Palet / Motor / Top — %20 Bozulma İhtimali) ─── */
  const MODULE_BREAK_CHANCE=0.20;
  function applyModuleDamage(shell,target,res){
    if(Math.random()>=MODULE_BREAK_CHANCE)return '';
    const sc=target.mesh?.sc||1;
    const dx=shell.x-target.x,dz=shell.z-target.z;
    const localH=shell.y-target.y;
    const hSin=Math.sin(target.hullYaw),hCos=Math.cos(target.hullYaw);
    const fwdDot=dx*hSin+dz*hCos;
    const sideDot=dx*hCos-dz*hSin;
    const tSin=Math.sin(target.turretYaw),tCos=Math.cos(target.turretYaw);
    const turFwdDot=dx*tSin+dz*tCos;
    const turSideDot=dx*tCos-dz*tSin;

    let hitMod='';
    /* 1. Top / Namlu isabeti (taret yüksekliği + ön/namlu hattı) -> 10 sn ateş yok + isabet düşer */
    if(localH>=0.52*sc&&((turFwdDot>0.12*sc&&Math.abs(turSideDot)<0.38*sc)||(!res.ricochet&&localH>=0.64*sc&&Math.abs(turSideDot)<0.45*sc))){
      hitMod='gun';
      target.gunRepair=10.0;
      target.gunDamaged=true;
      const txt='💥 TOP BOZULDU! (10s ateş yok · İsabet ↓)';
      spawnExplosion(shell.x,shell.y,shell.z,0xef4444,10,0.34);
      spawnFloatText(target.x,target.y+0.85,target.z,txt,'#fca5a5');
      broadcastFx({kind:'boom',x:+target.x.toFixed(2),y:+(target.y+0.85).toFixed(2),z:+target.z.toFixed(2),col:0xef4444,cnt:10,sc:0.34,text:txt,tcol:'#fca5a5'});
      if(target.id===driveTankId)A.notify('💥 Topun vuruldu! 10 sn ateş edemezsin ve isabet düştü!');
    }
    /* 2. Motor isabeti (arka gövde delici/kısmi isabet) -> 5 sn hareketsiz tamir */
    else if(!res.ricochet&&(res.zone==='arka'||(fwdDot<-0.26*sc&&localH<0.58*sc))){
      hitMod='engine';
      target.engineRepair=5.0;
      target.speed=0;
      const txt='🔥 MOTOR HASARLI! (5s tamir)';
      spawnExplosion(shell.x,shell.y,shell.z,0xf97316,10,0.34);
      spawnFloatText(target.x,target.y+0.85,target.z,txt,'#fdba74');
      broadcastFx({kind:'boom',x:+target.x.toFixed(2),y:+(target.y+0.85).toFixed(2),z:+target.z.toFixed(2),col:0xf97316,cnt:10,sc:0.34,text:txt,tcol:'#fdba74'});
      if(target.id===driveTankId)A.notify('🔥 Motorun vuruldu! 5 saniye hareketsiz tamir ediliyor…');
    }
    /* 3. Palet / Tekerlek isabeti (alt gövde veya yan hat — sekiş olsa bile hareketsiz bırakabilir!) */
    else if(localH<0.34*sc||(Math.abs(sideDot)>0.30*sc&&localH<0.44*sc)){
      hitMod='track';
      target.trackRepair=5.0;
      target.speed=0;
      const isWh=target.typeId==='tekerli';
      const txt=isWh?'🛞 TEKERLEK PATLADI! (5s tamir)':'⚙ PALET KOPTU! (5s tamir)';
      spawnExplosion(shell.x,shell.y,shell.z,0xfbbf24,9,0.30);
      spawnFloatText(target.x,target.y+0.85,target.z,txt,'#fde68a');
      broadcastFx({kind:'boom',x:+target.x.toFixed(2),y:+(target.y+0.85).toFixed(2),z:+target.z.toFixed(2),col:0xfbbf24,cnt:9,sc:0.30,text:txt,tcol:'#fde68a'});
      if(target.id===driveTankId)A.notify(isWh?'🛞 Tekerleğin vuruldu! 5 saniye hareketsiz tamir ediliyor…':'⚙ Paletin koptu! 5 saniye hareketsiz tamir ediliyor…');
    }
    if(hitMod)A?.sfx?.moduleBreak(hitMod,target.id===driveTankId?1.05:0.75,target.x,target.z);
    return hitMod;
  }

  /* ─── 3B Tank & Efekt Modelleri ─── */
  function clear3D(){
    if(rootGroup&&A?.scene){
      rootGroup.traverse(o=>{
        if(o.geometry&&!Object.values(A.G||{}).includes(o.geometry))try{o.geometry.dispose()}catch(_){}
        if(o.material){
          const ms=Array.isArray(o.material)?o.material:[o.material];
          ms.forEach(m=>{
            if(m.map&&m.userData?.ownMap)try{m.map.dispose()}catch(_){}
            if(m.userData?.ownMat)try{m.dispose()}catch(_){}
          });
        }
      });
      A.scene.remove(rootGroup);
    }
    rootGroup=fxGroup=markerMesh=null;
    tanks.length=0;shells.length=0;fxList.length=0;floatTexts.length=0;
    selectedIds.clear();lastKnownEnemies.clear();resetTeamSearchState();driveTankId=null;lockedTargetId=null;
    restoreDemolishedObjs();
  }

  function ensureSceneRoot(){
    if(rootGroup||!A?.scene)return;
    rootGroup=new A.THREE.Group();
    rootGroup.name='tankModRoot';
    fxGroup=new A.THREE.Group();
    rootGroup.add(fxGroup);
    const mGeo=new A.THREE.RingGeometry(0.5,0.82,24);
    mGeo.rotateX(-Math.PI/2);
    const mMat=new A.THREE.MeshBasicMaterial({color:0x4ee8a0,transparent:true,opacity:0.85,side:A.THREE.DoubleSide,depthWrite:false});
    mMat.userData={ownMat:true};
    markerMesh=new A.THREE.Mesh(mGeo,mMat);
    markerMesh.visible=false;
    rootGroup.add(markerMesh);
    A.scene.add(rootGroup);
  }

  function makeTankHpTex(t){
    const c=document.createElement('canvas');c.width=128;c.height=36;
    const g=c.getContext('2d');if(!g)return null;
    const pct=A.clamp(t.hp/t.maxHp,0,1);
    const isSel=selectedIds.has(t.id),isDrv=driveTankId===t.id;
    g.fillStyle='rgba(10,16,22,0.82)';
    g.fillRect(4,4,120,28);
    g.strokeStyle=isDrv?'#ffd166':(isSel?'#5eead4':(t.team==='blue'?'#3b82f6':'#ef4444'));
    g.lineWidth=isDrv||isSel?3:2;
    g.strokeRect(4,4,120,28);
    g.fillStyle=t.team==='blue'?'#3b82f6':'#ef4444';
    g.fillRect(8,20,Math.round(112*pct),8);
    g.fillStyle='#f1f5f9';
    g.font='bold 11.5px system-ui,sans-serif';
    g.textBaseline='middle';
    const ownerTag=t.ownerName?`${t.ownerName.slice(0,8)} `:'';
    g.fillText(`${TANK_ICON[t.typeId]||''} ${ownerTag}${Math.round(t.hp)}`,8,13);
    const tx=new A.THREE.CanvasTexture(c);tx.needsUpdate=true;return tx;
  }

  function createTankMesh(t){
    ensureSceneRoot();
    const THREE=A.THREE;
    const isWheeled=t.typeId==='tekerli',isLight=t.typeId==='hafif',isHeavy=t.typeId==='agir';
    const sc=isWheeled?0.88:(isLight?0.86:(isHeavy?1.26:1.04));
    const teamHex=t.team==='blue'?0x2563eb:0xdc2626;
    const hullHex=t.team==='blue'?0x365573:0x7d3b3f;
    const hullDarkHex=t.team==='blue'?0x243b52:0x572629;
    const trimHex=t.team==='blue'?0x60a5fa:0xf87171;
    const darkHex=0x1f2429;
    const steelHex=0x4b5563;

    const grp=new THREE.Group();
    const hull=new THREE.Group();
    if(hull.rotation)hull.rotation.order='YXZ';
    const mkMat=(col,basic=false)=>{
      const m=basic?new THREE.MeshBasicMaterial({color:col}):new THREE.MeshLambertMaterial({color:col});
      m.userData={ownMat:true};return m;
    };
    const matHull=mkMat(hullHex);
    const matHullDark=mkMat(hullDarkHex);
    const matAcc=mkMat(teamHex);
    const matTrim=mkMat(trimHex);
    const matTrack=mkMat(darkHex);
    const matSteel=mkMat(steelHex);
    const matLamp=mkMat(0xfef08a,true);

    /* Alt yürüyüş aksamı: Tekerlekli tankta 8x8 büyük kauçuk lastikler + çamurluk; paletlilerde palet + jant */
    const trW=0.24*sc,trH=0.30*sc,trL=(isHeavy?1.64:(isWheeled?1.62:(isLight?1.38:1.52)))*sc;
    const trX=(isWheeled?0.47:0.45)*sc;
    const wheelPivots=[];
    if(isWheeled){
      [-1,1].forEach(side=>{
        /* Üst çamurluk / tekerlek davlumbazı */
        const fender=new THREE.Mesh(new THREE.BoxGeometry(0.22*sc,0.08*sc,trL*0.96),matHullDark);
        fender.position.set(side*trX,0.38*sc,0);
        hull.add(fender);
        /* 4'er büyük zırhlı arazi lastiği (toplam 8x8) */
        const wCnt=4;
        for(let wi=0;wi<wCnt;wi++){
          const wz=((wi/(wCnt-1))-0.5)*(trL*0.76);
          const wp=new THREE.Group();
          wp.position.set(side*trX,0.175*sc,wz);
          const tire=new THREE.Mesh(new THREE.CylinderGeometry(0.175*sc,0.175*sc,0.19*sc,10),matTrack);
          tire.rotation.z=Math.PI/2;
          const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.095*sc,0.095*sc,0.205*sc,8),matSteel);
          hub.rotation.z=Math.PI/2;
          wp.add(tire,hub);
          hull.add(wp);
          wheelPivots.push(wp);
        }
      });
    }else{
      [-1,1].forEach(side=>{
        const tr=new THREE.Mesh(new THREE.BoxGeometry(trW,trH,trL),matTrack);
        tr.position.set(side*trX,trH*0.5,0);
        hull.add(tr);
        /* Tekerlekler */
        const wCnt=isLight?4:5;
        for(let wi=0;wi<wCnt;wi++){
          const wz=((wi/(wCnt-1))-0.5)*(trL*0.78);
          const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.115*sc,0.115*sc,trW+0.03*sc,8),matSteel);
          wh.rotation.z=Math.PI/2;
          wh.position.set(side*trX,0.12*sc,wz);
          hull.add(wh);
        }
        /* Yan zırh eteği (skirt) */
        const sk=new THREE.Mesh(new THREE.BoxGeometry(0.06*sc,0.18*sc,trL*0.92),matHullDark);
        sk.position.set(side*(trX+trW*0.48),0.26*sc,0);
        hull.add(sk);
      });
    }

    /* Ana gövde şasisi + eğimli üst/alt ön zırh plakası */
    const bodyW=(isWheeled?0.74:0.78)*sc,bodyH=(isWheeled?0.30:0.34)*sc,bodyL=trL*(isWheeled?0.90:0.88);
    const body=new THREE.Mesh(new THREE.BoxGeometry(bodyW,bodyH,bodyL),matHull);
    body.position.set(0,(isWheeled?0.40:0.36)*sc,-0.02*sc);
    const glacis=new THREE.Mesh(new THREE.BoxGeometry(bodyW*0.96,0.22*sc,0.34*sc),matAcc);
    glacis.position.set(0,(isWheeled?0.39:0.35)*sc,bodyL*0.5+0.04*sc);
    glacis.rotation.x=isWheeled?0.62:0.52;
    const lowerGlacis=new THREE.Mesh(new THREE.BoxGeometry(bodyW*0.92,0.18*sc,0.22*sc),matHullDark);
    lowerGlacis.position.set(0,(isWheeled?0.22:0.18)*sc,bodyL*0.5+0.08*sc);
    lowerGlacis.rotation.x=-0.45;
    /* Ön farlar + takım şeridi */
    const lampL=new THREE.Mesh(new THREE.BoxGeometry(0.08*sc,0.07*sc,0.06*sc),matLamp);
    lampL.position.set(-0.32*sc,(isWheeled?0.46:0.44)*sc,bodyL*0.48);
    const lampR=new THREE.Mesh(new THREE.BoxGeometry(0.08*sc,0.07*sc,0.06*sc),matLamp);
    lampR.position.set(0.32*sc,(isWheeled?0.46:0.44)*sc,bodyL*0.48);
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(bodyW*0.65,0.025*sc,0.14*sc),matTrim);
    stripe.position.set(0,(isWheeled?0.56:0.54)*sc,bodyL*0.32);

    /* Arka motor kapağı ızgarası + egzozlar (+ Orta/Ağır yakıt varili) */
    const grill=new THREE.Mesh(new THREE.BoxGeometry(bodyW*0.72,0.05*sc,0.36*sc),matTrack);
    grill.position.set(0,(isWheeled?0.55:0.53)*sc,-bodyL*0.34);
    const exhL=new THREE.Mesh(new THREE.CylinderGeometry(0.045*sc,0.045*sc,0.24*sc,6),matSteel);
    exhL.rotation.x=Math.PI/2;exhL.position.set(-0.26*sc,0.36*sc,-bodyL*0.54);
    const exhR=new THREE.Mesh(new THREE.CylinderGeometry(0.045*sc,0.045*sc,0.24*sc,6),matSteel);
    exhR.rotation.x=Math.PI/2;exhR.position.set(0.26*sc,0.36*sc,-bodyL*0.54);
    hull.add(body,glacis,lowerGlacis,lampL,lampR,stripe,grill,exhL,exhR);
    if(!isLight&&!isWheeled){
      const drum=new THREE.Mesh(new THREE.CylinderGeometry(0.09*sc,0.09*sc,0.52*sc,8),matHullDark);
      drum.rotation.z=Math.PI/2;drum.position.set(0,0.42*sc,-bodyL*0.56);
      hull.add(drum);
    }

    /* Bağımsız dönen Taret: çok parçalı zırhlı taret + arka sandık + kalkan + komutan kulesi + anten */
    const turretPivot=new THREE.Group();
    turretPivot.position.set(0,(isWheeled?0.57:0.55)*sc,0.02*sc);
    const turW=(isHeavy?0.72:(isWheeled?0.50:(isLight?0.52:0.62)))*sc;
    const turH=(isHeavy?0.32:(isWheeled?0.23:(isLight?0.25:0.29)))*sc;
    const turL=(isHeavy?0.88:(isWheeled?0.68:(isLight?0.64:0.76)))*sc;
    const turMain=new THREE.Mesh(new THREE.BoxGeometry(turW,turH,turL),matAcc);
    turMain.position.y=turH*0.5;
    const turFront=new THREE.Mesh(new THREE.BoxGeometry(turW*0.84,turH*0.82,0.20*sc),matHullDark);
    turFront.position.set(0,turH*0.48,turL*0.52);
    const turBustle=new THREE.Mesh(new THREE.BoxGeometry(turW*0.86,turH*0.66,0.26*sc),matHull);
    turBustle.position.set(0,turH*0.52,-turL*0.54);
    const turStripe=new THREE.Mesh(new THREE.BoxGeometry(turW+0.03*sc,0.06*sc,0.16*sc),matTrim);
    turStripe.position.set(0,turH*0.68,-turL*0.18);
    const cupola=new THREE.Mesh(new THREE.CylinderGeometry(0.14*sc,0.16*sc,0.11*sc,8),matHullDark);
    cupola.position.set(-0.15*sc,turH+0.05*sc,-0.10*sc);
    /* Tavan makineli tüfek + telsiz anteni */
    const mg=new THREE.Mesh(new THREE.CylinderGeometry(0.018*sc,0.02*sc,0.34*sc,6),matTrack);
    mg.rotation.x=Math.PI/2;mg.position.set(0.16*sc,turH+0.09*sc,0.10*sc);
    const ant=new THREE.Mesh(new THREE.CylinderGeometry(0.01*sc,0.014*sc,0.85*sc,5),matSteel);
    ant.position.set(-turW*0.36,turH+0.42*sc,-turL*0.36);

    /* Namlu + duman tahliye şişkinliği + namlu ağzı freni */
    const barrelLen=(isWheeled?1.24:(isLight?0.95:(isHeavy?1.65:1.30)))*sc;
    const barrelRad=(isHeavy?0.072:(isWheeled?0.040:(isLight?0.044:0.058)))*sc;
    const barrelPivot=new THREE.Group();
    barrelPivot.position.set(0,turH*0.52,turL*0.52);
    const mantlet=new THREE.Mesh(new THREE.BoxGeometry(0.28*sc,0.18*sc,0.18*sc),matSteel);
    mantlet.position.z=0.05*sc;
    const barrel=new THREE.Mesh(new THREE.CylinderGeometry(barrelRad*0.9,barrelRad*1.18,barrelLen,8),matTrack);
    barrel.rotation.x=Math.PI/2;
    barrel.position.z=barrelLen*0.5;
    const evac=new THREE.Mesh(new THREE.CylinderGeometry(barrelRad*1.45,barrelRad*1.45,0.22*sc,8),matSteel);
    evac.rotation.x=Math.PI/2;
    evac.position.z=barrelLen*0.48;
    barrelPivot.add(mantlet,barrel,evac);
    if(!isLight){
      const brake=new THREE.Mesh(new THREE.BoxGeometry((isHeavy?0.20:(isWheeled?0.12:0.15))*sc,(isHeavy?0.16:(isWheeled?0.10:0.12))*sc,(isHeavy?0.22:(isWheeled?0.14:0.16))*sc),matSteel);
      brake.position.z=barrelLen;
      barrelPivot.add(brake);
    }
    turretPivot.add(turMain,turFront,turBustle,turStripe,cupola,mg,ant,barrelPivot);
    grp.add(hull,turretPivot);

    /* Seçim halkası */
    const selGeo=new THREE.RingGeometry(0.88*sc,1.06*sc,24);selGeo.rotateX(-Math.PI/2);
    const selMat=new THREE.MeshBasicMaterial({color:0x5eead4,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false});
    selMat.userData={ownMat:true};
    const selRing=new THREE.Mesh(selGeo,selMat);
    selRing.position.y=0.06;selRing.visible=false;
    grp.add(selRing);

    /* Can barı sprite */
    const spMat=new THREE.SpriteMaterial({map:makeTankHpTex(t),transparent:true,depthTest:false});
    spMat.userData={ownMat:true,ownMap:true};
    const hpSp=new THREE.Sprite(spMat);
    hpSp.position.set(0,1.48*sc,0);
    hpSp.scale.set(1.85,0.52,1);
    hpSp.renderOrder=6;
    grp.add(hpSp);

    grp.position.set(t.x,t.y,t.z);
    rootGroup.add(grp);
    t.mesh={grp,hull,turretPivot,barrelPivot,wheelPivots,barrelBaseZ:turL*0.52,selRing,selMat,hpSp,spMat,sc,barrelLen,lastHpSig:''};
  }

  function updateTankHpBar(t,force=false){
    if(!t.mesh)return;
    const isSel=selectedIds.has(t.id),isDrv=driveTankId===t.id;
    const sig=`${Math.round(t.hp)}|${isSel?1:0}|${isDrv?1:0}`;
    if(!force&&t.mesh.lastHpSig===sig)return;
    t.mesh.lastHpSig=sig;
    t.mesh.selRing.visible=isSel||isDrv;
    t.mesh.selMat.color.setHex(isDrv?0xffd166:0x5eead4);
    if(t.mesh.spMat.map)try{t.mesh.spMat.map.dispose()}catch(_){}
    t.mesh.spMat.map=makeTankHpTex(t);
    t.mesh.spMat.needsUpdate=true;
  }

  function spawnExplosion(x,y,z,hexColor,count=10,scale=0.35){
    if(!fxGroup||!A)return;
    const THREE=A.THREE;
    for(let i=0;i<count;i++){
      const mat=new THREE.MeshBasicMaterial({color:hexColor,transparent:true,opacity:0.9});
      mat.userData={ownMat:true};
      const m=new THREE.Mesh(A.G.ball||new THREE.SphereGeometry(0.2,6,5),mat);
      m.position.set(x,y+0.3,z);
      m.scale.setScalar(scale*(0.5+Math.random()*0.8));
      fxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=1.4+Math.random()*3.2;
      fxList.push({mesh:m,age:0,max:0.45+Math.random()*0.35,vx:Math.cos(a)*sp,vy:1.8+Math.random()*2.4,vz:Math.sin(a)*sp,s0:scale});
    }
  }

  function spawnFloatText(x,y,z,text,color='#ffd166'){
    if(!fxGroup||!A)return;
    const c=document.createElement('canvas');c.width=220;c.height=48;
    const g=c.getContext('2d');if(!g)return;
    g.font='bold 20px system-ui,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='rgba(0,0,0,0.75)';g.fillText(text,112,26);
    g.fillStyle=color;g.fillText(text,110,24);
    const tx=new A.THREE.CanvasTexture(c);tx.needsUpdate=true;
    const mat=new A.THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false});
    mat.userData={ownMat:true,ownMap:true};
    const sp=new A.THREE.Sprite(mat);
    sp.position.set(x,y+1.8,z);
    sp.scale.set(2.9,0.65,1);
    sp.renderOrder=8;
    fxGroup.add(sp);
    floatTexts.push({sp,age:0,max:1.25});
  }

  /* ─── Tank Üretimi & Maliyet Hesabı ─── */
  function calcRosterTotals(teamOrObj){
    const r=(teamOrObj&&typeof teamOrObj==='object')?teamOrObj:(roster[teamOrObj]||{});
    let count=0,altin=0,celik=0,yakit=0;
    (TANK_DATA.tanklar||[]).forEach(sp=>{
      const n=r[sp.id]||0;
      count+=n;
      altin+=n*(sp.maliyet?.altin||0);
      celik+=n*(sp.maliyet?.celik||0);
      yakit+=n*(sp.maliyet?.yakit||0);
    });
    return {count,altin,celik,yakit,totalCost:altin+celik+yakit};
  }

  function spawnTank(team,typeId,wx,wz,yaw=0,ownerId=null,ownerName=''){
    const spec=SPEC_BY_ID.get(typeId);
    if(!spec)return null;
    const ti=getTerrainInfoAt(wx,wz);
    const t={
      id:'tk_'+(tankSeq++),
      team,typeId,
      ownerId:ownerId||null,
      ownerName:ownerName||'',
      x:wx,z:wz,y:ti.y,visY:ti.y,
      hullYaw:yaw,
      turretYaw:yaw,
      hullPitch:0,
      smoothSlope:0,
      speed:0,
      vy:0,
      fallStartY:null,
      waterTimer:0,
      splashClock:0,
      trackRepair:0,
      engineRepair:0,
      gunRepair:0,
      gunDamaged:false,
      smokeClock:0,
      cliffNotifyTs:0,
      hp:spec.can,maxHp:spec.can,
      reload:Math.random()*0.6,
      recoil:0,
      fireRevealTimer:0,
      terrKey:ti.key,
      curFriction:getFriction(spec,ti.key),
      effCamo:spec.kamuflaj??0.20,
      coverLabel:'Açık',
      spottedByBlue:team==='blue',
      spottedByRed:team==='red',
      order:'attack', /* attack | move | flank | hold | retreat */
      goal:null,
      focusTargetId:null,
      searchState:null,
      aiStatus:'Hazır',
      path:null,
      pathGoal:null,
      repathTimer:0,
      avoidSide:Math.random()<0.5?1:-1,
      stuckTimer:0,
      stuckCheckX:wx,
      stuckCheckZ:wz,
      stuckCheckClock:0,
      unstuckTimer:0,
      unstuckTurn:1,
      kills:0,damage:0,shots:0,hits:0,ricochets:0,
      alive:true,
      mesh:null
    };
    tanks.push(t);
    createTankMesh(t);
    return t;
  }

  function deployFleetAt(team,fleetObj,cx,cz,ownerId=null,ownerName=''){
    /* Online'da sadece bu oyuncunun eski tanklarını, çevrimdışında tüm takımın tanklarını temizle */
    for(let i=tanks.length-1;i>=0;i--){
      const match=ownerId?(tanks[i].ownerId===ownerId):(tanks[i].team===team);
      if(match){
        if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
        tanks.splice(i,1);
      }
    }
    const N=A.getN();
    const list=[];
    ['agir','orta','hafif','tekerli'].forEach(id=>{
      const n=fleetObj?.[id]||0;
      for(let k=0;k<n;k++)list.push(id);
    });
    if(!list.length)return 0;
    const cols=Math.max(1,Math.ceil(Math.sqrt(list.length)));
    const spacing=2.35;
    const yaw=team==='blue'?Math.PI*0.5:-Math.PI*0.5;
    let placed=0;
    const occupied=tanks.filter(x=>x.alive).map(x=>[x.x,x.z]);
    list.forEach((id,idx)=>{
      const row=Math.floor(idx/cols),col=idx%cols;
      let tx=A.clamp(cx+(col-(cols-1)*0.5)*spacing,-N/2+2,N/2-2);
      let tz=A.clamp(cz+(row-Math.floor(list.length/cols)*0.5)*spacing,-N/2+2,N/2-2);
      const isClearSpot=(x,z)=>{
        const tiChk=getTerrainInfoAt(x,z);
        if(!tiChk.walkable||tiChk.inWater||!isTankFootprintClear(x,z,0.42))return false;
        return occupied.every(p=>Math.hypot(p[0]-x,p[1]-z)>=1.7);
      };
      if(!isClearSpot(tx,tz)){
        let foundSpot=false;
        for(let rad=1.2;rad<=16&&!foundSpot;rad+=1.2){
          for(let a=0;a<12;a++){
            const px=A.clamp(tx+Math.cos(a*Math.PI/6)*rad,-N/2+2,N/2-2);
            const pz=A.clamp(tz+Math.sin(a*Math.PI/6)*rad,-N/2+2,N/2-2);
            if(isClearSpot(px,pz)){tx=px;tz=pz;foundSpot=true;break}
          }
        }
        if(!foundSpot){
          const nc=findNearestNavCell(cx,cz,true)??findNearestNavCell(cx,cz,false);
          if(nc!=null)[tx,tz]=A.pos(nc);
        }
      }
      occupied.push([tx,tz]);
      if(spawnTank(team,id,tx,tz,yaw,ownerId,ownerName))placed++;
    });
    return placed;
  }

  function deployTeamAt(team,cx,cz){
    return deployFleetAt(team,roster[team],cx,cz,null,'');
  }

  function broadcastFx(fx){
    if(isOnline()&&isHost()&&A?.net)A.net.send('fx',fx);
  }

  function applyRemoteFx(fx){
    if(!fx||isHost())return;
    if(fx.kind==='shell'){
      spawnVisualShell(fx.sx,fx.sy,fx.sz,fx.vx,fx.vy,fx.vz,fx.maxAge,fx.typeId);
      const hv=fx.typeId==='agir'?1.35:(fx.typeId==='orta'?1.0:0.72);
      A?.sfx?.cannon(hv,0.85,fx.sx,fx.sz);
    }else if(fx.kind==='boom'){
      spawnExplosion(fx.x,fx.y,fx.z,fx.col||0xff5400,fx.cnt||10,fx.sc||0.35);
      if(fx.text)spawnFloatText(fx.x,fx.y+0.3,fx.z,fx.text,fx.tcol||'#ffd166');
      if(/SEKTİ/.test(fx.text||''))A?.sfx?.ricochet(0.95,fx.x,fx.z);
      else if(/PALET|TEKERLEK|MOTOR|TOP BOZULDU/.test(fx.text||''))A?.sfx?.moduleBreak('track',0.9,fx.x,fx.z);
      else A?.sfx?.hitPen(0.9,fx.x,fx.z);
    }else if(fx.kind==='smash'){
      demolishCellObj(fx.cell,null,true);
    }
  }

  function createShellMesh(sx,sy,sz,vx,vy,vz,typeId){
    if(!fxGroup||!A)return null;
    const THREE=A.THREE;
    const sc=typeId==='agir'?1.35:(typeId==='orta'?1.10:0.88);
    const grp=new THREE.Group();
    const coreMat=new THREE.MeshBasicMaterial({color:0xfff7c2});coreMat.userData={ownMat:true};
    const glowMat=new THREE.MeshBasicMaterial({color:0xff9f1c,transparent:true,opacity:0.92});glowMat.userData={ownMat:true};
    const tailMat=new THREE.MeshBasicMaterial({color:0xff4d00,transparent:true,opacity:0.65});tailMat.userData={ownMat:true};
    /* Parlak mermi ucu + alevli izleyici (tracer) kuyruğu */
    const tip=new THREE.Mesh(new THREE.CylinderGeometry(0.05*sc,0.11*sc,0.46*sc,6),coreMat);
    tip.rotation.x=Math.PI/2;tip.position.z=0.15*sc;
    const glow=new THREE.Mesh(new THREE.CylinderGeometry(0.11*sc,0.06*sc,0.85*sc,6),glowMat);
    glow.rotation.x=Math.PI/2;glow.position.z=-0.35*sc;
    const tail=new THREE.Mesh(new THREE.CylinderGeometry(0.07*sc,0.01*sc,1.45*sc,6),tailMat);
    tail.rotation.x=Math.PI/2;tail.position.z=-1.25*sc;
    grp.add(tip,glow,tail);
    grp.position.set(sx,sy,sz);
    if(typeof grp.lookAt==='function')grp.lookAt(sx+vx,sy+vy,sz+vz);
    fxGroup.add(grp);
    /* Namlu ağzı alevi ve dumanı */
    spawnExplosion(sx,sy-0.12,sz,0xffe066,6,0.34*sc);
    spawnExplosion(sx,sy-0.12,sz,0xd1d5db,4,0.28*sc);
    return grp;
  }

  function disposeShellMesh(mesh){
    if(!mesh||!fxGroup)return;
    fxGroup.remove(mesh);
    if(typeof mesh.traverse==='function'){
      mesh.traverse(o=>{
        if(o.geometry&&!Object.values(A.G||{}).includes(o.geometry))try{o.geometry.dispose()}catch(_){}
        if(o.material)try{o.material.dispose()}catch(_){}
      });
    }else if(mesh.material){
      try{mesh.material.dispose()}catch(_){}
    }
  }

  function spawnVisualShell(sx,sy,sz,vx,vy,vz,maxAge,typeId){
    ensureSceneRoot();
    const mesh=createShellMesh(sx,sy,sz,vx,vy,vz,typeId);
    shells.push({
      id:'sh_'+(shellSeq++),
      ownerId:'',team:'',
      x:sx,y:sy,z:sz,sx,sz,vx,vy,vz,
      age:0,maxAge:maxAge||1.2,trailClock:0,
      delis_gucu:0,hasar:0,patlama_yaricap:0,
      mesh
    });
  }

  /* ─── Balistik Mermi Ateşleme & Simülasyon ─── */
  function fireShell(tank,targetX,targetZ,targetY=null){
    const spec=SPEC_BY_ID.get(tank.typeId);
    if(!spec||!tank.alive||tank.reload>0)return false;
    if((tank.gunRepair||0)>0){
      if(tank.id===driveTankId)A.notify(`💥 Top hasarlı — ${tank.gunRepair.toFixed(1)} sn sonra ateş edebilirsin!`);
      return false;
    }
    tank.reload=spec.dolum_suresi||3.0;
    tank.recoil=0.38;
    tank.fireRevealTimer=3.2; /* Ateş edince 3.2 sn boyunca kamuflaj düşer */

    const sh=spec.shell||{hiz:30,delis_gucu:90,hasar:90,patlama_yaricap:1.0};
    const blen=(tank.mesh?.barrelLen||1.2)+0.42;
    /* Sınıf isabeti (tekerli en isabetli!) + hareket sapması + top hasarı sapması */
    const acc=A.clamp(spec.isabet??0.90,0.4,1.0);
    const moveBloom=Math.abs(tank.speed||0)>0.35?(tank.typeId==='tekerli'?0.004:0.022):0;
    const baseYawSpread=(1-acc)*0.095+moveBloom;
    const basePitchSpread=(1-acc)*0.85+moveBloom*8;
    const yawSpread=(Math.random()-0.5)*(baseYawSpread+(tank.gunDamaged?0.19:0));
    const pitchSpread=(Math.random()-0.5)*(basePitchSpread+(tank.gunDamaged?2.4:0));
    const fireYaw=tank.turretYaw+yawSpread;
    const dirX=Math.sin(fireYaw),dirZ=Math.cos(fireYaw);
    const sx=tank.x+Math.sin(tank.turretYaw)*blen,sz=tank.z+Math.cos(tank.turretYaw)*blen;
    const sy=tank.y+0.82*(tank.mesh?.sc||1);

    const dist=Math.max(1.5,Math.hypot(targetX-sx,targetZ-sz));
    const speed=Math.max(8,sh.hiz||30);
    const dur=Math.min(2.6,dist/speed);
    const aimH=(targetY!=null?targetY:(A.surfY(targetX,targetZ)+0.45))+pitchSpread;
    const vy=((aimH-sy)/dur)+0.5*9.8*dur;
    const vx=dirX*speed,vz=dirZ*speed;

    const mesh=createShellMesh(sx,sy,sz,vx,vy,vz,tank.typeId);
    const hv=tank.typeId==='agir'?1.35:(tank.typeId==='orta'?1.0:0.72);
    A?.sfx?.cannon(hv,tank.id===driveTankId?1.1:0.75,sx,sz);

    recordTankStat(tank.id,tank.ownerId,'shots',1);
    shells.push({
      id:'sh_'+(shellSeq++),
      ownerId:tank.id,shooterOwnerId:tank.ownerId||null,team:tank.team,
      x:sx,y:sy,z:sz,sx,sz,
      vx,vy,vz,
      age:0,maxAge:dur+0.45,trailClock:0,
      delis_gucu:sh.delis_gucu||80,
      hasar:sh.hasar||80,
      patlama_yaricap:sh.patlama_yaricap||1.0,
      mesh
    });
    broadcastFx({kind:'shell',sx:+sx.toFixed(2),sy:+sy.toFixed(2),sz:+sz.toFixed(2),vx:+vx.toFixed(2),vy:+vy.toFixed(2),vz:+vz.toFixed(2),maxAge:+(dur+0.45).toFixed(2),typeId:tank.typeId});
    return true;
  }

  function stepShells(dt){
    for(let i=shells.length-1;i>=0;i--){
      const s=shells[i];
      s.age+=dt;
      s.x+=s.vx*dt;
      s.y+=s.vy*dt;
      s.z+=s.vz*dt;
      s.vy-=9.8*dt;
      if(s.mesh){
        s.mesh.position.set(s.x,s.y,s.z);
        if(typeof s.mesh.lookAt==='function')s.mesh.lookAt(s.x+s.vx,s.y+s.vy,s.z+s.vz);
      }
      /* Uçuş sırasında parlak izleyici duman/kıvılcım izi */
      s.trailClock=(s.trailClock||0)+dt;
      if(s.trailClock>=0.028&&fxGroup&&A){
        s.trailClock=0;
        const pMat=new A.THREE.MeshBasicMaterial({color:0xfde68a,transparent:true,opacity:0.65});
        pMat.userData={ownMat:true};
        const pm=new A.THREE.Mesh(A.G.ball||new A.THREE.SphereGeometry(0.14,5,4),pMat);
        pm.position.set(s.x,s.y,s.z);
        pm.scale.setScalar(0.16);
        fxGroup.add(pm);
        fxList.push({mesh:pm,age:0,max:0.22,vx:0,vy:0.35,vz:0,s0:0.16});
      }

      let hitTank=null;
      for(const t of tanks){
        if(!t.alive||t.id===s.ownerId||t.team===s.team)continue;
        const rad=0.95*(t.mesh?.sc||1);
        if(Math.hypot(t.x-s.x,t.z-s.z)<rad&&Math.abs((t.y+0.55)-s.y)<1.25){
          hitTank=t;break;
        }
      }
      const gY=A.surfY(s.x,s.z);
      const hitGround=s.y<=gY+0.08||s.age>=s.maxAge;

      if(hitTank||hitGround){
        disposeShellMesh(s.mesh);
        shells.splice(i,1);

        if(isHost()){
          if(hitTank){
            /* Gizli düşmandan ateş yenirse takıma yaklaşık atış yönü istihbaratı ver */
            recordFireHintIntel(hitTank.team,s.ownerId,s.sx,s.sz);
            const res=computeShellImpact(s,hitTank);
            const zLbl=res.zone==='on'?'Ön':(res.zone==='arka'?'Arka':'Yan');
            if(res.ricochet){
              recordTankStat(hitTank.id,hitTank.ownerId,'ricochets',1);
              const txt=`🛡 SEKTİ! (${res.effPen}<${res.effArmor}mm ${zLbl})`;
              spawnExplosion(s.x,s.y,s.z,0xdbeafe,6,0.22);
              spawnFloatText(hitTank.x,hitTank.y,hitTank.z,txt,'#93c5fd');
              A?.sfx?.ricochet(hitTank.id===driveTankId||s.ownerId===driveTankId?1.05:0.75,s.x,s.z);
              broadcastFx({kind:'boom',x:+hitTank.x.toFixed(2),y:+hitTank.y.toFixed(2),z:+hitTank.z.toFixed(2),col:0xdbeafe,cnt:6,sc:0.22,text:txt,tcol:'#93c5fd'});
              applyModuleDamage(s,hitTank,res);
            }else{
              const dealt=Math.min(hitTank.hp,res.damage);
              hitTank.hp=Math.max(0,hitTank.hp-res.damage);
              recordTankStat(s.ownerId,s.shooterOwnerId,'hits',1);
              recordTankStat(s.ownerId,s.shooterOwnerId,'damage',dealt);
              updateTankHpBar(hitTank);
              const txt=res.pen?`💥 -${res.damage} (${zLbl} deldi)`:`⚠ -${res.damage} (kısmi)`;
              const tcol=res.pen?'#ff758f':'#ffd166';
              spawnExplosion(s.x,s.y,s.z,res.pen?0xff5400:0xffbe0b,res.pen?14:8,res.pen?0.42:0.28);
              spawnFloatText(hitTank.x,hitTank.y,hitTank.z,txt,tcol);
              A?.sfx?.hitPen(hitTank.id===driveTankId||s.ownerId===driveTankId?1.05:0.78,s.x,s.z);
              broadcastFx({kind:'boom',x:+hitTank.x.toFixed(2),y:+hitTank.y.toFixed(2),z:+hitTank.z.toFixed(2),col:res.pen?0xff5400:0xffbe0b,cnt:res.pen?14:8,sc:res.pen?0.42:0.28,text:txt,tcol});
              if(hitTank.hp<=0){
                recordTankStat(s.ownerId,s.shooterOwnerId,'kills',1);
                destroyTank(hitTank);
              }else applyModuleDamage(s,hitTank,res);
            }
          }else{
            /* Zemin patlaması -> alan hasarı (patlama_yaricap) + doğrudan isabet eden çadır/küçük evi yık */
            spawnExplosion(s.x,gY,s.z,0xf97316,9,0.34);
            A?.sfx?.explosion(0.75,0.65,s.x,s.z);
            const hitCell=A.cellAt(s.x,s.z);
            if(hitCell!=null&&isCrushableObj(A.S.o[hitCell]))demolishCellObj(hitCell,null,false);
            const rad=s.patlama_yaricap||1.0;
            tanks.forEach(t=>{
              if(!t.alive)return;
              const d=Math.hypot(t.x-s.x,t.z-s.z);
              if(d<rad+0.7){
                const falloff=1-d/(rad+0.7);
                const splashDmg=Math.round(s.hasar*0.42*falloff);
                if(splashDmg>0){
                  if(t.team!==s.team)recordFireHintIntel(t.team,s.ownerId,s.sx,s.sz);
                  const dealt=Math.min(t.hp,splashDmg);
                  t.hp=Math.max(0,t.hp-splashDmg);
                  if(t.team!==s.team)recordTankStat(s.ownerId,s.shooterOwnerId,'damage',dealt);
                  updateTankHpBar(t);
                  if(t.hp<=0){
                    if(t.team!==s.team)recordTankStat(s.ownerId,s.shooterOwnerId,'kills',1);
                    destroyTank(t);
                  }
                }
              }
            });
          }
          checkBattleOver();
        }
      }
    }
  }

  function destroyTank(t){
    if(!t.alive)return;
    const wasDriven=driveTankId===t.id;
    t.alive=false;t.hp=0;t.speed=0;
    if(isHost()&&t.ownerId)recordTankStat(null,t.ownerId,'deaths',1);
    selectedIds.delete(t.id);
    lastKnownEnemies.delete(t.id);
    teamIntel.blue.delete(t.id);
    teamIntel.red.delete(t.id);
    if(lockedTargetId===t.id)lockedTargetId=null;
    if(wasDriven){
      exitDriveMode();
      const myOwnLeft=tanks.some(x=>x.alive&&x.team===myTeam()&&(!isOnline()||!x.ownerId||x.ownerId===myPeerId()));
      A?.notify(myOwnLeft?'💥 Tankın imha edildi! Kalan tankını sürmek için K tuşuna bas.':'💀 Tankın imha edildi — savaş bitince skor tablosu açılacak.');
    }
    spawnExplosion(t.x,t.y+0.4,t.z,0xff3b30,22,0.55);
    spawnFloatText(t.x,t.y+0.5,t.z,'💥 İMHA!','#ef4444');
    A?.sfx?.explosion(1.45,1.0,t.x,t.z);
    if(t.mesh&&rootGroup){
      rootGroup.remove(t.mesh.grp);
      t.mesh=null;
    }
    syncHud();
  }

  function checkBattleOver(){
    if(phase!=='battle'||freeRoam)return;
    const bAlive=tanks.some(t=>t.alive&&t.team==='blue');
    const rAlive=tanks.some(t=>t.alive&&t.team==='red');
    if(!bAlive||!rAlive){
      exitDriveMode();
      phase='over';
      matchEndTs=Date.now();
      winnerTeam=bAlive?'blue':(rAlive?'red':'draw');
      lastScoreboard=buildScoreboard();
      A?.sfx?.chime(winnerTeam===myTeam(),0.9);
      syncHud();
      if(isOnline()&&isHost())broadcastSnap();
    }
  }

  /* ─── Tank Hareket Fiziği (Motor Gücü, Ağırlık, Arazi Sürtünmesi, Eğim, Gövde & Taret Dönüşü) ─── */
  function stepTankPhysics(t,dt,throttle,turnInput,desiredTurretYaw,wantFire,aimX,aimZ,aimY=null){
    const spec=SPEC_BY_ID.get(t.typeId);
    if(!spec||!t.alive)return;
    const prevRel=t.reload||0;
    if(t.reload>0){
      t.reload=Math.max(0,t.reload-dt);
      if(prevRel>0&&t.reload===0&&t.id===driveTankId)A?.sfx?.reloadReady(0.85);
    }
    if(t.recoil>0)t.recoil=Math.max(0,t.recoil-dt*2.4);
    if(t.fireRevealTimer>0)t.fireRevealTimer=Math.max(0,t.fireRevealTimer-dt);

    /* Modül tamir sayaçları (Palet 5s, Motor 5s, Top 10s) */
    if(t.trackRepair>0){
      t.trackRepair=Math.max(0,t.trackRepair-dt);
      if(t.trackRepair===0&&t.id===driveTankId)A.notify(t.typeId==='tekerli'?'✓ Tekerlek tamir edildi — hareket edebilirsin!':'✓ Palet tamir edildi — hareket edebilirsin!');
    }
    if(t.engineRepair>0){
      t.engineRepair=Math.max(0,t.engineRepair-dt);
      if(t.engineRepair===0&&t.id===driveTankId)A.notify('✓ Motor tamir edildi — hareket edebilirsin!');
    }
    if(t.gunRepair>0){
      t.gunRepair=Math.max(0,t.gunRepair-dt);
      if(t.gunRepair===0&&t.id===driveTankId)A.notify('✓ Top tamir edildi (isabet düşüklüğü sürer)!');
    }
    const immobilized=(t.trackRepair>0||t.engineRepair>0);
    if(immobilized){throttle=0;turnInput=0;t.speed=0}
    if(t.gunRepair>0)wantFire=false;

    /* 1. Arazi sürtünmesi ve eğim ölçümü */
    const ti=getTerrainInfoAt(t.x,t.z);
    t.terrKey=ti.key;
    const mu=getFriction(spec,ti.key);
    t.curFriction=mu;

    const fwdX=Math.sin(t.hullYaw),fwdZ=Math.cos(t.hullYaw);
    const yAhead=A.surfY(t.x+fwdX*0.75,t.z+fwdZ*0.75);
    const yBehind=A.surfY(t.x-fwdX*0.75,t.z-fwdZ*0.75);
    const rawSlope=A.clamp((yAhead-yBehind)/1.5,-1.2,1.2); /* >0 yokuş yukarı, <0 yokuş aşağı */
    t.smoothSlope=(t.smoothSlope??rawSlope)+(rawSlope-(t.smoothSlope??rawSlope))*(1-Math.exp(-10*dt));
    const slope=t.smoothSlope;

    /* 2. Motor gücü / ağırlık ivmesi + zemin sürtünmesi + yokuş direnci */
    const powerToWeight=(spec.motor_gucu||500)/Math.max(8,spec.agirlik||25);
    const accel=powerToWeight*0.24;
    const maxSpd=(spec.hiz||4.0)*A.clamp(1.12-mu*0.68-Math.max(0,slope)*0.45,0.28,1.15);
    const minSpd=-maxSpd*0.48;

    if(Math.abs(throttle)>0.01){
      const slopeResist=slope*Math.sign(throttle)*(spec.agirlik/Math.max(200,spec.motor_gucu))*12;
      t.speed+=(throttle*accel-slopeResist)*dt;
    }
    /* Arazi sürtünmesi hızı sönümler; tümsek geçişlerinde ani hız sıçraması olmadan yumuşak sınırla */
    const dragFactor=Math.exp(-(mu*4.8+(Math.abs(throttle)<0.05?2.8:0))*dt);
    t.speed*=dragFactor;
    if(t.speed>maxSpd)t.speed-=(t.speed-maxSpd)*(1-Math.exp(-8*dt));
    else if(t.speed<minSpd)t.speed+=(minSpd-t.speed)*(1-Math.exp(-8*dt));

    /* 3. Gövde dönme hızı (sürtünme yüksekse biraz ağırlaşır) */
    if(Math.abs(turnInput)>0.01){
      const hullTurnRate=(spec.govde_donme_hizi||1.5)*A.clamp(1.1-mu*0.35,0.55,1.1);
      t.hullYaw+=A.clamp(turnInput,-1,1)*hullTurnRate*dt;
    }

    /* 4. Konum güncelleme: su, kaya/bina, dik yükselti tırmanma engeli ve yüksekten düşme hasarı */
    const N=A.getN();
    const stepDx=Math.sin(t.hullYaw)*t.speed*dt;
    const stepDz=Math.cos(t.hullYaw)*t.speed*dt;
    const nx=A.clamp(t.x+stepDx,-N/2+1.2,N/2-1.2);
    const nz=A.clamp(t.z+stepDz,-N/2+1.2,N/2-1.2);
    const nextTi=getTerrainInfoAt(nx,nz);
    const nextObj=nextTi.cell!=null?A.S.o[nextTi.cell]:null;
    const solidObstacle=isSolidObstacleObj(nextObj);

    /* Dik yükselti kontrolü (sınıfa göre tırmanma limiti: Tekerlekli > Hafif > Orta > Ağır) */
    const maxClimb=tankMaxClimb(t.typeId);
    const moveDir=t.speed>=0?1:-1;
    const probeDist=Math.max(0.55,Math.abs(t.speed)*dt+0.32);
    const probeX=A.clamp(t.x+Math.sin(t.hullYaw)*moveDir*probeDist,-N/2+1.2,N/2-1.2);
    const probeZ=A.clamp(t.z+Math.cos(t.hullYaw)*moveDir*probeDist,-N/2+1.2,N/2-1.2);
    const probeTi=getTerrainInfoAt(probeX,probeZ);
    const baseGroundY=ti.y;
    const stepUp=nextTi.y-baseGroundY;
    const probeUp=probeTi.y-baseGroundY;
    const tooSteep=!nextTi.isBridge&&Math.abs(t.speed)>0.05&&(stepUp>maxClimb||(probeUp>maxClimb*1.25&&probeUp>0.55));

    const canOccupyPos=(px,pz)=>{
      const pti=getTerrainInfoAt(px,pz);
      const pobj=pti.cell!=null?A.S.o[pti.cell]:null;
      if(!pti.walkable||isSolidObstacleObj(pobj))return false;
      if(!pti.isBridge&&(pti.y-t.y)>maxClimb)return false;
      for(const o of tanks){
        if(!o.alive||o.id===t.id)continue;
        const minSep=((t.mesh?.sc||1)+(o.mesh?.sc||1))*0.82;
        const d=Math.hypot(px-o.x,pz-o.z);
        const curD=Math.hypot(t.x-o.x,t.z-o.z);
        if(d<minSep&&d<curD-0.001)return false;
      }
      return true;
    };

    if(nextTi.walkable&&!solidObstacle&&!tooSteep){
      /* Diğer tanklarla yumuşak çarpışma ayrıştırması (birbirinden uzaklaşmaya daima izin ver) */
      let blocked=false;
      for(const o of tanks){
        if(!o.alive||o.id===t.id)continue;
        const minSep=((t.mesh?.sc||1)+(o.mesh?.sc||1))*0.82;
        const dx=nx-o.x,dz=nz-o.z,d=Math.hypot(dx,dz);
        const curD=Math.hypot(t.x-o.x,t.z-o.z);
        if(d<minSep&&d>0.01&&d<curD-0.001){blocked=true;t.speed*=0.35;break}
      }
      if(!blocked){
        t.x=nx;t.z=nz;
        /* Tank çadır veya küçük evin üstünden geçiyorsa ezerek yıkar (kale/kaya sağlam kalır!) */
        if(Math.abs(t.speed)>0.12){
          if(nextTi.cell!=null&&isCrushableObj(A.S.o[nextTi.cell]))demolishCellObj(nextTi.cell,t,false);
          const frontCell=A.cellAt(t.x+Math.sin(t.hullYaw)*moveDir*0.42,t.z+Math.cos(t.hullYaw)*moveDir*0.42);
          if(frontCell!=null&&frontCell!==nextTi.cell&&isCrushableObj(A.S.o[frontCell]))demolishCellObj(frontCell,t,false);
        }
      }
    }else{
      /* Köşe takılmasını önlemek için tek eksenli yumuşak kayma dene */
      let slid=false;
      if(Math.abs(stepDx)>0.004&&canOccupyPos(nx,t.z)){t.x=nx;t.speed*=0.72;slid=true}
      else if(Math.abs(stepDz)>0.004&&canOccupyPos(t.x,nz)){t.z=nz;t.speed*=0.72;slid=true}
      if(!slid){
        if(tooSteep&&t.id===driveTankId&&Date.now()-(t.cliffNotifyTs||0)>1800){
          t.cliffNotifyTs=Date.now();
          A.notify('⛰ Yükselti çok dik — bu tank buradan tırmanamaz!');
        }
        t.speed*=-0.15;
      }
    }

    /* Yerçekimi & yüksekten düşme hasarı + su içi 10 sn boğulma sayacı */
    const curTi=getTerrainInfoAt(t.x,t.z);
    const curGround=curTi.y;
    if(curTi.inWater){
      t.waterTimer=(t.waterTimer||0)+dt;
      t.splashClock=(t.splashClock||0)+dt;
      if(t.splashClock>=(Math.abs(t.speed)>0.3?0.12:0.32)&&fxGroup&&A){
        t.splashClock=0;
        spawnExplosion(t.x,curGround+0.22,t.z,0xbae6fd,Math.abs(t.speed)>0.3?4:2,0.22);
      }
      if(t.waterTimer>DROWN_LIMIT){
        const dTxt='🌊 MÜRETTEBAT BOĞULDU!';
        spawnExplosion(t.x,curGround+0.25,t.z,0x38bdf8,16,0.42);
        spawnFloatText(t.x,curGround+0.55,t.z,dTxt,'#7dd3fc');
        broadcastFx({kind:'boom',x:+t.x.toFixed(2),y:+(curGround+0.25).toFixed(2),z:+t.z.toFixed(2),col:0x38bdf8,cnt:16,sc:0.42,text:dTxt,tcol:'#7dd3fc'});
        if(t.id===driveTankId)A.notify('🌊 Tank 10 saniyeden fazla suda kaldı — mürettebat boğuldu!');
        destroyTank(t);
        checkBattleOver();
        return;
      }
    }else if(t.waterTimer>0){
      t.waterTimer=Math.max(0,t.waterTimer-dt*2.5);
    }
    if(t.fallStartY!=null||t.y>curGround+0.36){
      if(t.fallStartY==null)t.fallStartY=t.y;
      t.vy=(t.vy||0)-16.0*dt;
      t.y+=t.vy*dt;
      if(t.y<=curGround){
        const dropH=t.fallStartY-curGround;
        t.y=curGround;t.vy=0;t.fallStartY=null;
        if(dropH>=1.10){
          const fallDmg=Math.max(15,Math.round((dropH-0.85)*(42+(spec.agirlik||30)*1.15)));
          t.hp=Math.max(0,t.hp-fallDmg);
          updateTankHpBar(t);
          const fTxt=`💥 DÜŞME -${fallDmg}`;
          spawnExplosion(t.x,t.y+0.2,t.z,0xd97706,12,0.38);
          spawnFloatText(t.x,t.y+0.4,t.z,fTxt,'#fbbf24');
          broadcastFx({kind:'boom',x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.z.toFixed(2),col:0xd97706,cnt:12,sc:0.38,text:fTxt,tcol:'#fbbf24'});
          if(t.hp<=0){destroyTank(t);checkBattleOver();return}
        }
      }
    }else{
      t.y=curGround;t.vy=0;t.fallStartY=null;
    }
    /* Süspansiyon yumuşatması: hızlı geçişlerde hücre dikişlerindeki dikey zıplamayı sönümler */
    if(t.fallStartY!=null)t.visY=t.y;
    else t.visY=(t.visY??t.y)+(t.y-(t.visY??t.y))*(1-Math.exp(-20*dt));

    /* Hasarlı tanktan (%45 can altı veya motor tamirindeyken) motor dumanı çıksın */
    if((t.hp<t.maxHp*0.45||t.engineRepair>0)&&fxGroup&&A){
      t.smokeClock=(t.smokeClock||0)+dt;
      if(t.smokeClock>=0.24){
        t.smokeClock=0;
        const smMat=new A.THREE.MeshBasicMaterial({color:0x374151,transparent:true,opacity:0.62});smMat.userData={ownMat:true};
        const sm=new A.THREE.Mesh(A.G.ball||new A.THREE.SphereGeometry(0.16,5,4),smMat);
        sm.position.set(t.x-Math.sin(t.hullYaw)*0.5,t.y+0.65,t.z-Math.cos(t.hullYaw)*0.5);
        sm.scale.setScalar(0.24);
        fxGroup.add(sm);
        fxList.push({mesh:sm,age:0,max:0.85,vx:(Math.random()-0.5)*0.4,vy:1.6,vz:(Math.random()-0.5)*0.4,s0:0.28});
      }
    }

    /* 5. Bağımsız Taret Dönme Hızı (taret_donme_hizi) */
    if(desiredTurretYaw!=null){
      const diff=angleDiff(desiredTurretYaw,t.turretYaw);
      const maxTurn=(spec.taret_donme_hizi||2.0)*dt;
      t.turretYaw+=A.clamp(diff,-maxTurn,maxTurn);
      /* Taret hedefe yeterince hizalandıysa ateş et */
      if(wantFire&&Math.abs(diff)<0.14&&t.reload<=0){
        fireShell(t,aimX,aimZ,aimY);
      }
    }

    /* 6. 3B Mesh Güncellemesi (arazi eğimine yumuşak gövde yatışı + süspansiyon yüksekliği) */
    if(t.mesh){
      const targetPitch=A.clamp(-Math.atan(slope)*0.55,-0.28,0.28);
      t.hullPitch=(t.hullPitch||0)+(targetPitch-(t.hullPitch||0))*(1-Math.exp(-9*dt));
      t.mesh.grp.position.set(t.x,t.visY??t.y,t.z);
      t.mesh.hull.rotation.y=t.hullYaw;
      t.mesh.hull.rotation.x=t.hullPitch;
      t.mesh.turretPivot.rotation.y=t.turretYaw;
      t.mesh.barrelPivot.position.z=(t.mesh.barrelBaseZ??0.42*t.mesh.sc)-t.recoil*0.26*t.mesh.sc;
      if(t.mesh.wheelPivots&&t.mesh.wheelPivots.length&&Math.abs(t.speed)>0.02){
        const dRot=(t.speed*dt)/Math.max(0.1,0.175*t.mesh.sc);
        for(const wp of t.mesh.wheelPivots)wp.rotation.x+=dRot;
      }
    }
  }

  /* ─── Yapay Zekâ & Taktik Komut Yürütücü ─── */
  function stepTankAI(t,dt){
    if(t.isDummy){
      stepTankPhysics(t,dt,0,0,t.turretYaw,false,t.x,t.z);
      return;
    }
    const spec=SPEC_BY_ID.get(t.typeId);
    if(!spec||!t.alive)return;

    /* Yalnızca takımın tespit ettiği düşmanları görebilir (tepe/kaya/kamuflaj arkasındakileri göremez!) */
    const canSeeTeam=o=>(t.team==='blue'?o.spottedByBlue:o.spottedByRed);
    let enemy=t.focusTargetId?tanks.find(o=>o.id===t.focusTargetId&&o.alive&&o.team!==t.team&&canSeeTeam(o)):null;
    let bestD=enemy?Math.hypot(enemy.x-t.x,enemy.z-t.z):1e9;
    if(!enemy){
      for(const o of tanks){
        if(!o.alive||o.team===t.team||!canSeeTeam(o))continue;
        const d=Math.hypot(o.x-t.x,o.z-t.z);
        if(d<bestD){bestD=d;enemy=o}
      }
    }

    let throttle=0,turnInput=0,desiredTurret=t.hullYaw,wantFire=false,aimX=t.x,aimZ=t.z;
    let hasClearShot=false;

    if(enemy){
      t.searchState=null;
      t.aiStatus='⚔ Çatışmada';
      const vis=evaluateVisibility(t,enemy);
      hasClearShot=vis.blockedBy!=='tepe'&&vis.blockedBy!=='kaya'&&vis.blockedBy!=='bina';
      /* Hareketli hedef için öngörülü (lead) nişan */
      const shSpd=spec.shell?.hiz||30;
      const leadT=Math.min(1.2,bestD/shSpd);
      aimX=enemy.x+Math.sin(enemy.hullYaw)*enemy.speed*leadT*0.5;
      aimZ=enemy.z+Math.cos(enemy.hullYaw)*enemy.speed*leadT*0.5;
      desiredTurret=Math.atan2(aimX-t.x,aimZ-t.z);
      if(bestD<=spec.menzil&&hasClearShot)wantFire=true;
    }

    /* Hedef nokta / komuta göre gövde sürüşü (A* yol bulma + yerel kaya/nesne kaçınma + takılma kurtarma) */
    const curTi=getTerrainInfoAt(t.x,t.z);
    const maxClimb=tankMaxClimb(t.typeId);
    const immobilized=(t.trackRepair>0||t.engineRepair>0);
    let gx=null,gz=null;

    /* Acil sudan çıkış: bot 3.5 sn'den uzun süredir sudaysa en yakın kuru karaya yönel */
    if(curTi.inWater&&(t.waterTimer||0)>3.5){
      const dryCi=findNearestNavCell(t.x,t.z,true);
      if(dryCi!=null)[gx,gz]=A.pos(dryCi);
      t.aiStatus='🌊 Karaya Çıkıyor';
    }

    if(gx==null){
      if(t.order==='move'&&t.goal){
        t.searchState=null;
        t.aiStatus='📍 Hedefe İlerliyor';
        gx=t.goal.x;gz=t.goal.z;
        if(Math.hypot(gx-t.x,gz-t.z)<1.6){t.goal=null;t.path=null;t.order='attack';gx=null}
      }else if(t.order==='hold'){
        t.searchState=null;
        if(!enemy)t.aiStatus='🛡 Mevzide (Bekle)';
      }else if(t.order==='retreat'&&enemy){
        t.searchState=null;
        t.aiStatus='↩ Geri Çekiliyor';
        const away=Math.atan2(t.x-enemy.x,t.z-enemy.z);
        const N=A.getN();
        gx=A.clamp(t.x+Math.sin(away)*7,-N/2+2,N/2-2);
        gz=A.clamp(t.z+Math.cos(away)*7,-N/2+2,N/2-2);
      }else if(t.order==='flank'&&enemy){
        /* Hafif/Orta tanklar düşmanın yan/arka zırhına dolanır! */
        t.aiStatus='🔄 Kanat Çeviriyor';
        const flankAng=enemy.hullYaw+(t.id.charCodeAt(t.id.length-1)%2?Math.PI*0.65:-Math.PI*0.65);
        const flankDist=Math.min(spec.menzil*0.65,10);
        const N=A.getN();
        gx=A.clamp(enemy.x+Math.sin(flankAng)*flankDist,-N/2+2,N/2-2);
        gz=A.clamp(enemy.z+Math.cos(flankAng)*flankDist,-N/2+2,N/2-2);
      }else if(t.order==='attack'&&enemy){
        const idealRange=spec.menzil*(t.typeId==='tekerli'||t.typeId==='hafif'?0.68:0.78);
        if(bestD>idealRange||!hasClearShot){gx=enemy.x;gz=enemy.z}
        else{
          /* Ön zırhı düşmana çevir! */
          const diff=angleDiff(Math.atan2(enemy.x-t.x,enemy.z-t.z),t.hullYaw);
          if(Math.abs(diff)>0.15)turnInput=Math.sign(diff);
          t.path=null;t.stuckTimer=0;
        }
      }else if((t.order==='attack'||t.order==='flank')&&!enemy){
        /* Akıllı Arama Algoritması: Önce son görülen düşman konumuna git & iz sür, yoksa sistematik sektör taraması yap! */
        const st=acquireBotSearchTarget(t,spec);
        if(st){
          gx=st.x;gz=st.z;
          const scanSeed=(parseInt(String(t.id).replace(/\D/g,''),10)||1)*1.37;
          if(st.mode==='lkp'){
            desiredTurret=Math.atan2(gx-t.x,gz-t.z)+Math.sin(simTime*1.5+scanSeed)*0.18;
          }else{
            desiredTurret=t.hullYaw+Math.sin(simTime*1.1+scanSeed)*0.55;
          }
        }
      }
    }

    t.repathTimer=Math.max(0,(t.repathTimer||0)-dt);

    if(gx!=null&&!immobilized){
      /* 1. Takılma kurtarma manevrası aktifse geri çık + dön */
      if((t.unstuckTimer||0)>0){
        t.unstuckTimer=Math.max(0,t.unstuckTimer-dt);
        if(t.unstuckTimer>0.45){
          throttle=-0.85;
          turnInput=t.unstuckTurn||1;
        }else{
          throttle=0.75;
          turnInput=-(t.unstuckTurn||1)*0.45;
        }
      }else{
        /* 2. A* rota hesaplama (doğrudan hat kaya/nesne/dik yokuşla kapalıysa veya uzak hedefse) */
        const goalDist=Math.hypot(gx-t.x,gz-t.z);
        const goalShifted=!t.pathGoal||Math.hypot(t.pathGoal.x-gx,t.pathGoal.z-gz)>2.4;
        const directClear=goalDist<18&&hasClearTankLine(t.x,t.z,gx,gz,maxClimb,!curTi.inWater);
        if(directClear){
          t.path=null;
        }else if((!t.path||!t.path.length||goalShifted)&&t.repathTimer<=0){
          t.path=findTankPath(t.x,t.z,gx,gz,spec);
          t.pathGoal={x:gx,z:gz};
          t.repathTimer=0.85+Math.random()*0.3;
        }

        let wpX=gx,wpZ=gz;
        if(t.path&&t.path.length){
          while(t.path.length>1&&Math.hypot(t.path[0][0]-t.x,t.path[0][1]-t.z)<1.55)t.path.shift();
          wpX=t.path[0][0];wpZ=t.path[0][1];
        }

        /* 3. Gerçek zamanlı yerel engel & tank kaçınma direksiyonu */
        const steer=computeAvoidSteer(t,wpX,wpZ,maxClimb);
        const diff=angleDiff(steer.steerAng,t.hullYaw);
        if(steer.blockedAhead&&Math.abs(diff)>0.65){
          /* Burnunun dibinde kaya/engel varsa geri manevrayla dönüp sıyrıl */
          turnInput=Math.sign(diff)||(t.avoidSide||1);
          throttle=-0.58;
        }else{
          turnInput=A.clamp(diff*2.4,-1,1);
          throttle=Math.abs(diff)<0.95?1.0:(Math.abs(diff)<1.6?0.38:0);
        }

        /* 4. İlerleme izleme & takılma tespiti */
        t.stuckCheckClock=(t.stuckCheckClock||0)+dt;
        if(t.stuckCheckClock>=0.45){
          const moved=Math.hypot(t.x-(t.stuckCheckX??t.x),t.z-(t.stuckCheckZ??t.z));
          t.stuckCheckX=t.x;t.stuckCheckZ=t.z;t.stuckCheckClock=0;
          if(moved<0.24)t.stuckTimer=(t.stuckTimer||0)+0.45;
          else t.stuckTimer=Math.max(0,(t.stuckTimer||0)-0.35);
          if((t.stuckTimer||0)>=0.90){
            const leftEv=evalDirectionClearance(t,t.hullYaw+1.35,2.6,maxClimb);
            const rightEv=evalDirectionClearance(t,t.hullYaw-1.35,2.6,maxClimb);
            t.unstuckTurn=leftEv.clearDist>=rightEv.clearDist?1:-1;
            t.avoidSide=t.unstuckTurn;
            t.unstuckTimer=1.15;
            t.stuckTimer=0;
            t.path=null;
            t.repathTimer=0;
            if(t.searchState)t.searchState.fails=(t.searchState.fails||0)+1;
          }
        }
      }
    }else{
      t.stuckTimer=0;
      t.stuckCheckClock=0;
      t.stuckCheckX=t.x;t.stuckCheckZ=t.z;
    }

    stepTankPhysics(t,dt,throttle,turnInput,desiredTurret,wantFire,aimX,aimZ);
  }

  function applyDriveFov(){
    if(!A?.cam)return;
    const targetFov=driveTankId?(SNIPER_FOVS[sniperLevel]||44):(savedCam?.fov||44);
    if(A.cam.fov!==targetFov){
      A.cam.fov=targetFov;
      if(typeof A.cam.updateProjectionMatrix==='function')A.cam.updateProjectionMatrix();
    }
  }

  function setDriveCursorHidden(hide){
    try{
      if(document?.body?.classList)document.body.classList.toggle('tankDriveNoCursor',!!hide);
      if(A?.view?.style)A.view.style.cursor=hide?'none':'';
    }catch(_){}
  }

  function findLockableEnemy(t,e=null){
    if(!t||!A?.cam)return null;
    const rect=A.view?.getBoundingClientRect?A.view.getBoundingClientRect():{left:0,top:0,width:1000,height:600};
    const isLockedPtr=typeof document!=='undefined'&&document.pointerLockElement===A.view;
    const refX=(!isLockedPtr&&e&&e.clientX!=null)?(e.clientX-rect.left):rect.width*0.5;
    const refY=(!isLockedPtr&&e&&e.clientY!=null)?(e.clientY-rect.top):rect.height*0.5;
    let best=null,bestScore=1e9;
    if(typeof A.cam.updateMatrixWorld==='function')A.cam.updateMatrixWorld();

    for(const o of tanks){
      if(!o.alive||o.team===t.team)continue;
      if(o.mesh&&!o.mesh.grp.visible)continue;
      /* 1. 3B nişan noktasına (aimWorld) yakınlık */
      const dWorld=Math.hypot(o.x-aimWorld.x,o.z-aimWorld.z);
      if(dWorld<2.8&&dWorld*20<bestScore){bestScore=dWorld*20;best=o}
      /* 2. Ekran projeksiyonunda imleç / nişangâh üstü yakınlık */
      if(A.THREE?.Vector3){
        try{
          const p=new A.THREE.Vector3(o.x,o.y+0.65*(o.mesh?.sc||1),o.z).project(A.cam);
          if(p.z<1){
            const sx=(p.x*0.5+0.5)*rect.width;
            const sy=(-p.y*0.5+0.5)*rect.height;
            const dPx=Math.hypot(sx-refX,sy-refY);
            const dCen=Math.hypot(sx-rect.width*0.5,sy-rect.height*0.5);
            const mPx=Math.min(dPx,dCen);
            if(mPx<72&&mPx<bestScore){bestScore=mPx;best=o}
          }
        }catch(_){}
      }
    }
    return best;
  }

  function getLockedTargetFor(t){
    if(!lockedTargetId||!t)return null;
    const o=tanks.find(x=>x.id===lockedTargetId&&x.alive&&x.team!==t.team);
    if(!o||(o.mesh&&!o.mesh.grp.visible)){
      lockedTargetId=null;
      if(el('tankLockBox'))el('tankLockBox').hidden=true;
      A?.notify('🔓 Kilitli hedef gözden kayboldu veya imha edildi.');
      return null;
    }
    return o;
  }

  function getEffectiveDriveAim(t){
    const locked=getLockedTargetFor(t);
    if(!locked)return aimWorld;
    const sp=SPEC_BY_ID.get(t.typeId);
    const dist=Math.hypot(locked.x-t.x,locked.z-t.z);
    const shSpd=sp?.shell?.hiz||30;
    const leadT=Math.min(0.8,dist/shSpd);
    return {
      x:locked.x+Math.sin(locked.hullYaw)*(locked.speed||0)*leadT*0.45,
      y:locked.y+0.65*(locked.mesh?.sc||1),
      z:locked.z+Math.cos(locked.hullYaw)*(locked.speed||0)*leadT*0.45,
      locked
    };
  }

  function updateDriveCamera(t,dt){
    if(!t||!A?.cam)return;
    const sp=SPEC_BY_ID.get(t.typeId);
    const maxAimDist=Math.max((sp?.menzil||24)+28,(sp?.gorus_mesafesi||56)+10);

    /* Ekran kenarına gelince yumuşak 360° dönüş desteği */
    if(Math.abs(driveEdgeTurn)>0.01){
      const edgeScale=sniperLevel>0?(SNIPER_FOVS[sniperLevel]/44):1;
      driveCamYaw-=driveEdgeTurn*1.75*edgeScale*dt;
    }

    applyDriveFov();

    const fx=Math.sin(driveCamYaw),fz=Math.cos(driveCamYaw);
    const cp=Math.cos(driveCamPitch),spPitch=Math.sin(driveCamPitch);
    const sc=t.mesh?.sc||1;
    const baseY=t.visY??t.y;
    const pivotY=baseY+1.15*sc;
    const isSniper=sniperLevel>0;

    let camX,camY,camZ,rdx,rdy,rdz,rayStart;
    if(isSniper){
      /* 🎯 Nişancı Dürbün Kamerası: taret üstü optik bakış (kendi tankı optiği kapatmasın) */
      if(t.mesh)t.mesh.grp.visible=false;
      camX=t.x+fx*0.45*sc;
      camY=baseY+0.92*sc;
      camZ=t.z+fz*0.45*sc;
      const snPitch=A.clamp(driveCamPitch-0.18,-0.25,0.45);
      const lcp=Math.cos(snPitch),lsp=Math.sin(snPitch);
      rdx=fx*lcp;rdy=-lsp;rdz=fz*lcp;
      rayStart=1.4;
    }else{
      if(t.mesh)t.mesh.grp.visible=true;
      /* 3. şahıs omuz üstü kamera: tankın güncel (hareket sonrası) konumuna tam kilitli, titremesiz takip */
      camX=t.x-fx*cp*driveCamDist;
      camZ=t.z-fz*cp*driveCamDist;
      const minGroundY=A.surfY(camX,camZ)+0.75;
      const targetCamY=Math.max(minGroundY,pivotY+spPitch*driveCamDist);
      camY=t._camY!=null?(t._camY+(targetCamY-t._camY)*(1-Math.exp(-18*dt))):targetCamY;
      if(camY<minGroundY)camY=minGroundY;
      t._camY=camY;
      const lookPitch=A.clamp(driveCamPitch-0.14,-0.12,0.72);
      const lcp=Math.cos(lookPitch),lsp=Math.sin(lookPitch);
      rdx=fx*lcp;rdy=-lsp;rdz=fz*lcp;
      rayStart=driveCamDist+1.2;
    }

    let hitX=t.x+fx*maxAimDist,hitY=t.y+0.8,hitZ=t.z+fz*maxAimDist;
    for(let d=rayStart;d<=rayStart+maxAimDist;d+=0.38){
      const px=camX+rdx*d,py=camY+rdy*d,pz=camZ+rdz*d;
      /* Düşman tanka değdiğinde tankın ortasına çekme — tam nişan aldığın 3B noktayı (px,py,pz) koru! */
      let tankHit=false;
      for(const o of tanks){
        if(!o.alive||o.id===t.id||o.team===t.team)continue;
        if(o.mesh&&!o.mesh.grp.visible)continue;
        const rad=0.85*(o.mesh?.sc||1);
        if(Math.hypot(o.x-px,o.z-pz)<rad&&py>=o.y&&py<=o.y+1.15*(o.mesh?.sc||1)){
          hitX=px;hitY=py;hitZ=pz;tankHit=true;break;
        }
      }
      if(tankHit)break;
      const gy=A.surfY(px,pz);
      if(py<=gy+0.08){hitX=px;hitY=gy+0.12;hitZ=pz;break}
    }
    aimWorld={x:hitX,y:hitY,z:hitZ};

    if(A.cam.position&&A.cam.position.set)A.cam.position.set(camX,camY,camZ);
    const lookX=camX+rdx*24,lookY=camY+rdy*24,lookZ=camZ+rdz*24;
    if(typeof A.cam.lookAt==='function')A.cam.lookAt(lookX,lookY,lookZ);
    if(A.target)A.target.set(t.x,pivotY,t.z);

    /* Dürbün mesafe, dolum & kilit bilgisi */
    const effAim=getEffectiveDriveAim(t);
    const scOv=el('tankScopeOverlay'),scInfo=el('tankScopeInfo'),lBox=el('tankLockBox');
    if(scOv)scOv.hidden=!isSniper;
    if(scInfo){
      scInfo.hidden=!driveTankId;
      const dAim=Math.hypot(effAim.x-t.x,effAim.z-t.z);
      const relStr=t.gunRepair>0?`💥 TOP TAMİR ${t.gunRepair.toFixed(1)}s`:(t.reload<=0.02?'🟢 HAZIR':`⏳ ${t.reload.toFixed(1)}s`);
      const lkStr=effAim.locked?` · 🔒 ${SPEC_BY_ID.get(effAim.locked.typeId)?.sinif?.toUpperCase()||'KİLİTLİ'}`:'';
      const crStr=cruiseThrottle>0?' · 🚀 OTO İLERİ':(cruiseThrottle<0?' · 🚀 OTO GERİ':'');
      scInfo.textContent=`🔍 ${SNIPER_LABELS[sniperLevel]||'1x'} · 📏 ${dAim.toFixed(0)} m · ${relStr}${lkStr}${crStr}`;
    }

    /* Kilitli düşman etrafında kırmızı takip karesi + taret gerçek namlu halkası */
    if(A.THREE?.Vector3&&A.view&&typeof A.cam.updateMatrixWorld==='function'){
      try{
        A.cam.updateMatrixWorld();
        const r=A.view.getBoundingClientRect();
        if(lBox){
          if(effAim.locked){
            const lp=new A.THREE.Vector3(effAim.locked.x,effAim.locked.y+0.65*(effAim.locked.mesh?.sc||1),effAim.locked.z).project(A.cam);
            if(lp.z<1){
              lBox.style.left=A.clamp((lp.x*0.5+0.5)*r.width,16,Math.max(16,r.width-16))+'px';
              lBox.style.top=A.clamp((-lp.y*0.5+0.5)*r.height,16,Math.max(16,r.height-16))+'px';
              lBox.hidden=false;
            }else lBox.hidden=true;
          }else{
            lBox.hidden=true;
          }
        }
        const ring=el('tankTurretRing');
        if(ring){
          const aimDist=Math.max(6,Math.hypot(effAim.x-t.x,effAim.z-t.z));
          const bx=t.x+Math.sin(t.turretYaw)*aimDist;
          const bz=t.z+Math.cos(t.turretYaw)*aimDist;
          const by=effAim.y??hitY;
          const proj=new A.THREE.Vector3(bx,by,bz).project(A.cam);
          if(proj.z<1){
            const sx=A.clamp((proj.x*0.5+0.5)*r.width,16,Math.max(16,r.width-16));
            const sy=A.clamp((-proj.y*0.5+0.5)*r.height,16,Math.max(16,r.height-16));
            ring.style.left=sx+'px';
            ring.style.top=sy+'px';
            ring.hidden=false;
            const aligned=Math.abs(angleDiff(Math.atan2(effAim.x-t.x,effAim.z-t.z),t.turretYaw))<0.14;
            ring.classList.toggle('locked',t.gunRepair>0);
            ring.classList.toggle('dmg',!!t.gunDamaged&&!(t.gunRepair>0));
            ring.classList.toggle('ready',aligned&&t.reload<=0.02&&!(t.gunRepair>0));
          }else{
            ring.hidden=true;
          }
        }
      }catch(_){}
    }
  }

  function stepManualDrive(t,dt){
    if(mobTurretTurn!==0){
      driveCamYaw+=mobTurretTurn*1.45*dt;
    }
    const manualThrottle=(keysDown.has('w')||keysDown.has('arrowup')?1:0)-(keysDown.has('s')||keysDown.has('arrowdown')?1:0);
    const throttle=manualThrottle||(mobPadOn?mobJoy.throttle:0)||cruiseThrottle;
    const keyTurn=(keysDown.has('a')||keysDown.has('arrowleft')?1:0)-(keysDown.has('d')||keysDown.has('arrowright')?1:0);
    const turn=keyTurn||(mobPadOn?mobJoy.turn:0);
    const effAim=getEffectiveDriveAim(t);
    const desiredTurret=Math.atan2(effAim.x-t.x,effAim.z-t.z);
    const wantFire=keysDown.has(' ');
    /* Önce tank fiziği & konumunu güncelle, sonra kamerayı YENİ konuma yerleştir (yüksek hızda 1-kare titremeyi yok eder!) */
    stepTankPhysics(t,dt,throttle,turn,desiredTurret,wantFire,effAim.x,effAim.z,effAim.y??null);
    if(t.alive){
      updateDriveCamera(t,dt);
      if(A?.sfx){
        const sp=SPEC_BY_ID.get(t.typeId);
        const spdK=Math.min(1,Math.abs(t.speed||0)/Math.max(1,sp?.hiz||6));
        const engK=Math.max(spdK,Math.abs(throttle)*0.55+(turn!==0?0.22:0));
        A.sfx.startLoop('tankEngine','tankEngine');
        A.sfx.updateLoop('tankEngine',{intensity:engK,active:!(t.engineRepair>0)});
      }
    }
  }

  /* ─── Ana Döngü ─── */
  function stepLoop(now){
    if(!mounted)return;
    rafId=requestAnimationFrame(stepLoop);
    const dt=lastTs?Math.min(0.05,(now-lastTs)/1000):0.016;
    lastTs=now;

    if(A.stepWaterFlow)A.stepWaterFlow(dt);

    /* Efekt parçacıkları ve yüzen hasar/sekiş yazıları */
    for(let i=fxList.length-1;i>=0;i--){
      const p=fxList[i];p.age+=dt;
      if(p.age>=p.max){
        if(fxGroup)fxGroup.remove(p.mesh);
        if(p.mesh.material)try{p.mesh.material.dispose()}catch(_){}
        fxList.splice(i,1);continue;
      }
      p.vy-=6.2*dt;
      p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
      p.mesh.scale.setScalar(Math.max(0.01,(1-p.age/p.max)*p.s0));
    }
    for(let i=floatTexts.length-1;i>=0;i--){
      const ft=floatTexts[i];ft.age+=dt;
      if(ft.age>=ft.max){
        if(fxGroup)fxGroup.remove(ft.sp);
        if(ft.sp.material){if(ft.sp.material.map)try{ft.sp.material.map.dispose()}catch(_){} try{ft.sp.material.dispose()}catch(_){}}
        floatTexts.splice(i,1);continue;
      }
      ft.sp.position.y+=1.1*dt;
      ft.sp.material.opacity=Math.max(0,1-ft.age/ft.max);
    }

    if(phase==='battle'){
      simTime+=dt;
      if(isHost()){
        spotTimer+=dt;
        if(spotTimer>=0.14){spotTimer=0;updateAllSpotting()}
        const nowMs=Date.now();
        /* Her bağlı oyuncu kendi tankını eşzamanlı sürebilir! */
        const remoteByTank=new Map();
        remoteDrives.forEach((rd,pid)=>{
          if(!rd||!rd.tankId||(nowMs-(rd.ts||0))>=1600)return;
          const pl=onlinePlayers.get(pid);
          remoteByTank.set(rd.tankId,{...rd,peerId:pid,peerTeam:pl?.team||null});
        });
        tanks.forEach(t=>{
          if(!t.alive)return;
          const rd=remoteByTank.get(t.id);
          if(t.id===driveTankId&&t.team===myTeam())stepManualDrive(t,dt);
          else if(rd&&(!rd.peerTeam||t.team===rd.peerTeam)&&(!t.ownerId||t.ownerId===rd.peerId)){
            const desT=Math.atan2(rd.aimX-t.x,rd.aimZ-t.z);
            stepTankPhysics(t,dt,rd.throttle,rd.turn,desT,rd.fire,rd.aimX,rd.aimZ);
          }else stepTankAI(t,dt);
        });
        stepShells(dt);
        if(isOnline()){
          snapTimer+=dt;
          if(snapTimer>=0.075){snapTimer=0;broadcastSnap()}
        }
      }else{
        /* Guest yumuşak enterpolasyon */
        tanks.forEach(t=>{
          if(!t.alive||!t.mesh)return;
          if(t.netX!=null){
            const alpha=1-Math.exp(-16*dt);
            t.x+=(t.netX-t.x)*alpha;
            t.z+=(t.netZ-t.z)*alpha;
            t.y+=(t.netY-t.y)*alpha;
            t.visY=t.y;
            t.hullYaw+=angleDiff(t.netHY,t.hullYaw)*alpha;
            t.turretYaw+=angleDiff(t.netTY,t.turretYaw)*alpha;
          }
          t.mesh.grp.position.set(t.x,t.y,t.z);
          t.mesh.hull.rotation.y=t.hullYaw;
          t.mesh.turretPivot.rotation.y=t.turretYaw;
        });
        stepShells(dt);
        if(driveTankId){
          const dtTank=tanks.find(t=>t.id===driveTankId&&t.alive);
          if(dtTank)updateDriveCamera(dtTank,dt);
          driveNetTimer+=dt;
          if(driveNetTimer>=0.07){
            driveNetTimer=0;
            const effAim=dtTank?getEffectiveDriveAim(dtTank):aimWorld;
            const manualThrottle=(keysDown.has('w')||keysDown.has('arrowup')?1:0)-(keysDown.has('s')||keysDown.has('arrowdown')?1:0);
            const throttle=manualThrottle||cruiseThrottle;
            const turn=(keysDown.has('a')||keysDown.has('arrowleft')?1:0)-(keysDown.has('d')||keysDown.has('arrowright')?1:0);
            A.net.send('cmd',{kind:'drive',tankId:driveTankId,throttle,turn,aimX:+effAim.x.toFixed(2),aimZ:+effAim.z.toFixed(2),fire:keysDown.has(' ')});
          }
        }
      }
      renderTelemetry();
    }

    if(phase==='deploy'||phase==='battle'||phase==='over'){
      minimapClock+=dt;
      if(minimapClock>=0.06){minimapClock=0;renderMinimap()}
    }

    if(A.R&&A.scene&&A.cam)A.R.render(A.scene,A.cam);
  }

  /* ─── Online Senkronizasyon (Host <-> Tüm Oda Oyuncuları) ─── */
  function broadcastSnap(){
    if(!isOnline()||!isHost())return;
    syncOnlinePlayersFromPeers();
    const playersArr=[...onlinePlayers.values()].map(p=>({
      id:p.id,name:p.name,isHost:!!p.isHost,team:p.team,
      roster:p.roster,placed:tanks.some(t=>t.alive&&t.ownerId===p.id),ready:!!p.ready,
      kills:p.kills||0,deaths:p.deaths||0,damage:Math.round(p.damage||0),
      shots:p.shots||0,hits:p.hits||0,ricochets:p.ricochets||0
    }));
    A.net.send('snap',{
      phase,winnerTeam,readyState,
      players:playersArr,
      scoreboard:phase==='over'?(lastScoreboard||buildScoreboard()):null,
      tanks:tanks.map(t=>({
        id:t.id,team:t.team,typeId:t.typeId,alive:t.alive,
        oid:t.ownerId||null,onm:t.ownerName||'',
        x:+t.x.toFixed(2),y:+t.y.toFixed(2),z:+t.z.toFixed(2),
        hy:+t.hullYaw.toFixed(2),ty:+t.turretYaw.toFixed(2),
        hp:Math.round(t.hp),maxHp:t.maxHp,spd:+t.speed.toFixed(2),
        rel:+t.reload.toFixed(2),tk:t.terrKey,mu:+t.curFriction.toFixed(2),
        sb:!!t.spottedByBlue,sr:!!t.spottedByRed,ec:+(t.effCamo||0).toFixed(2),cl:t.coverLabel||'Açık',
        wt:+(t.waterTimer||0).toFixed(2),
        tr:+(t.trackRepair||0).toFixed(2),er:+(t.engineRepair||0).toFixed(2),gr:+(t.gunRepair||0).toFixed(2),gd:!!t.gunDamaged,
        st:t.aiStatus||''
      }))
    });
  }

  function applySnap(snap){
    if(!snap||isHost())return;
    const prevPhase=phase;
    const srvPhase=snap.phase||'prep';
    /* Hazırlık/Yerleştirme sırasında Misafir kendi hızında prep <-> deploy geçer;
       Host savaş başlattığında, bitirdiğinde veya savaştan sıfırladığında senkronize olur. */
    if(srvPhase==='battle'||srvPhase==='over'){
      phase=srvPhase;
    }else if((prevPhase==='battle'||prevPhase==='over')&&srvPhase==='prep'){
      phase='prep';
    }
    winnerTeam=snap.winnerTeam||'';
    if(snap.readyState)Object.assign(readyState,snap.readyState);
    if(Array.isArray(snap.players)){
      onlinePlayers.clear();
      snap.players.forEach(p=>{
        if(p&&p.id)onlinePlayers.set(p.id,{...p,roster:normRosterObj(p.roster)});
      });
      const me=onlinePlayers.get(myPeerId());
      if(me){
        prepTeam=me.team;deployTeam=me.team;
        if(me.roster)Object.assign(myOnlineRoster,me.roster);
      }
    }
    if(snap.scoreboard)lastScoreboard=snap.scoreboard;
    else if(phase==='prep')lastScoreboard=null;
    if(prevPhase==='battle'&&phase==='over')exitDriveMode();

    const byId=new Map(tanks.map(t=>[t.id,t]));
    const seen=new Set();
    (snap.tanks||[]).forEach(st=>{
      seen.add(st.id);
      let t=byId.get(st.id);
      if(!t&&st.alive){
        t=spawnTank(st.team,st.typeId,st.x,st.z,st.hy,st.oid||null,st.onm||'');
        if(t)t.id=st.id;
      }
      if(!t)return;
      if(!st.alive&&t.alive){destroyTank(t);return}
      t.ownerId=st.oid||t.ownerId||null;
      t.ownerName=st.onm||t.ownerName||'';
      t.netX=st.x;t.netY=st.y;t.netZ=st.z;t.netHY=st.hy;t.netTY=st.ty;
      if(phase==='deploy'){
        t.x=st.x;t.y=st.y;t.z=st.z;t.hullYaw=st.hy;t.turretYaw=st.ty;
        if(t.mesh){
          t.mesh.grp.position.set(t.x,t.y,t.z);
          t.mesh.hull.rotation.y=t.hullYaw;
          t.mesh.turretPivot.rotation.y=t.turretYaw;
        }
      }
      t.hp=st.hp;t.maxHp=st.maxHp;t.speed=st.spd;t.reload=st.rel;t.terrKey=st.tk;t.curFriction=st.mu;
      if(st.sb!=null)t.spottedByBlue=!!st.sb;
      if(st.sr!=null)t.spottedByRed=!!st.sr;
      if(st.ec!=null)t.effCamo=st.ec;
      if(st.cl)t.coverLabel=st.cl;
      if(st.st)t.aiStatus=st.st;
      if(st.wt!=null)t.waterTimer=st.wt;
      if(st.tr!=null)t.trackRepair=st.tr;
      if(st.er!=null)t.engineRepair=st.er;
      if(st.gr!=null)t.gunRepair=st.gr;
      if(st.gd!=null)t.gunDamaged=!!st.gd;
      updateTankHpBar(t);
    });
    for(let i=tanks.length-1;i>=0;i--){
      if(!seen.has(tanks[i].id)){
        if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
        tanks.splice(i,1);
      }
    }
    if(prevPhase!=='battle'&&phase==='battle'){
      const pid=myPeerId();
      const myFirst=tanks.find(t=>t.alive&&t.ownerId===pid)||tanks.find(t=>t.alive&&t.team===myTeam());
      if(myFirst){selectedIds.clear();selectedIds.add(myFirst.id)}
      buildMinimapBg(true);
      A?.notify('🔥 Savaş başladı! Kendi tankını sürmek için K tuşuna bas!');
    }
    syncEnemyMeshVisibility();
    syncHud();
  }

  function wireNet(){
    unwireNet();
    if(!A?.net)return;
    netUnsubs.push(A.net.on('snap',p=>applySnap(p)));
    netUnsubs.push(A.net.on('fx',fx=>applyRemoteFx(fx)));
    netUnsubs.push(A.net.on('reqSnap',()=>{if(isHost()){syncOnlinePlayersFromPeers();broadcastSnap()}}));
    netUnsubs.push(A.net.on('cmd',(cmd,fromId)=>{
      if(!isHost()||!cmd)return;
      syncOnlinePlayersFromPeers();
      const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
      const fallbackGuest=peers.find(pr=>!pr.isHost)?.id||'guest_1';
      const senderId=fromId||cmd.fromId||fallbackGuest;
      const sender=ensureOnlinePlayer(senderId,'red');
      const senderTeam=sender?.team||'red';

      if(cmd.kind==='setTeam'){
        if(phase==='battle'||phase==='over')return;
        const nt=cmd.team==='blue'?'blue':'red';
        if(sender){
          sender.team=nt;sender.placed=false;sender.ready=false;
          for(let i=tanks.length-1;i>=0;i--){
            if(tanks[i].ownerId===senderId){
              if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
              tanks.splice(i,1);
            }
          }
        }
        syncEnemyMeshVisibility();
        broadcastSnap();
        syncHud();
        A.notify(`🔄 ${sender?.name||'Oyuncu'} ${nt==='blue'?'🔵 Mavi':'🔴 Kırmızı'} takıma geçti!`);
      }else if(cmd.kind==='setRoster'){
        if(phase==='battle'||phase==='over')return;
        if(sender){
          sender.roster=normRosterObj(cmd.roster);
          sender.ready=false;
        }
        broadcastSnap();
        syncHud();
      }else if(cmd.kind==='deploy'){
        const fl=normRosterObj(cmd.roster||sender?.roster||roster[senderTeam]);
        if(sender){sender.roster=fl;sender.placed=true;sender.ready=false}
        ensureSceneRoot();
        const n=deployFleetAt(senderTeam,fl,cmd.x,cmd.z,senderId,sender?.name||'Oyuncu');
        syncEnemyMeshVisibility();
        broadcastSnap();
        syncHud();
        A.notify(`${senderTeam==='blue'?'🔵':'🔴'} ${sender?.name||'Oyuncu'} (${n} tank) haritaya yerleşti!`);
      }else if(cmd.kind==='ready'){
        const hasOwn=tanks.some(t=>t.alive&&(t.ownerId===senderId||t.team===senderTeam));
        if(!hasOwn)return;
        if(sender)sender.ready=cmd.ready!==false;
        if(!checkAllOnlinePlayersReady()){
          broadcastSnap();
          syncHud();
        }
      }else if(cmd.kind==='drive'){
        remoteDrives.set(senderId,{
          tankId:cmd.tankId||null,
          throttle:Number(cmd.throttle)||0,
          turn:Number(cmd.turn)||0,
          aimX:Number(cmd.aimX)||0,
          aimZ:Number(cmd.aimZ)||0,
          fire:!!cmd.fire,
          ts:Date.now()
        });
      }else if(cmd.kind==='fire'){
        const rt=tanks.find(x=>x.id===cmd.tankId&&x.team===senderTeam&&x.alive&&(!x.ownerId||x.ownerId===senderId));
        if(rt)fireShell(rt,Number(cmd.x)||0,Number(cmd.z)||0,cmd.y!=null?Number(cmd.y):null);
      }else if(cmd.kind==='order'){
        (cmd.ids||[]).forEach(id=>{
          const t=tanks.find(x=>x.id===id&&x.team===senderTeam&&x.alive&&(!x.ownerId||x.ownerId===senderId));
          if(!t)return;
          t.order=cmd.order;
          t.path=null;t.repathTimer=0;t.stuckTimer=0;t.unstuckTimer=0;
          if(cmd.goal)t.goal=cmd.goal;
          if(cmd.focusId!==undefined)t.focusTargetId=cmd.focusId;
        });
      }
    }));
    if(A.net.onState){
      netUnsubs.push(A.net.onState(()=>{
        if(isHost())syncOnlinePlayersFromPeers();
        prepTeam=myTeam();deployTeam=myTeam();
        if(isGuest())A.net.send('reqSnap',{});
        else if(isHost())broadcastSnap();
        syncEnemyMeshVisibility();
        syncHud();
      }));
    }
    netUnsubs.push(A.net.onPeers(()=>{if(isHost()){syncOnlinePlayersFromPeers();broadcastSnap()}syncHud()}));
    if(isHost()&&isOnline())syncOnlinePlayersFromPeers();
    if(isGuest())A.net.send('reqSnap',{});
  }
  function unwireNet(){netUnsubs.forEach(f=>{try{f()}catch(_){}});netUnsubs=[]}

    /* ─── Serbest Gezi (Test Sürüşü) ─── */
  function findWalkableNear(sx,sz){
    const N=A.getN();
    for(let rad=0;rad<N*0.45;rad+=1.5){
      for(let a=0;a<8;a++){
        const wx=A.clamp(sx+Math.cos(a*Math.PI/4)*rad,-N/2+3,N/2-3);
        const wz=A.clamp(sz+Math.sin(a*Math.PI/4)*rad,-N/2+3,N/2-3);
        const ti=getTerrainInfoAt(wx,wz);
        if(ti.walkable&&!ti.inWater&&isTankFootprintClear(wx,wz,0.42))return [wx,wz];
      }
    }
    return [0,0];
  }

  function startFreeRoam(typeId='orta'){
    freeRoam=true;phase='battle';winnerTeam='';pendingMoveClick=false;spotTimer=0;
    clear3D();ensureSceneRoot();buildMinimapBg(true);
    const startX=A.target?A.target.x:0,startZ=A.target?A.target.z:0;
    const [wx,wz]=findWalkableNear(startX,startZ);
    const t=spawnTank('blue',typeId,wx,wz,0);
    if(!t)return;
    selectedIds.clear();selectedIds.add(t.id);
    updateTankHpBar(t,true);
    updateAllSpotting();
    /* Doğrudan 3. şahıs sürüş kamerasına geç */
    if(A?.cam?.position?.clone&&A?.target?.clone){
      savedCam={pos:A.cam.position.clone(),target:A.target.clone(),fov:A.cam.fov||44};
    }
    driveTankId=t.id;
    sniperLevel=0;
    driveCamYaw=t.turretYaw||0;
    driveCamPitch=0.22;
    driveCamDist=8.8;
    lastDriveMouse=null;driveEdgeTurn=0;
    setDriveCursorHidden(true);
    try{if(A.view?.requestPointerLock)A.view.requestPointerLock()}catch(_){}
    syncHud();
    A.notify(`🧭 Serbest Gezi (${SPEC_BY_ID.get(typeId)?.isim}) — WASD: Sür · Fare: Kamera & Taret · Shift/Sağ Tık/Tekerlek: 2x/4x/8x Dürbün Zoom · Sol Tık/Boşluk: Ateş`);
  }

  function switchFreeRoamTank(typeId){
    if(!freeRoam)return;
    const cur=tanks.find(t=>t.team==='blue'&&t.alive);
    const px=cur?cur.x:(A.target?.x||0),pz=cur?cur.z:(A.target?.z||0);
    const pyaw=cur?cur.hullYaw:0,ptyaw=cur?cur.turretYaw:driveCamYaw;
    for(let i=tanks.length-1;i>=0;i--){
      if(tanks[i].team==='blue'){
        if(tanks[i].mesh&&rootGroup)rootGroup.remove(tanks[i].mesh.grp);
        tanks.splice(i,1);
      }
    }
    const [wx,wz]=getTerrainInfoAt(px,pz).walkable?[px,pz]:findWalkableNear(px,pz);
    const nt=spawnTank('blue',typeId,wx,wz,pyaw);
    if(!nt)return;
    nt.turretYaw=ptyaw;
    selectedIds.clear();selectedIds.add(nt.id);
    if(driveTankId)driveTankId=nt.id;
    updateTankHpBar(nt,true);
    updateAllSpotting();
    syncHud();
    A.notify(`🔄 Tank değiştirildi: ${SPEC_BY_ID.get(typeId)?.isim}`);
  }

  function spawnDummyTarget(){
    if(!freeRoam)return;
    const cur=tanks.find(t=>t.team==='blue'&&t.alive);
    const cx=cur?cur.x:0,cz=cur?cur.z:0;
    const ang=driveTankId?driveCamYaw:(cur?cur.turretYaw:0);
    const types=['tekerli','hafif','orta','agir'];
    const tid=types[(dummyCycle++)%types.length];
    const [tx,tz]=findWalkableNear(cx+Math.sin(ang)*13,cz+Math.cos(ang)*13);
    const dt=spawnTank('red',tid,tx,tz,ang+Math.PI);
    if(dt){
      dt.isDummy=true;dt.order='hold';
      updateAllSpotting();
      syncHud();
      A.notify(`🎯 Hedef tank yerleştirildi: ${SPEC_BY_ID.get(tid)?.isim} (Ön/yan/arka zırh ve kamuflaj testi yapabilirsin!)`);
    }
  }

  function repairFreeRoamTank(){
    if(!freeRoam)return;
      const cur=tanks.find(t=>t.team==='blue'&&t.alive);
    if(cur){
      cur.hp=cur.maxHp;cur.vy=0;cur.fallStartY=null;cur.waterTimer=0;
      cur.trackRepair=0;cur.engineRepair=0;cur.gunRepair=0;cur.gunDamaged=false;
      updateTankHpBar(cur,true);
      spawnExplosion(cur.x,cur.y+0.4,cur.z,0x4ee8a0,8,0.28);
      spawnFloatText(cur.x,cur.y+0.5,cur.z,'🔧 TAMİR EDİLDİ!','#4ee8a0');
      syncHud();
    }else{
      startFreeRoam('orta');
    }
  }

  /* ─── Harita Etkileşimi & Çok Oyunculu Savaş Başlatma ─── */
  function hostStartOnlineBattle(){
    if(!isHost())return;
    if(!isOnline()){beginBattle();return}
    syncOnlinePlayersFromPeers();
    ensureSceneRoot();
    const list=[...onlinePlayers.values()];
    const bluePlayers=list.filter(p=>p.team==='blue');
    const redPlayers=list.filter(p=>p.team==='red');
    const hasB=bluePlayers.length>0||tanks.some(t=>t.alive&&t.team==='blue');
    const hasR=redPlayers.length>0||tanks.some(t=>t.alive&&t.team==='red');
    if(!hasB||!hasR){
      A.notify('⚠️ Savaşı başlatmak için hem 🔵 Mavi hem 🔴 Kırmızı takımda en az 1 oyuncu olmalı!');
      return;
    }
    /* Haritaya henüz yerleşmeyen tüm oda oyuncularını takımlarının cephesine otomatik yerleştir */
    const N=A.getN();
    const placeUnplaced=(teamList,team)=>{
      const baseX=team==='blue'?-N*0.24:N*0.24;
      const spread=Math.min(7.5,Math.max(3.5,(N*0.42)/Math.max(1,teamList.length)));
      teamList.forEach((p,idx)=>{
        if(tanks.some(t=>t.alive&&t.ownerId===p.id))return;
        const fl=calcRosterTotals(p.roster).count>0?p.roster:{tekerli:0,hafif:0,orta:1,agir:0};
        p.roster=normRosterObj(fl);
        const targetZ=(idx-(teamList.length-1)*0.5)*spread;
        const [wx,wz]=findWalkableNear(baseX,targetZ);
        deployFleetAt(team,p.roster,wx,wz,p.id,p.name);
        p.placed=true;
      });
    };
    placeUnplaced(bluePlayers,'blue');
    placeUnplaced(redPlayers,'red');
    beginBattle();
  }

  function beginBattle(){
    freeRoam=false;
    if(!tanks.some(t=>t.team==='blue')||!tanks.some(t=>t.team==='red')){
      A.notify('Savaşı başlatmak için hem Mavi hem Kırmızı tank filosu haritaya yerleştirilmeli.');
      return;
    }
    resetMatchStats();
    remoteDrives.clear();
    matchStartTs=Date.now();matchEndTs=0;
    phase='battle';winnerTeam='';pendingMoveClick=false;spotTimer=0;
    lastKnownEnemies.clear();resetTeamSearchState();buildMinimapBg(true);
    if(markerMesh)markerMesh.visible=false;
    /* Oyuncunun kendi ilk tankını otomatik seç */
    const pid=myPeerId();
    const myFirst=isOnline()?(tanks.find(t=>t.alive&&t.ownerId===pid)||tanks.find(t=>t.alive&&t.team===myTeam())):tanks.find(t=>t.alive&&t.team==='blue');
    if(myFirst){selectedIds.clear();selectedIds.add(myFirst.id)}
    updateAllSpotting();
    syncHud();
    if(isOnline()&&isHost())broadcastSnap();
    A.notify('🔥 Tank Muharebesi başladı! Tank seçip emir ver ya da 🎮 Sür (K) ile doğrudan kullan!');
  }

  function pickTankAt(wx,wz){
    const mine=myTeam();
    let best=null,bestD=2.1;
    for(const t of tanks){
      if(!t.alive)continue;
      if(phase==='battle'&&t.team!==mine&&!revealAllEnemies){
        const seen=mine==='blue'?t.spottedByBlue:t.spottedByRed;
        if(!seen)continue;
      }
      const d=Math.hypot(t.x-wx,t.z-wz);
      if(d<bestD){bestD=d;best=t}
    }
    return best;
  }

  function issueOrderToSelected(order,goal=null,focusId=undefined){
    const pid=myPeerId();
    const ids=[...selectedIds].filter(id=>{
      const t=tanks.find(x=>x.id===id&&x.alive&&x.team===myTeam()&&(!isOnline()||!x.ownerId||x.ownerId===pid));
      return !!t;
    });
    if(!ids.length)return;
    if(isGuest()){
      A.net.send('cmd',{kind:'order',ids,order,goal,focusId});
      return;
    }
    ids.forEach(id=>{
      const t=tanks.find(x=>x.id===id);
      if(!t)return;
      t.order=order;
      t.searchState=null;
      t.path=null;
      t.repathTimer=0;
      t.stuckTimer=0;
      t.unstuckTimer=0;
      if(goal)t.goal={...goal};
      if(focusId!==undefined)t.focusTargetId=focusId;
    });
    if(goal&&markerMesh){
      markerMesh.position.set(goal.x,A.surfY(goal.x,goal.z)+0.1,goal.z);
      markerMesh.visible=true;
    }
    syncHud();
  }

  function onMapClick(e){
    const hit=A.pickHit?A.pickHit(e):null;
    if(!hit)return false;
    const wx=hit.x,wz=hit.z;

    if(phase==='deploy'){
      const ti=getTerrainInfoAt(wx,wz);
      if(!ti.walkable||ti.inWater){A.notify('Tank filosu suya yerleştirilemez — kara veya köprü üzerine tıkla.');return true}
      if(isGuest()){
        const myR=activeRosterForPrep();
        if(!calcRosterTotals(myR).count){A.notify('Önce Hazırlık ekranından en az 1 tank seç.');return true}
        const me=onlinePlayers.get(myPeerId());
        if(me)me.ready=false;
        A.net.send('cmd',{kind:'deploy',roster:{...myR},x:wx,z:wz});
        A.notify(`${myTeam()==='blue'?'🔵 Mavi':'🔴 Kırmızı'} tankların haritaya yerleştirildi! Konumu beğendiysen "✓ Hazırım"a bas.`);
        syncHud();
        return true;
      }
      if(isOnline()){
        syncOnlinePlayersFromPeers();
        const pid=myPeerId();
        const me=ensureOnlinePlayer(pid,myTeam());
        const myR=me?.roster||roster[myTeam()];
        const n=deployFleetAt(me.team,myR,wx,wz,pid,me.name);
        if(!n){A.notify('Önce Hazırlık ekranından en az 1 tank seç.');return true}
        me.placed=true;me.ready=false;
        syncEnemyMeshVisibility();
        broadcastSnap();
        A.notify(`${me.team==='blue'?'🔵':'🔴'} ${n} tankın yerleştirildi! Hazırsan "🔥 Savaşı Başlat" veya "✓ Hazırım"a bas.`);
        syncHud();
        return true;
      }
      const targetTeam=deployTeam;
      const n=deployTeamAt(targetTeam,wx,wz);
      if(!n){A.notify('Bu takım için önce Hazırlık ekranından tank seç.');return true}
      readyState[targetTeam]=true;
      if(targetTeam==='blue'&&!readyState.red){
        deployTeam='red';
        A.notify(`🔵 ${n} Mavi tank yerleştirildi! Şimdi 🔴 Kırmızı filo için haritaya tıkla.`);
      }else{
        A.notify(`${targetTeam==='blue'?'🔵 Mavi':'🔴 Kırmızı'} filo (${n} tank) yerleştirildi!`);
      }
      syncHud();
      return true;
    }

    if(phase==='battle'){
      /* Doğrudan sürüş modundaysa tıklama = nişangâhın baktığı yere ateş et! (Ctrl basılıyken serbest imleç -> ateş etme) */
      if(driveTankId){
        if(freeCursorHold)return true;
        if(isGuest()){
          A.net.send('cmd',{kind:'fire',tankId:driveTankId,x:aimWorld.x,z:aimWorld.z});
        }else{
          const dtTank=tanks.find(t=>t.id===driveTankId&&t.alive);
          if(dtTank)fireShell(dtTank,aimWorld.x,aimWorld.z);
        }
        return true;
      }
      if(pendingMoveClick&&selectedIds.size){
        pendingMoveClick=false;
        issueOrderToSelected('move',{x:wx,z:wz});
        syncHud();
        return true;
      }
      const clicked=pickTankAt(wx,wz);
      if(clicked){
        if(clicked.team===myTeam()){
          if(isOnline()&&clicked.ownerId&&clicked.ownerId!==myPeerId()){
            A.notify(`🤝 Bu tank takım arkadaşın ${clicked.ownerName||'Oyuncu'} kontrolünde.`);
            return true;
          }
          if(!e.shiftKey)selectedIds.clear();
          selectedIds.add(clicked.id);
          tanks.forEach(t=>updateTankHpBar(t));
          syncHud();
          return true;
        }else if(selectedIds.size){
          /* Düşman tanka tıkla -> seçili tanklar ona odaklansın! */
          issueOrderToSelected('attack',null,clicked.id);
          A.notify(`🎯 Seçili tanklar ${SPEC_BY_ID.get(clicked.typeId)?.isim} hedefine odaklandı!`);
          return true;
        }
      }
      selectedIds.clear();
      tanks.forEach(t=>updateTankHpBar(t));
      syncHud();
      return false;
    }
    return false;
  }

  function onRightClick(e){
    if(phase==='battle'&&driveTankId)return true; /* Sağ tık zoom downPointerFn içinde işlenir */
    if(phase!=='battle'||!selectedIds.size)return false;
    const hit=A.pickHit?A.pickHit(e):null;
    if(!hit)return false;
    const enemy=pickTankAt(hit.x,hit.z);
    if(enemy&&enemy.team!==myTeam()){
      issueOrderToSelected('attack',null,enemy.id);
      A.notify(`🎯 Odak ateş: ${SPEC_BY_ID.get(enemy.typeId)?.isim}`);
    }else{
      issueOrderToSelected('move',{x:hit.x,z:hit.z});
    }
    return true;
  }

  function onKeydown(k,e){
    const isFresh=!(e&&e.repeat)&&!keysDown.has(k);
    keysDown.add(k);
    if((phase==='battle'||phase==='deploy')&&k==='m'){
      if(minimapHidden){minimapHidden=false;minimapBig=false}
      else if(!minimapBig){minimapBig=true}
      else{minimapHidden=true}
      syncHud();
      return true;
    }
    if(phase!=='battle')return false;
    if(k==='k'){toggleDriveMode();return true}
    if((k==='shift'||k==='z')&&driveTankId){
      sniperLevel=sniperLevel>0?0:2;
      applyDriveFov();
      syncHud();
      return true;
    }
    if(k==='escape'&&driveTankId){exitDriveMode();return true}
    if(driveTankId&&isFresh){
      const nowMs=Date.now();
      if(k==='w'||k==='arrowup'){
        if(cruiseThrottle<0){
          cruiseThrottle=0;lastTapFwdTs=0;
          A.notify('⏹ Otomatik geri sürüş durduruldu.');
        }else if(nowMs-lastTapFwdTs<=380){
          cruiseThrottle=1;lastTapFwdTs=0;
          A.notify('🚀 Otomatik ileri sürüş aktif (durdurmak için S / ↓)');
        }else{
          lastTapFwdTs=nowMs;
        }
      }else if(k==='s'||k==='arrowdown'){
        if(cruiseThrottle>0){
          cruiseThrottle=0;lastTapBackTs=0;
          A.notify('⏹ Otomatik ileri sürüş durduruldu.');
        }else if(nowMs-lastTapBackTs<=380){
          cruiseThrottle=-1;lastTapBackTs=0;
          A.notify('🚀 Otomatik geri sürüş aktif (durdurmak için W / ↑)');
        }else{
          lastTapBackTs=nowMs;
        }
      }
    }
    if(driveTankId&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return true;
    return false;
  }

  function exitDriveMode(){
    if(!driveTankId)return;
    const prevT=tanks.find(t=>t.id===driveTankId);
    if(prevT?.mesh)prevT.mesh.grp.visible=true;
    driveTankId=null;
    A?.sfx?.stopLoop('tankEngine');
    sniperLevel=0;
    lockedTargetId=null;
    freeCursorHold=false;
    cruiseThrottle=0;lastTapFwdTs=0;lastTapBackTs=0;
    lastDriveMouse=null;driveEdgeTurn=0;
    setDriveCursorHidden(false);
    try{if(typeof document!=='undefined'&&document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}catch(_){}
    if(isGuest())A.net.send('cmd',{kind:'drive',tankId:null});
    if(savedCam&&A?.cam){
      if(savedCam.pos&&A.cam.position?.copy)A.cam.position.copy(savedCam.pos);
      if(savedCam.target&&A.target?.copy)A.target.copy(savedCam.target);
      applyDriveFov();
      if(typeof A.draw==='function')A.draw();
    }
    savedCam=null;
    tanks.forEach(t=>updateTankHpBar(t));
    syncHud();
  }

  function toggleDriveMode(){
    if(driveTankId){
      exitDriveMode();
    }else{
      const pid=myPeerId();
      const canDrive=t=>t&&t.alive&&t.team===myTeam()&&(!isOnline()||!t.ownerId||t.ownerId===pid);
      const first=[...selectedIds].map(id=>tanks.find(t=>t.id===id&&canDrive(t))).find(Boolean)
        ||tanks.find(t=>canDrive(t));
      if(!first){
        if(isOnline())A.notify('💀 Sürebileceğin canlı tankın kalmadı — savaşın bitmesini bekleyebilirsin.');
        return;
      }
      selectedIds.clear();selectedIds.add(first.id);
      if(A?.cam?.position?.clone&&A?.target?.clone){
        savedCam={pos:A.cam.position.clone(),target:A.target.clone(),fov:A.cam.fov||44};
      }
      driveTankId=first.id;
      sniperLevel=0;
      driveCamYaw=first.turretYaw||first.hullYaw||0;
      driveCamPitch=0.22;
      driveCamDist=8.8;
      lastDriveMouse=null;driveEdgeTurn=0;freeCursorHold=false;
      cruiseThrottle=0;lastTapFwdTs=0;lastTapBackTs=0;
      setDriveCursorHidden(true);
      try{if(A.view?.requestPointerLock)A.view.requestPointerLock()}catch(_){}
      A.notify(`🎮 Sürüş: ${SPEC_BY_ID.get(first.typeId)?.isim} — Fare: Kamera & Taret · Shift/Sağ Tık/Tekerlek: 2x/4x/8x Zoom · Sol Tık/Boşluk: Ateş · Ctrl: İmleci Göster · K/ESC: Çık`);
      tanks.forEach(t=>updateTankHpBar(t));
      syncHud();
    }
  }

  /* ─── HUD & Parametre JSON Diyaloğu ─── */
  function buildHud(){
    const host=A.hudHost;if(!host)return;

    const score=document.createElement('div');
    score.id='tankScore';score.className='gGlass';score.hidden=true;
    score.innerHTML=`
      <span class="tankTag blue" id="tankBlueCnt">🔵 0</span>
      <div id="tankBar"><div id="tankBlueFill" style="width:50%"></div><div id="tankRedFill" style="width:50%"></div></div>
      <span class="tankTag red" id="tankRedCnt">🔴 0</span>
      <button id="tankFogBtn" type="button" style="padding:2px 8px;font-size:11.5px" title="Savaş sisi: tespit edilmeyen düşmanları gizle veya gözlemci modunda göster">👁 Savaş Sisi</button>
      <button id="tankSpecsTopBtn" type="button" style="padding:2px 8px;font-size:11.5px">📊 Parametreler</button>
    `;
    host.appendChild(score);

    const prep=document.createElement('div');
    prep.id='tankPrepBox';prep.className='gGlass';
    prep.innerHTML=`
      <div class="tankHead">
        <strong style="font-family:Alegreya,Georgia,serif;font-size:17px;margin-right:auto">🛡️ Tank Savaşı — Filo Hazırlığı</strong>
        <button id="tankSpecsBtn" type="button" style="font-size:11.5px;padding:3px 8px">📊 JSON & Tablo</button>
      </div>
      <div id="tankOnlineLobby" hidden>
        <div class="tankHead" style="font-size:11.5px;justify-content:space-between">
          <b id="tankLobbyTitle">🌐 Oda Oyuncuları</b>
          <span class="mute" id="tankTeamCounts">🔵 0 · 🔴 0</span>
        </div>
        <div class="tankHead">
          <button id="tankJoinBlueBtn" type="button" style="flex:1;font-size:12px">🔵 Mavi Takıma Geç</button>
          <button id="tankJoinRedBtn" type="button" style="flex:1;font-size:12px">🔴 Kırmızı Takıma Geç</button>
        </div>
        <div id="tankPlayersList" class="tankPeerList"></div>
      </div>
      <div class="tankHead" id="tankOfflineTabs">
        <button id="tankTabBlue" type="button" class="on" style="flex:1">🔵 Mavi Tümen</button>
        <button id="tankTabRed" type="button" style="flex:1">🔴 Kırmızı Tümen</button>
      </div>
      <div class="tankHead" style="font-size:11.5px">
        <span class="mute">Bütçe:</span>
        <select id="tankBudgetSel" style="font-size:11.5px">
          <option value="1500">1500 (Sıkı)</option>
          <option value="2000" selected>2000 (Dengeli)</option>
          <option value="4000">4000 (Büyük)</option>
          <option value="0">Sınırsız</option>
        </select>
        <button id="tankPreSolo" type="button" style="font-size:11px;padding:2px 6px" title="1 Orta Tank (Bireysel)">1 Tank</button>
        <button id="tankPreRecon" type="button" style="font-size:11px;padding:2px 6px">Keşif</button>
        <button id="tankPreArm" type="button" style="font-size:11px;padding:2px 6px">Zırhlı</button>
        <button id="tankPreHvy" type="button" style="font-size:11px;padding:2px 6px">Ağır</button>
      </div>
      <div id="tankRosterList" style="display:flex;flex-direction:column;gap:5px"></div>
      <div id="tankTotalsBox" class="tankTotals"></div>
      <div id="tankNetNote" class="mute" style="font-size:11.5px;padding:5px 8px;border-radius:7px;background:var(--glass-btn)"></div>
      <div class="tankHead">
        <button id="tankToDeployBtn" type="button" class="on" style="flex:1;font-weight:700">📍 Haritaya Yerleştir</button>
        <button id="tankHostStartBtn" type="button" class="on" style="font-weight:700" hidden title="Oda sahibi olarak savaşı hemen başlat (yerleşmeyen oyuncular otomatik yerleştirilir)">🔥 Savaşı Başlat</button>
        <button id="tankQuickStartBtn" type="button" title="İki filoyu haritanın iki ucuna otomatik yerleştirip savaşı başlat">⚡ Hızlı Başlat</button>
      </div>
      <div class="tankHead">
        <button id="tankFreeRoamBtn" type="button" style="flex:1" title="Savaş olmadan haritada özgürce tank sür, arazi/yokuş/zırh/kamuflaj testi yap">🧭 Serbest Gezi (Test Sürüşü)</button>
      </div>
    `;
    host.appendChild(prep);

    const dep=document.createElement('div');
    dep.id='tankDeployBar';dep.className='gGlass';dep.hidden=true;
    dep.innerHTML=`
      <span id="tankDepInfo" style="font-size:12.5px;font-weight:600">Haritada kara veya köprüye tıkla</span>
      <button id="tankDepBlue" type="button" class="on">🔵 Mavi Yerleştir</button>
      <button id="tankDepRed" type="button">🔴 Kırmızı Yerleştir</button>
      <button id="tankReadyBtn" type="button" class="on" hidden>✓ Hazırım</button>
      <button id="tankStartBattleBtn" type="button" class="on">🔥 Savaşı Başlat</button>
      <button id="tankBackPrepBtn" type="button">← Hazırlık</button>
    `;
    host.appendChild(dep);

    const tele=document.createElement('div');
    tele.id='tankTelemetry';tele.className='gGlass';tele.hidden=true;
    host.appendChild(tele);

    const mmBox=document.createElement('div');
    mmBox.id='tankMinimapBox';mmBox.className='gGlass';mmBox.hidden=true;
    mmBox.innerHTML=`
      <div class="tankMmHead">
        <span style="margin-right:auto">🗺 Harita (M)</span>
        <button id="tankMmSizeBtn" type="button" title="Haritayı büyüt/küçült">⤢</button>
        <button id="tankMmHideBtn" type="button" title="Haritayı gizle (M)">×</button>
      </div>
      <canvas id="tankMinimapCanvas" width="192" height="192"></canvas>
      <div class="tankMmLeg">
        <span><b style="color:#38bdf8">●</b> Dost</span>
        <span><b style="color:#ef4444">●</b> Düşman</span>
        <span><b style="color:#f59e0b">?</b> Son yer</span>
      </div>
    `;
    host.appendChild(mmBox);

    const quick=document.createElement('div');
    quick.id='tankQuickBar';quick.className='gGlass';quick.hidden=true;
    quick.innerHTML=`
      <button id="tankQuickMenuBtn" type="button" class="on" title="Skor, komut ve telemetri menülerini gizle/göster">✕ Menü</button>
      <button id="tankQuickMapBtn" type="button" class="on" title="Mini haritayı gizle/göster (M)">🗺 Harita</button>
      <button id="tankQuickMobBtn" type="button" title="Dokunmatik mobil sürüş kontrollerini aç/kapat">🕹️ Mobil</button>
    `;
    host.appendChild(quick);

    const mob=document.createElement('div');
    mob.id='tankMobPad';mob.hidden=true;
    mob.innerHTML=`
      <div class="tankMobCol" id="tankMobDriveL">
        <div class="tankMobRow" style="justify-content:flex-start">
          <button id="tankMobTurL" type="button" class="tankMobBtn" title="Tareti sola çevir">⟲ Taret</button>
          <button id="tankMobTurR" type="button" class="tankMobBtn" title="Tareti sağa çevir">Taret ⟳</button>
        </div>
        <div class="tankMobGrid">
          <span></span><button id="tankMobFwd" type="button" class="tankMobBtn">▲</button><span></span>
          <button id="tankMobLeft" type="button" class="tankMobBtn">◀</button>
          <span></span>
          <button id="tankMobRight" type="button" class="tankMobBtn">▶</button>
          <span></span><button id="tankMobBack" type="button" class="tankMobBtn">▼</button><span></span>
        </div>
      </div>
      <div class="tankMobCol" style="align-items:flex-end">
        <div class="tankMobRow">
          <button id="tankMobZoomBtn" type="button" class="tankMobBtn" title="Dürbün Zoom">🔭</button>
          <button id="tankMobLockBtn" type="button" class="tankMobBtn" title="En yakın düşmana kilitle">🎯</button>
          <button id="tankMobDriveBtn" type="button" class="tankMobBtn" title="Tank sürüşüne gir / çık (K)">🎮 Sür</button>
        </div>
        <div class="tankMobRow">
          <button id="tankMobFireBtn" type="button" class="tankMobBtn fire">💥 ATEŞ</button>
        </div>
      </div>
    `;
    host.appendChild(mob);

    const cmd=document.createElement('div');
    cmd.id='tankCmdBar';cmd.className='gGlass';cmd.hidden=true;
    cmd.innerHTML=`
      <div id="tankSelInfo">Tank seçip emir ver · Sağ tık: Yönlendir / Odak ateş</div>
      <div class="tankCmdRow" id="tankBattleCmdRow">
        <div class="tankGrp">
          <button id="tankSelAllBtn" type="button">Tümü</button>
          <button id="tankSelWheelBtn" type="button">🛞 Tekerlekli</button>
          <button id="tankSelLightBtn" type="button">⚡ Hafif</button>
          <button id="tankSelMedBtn" type="button">🛡 Orta</button>
          <button id="tankSelHvyBtn" type="button">🔥 Ağır</button>
        </div>
        <div class="tankGrp">
          <button id="tankOrdMoveBtn" type="button">📍 Yönlendir</button>
          <button id="tankOrdAtkBtn" type="button">⚔ Saldır</button>
          <button id="tankOrdFlankBtn" type="button">🔄 Kanat Çevir</button>
          <button id="tankOrdHoldBtn" type="button">✋ Bekle</button>
          <button id="tankOrdRetBtn" type="button">🏃 Geri Çekil</button>
          <button id="tankDriveBtn" type="button" title="Seçili tankı WASD + Fare + Boşluk ile bizzat sür (K)">🎮 Sür (K)</button>
          <button id="tankResetBtn" type="button">🔄 Yeni</button>
        </div>
      </div>
      <div class="tankCmdRow" id="tankFreeCmdRow" hidden>
        <div class="tankGrp">
          <button id="tankFreeWheelBtn" type="button">🛞 Tekerlekli</button>
          <button id="tankFreeLightBtn" type="button">⚡ Hafif</button>
          <button id="tankFreeMedBtn" type="button">🛡 Orta</button>
          <button id="tankFreeHvyBtn" type="button">🔥 Ağır</button>
        </div>
        <div class="tankGrp">
          <button id="tankFreeDummyBtn" type="button" title="Önüne sabit hedef tank koy (zırh deliş/sekiş testi)">🎯 Hedef Tank Ekle</button>
          <button id="tankFreeRepairBtn" type="button">🔧 Tamir Et</button>
          <button id="tankFreeCamBtn" type="button" class="on">🎮 Sür / Kamera (K)</button>
          <button id="tankFreeExitBtn" type="button">← Hazırlık</button>
        </div>
      </div>
    `;
    host.appendChild(cmd);

    const ban=document.createElement('div');
    ban.id='tankBanner';ban.className='gGlass';ban.hidden=true;
    host.appendChild(ban);

    const ret=document.createElement('div');
    ret.id='tankReticle';ret.hidden=true;
    const tring=document.createElement('div');
    tring.id='tankTurretRing';tring.hidden=true;
    const scOv=document.createElement('div');
    scOv.id='tankScopeOverlay';scOv.hidden=true;
    const scInfo=document.createElement('div');
    scInfo.id='tankScopeInfo';scInfo.hidden=true;
    const lBox=document.createElement('div');
    lBox.id='tankLockBox';lBox.hidden=true;
    const dwarn=document.createElement('div');
    dwarn.id='tankDrownWarn';dwarn.hidden=true;
    const mwarn=document.createElement('div');
    mwarn.id='tankModWarn';mwarn.hidden=true;
    const fJoy=document.createElement('div');
    fJoy.id='tankFloatJoy';fJoy.hidden=true;
    fJoy.innerHTML='<div id="tankFloatJoyKnob"></div>';
    host.append(scOv,ret,tring,lBox,scInfo,dwarn,mwarn,fJoy);

    /* Parametre & JSON Düzenleyici Diyalog */
    const dlgHost=A.dlgHost||document.body;
    const dlg=document.createElement('dialog');
    dlg.id='tankJsonDlg';
    dlg.innerHTML=`
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <strong style="font-family:Alegreya,Georgia,serif;font-size:17px;margin-right:auto">📊 Tank Sınıfları — Teknik Parametreler & JSON</strong>
        <button id="tankDlgApplyBtn" type="button" class="on">✓ JSON Uygula</button>
        <button id="tankDlgCloseBtn" type="button">Kapat</button>
      </div>
      <div id="tankTblWrap" style="overflow-x:auto;margin-bottom:10px"></div>
      <small class="mute" style="display:block;margin-bottom:4px">Tüm maliyet, zırh, motor gücü, arazi sürtünme katsayısı, gövde/taret dönme hızı ve mermi (shell) parametrelerini aşağıdan canlı düzenleyebilirsin:</small>
      <textarea id="tankJsonArea" rows="13" style="width:100%;font-family:Consolas,monospace;font-size:11.5px;box-sizing:border-box"></textarea>
    `;
    dlgHost.appendChild(dlg);

    [score,prep,dep,tele,mmBox,quick,mob,cmd,ban].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));

    el('tankMmSizeBtn').onclick=()=>{minimapBig=!minimapBig;syncHud();renderMinimap()};
    if(el('tankMmHideBtn'))el('tankMmHideBtn').onclick=()=>{minimapHidden=true;syncHud()};
    el('tankQuickMenuBtn').onclick=()=>{menusVisible=!menusVisible;syncHud();renderTelemetry()};
    el('tankQuickMapBtn').onclick=()=>{minimapHidden=!minimapHidden;syncHud();if(!minimapHidden)renderMinimap()};
    el('tankQuickMobBtn').onclick=()=>{
      mobPadOn=!mobPadOn;
      mobJoy={pid:null,sx:0,sy:0,throttle:0,turn:0};
      if(el('tankFloatJoy'))el('tankFloatJoy').hidden=true;
      if(mobPadOn)A.notify('📱 Mobil Mod: Sol yarı sürükle=Sürüş Joystick · Sağ yarı sürükle=Taret · Çift Dokun=Dürbün · Uzun Bas=Kilitle');
      syncHud();
    };

    const bindHoldKey=(id,k)=>{
      const b=el(id);if(!b)return;
      const on=e=>{e.stopPropagation();if(e.preventDefault)e.preventDefault();keysDown.add(k)};
      const off=e=>{e.stopPropagation();keysDown.delete(k)};
      b.addEventListener('pointerdown',on);
      b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);
      b.addEventListener('pointerleave',off);
    };
    bindHoldKey('tankMobFwd','w');bindHoldKey('tankMobBack','s');
    bindHoldKey('tankMobLeft','a');bindHoldKey('tankMobRight','d');
    const bindTur=(id,dir)=>{
      const b=el(id);if(!b)return;
      const on=e=>{e.stopPropagation();if(e.preventDefault)e.preventDefault();mobTurretTurn=dir};
      const off=e=>{e.stopPropagation();if(mobTurretTurn===dir)mobTurretTurn=0};
      b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
    };
    bindTur('tankMobTurL',1);bindTur('tankMobTurR',-1);
    if(el('tankMobDriveBtn'))el('tankMobDriveBtn').onclick=toggleDriveMode;
    if(el('tankMobZoomBtn'))el('tankMobZoomBtn').onclick=()=>{
      if(!driveTankId)return;
      sniperLevel=(sniperLevel+1)%SNIPER_FOVS.length;
      applyDriveFov();syncHud();
    };
    if(el('tankMobLockBtn'))el('tankMobLockBtn').onclick=()=>{
      const dtTank=tanks.find(x=>x.id===driveTankId&&x.alive);
      if(!dtTank)return;
      const hitEnemy=findLockableEnemy(dtTank,null);
      if(hitEnemy&&hitEnemy.id!==lockedTargetId){
        lockedTargetId=hitEnemy.id;
        A.notify(`🔒 Hedefe kilitlenildi: ${SPEC_BY_ID.get(hitEnemy.typeId)?.isim}`);
      }else{
        lockedTargetId=null;
        if(el('tankLockBox'))el('tankLockBox').hidden=true;
      }
      syncHud();
    };
    if(el('tankMobFireBtn'))el('tankMobFireBtn').onclick=()=>{
      if(!driveTankId||phase!=='battle')return;
      const dtTank=tanks.find(x=>x.id===driveTankId&&x.alive);
      const effAim=dtTank?getEffectiveDriveAim(dtTank):aimWorld;
      if(isGuest())A.net.send('cmd',{kind:'fire',tankId:driveTankId,x:effAim.x,z:effAim.z,y:effAim.y??null});
      else if(dtTank)fireShell(dtTank,effAim.x,effAim.z,effAim.y??null);
    };
    const mmCv=el('tankMinimapCanvas');
    if(mmCv){
      mmCv.addEventListener('contextmenu',e=>e.preventDefault());
      mmCv.addEventListener('pointerdown',e=>{
        if(!mmCv.getBoundingClientRect)return;
        const r=mmCv.getBoundingClientRect();
        const nx=A.clamp((e.clientX-r.left)/Math.max(1,r.width),0,1);
        const nz=A.clamp((e.clientY-r.top)/Math.max(1,r.height),0,1);
        const N=A.getN();
        const wx=(nx-0.5)*N,wz=(nz-0.5)*N;
        if(e.button===2&&phase==='battle'&&selectedIds.size){
          issueOrderToSelected('move',{x:wx,z:wz});
          A.notify('📍 Tanklar haritada işaretlenen noktaya yönlendirildi!');
        }else if(e.button===0&&!driveTankId&&A.target){
          A.target.set(wx,A.surfY(wx,wz),wz);
          if(typeof A.draw==='function')A.draw();
        }
      });
    }

    const applyPreset=key=>{
      const pr=PRESETS[key];if(!pr)return;
      if(isOnline()){
        const r=activeRosterForPrep();
        Object.assign(r,pr.blue);
        if(isGuest())A.net.send('cmd',{kind:'setRoster',roster:{...r}});
        else{roster[myTeam()]={...r};broadcastSnap()}
      }else{
        roster.blue={...pr.blue};roster.red={...pr.red};
      }
      syncHud();
    };
    if(el('tankJoinBlueBtn'))el('tankJoinBlueBtn').onclick=()=>chooseOnlineTeam('blue');
    if(el('tankJoinRedBtn'))el('tankJoinRedBtn').onclick=()=>chooseOnlineTeam('red');
    if(el('tankHostStartBtn'))el('tankHostStartBtn').onclick=hostStartOnlineBattle;
    el('tankTabBlue').onclick=()=>{if(isOnline()){chooseOnlineTeam('blue');return}prepTeam='blue';syncHud()};
    el('tankTabRed').onclick=()=>{if(isOnline()){chooseOnlineTeam('red');return}prepTeam='red';syncHud()};
    el('tankBudgetSel').onchange=e=>{budgetLimit=Number(e.target.value)||0;syncHud()};
    if(el('tankPreSolo'))el('tankPreSolo').onclick=()=>applyPreset('solo');
    el('tankPreRecon').onclick=()=>applyPreset('recon');
    el('tankPreArm').onclick=()=>applyPreset('armored');
    el('tankPreHvy').onclick=()=>applyPreset('heavy');
    el('tankSpecsBtn').onclick=openSpecsDialog;
    el('tankSpecsTopBtn').onclick=openSpecsDialog;
    el('tankFogBtn').onclick=()=>{
      revealAllEnemies=!revealAllEnemies;
      syncEnemyMeshVisibility();
      syncHud();
      A.notify(revealAllEnemies?'👁 Gözlemci modu: Gizli düşman tankları da görünür (AI hâlâ yalnızca tespit ettiklerine ateş eder).':'🌫 Savaş Sisi etkin: Tepe, kaya veya çalı/ağaç arkası gizli düşmanlar görünmez.');
    };
    el('tankDlgCloseBtn').onclick=()=>dlg.close();
    el('tankDlgApplyBtn').onclick=()=>{
      try{
        const parsed=JSON.parse(el('tankJsonArea').value);
        if(!Array.isArray(parsed?.tanklar)||!parsed.tanklar.length)throw new Error('"tanklar" dizisi gerekli');
        TANK_DATA=parsed;rebuildSpecMap();renderSpecsTable();syncHud();
        A.notify('✓ Tank parametreleri güncellendi!');
      }catch(err){A.notify('JSON hatası: '+(err.message||err))}
    };

    el('tankToDeployBtn').onclick=()=>{
      const mine=myTeam();
      const myR=activeRosterForPrep();
      if(calcRosterTotals(myR).count<=0){A.notify('Önce en az 1 tank seç.');return}
      phase='deploy';deployTeam=mine;
      if(!isOnline()){
        readyState.blue=false;readyState.red=false;
        clear3D();
      }else{
        const me=onlinePlayers.get(myPeerId());
        if(me)me.ready=false;
      }
      ensureSceneRoot();
      syncEnemyMeshVisibility();
      syncHud();
      A.notify(mine==='red'
        ?'📍 🔴 Kırmızı takımın için haritada kara/köprü üzerine tıkla!'
        :'📍 🔵 Mavi takımın için haritada kara/köprü üzerine tıkla!');
    };
    el('tankQuickStartBtn').onclick=()=>{
      if(isOnline()){A.notify('Online modda her oyuncu kendi filosunu haritaya yerleştirir.');return}
      freeRoam=false;
      clear3D();ensureSceneRoot();
      const [bx,bz]=findWalkableNear(-A.getN()*0.24,0);
      const [rx,rz]=findWalkableNear(A.getN()*0.24,0);
      deployTeamAt('blue',bx,bz);
      deployTeamAt('red',rx,rz);
      readyState.blue=true;readyState.red=true;
      beginBattle();
    };
    el('tankFreeRoamBtn').onclick=()=>startFreeRoam('orta');
    el('tankFreeWheelBtn').onclick=()=>switchFreeRoamTank('tekerli');
    el('tankFreeLightBtn').onclick=()=>switchFreeRoamTank('hafif');
    el('tankFreeMedBtn').onclick=()=>switchFreeRoamTank('orta');
    el('tankFreeHvyBtn').onclick=()=>switchFreeRoamTank('agir');
    el('tankFreeDummyBtn').onclick=spawnDummyTarget;
    el('tankFreeRepairBtn').onclick=repairFreeRoamTank;
    el('tankFreeCamBtn').onclick=toggleDriveMode;
    el('tankFreeExitBtn').onclick=()=>{
      exitDriveMode();
      freeRoam=false;phase='prep';clear3D();syncHud();
    };
    el('tankDepBlue').onclick=()=>{if(isGuest())return;deployTeam='blue';syncHud()};
    el('tankDepRed').onclick=()=>{if(isOnline()&&isHost())return;deployTeam='red';syncHud()};
    el('tankReadyBtn').onclick=()=>{
      const mine=myTeam();
      const pid=myPeerId();
      const hasMine=tanks.some(t=>t.alive&&t.team===mine&&(!isOnline()||!t.ownerId||t.ownerId===pid));
      if(!hasMine){A.notify('Hazır olmadan önce haritada bir noktaya tıklayıp tanklarını yerleştir!');return}
      if(isGuest()){
        const me=onlinePlayers.get(pid);
        const nextReady=!(me?me.ready:readyState[mine]);
        if(me)me.ready=nextReady;
        A.net.send('cmd',{kind:'ready',ready:nextReady});
        A.notify(nextReady?'✓ Hazırsın — oda sahibi savaşı başlattığında (veya herkes hazır olduğunda) savaş başlar!':'Hazır iptal edildi — yeniden konumlandırabilirsin.');
        syncHud();
        return;
      }
      syncOnlinePlayersFromPeers();
      const me=ensureOnlinePlayer(pid,mine);
      if(me)me.ready=!me.ready;
      if(!checkAllOnlinePlayersReady()){
        broadcastSnap();
        syncHud();
      }
    };
    el('tankStartBattleBtn').onclick=()=>{
      if(isOnline())hostStartOnlineBattle();
      else beginBattle();
    };
    el('tankBackPrepBtn').onclick=()=>{
      phase='prep';
      if(!isOnline())clear3D();
      else{
        const me=onlinePlayers.get(myPeerId());
        if(me)me.ready=false;
        if(isGuest())A.net.send('cmd',{kind:'ready',ready:false});
        else broadcastSnap();
      }
      syncHud();
    };

    const isMineTank=t=>t.alive&&t.team===myTeam()&&(!isOnline()||!t.ownerId||t.ownerId===myPeerId());
    el('tankSelAllBtn').onclick=()=>{
      selectedIds.clear();tanks.forEach(t=>{if(isMineTank(t))selectedIds.add(t.id)});
      tanks.forEach(t=>updateTankHpBar(t));syncHud();
    };
    const selByType=tid=>{
      selectedIds.clear();tanks.forEach(t=>{if(isMineTank(t)&&t.typeId===tid)selectedIds.add(t.id)});
      tanks.forEach(t=>updateTankHpBar(t));syncHud();
    };
    el('tankSelWheelBtn').onclick=()=>selByType('tekerli');
    el('tankSelLightBtn').onclick=()=>selByType('hafif');
    el('tankSelMedBtn').onclick=()=>selByType('orta');
    el('tankSelHvyBtn').onclick=()=>selByType('agir');
    el('tankOrdMoveBtn').onclick=()=>{pendingMoveClick=!pendingMoveClick;syncHud();if(pendingMoveClick)A.notify('📍 Hedef noktaya tıkla!')};
    el('tankOrdAtkBtn').onclick=()=>issueOrderToSelected('attack');
    el('tankOrdFlankBtn').onclick=()=>issueOrderToSelected('flank');
    el('tankOrdHoldBtn').onclick=()=>issueOrderToSelected('hold');
    el('tankOrdRetBtn').onclick=()=>issueOrderToSelected('retreat');
    el('tankDriveBtn').onclick=toggleDriveMode;
    el('tankResetBtn').onclick=()=>{
      if(isGuest()){A.notify('Yeni savaşı oda sahibi başlatabilir.');return}
      exitDriveMode();
      phase='prep';readyState.blue=false;readyState.red=false;lastScoreboard=null;
      onlinePlayers.forEach(p=>{p.placed=false;p.ready=false});
      remoteDrives.clear();
      clear3D();
      if(isOnline())broadcastSnap();
      syncHud();
    };
  }

  function renderSpecsTable(){
    const wrap=el('tankTblWrap');if(!wrap)return;
    const rows=(TANK_DATA.tanklar||[]).map(t=>{
      const s=t.shell||{},z=t.zirh||{},m=t.maliyet||{},f=t.arazi_surtunme||{};
      return `<tr>
        <td><b>${TANK_ICON[t.id]||''} ${t.isim}</b></td>
        <td>💰${m.altin} ⚙${m.celik} ⛽${m.yakit}</td>
        <td>${t.can}</td>
        <td>${z.on}/${z.yan}/${z.arka} mm</td>
        <td>${t.motor_gucu} BG / ${t.agirlik}t</td>
        <td>${t.hiz}</td>
        <td>${t.govde_donme_hizi} / ${t.taret_donme_hizi}</td>
        <td>%${Math.round((t.isabet??0.90)*100)}</td>
        <td>${t.gorus_mesafesi||26} m / %${Math.round((t.kamuflaj||0)*100)}</td>
        <td>Yol:${f.yol} Çim:${f.cimen} Kum:${f.kum} Kaya:${f.kaya}</td>
        <td>Hız:${s.hiz} · Deliş:${s.delis_gucu}mm · Hasar:${s.hasar}</td>
      </tr>`;
    }).join('');
    wrap.innerHTML=`<table class="tankTbl"><thead><tr>
      <th>Sınıf</th><th>Maliyet</th><th>Can</th><th>Zırh (Ö/Y/A)</th><th>Motor / Ağırlık</th>
      <th>Maks Hız</th><th>Gövde/Taret Dön.</th><th>İsabet</th><th>Görüş / Kamuflaj</th><th>Arazi Sürtünme</th><th>Shell (Hız / Deliş / Hasar)</th>
    </tr></thead><tbody>${rows}</tbody></table>`;
  }

  function openSpecsDialog(){
    const dlg=el('tankJsonDlg');if(!dlg)return;
    renderSpecsTable();
    if(el('tankJsonArea'))el('tankJsonArea').value=JSON.stringify(TANK_DATA,null,2);
    if(!dlg.open)dlg.showModal();
  }

  function renderPrepList(){
    const host=el('tankRosterList');if(!host)return;
    host.textContent='';
    const curR=activeRosterForPrep();
    const curTotals=calcRosterTotals(curR);
    (TANK_DATA.tanklar||[]).forEach(sp=>{
      const n=curR?.[sp.id]||0;
      const unitCost=(sp.maliyet?.altin||0)+(sp.maliyet?.celik||0)+(sp.maliyet?.yakit||0);
      const row=document.createElement('div');row.className='tankRow';
      const meta=document.createElement('div');meta.className='tankMeta';
      meta.innerHTML=`<b>${TANK_ICON[sp.id]||''} ${sp.isim}</b>
        <small>💰${sp.maliyet.altin} · ⚙${sp.maliyet.celik} · ⛽${sp.maliyet.yakit} | ❤${sp.can} · 🛡${sp.zirh.on}/${sp.zirh.yan}/${sp.zirh.arka}mm</small>
        <small>⚡${sp.motor_gucu}BG · Hız ${sp.hiz} · 🎯%${Math.round((sp.isabet??0.90)*100)} · 👁${sp.gorus_mesafesi||26}m · 🌿%${Math.round((sp.kamuflaj||0)*100)} | Hasar ${sp.shell.hasar}</small>`;
      const step=document.createElement('div');step.className='tankStep';
      const minus=document.createElement('button');minus.type='button';minus.textContent='−';
      const cnt=document.createElement('span');cnt.textContent=String(n);
      const plus=document.createElement('button');plus.type='button';plus.textContent='+';
      const commitRoster=nextN=>{
        curR[sp.id]=nextN;
        if(isOnline()){
          if(isGuest())A.net.send('cmd',{kind:'setRoster',roster:{...curR}});
          else{roster[myTeam()]={...curR};broadcastSnap()}
        }
        syncHud();
      };
      minus.onclick=()=>commitRoster(Math.max(0,n-1));
      plus.onclick=()=>{
        if(budgetLimit>0&&curTotals.totalCost+unitCost>budgetLimit){A.notify('Bütçe sınırı doldu — bütçeyi yükseltebilirsin.');return}
        commitRoster(Math.min(12,n+1));
      };
      step.append(minus,cnt,plus);
      row.append(meta,step);
      host.appendChild(row);
    });
    const tot=el('tankTotalsBox');
    if(tot){
      const limTx=budgetLimit>0?` / ${budgetLimit}`:'';
      tot.innerHTML=`<span>Tank: <b>${curTotals.count}</b></span><span>💰 ${curTotals.altin}</span><span>⚙ ${curTotals.celik}</span><span>⛽ ${curTotals.yakit}</span><span>Toplam: <b>${curTotals.totalCost}${limTx}</b></span>`;
    }
  }

  function renderOnlineLobbyUI(){
    const box=el('tankOnlineLobby');if(!box)return;
    const onl=isOnline();
    box.hidden=!onl;
    if(!onl)return;
    if(isHost())syncOnlinePlayersFromPeers();
    const list=[...onlinePlayers.values()];
    const pid=myPeerId();
    const mine=myTeam();
    const bCnt=list.filter(p=>p.team==='blue').length;
    const rCnt=list.filter(p=>p.team==='red').length;
    if(el('tankLobbyTitle'))el('tankLobbyTitle').textContent=`🌐 Oda Oyuncuları (${list.length} kişi)`;
    if(el('tankTeamCounts'))el('tankTeamCounts').textContent=`🔵 ${bCnt} · 🔴 ${rCnt}`;
    if(el('tankJoinBlueBtn'))el('tankJoinBlueBtn').classList.toggle('on',mine==='blue');
    if(el('tankJoinRedBtn'))el('tankJoinRedBtn').classList.toggle('on',mine==='red');
    const plist=el('tankPlayersList');
    if(plist){
      plist.innerHTML=list.map(p=>{
        const cnt=calcRosterTotals(p.roster).count;
        const stBadge=p.ready?'✓ Hazır':(p.placed?'📍 Yerleşti':'Hazırlanıyor');
        const you=p.id===pid?' (Sen)':'';
        const crown=p.isHost?'👑 ':'';
        const tmIcon=p.team==='blue'?'🔵':'🔴';
        return `<div class="tankPeerRow ${p.team}">
          <span>${tmIcon}</span>
          <span class="nm">${crown}${escHtml(p.name)}${you}</span>
          <span class="mute">${cnt} tank</span>
          <span style="font-weight:600;color:${p.ready?'#4ee8a0':'var(--mute)'}">${stBadge}</span>
        </div>`;
      }).join('')||'<div class="mute" style="font-size:11.5px;padding:4px">Oda üyeleri senkronize ediliyor…</div>';
    }
  }

  function renderScoreboardBanner(){
    const ban=el('tankBanner');if(!ban)return;
    const sb=lastScoreboard||buildScoreboard();
    const msg=sb.winnerTeam==='blue'?'🏆 🔵 Mavi Takım Kazandı!':(sb.winnerTeam==='red'?'🏆 🔴 Kırmızı Takım Kazandı!':'⚔ Berabere!');
    const mm=String(Math.floor(sb.durSec/60)).padStart(2,'0');
    const ss=String(sb.durSec%60).padStart(2,'0');
    const pid=myPeerId();
    const rowsHtml=(sb.rows||[]).map((r,idx)=>{
      const isMvp=idx===0&&r.score>0;
      const isMe=sb.isOnline&&r.id===pid;
      const cls=[isMvp?'mvp':'',isMe?'me':''].filter(Boolean).join(' ');
      const tm=r.team==='blue'?'<span class="tankTag blue">🔵 Mavi</span>':'<span class="tankTag red">🔴 Kırmızı</span>';
      const st=r.alive>0?`<span style="color:#4ee8a0">🟢 ${r.alive}/${r.total}</span>`:`<span style="color:#f87171">💀 Elendi</span>`;
      const nm=`${isMvp?'🏆 ':''}${r.isHost?'👑 ':''}${escHtml(r.name)}${isMe?' (Sen)':''}`;
      return `<tr class="${cls}">
        <td><b>${idx+1}</b></td>
        <td><b>${nm}</b></td>
        <td>${tm}</td>
        <td class="num"><b>${r.kills}</b></td>
        <td class="num">${r.deaths}</td>
        <td class="num">${r.damage}</td>
        <td class="num">${r.hits}/${r.shots} (%${r.acc})</td>
        <td class="num">${r.ricochets}</td>
        <td>${st}</td>
        <td class="num"><b>${r.score}</b></td>
      </tr>`;
    }).join('');
    const actionHtml=isGuest()
      ?`<div class="mute" style="font-size:12.5px;font-family:system-ui,sans-serif">⏳ Oda sahibinin yeni maç başlatması bekleniyor…</div>`
      :`<button id="tankAgainBtn" type="button" class="on" style="font-size:13px;padding:6px 16px">🔄 Yeni Maç (Hazırlık)</button>`;
    ban.innerHTML=`
      <h2 style="margin:0 0 2px">${msg}</h2>
      <div class="mute" style="font-size:12px;font-family:system-ui,sans-serif">📊 Maç Sonu Skor Tablosu · ⏱ ${mm}:${ss}</div>
      <div class="tankSbSums">
        <span class="tankSbPill blue">🔵 Mavi: ${sb.blue.kills} İmha · ${sb.blue.damage} Hasar · ${sb.blue.alive}/${sb.blue.total} Hayatta</span>
        <span class="tankSbPill red">🔴 Kırmızı: ${sb.red.kills} İmha · ${sb.red.damage} Hasar · ${sb.red.alive}/${sb.red.total} Hayatta</span>
      </div>
      <div class="tankSbWrap">
        <table class="tankSbTbl">
          <thead><tr>
            <th>#</th><th>${sb.isOnline?'Oyuncu':'Birim'}</th><th>Takım</th>
            <th class="num">İmha</th><th class="num">Kayıp</th><th class="num">Hasar</th>
            <th class="num">İsabet</th><th class="num">Sektirme</th><th>Durum</th><th class="num">Puan</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${actionHtml}
    `;
    if(el('tankAgainBtn'))el('tankAgainBtn').onclick=()=>{
      if(isGuest()){A.notify('Yeni savaşı oda sahibi başlatabilir.');return}
      exitDriveMode();
      phase='prep';readyState.blue=false;readyState.red=false;lastScoreboard=null;
      onlinePlayers.forEach(p=>{p.placed=false;p.ready=false});
      remoteDrives.clear();
      clear3D();
      if(isOnline())broadcastSnap();
      syncHud();
    };
  }

  function renderTelemetry(){
    const box=el('tankTelemetry');
    const dw=el('tankDrownWarn');
    const mw=el('tankModWarn');
    const activeId=driveTankId||[...selectedIds][0];
    const t=activeId?tanks.find(x=>x.id===activeId&&x.alive):null;
    if(!t||phase!=='battle'){
      if(box)box.hidden=true;
      if(dw)dw.hidden=true;
      if(mw)mw.hidden=true;
      return;
    }
    if(dw){
      if(t.waterTimer>0.05){
        const rem=Math.max(0,DROWN_LIMIT-t.waterTimer);
        dw.hidden=false;
        dw.classList.toggle('crit',rem<=4.0);
        dw.textContent=`🌊 SU ALTINDA! Mürettebat boğuluyor: ${rem.toFixed(1)} sn — Karaya çık!`;
      }else{
        dw.hidden=true;
      }
    }
    const modParts=[];
    if(t.trackRepair>0.02)modParts.push(`${t.typeId==='tekerli'?'🛞 Tekerlek':'⚙ Palet'} tamiri: ${t.trackRepair.toFixed(1)}s (Hareketsiz)`);
    if(t.engineRepair>0.02)modParts.push(`🔥 Motor tamiri: ${t.engineRepair.toFixed(1)}s (Hareketsiz)`);
    if(t.gunRepair>0.02)modParts.push(`💥 Top tamiri: ${t.gunRepair.toFixed(1)}s (Ateş yok)`);
    else if(t.gunDamaged)modParts.push(`⚠ Top Hasarlı (İsabet ↓)`);
    if(mw){
      if(modParts.length){mw.hidden=false;mw.textContent=modParts.join(' · ')}
      else mw.hidden=true;
    }
    if(!box)return;
    if(!menusVisible){box.hidden=true;return}
    const sp=SPEC_BY_ID.get(t.typeId);if(!sp){box.hidden=true;return}
    box.hidden=false;
    const relPct=sp.dolum_suresi?Math.round((1-t.reload/sp.dolum_suresi)*100):100;
    const baseCamoPct=Math.round((sp.kamuflaj||0)*100);
    const effCamoPct=Math.round((t.effCamo??sp.kamuflaj??0)*100);
    const spottedByEnemy=t.team==='blue'?t.spottedByRed:t.spottedByBlue;
    const waterRow=t.waterTimer>0.05?`<span>Su / Oksijen</span><b style="color:#38bdf8">🌊 ${Math.max(0,DROWN_LIMIT-t.waterTimer).toFixed(1)} sn</b>`:'';
    const aiRow=driveTankId!==t.id&&t.aiStatus?`<span>Bot Görevi</span><b style="color:#fde68a">${escHtml(t.aiStatus)}</b>`:'';
    const modSummary=modParts.length?modParts.join(' · '):'🟢 Sağlam';
    box.innerHTML=`
      <strong style="font-size:13px">${TANK_ICON[t.typeId]||''} ${sp.isim} ${driveTankId===t.id?'(🎮 SÜRÜŞTE)':''}</strong>
      <div class="tankStatGrid">
        <span>Can (HP)</span><b>${Math.round(t.hp)} / ${t.maxHp}</b>
        ${aiRow}
        ${waterRow}
        <span>Modüller</span><b style="color:${modParts.length?'#fbbf24':'#4ee8a0'}">${modSummary}</b>
        <span>Zırh (Ön/Yan/Arka)</span><b>${sp.zirh.on}/${sp.zirh.yan}/${sp.zirh.arka} mm</b>
        <span>Görüş Mesafesi</span><b>👁 ${sp.gorus_mesafesi||26} m</b>
        <span>Kamuflaj (Etkin)</span><b>%${baseCamoPct} → %${effCamoPct} (${t.coverLabel||'Açık'})</b>
        <span>Düşman Görüşü</span><b>${spottedByEnemy?'🔴 TESPİT EDİLDİ':'🟢 GİZLİ'}</b>
        <span>Anlık / Maks Hız</span><b>${Math.abs(t.speed).toFixed(1)} / ${sp.hiz}</b>
        <span>Motor / Ağırlık</span><b>${sp.motor_gucu} BG / ${sp.agirlik}t</b>
        <span>Zemin / Sürtünme</span><b>${TERR_LABELS[t.terrKey]||t.terrKey} (${t.curFriction.toFixed(2)})</b>
        <span>Gövde / Taret Dön.</span><b>${sp.govde_donme_hizi} / ${sp.taret_donme_hizi} rad/s</b>
        <span>Shell (Hız/Deliş/Hasar)</span><b>${sp.shell.hiz} / ${sp.shell.delis_gucu}mm / ${sp.shell.hasar}</b>
        <span>Top İsabeti</span><b>🎯 %${Math.round((sp.isabet??0.90)*100)}${t.gunDamaged?' (Hasarlı ↓)':''}</b>
        <span>Namlu Dolum</span><b>${t.reload<=0.02?'🟢 HAZIR':`⏳ ${t.reload.toFixed(1)}s (%${relPct})`}</b>
      </div>
    `;
  }

  function syncHud(){
    if(!mounted)return;
    if(el('tankPrepBox'))el('tankPrepBox').hidden=phase!=='prep';
    if(el('tankDeployBar'))el('tankDeployBar').hidden=phase!=='deploy';
    if(el('tankScore'))el('tankScore').hidden=phase==='prep'||!menusVisible;
    if(el('tankCmdBar'))el('tankCmdBar').hidden=phase!=='battle'||!menusVisible;
    if(el('tankQuickBar'))el('tankQuickBar').hidden=phase==='prep';
    if(el('tankQuickMenuBtn')){
      el('tankQuickMenuBtn').classList.toggle('on',menusVisible);
      el('tankQuickMenuBtn').textContent=menusVisible?'✕ Menü':'☰ Menü';
    }
    if(el('tankQuickMapBtn')){
      el('tankQuickMapBtn').classList.toggle('on',!minimapHidden);
      el('tankQuickMapBtn').textContent=minimapHidden?'🗺+ Harita':'🗺 Harita';
    }
    if(el('tankQuickMobBtn'))el('tankQuickMobBtn').classList.toggle('on',mobPadOn);
    if(el('tankMobPad')){
      const showMob=phase==='battle'&&mobPadOn;
      el('tankMobPad').hidden=!showMob;
      if(el('tankMobDriveL'))el('tankMobDriveL').hidden=!driveTankId;
      if(el('tankMobFireBtn'))el('tankMobFireBtn').hidden=!driveTankId;
      if(el('tankMobZoomBtn'))el('tankMobZoomBtn').hidden=!driveTankId;
      if(el('tankMobLockBtn'))el('tankMobLockBtn').hidden=!driveTankId;
      if(el('tankMobDriveBtn'))el('tankMobDriveBtn').textContent=driveTankId?'🚪 Çık':'🎮 Sür';
    }
    if(el('tankBanner'))el('tankBanner').hidden=phase!=='over';
    if(el('tankReticle'))el('tankReticle').hidden=!(phase==='battle'&&driveTankId);
    if(el('tankTurretRing')&&!(phase==='battle'&&driveTankId))el('tankTurretRing').hidden=true;
    if(el('tankScopeOverlay'))el('tankScopeOverlay').hidden=!(phase==='battle'&&driveTankId&&sniperLevel>0);
    if(el('tankScopeInfo')&&!(phase==='battle'&&driveTankId))el('tankScopeInfo').hidden=true;
    if(el('tankLockBox')&&!(phase==='battle'&&driveTankId&&lockedTargetId))el('tankLockBox').hidden=true;
    if(el('tankDrownWarn')&&phase!=='battle')el('tankDrownWarn').hidden=true;
    if(el('tankModWarn')&&phase!=='battle')el('tankModWarn').hidden=true;
    if(el('tankMinimapBox')){
      const showMm=(phase==='deploy'||phase==='battle'||phase==='over')&&!minimapHidden;
      el('tankMinimapBox').hidden=!showMm;
      el('tankMinimapBox').classList.toggle('big',minimapBig);
      if(showMm)renderMinimap();
    }
    if(el('tankTelemetry')&&phase!=='battle')el('tankTelemetry').hidden=true;

    if(phase==='prep'){
      const onl=isOnline();
      if(onl)prepTeam=myTeam();
      if(el('tankOfflineTabs'))el('tankOfflineTabs').hidden=onl;
      if(el('tankTabBlue')){el('tankTabBlue').classList.toggle('on',prepTeam==='blue');el('tankTabBlue').hidden=onl||isGuest()}
      if(el('tankTabRed')){el('tankTabRed').classList.toggle('on',prepTeam==='red');el('tankTabRed').hidden=onl}
      if(el('tankHostStartBtn'))el('tankHostStartBtn').hidden=!(onl&&isHost());
      if(el('tankQuickStartBtn'))el('tankQuickStartBtn').hidden=onl;
      if(el('tankFreeRoamBtn'))el('tankFreeRoamBtn').hidden=onl;
      renderOnlineLobbyUI();
      if(el('tankNetNote')){
        if(onl){
          const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
          const roleTxt=isHost()?'👑 Oda Sahibi':'Oyuncu';
          el('tankNetNote').textContent=`🟢 Online Oda (${A.net.roomCode()}) · ${roleTxt} · Takımın: ${myTeam()==='blue'?'🔵 Mavi':'🔴 Kırmızı'} · ${peers.length} oyuncu bağlı`;
        }else{
          el('tankNetNote').textContent='💡 Tek oyunculu mod (Mavi vs Kırmızı). Arkadaşlarınla oynamak için 🌐 Online odasına gir!';
        }
      }
      renderPrepList();
    }
    if(phase==='deploy'){
      const onl=isOnline();
      const mine=myTeam();
      const pid=myPeerId();
      if(onl)deployTeam=mine;
      const list=[...onlinePlayers.values()];
      const me=onlinePlayers.get(pid);
      if(el('tankDepBlue')){el('tankDepBlue').classList.toggle('on',deployTeam==='blue');el('tankDepBlue').hidden=onl}
      if(el('tankDepRed')){el('tankDepRed').classList.toggle('on',deployTeam==='red');el('tankDepRed').hidden=onl}
      if(el('tankReadyBtn')){
        el('tankReadyBtn').hidden=!onl;
        const myReady=!!(me?me.ready:readyState[mine]);
        el('tankReadyBtn').textContent=myReady?'✓ Hazırsın (İptal)':'✓ Hazırım';
        el('tankReadyBtn').classList.toggle('on',!myReady);
      }
      if(el('tankStartBattleBtn'))el('tankStartBattleBtn').hidden=isGuest();
      if(el('tankDepInfo')){
        if(onl){
          const rdyCnt=list.filter(p=>p.ready).length;
          const plcCnt=list.filter(p=>p.placed||tanks.some(t=>t.alive&&t.ownerId===p.id)).length;
          el('tankDepInfo').textContent=`${mine==='blue'?'🔵 Mavi':'🔴 Kırmızı'} konumlandırma · ${plcCnt}/${Math.max(1,list.length)} yerleşti · ${rdyCnt}/${Math.max(1,list.length)} hazır`;
        }else{
          el('tankDepInfo').textContent=`${deployTeam==='blue'?'🔵 Mavi':'🔴 Kırmızı'} filo için haritada kara veya köprüye tıkla`;
        }
      }
    }
    if(phase==='battle'||phase==='over'){
      const bN=tanks.filter(t=>t.alive&&t.team==='blue').length;
      const rN=tanks.filter(t=>t.alive&&t.team==='red').length;
      const tot=Math.max(1,bN+rN);
      if(el('tankBlueCnt'))el('tankBlueCnt').textContent=`🔵 ${bN}`;
      if(el('tankRedCnt'))el('tankRedCnt').textContent=`🔴 ${rN}`;
      if(el('tankBlueFill'))el('tankBlueFill').style.width=`${(bN/tot)*100}%`;
      if(el('tankRedFill'))el('tankRedFill').style.width=`${(rN/tot)*100}%`;
      if(el('tankOrdMoveBtn'))el('tankOrdMoveBtn').classList.toggle('on',pendingMoveClick);
      if(el('tankDriveBtn'))el('tankDriveBtn').classList.toggle('on',!!driveTankId);
      if(el('tankBattleCmdRow'))el('tankBattleCmdRow').hidden=freeRoam;
      if(el('tankFreeCmdRow'))el('tankFreeCmdRow').hidden=!freeRoam;
      if(freeRoam){
        const myT=tanks.find(t=>t.team==='blue'&&t.alive);
        if(el('tankFreeWheelBtn'))el('tankFreeWheelBtn').classList.toggle('on',myT?.typeId==='tekerli');
        if(el('tankFreeLightBtn'))el('tankFreeLightBtn').classList.toggle('on',myT?.typeId==='hafif');
        if(el('tankFreeMedBtn'))el('tankFreeMedBtn').classList.toggle('on',myT?.typeId==='orta');
        if(el('tankFreeHvyBtn'))el('tankFreeHvyBtn').classList.toggle('on',myT?.typeId==='agir');
        if(el('tankFreeCamBtn'))el('tankFreeCamBtn').classList.toggle('on',!!driveTankId);
      }
      if(el('tankFogBtn')){
        el('tankFogBtn').classList.toggle('on',revealAllEnemies);
        el('tankFogBtn').textContent=revealAllEnemies?'👁 Gözlemci: Açık':'🌫 Savaş Sisi';
      }
      if(el('tankSelInfo')){
        el('tankSelInfo').textContent=freeRoam
          ?(driveTankId?'🧭 SERBEST GEZİ — WASD: Sür · Fare: Kamera & Taret · Sol Tık/Boşluk: Ateş · Ctrl (basılı): İmleç · K/ESC: Serbest Kamera':'🧭 SERBEST GEZİ — Tankı sürmek için K tuşuna bas veya yukarıdan tank değiştir')
          :(driveTankId
            ?'🎮 DOĞRUDAN SÜRÜŞ — WASD: Hareket · Fare: Taret · Boşluk/Tıkla: Ateş · Ctrl (basılı): İmleç · K/ESC: Çık'
            :(selectedIds.size?`${selectedIds.size} tank seçili — Emir ver, sağ tıkla yönlendir veya 🎮 Sür (K)`:'Tank seçip emir ver · Sağ tık: Yönlendir / Odak ateş'));
      }
      renderTelemetry();
    }
    if(phase==='over'&&el('tankBanner')){
      renderScoreboardBanner();
    }
  }

  /* ─── HaritaMods Kaydı ─── */
  HaritaMods.register({
    id:'tankwar',
    name:'Tank Savaşı',
    icon:'🛡️',
    version:'1.0',
    description:'Tekerlekli/Hafif/Orta/Ağır tank sınıfları, ön/yan/arka zırh delişi, isabet, arazi sürtünmesi, motor gücü, bağımsız taret ve doğrudan sürüş.',
    styles:TANK_CSS,
    mount(api){
      A=api;mounted=true;phase='prep';
      mobPadOn=isTouchDevice();menusVisible=!mobPadOn;mobTurretTurn=0;
      buildHud();
      wireNet();
      syncHud();
      movePointerFn=e=>{
        if(!mounted||!driveTankId||phase!=='battle'||freeCursorHold)return;
        if(mobPadOn){
          const pid=e.pointerId??0;
          if(mobJoy.pid===pid){
            const dx=e.clientX-mobJoy.sx,dy=e.clientY-mobJoy.sy;
            const maxR=44;
            const d=Math.hypot(dx,dy);
            const k=d>maxR?maxR/d:1;
            const cx=dx*k,cy=dy*k;
            mobJoy.throttle=Math.abs(cy)>6?A.clamp(-cy/maxR,-1,1):0;
            mobJoy.turn=Math.abs(cx)>6?A.clamp(-cx/maxR,-1,1):0;
            const knob=el('tankFloatJoyKnob');
            if(knob)knob.style.transform=`translate(calc(-50% + ${cx.toFixed(1)}px), calc(-50% + ${cy.toFixed(1)}px))`;
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
          if(mobAim.pid===pid){
            const dx=e.clientX-mobAim.lx,dy=e.clientY-mobAim.ly;
            mobAim.lx=e.clientX;mobAim.ly=e.clientY;
            if(Math.hypot(e.clientX-mobAim.sx,e.clientY-mobAim.sy)>8){
              mobAim.moved=true;
              if(mobAim.longTimer){clearTimeout(mobAim.longTimer);mobAim.longTimer=0}
            }
            const sensScale=sniperLevel>0?(SNIPER_FOVS[sniperLevel]/44):1;
            driveCamYaw-=dx*0.0068*sensScale;
            driveCamPitch=A.clamp(driveCamPitch+dy*0.0046*sensScale,0.02,0.82);
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
          return;
        }
        const sensScale=sniperLevel>0?(SNIPER_FOVS[sniperLevel]/44):1;
        if(e.movementX!=null&&typeof document!=='undefined'&&document.pointerLockElement===A.view){
          driveCamYaw-=e.movementX*0.0042*sensScale;
          driveCamPitch=A.clamp(driveCamPitch+e.movementY*0.0032*sensScale,0.02,0.82);
          driveEdgeTurn=0;
        }else if(e.clientX!=null){
          if(lastDriveMouse){
            const dx=e.clientX-lastDriveMouse.x;
            const dy=e.clientY-lastDriveMouse.y;
            driveCamYaw-=dx*0.0058*sensScale;
            driveCamPitch=A.clamp(driveCamPitch+dy*0.0040*sensScale,0.02,0.82);
          }
          lastDriveMouse={x:e.clientX,y:e.clientY};
          if(A.view?.getBoundingClientRect){
            const r=A.view.getBoundingClientRect();
            const nx=(e.clientX-r.left)/Math.max(1,r.width);
            if(nx<0.09)driveEdgeTurn=-(0.09-nx)/0.09;
            else if(nx>0.91)driveEdgeTurn=(nx-0.91)/0.09;
            else driveEdgeTurn=0;
          }
        }
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };
      downPointerFn=e=>{
        if(!mounted||!driveTankId||phase!=='battle'||freeCursorHold)return;
        if(mobPadOn){
          const pid=e.pointerId??0;
          const r=A.view?.getBoundingClientRect?A.view.getBoundingClientRect():{left:0,top:0,width:1000,height:600};
          const relX=(e.clientX??0)-r.left;
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          if(e.preventDefault)e.preventDefault();
          if(relX<r.width*0.48&&mobJoy.pid==null){
            /* Sol yarı -> Yüzen Sürüş Joystick'i! */
            mobJoy={pid,sx:e.clientX,sy:e.clientY,throttle:0,turn:0};
            const fj=el('tankFloatJoy'),knob=el('tankFloatJoyKnob');
            if(fj){fj.style.left=relX+'px';fj.style.top=((e.clientY??0)-r.top)+'px';fj.hidden=false}
            if(knob)knob.style.transform='translate(-50%,-50%)';
          }else if(mobAim.pid==null){
            /* Sağ yarı -> Taret Nişan + Uzun Bas Hedef Kilidi + Çift Dokunuş Dürbün! */
            mobAim={pid,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,longTimer:0,longFired:false};
            if(typeof setTimeout==='function'){
              mobAim.longTimer=setTimeout(()=>{
                mobAim.longTimer=0;
                if(!mounted||mobAim.pid!==pid||mobAim.moved)return;
                mobAim.longFired=true;
                el('tankMobLockBtn')?.onclick?.();
              },420);
            }
          }
          return;
        }
        if(e.button===0){
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          if(e.preventDefault)e.preventDefault();
          try{if(A.view?.requestPointerLock&&document.pointerLockElement!==A.view)A.view.requestPointerLock()}catch(_){}
          const dtTank=tanks.find(t=>t.id===driveTankId&&t.alive);
          const effAim=dtTank?getEffectiveDriveAim(dtTank):aimWorld;
          if(isGuest()){
            A.net.send('cmd',{kind:'fire',tankId:driveTankId,x:effAim.x,z:effAim.z,y:effAim.y??null});
          }else if(dtTank){
            fireShell(dtTank,effAim.x,effAim.z,effAim.y??null);
          }
        }else if(e.button===2){
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          if(e.preventDefault)e.preventDefault();
          const dtTank=tanks.find(t=>t.id===driveTankId&&t.alive);
          const hitEnemy=findLockableEnemy(dtTank,e);
          if(hitEnemy&&hitEnemy.id!==lockedTargetId){
            lockedTargetId=hitEnemy.id;
            A.notify(`🔒 Hedefe kilitlenildi: ${SPEC_BY_ID.get(hitEnemy.typeId)?.isim} — Taret otomatik takip edecek! (Kilidi açmak için tekrar sağ tık)`);
          }else if(lockedTargetId){
            lockedTargetId=null;
            if(el('tankLockBox'))el('tankLockBox').hidden=true;
            A.notify('🔓 Hedef kilidi açıldı.');
          }else{
            sniperLevel=sniperLevel>0?0:2;
            applyDriveFov();
          }
          syncHud();
        }
      };
      upPointerFn=e=>{
        if(!mounted||!mobPadOn)return;
        const pid=e.pointerId??0;
        if(mobJoy.pid===pid){
          mobJoy={pid:null,sx:0,sy:0,throttle:0,turn:0};
          if(el('tankFloatJoy'))el('tankFloatJoy').hidden=true;
        }
        if(mobAim.pid===pid){
          if(mobAim.longTimer){clearTimeout(mobAim.longTimer);mobAim.longTimer=0}
          const wasTap=!mobAim.moved&&!mobAim.longFired;
          mobAim.pid=null;
          if(wasTap&&driveTankId&&phase==='battle'){
            const nowMs=Date.now();
            if(nowMs-lastRightTapMs<320){
              /* Sağ yarıda Çift Dokunuş -> Dürbün Zoom döngüsü! */
              lastRightTapMs=0;
              el('tankMobZoomBtn')?.onclick?.();
            }else{
              lastRightTapMs=nowMs;
            }
          }
        }
      };
      wheelDriveFn=e=>{
        if(!mounted||!driveTankId||phase!=='battle')return;
        if(e.deltaY<0){
          /* İleri kaydır -> yakınlaş -> Dürbün Zoom 2x -> 4x -> 8x! */
          if(sniperLevel>0){
            sniperLevel=Math.min(3,sniperLevel+1);
          }else if(driveCamDist<=5.2){
            sniperLevel=1;
          }else{
            driveCamDist=Math.max(4.6,driveCamDist-1.4);
          }
        }else if(e.deltaY>0){
          /* Geri kaydır -> 8x -> 4x -> 2x -> 3. şahıs uzaklaş */
          if(sniperLevel>0){
            sniperLevel=Math.max(0,sniperLevel-1);
            if(sniperLevel===0)driveCamDist=6.2;
          }else{
            driveCamDist=Math.min(18,driveCamDist+1.4);
          }
        }
        applyDriveFov();
        syncHud();
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
        if(e.preventDefault)e.preventDefault();
      };
      keyDownCtrlFn=e=>{
        if(!mounted||!driveTankId||phase!=='battle')return;
        if((e.key==='Control'||e.ctrlKey)&&!freeCursorHold){
          freeCursorHold=true;
          lastDriveMouse=null;driveEdgeTurn=0;
          setDriveCursorHidden(false);
          try{if(typeof document!=='undefined'&&document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}catch(_){}
        }
      };
      keyUpFn=e=>{
        const k=(e.key||'').toLowerCase();
        keysDown.delete(k);
        if((k==='control'||!e.ctrlKey)&&freeCursorHold){
          freeCursorHold=false;
          lastDriveMouse=null;driveEdgeTurn=0;
          if(mounted&&driveTankId&&phase==='battle')setDriveCursorHidden(true);
        }
      };
      blurFn=()=>{
        keysDown.clear();
        cruiseThrottle=0;lastTapFwdTs=0;lastTapBackTs=0;
        if(freeCursorHold){
          freeCursorHold=false;
          lastDriveMouse=null;driveEdgeTurn=0;
          if(mounted&&driveTankId&&phase==='battle')setDriveCursorHidden(true);
        }
      };
      if(A.view&&A.view.addEventListener){
        A.view.addEventListener('pointermove',movePointerFn,true);
        A.view.addEventListener('pointerdown',downPointerFn,true);
        A.view.addEventListener('pointerup',upPointerFn,true);
        A.view.addEventListener('pointercancel',upPointerFn,true);
        A.view.addEventListener('wheel',wheelDriveFn,{capture:true,passive:false});
      }
      if(typeof addEventListener==='function'){
        addEventListener('keydown',keyDownCtrlFn,true);
        addEventListener('keyup',keyUpFn,true);
        addEventListener('blur',blurFn);
      }
      lastTs=0;
      rafId=requestAnimationFrame(stepLoop);
      A.notify('🛡️ Tank Savaşı Modu hazır — filonu seç, "⚡ Hızlı Başlat" veya "📍 Haritaya Yerleştir"e bas!');
    },
    unmount(){
      mounted=false;
      if(rafId){cancelAnimationFrame(rafId);rafId=0}
      if(mobAim.longTimer){clearTimeout(mobAim.longTimer);mobAim.longTimer=0}
      mobJoy={pid:null,sx:0,sy:0,throttle:0,turn:0};mobAim.pid=null;
      if(A?.view&&A.view.removeEventListener){
        if(movePointerFn)A.view.removeEventListener('pointermove',movePointerFn,true);
        if(downPointerFn)A.view.removeEventListener('pointerdown',downPointerFn,true);
        if(upPointerFn)A.view.removeEventListener('pointerup',upPointerFn,true);
        if(upPointerFn)A.view.removeEventListener('pointercancel',upPointerFn,true);
        if(wheelDriveFn)A.view.removeEventListener('wheel',wheelDriveFn,{capture:true});
      }
      if(typeof removeEventListener==='function'){
        if(keyDownCtrlFn)removeEventListener('keydown',keyDownCtrlFn,true);
        if(keyUpFn)removeEventListener('keyup',keyUpFn,true);
        if(blurFn)removeEventListener('blur',blurFn);
      }
      freeCursorHold=false;
      cruiseThrottle=0;lastTapFwdTs=0;lastTapBackTs=0;
      exitDriveMode();
      freeRoam=false;
      keysDown.clear();
      onlinePlayers.clear();
      remoteDrives.clear();
      lastScoreboard=null;
      unwireNet();
      clear3D();
      A=null;
    },
    onDataFile(parsed){
      if(parsed&&Array.isArray(parsed.tanklar)){
        TANK_DATA=parsed;rebuildSpecMap();syncHud();
        A?.notify('✓ Harici tank JSON parametreleri yüklendi!');
        return true;
      }
      return false;
    },
    onMapClick,
    onRightClick,
    onKeydown,
    isLoopRunning:()=>mounted
  });
})();
