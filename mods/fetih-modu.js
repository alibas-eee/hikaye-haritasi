/* Hikâye Haritası Harici Modu: 👑 Fetih Modu — Bölge Fethi & Krallık Stratejisi (mods/fetih-modu.js)
   Kullanım: Mod sekmesi -> "📂 Mod Yükle" ile seçin veya pencereye sürükleyip bırakın (sunucuda otomatik listelenir). */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const CONQ_CSS=`
#conqTopBar,#conqSetupBox,#conqSideBox,#conqCmdBar,#conqBanner{pointer-events:auto}
#conqTopBar{align-self:center;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 14px;font-size:12.5px;font-weight:600}
.conqFacPill{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;border:1px solid var(--glass-line);background:var(--glass-btn);font-size:12px}
.conqFacPill.me{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.conqFacDot{width:9px;height:9px;border-radius:50%;display:inline-block}
#conqDomBar{width:150px;height:8px;border-radius:99px;overflow:hidden;display:flex;background:rgba(0,0,0,.22);border:1px solid var(--glass-line)}
#conqSetupBox{position:absolute;top:54px;left:10px;width:min(365px,calc(100vw - 24px));max-height:calc(100% - 115px);overflow-y:auto;padding:11px;display:flex;flex-direction:column;gap:9px}
.conqRow{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}
.conqSide{position:absolute;top:54px;right:10px;width:min(285px,calc(100vw - 24px));max-height:calc(100% - 170px);overflow-y:auto;padding:9px;display:flex;flex-direction:column;gap:7px;font-size:12px}
.conqDipRow{display:flex;align-items:center;gap:6px;padding:5px 7px;border:1px solid var(--glass-line);border-radius:7px;background:var(--glass-btn)}
.conqDipMeta{flex:1;min-width:0}
.conqDipMeta b{display:block;font-size:12.5px}
.conqDipMeta small{display:block;font-size:11px;color:var(--mute)}
.conqLog{max-height:110px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;font-size:11.5px;padding:6px;border-radius:7px;background:rgba(0,0,0,.18);border:1px solid var(--glass-line)}
.conqLog div{line-height:1.3}
#conqCmdBar{align-self:center;max-width:calc(100% - 14px);padding:8px 12px;display:flex;flex-direction:column;gap:6px}
#conqSelHead{font-size:12.5px;text-align:center;font-weight:600}
.conqCmdRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
.conqGrp{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap}
.conqGrp button{font-size:12px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
.conqGrp button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#conqBanner{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:18px 26px;text-align:center;border-color:var(--acc);box-shadow:0 10px 30px rgba(0,0,0,.38);font-family:Alegreya,Georgia,serif;z-index:20}
@media (max-width:720px){
  .conqSide{top:auto;bottom:118px;right:8px;max-height:38vh}
}
`;

  const FACTIONS=[
    {id:'blue',name:'Mavi Krallık',color:'#2d74e6',hex:0x2d74e6,emblem:'🔵'},
    {id:'red',name:'Kırmızı İmparatorluk',color:'#d63c4b',hex:0xd63c4b,emblem:'🔴'},
    {id:'green',name:'Zümrüt Beyliği',color:'#2e9e5b',hex:0x2e9e5b,emblem:'🟢'},
    {id:'gold',name:'Altın Hanlığı',color:'#d69a24',hex:0xd69a24,emblem:'🟡'}
  ];
  const NEUTRAL_FAC={id:'neutral',name:'Tarafsız',color:'#8d969e',hex:0x8d969e,emblem:'⚪'};
  const FAC_BY_ID=new Map([...FACTIONS,NEUTRAL_FAC].map(f=>[f.id,f]));

  const AUTO_NAMES=[
    'Kuzey Kalesi','Gümüş Liman','Demir Geçit','Zümrüt Vadi','Ak Sancak','Kızıl Burç',
    'Taş Köprü','Güneş Ovası','Eski Hisar','Yılankale','Orman Gözcü','Altın Çayır',
    'Kartal Yuvası','Mavi Koy','Sınır Kulesi','Kervan Hanı'
  ];

  const RECRUIT_COST=30,RECRUIT_AMT=10;
  const UPGRADE_COSTS=[0,75,140]; /* lv1->2: 75, lv2->3: 140 */
  const ALLY_COST=40;
  const SEASON_SEC=4.0;

  let A=null,mounted=false;
  let phase='setup'; /* setup | play | over */
  let cfg={factionCount:4,regionTarget:10,aiDifficulty:'normal',winPct:70};
  let myFaction='blue';
  let paused=false,gameSpeed=1,sendRatio=0.65;
  let selectedId=null,hoverId=null;
  let season=1,seasonTimer=0,aiTimer=0,snapTimer=0,clockSec=0;
  let winnerId='',sideOpen=false;

  const regions=[];        /* {id,name,cell,x,z,y,owner,troops,level,income,defBonus,neighbors,visual} */
  const marches=[];        /* {id,fromId,toId,owner,troops,t,dur,fx,fz,tx,tz,mesh,badge} */
  const fxBursts=[];       /* {mesh,age,max,vx,vy,vz} */
  const facState={};       /* facId -> {id,active,isAi,peerId,playerName,gold,eliminated} */
  const diplomacy={};      /* "a|b" -> 'war' | 'ally' */
  const eventLog=[];
  const peerToFaction=new Map();

  let rootGroup=null,routeGroup=null,marchGroup=null,fxGroup=null;
  let rafId=0,lastTs=0,marchSeq=1;
  let netUnsubs=[];

  const el=id=>document.getElementById(id);
  const dipKey=(a,b)=>a<b?`${a}|${b}`:`${b}|${a}`;
  const getDip=(a,b)=>a===b?'ally':(diplomacy[dipKey(a,b)]||'war');
  const setDip=(a,b,st)=>{if(a&&b&&a!==b)diplomacy[dipKey(a,b)]=st};
  const getRegion=id=>regions.find(r=>r.id===id)||null;

  function isOnline(){return !!(A?.net&&A.net.isOnline&&A.net.isOnline())}
  function isHost(){return !isOnline()||!!(A?.net&&A.net.isHost&&A.net.isHost())}
  function isGuest(){return isOnline()&&!isHost()}
  function getNetPeers(){
    if(!A?.net)return [];
    if(typeof A.net.peers==='function')return A.net.peers()||[];
    if(typeof A.net.getPeers==='function')return A.net.getPeers()||[];
    return [];
  }

  function pushLog(text){
    eventLog.unshift({ts:Date.now(),text});
    if(eventLog.length>40)eventLog.length=40;
    renderSidePanel();
  }

  /* ─── 3B Sahne Yardımcıları ─── */
  function clear3D(){
    if(rootGroup&&A?.scene){
      rootGroup.traverse(o=>{
        if(o.geometry&&!Object.values(A.G||{}).includes(o.geometry))try{o.geometry.dispose()}catch(_){}
        if(o.material){
          const mats=Array.isArray(o.material)?o.material:[o.material];
          mats.forEach(m=>{
            if(m.map&&m.userData?.ownMap)try{m.map.dispose()}catch(_){}
            if(m.userData?.ownMat)try{m.dispose()}catch(_){}
          });
        }
      });
      A.scene.remove(rootGroup);
    }
    rootGroup=routeGroup=marchGroup=fxGroup=null;
    marches.length=0;
    fxBursts.length=0;
  }

  function makeBadgeTex(title,troops,color,level,isSel){
    const c=document.createElement('canvas');c.width=256;c.height=88;
    const g=c.getContext('2d');
    if(!g)return null;
    g.clearRect(0,0,256,88);
    g.fillStyle='rgba(15,21,28,0.88)';
    g.strokeStyle=isSel?'#ffd166':color;
    g.lineWidth=isSel?6:4;
    if(g.roundRect){
      g.beginPath();g.roundRect(6,8,244,72,14);g.fill();g.stroke();
    }else{
      g.fillRect(6,8,244,72);g.strokeRect(6,8,244,72);
    }
    g.fillStyle=color;
    g.fillRect(10,12,10,64);
    g.fillStyle='#f4f6f8';
    g.font='bold 21px system-ui,Segoe UI,sans-serif';
    g.textBaseline='middle';
    const stars=level>=3?'★★★':(level===2?'★★':'★');
    g.fillText(`${title.slice(0,14)} ${stars}`,28,31);
    g.fillStyle='#ffe082';
    g.font='bold 24px system-ui,Segoe UI,sans-serif';
    g.fillText(`⚔ ${Math.round(troops)}`,28,60);
    const tx=new A.THREE.CanvasTexture(c);
    tx.needsUpdate=true;
    return tx;
  }

  function makeMarchBadgeTex(troops,color){
    const c=document.createElement('canvas');c.width=128;c.height=56;
    const g=c.getContext('2d');
    if(!g)return null;
    g.fillStyle='rgba(14,19,26,0.9)';
    g.strokeStyle=color;g.lineWidth=4;
    g.fillRect(4,4,120,48);g.strokeRect(4,4,120,48);
    g.fillStyle='#fff';
    g.font='bold 24px system-ui,sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(`⚔ ${Math.round(troops)}`,64,28);
    const tx=new A.THREE.CanvasTexture(c);
    tx.needsUpdate=true;
    return tx;
  }

  function buildRegionVisual(reg){
    const THREE=A.THREE;
    const grp=new THREE.Group();
    grp.position.set(reg.x,reg.y,reg.z);
    const fac=FAC_BY_ID.get(reg.owner)||NEUTRAL_FAC;

    /* Zemin etki halkası + yarı saydam bölge diski */
    const rad=Math.max(2.6,Math.min(5.2,reg.radius||3.5));
    const discGeo=new THREE.CircleGeometry(rad,28);
    discGeo.rotateX(-Math.PI/2);
    const discMat=new THREE.MeshBasicMaterial({color:fac.hex,transparent:true,opacity:0.22,depthWrite:false,side:THREE.DoubleSide});
    discMat.userData={ownMat:true};
    const disc=new THREE.Mesh(discGeo,discMat);
    disc.position.y=0.07;
    grp.add(disc);

    const ringGeo=new THREE.RingGeometry(rad-0.22,rad+0.06,32);
    ringGeo.rotateX(-Math.PI/2);
    const ringMat=new THREE.MeshBasicMaterial({color:fac.hex,transparent:true,opacity:0.86,depthWrite:false,side:THREE.DoubleSide});
    ringMat.userData={ownMat:true};
    const ring=new THREE.Mesh(ringGeo,ringMat);
    ring.position.y=0.09;
    grp.add(ring);

    /* 3B Kale/Sancak direği */
    const baseMat=new THREE.MeshLambertMaterial({color:0x6e7378});
    baseMat.userData={ownMat:true};
    const keep=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.62,0.75,8),baseMat);
    keep.position.y=0.38;
    grp.add(keep);

    const poleMat=new THREE.MeshLambertMaterial({color:0xd8cfc0});
    poleMat.userData={ownMat:true};
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.065,2.4,6),poleMat);
    pole.position.y=1.55;
    grp.add(pole);

    const flagMat=new THREE.MeshLambertMaterial({color:fac.hex,side:THREE.DoubleSide});
    flagMat.userData={ownMat:true};
    const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.15,0.62),flagMat);
    flag.position.set(0.58,2.42,0);
    grp.add(flag);

    /* Yüzen isim + asker sayısı rozeti */
    const tex=makeBadgeTex(reg.name,reg.troops,fac.color,reg.level,selectedId===reg.id);
    const spMat=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});
    spMat.userData={ownMat:true,ownMap:true};
    const sprite=new THREE.Sprite(spMat);
    sprite.position.set(0,3.65,0);
    sprite.scale.set(3.9,1.34,1);
    sprite.renderOrder=6;
    grp.add(sprite);

    rootGroup.add(grp);
    reg.visual={grp,disc,discMat,ring,ringMat,keep,pole,flag,flagMat,sprite,spMat,rad,lastSig:''};
    updateRegionVisual(reg,true);
  }

  function updateRegionVisual(reg,force=false){
    const v=reg.visual;
    if(!v)return;
    const isSel=selectedId===reg.id;
    const selReg=selectedId?getRegion(selectedId):null;
    const isNbrOfSel=!!(selReg&&selReg.neighbors.includes(reg.id));
    const sig=`${reg.owner}|${Math.round(reg.troops)}|${reg.level}|${isSel?1:0}|${isNbrOfSel?1:0}`;
    if(!force&&v.lastSig===sig)return;
    v.lastSig=sig;

    const fac=FAC_BY_ID.get(reg.owner)||NEUTRAL_FAC;
    v.discMat.color.setHex(fac.hex);
    v.discMat.opacity=isSel?0.36:(isNbrOfSel?0.29:0.20);
    v.ringMat.color.setHex(isSel?0xffd166:(isNbrOfSel?(reg.owner===myFaction?0x4ee8a0:0xff6b6b):fac.hex));
    v.ringMat.opacity=isSel?0.98:(isNbrOfSel?0.95:0.80);
    v.flagMat.color.setHex(fac.hex);
    const keepScale=0.85+reg.level*0.28;
    v.keep.scale.set(keepScale,keepScale,keepScale);
    v.pole.scale.set(1,0.85+reg.level*0.18,1);
    v.flag.position.y=2.1+reg.level*0.32;

    if(v.spMat.map){try{v.spMat.map.dispose()}catch(_){}}
    v.spMat.map=makeBadgeTex(reg.name,reg.troops,fac.color,reg.level,isSel);
    v.spMat.needsUpdate=true;
  }

  function rebuildRouteLines(){
    if(!routeGroup||!A)return;
    while(routeGroup.children.length){
      const ch=routeGroup.children.pop();
      if(ch.geometry)try{ch.geometry.dispose()}catch(_){}
      if(ch.material)try{ch.material.dispose()}catch(_){}
    }
    const THREE=A.THREE;
    const drawn=new Set();
    const sel=selectedId?getRegion(selectedId):null;
    regions.forEach(r=>{
      (r.neighbors||[]).forEach(nid=>{
        const key=r.id<nid?`${r.id}|${nid}`:`${nid}|${r.id}`;
        if(drawn.has(key))return;
        drawn.add(key);
        const nb=getRegion(nid);
        if(!nb)return;
        const pts=[];
        const steps=12;
        for(let i=0;i<=steps;i++){
          const t=i/steps;
          const px=r.x+(nb.x-r.x)*t;
          const pz=r.z+(nb.z-r.z)*t;
          const py=A.surfY(px,pz)+0.16+Math.sin(t*Math.PI)*0.35;
          pts.push(new THREE.Vector3(px,py,pz));
        }
        const activeLink=sel&&(sel.id===r.id||sel.id===nb.id);
        let col=0xd8e2ea,op=0.34;
        if(activeLink){
          const other=sel.id===r.id?nb:r;
          col=other.owner===sel.owner?0x4ee8a0:0xff6b6b;
          op=0.92;
        }else if(r.owner!=='neutral'&&r.owner===nb.owner){
          col=(FAC_BY_ID.get(r.owner)||NEUTRAL_FAC).hex;
          op=0.52;
        }
        const geo=new THREE.BufferGeometry().setFromPoints(pts);
        const mat=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op});
        routeGroup.add(new THREE.Line(geo,mat));
      });
    });
  }

  function spawnFxBurst(x,y,z,hexColor,count=10){
    if(!fxGroup||!A)return;
    const THREE=A.THREE;
    for(let i=0;i<count;i++){
      const m=new THREE.MeshLambertMaterial({color:hexColor});
      m.userData={ownMat:true};
      const b=new THREE.Mesh(A.G.ball||new THREE.SphereGeometry(0.18,6,5),m);
      b.position.set(x,y+0.5,z);
      b.scale.setScalar(0.22+Math.random()*0.18);
      fxGroup.add(b);
      const ang=Math.random()*Math.PI*2,spd=1.2+Math.random()*2.6;
      fxBursts.push({mesh:b,age:0,max:0.55+Math.random()*0.35,vx:Math.cos(ang)*spd,vy:2.0+Math.random()*2.2,vz:Math.sin(ang)*spd});
    }
  }

  function createMarchMesh(m){
    if(!marchGroup||!A)return;
    const THREE=A.THREE;
    const fac=FAC_BY_ID.get(m.owner)||NEUTRAL_FAC;
    const grp=new THREE.Group();
    const matBody=new THREE.MeshLambertMaterial({color:fac.hex});
    matBody.userData={ownMat:true};
    const matHead=new THREE.MeshLambertMaterial({color:0xf3d4b4});
    matHead.userData={ownMat:true};
    /* 3 askerden oluşan mini sefer kolu */
    const offsets=[[0,0],[-0.35,-0.3],[0.35,-0.3]];
    offsets.forEach(([ox,oz])=>{
      const body=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.18,0.52,6),matBody);
      body.position.set(ox,0.3,oz);
      const head=new THREE.Mesh(new THREE.SphereGeometry(0.13,6,5),matHead);
      head.position.set(ox,0.68,oz);
      grp.add(body,head);
    });
    const flag=new THREE.Mesh(new THREE.PlaneGeometry(0.65,0.38),matBody);
    flag.position.set(0.32,1.15,0);
    grp.add(flag);

    const tex=makeMarchBadgeTex(m.troops,fac.color);
    const spMat=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});
    spMat.userData={ownMat:true,ownMap:true};
    const sp=new THREE.Sprite(spMat);
    sp.position.set(0,1.85,0);
    sp.scale.set(1.9,0.82,1);
    sp.renderOrder=7;
    grp.add(sp);

    const py=A.surfY(m.fx,m.fz);
    grp.position.set(m.fx,py,m.fz);
    marchGroup.add(grp);
    m.mesh=grp;
  }

  function removeMarchMesh(m){
    if(!m||!m.mesh||!marchGroup)return;
    marchGroup.remove(m.mesh);
    m.mesh.traverse(o=>{
      if(o.geometry)try{o.geometry.dispose()}catch(_){}
      if(o.material){
        if(o.material.map)try{o.material.map.dispose()}catch(_){}
        try{o.material.dispose()}catch(_){}
      }
    });
    m.mesh=null;
  }

  /* ─── Haritadan Bölge Üretimi & Komşuluk Grafı ─── */
  function discoverRegions(){
    const N=A.getN();
    const S=A.S;
    const targetCount=A.clamp(cfg.regionTarget||10,6,14);
    const chosen=[];
    const minDist=Math.max(6,Math.floor(N/(Math.sqrt(targetCount)*1.18)));

    const addSite=(cell,name,rad=3.4)=>{
      if(cell==null||cell<0||cell>=N*N)return false;
      const [wx,wz]=A.pos(cell);
      for(const ex of chosen){
        if(Math.hypot(ex.x-wx,ex.z-wz)<minDist*0.72)return false;
      }
      const ti=S.t[cell],hi=S.h[cell];
      const nearWater=hasNeighborTerrain(cell,0,N,2);
      const income=12+(nearWater?4:0)+(ti===2?2:0)+(S.o[cell]==='port'?6:(S.o[cell]==='house'||S.o[cell]==='tower'?3:0));
      const defBonus=(ti===4||hi>=4)?0.18:(S.o[cell]==='tower'?0.20:0);
      chosen.push({
        id:'r'+(chosen.length+1),
        name:String(name||AUTO_NAMES[chosen.length%AUTO_NAMES.length]).slice(0,22),
        cell,x:wx,z:wz,y:A.surfY(wx,wz),
        radius:rad,
        owner:'neutral',
        troops:8+Math.floor(Math.random()*7),
        level:1,
        income,
        defBonus,
        neighbors:[]
      });
      return true;
    };

    /* 1. Haritadaki mevcut Yerler (S.places) öncelikli */
    const places=Array.isArray(S.places)?S.places:[];
    for(const pl of places){
      if(chosen.length>=targetCount)break;
      if(pl&&pl.cell!=null&&S.t[pl.cell]!==0){
        addSite(pl.cell,pl.name,pl.radius?Math.min(5,Math.max(2.8,pl.radius*0.4)):3.5);
      }
    }

    /* 2. Eksik kalırsa mevcut binalar (kule/ev/liman/ordugâh) */
    if(chosen.length<targetCount){
      const bCells=[];
      for(let i=0;i<N*N;i++){
        const o=S.o[i];
        if(o&&S.t[i]!==0&&(o==='tower'||o==='house'||o==='port'||o==='camp'||A.houseById?.(o))){
          bCells.push(i);
        }
      }
      bCells.sort(()=>Math.random()-0.5);
      for(const c of bCells){
        if(chosen.length>=targetCount)break;
        addSite(c,AUTO_NAMES[chosen.length%AUTO_NAMES.length],3.4);
      }
    }

    /* 3. Hâlâ eksikse haritanın farklı bölgelerinden kara hücreleri seç */
    const gridSide=Math.ceil(Math.sqrt(targetCount));
    const margin=Math.max(3,Math.floor(N*0.09));
    for(let gy=0;gy<gridSide&&chosen.length<targetCount;gy++){
      for(let gx=0;gx<gridSide&&chosen.length<targetCount;gx++){
        const bx=Math.floor(margin+(gx+0.5)*(N-margin*2)/gridSide);
        const bz=Math.floor(margin+(gy+0.5)*(N-margin*2)/gridSide);
        let bestCell=-1;
        for(let rad=0;rad<=8&&bestCell<0;rad++){
          for(let dz=-rad;dz<=rad&&bestCell<0;dz++){
            for(let dx=-rad;dx<=rad&&bestCell<0;dx++){
              const ux=A.clamp(bx+dx,2,N-3),uz=A.clamp(bz+dz,2,N-3);
              const ci=uz*N+ux;
              if(S.t[ci]!==0)bestCell=ci;
            }
          }
        }
        if(bestCell>=0)addSite(bestCell,AUTO_NAMES[chosen.length%AUTO_NAMES.length],3.4);
      }
    }

    /* Eğer tüm harita su ise merkezde birkaç ada noktası yine de oluştur */
    if(chosen.length<4){
      const pts=[[0.25,0.25],[0.75,0.25],[0.25,0.75],[0.75,0.75],[0.5,0.5],[0.5,0.2]];
      for(const [fx,fz] of pts){
        if(chosen.length>=6)break;
        const ci=Math.floor(fz*N)*N+Math.floor(fx*N);
        chosen.push({
          id:'r'+(chosen.length+1),
          name:AUTO_NAMES[chosen.length%AUTO_NAMES.length],
          cell:ci,x:A.pos(ci)[0],z:A.pos(ci)[1],y:A.surfY(A.pos(ci)[0],A.pos(ci)[1]),
          radius:3.4,owner:'neutral',troops:10,level:1,income:14,defBonus:0,neighbors:[]
        });
      }
    }

    /* Komşuluk grafı: her bölgeyi en yakın 2-3 komşusuna bağla + tüm grafı tek bileşen yap */
    const link=(a,b)=>{
      if(a.id===b.id)return;
      if(!a.neighbors.includes(b.id))a.neighbors.push(b.id);
      if(!b.neighbors.includes(a.id))b.neighbors.push(a.id);
    };
    chosen.forEach(r=>{
      const sorted=chosen
        .filter(o=>o.id!==r.id)
        .map(o=>({o,d:Math.hypot(o.x-r.x,o.z-r.z)}))
        .sort((x,y)=>x.d-y.d);
      const k=Math.min(3,sorted.length);
      for(let i=0;i<k;i++)link(r,sorted[i].o);
    });
    /* Bağlı bileşen garantisi (köprü/ada kopukluğu kalmasın) */
    const visited=new Set([chosen[0].id]);
    const q=[chosen[0]];
    while(q.length){
      const cur=q.shift();
      cur.neighbors.forEach(nid=>{
        if(!visited.has(nid)){visited.add(nid);const nb=chosen.find(x=>x.id===nid);if(nb)q.push(nb)}
      });
    }
    while(visited.size<chosen.length){
      let bestA=null,bestB=null,bestD=1e9;
      for(const r of chosen){
        if(!visited.has(r.id))continue;
        for(const o of chosen){
          if(visited.has(o.id))continue;
          const d=Math.hypot(o.x-r.x,o.z-r.z);
          if(d<bestD){bestD=d;bestA=r;bestB=o}
        }
      }
      if(!bestA||!bestB)break;
      link(bestA,bestB);
      const q2=[bestB];visited.add(bestB.id);
      while(q2.length){
        const cur=q2.shift();
        cur.neighbors.forEach(nid=>{
          if(!visited.has(nid)){visited.add(nid);const nb=chosen.find(x=>x.id===nid);if(nb)q2.push(nb)}
        });
      }
    }
    return chosen;
  }

  function hasNeighborTerrain(cell,terrId,N,rad=1){
    const cx=cell%N,cz=Math.floor(cell/N);
    for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){
      const ux=cx+dx,uz=cz+dz;
      if(ux>=0&&uz>=0&&ux<N&&uz<N&&A.S.t[uz*N+ux]===terrId)return true;
    }
    return false;
  }

  /* ─── Sefer Başlatma & Krallık Dağıtımı ─── */
  function assignOnlineFactions(){
    peerToFaction.clear();
    const activeIds=FACTIONS.slice(0,cfg.factionCount).map(f=>f.id);
    activeIds.forEach(id=>{
      facState[id]={id,active:true,isAi:true,peerId:'',playerName:'',gold:60,eliminated:false};
    });
    FACTIONS.slice(cfg.factionCount).forEach(f=>{
      facState[f.id]={id:f.id,active:false,isAi:false,peerId:'',playerName:'',gold:0,eliminated:true};
    });

    if(!isOnline()){
      myFaction='blue';
      facState.blue.isAi=false;
      facState.blue.playerName='Sen';
      return;
    }
    const peers=getNetPeers();
    const myId=A.net.myId();
    const sorted=[...peers].sort((a,b)=>(b.isHost?1:0)-(a.isHost?1:0)||String(a.id).localeCompare(String(b.id)));
    sorted.forEach((p,idx)=>{
      if(idx<activeIds.length){
        const fid=activeIds[idx];
        facState[fid].isAi=false;
        facState[fid].peerId=p.id;
        facState[fid].playerName=p.name||fid;
        peerToFaction.set(p.id,fid);
        if(p.id===myId)myFaction=fid;
      }
    });
    if(!myFaction)myFaction='blue';
  }

  function startNewCampaign(){
    if(isGuest()){
      A.notify('Yeni sefer başlatma yetkisi oda sahibindedir (Host).');
      return;
    }
    clear3D();
    regions.length=0;
    eventLog.length=0;
    Object.keys(diplomacy).forEach(k=>delete diplomacy[k]);
    season=1;seasonTimer=0;aiTimer=0;snapTimer=0;clockSec=0;
    paused=false;winnerId='';selectedId=null;

    assignOnlineFactions();
    const found=discoverRegions();
    found.forEach(r=>regions.push(r));

    /* Her aktif krallığa birbirinden en uzak başkent bölgesini ata */
    const activeFacs=FACTIONS.slice(0,cfg.factionCount);
    const taken=[];
    activeFacs.forEach((f,idx)=>{
      let pickReg=null;
      if(idx===0){
        pickReg=regions.reduce((a,b)=>(a.x+a.z<b.x+b.z?a:b));
      }else{
        let bestD=-1;
        for(const r of regions){
          if(taken.includes(r.id))continue;
          const minD=Math.min(...taken.map(tid=>{
            const tr=getRegion(tid);
            return Math.hypot(tr.x-r.x,tr.z-r.z);
          }));
          if(minD>bestD){bestD=minD;pickReg=r}
        }
      }
      if(pickReg){
        taken.push(pickReg.id);
        pickReg.owner=f.id;
        pickReg.troops=24;
        pickReg.level=2;
        pickReg.income=Math.max(pickReg.income,18);
      }
    });

    phase='play';
    buildAll3D();
    const myCap=regions.find(r=>r.owner===myFaction);
    if(myCap)selectedId=myCap.id;
    regions.forEach(r=>updateRegionVisual(r,true));
    rebuildRouteLines();
    pushLog(`👑 Sefer başladı! Hedef: Haritanın %${cfg.winPct} bölgesini fethetmek.`);
    syncHud();
    if(isOnline())broadcastSnapshot(true);
    A.notify(`👑 Fetih Modu başladı — ${FAC_BY_ID.get(myFaction)?.name}! Bölgeni seçip komşu bölgeye tıkla.`);
  }

  function buildAll3D(){
    clear3D();
    if(!A?.scene)return;
    rootGroup=new A.THREE.Group();
    rootGroup.name='conquestModRoot';
    routeGroup=new A.THREE.Group();
    marchGroup=new A.THREE.Group();
    fxGroup=new A.THREE.Group();
    rootGroup.add(routeGroup,marchGroup,fxGroup);
    A.scene.add(rootGroup);
    regions.forEach(r=>buildRegionVisual(r));
    rebuildRouteLines();
  }

  /* ─── Oyun Mantığı (Sefer, Asker Toplama, Yükseltme, Diplomasi) ─── */
  function issueMarch(actorFac,fromId,toId,ratio=0.65){
    if(phase!=='play')return false;
    const from=getRegion(fromId),to=getRegion(toId);
    if(!from||!to||from.id===to.id)return false;
    if(from.owner!==actorFac)return false;
    if(!from.neighbors.includes(to.id))return false;
    if(from.troops<2)return false;

    /* Müttefike saldırı uyarısı */
    if(to.owner!=='neutral'&&to.owner!==actorFac&&getDip(actorFac,to.owner)==='ally'){
      if(actorFac===myFaction)A.notify('🤝 Müttefik bölgeye saldıramazsın — önce Diplomasi panelinden ittifakı boz.');
      return false;
    }

    const send=Math.max(1,Math.min(Math.floor(from.troops-1),Math.round(from.troops*A.clamp(ratio,0.2,0.98))));
    if(send<=0)return false;
    from.troops-=send;
    updateRegionVisual(from);

    const dist=Math.hypot(to.x-from.x,to.z-from.z);
    const dur=Math.max(1.4,Math.min(5.2,dist/6.8));
    const m={
      id:'m_'+(marchSeq++),
      fromId:from.id,toId:to.id,
      owner:actorFac,troops:send,
      t:0,dur,
      fx:from.x,fz:from.z,tx:to.x,tz:to.z,
      mesh:null
    };
    marches.push(m);
    createMarchMesh(m);
    if(isOnline()&&isHost())broadcastSnapshot(true);
    syncHud();
    return true;
  }

  function resolveMarchArrival(m){
    const target=getRegion(m.toId);
    if(!target)return;
    const attFac=FAC_BY_ID.get(m.owner)||NEUTRAL_FAC;
    const defFac=FAC_BY_ID.get(target.owner)||NEUTRAL_FAC;

    /* Kendi bölgesine takviye */
    if(target.owner===m.owner){
      target.troops+=m.troops;
      spawnFxBurst(target.x,target.y,target.z,attFac.hex,6);
      updateRegionVisual(target);
      return;
    }

    /* Kuşatma / Muharebe Hesabı: kale seviyesi + arazi bonusu savunmayı güçlendirir */
    const defMult=1+(target.level-1)*0.16+(target.defBonus||0);
    const effDef=target.troops*defMult;
    const attRoll=0.92+Math.random()*0.16;
    const effAtt=m.troops*attRoll;

    if(effAtt>effDef){
      const survivors=Math.max(1,Math.round((effAtt-effDef)/attRoll));
      const oldOwner=target.owner;
      target.owner=m.owner;
      target.troops=survivors;
      if(target.level>1&&Math.random()<0.45)target.level--; /* kuşatmada sur hasarı */
      spawnFxBurst(target.x,target.y,target.z,attFac.hex,16);
      pushLog(`${attFac.emblem} ${attFac.name}, ${target.name} bölgesini fethetti! (${Math.round(m.troops)} vs ${Math.round(effDef/defMult)})`);
      if(oldOwner!=='neutral')checkEliminated(oldOwner);
      checkVictory();
    }else{
      const defLeft=Math.max(1,Math.round((effDef-effAtt)/defMult));
      target.troops=defLeft;
      spawnFxBurst(target.x,target.y,target.z,defFac.hex,12);
      pushLog(`🛡 ${target.name} (${defFac.name}), ${attFac.name} saldırısını püskürttü! (Kalan: ${defLeft})`);
    }
    updateRegionVisual(target,true);
    rebuildRouteLines();
    syncHud();
  }

  function doRecruit(actorFac,regId){
    if(phase!=='play')return false;
    const r=getRegion(regId),fs=facState[actorFac];
    if(!r||!fs||r.owner!==actorFac||fs.gold<RECRUIT_COST)return false;
    fs.gold-=RECRUIT_COST;
    r.troops+=RECRUIT_AMT;
    spawnFxBurst(r.x,r.y,r.z,(FAC_BY_ID.get(actorFac)||NEUTRAL_FAC).hex,8);
    updateRegionVisual(r);
    syncHud();
    if(isOnline()&&isHost())broadcastSnapshot(true);
    return true;
  }

  function doUpgrade(actorFac,regId){
    if(phase!=='play')return false;
    const r=getRegion(regId),fs=facState[actorFac];
    if(!r||!fs||r.owner!==actorFac||r.level>=3)return false;
    const cost=UPGRADE_COSTS[r.level]||140;
    if(fs.gold<cost)return false;
    fs.gold-=cost;
    r.level++;
    r.income+=6;
    spawnFxBurst(r.x,r.y,r.z,0xffd166,12);
    pushLog(`🏰 ${r.name} Seviye ${r.level} kaleye yükseltildi!`);
    updateRegionVisual(r,true);
    syncHud();
    if(isOnline()&&isHost())broadcastSnapshot(true);
    return true;
  }

  function doDiplomacy(actorFac,otherFac,action){
    if(phase!=='play'||!actorFac||!otherFac||actorFac===otherFac)return false;
    const fs=facState[actorFac],ofs=facState[otherFac];
    if(!fs||!ofs||ofs.eliminated||!ofs.active)return false;
    const cur=getDip(actorFac,otherFac);
    if(action==='ally'){
      if(cur==='ally'||fs.gold<ALLY_COST)return false;
      fs.gold-=ALLY_COST;
      setDip(actorFac,otherFac,'ally');
      pushLog(`🤝 ${FAC_BY_ID.get(actorFac).name} ile ${FAC_BY_ID.get(otherFac).name} ittifak kurdu!`);
    }else if(action==='war'){
      if(cur==='war')return false;
      setDip(actorFac,otherFac,'war');
      pushLog(`⚔ ${FAC_BY_ID.get(actorFac).name}, ${FAC_BY_ID.get(otherFac).name} krallığına savaş ilan etti!`);
    }
    syncHud();
    if(isOnline()&&isHost())broadcastSnapshot(true);
    return true;
  }

  function checkEliminated(facId){
    const fs=facState[facId];
    if(!fs||fs.eliminated)return;
    const hasReg=regions.some(r=>r.owner===facId);
    const hasMarch=marches.some(m=>m.owner===facId);
    if(!hasReg&&!hasMarch){
      fs.eliminated=true;
      pushLog(`💀 ${FAC_BY_ID.get(facId)?.name} haritadan silindi!`);
    }
  }

  function checkVictory(){
    if(phase!=='play'||!regions.length)return;
    const counts={};
    regions.forEach(r=>{if(r.owner!=='neutral')counts[r.owner]=(counts[r.owner]||0)+1});
    const need=Math.ceil(regions.length*(cfg.winPct/100));
    const aliveFacs=FACTIONS.filter(f=>facState[f.id]?.active&&!facState[f.id]?.eliminated);
    for(const [fid,cnt] of Object.entries(counts)){
      if(cnt>=need||(aliveFacs.length===1&&aliveFacs[0].id===fid)){
        phase='over';
        winnerId=fid;
        pushLog(`👑 ${FAC_BY_ID.get(fid)?.name} zafere ulaştı!`);
        syncHud();
        if(isOnline()&&isHost())broadcastSnapshot(true);
        return;
      }
    }
  }

  function tickSeason(){
    season++;
    regions.forEach(r=>{
      if(r.owner==='neutral'){
        if(r.troops<14)r.troops+=1;
        updateRegionVisual(r);
        return;
      }
      const fs=facState[r.owner];
      if(!fs||fs.eliminated)return;
      fs.gold+=r.income;
      r.troops+=r.level; /* Lv1: +1, Lv2: +2, Lv3: +3 garnizon */
      updateRegionVisual(r);
    });
    syncHud();
  }

  function tickAI(){
    const mult=cfg.aiDifficulty==='hard'?1.25:(cfg.aiDifficulty==='easy'?0.75:1.0);
    FACTIONS.forEach(f=>{
      const fs=facState[f.id];
      if(!fs||!fs.active||!fs.isAi||fs.eliminated)return;
      const myRegs=regions.filter(r=>r.owner===f.id);
      if(!myRegs.length){checkEliminated(f.id);return}

      /* 1. Kaynak harcama: sınır kalesine asker bas veya yükselt */
      const borderRegs=myRegs.filter(r=>r.neighbors.some(nid=>getRegion(nid)?.owner!==f.id));
      const focusList=borderRegs.length?borderRegs:myRegs;
      if(fs.gold>=RECRUIT_COST&&Math.random()<0.65*mult){
        const weakest=focusList.slice().sort((a,b)=>a.troops-b.troops)[0];
        if(weakest)doRecruit(f.id,weakest.id);
      }else if(fs.gold>=UPGRADE_COSTS[1]&&Math.random()<0.28*mult){
        const cand=focusList.find(r=>r.level<3&&fs.gold>=(UPGRADE_COSTS[r.level]||140));
        if(cand)doUpgrade(f.id,cand.id);
      }

      /* 2. Saldırı veya cephe takviyesi */
      for(const r of myRegs){
        if(r.troops<10)continue;
        const nbrs=r.neighbors.map(getRegion).filter(Boolean);
        const targets=nbrs.filter(n=>n.owner!==f.id&&(n.owner==='neutral'||getDip(f.id,n.owner)!=='ally'));
        if(targets.length){
          /* En zayıf hedefi seç, avantajlıysa saldır */
          targets.sort((a,b)=>(a.troops*(1+(a.level-1)*0.16))-(b.troops*(1+(b.level-1)*0.16)));
          const best=targets[0];
          const needed=best.troops*(1+(best.level-1)*0.16+(best.defBonus||0))*(cfg.aiDifficulty==='hard'?1.12:1.25);
          if(r.troops*0.72>needed){
            issueMarch(f.id,r.id,best.id,0.72);
            break;
          }
        }else if(r.troops>=18){
          /* İç bölgedeki fazla askeri sınıra kaydır */
          const frontNbr=nbrs.find(n=>n.owner===f.id&&n.neighbors.some(nid=>getRegion(nid)?.owner!==f.id));
          if(frontNbr){
            issueMarch(f.id,r.id,frontNbr.id,0.65);
            break;
          }
        }
      }
    });
  }

  /* ─── Online Senkronizasyon (Host <-> Guest) ─── */
  function packSnapshot(){
    return {
      phase,season,paused,gameSpeed,winnerId,cfg,
      facState,diplomacy,
      regions:regions.map(r=>({
        id:r.id,name:r.name,cell:r.cell,x:r.x,z:r.z,y:r.y,radius:r.radius,
        owner:r.owner,troops:Math.round(r.troops),level:r.level,
        income:r.income,defBonus:r.defBonus,neighbors:r.neighbors
      })),
      marches:marches.map(m=>({
        id:m.id,fromId:m.fromId,toId:m.toId,owner:m.owner,troops:m.troops,
        t:m.t,dur:m.dur,fx:m.fx,fz:m.fz,tx:m.tx,tz:m.tz
      })),
      log:eventLog.slice(0,18)
    };
  }

  function broadcastSnapshot(force=false){
    if(!isOnline()||!isHost())return;
    if(force)snapTimer=0;
    A.net.send('snap',packSnapshot());
  }

  function applySnapshot(snap){
    if(!snap||isHost())return;
    const prevRegCount=regions.length;
    phase=snap.phase||'setup';
    season=snap.season||1;
    paused=!!snap.paused;
    gameSpeed=snap.gameSpeed||1;
    winnerId=snap.winnerId||'';
    if(snap.cfg)Object.assign(cfg,snap.cfg);
    Object.keys(facState).forEach(k=>delete facState[k]);
    Object.assign(facState,snap.facState||{});
    Object.keys(diplomacy).forEach(k=>delete diplomacy[k]);
    Object.assign(diplomacy,snap.diplomacy||{});

    const myId=A.net.myId();
    for(const fs of Object.values(facState)){
      if(fs&&fs.peerId===myId){myFaction=fs.id;break}
    }

    const incomingRegs=snap.regions||[];
    if(prevRegCount!==incomingRegs.length||!rootGroup){
      regions.length=0;
      incomingRegs.forEach(r=>regions.push({...r}));
      buildAll3D();
    }else{
      let ownerChanged=false;
      incomingRegs.forEach((ir,idx)=>{
        const r=regions[idx];
        if(!r)return;
        if(r.owner!==ir.owner)ownerChanged=true;
        Object.assign(r,ir);
        updateRegionVisual(r);
      });
      if(ownerChanged)rebuildRouteLines();
    }

    /* Sefer kollarını senkronize et */
    const incM=new Map((snap.marches||[]).map(m=>[m.id,m]));
    for(let i=marches.length-1;i>=0;i--){
      const m=marches[i];
      const next=incM.get(m.id);
      if(!next){removeMarchMesh(m);marches.splice(i,1)}
      else{m.t=next.t;m.troops=next.troops;incM.delete(m.id)}
    }
    incM.forEach(nm=>{
      const m={...nm,mesh:null};
      marches.push(m);
      createMarchMesh(m);
    });

    if(Array.isArray(snap.log)){
      eventLog.length=0;
      snap.log.forEach(x=>eventLog.push(x));
    }
    syncHud();
  }

  function sendOrApplyCmd(cmd){
    if(isGuest()){
      A.net.send('cmd',cmd);
      return;
    }
    handleCmd(myFaction,cmd);
  }

  function handleCmd(actorFac,cmd){
    if(!cmd||!actorFac)return;
    if(cmd.kind==='march')issueMarch(actorFac,cmd.fromId,cmd.toId,cmd.ratio);
    else if(cmd.kind==='recruit')doRecruit(actorFac,cmd.regId);
    else if(cmd.kind==='upgrade')doUpgrade(actorFac,cmd.regId);
    else if(cmd.kind==='diplomacy')doDiplomacy(actorFac,cmd.otherFac,cmd.action);
  }

  function wireNet(){
    unwireNet();
    if(!A?.net)return;
    netUnsubs.push(A.net.on('snap',payload=>applySnapshot(payload)));
    netUnsubs.push(A.net.on('cmd',(payload,fromId)=>{
      if(!isHost())return;
      const fid=peerToFaction.get(fromId);
      if(fid)handleCmd(fid,payload);
    }));
    netUnsubs.push(A.net.on('reqSnap',(_,fromId)=>{
      if(isHost()&&phase!=='setup')A.net.send('snap',packSnapshot(),fromId);
    }));
    netUnsubs.push(A.net.onPeers(()=>{
      if(isHost()&&phase!=='setup'){
        /* Yeni bağlanan misafire boş yapay zekâ krallığı devret */
        const peers=getNetPeers();
        peers.forEach(p=>{
          if(p.isHost||peerToFaction.has(p.id))return;
          const aiSlot=FACTIONS.find(f=>facState[f.id]?.active&&facState[f.id]?.isAi&&!facState[f.id]?.eliminated);
          if(aiSlot){
            facState[aiSlot.id].isAi=false;
            facState[aiSlot.id].peerId=p.id;
            facState[aiSlot.id].playerName=p.name||aiSlot.name;
            peerToFaction.set(p.id,aiSlot.id);
            pushLog(`🌐 ${p.name} artık ${aiSlot.name} krallığını yönetiyor!`);
          }
        });
        broadcastSnapshot(true);
      }
      syncHud();
    }));
    if(isGuest())A.net.send('reqSnap',{});
  }

  function unwireNet(){
    netUnsubs.forEach(fn=>{try{fn()}catch(_){}});
    netUnsubs=[];
  }

  /* ─── 3B Animasyon & Simülasyon Döngüsü ─── */
  function stepLoop(now){
    if(!mounted)return;
    rafId=requestAnimationFrame(stepLoop);
    const rawDt=lastTs?Math.min(0.08,(now-lastTs)/1000):0.016;
    lastTs=now;
    clockSec+=rawDt;

    if(A.stepWaterFlow)A.stepWaterFlow(rawDt);

    /* Bayrak dalgalanması & seçili bölge halkası nefesi */
    for(const r of regions){
      const v=r.visual;
      if(!v)continue;
      v.flag.rotation.y=Math.sin(clockSec*3.2+r.x)*0.22;
      if(selectedId===r.id){
        const pulse=1+Math.sin(clockSec*5)*0.045;
        v.ring.scale.set(pulse,pulse,1);
      }else{
        v.ring.scale.set(1,1,1);
      }
    }

    /* Parçacık efektleri */
    for(let i=fxBursts.length-1;i>=0;i--){
      const p=fxBursts[i];
      p.age+=rawDt;
      if(p.age>=p.max){
        if(fxGroup)fxGroup.remove(p.mesh);
        if(p.mesh.material)try{p.mesh.material.dispose()}catch(_){}
        fxBursts.splice(i,1);
        continue;
      }
      p.vy-=6.5*rawDt;
      p.mesh.position.x+=p.vx*rawDt;
      p.mesh.position.y+=p.vy*rawDt;
      p.mesh.position.z+=p.vz*rawDt;
      const sc=Math.max(0.01,(1-p.age/p.max)*0.32);
      p.mesh.scale.setScalar(sc);
    }

    const simDt=(phase==='play'&&!paused)?rawDt*gameSpeed:0;
    if(simDt>0){
      /* Yürüyen orduları ilerlet */
      for(let i=marches.length-1;i>=0;i--){
        const m=marches[i];
        m.t+=simDt/m.dur;
        const u=A.clamp(m.t,0,1);
        const mx=m.fx+(m.tx-m.fx)*u;
        const mz=m.fz+(m.tz-m.fz)*u;
        if(m.mesh){
          const my=A.surfY(mx,mz)+Math.abs(Math.sin(clockSec*10+i))*0.12;
          m.mesh.position.set(mx,my,mz);
          m.mesh.rotation.y=Math.atan2(m.tx-m.fx,m.tz-m.fz);
        }
        if(m.t>=1&&isHost()){
          removeMarchMesh(m);
          marches.splice(i,1);
          resolveMarchArrival(m);
        }
      }

      if(isHost()){
        seasonTimer+=simDt;
        if(seasonTimer>=SEASON_SEC){
          seasonTimer-=SEASON_SEC;
          tickSeason();
        }
        aiTimer+=simDt;
        const aiStep=cfg.aiDifficulty==='hard'?2.2:(cfg.aiDifficulty==='easy'?4.8:3.3);
        if(aiTimer>=aiStep){
          aiTimer-=aiStep;
          tickAI();
        }
        if(isOnline()){
          snapTimer+=rawDt;
          if(snapTimer>=0.22){
            snapTimer=0;
            broadcastSnapshot(false);
          }
        }
      }
    }

    if(A.R&&A.scene&&A.cam)A.R.render(A.scene,A.cam);
  }

  /* ─── Harita Tıklama & Kısayollar ─── */
  function pickRegionFromEvent(e){
    if(!regions.length||!A)return null;
    /* 1. Önce yüzen 3B rozet / sancak tıklamasını kontrol et */
    if(A.THREE?.Raycaster&&A.view&&A.cam&&e&&e.clientX!=null){
      try{
        const rect=A.view.getBoundingClientRect();
        const ndc={x:((e.clientX-rect.left)/rect.width)*2-1,y:-((e.clientY-rect.top)/rect.height)*2+1};
        const rc=new A.THREE.Raycaster();
        rc.setFromCamera(ndc,A.cam);
        const targets=[];
        regions.forEach(r=>{
          if(r.visual?.sprite){r.visual.sprite.userData.regId=r.id;targets.push(r.visual.sprite)}
          if(r.visual?.keep){r.visual.keep.userData.regId=r.id;targets.push(r.visual.keep)}
        });
        const hits=rc.intersectObjects(targets,false);
        if(hits.length&&hits[0].object?.userData?.regId){
          return getRegion(hits[0].object.userData.regId);
        }
      }catch(_){}
    }
    /* 2. Zemin tıklaması */
    const hit=A.pickHit?A.pickHit(e):null;
    let wx=null,wz=null;
    if(hit){wx=hit.x;wz=hit.z}
    else{
      const c=A.pick?A.pick(e):null;
      if(c!=null)[wx,wz]=A.pos(c);
    }
    if(wx==null)return null;
    let best=null,bestD=1e9;
    for(const r of regions){
      const d=Math.hypot(r.x-wx,r.z-wz);
      const thresh=Math.max(4.5,(r.radius||3.5)+1.2);
      if(d<thresh&&d<bestD){bestD=d;best=r}
    }
    return best;
  }

  function onMapClick(e){
    if(phase!=='play')return false;
    const clicked=pickRegionFromEvent(e);
    if(!clicked){
      if(selectedId){selectedId=null;regions.forEach(r=>updateRegionVisual(r));rebuildRouteLines();syncHud()}
      return false;
    }
    const sel=selectedId?getRegion(selectedId):null;
    /* Seçili kendi bölgemizden komşu bölgeye tıklandıysa sefer/takviye gönder! */
    if(sel&&sel.owner===myFaction&&sel.id!==clicked.id&&sel.neighbors.includes(clicked.id)){
      sendOrApplyCmd({kind:'march',fromId:sel.id,toId:clicked.id,ratio:sendRatio});
      return true;
    }
    selectedId=clicked.id;
    regions.forEach(r=>updateRegionVisual(r));
    rebuildRouteLines();
    syncHud();
    return true;
  }

  function onRightClick(e){
    if(phase!=='play'||!selectedId)return false;
    const sel=getRegion(selectedId);
    if(!sel||sel.owner!==myFaction)return false;
    const clicked=pickRegionFromEvent(e);
    if(clicked&&clicked.id!==sel.id&&sel.neighbors.includes(clicked.id)){
      sendOrApplyCmd({kind:'march',fromId:sel.id,toId:clicked.id,ratio:sendRatio});
      return true;
    }
    return false;
  }

  function onKeydown(k){
    if(phase!=='play')return false;
    if(k===' '){if(isHost()){paused=!paused;syncHud();broadcastSnapshot(true)}return true}
    if(k==='r'&&selectedId){sendOrApplyCmd({kind:'recruit',regId:selectedId});return true}
    if(k==='u'&&selectedId){sendOrApplyCmd({kind:'upgrade',regId:selectedId});return true}
    if(k==='escape'){selectedId=null;regions.forEach(r=>updateRegionVisual(r));rebuildRouteLines();syncHud();return true}
    return false;
  }

  /* ─── HUD & Arayüz ─── */
  function buildHud(){
    const host=A.hudHost;
    if(!host)return;

    /* Üst Skor / Hakimiyet Çubuğu */
    const top=document.createElement('div');
    top.id='conqTopBar';top.className='gGlass';top.hidden=true;
    top.innerHTML=`
      <span id="conqSeasonBadge">📅 Ay 1</span>
      <span id="conqGoldBadge">💰 60</span>
      <div id="conqDomBar" title="Harita hakimiyeti"></div>
      <div id="conqFacList" style="display:flex;gap:5px;flex-wrap:wrap"></div>
      <button id="conqPauseBtn" type="button" style="padding:3px 8px;font-size:12px">⏸</button>
      <button id="conqSpdBtn" type="button" style="padding:3px 8px;font-size:12px">1x</button>
      <button id="conqDipToggle" type="button" style="padding:3px 8px;font-size:12px">🤝 Diplomasi</button>
    `;
    host.appendChild(top);

    /* Kurulum Kutusu */
    const setup=document.createElement('div');
    setup.id='conqSetupBox';setup.className='gGlass';
    setup.innerHTML=`
      <div class="conqRow">
        <strong style="font-family:Alegreya,Georgia,serif;font-size:17px">👑 Fetih Modu — Sefer Hazırlığı</strong>
      </div>
      <small class="mute">Haritandaki şehir/bölgeler krallık bölgelerine dönüşür. Komşu bölgeleri fethederek haritanın %${cfg.winPct}'ine hükmet!</small>
      <div class="conqRow">
        <span>Krallık sayısı</span>
        <select id="conqFacCount">
          <option value="2">2 Krallık (1v1)</option>
          <option value="3">3 Krallık</option>
          <option value="4" selected>4 Krallık</option>
        </select>
      </div>
      <div class="conqRow">
        <span>Bölge sayısı</span>
        <select id="conqRegCount">
          <option value="8">8 Bölge (Hızlı)</option>
          <option value="10" selected>10 Bölge (Dengeli)</option>
          <option value="14">14 Bölge (Destansı)</option>
        </select>
      </div>
      <div class="conqRow">
        <span>Yapay zekâ zorluğu</span>
        <select id="conqAiDiff">
          <option value="easy">Kolay</option>
          <option value="normal" selected>Normal</option>
          <option value="hard">Zor</option>
        </select>
      </div>
      <div id="conqNetNote" class="mute" style="font-size:11.5px;padding:6px 8px;border-radius:7px;background:var(--glass-btn)"></div>
      <div class="conqRow">
        <button id="conqStartBtn" type="button" class="on" style="flex:1;font-weight:700">👑 Seferi Başlat</button>
        <button id="conqNetBtn" type="button">🌐 Online</button>
      </div>
    `;
    host.appendChild(setup);

    /* Sağ Diplomasi & Günlük Paneli */
    const side=document.createElement('div');
    side.id='conqSideBox';side.className='gGlass conqSide';side.hidden=true;
    side.innerHTML=`
      <div class="conqRow">
        <strong style="font-family:Alegreya,Georgia,serif;font-size:15px">🤝 Diplomasi & Krallıklar</strong>
        <button id="conqSideClose" type="button" style="padding:2px 7px;font-size:11px">✕</button>
      </div>
      <div id="conqDipList" style="display:flex;flex-direction:column;gap:5px"></div>
      <strong style="font-size:12.5px;margin-top:4px">📜 Sefer Günlüğü</strong>
      <div id="conqLogBox" class="conqLog"></div>
    `;
    host.appendChild(side);

    /* Alt Komut Çubuğu */
    const cmd=document.createElement('div');
    cmd.id='conqCmdBar';cmd.className='gGlass';cmd.hidden=true;
    cmd.innerHTML=`
      <div id="conqSelHead">Bir bölgende tıkla → ardından komşu bölgeye tıklayarak ordu gönder!</div>
      <div class="conqCmdRow">
        <div class="conqGrp" title="Gönderilecek ordu oranı">
          <span class="mute" style="font-size:11.5px">Sevk:</span>
          <button type="button" data-ratio="0.5">%50</button>
          <button type="button" data-ratio="0.65" class="on">%65</button>
          <button type="button" data-ratio="0.98">Tümü</button>
        </div>
        <div class="conqGrp">
          <button id="conqRecruitBtn" type="button">⚔ +${RECRUIT_AMT} Asker (${RECRUIT_COST}💰)</button>
          <button id="conqUpgradeBtn" type="button">🏰 Kale Yükselt</button>
          <button id="conqRestartBtn" type="button">🔄 Yeni Sefer</button>
        </div>
      </div>
    `;
    host.appendChild(cmd);

    /* Zafer / Bitiş Afişi */
    const ban=document.createElement('div');
    ban.id='conqBanner';ban.className='gGlass';ban.hidden=true;
    host.appendChild(ban);

    /* Olaylar (Pointerdown haritaya sızmasın) */
    [top,setup,side,cmd,ban].forEach(box=>box.addEventListener('pointerdown',e=>e.stopPropagation()));

    el('conqFacCount').onchange=e=>{cfg.factionCount=Number(e.target.value)||4};
    el('conqRegCount').onchange=e=>{cfg.regionTarget=Number(e.target.value)||10};
    el('conqAiDiff').onchange=e=>{cfg.aiDifficulty=e.target.value||'normal'};
    el('conqStartBtn').onclick=()=>startNewCampaign();
    el('conqNetBtn').onclick=()=>A.net?.openLobby&&A.net.openLobby();
    el('conqPauseBtn').onclick=()=>{
      if(!isHost())return;
      paused=!paused;syncHud();broadcastSnapshot(true);
    };
    el('conqSpdBtn').onclick=()=>{
      if(!isHost())return;
      gameSpeed=gameSpeed===1?2:(gameSpeed===2?0.5:1);
      syncHud();broadcastSnapshot(true);
    };
    el('conqDipToggle').onclick=()=>{sideOpen=!sideOpen;syncHud()};
    el('conqSideClose').onclick=()=>{sideOpen=false;syncHud()};
    cmd.querySelectorAll('button[data-ratio]').forEach(b=>{
      b.onclick=()=>{
        sendRatio=Number(b.dataset.ratio)||0.65;
        cmd.querySelectorAll('button[data-ratio]').forEach(x=>x.classList.toggle('on',x===b));
      };
    });
    el('conqRecruitBtn').onclick=()=>{if(selectedId)sendOrApplyCmd({kind:'recruit',regId:selectedId})};
    el('conqUpgradeBtn').onclick=()=>{if(selectedId)sendOrApplyCmd({kind:'upgrade',regId:selectedId})};
    el('conqRestartBtn').onclick=()=>{
      if(isGuest()){A.notify('Yeni seferi yalnızca oda sahibi başlatabilir.');return}
      phase='setup';selectedId=null;clear3D();regions.length=0;syncHud();
    };
  }

  function renderSidePanel(){
    const dipHost=el('conqDipList'),logHost=el('conqLogBox');
    if(dipHost){
      dipHost.textContent='';
      FACTIONS.forEach(f=>{
        const fs=facState[f.id];
        if(!fs||!fs.active)return;
        const cnt=regions.filter(r=>r.owner===f.id).length;
        const army=regions.filter(r=>r.owner===f.id).reduce((s,r)=>s+Math.round(r.troops),0);
        const row=document.createElement('div');row.className='conqDipRow';
        const meta=document.createElement('div');meta.className='conqDipMeta';
        const who=fs.isAi?'🤖 YZ':`👤 ${fs.playerName||f.id}`;
        meta.innerHTML=`<b style="color:${f.color}">${f.emblem} ${f.name}</b><small>${who} · 🏰 ${cnt} · ⚔ ${army} · 💰 ${Math.round(fs.gold)}</small>`;
        row.appendChild(meta);
        if(f.id!==myFaction&&!fs.eliminated){
          const rel=getDip(myFaction,f.id);
          const btn=document.createElement('button');btn.type='button';btn.style.fontSize='11px';btn.style.padding='3px 7px';
          if(rel==='ally'){
            btn.className='bad';btn.textContent='⚔ Savaş Aç';
            btn.onclick=()=>sendOrApplyCmd({kind:'diplomacy',otherFac:f.id,action:'war'});
          }else{
            btn.textContent=`🤝 İttifak (${ALLY_COST}💰)`;
            btn.disabled=(facState[myFaction]?.gold||0)<ALLY_COST;
            btn.onclick=()=>sendOrApplyCmd({kind:'diplomacy',otherFac:f.id,action:'ally'});
          }
          row.appendChild(btn);
        }else if(fs.eliminated){
          const sp=document.createElement('span');sp.className='mute';sp.textContent='Elendi';row.appendChild(sp);
        }
        dipHost.appendChild(row);
      });
    }
    if(logHost){
      logHost.textContent='';
      eventLog.slice(0,16).forEach(it=>{
        const d=document.createElement('div');d.textContent=it.text;logHost.appendChild(d);
      });
    }
  }

  function syncHud(){
    if(!mounted)return;
    const setup=el('conqSetupBox'),top=el('conqTopBar'),cmd=el('conqCmdBar'),side=el('conqSideBox'),ban=el('conqBanner');
    if(setup)setup.hidden=phase!=='setup';
    if(top)top.hidden=phase==='setup';
    if(cmd)cmd.hidden=phase!=='play';
    if(side)side.hidden=phase==='setup'||!sideOpen;
    if(ban)ban.hidden=phase!=='over';

    const netNote=el('conqNetNote');
    if(netNote){
      if(isOnline()){
        const pc=getNetPeers().length;
        netNote.textContent=isHost()
          ?`🟢 Online Oda (${A.net.roomCode()}) · ${pc} oyuncu bağlı. Başlattığında her oyuncu kendi krallığını yönetecek!`
          :`🟢 Online Misafir (${A.net.roomCode()}) — Oda sahibinin seferi başlatması bekleniyor…`;
      }else{
        netNote.textContent='💡 Tek oyunculu modda yapay zekâ krallıklarına karşı oynarsın; istersen 🌐 Online ile arkadaşlarını ekleyebilirsin.';
      }
    }
    if(el('conqStartBtn'))el('conqStartBtn').disabled=isGuest();

    if(phase!=='setup'){
      const myFs=facState[myFaction]||{gold:0};
      const myFac=FAC_BY_ID.get(myFaction)||FACTIONS[0];
      if(el('conqSeasonBadge'))el('conqSeasonBadge').textContent=`${myFac.emblem} Ay ${season}`;
      if(el('conqGoldBadge'))el('conqGoldBadge').textContent=`💰 ${Math.round(myFs.gold)}`;
      if(el('conqPauseBtn')){el('conqPauseBtn').textContent=paused?'▶':'⏸';el('conqPauseBtn').disabled=isGuest()}
      if(el('conqSpdBtn')){el('conqSpdBtn').textContent=`${gameSpeed}x`;el('conqSpdBtn').disabled=isGuest()}

      /* Hakimiyet barı + krallık sayaçları */
      const domBar=el('conqDomBar'),facList=el('conqFacList');
      if(domBar&&facList&&regions.length){
        domBar.textContent='';facList.textContent='';
        const total=regions.length;
        FACTIONS.forEach(f=>{
          if(!facState[f.id]?.active)return;
          const cnt=regions.filter(r=>r.owner===f.id).length;
          if(cnt>0){
            const seg=document.createElement('div');
            seg.style.width=`${(cnt/total)*100}%`;seg.style.background=f.color;seg.style.height='100%';
            domBar.appendChild(seg);
          }
          const pill=document.createElement('span');
          pill.className='conqFacPill'+(f.id===myFaction?' me':'');
          pill.innerHTML=`<i class="conqFacDot" style="background:${f.color}"></i>${cnt}`;
          pill.title=`${f.name}: ${cnt}/${total} bölge`;
          facList.appendChild(pill);
        });
      }

      /* Seçili bölge bilgi ve butonları */
      const sel=selectedId?getRegion(selectedId):null;
      const head=el('conqSelHead'),recBtn=el('conqRecruitBtn'),upgBtn=el('conqUpgradeBtn');
      if(sel&&head){
        const fac=FAC_BY_ID.get(sel.owner)||NEUTRAL_FAC;
        const own=sel.owner===myFaction;
        const defPct=Math.round(((sel.level-1)*16)+(sel.defBonus||0)*100);
        head.textContent=`${fac.emblem} ${sel.name} (Lv.${sel.level}) · ⚔ ${Math.round(sel.troops)} · 💰 +${sel.income}/ay · 🛡 +%${defPct}${own?' — Sevk etmek için komşu bölgeye tıkla!':''}`;
        if(recBtn){recBtn.disabled=!own||(myFs.gold<RECRUIT_COST)}
        if(upgBtn){
          if(sel.level>=3){upgBtn.textContent='🏰 Maks. Seviye';upgBtn.disabled=true}
          else{
            const uc=UPGRADE_COSTS[sel.level]||140;
            upgBtn.textContent=`🏰 Lv.${sel.level+1} Yükselt (${uc}💰)`;
            upgBtn.disabled=!own||(myFs.gold<uc);
          }
        }
      }else if(head){
        head.textContent=`${myFac.emblem} ${myFac.name}: Kendi bölgende tıkla → ardından komşu bölgeye tıklayarak fetih başlat! (Kısayollar: R Asker, U Yükselt, Boşluk Duraklat)`;
        if(recBtn)recBtn.disabled=true;
        if(upgBtn)upgBtn.disabled=true;
      }

      if(sideOpen)renderSidePanel();
    }

    if(phase==='over'&&ban){
      const wf=FAC_BY_ID.get(winnerId)||FACTIONS[0];
      const mine=winnerId===myFaction;
      ban.innerHTML=`
        <h2 style="margin:0 0 6px;color:${wf.color}">${wf.emblem} ${wf.name} Zafer Kazandı!</h2>
        <p style="margin:0 0 12px;font-size:14px">${mine?'Tebrikler! İmparatorluk tacını fethettin!':'Sefer sona erdi — yeni bir haritada rövanş alabilirsin.'} (${season}. Ay)</p>
        <button id="conqAgainBtn" type="button" class="on">🔄 Yeni Sefer Başlat</button>
      `;
      if(el('conqAgainBtn'))el('conqAgainBtn').onclick=()=>{
        if(isGuest()){A.notify('Yeni seferi oda sahibi başlatabilir.');return}
        phase='setup';selectedId=null;clear3D();regions.length=0;syncHud();
      };
    }
  }

  /* ─── HaritaMods Kaydı ─── */
  HaritaMods.register({
    id:'conquest',
    name:'Fetih Modu',
    icon:'👑',
    version:'1.0',
    description:'Haritadaki şehir ve bölgeleri 3B ordularla fethet, kaleleri yükselt, diplomasi kur (Tek Oyunculu + Online).',
    styles:CONQ_CSS,
    mount(api){
      A=api;mounted=true;
      phase='setup';selectedId=null;winnerId='';sideOpen=false;
      buildHud();
      wireNet();
      syncHud();
      lastTs=0;
      rafId=requestAnimationFrame(stepLoop);
      A.notify('👑 Fetih Modu hazır — Sefer Hazırlığı panelinden "Seferi Başlat"a bas!');
    },
    unmount(){
      mounted=false;
      if(rafId){cancelAnimationFrame(rafId);rafId=0}
      unwireNet();
      clear3D();
      regions.length=0;
      A=null;
    },
    onMapClick,
    onRightClick,
    onKeydown,
    isLoopRunning:()=>mounted
  });
})();
