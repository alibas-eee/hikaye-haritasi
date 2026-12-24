/* Hikâye Haritası Harici Modu: 🪂 Wingsuit Atlayışı (mods/wingsuit-modu.js)
   Dağ kenarından atlayış, 3B wingsuit süzülüş fiziği (dalış-hızlanma / flare-süzülme),
   yere çarpmadan paraşüt açma, duman izi, 2 kamera açısı, online birlikte atlayış ve
   detaylı mesafe / maksimum hız / irtifa uçuş raporu. */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const WS_CSS=`
#wsTopBar,#wsBottomBar,#wsLeftGauge,#wsRightGauge,#wsReportCard,#wsMinimapBox,#wsQuickBar,#wsMobPad{pointer-events:auto}
#wsQuickBar{position:absolute;top:10px;left:10px;display:flex;gap:5px;z-index:25;padding:4px 6px;border-radius:10px}
#wsQuickBar button{font-size:11.5px;padding:4px 8px;background:var(--glass-btn);border-color:var(--glass-line)}
#wsQuickBar button.on{background:var(--panel);border-color:var(--acc)}
#wsMobPad{position:absolute;left:10px;right:10px;bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;z-index:20}
.wsMobCol{display:flex;flex-direction:column;gap:6px;pointer-events:auto;touch-action:none}
.wsMobGrid{display:grid;grid-template-columns:repeat(3,46px);grid-template-rows:repeat(3,46px);gap:4px}
.wsMobBtn{min-width:46px;min-height:46px;border-radius:11px;font:700 13px system-ui,sans-serif;background:rgba(12,20,30,.78);color:#f8fafc;border:1px solid rgba(148,163,184,.45);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;padding:0 10px}
.wsMobBtn:active{background:rgba(56,189,248,.45);transform:scale(.95)}
.wsMobBtn.act{min-width:86px;min-height:60px;font-size:14px;background:linear-gradient(135deg,#0ea5e9,#2563eb);border-color:#7dd3fc}
.wsMobBtn.chute{background:linear-gradient(135deg,#f59e0b,#ea580c);border-color:#fde68a;animation:wsPulse .9s infinite alternate}
#wsTopBar{align-self:center;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 11px;font-size:12px;z-index:14}
#wsTopBar button{font-size:12px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
#wsTopBar button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#wsTopBar button.cta{background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;border-color:#7dd3fc;font-weight:700}
#wsTopBar button.chuteBtn{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#fff;border-color:#fde68a;font-weight:700;animation:wsPulse .9s infinite alternate}
@keyframes wsPulse{from{box-shadow:0 0 0 0 rgba(251,191,36,.45)}to{box-shadow:0 0 14px 3px rgba(249,115,22,.85)}}
#wsBottomBar{align-self:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 13px;font-size:11.5px;z-index:14;max-width:calc(100vw - 20px)}
#wsLeftGauge,#wsRightGauge{position:absolute;top:50%;transform:translateY(-50%);padding:9px 11px;width:142px;font:600 11.5px/1.5 Consolas,monospace;display:flex;flex-direction:column;gap:4px;z-index:12;pointer-events:none}
#wsLeftGauge{left:12px}
#wsRightGauge{right:12px;text-align:right}
.wsBarWrap{height:7px;border-radius:99px;background:rgba(0,0,0,.35);border:1px solid var(--glass-line);overflow:hidden}
.wsBarFill{height:100%;background:linear-gradient(90deg,#38bdf8,#f97316);transition:width .08s}
#wsPhasePill{position:absolute;left:50%;top:48px;transform:translateX(-50%);padding:3px 14px;border-radius:99px;background:rgba(8,16,24,.78);border:1px solid rgba(125,211,252,.45);color:#e0f2fe;font:700 12px Consolas,monospace;pointer-events:none;z-index:13;white-space:nowrap}
#wsWarnBanner{position:absolute;left:50%;top:80px;transform:translateX(-50%);padding:7px 16px;border-radius:8px;background:rgba(153,27,27,.94);border:2px solid #f87171;color:#fee2e2;font:700 13.5px system-ui,sans-serif;pointer-events:none;z-index:16;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.45)}
#wsWarnBanner.ok{background:rgba(14,74,52,.94);border-color:#34d399;color:#d1fae5}
#wsWarnBanner.prox{background:rgba(180,83,9,.94);border-color:#fbbf24;color:#fef3c7}
#wsReportCard{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 24px));padding:16px 18px;border-radius:14px;z-index:20;display:flex;flex-direction:column;gap:10px;box-shadow:0 18px 46px rgba(0,0,0,.55)}
#wsReportCard h3{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
.wsRepGrid{display:grid;grid-template-columns:1fr auto;gap:6px 12px;font:600 12.5px/1.4 system-ui,sans-serif;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.24);border:1px solid var(--glass-line)}
.wsRepGrid span{color:var(--mute);font-weight:500}
.wsRepGrid b{font-family:Consolas,monospace;color:#f8fafc}
.wsRepBadges{display:flex;flex-wrap:wrap;gap:6px}
.wsBadge{padding:3px 9px;border-radius:99px;font:700 11px system-ui,sans-serif;background:rgba(251,191,36,.18);border:1px solid rgba(251,191,36,.55);color:#fde68a}
.wsBadge.ok{background:rgba(52,211,153,.18);border-color:rgba(52,211,153,.55);color:#a7f3d0}
.wsBadge.bad{background:rgba(248,113,113,.2);border-color:rgba(248,113,113,.55);color:#fecaca}
.wsRepActs{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:2px}
.wsRepActs button{font-size:12.5px;padding:6px 12px;font-weight:700}
#wsMinimapBox{position:absolute;right:12px;bottom:64px;padding:6px;display:flex;flex-direction:column;gap:4px;z-index:13}
#view #wsMinimapCanvas,#wsMinimapCanvas{position:static !important;display:block;width:min(156px,24vh);height:min(156px,24vh);aspect-ratio:1/1;border-radius:6px;border:1px solid var(--glass-line);background:#0c1722;flex:none}
.wsMmHead{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700}
.wsMmHead button{padding:1px 6px;font-size:10.5px;min-width:20px}
@media (max-width:740px){
  #wsLeftGauge,#wsRightGauge{width:112px;font-size:10.5px;padding:6px 7px}
  #wsMinimapBox{right:8px;bottom:auto;top:52px}
  #view #wsMinimapCanvas,#wsMinimapCanvas{width:110px;height:110px}
}
`;

  /* 1 dünya birimi = 10 gerçek metre (harita ölçeğiyle uyumlu, gerçekçi 110-260 km/sa wingsuit hızı!) */
  const UNIT_TO_M=10;
  const SPEED_TO_KMH=12; /* 1 u/s ≈ 12 km/sa (uçuş simülatörü ölçeğiyle uyumlu akıcı görsel hız) */
  const CHUTE_WARN_AGL=5.2;

  const SUIT_STYLES=[
    {id:'blaze',name:'Turuncu Yarış',icon:'🟠',body:0xf97316,wing:0x0f172a,stripe:0xfef08a,chute:0xf97316,chute2:0xfef08a,smoke:0xf97316},
    {id:'sky',name:'Gökyüzü Kartalı',icon:'🔵',body:0x0284c7,wing:0xe2e8f0,stripe:0x38bdf8,chute:0x0ea5e9,chute2:0xf8fafc,smoke:0x38bdf8},
    {id:'viper',name:'Neon Şahin',icon:'🟢',body:0x10b981,wing:0x111827,stripe:0xa3e635,chute:0x22c55e,chute2:0x0f172a,smoke:0x4ee8a0}
  ];

  let A=null,mounted=false;
  let rootGroup=null,fxGroup=null,platformGroup=null;
  let rafId=0,lastTs=0,lastRafMs=0,bgTimer=0,savedCam=null,savedFogDensity=null;

  /* Oyuncu durumu */
  const player={
    phase:'ready', /* ready | glide | chute | landed | crashed */
    suitIdx:0,
    x:0,y:16,z:0,
    vx:0,vy:0,vz:0,
    yaw:0,pitch:-0.15,roll:0,
    speed:0,
    chuteOpen:0,   /* 0 -> 1 animasyon */
    chuteOpenAgl:null,
    launchX:0,launchY:0,launchZ:0,launchYaw:0,launchIsSky:false,
    distHoriz:0,   /* dünya birimi */
    distTotal:0,   /* 3B uçuş yolu (dünya birimi) */
    maxSpeed:0,    /* dünya birimi/sn */
    flightTime:0,
    glideTime:0,
    chuteTime:0,
    proxTime:0,
    minProxAgl:999,
    landedOnWater:false,
    camYawOff:0,camPitchOff:0,
    _cx:null,_cy:null,_cz:null,
    mesh:null
  };

  /* Oturum rekorları */
  const records={bestDistM:0,bestSpeedKmh:0,jumps:0,safeLandings:0};
  const trailPts=[]; /* Mini harita rotası: [x,z,phase] */

  let camMode=0; /* 0: Takip, 1: Kask (1. Şahıs) */
  const CAM_NAMES=['🎥 Takip','🥽 Kask'];
  let smokeEnabled=true,showMinimap=true,pickLaunchMode=false,menusVisible=true,mobPadOn=false;
  const isTouchDevice=()=>((typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)||(typeof window!=='undefined'&&window.innerWidth<=820));
  let warnTimer=0,mmClock=0,hudClock=0,smokeClock=0,netTimer=0;
  let mmBgCanvas=null,mmBgN=0;
  let dragLook=false,lastDrag=null;
  let mobStick={pid:null,sx:0,sy:0,steer:0,pitch:0,moved:false},lastTapMs=0;

  const fxList=[];
  const keysDown=new Set();
  const remoteJumpers=new Map(); /* peerId -> {id,name,suitIdx,phase,x,y,z,yaw,pitch,roll,chuteOpen,netX,netY,netZ,netYaw,netPitch,netRoll,ts,mesh} */
  let netUnsubs=[];
  let keyDownFn=null,keyUpFn=null,blurFn=null,ptrDownFn=null,ptrMoveFn=null,ptrUpFn=null;

  const el=id=>document.getElementById(id);
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  function angleDiff(t,c){let d=t-c;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
  function isOnline(){return !!(A?.net&&A.net.isOnline&&A.net.isOnline())}
  function myPeerId(){return (A?.net&&typeof A.net.myId==='function'?A.net.myId():'')||''}
  function myJumperName(){
    const peers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    const me=peers.find(p=>p.id===myPeerId());
    return me?.name||'Atlayıcı';
  }
  function escHtml(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  function groundYAt(wx,wz){return A?.surfY?A.surfY(wx,wz):0.4}
  function isWaterAt(wx,wz){
    if(!A?.cellAt||!A?.S?.t)return false;
    const ci=A.cellAt(wx,wz);
    return ci!=null&&A.S.t[ci]===0&&A.S.o[ci]!=='bridge';
  }

  function showBanner(text,kind='',dur=1.8){
    const b=el('wsWarnBanner');if(!b)return;
    b.textContent=text;
    b.classList.remove('ok','prox');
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

  function makeNameTag(text){
    const T=A.THREE;
    const cv=document.createElement('canvas');cv.width=192;cv.height=44;
    const g=cv.getContext('2d');
    if(g){
      g.fillStyle='rgba(8,14,22,.82)';g.fillRect(6,6,180,32);
      g.strokeStyle='rgba(251,191,36,.85)';g.lineWidth=2;g.strokeRect(6,6,180,32);
      g.fillStyle='#fef3c7';g.font='bold 18px system-ui,sans-serif';g.textAlign='center';
      g.fillText(String(text||'Atlayıcı').slice(0,14),96,28);
    }
    const tex=new T.CanvasTexture(cv);
    const mat=new T.SpriteMaterial({map:tex,transparent:true,depthTest:false});
    mat.userData={ownMat:true,ownMap:true};
    const sp=new T.Sprite(mat);
    sp.scale.set(2.8,0.65,1);
    sp.position.set(0,1.75,0);
    return sp;
  }

  /* ─── 3B Wingsuit Sporcusu + Ram-Air Paraşüt Modeli ─── */
  function buildJumperMesh(suitIdx=0,label=''){
    const T=A.THREE;
    const st=SUIT_STYLES[suitIdx%SUIT_STYLES.length]||SUIT_STYLES[0];
    const grp=new T.Group();

    const bodyMat=new T.MeshLambertMaterial({color:st.body});bodyMat.userData={ownMat:true};
    const wingMat=new T.MeshLambertMaterial({color:st.wing});wingMat.userData={ownMat:true};
    const stripeMat=new T.MeshLambertMaterial({color:st.stripe});stripeMat.userData={ownMat:true};
    const visorMat=new T.MeshLambertMaterial({color:0x0ea5e9});visorMat.userData={ownMat:true};
    const packMat=new T.MeshLambertMaterial({color:0x334155});packMat.userData={ownMat:true};

    /* Sporcu gövde grubu (dururken dik, süzülürken öne yatık!) */
    const bodyGrp=new T.Group();
    grp.add(bodyGrp);

    /* Gövde */
    const torso=new T.Mesh(new T.BoxGeometry(0.46,0.78,0.26),bodyMat);
    torso.position.set(0,0.05,0);
    bodyGrp.add(torso);

    /* Göğüs şeridi */
    const chest=new T.Mesh(new T.BoxGeometry(0.48,0.14,0.28),stripeMat);
    chest.position.set(0,0.20,0);
    bodyGrp.add(chest);

    /* Kask + Vizör */
    const helm=new T.Mesh(new T.SphereGeometry(0.21,10,8),bodyMat);
    helm.position.set(0,0.62,0.02);
    bodyGrp.add(helm);
    const visor=new T.Mesh(new T.BoxGeometry(0.28,0.12,0.14),visorMat);
    visor.position.set(0,0.61,0.15);
    bodyGrp.add(visor);

    /* Paraşüt sırt çantası */
    const pack=new T.Mesh(new T.BoxGeometry(0.36,0.52,0.20),packMat);
    pack.position.set(0,0.10,-0.20);
    bodyGrp.add(pack);

    /* Kollar + Wingsuit Kol Kanat Perdeleri */
    [-1,1].forEach(side=>{
      const arm=new T.Mesh(new T.BoxGeometry(0.68,0.15,0.14),bodyMat);
      arm.position.set(side*0.54,0.24,0);
      arm.rotation.z=-side*0.18;
      bodyGrp.add(arm);

      const armWing=new T.Mesh(new T.BoxGeometry(0.62,0.64,0.05),wingMat);
      armWing.position.set(side*0.48,-0.02,-0.02);
      armWing.rotation.z=-side*0.14;
      bodyGrp.add(armWing);

      const wingEdge=new T.Mesh(new T.BoxGeometry(0.64,0.07,0.06),stripeMat);
      wingEdge.position.set(side*0.48,-0.32,-0.02);
      wingEdge.rotation.z=-side*0.14;
      bodyGrp.add(wingEdge);

      const leg=new T.Mesh(new T.BoxGeometry(0.18,0.74,0.18),bodyMat);
      leg.position.set(side*0.21,-0.66,0);
      leg.rotation.z=side*0.14;
      bodyGrp.add(leg);
    });

    /* Bacak arası kuyruk kanat perdesi */
    const legWing=new T.Mesh(new T.BoxGeometry(0.46,0.64,0.05),wingMat);
    legWing.position.set(0,-0.64,-0.02);
    bodyGrp.add(legWing);

    /* 3B Ram-Air Dikdörtgen Paraşüt Kubbesi + İpler */
    const chuteGrp=new T.Group();
    chuteGrp.position.set(0,0.45,0);
    chuteGrp.visible=false;
    grp.add(chuteGrp);

    const cMat1=new T.MeshLambertMaterial({color:st.chute});cMat1.userData={ownMat:true};
    const cMat2=new T.MeshLambertMaterial({color:st.chute2});cMat2.userData={ownMat:true};
    const lineMat=new T.MeshBasicMaterial({color:0xe2e8f0});lineMat.userData={ownMat:true};

    /* 5 kemerli paraşüt hücresi (gerçekçi kavisli ram-air profili) */
    const cellXs=[-1.32,-0.66,0,0.66,1.32];
    const cellYs=[2.65,2.92,3.02,2.92,2.65];
    const cellRotZ=[0.34,0.16,0,-0.16,-0.34];
    for(let i=0;i<cellXs.length;i++){
      const cell=new T.Mesh(new T.BoxGeometry(0.70,0.22,1.25),i%2===0?cMat1:cMat2);
      cell.position.set(cellXs[i],cellYs[i],0);
      cell.rotation.z=cellRotZ[i];
      chuteGrp.add(cell);
    }
    /* Paraşüt askı ipleri */
    const riserPts=[[-1.25,2.55,0.45],[1.25,2.55,0.45],[-1.25,2.55,-0.45],[1.25,2.55,-0.45],[-0.55,2.82,0],[0.55,2.82,0]];
    riserPts.forEach(([rx,ry,rz])=>{
      const len=Math.hypot(rx,ry,rz);
      const line=new T.Mesh(new T.CylinderGeometry(0.015,0.015,len,4),lineMat);
      line.position.set(rx*0.5,ry*0.5,rz*0.5);
      line.rotation.z=-Math.atan2(rx,ry);
      line.rotation.x=Math.atan2(rz,ry);
      chuteGrp.add(line);
    });

    if(label)grp.add(makeNameTag(label));
    return {grp,bodyGrp,chuteGrp};
  }

  /* ─── Dağ Kenarı / Uçurum Tespit Algoritması ─── */
  function findBestCliffEdge(){
    const N=A.getN();
    const hArr=A.S?.h,tArr=A.S?.t,oArr=A.S?.o||{};
    if(!hArr||!tArr)return {x:0,z:0,yaw:0,height:0,drop:0,isFlat:true};

    let maxH=0;
    for(let i=0;i<hArr.length;i++){
      if(tArr[i]!==0&&hArr[i]>maxH)maxH=hArr[i];
    }
    if(maxH<4){
      /* Harita düzse merkezde yüksek irtifa atlayışı öner */
      return {x:0,z:0,yaw:0,height:maxH,drop:0,isFlat:true};
    }

    const dirs=[
      [1,0],[0,1],[-1,0],[0,-1],
      [0.707,0.707],[-0.707,0.707],[-0.707,-0.707],[0.707,-0.707]
    ];
    const minPeakH=Math.max(4,maxH*0.62);
    let best=null,bestScore=-1e9;
    const step=N>=96?2:1;

    for(let cz=4;cz<N-4;cz+=step){
      for(let cx=4;cx<N-4;cx+=step){
        const ci=cz*N+cx;
        const h=hArr[ci];
        if(h<minPeakH||tArr[ci]===0)continue;
        if(oArr[ci]&&oArr[ci]!=='bush')continue;

        for(const [dx,dz] of dirs){
          let minAheadH=h,openRun=0,blocked=false;
          for(let d=2;d<=14;d+=2){
            const nx=Math.round(cx+dx*d),nz=Math.round(cz+dz*d);
            if(nx<2||nz<2||nx>=N-2||nz>=N-2){blocked=true;break}
            const nh=hArr[nz*N+nx];
            if(d<=4&&nh>h+1){blocked=true;break}
            if(nh<minAheadH)minAheadH=nh;
            if(nh<h-2)openRun++;
          }
          if(blocked)continue;
          const drop=h-minAheadH;
          if(drop<3)continue;
          /* En yüksek dağ + en dik uçurum + önünde en geniş açık vadi kombinasyonu! */
          const nearDrop=h-hArr[Math.round(cz+dz*3)*N+Math.round(cx+dx*3)];
          const score=h*3.2+drop*2.6+Math.max(0,nearDrop)*2.0+openRun*1.6;
          if(score>bestScore){
            bestScore=score;
            const [wx,wz]=A.pos?A.pos(ci):[cx-N/2+0.5,cz-N/2+0.5];
            best={x:wx,z:wz,yaw:Math.atan2(dx,dz),height:h,drop,isFlat:false};
          }
        }
      }
    }
    if(best)return best;

    /* Dik uçurum bulunamazsa en yüksek tepeyi al ve harita merkezine doğru yönelt */
    let peakCi=0,peakH=-1;
    for(let i=0;i<hArr.length;i++){
      if(tArr[i]!==0&&hArr[i]>peakH){peakH=hArr[i];peakCi=i}
    }
    const [px,pz]=A.pos?A.pos(peakCi):[0,0];
    return {x:px,z:pz,yaw:Math.atan2(-px,-pz),height:peakH,drop:peakH,isFlat:peakH<4};
  }

  function findBestDropYawFrom(wx,wz){
    const N=A.getN();
    const h0=groundYAt(wx,wz);
    let bestYaw=Math.atan2(-wx,-wz),bestScore=-1e9;
    for(let k=0;k<12;k++){
      const ang=(k/12)*Math.PI*2;
      const dx=Math.sin(ang),dz=Math.cos(ang);
      let sc=0;
      for(let d=3;d<=18;d+=3){
        const px=wx+dx*d,pz=wz+dz*d;
        if(Math.abs(px)>N/2-2||Math.abs(pz)>N/2-2){sc-=25;break}
        sc+=(h0-groundYAt(px,pz));
      }
      if(sc>bestScore){bestScore=sc;bestYaw=ang}
    }
    return bestYaw;
  }

  /* ─── 3B Atlayış Noktası Rampası & Bayrağı ─── */
  function buildLaunchPlatform(wx,wz,gy,yaw,isSky){
    if(!rootGroup)return;
    if(platformGroup){rootGroup.remove(platformGroup);disposeGroup(platformGroup);platformGroup=null}
    const T=A.THREE;
    platformGroup=new T.Group();
    platformGroup.position.set(wx,gy,wz);
    platformGroup.rotation.y=yaw;

    const woodMat=new T.MeshLambertMaterial({color:0x92400e});woodMat.userData={ownMat:true};
    const steelMat=new T.MeshLambertMaterial({color:0x475569});steelMat.userData={ownMat:true};
    const flagMat=new T.MeshBasicMaterial({color:0xf97316});flagMat.userData={ownMat:true};

    const deck=new T.Mesh(new T.BoxGeometry(1.7,0.16,2.2),woodMat);
    deck.position.set(0,0.12,0.35);
    platformGroup.add(deck);

    [-0.75,0.75].forEach(sx=>{
      const pole=new T.Mesh(new T.CylinderGeometry(0.04,0.04,1.8,6),steelMat);
      pole.position.set(sx,1.0,1.25);
      platformGroup.add(pole);
      const flag=new T.Mesh(new T.BoxGeometry(0.05,0.38,0.68),flagMat);
      flag.position.set(sx,1.68,1.58);
      platformGroup.add(flag);
    });

    if(isSky){
      /* Yüksek irtifa atlayışında gökyüzü platform halkası */
      const ringMat=new T.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.75});ringMat.userData={ownMat:true};
      const ring=new T.Mesh(new T.RingGeometry(1.4,1.9,20),ringMat);
      ring.rotation.x=-Math.PI/2;
      ring.position.set(0,0.05,0);
      platformGroup.add(ring);
    }
    rootGroup.add(platformGroup);
  }

  function ensureSceneRoot(){
    if(rootGroup||!A?.scene)return;
    rootGroup=new A.THREE.Group();rootGroup.name='wingsuitModRoot';
    fxGroup=new A.THREE.Group();rootGroup.add(fxGroup);
    A.scene.add(rootGroup);
  }

  function mountPlayerJumper(){
    ensureSceneRoot();
    if(player.mesh&&rootGroup){rootGroup.remove(player.mesh.grp);disposeGroup(player.mesh.grp)}
    player.mesh=buildJumperMesh(player.suitIdx,'');
    rootGroup.add(player.mesh.grp);
  }

  function spawnFxBurst(x,y,z,colorHex,count=14,scale=0.35){
    if(!fxGroup||!A)return;
    const T=A.THREE;
    const geo=A.G?.ball||new T.SphereGeometry(0.16,6,5);
    for(let i=0;i<count;i++){
      const mat=new T.MeshBasicMaterial({color:colorHex,transparent:true,opacity:0.85});
      mat.userData={ownMat:true};
      const m=new T.Mesh(geo,mat);
      m.position.set(x,y,z);m.scale.setScalar(scale);
      fxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=1.4+Math.random()*4.2;
      fxList.push({mesh:m,age:0,max:0.45+Math.random()*0.45,vx:Math.cos(a)*sp,vy:0.8+Math.random()*3.0,vz:Math.sin(a)*sp,s0:scale});
    }
  }

  function spawnSmokePuff(x,y,z,colHex,s0=0.22,life=1.25){
    if(!fxGroup||!A)return;
    const T=A.THREE;
    const mat=new T.MeshBasicMaterial({color:colHex,transparent:true,opacity:0.58});
    mat.userData={ownMat:true};
    const m=new T.Mesh(A.G?.ball||new T.SphereGeometry(0.14,5,4),mat);
    m.position.set(x,y,z);m.scale.setScalar(s0);
    fxGroup.add(m);
    fxList.push({mesh:m,age:0,max:life,vx:(Math.random()-0.5)*0.35,vy:0.15,vz:(Math.random()-0.5)*0.35,s0});
  }

  /* ─── Uçurum Kenarına Yerleştir / Yüksek İrtifadan Başlat ─── */
  function placeAtLaunch(wx,wz,yaw,skyBoost=0){
    ensureSceneRoot();
    if(!player.mesh)mountPlayerJumper();
    const gy=groundYAt(wx,wz);
    const startY=gy+skyBoost;
    player.phase='ready';
    player.launchX=wx;player.launchY=startY;player.launchZ=wz;
    player.launchYaw=yaw;player.launchIsSky=skyBoost>0.5;
    player.x=wx;player.y=startY+1.05;player.z=wz;
    player.vx=0;player.vy=0;player.vz=0;
    player.yaw=yaw;player.pitch=0;player.roll=0;
    player.speed=0;
    player.chuteOpen=0;player.chuteOpenAgl=null;
    player.distHoriz=0;player.distTotal=0;player.maxSpeed=0;
    player.flightTime=0;player.glideTime=0;player.chuteTime=0;
    player.proxTime=0;player.minProxAgl=999;player.landedOnWater=false;
    player.camYawOff=0;player.camPitchOff=0;
    player._cx=null;player._cy=null;player._cz=null;
    trailPts.length=0;
    trailPts.push([wx,wz,'ready']);

    buildLaunchPlatform(wx,wz,startY,yaw,skyBoost>0.5);
    if(el('wsReportCard'))el('wsReportCard').hidden=true;
    syncPlayerMesh(0.016);
    syncHudButtons();
    sendMyPos();
  }

  function resetToBestCliff(){
    const cliff=findBestCliffEdge();
    if(cliff.isFlat){
      placeAtLaunch(cliff.x,cliff.z,cliff.yaw,28);
      showBanner('🏔 Harita düz olduğu için Yüksek İrtifa (+280 m) platformu kuruldu — [Boşluk] ile atla!','ok',3.2);
    }else{
      placeAtLaunch(cliff.x,cliff.z,cliff.yaw,0);
      showBanner(`⛰ En yüksek dağ kenarına (${Math.round(groundYAt(cliff.x,cliff.z)*UNIT_TO_M)} m) yerleştin — [Boşluk] veya [W] ile atla!`,'ok',3.0);
    }
  }

  function launchSkyDrop(){
    const cliff=findBestCliffEdge();
    placeAtLaunch(cliff.x,cliff.z,cliff.yaw,32);
    showBanner('🚁 Helikopter Bırakma Noktası (+320 m)! [Boşluk] ile Wingsuit atlayışına başla!','ok',2.8);
  }

  function jumpOffCliff(){
    if(player.phase!=='ready')return;
    player.phase='glide';
    const fwdSpeed=10.5; /* Güçlü uçurum sıçrayışı */
    player.vx=Math.sin(player.yaw)*fwdSpeed;
    player.vz=Math.cos(player.yaw)*fwdSpeed;
    player.vy=1.8; /* Hafif ileri-yukarı sıçrama */
    player.speed=Math.hypot(player.vx,player.vy,player.vz);
    player.maxSpeed=player.speed;
    player.pitch=-0.22;
    player.roll=0;
    player.x+=Math.sin(player.yaw)*1.15;
    player.z+=Math.cos(player.yaw)*1.15;
    records.jumps++;
    A?.sfx?.jumpWhoosh(0.95);
    spawnFxBurst(player.x,player.y,player.z,0xe0f2fe,10,0.22);
    showBanner('🦅 ATLAYIŞ! W: Dal & Hızlan · S: Süzül · A/D: Dön · Boşluk: Paraşüt Aç','ok',2.8);
    syncHudButtons();
    sendMyPos();
  }

  function deployParachute(){
    if(player.phase!=='glide')return;
    const agl=Math.max(0,player.y-groundYAt(player.x,player.z));
    player.phase='chute';
    player.chuteOpen=0.05;
    player.chuteOpenAgl=agl;
    /* Paraşüt açılışı frenleme + hafif yukarı kaldırma sarsıntısı */
    player.vx*=0.46;
    player.vz*=0.46;
    player.vy=Math.max(player.vy*0.25,-2.2);
    player.pitch=0.18;
    player.roll*=0.35;
    spawnFxBurst(player.x,player.y+2.2,player.z,0xfef08a,14,0.28);
    A?.sfx?.chuteOpen(1.0);
    const aglM=Math.round(agl*UNIT_TO_M);
    showBanner(aglM<55?`🔥 SON AN AÇILIŞI! (${aglM} m) — Paraşüt açıldı, yumuşak inişe hazırlan!`:`🪂 PARAŞÜT AÇILDI! (${aglM} m) — A/D yönlendir, S frenle`,'ok',2.8);
    syncHudButtons();
    sendMyPos();
  }

  function finishJump(safe,onWater=false){
    player.phase=safe?'landed':'crashed';
    player.landedOnWater=onWater;
    player.vx=0;player.vy=0;player.vz=0;player.speed=0;
    const distM=Math.round(player.distHoriz*UNIT_TO_M);
    const maxKmh=Math.round(player.maxSpeed*SPEED_TO_KMH);
    const isNewDistRec=safe&&distM>records.bestDistM;
    const isNewSpdRec=safe&&maxKmh>records.bestSpeedKmh;
    if(safe){
      records.safeLandings++;
      if(distM>records.bestDistM)records.bestDistM=distM;
      if(maxKmh>records.bestSpeedKmh)records.bestSpeedKmh=maxKmh;
      spawnFxBurst(player.x,player.y+0.3,player.z,onWater?0x38bdf8:0x34d399,18,0.34);
      A?.sfx?.chime(true,0.9);
    }else{
      spawnFxBurst(player.x,player.y+0.3,player.z,0xef4444,26,0.48);
      spawnFxBurst(player.x,player.y+0.4,player.z,0xfbbf24,14,0.35);
      A?.sfx?.explosion(1.15,0.95);
    }
    renderReportCard(safe,isNewDistRec,isNewSpdRec);
    syncHudButtons();
    sendMyPos();
  }

  function renderReportCard(safe,newDistRec,newSpdRec){
    const card=el('wsReportCard');if(!card)return;
    const distM=Math.round(player.distHoriz*UNIT_TO_M);
    const pathM=Math.round(player.distTotal*UNIT_TO_M);
    const maxKmh=Math.round(player.maxSpeed*SPEED_TO_KMH);
    const avgKmh=player.flightTime>0.1?Math.round((player.distTotal/player.flightTime)*SPEED_TO_KMH):0;
    const dropM=Math.max(0,Math.round((player.launchY-player.y)*UNIT_TO_M));
    const glideRatio=dropM>5?(distM/dropM).toFixed(2):'—';
    const chuteAglM=player.chuteOpenAgl!=null?Math.round(player.chuteOpenAgl*UNIT_TO_M):null;

    const badges=[];
    if(safe)badges.push(`<span class="wsBadge ok">🪂 Güvenli İniş${player.landedOnWater?' (Suya)':''}</span>`);
    else badges.push(`<span class="wsBadge bad">💥 Paraşüt Açılmadı!</span>`);
    if(newDistRec)badges.push(`<span class="wsBadge">🏆 YENİ MESAFE REKORU!</span>`);
    if(newSpdRec)badges.push(`<span class="wsBadge">⚡ YENİ HIZ REKORU!</span>`);
    if(safe&&chuteAglM!=null&&chuteAglM<=55)badges.push(`<span class="wsBadge">🔥 Son An Açılışı (${chuteAglM} m)</span>`);
    if(player.proxTime>=1.2)badges.push(`<span class="wsBadge">🦅 Yakın Uçuş (${player.proxTime.toFixed(1)}s)</span>`);

    card.innerHTML=`
      <h3>${safe?'🏆 Wingsuit Uçuş Raporu':'💥 Çarpma Raporu — Paraşütü Zamanında Aç!'}</h3>
      <div class="wsRepBadges">${badges.join('')}</div>
      <div class="wsRepGrid">
        <span>📏 Gidilen Mesafe (Yatay)</span><b style="color:#4ee8a0">${distM} m</b>
        <span>🛫 Toplam Süzülüş Yolu</span><b>${pathM} m</b>
        <span>⚡ Maksimum Hız</span><b style="color:#fbbf24">${maxKmh} km/sa</b>
        <span>💨 Ortalama Hız</span><b>${avgKmh} km/sa</b>
        <span>⛰ İrtifa Düşüşü</span><b>${dropM} m</b>
        <span>📐 Süzülüş Oranı</span><b>${glideRatio} : 1</b>
        <span>⏱ Uçuş Süresi (Wingsuit / Paraşüt)</span><b>${player.flightTime.toFixed(1)} sn (${player.glideTime.toFixed(1)}s / ${player.chuteTime.toFixed(1)}s)</b>
        <span>🪂 Paraşüt Açılış Yüksekliği</span><b>${chuteAglM!=null?chuteAglM+' m AGL':'Açılmadı'}</b>
        <span>🏅 Oturum Rekoru (Mesafe / Hız)</span><b>${records.bestDistM} m · ${records.bestSpeedKmh} km/sa</b>
      </div>
      <div class="wsRepActs">
        <button id="wsRepPickBtn" type="button">📍 Başka Tepe Seç</button>
        <button id="wsRepSkyBtn" type="button">🚁 +320m Atlayış</button>
        <button id="wsRepRetryBtn" type="button" class="cta">🔄 Tekrar Atla (R)</button>
      </div>
    `;
    card.hidden=false;
    if(el('wsRepRetryBtn'))el('wsRepRetryBtn').onclick=()=>placeAtLaunch(player.launchX,player.launchZ,player.launchYaw,player.launchIsSky?32:0);
    if(el('wsRepSkyBtn'))el('wsRepSkyBtn').onclick=launchSkyDrop;
    if(el('wsRepPickBtn'))el('wsRepPickBtn').onclick=()=>{
      card.hidden=true;
      pickLaunchMode=true;
      syncHudButtons();
      showBanner('📍 Haritada atlamak istediğin dağ kenarına tıkla!','ok',3.2);
    };
  }

  /* ─── Wingsuit & Paraşüt Aerodinamik Fizik Motoru ─── */
  function stepWingsuitPhysics(dt){
    const wDown=keysDown.has('w')||keysDown.has('arrowup')||(mobPadOn&&mobStick.pitch<-0.25);
    const sDown=keysDown.has('s')||keysDown.has('arrowdown')||(mobPadOn&&mobStick.pitch>0.25);
    const aDown=keysDown.has('a')||keysDown.has('arrowleft');
    const dDown=keysDown.has('d')||keysDown.has('arrowright');
    const keySteer=(aDown?1:0)-(dDown?1:0);
    const steer=keySteer||(mobPadOn?mobStick.steer:0);

    if(player.phase==='ready'){
      /* Uçurum kenarında atlayış yönünü ayarla */
      if(steer!==0){
        player.yaw+=steer*1.7*dt;
        player.launchYaw=player.yaw;
        if(platformGroup)platformGroup.rotation.y=player.yaw;
      }
      if(wDown)jumpOffCliff();
      syncPlayerMesh(dt);
      return;
    }

    if(player.phase==='landed'||player.phase==='crashed'){
      syncPlayerMesh(dt);
      return;
    }

    const prevX=player.x,prevY=player.y,prevZ=player.z;
    player.flightTime+=dt;

    if(player.phase==='glide'){
      player.glideTime+=dt;
      /* Pitch: W dalış (-0.95 rad), S süzülme/flare (+0.12 rad), nötr süzülüş -0.22 rad */
      const targetPitch=wDown?-0.92:(sDown?0.08:-0.24);
      player.pitch+=(targetPitch-player.pitch)*Math.min(1,dt*4.5);

      /* Roll ile yatış & banklı dönüş (gövde kendi ekseni etrafında yatarak kavis alır) */
      const targetRoll=steer*1.12;
      player.roll+=(targetRoll-player.roll)*Math.min(1,dt*(steer!==0?5.5:4.5));
      player.yaw+=Math.sin(player.roll)*1.55*dt;

      /* Enerji korunumlu wingsuit hız fiziği:
         Dalış hız kazandırır (255 km/sa'ye kadar), Süzülme hızı kaldırmaya çevirir (düşük çöküş!) */
      const diveFactor=Math.max(0,-Math.sin(player.pitch)); /* 0 .. 0.8 */
      const flareFactor=clamp((player.pitch+0.25)/0.38,0,1);
      const targetFwdSpeed=clamp(10.5+diveFactor*14.5-flareFactor*3.8,6.8,23.0);
      const curHSpd=Math.hypot(player.vx,player.vz);
      const newHSpd=curHSpd+(targetFwdSpeed-curHSpd)*Math.min(1,dt*(diveFactor>0.4?2.6:1.7));

      /* Çöküş hızı (sink rate): yüksek hızda flare yaparsan süzülüş oranı çok yükselir! */
      const liftFromSpeed=clamp((newHSpd-7.5)*0.11,0,1.25)*flareFactor;
      const bankSink=Math.abs(Math.sin(player.roll))*0.42;
      const baseSink=1.45+diveFactor*5.8+bankSink-liftFromSpeed;
      const targetVy=-clamp(baseSink,0.65,7.8);
      player.vy+=(targetVy-player.vy)*Math.min(1,dt*3.8);

      player.vx=Math.sin(player.yaw)*newHSpd;
      player.vz=Math.cos(player.yaw)*newHSpd;
      player.speed=Math.hypot(player.vx,player.vy,player.vz);

      /* Renkli kanat ucu duman izi (roll yatışına göre eğimli 3B kanat uçları) */
      if(smokeEnabled){
        smokeClock+=dt;
        if(smokeClock>=0.04){
          smokeClock=0;
          const st=SUIT_STYLES[player.suitIdx%SUIT_STYLES.length]||SUIT_STYLES[0];
          const cosY=Math.cos(player.yaw),sinY=Math.sin(player.yaw);
          const cosR=Math.cos(player.roll),sinR=Math.sin(player.roll);
          [-0.65,0.65].forEach(side=>{
            spawnSmokePuff(
              player.x+cosY*side*cosR,
              player.y-0.05-side*sinR,
              player.z-sinY*side*cosR,
              st.smoke,0.20,1.15
            );
          });
        }
      }
    }else if(player.phase==='chute'){
      player.chuteTime+=dt;
      player.chuteOpen=Math.min(1,player.chuteOpen+dt*2.4);

      /* Paraşüt kontrolü: A/D sakin dönüş, W ileri süzülme, S fren/flare */
      const targetRoll=steer*0.32;
      player.roll+=(targetRoll-player.roll)*Math.min(1,dt*5.0);
      player.yaw+=steer*1.35*dt;

      const targetFwd=wDown?7.2:(sDown?2.2:4.6);
      const curHSpd=Math.hypot(player.vx,player.vz);
      const newHSpd=curHSpd+(targetFwd-curHSpd)*Math.min(1,dt*4.0);
      const targetVy=sDown?-1.15:(wDown?-2.25:-1.65);
      player.vy+=(targetVy-player.vy)*Math.min(1,dt*4.5);
      player.pitch+=((wDown?-0.12:(sDown?0.16:0.04))-player.pitch)*Math.min(1,dt*4.5);

      player.vx=Math.sin(player.yaw)*newHSpd;
      player.vz=Math.cos(player.yaw)*newHSpd;
      player.speed=Math.hypot(player.vx,player.vy,player.vz);
    }

    player.x+=player.vx*dt;
    player.y+=player.vy*dt;
    player.z+=player.vz*dt;

    /* Harita sınırı yumuşak dönüş */
    const N=A.getN(),lim=N*0.5+14;
    if(Math.abs(player.x)>lim||Math.abs(player.z)>lim){
      player.x=clamp(player.x,-lim,lim);
      player.z=clamp(player.z,-lim,lim);
      const toCenter=Math.atan2(-player.x,-player.z);
      player.yaw+=angleDiff(toCenter,player.yaw)*Math.min(1,dt*3.5);
      if(warnTimer<=0.1)showBanner('🧭 Harita sınırındasın — merkeze yönel!','',1.2);
    }

    /* Mesafe ve maksimum hız ölçümü */
    const stepH=Math.hypot(player.x-prevX,player.z-prevZ);
    const step3D=Math.hypot(player.x-prevX,player.y-prevY,player.z-prevZ);
    player.distHoriz+=stepH;
    player.distTotal+=step3D;
    if(player.speed>player.maxSpeed)player.maxSpeed=player.speed;

    /* Mini harita izi */
    const lastPt=trailPts[trailPts.length-1];
    if(!lastPt||Math.hypot(player.x-lastPt[0],player.z-lastPt[1])>1.4){
      trailPts.push([player.x,player.z,player.phase]);
      if(trailPts.length>300)trailPts.shift();
    }

    /* Yerden yükseklik (AGL), yakın uçuş & iniş/çarpma kontrolü */
    const gy=groundYAt(player.x,player.z);
    const agl=player.y-gy;
    if(player.phase==='glide'){
      if(agl<player.minProxAgl)player.minProxAgl=Math.max(0,agl);
      if(agl>0.5&&agl<2.6&&player.speed>11){
        player.proxTime+=dt;
        if(warnTimer<=0.1)showBanner(`⚡ YAKIN UÇUŞ! (${Math.round(agl*UNIT_TO_M)} m AGL)`,'prox',0.55);
      }else if(agl<=CHUTE_WARN_AGL&&agl>0.5){
        A?.sfx?.warnBeep(0.72);
        if(warnTimer<=0.1)showBanner(`⚠ ALÇAK İRTİFA (${Math.round(agl*UNIT_TO_M)} m) — PARAŞÜT AÇ! [BOŞLUK / P]`,'',0.55);
      }
      if(agl<=0.55){
        player.y=gy+0.45;
        finishJump(false,isWaterAt(player.x,player.z));
        return;
      }
    }else if(player.phase==='chute'){
      if(agl<=0.85){
        player.y=gy+0.85;
        finishJump(true,isWaterAt(player.x,player.z));
        return;
      }
    }
    syncPlayerMesh(dt);
  }

  function syncPlayerMesh(dt){
    if(!player.mesh)return;
    const hideSelf=camMode===1&&(player.phase==='glide'||player.phase==='chute');
    player.mesh.grp.visible=!hideSelf;
    player.mesh.grp.position.set(player.x,player.y,player.z);
    player.mesh.grp.rotation.set(0,player.yaw,0);

    if(player.phase==='ready'||player.phase==='landed'){
      player.mesh.bodyGrp.rotation.set(0,0,0);
      player.mesh.chuteGrp.visible=false;
    }else if(player.phase==='crashed'){
      player.mesh.bodyGrp.rotation.set(Math.PI*0.48,0,0.4);
      player.mesh.chuteGrp.visible=false;
    }else if(player.phase==='glide'){
      /* Süzülürken yüzüstü aerodinamik uçuş pozisyonu:
         X ekseninde öne yatık olduğundan, yerel Y ekseni gerçek uzunlamasına ROLL (kanat yatışı) verir! */
      player.mesh.bodyGrp.rotation.set(Math.PI*0.46-player.pitch*0.75,-player.roll,0);
      player.mesh.chuteGrp.visible=false;
    }else if(player.phase==='chute'){
      /* Paraşüt altında dik sarkış + sallanma */
      player.mesh.bodyGrp.rotation.set(0.14-player.pitch*0.4,0,-player.roll*0.65);
      player.mesh.chuteGrp.visible=true;
      const sc=Math.max(0.08,player.chuteOpen);
      player.mesh.chuteGrp.scale.set(sc,sc,sc);
      player.mesh.chuteGrp.rotation.set(-player.pitch*0.45,0,-player.roll*0.55);
    }
  }

  /* ─── Dinamik Kamera (3. Şahıs Takip / 1. Şahıs Kask) ─── */
  function updateWingsuitCamera(dt){
    if(!A?.cam)return;
    const targetFov=player.phase==='glide'?clamp(48+(player.speed/23)*20,48,68):(camMode===1?60:48);
    if(Math.abs((A.cam.fov||44)-targetFov)>0.15){
      A.cam.fov=(A.cam.fov||44)+(targetFov-(A.cam.fov||44))*Math.min(1,dt*6);
      if(typeof A.cam.updateProjectionMatrix==='function')A.cam.updateProjectionMatrix();
    }

    const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);
    let camX,camY,camZ,lx,ly,lz;

    if(camMode===1&&(player.phase==='glide'||player.phase==='chute')){
      /* 🥽 Kask (1. Şahıs) Kamerası */
      camX=player.x+fx*0.35;
      camY=player.y+(player.phase==='chute'?0.55:0.15);
      camZ=player.z+fz*0.35;
      const lookPitch=player.phase==='glide'?player.pitch-0.12:-0.22;
      lx=camX+fx*24;ly=camY+Math.sin(lookPitch)*24;lz=camZ+fz*24;
    }else{
      const viewYaw=player.yaw+player.camYawOff;
      const bx=Math.sin(viewYaw),bz=Math.cos(viewYaw);
      const backDist=player.phase==='chute'?8.2:(player.phase==='ready'?5.4:6.2);
      const upOff=player.phase==='chute'?3.4:(player.phase==='ready'?2.2:1.95);
      const desiredX=player.x-bx*backDist;
      const desiredZ=player.z-bz*backDist;
      const desiredY=Math.max(groundYAt(desiredX,desiredZ)+0.9,player.y+upOff+player.camPitchOff*4);
      const alpha=1-Math.exp(-11*dt);
      if(player._cx==null){player._cx=desiredX;player._cy=desiredY;player._cz=desiredZ}
      player._cx+=(desiredX-player._cx)*alpha;
      player._cy+=(desiredY-player._cy)*alpha;
      player._cz+=(desiredZ-player._cz)*alpha;
      camX=player._cx;camY=Math.max(groundYAt(camX,player._cz)+0.8,player._cy);camZ=player._cz;
      lx=player.x+fx*(player.phase==='ready'?10:8);
      ly=player.y+(player.phase==='chute'?1.2:-0.4);
      lz=player.z+fz*(player.phase==='ready'?10:8);
    }

    if(A.cam.position?.set)A.cam.position.set(camX,camY,camZ);
    if(typeof A.cam.lookAt==='function')A.cam.lookAt(lx,ly,lz);
    if(A.target?.set)A.target.set(player.x,player.y,player.z);
  }

  /* ─── Mini Harita & Telemetri HUD ─── */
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
    const box=el('wsMinimapBox'),cv=el('wsMinimapCanvas');
    if(!box||!cv)return;
    box.hidden=!showMinimap;
    if(!showMinimap||!A)return;
    const g=cv.getContext('2d');if(!g)return;
    const sz=cv.width,N=A.getN();
    buildMinimapBg(false);
    g.clearRect(0,0,sz,sz);
    if(mmBgCanvas&&g.drawImage)g.drawImage(mmBgCanvas,0,0,sz,sz);

    const toMm=(wx,wz)=>[clamp((wx/N+0.5)*sz,4,sz-4),clamp((wz/N+0.5)*sz,4,sz-4)];

    /* Uçuş izi rotası */
    if(trailPts.length>1){
      g.lineWidth=2;
      for(let i=1;i<trailPts.length;i++){
        const [x0,y0]=toMm(trailPts[i-1][0],trailPts[i-1][1]);
        const [x1,y1]=toMm(trailPts[i][0],trailPts[i][1]);
        g.strokeStyle=trailPts[i][2]==='chute'?'#34d399':'#fb923c';
        g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
      }
    }
    /* Çıkış noktası */
    const [lx,ly]=toMm(player.launchX,player.launchZ);
    g.fillStyle='#fde047';g.beginPath();g.arc(lx,ly,3.5,0,Math.PI*2);g.fill();

    /* Online diğer atlayıcılar */
    remoteJumpers.forEach(rj=>{
      const [rx,ry]=toMm(rj.x,rj.z);
      g.fillStyle='#38bdf8';g.beginPath();g.arc(rx,ry,3.2,0,Math.PI*2);g.fill();
    });

    /* Oyuncu yön oku */
    const [px,py]=toMm(player.x,player.z);
    g.save();g.translate(px,py);g.rotate(-player.yaw);
    g.fillStyle=player.phase==='chute'?'#34d399':'#f97316';
    g.strokeStyle='#ffffff';g.lineWidth=1.3;
    g.beginPath();g.moveTo(0,6.5);g.lineTo(-4.5,-4.5);g.lineTo(0,-2);g.lineTo(4.5,-4.5);g.closePath();
    g.fill();g.stroke();g.restore();
  }

  function renderTelemetry(){
    const lg=el('wsLeftGauge'),rg=el('wsRightGauge'),pill=el('wsPhasePill');
    const kmh=Math.round(player.speed*SPEED_TO_KMH);
    const maxKmh=Math.round(player.maxSpeed*SPEED_TO_KMH);
    const agl=Math.max(0,player.y-groundYAt(player.x,player.z));
    const aglM=Math.round(agl*UNIT_TO_M);
    const altM=Math.round(player.y*UNIT_TO_M);
    const distM=Math.round(player.distHoriz*UNIT_TO_M);
    const vsMs=Math.round(player.vy*UNIT_TO_M);
    const dropM=Math.max(0,(player.launchY-player.y)*UNIT_TO_M);
    const gr=dropM>8?(distM/dropM).toFixed(1)+':1':'—';

    if(pill){
      const phLbl=player.phase==='ready'?'⛰ UÇURUMDA HAZIR — [BOŞLUK / W] ATLA'
        :(player.phase==='glide'?(agl<=CHUTE_WARN_AGL?'⚠ ALÇAK İRTİFA — [BOŞLUK] PARAŞÜT AÇ!':'🦅 WINGSUIT SÜZÜLÜŞÜ')
        :(player.phase==='chute'?'🪂 PARAŞÜT AÇIK — YUMUŞAK İNİŞ'
        :(player.phase==='landed'?'🏆 GÜVENLİ İNİŞ TAMAMLANDI':'💥 ÇARPMA — TEKRAR DENE [R]')));
      pill.textContent=`${phLbl} · 📏 ${distM} m · ⚡ ${kmh} km/sa`;
    }
    if(lg){
      const spdPct=clamp(Math.round((kmh/275)*100),0,100);
      lg.innerHTML=`
        <div style="color:#7dd3fc">HIZ: <b>${kmh} km/sa</b></div>
        <div class="wsBarWrap"><div class="wsBarFill" style="width:${spdPct}%"></div></div>
        <div style="color:#fbbf24">MAKS: <b>${maxKmh} km/sa</b></div>
        <div style="color:${vsMs<-45?'#f87171':'#a7f3d0'}">DÜŞEY: <b>${vsMs>0?'+':''}${vsMs} m/s</b></div>
        <div style="color:${player.phase==='chute'?'#34d399':'var(--mute)'}">${player.phase==='chute'?'🪂 PARAŞÜT AÇIK':(player.phase==='glide'?'🦅 SÜZÜLÜYOR':'⛰ HAZIR')}</div>
      `;
    }
    if(rg){
      const lowWarn=player.phase==='glide'&&agl<=CHUTE_WARN_AGL;
      rg.innerHTML=`
        <div style="color:${lowWarn?'#f87171':'#4ee8a0'}">AGL: <b>${aglM} m</b></div>
        <div>İRTİFA: <b>${altM} m</b></div>
        <div style="color:#fde68a">MESAFE: <b>${distM} m</b></div>
        <div>SÜRE: <b>${player.flightTime.toFixed(1)} sn</b></div>
        <div class="mute">Süzülüş: ${gr}</div>
      `;
    }
  }

  /* ─── Online Senkronizasyon (A.net — arka sekme desteği dahil!) ─── */
  function sendMyPos(){
    if(!mounted||!isOnline()||!A?.net)return;
    A.net.send('pos',{
      name:myJumperName(),suitIdx:player.suitIdx,phase:player.phase,
      x:+player.x.toFixed(2),y:+player.y.toFixed(2),z:+player.z.toFixed(2),
      yaw:+player.yaw.toFixed(3),pitch:+player.pitch.toFixed(3),roll:+player.roll.toFixed(3),
      co:+player.chuteOpen.toFixed(2)
    });
  }

  function wireNet(){
    unwireNet();
    if(!A?.net)return;
    netUnsubs.push(A.net.on('reqPos',()=>sendMyPos()));
    netUnsubs.push(A.net.on('pos',(p,fromId)=>{
      if(!p||!fromId||fromId===myPeerId())return;
      let rj=remoteJumpers.get(fromId);
      if(!rj){
        ensureSceneRoot();
        const mesh=buildJumperMesh(p.suitIdx||0,p.name||'Atlayıcı');
        rootGroup.add(mesh.grp);
        rj={
          id:fromId,name:p.name||'Atlayıcı',suitIdx:p.suitIdx||0,phase:p.phase||'ready',
          x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,roll:p.roll,chuteOpen:p.co||0,
          netX:p.x,netY:p.y,netZ:p.z,netYaw:p.yaw,netPitch:p.pitch,netRoll:p.roll,
          ts:Date.now(),mesh
        };
        remoteJumpers.set(fromId,rj);
      }else{
        if(p.suitIdx!=null&&p.suitIdx!==rj.suitIdx){
          rootGroup.remove(rj.mesh.grp);disposeGroup(rj.mesh.grp);
          rj.suitIdx=p.suitIdx;rj.mesh=buildJumperMesh(rj.suitIdx,p.name||rj.name);
          rootGroup.add(rj.mesh.grp);
        }
        rj.phase=p.phase||rj.phase;
        rj.netX=p.x;rj.netY=p.y;rj.netZ=p.z;
        rj.netYaw=p.yaw;rj.netPitch=p.pitch;rj.netRoll=p.roll;
        rj.chuteOpen=p.co||0;rj.ts=Date.now();
      }
    }));
    if(A.net.onState)netUnsubs.push(A.net.onState(()=>{sendMyPos();if(isOnline())A.net.send('reqPos',{})}));
    if(A.net.onPeers)netUnsubs.push(A.net.onPeers(()=>{sendMyPos();if(isOnline())A.net.send('reqPos',{})}));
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
      if(warnTimer===0&&el('wsWarnBanner'))el('wsWarnBanner').hidden=true;
    }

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

    stepWingsuitPhysics(dt);
    updateWingsuitCamera(dt);
    if(A?.sfx){
      const flying=player.phase==='glide'||player.phase==='chute';
      const agl=Math.max(0,player.y-groundYAt(player.x,player.z));
      const prox=player.phase==='glide'&&agl>0.5&&agl<2.8&&player.speed>11;
      A.sfx.startLoop('wsWind','wind');
      A.sfx.updateLoop('wsWind',{speedNorm:flying?player.speed/21:0,proximity:prox,active:flying});
    }

    /* Online diğer atlayıcıları güncelle */
    const nowMs=Date.now();
    const livePeers=(typeof A?.net?.peers==='function'?A.net.peers():[])||[];
    const liveIds=new Set(livePeers.map(p=>p.id));
    for(const [pid,rj] of [...remoteJumpers.entries()]){
      const leftRoom=liveIds.size>0&&!liveIds.has(pid)&&nowMs-rj.ts>3000;
      const deadTimeout=liveIds.size===0&&nowMs-rj.ts>45000;
      if(leftRoom||deadTimeout){
        if(rj.mesh&&rootGroup){rootGroup.remove(rj.mesh.grp);disposeGroup(rj.mesh.grp)}
        remoteJumpers.delete(pid);continue;
      }
      const a=1-Math.exp(-12*dt);
      rj.x+=(rj.netX-rj.x)*a;rj.y+=(rj.netY-rj.y)*a;rj.z+=(rj.netZ-rj.z)*a;
      rj.yaw+=angleDiff(rj.netYaw,rj.yaw)*a;
      rj.pitch+=(rj.netPitch-rj.pitch)*a;
      rj.roll+=(rj.netRoll-rj.roll)*a;
      if(rj.mesh){
        rj.mesh.grp.position.set(rj.x,rj.y,rj.z);
        rj.mesh.grp.rotation.set(0,rj.yaw,0);
        if(rj.phase==='glide'){
          rj.mesh.bodyGrp.rotation.set(Math.PI*0.46-rj.pitch*0.75,-rj.roll,0);
          rj.mesh.chuteGrp.visible=false;
        }else if(rj.phase==='chute'){
          rj.mesh.bodyGrp.rotation.set(0.14,0,-rj.roll*0.6);
          rj.mesh.chuteGrp.visible=true;
          const sc=Math.max(0.1,rj.chuteOpen||1);
          rj.mesh.chuteGrp.scale.set(sc,sc,sc);
        }else{
          rj.mesh.bodyGrp.rotation.set(0,0,0);
          rj.mesh.chuteGrp.visible=false;
        }
      }
    }
    if(isOnline()){
      netTimer+=dt;
      if(netTimer>=0.075){netTimer=0;sendMyPos()}
    }

    hudClock+=dt;
    if(hudClock>=0.045){hudClock=0;renderTelemetry()}
    mmClock+=dt;
    if(mmClock>=0.09){mmClock=0;renderMinimap()}

    if(A.R&&A.scene&&A.cam)A.R.render(A.scene,A.cam);
  }

  /* ─── HUD Arayüzü ─── */
  function syncHudButtons(){
    if(el('wsJumpBtn'))el('wsJumpBtn').hidden=player.phase!=='ready';
    if(el('wsChuteBtn'))el('wsChuteBtn').hidden=player.phase!=='glide';
    if(el('wsPickBtn'))el('wsPickBtn').classList.toggle('on',pickLaunchMode);
    if(el('wsCamBtn'))el('wsCamBtn').textContent=CAM_NAMES[camMode]+' (C)';
    if(el('wsSmokeBtn'))el('wsSmokeBtn').classList.toggle('on',smokeEnabled);
    if(el('wsSuitBtn')){
      const st=SUIT_STYLES[player.suitIdx%SUIT_STYLES.length];
      el('wsSuitBtn').textContent=`${st.icon} Kıyafet`;
    }
    if(el('wsTopBar'))el('wsTopBar').hidden=!menusVisible;
    if(el('wsBottomBar'))el('wsBottomBar').hidden=!menusVisible||mobPadOn;
    if(el('wsLeftGauge'))el('wsLeftGauge').hidden=!menusVisible&&mobPadOn;
    if(el('wsRightGauge'))el('wsRightGauge').hidden=!menusVisible&&mobPadOn;
    if(el('wsMobPad'))el('wsMobPad').hidden=!mobPadOn;
    if(el('wsQuickMenuBtn')){
      el('wsQuickMenuBtn').classList.toggle('on',menusVisible);
      el('wsQuickMenuBtn').textContent=menusVisible?'✕ Menü':'☰ Menü';
    }
    if(el('wsQuickMapBtn')){
      el('wsQuickMapBtn').classList.toggle('on',showMinimap);
      el('wsQuickMapBtn').textContent=showMinimap?'🗺 Harita':'🗺+ Harita';
    }
    if(el('wsQuickMobBtn'))el('wsQuickMobBtn').classList.toggle('on',mobPadOn);
    const actBtn=el('wsMobActBtn');
    if(actBtn){
      actBtn.classList.toggle('chute',player.phase==='glide');
      actBtn.textContent=player.phase==='ready'?'🦅 ATLA'
        :(player.phase==='glide'?'🪂 PARAŞÜT'
        :(player.phase==='chute'?'🪂 SÜZÜLÜYOR':'🔄 TEKRAR'));
    }
  }

  function buildHud(){
    const host=A.hudHost;if(!host)return;

    const top=document.createElement('div');
    top.id='wsTopBar';top.className='gGlass';
    top.innerHTML=`
      <button id="wsJumpBtn" type="button" class="cta">🦅 Uçurumdan Atla (Boşluk)</button>
      <button id="wsChuteBtn" type="button" class="chuteBtn" hidden>🪂 Paraşüt Aç (Boşluk / P)</button>
      <button id="wsCliffBtn" type="button" title="Haritadaki en yüksek dağ uçurumuna git (R)">⛰ En Yüksek Uçurum (R)</button>
      <button id="wsPickBtn" type="button" title="Haritada tıkladığın tepeyi atlayış noktası yap">📍 Tepe Seç</button>
      <button id="wsSkyBtn" type="button" title="Zirvenin 320 m üstünden helikopter atlayışı yap">🚁 +320m Atlayış</button>
      <button id="wsCamBtn" type="button">🎥 Takip (C)</button>
      <button id="wsSuitBtn" type="button">🟠 Kıyafet</button>
      <button id="wsSmokeBtn" type="button" class="on">💨 Duman İzi</button>
    `;

    const pill=document.createElement('div');pill.id='wsPhasePill';
    const warn=document.createElement('div');warn.id='wsWarnBanner';warn.hidden=true;
    const lg=document.createElement('div');lg.id='wsLeftGauge';lg.className='gGlass';
    const rg=document.createElement('div');rg.id='wsRightGauge';rg.className='gGlass';
    const rep=document.createElement('div');rep.id='wsReportCard';rep.className='gGlass';rep.hidden=true;

    const mmBox=document.createElement('div');
    mmBox.id='wsMinimapBox';mmBox.className='gGlass';
    mmBox.innerHTML=`
      <div class="wsMmHead"><span style="margin-right:auto">🗺 Rota (M)</span><button id="wsMmHideBtn" type="button">×</button></div>
      <canvas id="wsMinimapCanvas" width="156" height="156"></canvas>
    `;

    const quick=document.createElement('div');quick.id='wsQuickBar';quick.className='gGlass';
    quick.innerHTML=`
      <button id="wsQuickMenuBtn" type="button" class="on" title="Üst menüyü ve göstergeleri gizle/göster">✕ Menü</button>
      <button id="wsQuickMapBtn" type="button" class="on" title="Mini haritayı gizle/göster (M)">🗺 Harita</button>
      <button id="wsQuickMobBtn" type="button" title="Dokunmatik wingsuit kontrollerini aç/kapat">🕹️ Mobil</button>
    `;

    const mob=document.createElement('div');mob.id='wsMobPad';mob.hidden=!mobPadOn;
    mob.innerHTML=`
      <div class="wsMobCol">
        <div class="wsMobGrid">
          <span></span><button id="wsMobDive" type="button" class="wsMobBtn" title="Dal & Hızlan">▲</button><span></span>
          <button id="wsMobLeft" type="button" class="wsMobBtn">◀</button>
          <span></span>
          <button id="wsMobRight" type="button" class="wsMobBtn">▶</button>
          <span></span><button id="wsMobFlare" type="button" class="wsMobBtn" title="Süzül / Frenle">▼</button><span></span>
        </div>
      </div>
      <div class="wsMobCol" style="align-items:flex-end">
        <button id="wsMobCamBtn" type="button" class="wsMobBtn">🎥 Kamera</button>
        <button id="wsMobActBtn" type="button" class="wsMobBtn act">🦅 ATLA</button>
      </div>
    `;

    const bot=document.createElement('div');
    bot.id='wsBottomBar';bot.className='gGlass';
    bot.innerHTML=`<span><b>Boşluk</b>: Atla / <b>Paraşüt Aç</b> · <b>W/↑</b>: Dal &amp; Hızlan · <b>S/↓</b>: Süzül / Frenle · <b>A/D</b> (←/→): Dön · <b>C</b>: Kamera · <b>R</b>: Tekrar Atla</span>`;

    host.append(quick,top,pill,warn,lg,rg,rep,mmBox,mob,bot);
    [quick,top,rep,mmBox,mob,bot].forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));

    el('wsQuickMenuBtn').onclick=()=>{menusVisible=!menusVisible;syncHudButtons()};
    el('wsQuickMapBtn').onclick=()=>{showMinimap=!showMinimap;syncHudButtons();renderMinimap()};
    el('wsQuickMobBtn').onclick=()=>{
      mobPadOn=!mobPadOn;
      mobStick={pid:null,sx:0,sy:0,steer:0,pitch:0,moved:false};
      if(mobPadOn)showBanner('📱 Mobil Mod: Parmağı Sürükle=Roll/Dalış · Çift Dokun=Atla / 🪂 Paraşüt Aç','ok',3.2);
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
    bindHold('wsMobDive','w');bindHold('wsMobFlare','s');
    bindHold('wsMobLeft','a');bindHold('wsMobRight','d');
    if(el('wsMobCamBtn'))el('wsMobCamBtn').onclick=()=>el('wsCamBtn')?.onclick?.();
    if(el('wsMobActBtn'))el('wsMobActBtn').onclick=()=>{
      if(player.phase==='ready')jumpOffCliff();
      else if(player.phase==='glide')deployParachute();
      else if(player.phase==='landed'||player.phase==='crashed')placeAtLaunch(player.launchX,player.launchZ,player.launchYaw,player.launchIsSky?32:0);
    };

    el('wsJumpBtn').onclick=jumpOffCliff;
    el('wsChuteBtn').onclick=deployParachute;
    el('wsCliffBtn').onclick=resetToBestCliff;
    el('wsPickBtn').onclick=()=>{
      pickLaunchMode=!pickLaunchMode;
      syncHudButtons();
      if(pickLaunchMode)showBanner('📍 Haritada atlamak istediğin dağ kenarına tıkla!','ok',2.8);
    };
    el('wsSkyBtn').onclick=launchSkyDrop;
    el('wsCamBtn').onclick=()=>{camMode=(camMode+1)%2;player.camYawOff=0;player.camPitchOff=0;syncHudButtons()};
    el('wsSuitBtn').onclick=()=>{
      player.suitIdx=(player.suitIdx+1)%SUIT_STYLES.length;
      mountPlayerJumper();syncPlayerMesh(0.016);syncHudButtons();sendMyPos();
    };
    el('wsSmokeBtn').onclick=()=>{smokeEnabled=!smokeEnabled;syncHudButtons()};
    el('wsMmHideBtn').onclick=()=>{showMinimap=false;syncHudButtons();renderMinimap()};
    syncHudButtons();
  }

  function clearAll3D(){
    if(rootGroup&&A?.scene){disposeGroup(rootGroup);A.scene.remove(rootGroup)}
    rootGroup=fxGroup=platformGroup=null;
    player.mesh=null;
    fxList.length=0;trailPts.length=0;remoteJumpers.clear();
  }

  HaritaMods.register({
    id:'wingsuit',
    name:'Wingsuit Atlayışı',
    icon:'🪂',
    version:'1.0',
    description:'Dağın kenarından atla, wingsuit ile süzül, yere çarpmadan paraşüt aç ve gittiğin mesafe ile ulaştığın maksimum hızı raporla.',
    styles:WS_CSS,
    mount(api){
      A=api;mounted=true;pickLaunchMode=false;
      mobPadOn=isTouchDevice();menusVisible=!mobPadOn;showMinimap=true;
      if(A?.cam?.position?.clone&&A?.target?.clone){
        savedCam={pos:A.cam.position.clone(),target:A.target.clone(),fov:A.cam.fov||44};
      }
      if(A?.scene?.fog&&typeof A.scene.fog.density==='number'){
        savedFogDensity=A.scene.fog.density;
        A.scene.fog.density=Math.min(savedFogDensity,0.0008);
      }
      buildHud();
      mountPlayerJumper();
      resetToBestCliff();
      wireNet();

      keyDownFn=e=>{
        if(!mounted)return;
        if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
        const k=(e.key||'').toLowerCase();
        keysDown.add(k);
        if(k===' '&&!e.repeat){
          if(player.phase==='ready')jumpOffCliff();
          else if(player.phase==='glide')deployParachute();
          else if(player.phase==='landed'||player.phase==='crashed')placeAtLaunch(player.launchX,player.launchZ,player.launchYaw,player.launchIsSky?32:0);
        }else if(k==='p'&&!e.repeat&&player.phase==='glide'){
          deployParachute();
        }else if(k==='r'&&!e.repeat){
          placeAtLaunch(player.launchX,player.launchZ,player.launchYaw,player.launchIsSky?32:0);
        }else if(k==='c'&&!e.repeat){
          camMode=(camMode+1)%2;player.camYawOff=0;player.camPitchOff=0;syncHudButtons();
        }else if(k==='m'&&!e.repeat){
          showMinimap=!showMinimap;renderMinimap();
        }
        if(['w','a','s','d','p','c','r','m',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
          if(e.preventDefault)e.preventDefault();
        }
      };
      keyUpFn=e=>keysDown.delete((e.key||'').toLowerCase());
      blurFn=()=>keysDown.clear();
      ptrDownFn=e=>{
        if(!mounted)return;
        if(pickLaunchMode&&e.button===0)return; /* Harita tıklamasına izin ver */
        if(mobPadOn){
          mobStick={pid:e.pointerId??0,sx:e.clientX,sy:e.clientY,steer:0,pitch:0,moved:false};
          if(e.preventDefault)e.preventDefault();
          if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          return;
        }
        if(e.button===0||e.button===2){dragLook=true;lastDrag={x:e.clientX,y:e.clientY}}
        if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      };
      ptrMoveFn=e=>{
        if(!mounted)return;
        if(mobPadOn){
          if(mobStick.pid===(e.pointerId??0)){
            const dx=e.clientX-mobStick.sx,dy=e.clientY-mobStick.sy;
            if(Math.hypot(dx,dy)>8)mobStick.moved=true;
            mobStick.steer=clamp(-dx/58,-1,1);
            mobStick.pitch=clamp(dy/58,-1,1);
            if(e.preventDefault)e.preventDefault();
            if(e.stopImmediatePropagation)e.stopImmediatePropagation();
          }
          return;
        }
        if(!dragLook||!lastDrag)return;
        const dx=e.clientX-lastDrag.x,dy=e.clientY-lastDrag.y;
        lastDrag={x:e.clientX,y:e.clientY};
        player.camYawOff=clamp(player.camYawOff-dx*0.006,-2.4,2.4);
        player.camPitchOff=clamp(player.camPitchOff+dy*0.005,-0.55,0.55);
      };
      ptrUpFn=e=>{
        if(mobPadOn&&mobStick.pid===(e?.pointerId??0)){
          const wasTap=!mobStick.moved;
          mobStick={pid:null,sx:0,sy:0,steer:0,pitch:0,moved:false};
          if(wasTap&&mounted){
            const nowMs=Date.now();
            if(nowMs-lastTapMs<320){
              lastTapMs=0;
              if(player.phase==='ready')jumpOffCliff();
              else if(player.phase==='glide')deployParachute();
              else if(player.phase==='landed'||player.phase==='crashed')placeAtLaunch(player.launchX,player.launchZ,player.launchYaw,player.launchIsSky?32:0);
            }else lastTapMs=nowMs;
          }
          return;
        }
        dragLook=false;lastDrag=null;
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
      }

      lastTs=0;lastRafMs=Date.now();
      rafId=requestAnimationFrame(stepLoop);
      if(typeof setInterval==='function'){
        bgTimer=setInterval(()=>{
          if(!mounted)return;
          if(Date.now()-lastRafMs>300)sendMyPos();
        },500);
      }
      A.notify('🪂 Wingsuit Modu hazır! Boşluk/W ile dağ kenarından atla, yere düşmeden Boşluk/P ile paraşütü aç!');
    },
    unmount(){
      mounted=false;
      if(rafId){cancelAnimationFrame(rafId);rafId=0}
      A?.sfx?.stopLoop('wsWind');
      if(bgTimer&&typeof clearInterval==='function'){clearInterval(bgTimer);bgTimer=0}
      if(typeof removeEventListener==='function'){
        if(keyDownFn)removeEventListener('keydown',keyDownFn,true);
        if(keyUpFn)removeEventListener('keyup',keyUpFn,true);
        if(blurFn)removeEventListener('blur',blurFn);
      }
      mobStick={pid:null,sx:0,sy:0,steer:0,pitch:0,moved:false};
      if(A?.view?.removeEventListener){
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
    onMapClick(e){
      if(!mounted||!pickLaunchMode||!A?.pickHit)return false;
      const hit=A.pickHit(e);
      if(!hit)return false;
      pickLaunchMode=false;
      const yaw=findBestDropYawFrom(hit.x,hit.z);
      placeAtLaunch(hit.x,hit.z,yaw,0);
      showBanner(`⛰ Yeni atlayış noktası seçildi (${Math.round(groundYAt(hit.x,hit.z)*UNIT_TO_M)} m) — [Boşluk] ile atla!`,'ok',2.6);
      return true;
    },
    onKeydown(k){
      return ['w','a','s','d','p','c','r','m',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k);
    },
    isLoopRunning:()=>mounted
  });
})();
