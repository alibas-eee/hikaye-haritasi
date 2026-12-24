/* Hikâye Haritası Harici Modu: 🎯 Topçu & İHA Harekâtı (mods/topcu-iha-modu.js)
   Topçu bataryasını haritaya yerleştir, İHA (drone) ile istediğin bölgeyi tarat,
   tespit edilen düşmanlara Yukarıdan Bakış (Overhead) veya Mermi Dalış Açısı (Dive Angle)
   kamerasıyla nişan alıp HE / Güdümlü / Salkım mühimmatlarıyla ateş et! */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const ART_CSS=`
#artTopBar,#artBottomBar,#artLeftHud,#artRightHud,#artMinimapBox,#artReportCard,#artQuickBar,#artMobPad{pointer-events:auto}
#artQuickBar{position:absolute;top:10px;left:10px;display:flex;gap:5px;z-index:25;padding:4px 6px;border-radius:10px}
#artQuickBar button{font-size:11.5px;padding:4px 8px;background:var(--glass-btn);border-color:var(--glass-line)}
#artQuickBar button.on{background:var(--panel);border-color:var(--acc)}
#artMobPad{position:absolute;left:10px;right:10px;bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;z-index:20}
.artMobCol{display:flex;flex-direction:column;gap:6px;pointer-events:auto;touch-action:none}
.artMobGrid{display:grid;grid-template-columns:repeat(3,44px);grid-template-rows:repeat(3,44px);gap:4px}
.artMobBtn{min-width:44px;min-height:44px;border-radius:11px;font:700 13px system-ui,sans-serif;background:rgba(12,20,30,.78);color:#f8fafc;border:1px solid rgba(148,163,184,.45);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none}
.artMobBtn:active{background:rgba(56,189,248,.45);transform:scale(.95)}
.artMobBtn.fire{background:linear-gradient(135deg,#ea580c,#dc2626);border-color:#fca5a5;min-width:68px;min-height:54px;font-size:14px}
.artMobBtn.uav{background:linear-gradient(135deg,#0891b2,#0284c7);border-color:#7dd3fc;min-width:68px}
.artMobRow{display:flex;gap:5px;justify-content:flex-end}
#artTopBar{align-self:center;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 11px;font-size:12px;z-index:15}
#artTopBar button{font-size:12px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
#artTopBar button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#artTopBar button.uavBtn{background:linear-gradient(135deg,#0891b2,#0284c7);color:#fff;border-color:#7dd3fc;font-weight:700}
#artTopBar button.uavBtn.armed{background:linear-gradient(135deg,#10b981,#059669);border-color:#a7f3d0;animation:artPulse .85s infinite alternate}
#artTopBar button.fireBtn{background:linear-gradient(135deg,#ea580c,#dc2626);color:#fff;border-color:#fca5a5;font-weight:700}
@keyframes artPulse{from{box-shadow:0 0 0 0 rgba(52,211,153,.45)}to{box-shadow:0 0 14px 3px rgba(16,185,129,.85)}}
#artPhasePill{position:absolute;left:50%;top:48px;transform:translateX(-50%);padding:3px 14px;border-radius:99px;background:rgba(8,16,24,.82);border:1px solid rgba(125,211,252,.45);color:#e0f2fe;font:700 12px Consolas,monospace;pointer-events:none;z-index:14;white-space:nowrap}
#artWarnBanner{position:absolute;left:50%;top:78px;transform:translateX(-50%);padding:6px 15px;border-radius:8px;background:rgba(153,27,27,.94);border:2px solid #f87171;color:#fee2e2;font:700 13px system-ui,sans-serif;pointer-events:none;z-index:17;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.45)}
#artWarnBanner.ok{background:rgba(14,74,52,.94);border-color:#34d399;color:#d1fae5}
#artWarnBanner.uav{background:rgba(12,74,110,.94);border-color:#38bdf8;color:#e0f2fe}
#artLeftHud,#artRightHud{position:absolute;top:50%;transform:translateY(-50%);padding:9px 11px;width:168px;font:600 11.5px/1.48 Consolas,monospace;display:flex;flex-direction:column;gap:5px;z-index:13}
#artLeftHud{left:12px}
#artRightHud{right:12px;text-align:right;pointer-events:none}
.artAmmoRow{display:flex;flex-direction:column;gap:4px}
.artAmmoBtn{text-align:left;font:700 11.5px/1.25 system-ui,sans-serif;padding:5px 8px;border-radius:7px;background:var(--glass-btn);border:1px solid var(--glass-line);cursor:pointer;display:flex;justify-content:space-between;align-items:center}
.artAmmoBtn.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 3px 0 0 var(--acc)}
.artBarWrap{height:7px;border-radius:99px;background:rgba(0,0,0,.35);border:1px solid var(--glass-line);overflow:hidden}
.artBarFill{height:100%;background:linear-gradient(90deg,#f59e0b,#22c55e);transition:width .08s}
#artMinimapBox{position:absolute;right:12px;bottom:60px;padding:6px;display:flex;flex-direction:column;gap:4px;z-index:14;transition:box-shadow .15s,border-color .15s}
#artMinimapBox.uavArmed{border-color:#38bdf8;box-shadow:0 0 18px rgba(56,189,248,.65)}
#view #artMinimapCanvas,#artMinimapCanvas{position:static !important;display:block;width:min(168px,25vh);height:min(168px,25vh);aspect-ratio:1/1;border-radius:6px;border:1px solid var(--glass-line);background:#0c1722;cursor:crosshair;flex:none}
#artMinimapBox.big #artMinimapCanvas{width:min(264px,42vh);height:min(264px,42vh)}
.artMmHead{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700}
.artMmHead button{padding:1px 6px;font-size:10.5px;min-width:20px}
.artMmHead button.on{background:#0284c7;color:#fff;border-color:#7dd3fc}
.artMmHint{font-size:10px;color:var(--mute);text-align:center;line-height:1.25}
#artMinimapBox.uavArmed .artMmHint{color:#7dd3fc;font-weight:700}
#artBottomBar{align-self:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 13px;font-size:11.5px;z-index:14;max-width:calc(100vw - 20px)}
#artReportCard{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 24px));padding:16px 18px;border-radius:14px;z-index:22;display:flex;flex-direction:column;gap:10px;box-shadow:0 18px 46px rgba(0,0,0,.55)}
#artReportCard h3{margin:0;font-size:17px}
#artDiveCross{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:140px;height:140px;pointer-events:none;z-index:15}
#artDiveCross::before,#artDiveCross::after{content:'';position:absolute;background:rgba(253,224,71,.82)}
#artDiveCross::before{left:50%;top:8px;bottom:8px;width:1.5px;transform:translateX(-50%)}
#artDiveCross::after{top:50%;left:8px;right:8px;height:1.5px;transform:translateY(-50%)}
#artDiveRing{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;border:2px solid #fde047;box-shadow:0 0 12px rgba(253,224,71,.45)}
#artDiveCross.locked #artDiveRing{border-color:#4ee8a0;box-shadow:0 0 16px rgba(78,232,160,.85)}
#artDiveCross.blocked #artDiveRing{border-color:#ef4444;box-shadow:0 0 14px rgba(239,68,68,.75)}
#artDiveLbl{position:absolute;left:50%;top:calc(50% + 36px);transform:translateX(-50%);padding:2px 9px;border-radius:99px;background:rgba(8,14,22,.86);border:1px solid rgba(253,224,71,.55);color:#fef08a;font:700 11px Consolas,monospace;white-space:nowrap}
#artDiveCross.locked #artDiveLbl{color:#a7f3d0;border-color:#4ee8a0}
#artDiveCross.blocked #artDiveLbl{color:#fecaca;border-color:#ef4444}
.artRepGrid{display:grid;grid-template-columns:1fr auto;gap:6px 12px;font:600 12.5px/1.4 system-ui,sans-serif;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.24);border:1px solid var(--glass-line)}
.artRepGrid span{color:var(--mute);font-weight:500}
.artRepGrid b{font-family:Consolas,monospace;color:#f8fafc}
.artRepActs{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.artRepActs button{font-size:12.5px;padding:6px 12px;font-weight:700}
@media (max-width:740px){
  #artLeftHud,#artRightHud{width:132px;font-size:10.5px;padding:6px 7px}
  #artMinimapBox{right:8px;bottom:auto;top:52px}
  #view #artMinimapCanvas,#artMinimapCanvas{width:118px;height:118px}
}
`;

  const SHELL_TYPES={
    he:{id:'he',icon:'💥',name:'HE Obüs',short:'1 · HE',reload:2.5,dmg:125,splash:4.2,spread:0.55,minRange:6.5,maxRange:54,guided:false,cluster:0,ammo:999,col:0xff9f1c},
    guided:{id:'guided',icon:'🎯',name:'Lazer Güdümlü',short:'2 · Güdümlü',reload:3.6,dmg:210,splash:2.8,spread:0.05,minRange:7.0,maxRange:64,guided:true,cluster:0,ammo:8,col:0x38bdf8},
    cluster:{id:'cluster',icon:'🔥',name:'Salkım Mühimmat',short:'3 · Salkım',reload:4.5,dmg:75,splash:3.4,spread:0.85,minRange:7.5,maxRange:48,guided:false,cluster:5,ammo:6,col:0xf43f5e}
  };
  const G_ACC=18.0; /* Balistik yerçekimi ivmesi (dünya birimi / sn²) */

  const TARGET_KINDS=[
    {kind:'armor',icon:'🛡️',name:'Zırhlı Araç',hp:140,col:0xb91c1c,size:1.0,score:150,canReturnFire:false},
    {kind:'radar',icon:'📡',name:'Radar Aracı',hp:110,col:0xd97706,size:0.95,score:180,canReturnFire:false},
    {kind:'ammo',icon:'💣',name:'Cephanelik',hp:95,col:0x7c2d12,size:1.15,score:200,canReturnFire:false,volatile:true},
    {kind:'enemyArt',icon:'💥',name:'Düşman Obüsü',hp:150,col:0x991b1b,size:1.1,score:250,canReturnFire:true},
    {kind:'bunker',icon:'🏰',name:'Komuta Sığınağı',hp:220,col:0x475569,size:1.3,score:300,canReturnFire:false}
  ];

  const CAM_MODES=['overhead','dive','battery'];
  const CAM_LABELS={overhead:'🗺 Taktik Bakış',dive:'📐 Dalış Açısı',battery:'🔋 Batarya Görüşü'};
  const UNIT_TO_M=10;

  let A=null,mounted=false;
  let rootGroup=null,fxGroup=null,arcGroup=null,reticleGroup=null,deadZoneMesh=null;
  let rafId=0,lastTs=0,lastRafMs=0,bgTimer=0,savedCam=null,savedFogDensity=null;

  let phase='deploy'; /* deploy | combat | over */
  let camMode='overhead'; /* overhead | dive | battery */
  let shellFollowEnabled=true; /* Ateş edince mermi dalış kamerasını takip et */
  let showDeadZones=true;      /* Haritada fiziksel olarak ulaşılamayan ölü bölgeleri KIRMIZI göster */
  let uavSelectMode=false;     /* Haritada İHA tarama bölgesi seçme modu */
  let relocateMode=false;      /* Bataryayı başka yere taşıma modu */
  let activeShellId='he';
  let targetCountSetting=8;
  let showMinimap=true,menusVisible=true,mobPadOn=false;
  const isTouchDevice=()=>((typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)||(typeof window!=='undefined'&&window.innerWidth<=820));

  /* Rüzgâr (hafif gerçekçi sapma) */
  let windX=0,windZ=0,windSpeed=0,windDirLbl='K';

  /* Topçu bataryası durumu */
  const battery={
    placed:false,
    x:0,y:0.4,z:0,
    yaw:0,elev:0.75,recoil:0,
    hp:260,maxHp:260,
    reload:0,
    ammo:{he:999,guided:8,cluster:6},
    shotsAtSamePos:0,
    mesh:null
  };

  /* İHA (Keşif Drone) durumu */
  const uav={
    active:false,
    x:0,y:26,z:0,
    yaw:0,
    centerX:0,centerZ:0,
    orbitAngle:0,orbitRad:8.5,scanRad:13.5,
    timeLeft:0,duration:15.0,
    cooldown:0,
    scansSent:0,
    mesh:null,
    ringMesh:null,
    coneMesh:null
  };

  /* Nişangâh / odak koordinatı */
  const aim={x:0,z:0,y:0.4,inRange:true,reachable:true,blockReason:'',valid:false,flightTime:2.2,diveAngleDeg:56,blocked:false,lockedEnemyId:''};
  const camFocus={x:0,z:0,zoom:1.0,yaw:0,pitch:0.85};
  let dragState=null; /* {btn, sx, sy, lx, ly, moved, longFired} */
  const touchPts=new Map(); /* pointerId -> {x,y} (Mobil modda çoklu parmak gesture takibi!) */
  let twoFingerPrev=null,longPressTimer=0,gestureHadMulti=false;
  let reachGrid=null,reachDim=44,mmReachCanvas=null;

  const enemies=[];   /* {id,kind,icon,name,x,y,z,yaw,hp,maxHp,alive,spotted,spottedTimer,lastSeenAt,volatile,canReturnFire,counterCd,score,mesh,hpBar} */
  const shells=[];    /* {id,isPlayer,typeId,x,y,z,sx,sy,sz,tx,ty,tz,vx,vy,vz,t,dur,arcH,age,maxAge,guided,guidedTargetId,cluster,splitDone,trailCd,mesh} */
  const fxList=[];
  const floatTexts=[];
  const stats={shots:0,hits:0,kills:0,score:0,totalDistM:0,startMs:0,endMs:0};
  let shellCamTarget=null; /* Aktif mermi takip kamerası hedefi */

  let warnTimer=0,hudClock=0,mmClock=0,arcClock=0,netTimer=0;
  let mmBgCanvas=null,mmBgN=0,mmBig=false,mmHover=null;
  const keysDown=new Set();
  const remoteBatteries=new Map();
  let netUnsubs=[];
  let keyDownFn=null,keyUpFn=null,blurFn=null,ptrDownFn=null,ptrMoveFn=null,ptrUpFn=null,wheelFn=null;

  const el=id=>document.getElementById(id);
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function angleDiff(t,c){let d=t-c;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
  function isOnline(){return !!(A?.net&&A.net.isOnline&&A.net.isOnline())}
  function myPeerId(){return (A?.net&&typeof A.net.myId==='function'?A.net.myId():'')||''}
  function myName(){
    const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    return peers.find(p=>p.id===myPeerId())?.name||'Topçu';
  }
  function escHtml(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  function groundYAt(wx,wz){return A?.surfY?A.surfY(wx,wz):0.4}
  function isDryCell(ci){
    if(ci==null||!A?.S?.t)return false;
    return A.S.t[ci]!==0;
  }

  function showBanner(text,kind='',dur=2.2){
    const b=el('artWarnBanner');if(!b)return;
    b.textContent=text;
    b.classList.remove('ok','uav');
    if(kind)b.classList.add(kind);
    b.hidden=false;
    warnTimer=Math.max(warnTimer,dur);
  }

  function disposeGroup(grp){
    if(!grp)return;
    grp.traverse(o=>{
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

  function makeTag(text,border='#f87171',fg='#fee2e2'){
    const T=A.THREE;
    const cv=document.createElement('canvas');cv.width=220;cv.height=48;
    const g=cv.getContext('2d');
    if(g){
      g.fillStyle='rgba(10,16,24,.86)';g.fillRect(6,6,208,36);
      g.strokeStyle=border;g.lineWidth=2.5;g.strokeRect(6,6,208,36);
      g.fillStyle=fg;g.font='bold 18px system-ui,sans-serif';g.textAlign='center';
      g.fillText(String(text||'').slice(0,18),110,30);
    }
    const tex=new T.CanvasTexture(cv);
    const mat=new T.SpriteMaterial({map:tex,transparent:true,depthTest:false});
    mat.userData={ownMat:true,ownMap:true};
    const sp=new T.Sprite(mat);
    sp.scale.set(3.2,0.72,1);
    sp.position.set(0,2.25,0);
    return sp;
  }

  function spawnFloatText(x,y,z,text,color='#fde047'){
    if(!fxGroup||!A?.THREE)return;
    const sp=makeTag(text,color,color);
    sp.position.set(x,y+1.4,z);
    sp.scale.set(3.6,0.78,1);
    fxGroup.add(sp);
    floatTexts.push({sp,age:0,max:1.55});
  }

  function spawnExplosion(x,y,z,col=0xff6b00,count=16,scale=0.42){
    if(!fxGroup||!A?.THREE)return;
    const T=A.THREE;
    const geo=A.G?.ball||new T.SphereGeometry(0.18,6,5);
    for(let i=0;i<count;i++){
      const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:0.9});
      mat.userData={ownMat:true};
      const m=new T.Mesh(geo,mat);
      m.position.set(x,y,z);m.scale.setScalar(scale);
      fxGroup.add(m);
      const ang=Math.random()*Math.PI*2,sp=1.5+Math.random()*6.5;
      fxList.push({mesh:m,age:0,max:0.45+Math.random()*0.55,vx:Math.cos(ang)*sp,vy:2.2+Math.random()*5.2,vz:Math.sin(ang)*sp,s0:scale,grav:8.5});
    }
  }

  /* ─── 3B Topçu Obüsü, İHA Drone & Düşman Modelleri ─── */
  function buildArtilleryMesh(colorMain=0x3f6212,label='🔋 OBÜS'){
    const T=A.THREE;
    const grp=new T.Group();
    const hullMat=new T.MeshLambertMaterial({color:colorMain});hullMat.userData={ownMat:true};
    const darkMat=new T.MeshLambertMaterial({color:0x1e293b});darkMat.userData={ownMat:true};
    const metalMat=new T.MeshLambertMaterial({color:0x475569});metalMat.userData={ownMat:true};
    const bagMat=new T.MeshLambertMaterial({color:0xb89f74});bagMat.userData={ownMat:true};

    /* Kum torbası koruma mevzisi */
    for(let i=0;i<8;i++){
      const a=(i/8)*Math.PI*2;
      const bag=new T.Mesh(new T.BoxGeometry(0.75,0.34,0.34),bagMat);
      bag.position.set(Math.cos(a)*1.45,0.17,Math.sin(a)*1.45);
      bag.rotation.y=-a+Math.PI/2;
      grp.add(bag);
    }

    /* Döner topçu gövdesi (azimuth) */
    const turret=new T.Group();
    turret.position.set(0,0.42,0);
    grp.add(turret);

    /* Paletli/tekerli kundağı */
    const base=new T.Mesh(new T.BoxGeometry(1.15,0.46,1.65),hullMat);
    turret.add(base);
    [-0.64,0.64].forEach(sx=>{
      const trk=new T.Mesh(new T.BoxGeometry(0.24,0.36,1.72),darkMat);
      trk.position.set(sx,-0.12,0);
      turret.add(trk);
    });

    /* Zırhlı kule kalkanı */
    const cab=new T.Mesh(new T.BoxGeometry(0.96,0.58,1.15),hullMat);
    cab.position.set(0,0.42,-0.12);
    turret.add(cab);

    /* Yükselen namlu pivotu */
    const barrelPivot=new T.Group();
    barrelPivot.position.set(0,0.56,0.32);
    turret.add(barrelPivot);

    const barrel=new T.Mesh(new T.CylinderGeometry(0.08,0.12,2.45,8),metalMat);
    barrel.rotation.x=Math.PI/2;
    barrel.position.set(0,0,1.22);
    barrelPivot.add(barrel);

    const muzzle=new T.Mesh(new T.CylinderGeometry(0.14,0.13,0.28,8),darkMat);
    muzzle.rotation.x=Math.PI/2;
    muzzle.position.set(0,0,2.48);
    barrelPivot.add(muzzle);

    if(label)grp.add(makeTag(label,'#4ee8a0','#d1fae5'));
    return {grp,turret,barrelPivot,barrel};
  }

  function buildUavMesh(){
    const T=A.THREE;
    const grp=new T.Group();
    const bodyMat=new T.MeshLambertMaterial({color:0xe2e8f0});bodyMat.userData={ownMat:true};
    const darkMat=new T.MeshLambertMaterial({color:0x0f172a});darkMat.userData={ownMat:true};
    const camMat=new T.MeshBasicMaterial({color:0x38bdf8});camMat.userData={ownMat:true};

    /* Bayraktar / TB2 tarzı çift kuyruklu İHA gövdesi */
    const fuse=new T.Mesh(new T.BoxGeometry(0.32,0.24,1.95),bodyMat);
    grp.add(fuse);
    const wing=new T.Mesh(new T.BoxGeometry(3.8,0.08,0.46),bodyMat);
    wing.position.set(0,0.06,0.12);
    grp.add(wing);
    [-0.52,0.52].forEach(sx=>{
      const boom=new T.Mesh(new T.BoxGeometry(0.08,0.08,1.35),bodyMat);
      boom.position.set(sx,0.06,-0.75);
      grp.add(boom);
    });
    const tail=new T.Mesh(new T.BoxGeometry(1.22,0.08,0.32),darkMat);
    tail.position.set(0,0.26,-1.35);
    grp.add(tail);

    /* Elektro-optik gözetleme küresi (altında parlayan mavi lens) */
    const gimbal=new T.Mesh(new T.SphereGeometry(0.16,8,6),camMat);
    gimbal.position.set(0,-0.20,0.58);
    grp.add(gimbal);

    /* İtici pervane */
    const propPivot=new T.Group();
    propPivot.position.set(0,0,-1.04);
    const blade=new T.Mesh(new T.BoxGeometry(0.85,0.07,0.04),darkMat);
    propPivot.add(blade);
    grp.add(propPivot);

    /* Zemin radar tarama halkası ve ışık konisi */
    const ringMat=new T.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.65,side:T.DoubleSide,depthWrite:false});
    ringMat.userData={ownMat:true};
    const ringGeo=new T.RingGeometry(12.7,13.5,40);
    if(ringGeo.rotateX)ringGeo.rotateX(-Math.PI/2);
    const ringMesh=new T.Mesh(ringGeo,ringMat);
    ringMesh.visible=false;

    const coneMat=new T.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.12,side:T.DoubleSide,depthWrite:false});
    coneMat.userData={ownMat:true};
    const coneMesh=new T.Mesh(new T.ConeGeometry(7.2,24,18,1,true),coneMat);
    coneMesh.visible=false;

    grp.visible=false;
    return {grp,propPivot,ringMesh,coneMesh};
  }

  function buildEnemyMesh(def){
    const T=A.THREE;
    const grp=new T.Group();
    const sc=def.size||1;
    const mainMat=new T.MeshLambertMaterial({color:def.col});mainMat.userData={ownMat:true};
    const darkMat=new T.MeshLambertMaterial({color:0x1f2937});darkMat.userData={ownMat:true};
    const accMat=new T.MeshLambertMaterial({color:0xfbbf24});accMat.userData={ownMat:true};

    if(def.kind==='bunker'){
      const wall=new T.Mesh(new T.BoxGeometry(2.1*sc,0.95*sc,1.9*sc),mainMat);
      wall.position.y=0.48*sc;grp.add(wall);
      const roof=new T.Mesh(new T.BoxGeometry(2.3*sc,0.24*sc,2.1*sc),darkMat);
      roof.position.y=1.02*sc;grp.add(roof);
    }else if(def.kind==='ammo'){
      [-0.48,0.48].forEach(sx=>{
        const box=new T.Mesh(new T.BoxGeometry(0.8*sc,0.68*sc,1.15*sc),mainMat);
        box.position.set(sx*sc,0.34*sc,0);grp.add(box);
      });
      const warn=new T.Mesh(new T.BoxGeometry(0.55*sc,0.45*sc,0.55*sc),accMat);
      warn.position.set(0,0.85*sc,0);grp.add(warn);
    }else if(def.kind==='radar'){
      const truck=new T.Mesh(new T.BoxGeometry(1.1*sc,0.65*sc,1.85*sc),mainMat);
      truck.position.y=0.45*sc;grp.add(truck);
      const dish=new T.Mesh(new T.BoxGeometry(1.3*sc,0.55*sc,0.16*sc),accMat);
      dish.position.set(0,1.25*sc,-0.2*sc);grp.add(dish);
      grp.userData.dish=dish;
    }else{
      /* Zırhlı araç veya düşman obüsü */
      const hull=new T.Mesh(new T.BoxGeometry(1.15*sc,0.52*sc,1.8*sc),mainMat);
      hull.position.y=0.35*sc;grp.add(hull);
      const tur=new T.Mesh(new T.BoxGeometry(0.76*sc,0.38*sc,0.86*sc),darkMat);
      tur.position.y=0.76*sc;grp.add(tur);
      const gun=new T.Mesh(new T.CylinderGeometry(0.06*sc,0.08*sc,def.kind==='enemyArt'?1.8*sc:1.25*sc,6),darkMat);
      gun.rotation.x=def.kind==='enemyArt'?Math.PI*0.32:Math.PI/2;
      gun.position.set(0,0.85*sc,0.8*sc);grp.add(gun);
    }

    const tag=makeTag(`${def.icon} ${def.name}`,'#ef4444','#fecaca');
    grp.add(tag);
    grp.visible=false; /* İHA tarayana kadar gizli! */
    return grp;
  }

  function ensureSceneRoot(){
    if(rootGroup||!A?.scene)return;
    const T=A.THREE;
    rootGroup=new T.Group();rootGroup.name='artilleryModRoot';
    fxGroup=new T.Group();rootGroup.add(fxGroup);
    arcGroup=new T.Group();rootGroup.add(arcGroup);

    /* 3B Hedefleme Nişangâhı (yükseltilmiş halka + patlama alanı + dikey lazer işaret ışını) */
    reticleGroup=new T.Group();
    const inGeo=new T.RingGeometry(0.55,0.92,28);if(inGeo.rotateX)inGeo.rotateX(-Math.PI/2);
    const outGeo=new T.RingGeometry(3.75,4.15,36);if(outGeo.rotateX)outGeo.rotateX(-Math.PI/2);
    const inMat=new T.MeshBasicMaterial({color:0xfef08a,transparent:true,opacity:0.95,side:T.DoubleSide,depthWrite:false});inMat.userData={ownMat:true};
    const outMat=new T.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:0.72,side:T.DoubleSide,depthWrite:false});outMat.userData={ownMat:true};
    const beamMat=new T.MeshBasicMaterial({color:0xfef08a,transparent:true,opacity:0.55,depthWrite:false});beamMat.userData={ownMat:true};
    const inRing=new T.Mesh(inGeo,inMat);
    const outRing=new T.Mesh(outGeo,outMat);
    const beam=new T.Mesh(new T.CylinderGeometry(0.08,0.24,6.5,8),beamMat);
    beam.position.set(0,3.25,0);
    reticleGroup.add(inRing,outRing,beam);
    reticleGroup.userData={inMat,outMat,beamMat,outRing};
    reticleGroup.visible=false;
    rootGroup.add(reticleGroup);

    /* İHA modeli */
    const u=buildUavMesh();
    uav.mesh=u;
    rootGroup.add(u.grp,u.ringMesh,u.coneMesh);

    A.scene.add(rootGroup);
  }

  /* ─── Rüzgâr & Harita Hedef Üretimi ─── */
  function rollWind(){
    const ang=Math.random()*Math.PI*2;
    windSpeed=+(0.8+Math.random()*2.8).toFixed(1);
    windX=Math.sin(ang)*windSpeed*0.18;
    windZ=Math.cos(ang)*windSpeed*0.18;
    const dirs=['K','KD','D','GD','G','GB','B','KB'];
    const deg=(((Math.round(ang*180/Math.PI))%360)+360)%360;
    windDirLbl=dirs[Math.round(deg/45)%8];
  }

  /* İmleç veya nişangâh tespitli bir düşmana yaklaşınca (<=2.8m) hassas hedef mıknatısı uygula! */
  function setAimPoint(wx,wz,allowMagnet=true){
    const N=A.getN();
    let ax=clamp(wx,-N/2+2,N/2-2),az=clamp(wz,-N/2+2,N/2-2);
    let lockedId='';
    if(allowMagnet&&!uavSelectMode&&!relocateMode){
      let bestE=null,bestD=2.8;
      for(const e of enemies){
        if(!e.alive||!e.spotted)continue;
        const d=Math.hypot(e.x-ax,e.z-az);
        if(d<bestD){bestD=d;bestE=e}
      }
      if(bestE){ax=bestE.x;az=bestE.z;lockedId=bestE.id}
    }
    aim.x=ax;aim.z=az;aim.y=groundYAt(ax,az);
    aim.valid=true;aim.lockedEnemyId=lockedId;
  }

  function findDryWorldSpot(prefX,prefZ,minDistFromBat=0,existing=[]){
    const N=A.getN();
    for(let tries=0;tries<180;tries++){
      const wx=tries<12&&prefX!=null?A.clamp(prefX+(Math.random()-0.5)*10,-N/2+4,N/2-4):((Math.random()-0.5)*(N-10));
      const wz=tries<12&&prefZ!=null?A.clamp(prefZ+(Math.random()-0.5)*10,-N/2+4,N/2-4):((Math.random()-0.5)*(N-10));
      const ci=A.cellAt(wx,wz);
      if(!isDryCell(ci))continue;
      if(A.S.o?.[ci]&&A.S.o[ci]!=='bush')continue;
      if(battery.placed&&Math.hypot(wx-battery.x,wz-battery.z)<minDistFromBat)continue;
      if(existing.some(e=>Math.hypot(wx-e.x,wz-e.z)<6.5))continue;
      return [wx,wz];
    }
    return [0,0];
  }

  function spawnMissionEnemies(){
    /* Eski düşmanları temizle */
    enemies.forEach(e=>{if(e.mesh&&rootGroup){rootGroup.remove(e.mesh);disposeGroup(e.mesh)}});
    enemies.length=0;
    const N=A.getN();
    const minDist=Math.min(22,N*0.28);
    const count=targetCountSetting;
    for(let i=0;i<count;i++){
      const def=TARGET_KINDS[i%TARGET_KINDS.length];
      const [wx,wz]=findDryWorldSpot(null,null,minDist,enemies);
      const wy=groundYAt(wx,wz);
      const mesh=buildEnemyMesh(def);
      const yaw=Math.random()*Math.PI*2;
      mesh.position.set(wx,wy,wz);
      mesh.rotation.y=yaw;
      rootGroup.add(mesh);
      enemies.push({
        id:'en_'+(i+1),
        kind:def.kind,icon:def.icon,name:def.name,
        x:wx,y:wy,z:wz,yaw,
        hp:def.hp,maxHp:def.hp,alive:true,
        spotted:false,spottedTimer:0,lastSeenAt:0,
        volatile:!!def.volatile,
        canReturnFire:!!def.canReturnFire,
        counterCd:10+Math.random()*8,
        score:def.score,
        mesh
      });
    }
  }

  /* ─── Topçu Bataryasını Yerleştir & Harekâtı Başlat ─── */
  function placeBatteryAt(wx,wz,startMission=false){
    ensureSceneRoot();
    const ci=A.cellAt(wx,wz);
    if(!isDryCell(ci)){
      showBanner('⚠ Topçu bataryası suya kurulamaz — kuru araziye tıkla!','',2.0);
      return false;
    }
    const wy=groundYAt(wx,wz);
    battery.x=wx;battery.y=wy;battery.z=wz;
    battery.placed=true;
    battery.shotsAtSamePos=0;
    if(!battery.mesh){
      battery.mesh=buildArtilleryMesh(0x3f6212,'🔋 BATARYA');
      rootGroup.add(battery.mesh.grp);
    }
    battery.mesh.grp.position.set(wx,wy,wz);
    A?.sfx?.toolHit('build',0.9);

    if(startMission||phase==='deploy'){
      phase='combat';
      relocateMode=false;
      battery.hp=battery.maxHp;
      battery.reload=0;
      battery.ammo={he:999,guided:8,cluster:6};
      activeShellId='he';
      uav.active=false;uav.cooldown=0;uav.scansSent=0;
      if(uav.mesh){uav.mesh.grp.visible=false;uav.mesh.ringMesh.visible=false;uav.mesh.coneMesh.visible=false}
      stats.shots=0;stats.hits=0;stats.kills=0;stats.score=0;stats.totalDistM=0;stats.startMs=Date.now();stats.endMs=0;
      rollWind();
      spawnMissionEnemies();
      /* İlk bakış noktası haritanın düşman tarafına odaklanır */
      camFocus.x=-wx*0.4;camFocus.z=-wz*0.4;
      aim.x=camFocus.x;aim.z=camFocus.z;aim.y=groundYAt(aim.x,aim.z);
      camMode='overhead';
      if(el('artReportCard'))el('artReportCard').hidden=true;
      showBanner(`🔋 Batarya kuruldu! [Q / İHA Tara] ile bölge tarat, tespit edilen düşmanları vur!`,'ok',3.8);
    }else if(relocateMode){
      relocateMode=false;
      showBanner('🚚 Batarya yeni mevziye taşındı — ölü bölgeler güncellendi!','ok',2.4);
    }
    rebuildReachabilityOverlay();
    syncHud();
    sendMyState();
    return true;
  }

  function autoDeployAndStart(){
    const N=A.getN();
    const [wx,wz]=findDryWorldSpot(-N*0.28,-N*0.18,0,[]);
    placeBatteryAt(wx,wz,true);
  }

  /* ─── İHA (Drone) Tarama İsteği ─── */
  function requestUavScanAt(wx,wz){
    if(phase!=='combat')return false;
    if(uav.cooldown>0&&!uav.active){
      showBanner(`⏳ İHA yakıt ikmalinde (${uav.cooldown.toFixed(1)}s)…`,'',1.4);
      return false;
    }
    ensureSceneRoot();
    uavSelectMode=false;
    const N=A.getN();
    uav.centerX=clamp(wx,-N/2+4,N/2-4);
    uav.centerZ=clamp(wz,-N/2+4,N/2-4);
    uav.timeLeft=uav.duration;
    uav.scansSent++;
    if(!uav.active){
      /* İHA harita kenarından tarama bölgesine uçuşa geçer */
      const entryAng=Math.atan2(uav.centerX-battery.x,uav.centerZ-battery.z);
      uav.x=uav.centerX-Math.sin(entryAng)*18;
      uav.z=uav.centerZ-Math.cos(entryAng)*18;
      uav.y=Math.max(groundYAt(uav.centerX,uav.centerZ)+15,24);
      uav.orbitAngle=entryAng+Math.PI;
    }
    uav.active=true;
    uav.cooldown=0;
    if(uav.mesh){
      uav.mesh.grp.visible=true;
      uav.mesh.ringMesh.visible=true;
      uav.mesh.coneMesh.visible=true;
    }
    camFocus.x=uav.centerX;camFocus.z=uav.centerZ;
    A?.sfx?.jumpWhoosh(0.8);
    showBanner(`🛸 İHA Taramaya Başladı! Bölgedeki düşmanlar radarla taranıyor…`,'uav',2.8);
    syncHud();
    sendMyState();
    return true;
  }

  /* ─── Gerçek Fiziksel Balistik Yörünge, Menzil & Dağ Engeli Hesabı ─── */
  function getShellRangeSpec(shDef){
    const N=A?.getN?A.getN():64;
    const scale=Math.max(1,N/68);
    const minR=shDef?.minRange??6.5;
    const maxR=(shDef?.maxRange??54)*scale;
    const v0=Math.sqrt(maxR*G_ACC);
    return {minR,maxR,v0};
  }

  function computeBallistics(sx,sy,sz,tx,ty,tz,shDef,sampleSteps=16){
    const distH=Math.hypot(tx-sx,tz-sz);
    const dy=ty-sy;
    const {minR,maxR,v0}=getShellRangeSpec(shDef);

    if(distH<minR){
      const d=Math.max(1,distH);
      return {distH,dur:0.8,arcLift:4,diveAngleRad:1.35,diveAngleDeg:77,reachable:false,blocked:true,reason:'yakin',blockU:1,blockX:tx,blockY:ty,blockZ:tz,minR,maxR};
    }

    const v2=v0*v0;
    const disc=v2*v2-G_ACC*(G_ACC*distH*distH+2*dy*v2);
    if(disc<0){
      /* Namlu enerjisi bu mesafeye / yükseltiye fiziksel olarak yetmiyor! */
      const approxDur=clamp(distH/(v0*0.65),1.5,6.0);
      return {distH,dur:approxDur,arcLift:0.125*G_ACC*approxDur*approxDur,diveAngleRad:0.78,diveAngleDeg:45,reachable:false,blocked:true,reason:'menzil',blockU:1,blockX:tx,blockY:ty,blockZ:tz,minR,maxR};
    }

    /* Yüksek açılı obüs yörüngesi (+sqrt(disc)) */
    const sqrtD=Math.sqrt(disc);
    let theta=Math.atan((v2+sqrtD)/(G_ACC*distH));
    if(theta>1.38){
      /* 79°'den dikse alt açıyı dene */
      const lowTheta=Math.atan((v2-sqrtD)/(G_ACC*distH));
      if(lowTheta<0.22){
        return {distH,dur:1.0,arcLift:5,diveAngleRad:1.38,diveAngleDeg:79,reachable:false,blocked:true,reason:'yakin',blockU:1,blockX:tx,blockY:ty,blockZ:tz,minR,maxR};
      }
      theta=lowTheta;
    }

    const cosT=Math.max(0.12,Math.cos(theta));
    const dur=clamp(distH/(v0*cosT),0.75,8.5);
    /* Newton parabolüyle birebir özdeş: y(u) = sy*(1-u)+ty*u + 4*u*(1-u)*arcLift */
    const arcLift=0.125*G_ACC*dur*dur;
    const endVy=(ty-sy-4*arcLift)/dur;
    const horizSpeed=distH/dur;
    const diveAngleRad=Math.atan2(Math.abs(endVy),Math.max(0.1,horizSpeed));
    const diveAngleDeg=Math.round(diveAngleRad*180/Math.PI);

    /* Arazi / dağ yamacı çarpma taraması */
    let blocked=false,blockU=1,blockX=tx,blockY=ty,blockZ=tz;
    for(let i=1;i<sampleSteps;i++){
      const u=i/sampleSteps;
      const px=sx+(tx-sx)*u,pz=sz+(tz-sz)*u;
      const py=sy*(1-u)+ty*u+4*u*(1-u)*arcLift;
      const gy=groundYAt(px,pz);
      if(py<gy+0.25){
        blocked=true;blockU=u;blockX=px;blockY=gy;blockZ=pz;
        break;
      }
    }
    return {
      distH,dur,arcLift,diveAngleRad,diveAngleDeg,
      reachable:!blocked,blocked,reason:blocked?'tepe':'',
      blockU,blockX,blockY,blockZ,minR,maxR
    };
  }

  /* ─── Harita & Mini Haritada Ulaşılamayan (Ölü) Bölgeleri KIRMIZI İşaretle ─── */
  function rebuildReachabilityOverlay(){
    if(!A?.getN||!battery.placed)return;
    const N=A.getN();
    const shDef=SHELL_TYPES[activeShellId]||SHELL_TYPES.he;
    const dim=Math.min(48,Math.max(32,Math.round(N*0.65)));
    reachDim=dim;
    reachGrid=new Uint8Array(dim*dim);
    const sx=battery.x,sy=battery.y+1.4,sz=battery.z;
    const step=N/dim;

    for(let gz=0;gz<dim;gz++){
      const wz=-N/2+(gz+0.5)*step;
      for(let gx=0;gx<dim;gx++){
        const wx=-N/2+(gx+0.5)*step;
        const wy=groundYAt(wx,wz);
        const b=computeBallistics(sx,sy,sz,wx,wy,wz,shDef,12);
        if(!b.reachable){
          reachGrid[gz*dim+gx]=b.reason==='tepe'?1:(b.reason==='menzil'?2:3);
        }
      }
    }

    /* 1. Mini Harita kırmızı ölü bölge katmanı */
    const cv=document.createElement('canvas');cv.width=dim;cv.height=dim;
    const g=cv.getContext('2d');
    if(g&&g.createImageData){
      const img=g.createImageData(dim,dim),d=img.data;
      for(let i=0;i<reachGrid.length;i++){
        const code=reachGrid[i];
        if(!code)continue;
        const p=i*4;
        d[p]=239;d[p+1]=38;d[p+2]=38;
        d[p+3]=code===1?135:(code===3?125:95);
      }
      g.putImageData(img,0,0);
      mmReachCanvas=cv;
    }

    /* 2. 3B Arazi üzerine oturan yarı saydam KIRMIZI ölü bölge örtüsü */
    if(deadZoneMesh&&rootGroup){
      rootGroup.remove(deadZoneMesh);
      if(deadZoneMesh.geometry)try{deadZoneMesh.geometry.dispose()}catch(_){}
      if(deadZoneMesh.material)try{deadZoneMesh.material.dispose()}catch(_){}
      deadZoneMesh=null;
    }
    const T=A.THREE;
    if(rootGroup&&T?.BufferGeometry&&T?.BufferAttribute){
      const verts=[];
      for(let gz=0;gz<dim;gz++){
        const z0=-N/2+gz*step,z1=z0+step;
        for(let gx=0;gx<dim;gx++){
          if(!reachGrid[gz*dim+gx])continue;
          const x0=-N/2+gx*step,x1=x0+step;
          const y00=groundYAt(x0,z0)+0.24;
          const y10=groundYAt(x1,z0)+0.24;
          const y01=groundYAt(x0,z1)+0.24;
          const y11=groundYAt(x1,z1)+0.24;
          verts.push(
            x0,y00,z0, x1,y10,z0, x1,y11,z1,
            x0,y00,z0, x1,y11,z1, x0,y01,z1
          );
        }
      }
      if(verts.length){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));
        const mat=new T.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:0.32,side:T.DoubleSide,depthWrite:false});
        mat.userData={ownMat:true};
        deadZoneMesh=new T.Mesh(geo,mat);
        deadZoneMesh.visible=showDeadZones&&phase==='combat';
        rootGroup.add(deadZoneMesh);
      }
    }
    renderMinimap();
  }

  function rebuildTrajectoryPreview(){
    if(!arcGroup||!A?.THREE||!battery.placed||phase!=='combat')return;
    while(arcGroup.children.length){
      const c=arcGroup.children.pop();
      if(c.material?.userData?.ownMat)try{c.material.dispose()}catch(_){}
    }
    const shDef=SHELL_TYPES[activeShellId]||SHELL_TYPES.he;
    const b=computeBallistics(battery.x,battery.y+1.4,battery.z,aim.x,aim.y,aim.z,shDef,18);
    aim.flightTime=b.dur;
    aim.diveAngleDeg=b.diveAngleDeg;
    aim.reachable=b.reachable;
    aim.blocked=!b.reachable;
    aim.blockReason=b.reason||'';
    aim.inRange=b.reason!=='menzil'&&b.reason!=='yakin';

    /* 16 parlak parabol noktası (fiziksel olarak ulaşılamıyorsa tamamen KIRMIZI + çarpma noktası!) */
    const T=A.THREE;
    const geo=A.G?.ball||new T.SphereGeometry(0.18,5,4);
    const col=!b.reachable?0xef4444:(shDef.col||0xfbbf24);
    for(let i=1;i<=16;i++){
      const u=i/16;
      if(b.reason==='tepe'&&u>b.blockU+0.04)break;
      const px=battery.x+(aim.x-battery.x)*u;
      const pz=battery.z+(aim.z-battery.z)*u;
      const py=(battery.y+1.4)*(1-u)+aim.y*u+4*u*(1-u)*b.arcLift;
      const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:0.45+u*0.52});
      mat.userData={ownMat:true};
      const dot=new T.Mesh(geo,mat);
      dot.position.set(px,py,pz);
      dot.scale.setScalar(u>0.7?0.26:0.18);
      arcGroup.add(dot);
    }
    if(b.reason==='tepe'){
      /* Merminin dağa çarpacağı noktada belirgin kırmızı uyarı küresi */
      const bMat=new T.MeshBasicMaterial({color:0xff2222,transparent:true,opacity:0.95});
      bMat.userData={ownMat:true};
      const bm=new T.Mesh(geo,bMat);
      bm.position.set(b.blockX,b.blockY+0.4,b.blockZ);
      bm.scale.setScalar(0.55);
      arcGroup.add(bm);
    }

    if(reticleGroup){
      reticleGroup.visible=true;
      reticleGroup.position.set(aim.x,aim.y+0.36,aim.z);
      const spRatio=(shDef.splash||4.0)/4.0;
      const locked=!!(aim.lockedEnemyId&&enemies.some(e=>e.id===aim.lockedEnemyId&&e.alive));
      const mainCol=uavSelectMode?0x38bdf8:(!b.reachable?0xef4444:(locked?0x4ee8a0:shDef.col));
      if(reticleGroup.userData.outRing)reticleGroup.userData.outRing.scale.set(spRatio,1,spRatio);
      if(reticleGroup.userData.outMat)reticleGroup.userData.outMat.color.setHex(mainCol);
      if(reticleGroup.userData.inMat)reticleGroup.userData.inMat.color.setHex(!b.reachable?0xef4444:(locked?0x4ee8a0:0xfef08a));
      if(reticleGroup.userData.beamMat)reticleGroup.userData.beamMat.color.setHex(mainCol);
    }
  }

  /* ─── Topçu Ateşleme (HE / Lazer Güdümlü / Salkım) ─── */
  function fireArtillery(targetX=aim.x,targetZ=aim.z){
    if(phase!=='combat'||!battery.placed)return false;
    if(battery.reload>0.02){
      showBanner(`⏳ Namlu doluyor (${battery.reload.toFixed(1)}s)…`,'',0.7);
      return false;
    }
    const shDef=SHELL_TYPES[activeShellId]||SHELL_TYPES.he;
    if(shDef.id!=='he'&&(battery.ammo[shDef.id]||0)<=0){
      activeShellId='he';
      syncHud();
      showBanner('⚠ Bu mühimmat tükendi — HE Obüs seçildi!','',1.5);
      return false;
    }
    const distCheck=Math.hypot(targetX-battery.x,targetZ-battery.z);
    const preCheck=computeBallistics(battery.x,battery.y+1.4,battery.z,targetX,groundYAt(targetX,targetZ),targetZ,shDef,18);
    if(!preCheck.reachable){
      A?.sfx?.warnBeep(0.75);
      const msg=preCheck.reason==='menzil'
        ?`⛔ MENZİL DIŞI! (Maks ${Math.round(preCheck.maxR*UNIT_TO_M)} m — Mevzi Taşı veya Lazer Güdümlü seç)`
        :(preCheck.reason==='yakin'?`⛔ ÇOK YAKIN! (Min ${Math.round(preCheck.minR*UNIT_TO_M)} m)`
        :'⛔ DAĞ ENGELİ! Mermi bu noktaya fiziksel olarak ulaşamaz — 🚚 Mevzi Taşı!');
      showBanner(msg,'',2.2);
      return false;
    }

    if(shDef.id!=='he')battery.ammo[shDef.id]--;
    battery.reload=shDef.reload;
    battery.recoil=0.45;
    battery.shotsAtSamePos++;
    stats.shots++;
    stats.totalDistM+=Math.round(distCheck*UNIT_TO_M);

    /* Rüzgâr + dağılım (Lazer güdümlü mermi rüzgârdan etkilenmez ve tespitli düşmana kilitlenir!) */
    let tx=targetX,tz=targetZ,guidedId='';
    if(shDef.guided){
      let bestE=null,bestD=5.2;
      for(const e of enemies){
        if(!e.alive||!e.spotted)continue;
        const d=Math.hypot(e.x-targetX,e.z-targetZ);
        if(d<bestD){bestD=d;bestE=e}
      }
      if(bestE){tx=bestE.x;tz=bestE.z;guidedId=bestE.id}
    }else{
      const a=Math.random()*Math.PI*2,r=Math.random()*shDef.spread;
      tx+=Math.cos(a)*r+windX;
      tz+=Math.sin(a)*r+windZ;
    }
    const ty=groundYAt(tx,tz);

    const sx=battery.x,sy=battery.y+1.4,sz=battery.z;
    const b=computeBallistics(sx,sy,sz,tx,ty,tz,shDef);

    battery.yaw=Math.atan2(tx-sx,tz-sz);
    battery.elev=clamp(b.diveAngleRad,0.45,1.25);
    if(battery.mesh){
      battery.mesh.turret.rotation.y=battery.yaw;
      battery.mesh.barrelPivot.rotation.x=-battery.elev;
    }

    /* Namlu alevi & topçu gümbürtüsü */
    const mx=sx+Math.sin(battery.yaw)*2.1,my=sy+Math.sin(battery.elev)*2.1,mz=sz+Math.cos(battery.yaw)*2.1;
    spawnExplosion(mx,my,mz,0xffe066,10,0.45);
    spawnExplosion(mx,my,mz,0xd1d5db,6,0.38);
    A?.sfx?.cannon(1.5,1.1);

    const mesh=createShell3D(shDef.col,1.15);
    mesh.position.set(mx,my,mz);
    fxGroup.add(mesh);

    const sh={
      id:'as_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,5),
      isPlayer:true,typeId:shDef.id,
      x:mx,y:my,z:mz,
      sx:mx,sy:my,sz:mz,
      tx,ty,tz,
      t:0,dur:b.dur,arcLift:b.arcLift,
      dmg:shDef.dmg,splash:shDef.splash,
      guided:!!shDef.guided,guidedTargetId:guidedId,
      cluster:shDef.cluster||0,splitDone:false,
      trailCd:0,col:shDef.col,mesh
    };
    shells.push(sh);
    if(shellFollowEnabled||camMode==='dive')shellCamTarget=sh;

    if(isOnline()){
      A.net.send('fire',{
        typeId:shDef.id,sx:+mx.toFixed(2),sy:+my.toFixed(2),sz:+mz.toFixed(2),
        tx:+tx.toFixed(2),ty:+ty.toFixed(2),tz:+tz.toFixed(2),dur:+b.dur.toFixed(2),arcLift:+b.arcLift.toFixed(2),col:shDef.col
      });
    }
    showBanner(`${shDef.icon} ATEŞ! Uçuş: ${b.dur.toFixed(1)} sn · Dalış: ${b.diveAngleDeg}°${guidedId?' · 🎯 KİLİTLİ':''}`,'ok',1.6);
    syncHud();
    return true;
  }

  function createShell3D(col=0xff9f1c,sc=1.0){
    const T=A.THREE;
    const g=new T.Group();
    const bMat=new T.MeshBasicMaterial({color:0xfff7c2});bMat.userData={ownMat:true};
    const tMat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:0.9});tMat.userData={ownMat:true};
    const nose=new T.Mesh(new T.ConeGeometry(0.14*sc,0.55*sc,6),bMat);
    nose.rotation.x=Math.PI/2;nose.position.z=0.22*sc;
    const tail=new T.Mesh(new T.CylinderGeometry(0.11*sc,0.02*sc,1.35*sc,6),tMat);
    tail.rotation.x=Math.PI/2;tail.position.z=-0.65*sc;
    g.add(nose,tail);
    return g;
  }

  function detonateShell(sh,ix,iy,iz){
    spawnExplosion(ix,iy+0.25,iz,sh.col||0xff6b00,20,0.58);
    spawnExplosion(ix,iy+0.4,iz,0xfef08a,10,0.42);
    A?.sfx?.explosion(sh.isPlayer?1.45:1.1,1.0,ix,iz);

    if(!sh.isPlayer){
      /* Düşman karşı batarya atışı! */
      const dBat=Math.hypot(battery.x-ix,battery.z-iz);
      if(dBat<4.5){
        const dmg=Math.round(55*(1-dBat/4.8));
        battery.hp=Math.max(0,battery.hp-dmg);
        spawnFloatText(battery.x,battery.y+0.8,battery.z,`💥 -${dmg} KARŞI ATEŞ!`,'#ef4444');
        showBanner(`🚨 KARŞI BATARYA İSABETİ (-${dmg} HP)! [🚚 Taşı] ile mevzi değiştir!`,'',2.6);
        if(battery.hp<=0)endMission(false);
      }
      return;
    }

    let anyHit=false;
    for(const e of enemies){
      if(!e.alive)continue;
      const d=Math.hypot(e.x-ix,e.z-iz);
      if(d<=sh.splash+0.85){
        anyHit=true;
        const falloff=clamp(1-(d/(sh.splash+1.1))*0.65,0.35,1.0);
        const dmg=Math.round(sh.dmg*falloff);
        e.hp=Math.max(0,e.hp-dmg);
        /* Vurulan hedef kısa süreliğine görünür olur */
        if(!e.spotted){e.spotted=true;e.spottedTimer=Math.max(e.spottedTimer,15);if(e.mesh)e.mesh.visible=true}
        spawnFloatText(e.x,e.y+0.6,e.z,e.hp<=0?`💥 ${e.name} İMHA!`:`💥 -${dmg}`,e.hp<=0?'#4ee8a0':'#fde047');
        if(e.hp<=0){
          e.alive=false;
          stats.kills++;
          stats.score+=e.score;
          if(e.mesh&&rootGroup){rootGroup.remove(e.mesh);disposeGroup(e.mesh);e.mesh=null}
          spawnExplosion(e.x,e.y+0.5,e.z,0xff3b30,26,0.68);
          A?.sfx?.chime(true,0.9);
          /* Cephanelik patlarsa ikincil zincirleme patlama! */
          if(e.volatile){
            spawnExplosion(e.x,e.y+0.8,e.z,0xfbbf24,22,0.75);
            spawnFloatText(e.x,e.y+1.4,e.z,'🔥 CEPHANELİK PATLADI!','#f97316');
            for(const o of enemies){
              if(o.alive&&Math.hypot(o.x-e.x,o.z-e.z)<6.5){
                o.hp=Math.max(0,o.hp-90);
                if(o.hp<=0){o.alive=false;stats.kills++;stats.score+=o.score;if(o.mesh&&rootGroup){rootGroup.remove(o.mesh);disposeGroup(o.mesh);o.mesh=null}}
              }
            }
          }
        }
      }
    }
    if(anyHit)stats.hits++;

    const remaining=enemies.filter(e=>e.alive).length;
    if(remaining===0&&enemies.length>0){
      endMission(true);
    }else{
      syncHud();
    }
  }

  function endMission(victory){
    phase='over';
    stats.endMs=Date.now();
    shellCamTarget=null;
    A?.sfx?.chime(victory,0.95);
    const card=el('artReportCard');
    if(card){
      const durSec=Math.max(1,Math.round((stats.endMs-stats.startMs)/1000));
      const acc=stats.shots?Math.round((stats.hits/stats.shots)*100):0;
      const avgDist=stats.shots?Math.round(stats.totalDistM/stats.shots):0;
      card.innerHTML=`
        <h3>${victory?'🏆 Topçu Harekâtı Başarıyla Tamamlandı!':'💥 Batarya İmha Edildi!'}</h3>
        <div class="artRepGrid">
          <span>🎯 İmha Edilen Hedef</span><b style="color:#4ee8a0">${stats.kills} / ${enemies.length}</b>
          <span>🛸 İHA Tarama İsteği</span><b style="color:#38bdf8">${uav.scansSent}</b>
          <span>💥 Atılan Mermi / İsabet</span><b>${stats.shots} / ${stats.hits} (%${acc})</b>
          <span>📏 Ortalama Atış Mesafesi</span><b>${avgDist} m</b>
          <span>⏱ Harekât Süresi</span><b>${durSec} sn</b>
          <span>🏅 Toplam Puan</span><b style="color:#fbbf24">${stats.score}</b>
        </div>
        <div class="artRepActs">
          <button id="artRepNewBtn" type="button" class="fireBtn">🔄 Yeni Harekât</button>
        </div>
      `;
      card.hidden=false;
      if(el('artRepNewBtn'))el('artRepNewBtn').onclick=()=>{
        card.hidden=true;
        phase='deploy';
        battery.placed=false;
        if(battery.mesh&&rootGroup){rootGroup.remove(battery.mesh.grp);disposeGroup(battery.mesh.grp);battery.mesh=null}
        syncHud();
        showBanner('🔋 Yeni harekât: Topçu bataryasını haritada istediğin yere tıkla veya Otomatik Konuşlan!','ok',3.2);
      };
    }
    syncHud();
  }

  /* ─── Simülasyon Adımları (İHA Taraması, Mermiler, Karşı Batarya) ─── */
  function stepUav(dt){
    if(uav.cooldown>0)uav.cooldown=Math.max(0,uav.cooldown-dt);
    if(!uav.active)return;
    uav.timeLeft-=dt;
    uav.orbitAngle+=dt*0.95;
    const goalX=uav.centerX+Math.cos(uav.orbitAngle)*uav.orbitRad;
    const goalZ=uav.centerZ+Math.sin(uav.orbitAngle)*uav.orbitRad;
    const goalY=Math.max(groundYAt(uav.centerX,uav.centerZ)+14,22);

    const dx=goalX-uav.x,dz=goalZ-uav.z,dy=goalY-uav.y;
    const d=Math.hypot(dx,dz);
    const spd=Math.min(26,Math.max(10,d*2.5));
    if(d>0.2){
      uav.x+=(dx/d)*spd*dt;
      uav.z+=(dz/d)*spd*dt;
      uav.yaw=Math.atan2(dx,dz);
    }
    uav.y+=dy*Math.min(1,dt*2.5);

    if(uav.mesh){
      uav.mesh.grp.visible=true;
      uav.mesh.grp.position.set(uav.x,uav.y,uav.z);
      uav.mesh.grp.rotation.set(0,uav.yaw,-0.32);
      if(uav.mesh.propPivot)uav.mesh.propPivot.rotation.z+=36*dt;

      const cgY=groundYAt(uav.centerX,uav.centerZ);
      uav.mesh.ringMesh.visible=true;
      uav.mesh.ringMesh.position.set(uav.centerX,cgY+0.18,uav.centerZ);
      const pulse=0.88+Math.sin(uav.orbitAngle*3)*0.12;
      uav.mesh.ringMesh.scale.set(pulse,1,pulse);

      uav.mesh.coneMesh.visible=true;
      const uGy=groundYAt(uav.x,uav.z);
      uav.mesh.coneMesh.position.set(uav.x,(uav.y+uGy)*0.5,uav.z);
    }

    /* Tarama alanı içindeki gizli düşmanları tespit et! */
    let newSpots=0;
    for(const e of enemies){
      if(!e.alive)continue;
      const dCenter=Math.hypot(e.x-uav.centerX,e.z-uav.centerZ);
      const dDrone=Math.hypot(e.x-uav.x,e.z-uav.z);
      if(dCenter<=uav.scanRad||dDrone<=9.5){
        const wasSpotted=e.spotted;
        e.spotted=true;
        e.spottedTimer=45.0;
        e.lastSeenAt=Date.now();
        if(e.mesh)e.mesh.visible=true;
        if(!wasSpotted){
          newSpots++;
          spawnFloatText(e.x,e.y+1.2,e.z,`👁 ${e.icon} TESPİT!`,'#38bdf8');
        }
      }
    }
    if(newSpots>0){
      A?.sfx?.lockTone(true,0.85);
      showBanner(`🛸 İHA ${newSpots} YENİ DÜŞMAN TESPİT ETTİ! Yukarıdan veya Dalış Açısından ateş et!`,'uav',2.6);
      syncHud();
    }

    if(uav.timeLeft<=0){
      uav.active=false;
      uav.cooldown=5.0;
      if(uav.mesh){uav.mesh.grp.visible=false;uav.mesh.ringMesh.visible=false;uav.mesh.coneMesh.visible=false}
      showBanner('🛸 İHA üsse döndü — tespit edilen hedefler haritada işaretli kalır.','',2.0);
      syncHud();
    }
  }

  function stepShells(dt){
    for(let i=shells.length-1;i>=0;i--){
      const s=shells[i];
      const prevX=s.x,prevY=s.y,prevZ=s.z;
      s.t+=dt;
      const u=clamp(s.t/s.dur,0,1);

      /* Lazer güdümlü mermi uçuş sırasında kilitli hedefe hassas yönelir */
      if(s.guided&&s.guidedTargetId){
        const tgt=enemies.find(e=>e.id===s.guidedTargetId&&e.alive);
        if(tgt){s.tx=tgt.x;s.ty=tgt.y;s.tz=tgt.z}
      }

      s.x=s.sx+(s.tx-s.sx)*u;
      s.z=s.sz+(s.tz-s.sz)*u;
      s.y=s.sy*(1-u)+s.ty*u+4*u*(1-u)*s.arcLift;

      const vx=(s.x-prevX)/Math.max(0.001,dt);
      const vy=(s.y-prevY)/Math.max(0.001,dt);
      const vz=(s.z-prevZ)/Math.max(0.001,dt);
      s.vx=vx;s.vy=vy;s.vz=vz;

      if(s.mesh){
        s.mesh.position.set(s.x,s.y,s.z);
        if(typeof s.mesh.lookAt==='function')s.mesh.lookAt(s.x+vx,s.y+vy,s.z+vz);
      }

      /* Salkım mühimmat havada (u >= 0.72) 5 alt mühimmata bölünür! */
      if(s.cluster>1&&!s.splitDone&&u>=0.72){
        s.splitDone=true;
        spawnExplosion(s.x,s.y,s.z,0xf43f5e,12,0.36);
        A?.sfx?.flare(0.85);
        for(let k=0;k<s.cluster;k++){
          const ang=(k/s.cluster)*Math.PI*2+0.3;
          const rad=2.4+Math.random()*2.4;
          const stx=s.tx+Math.cos(ang)*rad,stz=s.tz+Math.sin(ang)*rad;
          const sty=groundYAt(stx,stz);
          const sm=createShell3D(0xf43f5e,0.72);
          sm.position.set(s.x,s.y,s.z);
          fxGroup.add(sm);
          shells.push({
            id:s.id+'_sub'+k,isPlayer:true,typeId:'he',
            x:s.x,y:s.y,z:s.z,sx:s.x,sy:s.y,sz:s.z,
            tx:stx,ty:sty,tz:stz,t:0,dur:Math.max(0.38,s.dur*0.28),arcLift:0.6,
            dmg:s.dmg,splash:s.splash,guided:false,guidedTargetId:'',cluster:0,splitDone:true,
            trailCd:0,col:0xf43f5e,mesh:sm
          });
        }
      }

      /* Parlak balistik duman izi */
      s.trailCd+=dt;
      if(s.trailCd>=0.025&&fxGroup&&A?.THREE){
        s.trailCd=0;
        const mat=new A.THREE.MeshBasicMaterial({color:s.isPlayer?0xfef08a:0xf87171,transparent:true,opacity:0.7});
        mat.userData={ownMat:true};
        const pm=new A.THREE.Mesh(A.G?.ball||new A.THREE.SphereGeometry(0.14,5,4),mat);
        pm.position.set(s.x,s.y,s.z);pm.scale.setScalar(0.20);
        fxGroup.add(pm);
        fxList.push({mesh:pm,age:0,max:0.55,vx:0,vy:0.2,vz:0,s0:0.20,grav:0});
      }

      const gy=groundYAt(s.x,s.z);
      if(u>=1||s.y<=gy+0.12){
        if(s.mesh&&fxGroup){fxGroup.remove(s.mesh);disposeGroup(s.mesh)}
        shells.splice(i,1);
        if(shellCamTarget===s)shellCamTarget=null;
        detonateShell(s,s.x,gy,s.z);
      }
    }
  }

  function stepEnemies(dt){
    for(const e of enemies){
      if(!e.alive)continue;
      if(e.mesh?.userData?.dish)e.mesh.userData.dish.rotation.y+=dt*2.4;
      if(e.spotted&&e.spottedTimer>0){
        e.spottedTimer=Math.max(0,e.spottedTimer-dt);
      }
      /* Aynı mevziden 3+ atış yapıldıysa canlı düşman obüsleri karşı batarya ateşi açabilir! */
      if(e.canReturnFire&&battery.placed&&battery.shotsAtSamePos>=3){
        e.counterCd-=dt;
        if(e.counterCd<=0){
          e.counterCd=11+Math.random()*6;
          const scatter=3.2;
          const tx=battery.x+(Math.random()-0.5)*scatter*2;
          const tz=battery.z+(Math.random()-0.5)*scatter*2;
          const ty=groundYAt(tx,tz);
          const b=computeBallistics(e.x,e.y+1.2,e.z,tx,ty,tz,SHELL_TYPES.he);
          const sm=createShell3D(0xef4444,1.0);
          sm.position.set(e.x,e.y+1.2,e.z);
          fxGroup.add(sm);
          shells.push({
            id:'cb_'+Date.now().toString(36),isPlayer:false,typeId:'he',
            x:e.x,y:e.y+1.2,z:e.z,sx:e.x,sy:e.y+1.2,sz:e.z,
            tx,ty,tz,t:0,dur:b.dur,arcLift:b.arcLift,
            dmg:55,splash:4.2,guided:false,cluster:0,splitDone:true,
            trailCd:0,col:0xef4444,mesh:sm
          });
          A?.sfx?.warnBeep(0.8);
          showBanner('🚨 DÜŞMAN OBÜSÜ KARŞI ATEŞ AÇTI! Mevzi değiştir veya düşman obüsünü vur!','',2.4);
        }
      }
    }
  }

  /* ─── 3 Kamera Modu: Yukarıdan Bakış / Mermi Dalış Açısı / Batarya + Mermi Takip ─── */
  function updateArtilleryCamera(dt){
    if(!A?.cam)return;
    const panSpd=26*camFocus.zoom;
    const w=keysDown.has('w')||keysDown.has('arrowup');
    const s=keysDown.has('s')||keysDown.has('arrowdown');
    const a=keysDown.has('a')||keysDown.has('arrowleft');
    const d=keysDown.has('d')||keysDown.has('arrowright');
    const N=A.getN();

    if((phase==='combat'||phase==='deploy')&&!shellCamTarget){
      if(phase==='combat'&&camMode==='dive'&&battery.placed){
        /* Dalış kamerasında W/S hedefi ileri-geri, A/D sağa-sola kaydırır (bataryaya göre!) */
        const dirAng=Math.atan2(aim.x-battery.x,aim.z-battery.z);
        const fx=Math.sin(dirAng),fz=Math.cos(dirAng);
        const rx=Math.cos(dirAng),rz=-Math.sin(dirAng);
        const mvF=(w?1:0)-(s?1:0),mvR=(d?1:0)-(a?1:0);
        if(mvF||mvR){
          setAimPoint(aim.x+(fx*mvF-rx*mvR)*panSpd*0.55*dt,aim.z+(fz*mvF-rz*mvR)*panSpd*0.55*dt,true);
          camFocus.x=aim.x;camFocus.z=aim.z;
        }
      }else{
        /* Kamera yönüne (camFocus.yaw) göre doğal WASD harita kaydırma! */
        const mvF=(w?1:0)-(s?1:0),mvR=(d?1:0)-(a?1:0);
        if(mvF||mvR){
          const sy=Math.sin(camFocus.yaw),cy=Math.cos(camFocus.yaw);
          const dx=(-sy*mvF+cy*mvR)*panSpd*dt;
          const dz=(-cy*mvF-sy*mvR)*panSpd*dt;
          camFocus.x=clamp(camFocus.x+dx,-N/2+2,N/2-2);
          camFocus.z=clamp(camFocus.z+dz,-N/2+2,N/2-2);
        }
      }
    }

    let cx,cy,cz,lx,ly,lz;
    if(shellCamTarget&&shellCamTarget.mesh){
      /* 🚀 Mermi Dalış Takip Kamerası: merminin hemen arkasından hedefe doğru süzülür! */
      const sh=shellCamTarget;
      const hLen=Math.max(0.1,Math.hypot(sh.tx-sh.sx,sh.tz-sh.sz));
      const dx=(sh.tx-sh.sx)/hLen,dz=(sh.tz-sh.sz)/hLen;
      cx=sh.x-dx*6.5;
      cz=sh.z-dz*6.5;
      cy=Math.max(groundYAt(cx,cz)+2.0,sh.y+3.8);
      lx=sh.x+dx*5;ly=sh.y-2.5;lz=sh.z+dz*5;
    }else if(phase==='combat'&&camMode==='dive'&&battery.placed){
      /* 📐 Mermi Dalış Açısı Görüşü: tam merminin hedefe iniş vektöründen aşağı bakar! */
      const shDef=SHELL_TYPES[activeShellId]||SHELL_TYPES.he;
      const b=computeBallistics(battery.x,battery.y+1.2,battery.z,aim.x,aim.y,aim.z,shDef);
      const dirAng=Math.atan2(aim.x-battery.x,aim.z-battery.z);
      const distCam=19*camFocus.zoom;
      const horizBack=Math.cos(b.diveAngleRad)*distCam;
      const vertUp=Math.sin(b.diveAngleRad)*distCam;
      cx=aim.x-Math.sin(dirAng)*horizBack;
      cz=aim.z-Math.cos(dirAng)*horizBack;
      cy=Math.max(groundYAt(cx,cz)+2.2,aim.y+vertUp);
      lx=aim.x;ly=aim.y+0.3;lz=aim.z;
    }else if(phase==='combat'&&camMode==='battery'&&battery.placed){
      /* 🔋 Batarya Görüşü */
      const behind=battery.yaw+Math.PI+0.35;
      cx=battery.x+Math.sin(behind)*9.5;
      cz=battery.z+Math.cos(behind)*9.5;
      cy=Math.max(groundYAt(cx,cz)+1.5,battery.y+4.6);
      lx=battery.x+Math.sin(battery.yaw)*6;
      ly=battery.y+2.2;
      lz=battery.z+Math.cos(battery.yaw)*6;
    }else{
      /* 🗺 Serbest Eğimli / Tepeden Taktik Harita Görüşü (Sağ sürükle ile istediğin açıda bırak!) */
      const gY=groundYAt(camFocus.x,camFocus.z);
      const rDist=44*camFocus.zoom;
      const horiz=Math.cos(camFocus.pitch)*rDist;
      const vert=Math.sin(camFocus.pitch)*rDist;
      cx=camFocus.x+Math.sin(camFocus.yaw)*horiz;
      cz=camFocus.z+Math.cos(camFocus.yaw)*horiz;
      cy=Math.max(groundYAt(cx,cz)+1.8,gY+vert);
      lx=camFocus.x;ly=gY;lz=camFocus.z;
    }

    const alpha=1-Math.exp(-8.5*dt);
    if(A.cam.position){
      A.cam.position.x+=(cx-A.cam.position.x)*alpha;
      A.cam.position.y+=(cy-A.cam.position.y)*alpha;
      A.cam.position.z+=(cz-A.cam.position.z)*alpha;
    }
    if(typeof A.cam.lookAt==='function')A.cam.lookAt(lx,ly,lz);
    if(A.target?.set)A.target.set(lx,ly,lz);
  }

  /* ─── Taktik Mini Harita (Tıklayınca İHA Gönder / Odaklan!) ─── */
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
        const shade=0.72+Math.min(0.65,hi*0.015);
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
    const box=el('artMinimapBox'),cv=el('artMinimapCanvas');
    if(!box||!cv)return;
    box.hidden=!showMinimap;
    box.classList.toggle('big',mmBig);
    box.classList.toggle('uavArmed',phase==='combat'&&uavSelectMode);
    if(!showMinimap||!A)return;
    const g=cv.getContext('2d');if(!g)return;
    const sz=cv.width,N=A.getN();
    buildMinimapBg(false);
    g.clearRect(0,0,sz,sz);
    if(mmBgCanvas&&g.drawImage)g.drawImage(mmBgCanvas,0,0,sz,sz);

    const toMm=(wx,wz)=>[clamp((wx/N+0.5)*sz,4,sz-4),clamp((wz/N+0.5)*sz,4,sz-4)];

    /* Fiziksel olarak merminin ulaşamadığı KIRMIZI ölü bölgeler + menzil sınırı */
    if(phase==='combat'&&showDeadZones&&mmReachCanvas&&g.drawImage){
      g.drawImage(mmReachCanvas,0,0,sz,sz);
      if(battery.placed){
        const {maxR}=getShellRangeSpec(SHELL_TYPES[activeShellId]||SHELL_TYPES.he);
        const [bx,by]=toMm(battery.x,battery.z);
        g.save&&g.save();
        g.strokeStyle='rgba(248,113,113,0.75)';g.lineWidth=1.2;
        if(g.setLineDash)g.setLineDash([4,3]);
        g.beginPath();g.arc(bx,by,(maxR/N)*sz,0,Math.PI*2);g.stroke();
        if(g.setLineDash)g.setLineDash([]);
        g.restore&&g.restore();
      }
    }

    /* İHA tarama önizleme dairesi (mini haritada fare gezdirirken nereyi tarayacağını net gösterir!) */
    if(phase==='combat'&&mmHover){
      const [hx,hy]=toMm(mmHover.wx,mmHover.wz);
      const rPx=(uav.scanRad/N)*sz;
      g.save&&g.save();
      g.strokeStyle=uavSelectMode?'#38bdf8':'rgba(125,211,252,0.55)';
      g.fillStyle=uavSelectMode?'rgba(56,189,248,0.18)':'rgba(56,189,248,0.08)';
      g.lineWidth=1.5;
      if(g.setLineDash)g.setLineDash([4,3]);
      g.beginPath();g.arc(hx,hy,rPx,0,Math.PI*2);g.fill();g.stroke();
      if(g.setLineDash)g.setLineDash([]);
      g.fillStyle='#38bdf8';g.beginPath();g.arc(hx,hy,2.5,0,Math.PI*2);g.fill();
      g.restore&&g.restore();
    }

    /* İHA tarama dairesi */
    if(uav.active){
      const [ux,uy]=toMm(uav.centerX,uav.centerZ);
      const rPx=(uav.scanRad/N)*sz;
      g.fillStyle='rgba(56,189,248,0.16)';
      g.strokeStyle='#38bdf8';g.lineWidth=1.6;
      g.beginPath();g.arc(ux,uy,rPx,0,Math.PI*2);g.fill();g.stroke();
      const [dx,dy]=toMm(uav.x,uav.z);
      g.fillStyle='#e0f2fe';g.beginPath();g.arc(dx,dy,3,0,Math.PI*2);g.fill();
    }

    /* Tespit edilen düşmanlar (gizli olanlar görünmez!) */
    for(const e of enemies){
      if(!e.alive||!e.spotted)continue;
      const [ex,ey]=toMm(e.x,e.z);
      g.fillStyle='#ef4444';g.strokeStyle='#fef08a';g.lineWidth=1.2;
      g.beginPath();g.arc(ex,ey,4,0,Math.PI*2);g.fill();g.stroke();
    }

    /* Batarya + nişangâh hattı */
    if(battery.placed){
      const [bx,by]=toMm(battery.x,battery.z);
      const [ax,ay]=toMm(aim.x,aim.z);
      g.strokeStyle='rgba(253,224,71,0.55)';g.lineWidth=1.2;
      g.beginPath();g.moveTo(bx,by);g.lineTo(ax,ay);g.stroke();
      g.fillStyle='#4ee8a0';g.strokeStyle='#0f172a';g.lineWidth=1.4;
      g.beginPath();g.rect(bx-4,by-4,8,8);g.fill();g.stroke();
      g.strokeStyle='#fde047';g.beginPath();g.arc(ax,ay,4.5,0,Math.PI*2);g.stroke();
    }

    /* Havadaki mermiler */
    for(const sh of shells){
      const [sx,sy]=toMm(sh.x,sh.z);
      g.fillStyle=sh.isPlayer?'#ffffff':'#f87171';
      g.beginPath();g.arc(sx,sy,2.4,0,Math.PI*2);g.fill();
    }
  }

  /* ─── HUD & Telemetri ─── */
  function syncHud(){
    const isCombat=phase==='combat';
    if(el('artAutoDepBtn'))el('artAutoDepBtn').hidden=phase!=='deploy';
    if(el('artUavBtn')){
      el('artUavBtn').hidden=!isCombat;
      el('artUavBtn').classList.toggle('armed',uavSelectMode);
      el('artUavBtn').textContent=uavSelectMode?'📍 Tarama Bölgesine Tıkla!':(uav.active?`🛸 İHA Havada (${Math.ceil(uav.timeLeft)}s)`:(uav.cooldown>0?`⏳ İHA (${uav.cooldown.toFixed(0)}s)`:'🛸 İHA Tara (Q)'));
    }
    if(el('artCamBtn')){
      el('artCamBtn').hidden=!isCombat;
      el('artCamBtn').textContent=(CAM_LABELS[camMode]||camMode)+' (C)';
    }
    if(el('artTiltBtn')){
      el('artTiltBtn').hidden=isCombat&&camMode!=='overhead';
      el('artTiltBtn').textContent=camFocus.pitch>1.15?'🔽 Eğik Bakış (V)':'⬆️ Tepeden Bakış (V)';
    }
    if(el('artFollowBtn')){
      el('artFollowBtn').hidden=!isCombat;
      el('artFollowBtn').classList.toggle('on',shellFollowEnabled);
    }
    if(el('artDeadBtn')){
      el('artDeadBtn').hidden=!isCombat;
      el('artDeadBtn').classList.toggle('on',showDeadZones);
    }
    if(deadZoneMesh)deadZoneMesh.visible=showDeadZones&&isCombat;
    if(el('artRelocBtn')){
      el('artRelocBtn').hidden=!isCombat;
      el('artRelocBtn').classList.toggle('on',relocateMode);
    }
    if(el('artNextTgtBtn'))el('artNextTgtBtn').hidden=!isCombat||!enemies.some(e=>e.alive&&e.spotted);
    if(el('artTopBar'))el('artTopBar').hidden=!menusVisible;
    if(el('artBottomBar'))el('artBottomBar').hidden=!menusVisible||mobPadOn;
    if(el('artLeftHud'))el('artLeftHud').hidden=!isCombat||!menusVisible;
    if(el('artRightHud'))el('artRightHud').hidden=!isCombat||!menusVisible;
    if(el('artMobPad'))el('artMobPad').hidden=!mobPadOn;
    if(el('artQuickMenuBtn')){
      el('artQuickMenuBtn').classList.toggle('on',menusVisible);
      el('artQuickMenuBtn').textContent=menusVisible?'✕ Menü':'☰ Menü';
    }
    if(el('artQuickMapBtn')){
      el('artQuickMapBtn').classList.toggle('on',showMinimap);
      el('artQuickMapBtn').textContent=showMinimap?'🗺 Harita':'🗺+ Harita';
    }
    if(el('artQuickMobBtn'))el('artQuickMobBtn').classList.toggle('on',mobPadOn);
    if(el('artMobFireBtn'))el('artMobFireBtn').hidden=!isCombat;
    if(el('artMobUavBtn'))el('artMobUavBtn').hidden=!isCombat;
    if(el('artMobTgtBtn'))el('artMobTgtBtn').hidden=!isCombat;
    if(el('artMobCamBtn'))el('artMobCamBtn').hidden=!isCombat;
    if(el('artMmUavBtn')){
      el('artMmUavBtn').hidden=!isCombat;
      el('artMmUavBtn').classList.toggle('on',uavSelectMode);
    }
    if(el('artMmHint')){
      el('artMmHint').textContent=!isCombat
        ?'Batarya kurmak için tıkla'
        :(uavSelectMode?'🛸 İHA Seçili — Taramak istediğin yere tıkla!':'Sol Tık: Odakla · Sağ Tık: 🛸 İHA Tara');
    }
    if(el('artMinimapBox'))el('artMinimapBox').classList.toggle('uavArmed',isCombat&&uavSelectMode);

    /* Mühimmat butonları */
    ['he','guided','cluster'].forEach(id=>{
      const b=el('artAmmo_'+id);
      if(!b)return;
      b.classList.toggle('on',activeShellId===id);
      const cnt=id==='he'?'∞':String(battery.ammo[id]||0);
      b.innerHTML=`<span>${SHELL_TYPES[id].icon} ${SHELL_TYPES[id].short}</span><b>${cnt}</b>`;
    });
    renderTelemetry();
  }

  function renderTelemetry(){
    const pill=el('artPhasePill'),rh=el('artRightHud'),dc=el('artDiveCross'),dl=el('artDiveLbl');
    const alive=enemies.filter(e=>e.alive).length;
    const spotted=enemies.filter(e=>e.alive&&e.spotted).length;
    const distM=battery.placed?Math.round(Math.hypot(aim.x-battery.x,aim.z-battery.z)*UNIT_TO_M):0;
    const lockedE=aim.lockedEnemyId?enemies.find(e=>e.id===aim.lockedEnemyId&&e.alive&&e.spotted):null;

    const blockLbl=aim.blockReason==='menzil'?'⛔ MENZİL DIŞI':(aim.blockReason==='yakin'?'⛔ ÇOK YAKIN':'⛔ DAĞ ENGELİ!');
    if(dc){
      const showDiveCross=phase==='combat'&&camMode==='dive'&&!shellCamTarget;
      dc.hidden=!showDiveCross;
      if(showDiveCross){
        dc.classList.toggle('locked',!!lockedE&&!aim.blocked);
        dc.classList.toggle('blocked',!!aim.blocked);
        if(dl){
          dl.textContent=aim.blocked
            ?`${blockLbl} · ${distM}m`
            :(lockedE?`🎯 ${lockedE.name} · ${distM}m · ${aim.diveAngleDeg}°`:`📐 Dalış ${aim.diveAngleDeg}° · ${distM}m · ${aim.flightTime.toFixed(1)}s`);
        }
      }
    }

    if(pill){
      if(phase==='deploy'){
        pill.textContent=`🔋 TOPÇU KONUŞLANDIRMA — Haritada kuru bir yere tıkla veya Otomatik Konuşlan`;
      }else if(phase==='over'){
        pill.textContent=`🏆 HAREKÂT BİTTİ · İmha: ${stats.kills}/${enemies.length} · Puan: ${stats.score}`;
      }else{
        const modeTxt=uavSelectMode?'🛸 İHA HEDEFİ SEÇ (Haritaya/Mini Haritaya Tıkla)':(relocateMode?'🚚 YENİ MEVZİ SEÇ':CAM_LABELS[camMode]);
        pill.textContent=`${modeTxt} · 🎯 Tespit: ${spotted} · Kalan: ${alive}/${enemies.length}`;
      }
    }
    if(rh&&phase==='combat'){
      const shDef=SHELL_TYPES[activeShellId]||SHELL_TYPES.he;
      const relPct=shDef.reload?Math.round((1-battery.reload/shDef.reload)*100):100;
      rh.innerHTML=`
        <div style="color:#4ee8a0">BATARYA HP: <b>${Math.round(battery.hp)}/${battery.maxHp}</b></div>
        <div style="color:#fde68a">MESAFE: <b>${distM} m</b></div>
        <div style="color:#7dd3fc">DALIŞ AÇISI: <b>${aim.diveAngleDeg}°</b></div>
        <div>UÇUŞ SÜRESİ: <b>${aim.flightTime.toFixed(1)} sn</b></div>
        <div style="color:${aim.blocked?'#f87171':'#a7f3d0'}">${aim.blocked?blockLbl:'✓ ATIŞA UYGUN'}</div>
        <div class="mute">🌬 Rüzgâr: ${windSpeed} m/s ${windDirLbl}</div>
        <div style="margin-top:3px;color:${battery.reload<=0.02?'#4ee8a0':'#fbbf24'}">${battery.reload<=0.02?'🟢 ATEŞE HAZIR':`⏳ DOLUM ${battery.reload.toFixed(1)}s`}</div>
        <div class="artBarWrap"><div class="artBarFill" style="width:${relPct}%"></div></div>
      `;
    }
  }

  /* ─── Online Senkronizasyon (A.net) ─── */
  function sendMyState(){
    if(!mounted||!isOnline()||!A?.net||!battery.placed)return;
    A.net.send('state',{
      name:myName(),x:+battery.x.toFixed(2),z:+battery.z.toFixed(2),
      yaw:+battery.yaw.toFixed(2),elev:+battery.elev.toFixed(2)
    });
  }

  function wireNet(){
    unwireNet();
    if(!A?.net)return;
    netUnsubs.push(A.net.on('reqState',()=>sendMyState()));
    netUnsubs.push(A.net.on('state',(p,fromId)=>{
      if(!p||!fromId||fromId===myPeerId())return;
      ensureSceneRoot();
      let rb=remoteBatteries.get(fromId);
      if(!rb){
        const mesh=buildArtilleryMesh(0x0369a1,`🔋 ${p.name||'Dost'}`);
        rootGroup.add(mesh.grp);
        rb={id:fromId,mesh,ts:Date.now()};
        remoteBatteries.set(fromId,rb);
      }
      rb.ts=Date.now();
      rb.mesh.grp.position.set(p.x,groundYAt(p.x,p.z),p.z);
      rb.mesh.turret.rotation.y=p.yaw||0;
      rb.mesh.barrelPivot.rotation.x=-(p.elev||0.75);
    }));
    netUnsubs.push(A.net.on('fire',(m,fromId)=>{
      if(!m||!fromId||fromId===myPeerId())return;
      ensureSceneRoot();
      const mesh=createShell3D(m.col||0x38bdf8,1.0);
      mesh.position.set(m.sx,m.sy,m.sz);
      fxGroup.add(mesh);
      A?.sfx?.cannon(1.3,0.75,m.sx,m.sz);
      shells.push({
        id:'rem_'+Date.now(),isPlayer:false,typeId:m.typeId||'he',
        x:m.sx,y:m.sy,z:m.sz,sx:m.sx,sy:m.sy,sz:m.sz,
        tx:m.tx,ty:m.ty,tz:m.tz,t:0,dur:m.dur||2.2,arcLift:m.arcLift||10,
        dmg:0,splash:0,guided:false,cluster:0,splitDone:true,trailCd:0,col:m.col||0x38bdf8,mesh
      });
    }));
    if(isOnline()){sendMyState();A.net.send('reqState',{})}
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
      if(warnTimer===0&&el('artWarnBanner'))el('artWarnBanner').hidden=true;
    }

    if(battery.reload>0){
      const prev=battery.reload;
      battery.reload=Math.max(0,battery.reload-dt);
      if(prev>0&&battery.reload===0)A?.sfx?.reloadReady(0.85);
    }
    if(battery.recoil>0){
      battery.recoil=Math.max(0,battery.recoil-dt*2.4);
      if(battery.mesh?.barrel)battery.mesh.barrel.position.z=1.22-battery.recoil*0.65;
    }

    /* Parçacık & yüzen yazı animasyonları */
    for(let i=fxList.length-1;i>=0;i--){
      const p=fxList[i];p.age+=dt;
      if(p.age>=p.max){
        if(fxGroup)fxGroup.remove(p.mesh);
        if(p.mesh.material)try{p.mesh.material.dispose()}catch(_){}
        fxList.splice(i,1);continue;
      }
      if(p.grav)p.vy-=p.grav*dt;
      p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
      p.mesh.scale.setScalar(Math.max(0.01,(1-p.age/p.max)*p.s0));
    }
    for(let i=floatTexts.length-1;i>=0;i--){
      const f=floatTexts[i];f.age+=dt;
      if(f.age>=f.max){
        if(fxGroup)fxGroup.remove(f.sp);
        if(f.sp.material){if(f.sp.material.map)try{f.sp.material.map.dispose()}catch(_){} try{f.sp.material.dispose()}catch(_){}}
        floatTexts.splice(i,1);continue;
      }
      f.sp.position.y+=dt*1.5;
    }

    if(phase==='combat'){
      stepUav(dt);
      stepShells(dt);
      stepEnemies(dt);
      if(battery.placed){
        const desiredYaw=Math.atan2(aim.x-battery.x,aim.z-battery.z);
        battery.yaw+=angleDiff(desiredYaw,battery.yaw)*Math.min(1,dt*6);
        if(battery.mesh)battery.mesh.turret.rotation.y=battery.yaw;
      }
      arcClock+=dt;
      if(arcClock>=0.08){arcClock=0;rebuildTrajectoryPreview()}
    }

    updateArtilleryCamera(dt);

    if(A?.sfx){
      if(uav.active){
        A.sfx.startLoop('uavProp','propEngine');
        A.sfx.updateLoop('uavProp',{throttle:0.42,active:true});
      }else{
        A.sfx.stopLoop('uavProp');
      }
    }

    hudClock+=dt;
    if(hudClock>=0.09){hudClock=0;renderTelemetry()}
    mmClock+=dt;
    if(mmClock>=0.12){mmClock=0;renderMinimap()}

    if(A.R&&A.scene&&A.cam)A.R.render(A.scene,A.cam);
  }

  /* ─── HUD Oluşturma ─── */
  function focusNextSpottedEnemy(){
    const list=enemies.filter(e=>e.alive&&e.spotted);
    if(!list.length)return;
    let best=list[0],bestIdx=0;
    for(let i=0;i<list.length;i++){
      if(Math.hypot(list[i].x-aim.x,list[i].z-aim.z)<1.5){bestIdx=(i+1)%list.length;break}
    }
    best=list[bestIdx];
    setAimPoint(best.x,best.z,true);
    camFocus.x=best.x;camFocus.z=best.z;
    rebuildTrajectoryPreview();
    showBanner(`🎯 ${best.icon} ${best.name} nişangâhta! [Sol Tık / Boşluk] ile ateşle!`,'ok',1.8);
  }

  function buildHud(){
    const host=A.hudHost;if(!host)return;

    const top=document.createElement('div');
    top.id='artTopBar';top.className='gGlass';
    top.innerHTML=`
      <button id="artAutoDepBtn" type="button" class="fireBtn">🎲 Otomatik Konuşlan &amp; Başla</button>
      <button id="artUavBtn" type="button" class="uavBtn" hidden title="İHA keşif dronu tarama isteği gönder (Q)">🛸 İHA Tara (Q)</button>
      <button id="artCamBtn" type="button" hidden title="Taktik Bakış / Mermi Dalış Açısı / Batarya (C)">🗺 Taktik Bakış (C)</button>
      <button id="artTiltBtn" type="button" title="Eğik 3B görünüm ile dik tepeden görünüm arasında hızlı geç (V)">⬆️ Tepeden Bakış (V)</button>
      <button id="artNextTgtBtn" type="button" hidden title="Tespit edilen düşmana kilitle (Tab)">🎯 Tespitli Hedefe Odaklan</button>
      <button id="artFollowBtn" type="button" class="on" hidden title="Ateş edince kamerayı merminin dalışına bağla">🎥 Mermi Takip</button>
      <button id="artDeadBtn" type="button" class="on" hidden title="Merminin fiziksel olarak ulaşamadığı ölü bölgeleri haritada kırmızı göster">🔴 Ölü Bölge</button>
      <button id="artRelocBtn" type="button" hidden title="Topçu bataryasını başka bir noktaya taşı">🚚 Mevzi Taşı</button>
    `;

    const pill=document.createElement('div');pill.id='artPhasePill';
    const warn=document.createElement('div');warn.id='artWarnBanner';warn.hidden=true;

    const lh=document.createElement('div');lh.id='artLeftHud';lh.className='gGlass';lh.hidden=true;
    lh.innerHTML=`
      <div style="font-size:11px;color:var(--mute);margin-bottom:2px">MÜHİMMAT SEÇİMİ</div>
      <div class="artAmmoRow">
        <button id="artAmmo_he" type="button" class="artAmmoBtn on"><span>💥 1 · HE</span><b>∞</b></button>
        <button id="artAmmo_guided" type="button" class="artAmmoBtn"><span>🎯 2 · Güdümlü</span><b>8</b></button>
        <button id="artAmmo_cluster" type="button" class="artAmmoBtn"><span>🔥 3 · Salkım</span><b>6</b></button>
      </div>
      <button id="artFireBtn" type="button" class="fireBtn" style="margin-top:4px;padding:6px">💥 ATEŞ ET (Boşluk)</button>
    `;

    const rh=document.createElement('div');rh.id='artRightHud';rh.className='gGlass';rh.hidden=true;
    const dc=document.createElement('div');dc.id='artDiveCross';dc.hidden=true;
    dc.innerHTML=`<div id="artDiveRing"></div><div id="artDiveLbl">📐 Dalış 56°</div>`;
    const rep=document.createElement('div');rep.id='artReportCard';rep.className='gGlass';rep.hidden=true;

    const mmBox=document.createElement('div');mmBox.id='artMinimapBox';mmBox.className='gGlass';
    mmBox.innerHTML=`
      <div class="artMmHead">
        <span style="margin-right:auto">🗺 Taktik Harita</span>
        <button id="artMmUavBtn" type="button" hidden title="Mini haritadan İHA tarama bölgesi seç">🛸 İHA</button>
        <button id="artMmSizeBtn" type="button" title="Mini haritayı büyüt / küçült">⛶</button>
        <button id="artMmHideBtn" type="button" title="Gizle (M)">×</button>
      </div>
      <canvas id="artMinimapCanvas" width="168" height="168"></canvas>
      <div id="artMmHint" class="artMmHint">Sol Tık: Odakla · Sağ Tık: 🛸 İHA Tara</div>
    `;

    const quick=document.createElement('div');quick.id='artQuickBar';quick.className='gGlass';
    quick.innerHTML=`
      <button id="artQuickMenuBtn" type="button" class="on" title="Üst/yan menüleri gizle veya göster">✕ Menü</button>
      <button id="artQuickMapBtn" type="button" class="on" title="Mini haritayı gizle veya göster (M)">🗺 Harita</button>
      <button id="artQuickMobBtn" type="button" title="Dokunmatik mobil kontrolleri aç/kapat">🕹️ Mobil</button>
    `;

    const mob=document.createElement('div');mob.id='artMobPad';mob.hidden=!mobPadOn;
    mob.innerHTML=`
      <div class="artMobCol">
        <div class="artMobRow" style="justify-content:flex-start">
          <button id="artMobZoomIn" type="button" class="artMobBtn" title="Yakınlaş">+</button>
          <button id="artMobZoomOut" type="button" class="artMobBtn" title="Uzaklaş">−</button>
          <button id="artMobTilt" type="button" class="artMobBtn" title="Eğik / Tepeden">📐</button>
        </div>
        <div class="artMobGrid">
          <span></span><button id="artMobUp" type="button" class="artMobBtn">▲</button><span></span>
          <button id="artMobLeft" type="button" class="artMobBtn">◀</button>
          <button id="artMobRot" type="button" class="artMobBtn" title="Kamerayı döndür">↻</button>
          <button id="artMobRight" type="button" class="artMobBtn">▶</button>
          <span></span><button id="artMobDown" type="button" class="artMobBtn">▼</button><span></span>
        </div>
      </div>
      <div class="artMobCol" style="align-items:flex-end">
        <div class="artMobRow">
          <button id="artMobCamBtn" type="button" class="artMobBtn" style="padding:0 10px" title="Taktik / Dalış Açısı">🎥 Açı</button>
          <button id="artMobTgtBtn" type="button" class="artMobBtn" style="padding:0 10px" title="Tespitli hedefe kilitle">🎯 Hedef</button>
        </div>
        <div class="artMobRow">
          <button id="artMobUavBtn" type="button" class="artMobBtn uav">🛸 İHA</button>
          <button id="artMobFireBtn" type="button" class="artMobBtn fire">💥 ATEŞ</button>
        </div>
      </div>
    `;

    const bot=document.createElement('div');bot.id='artBottomBar';bot.className='gGlass';
    bot.innerHTML=`<span><b>Sol Tık / Boşluk</b>: Ateş Et · <b>Sağ Tık</b>: İHA Tara · <b>Sağ Sürükle</b>: Kamerayı Eğ &amp; Döndür · <b>WASD / Orta Sürükle</b>: Haritada Gez · <b>V</b>: Eğik/Tepeden · <b>C</b>: Dalış Açısı · <b>Tab</b>: Hedefe Kilitle</span>`;

    host.append(quick,top,pill,warn,lh,rh,dc,rep,mmBox,mob,bot);
    [quick,top,lh,rep,mmBox,mob,bot].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));

    el('artQuickMenuBtn').onclick=()=>{menusVisible=!menusVisible;syncHud()};
    el('artQuickMapBtn').onclick=()=>{showMinimap=!showMinimap;syncHud();renderMinimap()};
    el('artQuickMobBtn').onclick=()=>{
      mobPadOn=!mobPadOn;
      touchPts.clear();twoFingerPrev=null;
      if(mobPadOn)showBanner('📱 Mobil Mod: 1 Parmak Gez/Ateş · Uzun Bas: 🛸 İHA · 2 Parmak: Zoom / Eğim / Döndür','uav',3.2);
      syncHud();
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
    bindHold('artMobUp','w');bindHold('artMobDown','s');
    bindHold('artMobLeft','a');bindHold('artMobRight','d');
    if(el('artMobZoomIn'))el('artMobZoomIn').onclick=()=>{camFocus.zoom=clamp(camFocus.zoom-0.18,0.45,1.85)};
    if(el('artMobZoomOut'))el('artMobZoomOut').onclick=()=>{camFocus.zoom=clamp(camFocus.zoom+0.18,0.45,1.85)};
    if(el('artMobTilt'))el('artMobTilt').onclick=()=>el('artTiltBtn')?.onclick?.();
    if(el('artMobRot'))el('artMobRot').onclick=()=>{camFocus.yaw+=Math.PI*0.25};
    if(el('artMobCamBtn'))el('artMobCamBtn').onclick=()=>el('artCamBtn')?.onclick?.();
    if(el('artMobTgtBtn'))el('artMobTgtBtn').onclick=focusNextSpottedEnemy;
    if(el('artMobUavBtn'))el('artMobUavBtn').onclick=()=>el('artUavBtn')?.onclick?.();
    if(el('artMobFireBtn'))el('artMobFireBtn').onclick=()=>fireArtillery(aim.x,aim.z);

    el('artAutoDepBtn').onclick=autoDeployAndStart;
    el('artUavBtn').onclick=()=>{
      if(phase!=='combat')return;
      if(uav.cooldown>0&&!uav.active){
        showBanner(`⏳ İHA yakıt ikmalinde (${uav.cooldown.toFixed(1)}s)…`,'',1.4);
        return;
      }
      uavSelectMode=!uavSelectMode;
      relocateMode=false;
      if(uavSelectMode)showBanner('🛸 İHA taraması için haritada veya mini haritada bir bölgeye tıkla!','uav',3.0);
      syncHud();
    };
    el('artCamBtn').onclick=()=>{
      const idx=(CAM_MODES.indexOf(camMode)+1)%CAM_MODES.length;
      camMode=CAM_MODES[idx];
      if(camMode==='dive')showBanner('📐 Mermi Dalış Açısı Görüşü — hedefe merminin dalış açısıyla bakıyorsun!','ok',2.4);
      else if(camMode==='overhead')showBanner('🗺 Taktik Bakış — Sağ sürükle ile kamerayı istediğin gibi eğip döndürebilirsin!','ok',2.2);
      syncHud();
    };
    el('artTiltBtn').onclick=()=>{
      camFocus.pitch=camFocus.pitch>1.15?0.62:1.42;
      syncHud();
    };
    el('artNextTgtBtn').onclick=focusNextSpottedEnemy;
    el('artFollowBtn').onclick=()=>{shellFollowEnabled=!shellFollowEnabled;syncHud()};
    if(el('artDeadBtn'))el('artDeadBtn').onclick=()=>{showDeadZones=!showDeadZones;syncHud();renderMinimap()};
    el('artRelocBtn').onclick=()=>{
      relocateMode=!relocateMode;uavSelectMode=false;
      if(relocateMode)showBanner('🚚 Bataryayı taşımak için haritada yeni kuru bir noktaya tıkla!','ok',2.6);
      syncHud();
    };
    ['he','guided','cluster'].forEach(id=>{
      const b=el('artAmmo_'+id);
      if(b)b.onclick=()=>{activeShellId=id;rebuildReachabilityOverlay();rebuildTrajectoryPreview();syncHud()};
    });
    el('artFireBtn').onclick=()=>fireArtillery(aim.x,aim.z);
    if(el('artMmUavBtn'))el('artMmUavBtn').onclick=()=>el('artUavBtn')?.onclick?.();
    if(el('artMmSizeBtn'))el('artMmSizeBtn').onclick=()=>{mmBig=!mmBig;renderMinimap()};
    el('artMmHideBtn').onclick=()=>{showMinimap=false;syncHud();renderMinimap()};

    /* Mini haritaya tıklayarak anında İHA gönder veya kamerayı odakla! */
    const mmCv=el('artMinimapCanvas');
    if(mmCv){
      const mmEventToWorld=e=>{
        const r=mmCv.getBoundingClientRect?mmCv.getBoundingClientRect():{left:0,top:0,width:168,height:168};
        const u=clamp(((e.clientX??0)-r.left)/Math.max(1,r.width),0,1);
        const v=clamp(((e.clientY??0)-r.top)/Math.max(1,r.height),0,1);
        const N=A.getN();
        return [(u-0.5)*N,(v-0.5)*N];
      };
      mmCv.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});
      mmCv.addEventListener('pointermove',e=>{
        const [wx,wz]=mmEventToWorld(e);
        mmHover={wx,wz};
        renderMinimap();
      });
      mmCv.addEventListener('pointerleave',()=>{mmHover=null;renderMinimap()});
      mmCv.addEventListener('pointerdown',e=>{
        e.stopPropagation();
        if(e.preventDefault)e.preventDefault();
        const [wx,wz]=mmEventToWorld(e);
        if(phase==='deploy'){placeBatteryAt(wx,wz,true);return}
        if(e.button===2||uavSelectMode){
          /* Sağ tık (her zaman!) veya 🛸 İHA modu açıkken Sol tık -> doğrudan o bölgeye İHA taraması gönder! */
          requestUavScanAt(wx,wz);
          return;
        }
        if(relocateMode){placeBatteryAt(wx,wz,false);return}
        camFocus.x=wx;camFocus.z=wz;
        setAimPoint(wx,wz,true);
        rebuildTrajectoryPreview();
        renderMinimap();
      });
    }
    syncHud();
  }

  function clearAll3D(){
    if(rootGroup&&A?.scene){disposeGroup(rootGroup);A.scene.remove(rootGroup)}
    rootGroup=fxGroup=arcGroup=reticleGroup=deadZoneMesh=null;
    reachGrid=null;mmReachCanvas=null;
    battery.mesh=null;battery.placed=false;
    uav.mesh=null;uav.active=false;
    enemies.length=0;shells.length=0;fxList.length=0;floatTexts.length=0;remoteBatteries.clear();
    shellCamTarget=null;
  }

  HaritaMods.register({
    id:'artillery',
    name:'Topçu & İHA',
    icon:'🎯',
    version:'1.0',
    description:'Topçu bataryanı yerleştir, İHA (drone) ile bölgeyi tarat, tespit edilen düşmanlara yukarıdan bakış veya mermi dalış açısıyla ateş et!',
    styles:ART_CSS,
    mount(api){
      A=api;mounted=true;
      phase='deploy';camMode='overhead';uavSelectMode=false;relocateMode=false;
      mobPadOn=isTouchDevice();menusVisible=!mobPadOn;showMinimap=true;
      camFocus.x=0;camFocus.z=0;camFocus.zoom=1.0;camFocus.yaw=0;camFocus.pitch=0.82;
      if(A?.cam?.position?.clone&&A?.target?.clone){
        savedCam={pos:A.cam.position.clone(),target:A.target.clone(),fov:A.cam.fov||44};
      }
      if(A?.scene?.fog&&typeof A.scene.fog.density==='number'){
        savedFogDensity=A.scene.fog.density;
        A.scene.fog.density=Math.min(savedFogDensity,0.0007);
      }
      ensureSceneRoot();
      buildHud();
      wireNet();

      keyDownFn=e=>{
        if(!mounted)return;
        if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
        const k=(e.key||'').toLowerCase();
        keysDown.add(k);
        if(k==='q'&&!e.repeat&&phase==='combat'){el('artUavBtn')?.onclick?.()}
        else if(k==='c'&&!e.repeat&&phase==='combat'){el('artCamBtn')?.onclick?.()}
        else if(k==='v'&&!e.repeat){el('artTiltBtn')?.onclick?.()}
        else if(k===' '&&!e.repeat&&phase==='combat'){fireArtillery(aim.x,aim.z)}
        else if(k==='1'){activeShellId='he';rebuildReachabilityOverlay();rebuildTrajectoryPreview();syncHud()}
        else if(k==='2'){activeShellId='guided';rebuildReachabilityOverlay();rebuildTrajectoryPreview();syncHud()}
        else if(k==='3'){activeShellId='cluster';rebuildReachabilityOverlay();rebuildTrajectoryPreview();syncHud()}
        else if(k==='tab'&&!e.repeat&&phase==='combat'){focusNextSpottedEnemy()}
        else if(k==='m'&&!e.repeat){showMinimap=!showMinimap;renderMinimap()}
        else if(k==='escape'){uavSelectMode=false;relocateMode=false;shellCamTarget=null;syncHud()}
        if(['w','a','s','d','q','c','m',' ','tab','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
          if(e.preventDefault)e.preventDefault();
        }
      };
      keyUpFn=e=>keysDown.delete((e.key||'').toLowerCase());
      blurFn=()=>keysDown.clear();
      ptrDownFn=e=>{
        if(!mounted)return;
        if(mobPadOn){
          const pid=e.pointerId??0;
          touchPts.set(pid,{x:e.clientX,y:e.clientY});
          if(touchPts.size>=2){
            gestureHadMulti=true;
            if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
            dragState=null;
            const [p1,p2]=[...touchPts.values()];
            twoFingerPrev={
              dist:Math.max(10,Math.hypot(p2.x-p1.x,p2.y-p1.y)),
              ang:Math.atan2(p2.y-p1.y,p2.x-p1.x),
              mx:(p1.x+p2.x)*0.5,my:(p1.y+p2.y)*0.5
            };
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
          gestureHadMulti=false;
          twoFingerPrev=null;
          dragState={btn:0,pid,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,longFired:false};
          /* Mobil modda 420ms uzun basma = Sağ Tık (🛸 İHA Tarama Gönder!) */
          if(phase==='combat'&&typeof setTimeout==='function'){
            if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
            const evSnap={clientX:e.clientX,clientY:e.clientY};
            longPressTimer=setTimeout(()=>{
              longPressTimer=0;
              if(!mounted||!dragState||dragState.moved||gestureHadMulti||!A?.pickHit)return;
              const hit=A.pickHit(evSnap);
              if(hit){
                dragState.longFired=true;
                requestUavScanAt(hit.x,hit.z);
              }
            },420);
          }
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          return;
        }
        if(e.button!==0&&e.button!==1&&e.button!==2)return;
        dragState={btn:e.button,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false};
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };
      ptrMoveFn=e=>{
        if(!mounted||shellCamTarget)return;
        if(mobPadOn&&touchPts.has(e.pointerId??0)){
          touchPts.set(e.pointerId??0,{x:e.clientX,y:e.clientY});
          if(touchPts.size>=2){
            const [p1,p2]=[...touchPts.values()];
            const dist=Math.max(10,Math.hypot(p2.x-p1.x,p2.y-p1.y));
            const ang=Math.atan2(p2.y-p1.y,p2.x-p1.x);
            const mx=(p1.x+p2.x)*0.5,my=(p1.y+p2.y)*0.5;
            if(twoFingerPrev){
              /* 1. Kıstır/Aç (Pinch) -> Zoom */
              const ratio=twoFingerPrev.dist/dist;
              camFocus.zoom=clamp(camFocus.zoom*ratio,0.45,1.85);
              /* 2. 2 Parmak Yukarı-Aşağı -> Eğik 3B / Tepeden Açı (Tilt) */
              const dMy=my-twoFingerPrev.my;
              camFocus.pitch=clamp(camFocus.pitch+dMy*0.006,0.24,1.50);
              /* 3. 2 Parmak Çevirme (Twist) -> 360° Döndürme */
              const dAng=angleDiff(ang,twoFingerPrev.ang);
              camFocus.yaw-=dAng*1.15;
              syncHud();
            }
            twoFingerPrev={dist,ang,mx,my};
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
        }
        if(dragState){
          const dx=e.clientX-dragState.lx,dy=e.clientY-dragState.ly;
          dragState.lx=e.clientX;dragState.ly=e.clientY;
          if(Math.hypot(e.clientX-dragState.sx,e.clientY-dragState.sy)>(mobPadOn?8:5)){
            dragState.moved=true;
            if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
          }
          if(dragState.moved){
            const N=A.getN();
            const sens=0.055*camFocus.zoom;
            if(phase==='combat'&&camMode==='dive'&&battery.placed){
              /* Dalış açısında sürükleme nişangâhı bataryaya göre ileri-geri / sağa-sola yumuşakça kaydırır! */
              const dirAng=Math.atan2(aim.x-battery.x,aim.z-battery.z);
              const fx=Math.sin(dirAng),fz=Math.cos(dirAng);
              const rx=Math.cos(dirAng),rz=-Math.sin(dirAng);
              setAimPoint(aim.x+(fx*(-dy)+rx*dx)*sens,aim.z+(fz*(-dy)+rz*dx)*sens,true);
              camFocus.x=aim.x;camFocus.z=aim.z;
            }else if(!mobPadOn&&(dragState.btn===2||(dragState.btn===0&&e.shiftKey))){
              /* Masaüstü Sağ sürükle (veya Shift+Sol sürükle): Kamerayı serbestçe DÖNDÜR ve EĞ */
              camFocus.yaw-=dx*0.0075;
              camFocus.pitch=clamp(camFocus.pitch+dy*0.0065,0.24,1.50);
              syncHud();
            }else if(mobPadOn||dragState.btn===1||(dragState.btn===0&&phase==='deploy')){
              /* Mobil 1-parmak sürükle veya Orta sürükle: Haritayı kamera yönüne göre kaydır */
              const sy=Math.sin(camFocus.yaw),cy=Math.cos(camFocus.yaw);
              camFocus.x=clamp(camFocus.x-(cy*dx+sy*dy)*sens,-N/2+2,N/2-2);
              camFocus.z=clamp(camFocus.z-(-sy*dx+cy*dy)*sens,-N/2+2,N/2-2);
            }
          }
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          return;
        }
        /* Masaüstünde fare hareketi 3B nişangâhı yumuşakça kaydırır (Dalış açısında kamera sabit kalır!) */
        if(!mobPadOn&&phase==='combat'&&camMode!=='dive'&&A?.pickHit){
          const hit=A.pickHit(e);
          if(hit)setAimPoint(hit.x,hit.z,true);
        }
      };
      ptrUpFn=e=>{
        if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
        if(mobPadOn){
          touchPts.delete(e.pointerId??0);
          if(touchPts.size<2)twoFingerPrev=null;
          if(gestureHadMulti){
            if(touchPts.size===0)gestureHadMulti=false;
            dragState=null;
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
            return;
          }
        }
        if(!mounted||!dragState)return;
        const st=dragState;dragState=null;
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
        if(st.moved||st.longFired)return;
        /* Kısa tıklama / dokunuş işlemi */
        if(st.btn===2){
          if(phase==='combat'&&A?.pickHit){
            const hit=A.pickHit(e);
            if(hit)requestUavScanAt(hit.x,hit.z);
          }
          return;
        }
        if(st.btn===0&&A?.pickHit){
          const hit=A.pickHit(e);
          if(phase==='deploy'){if(hit)placeBatteryAt(hit.x,hit.z,true);return}
          if(phase==='combat'){
            if(uavSelectMode){if(hit)requestUavScanAt(hit.x,hit.z);return}
            if(relocateMode){if(hit)placeBatteryAt(hit.x,hit.z,false);return}
            if(camMode==='dive'){
              fireArtillery(aim.x,aim.z);
            }else if(hit){
              setAimPoint(hit.x,hit.z,true);
              rebuildTrajectoryPreview();
              fireArtillery(aim.x,aim.z);
            }
          }
        }
      };
      wheelFn=e=>{
        if(!mounted)return;
        camFocus.zoom=clamp(camFocus.zoom+(e.deltaY>0?0.12:-0.12),0.45,1.85);
        if(e.preventDefault)e.preventDefault();
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };

      if(typeof addEventListener==='function'){
        addEventListener('keydown',keyDownFn,true);
        addEventListener('keyup',keyUpFn,true);
        addEventListener('blur',blurFn);
      }
      if(A.view?.addEventListener){
        A.view.addEventListener('pointerdown',ptrDownFn,true);
        A.view.addEventListener('pointermove',ptrMoveFn,true);
        A.view.addEventListener('pointerup',ptrUpFn,true);
        A.view.addEventListener('pointercancel',ptrUpFn,true);
        A.view.addEventListener('wheel',wheelFn,{capture:true,passive:false});
      }

      lastTs=0;lastRafMs=Date.now();
      rafId=requestAnimationFrame(stepLoop);
      if(typeof setInterval==='function'){
        bgTimer=setInterval(()=>{if(mounted&&Date.now()-lastRafMs>300)sendMyState()},600);
      }
      showBanner('🔋 Haritada kuru bir yere tıklayıp topçunu kur (veya 🎲 Otomatik Konuşlan)!','ok',3.8);
      A.notify('🎯 Topçu & İHA Modu hazır! Bataryanı yerleştir, Q ile İHA tarat, C ile Yukarıdan/Dalış Açısına geçip ateş et!');
    },
    unmount(){
      mounted=false;
      if(rafId){cancelAnimationFrame(rafId);rafId=0}
      if(bgTimer&&typeof clearInterval==='function'){clearInterval(bgTimer);bgTimer=0}
      A?.sfx?.stopLoop('uavProp');
      if(typeof removeEventListener==='function'){
        if(keyDownFn)removeEventListener('keydown',keyDownFn,true);
        if(keyUpFn)removeEventListener('keyup',keyUpFn,true);
        if(blurFn)removeEventListener('blur',blurFn);
      }
      if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=0}
      touchPts.clear();twoFingerPrev=null;dragState=null;
      if(A?.view?.removeEventListener){
        if(ptrDownFn)A.view.removeEventListener('pointerdown',ptrDownFn,true);
        if(ptrMoveFn)A.view.removeEventListener('pointermove',ptrMoveFn,true);
        if(ptrUpFn)A.view.removeEventListener('pointerup',ptrUpFn,true);
        if(ptrUpFn)A.view.removeEventListener('pointercancel',ptrUpFn,true);
        if(wheelFn)A.view.removeEventListener('wheel',wheelFn,{capture:true});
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
    onMapClick(e){
      if(!mounted||!A?.pickHit)return false;
      const hit=A.pickHit(e);
      if(!hit)return false;
      if(phase==='deploy')return placeBatteryAt(hit.x,hit.z,true);
      if(phase==='combat'){
        if(uavSelectMode)return requestUavScanAt(hit.x,hit.z);
        if(relocateMode)return placeBatteryAt(hit.x,hit.z,false);
        setAimPoint(hit.x,hit.z,true);
        rebuildTrajectoryPreview();
        return fireArtillery(aim.x,aim.z);
      }
      return false;
    },
    onRightClick(e){
      if(!mounted||phase!=='combat'||!A?.pickHit)return false;
      const hit=A.pickHit(e);
      if(!hit)return false;
      /* Sağ tıkla hızlıca o bölgeye İHA tarama isteği gönder! */
      return requestUavScanAt(hit.x,hit.z);
    },
    onKeydown(k){
      return ['w','a','s','d','q','c','v','m','1','2','3',' ','tab','escape','arrowup','arrowdown','arrowleft','arrowright'].includes(k);
    },
    isLoopRunning:()=>mounted
  });
})();
