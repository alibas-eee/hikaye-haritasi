/* Hikâye Haritası — Canlı Çok Oyunculu Eşitleme (Faz 2)
   1) Harita Modu & Oyun Modu gerçek zamanlı ortak arazi/nesne/mağara/bina senkronizasyonu (map:cells)
   2) Oyun & Yürüme Modu çok oyunculu 3D oyuncu avatarları, isim etiketleri, el aletleri ve aksiyon efektleri (game:pose / game:act) */
(function(){
  if(typeof HaritaNet==='undefined')return;

  const onlineRoot=new THREE.Group();onlineRoot.name='onlineSyncRoot';
  const avatarsGroup=new THREE.Group();
  const cursorsGroup=new THREE.Group();
  const netFxGroup=new THREE.Group();
  onlineRoot.add(avatarsGroup,cursorsGroup,netFxGroup);
  if(typeof scene!=='undefined'&&scene)scene.add(onlineRoot);

  const remoteAvatars=new Map();   /* peerId -> avatar state */
  const remoteCursors=new Map();   /* peerId -> {mesh, life, max} */
  const netPuffs=[];
  const pendingCells=new Set();
  const sentDefs=new Set();

  let applyingRemote=false;
  let flushTimer=0;
  let botsTimer=0;
  let poseTimer=0;
  let auxRaf=0,auxLast=0;
  let lastPose=null,lastPoseAt=0,wasWalking=false;

  const cursorGeo=new THREE.CylinderGeometry(.58,.58,.06,20);

  function getPeerMeta(pid){
    const list=HaritaNet.getPeers();
    return list.find(p=>p.id===pid)||{id:pid,name:'Oyuncu',color:'#2d68c4'};
  }

  /* ═══════════════════════════════════════════════════
     1. HARİTA ORTAK DÜZENLEME SENKRONİZASYONU (map:cells)
     ═══════════════════════════════════════════════════ */
  function netQueueMapCell(i){
    if(applyingRemote||!ready||!HaritaNet.isOnline())return;
    if(typeof mode!=='undefined'&&mode==='mod')return;
    if(i==null||i<0||i>=N*N)return;
    pendingCells.add(i);
    if(pendingCells.size>=180){flushMapCells();return}
    if(!flushTimer)flushTimer=setTimeout(flushMapCells,45);
  }

  function flushMapCells(){
    if(flushTimer){clearTimeout(flushTimer);flushTimer=0}
    if(!pendingCells.size||!HaritaNet.isOnline()){pendingCells.clear();return}
    const cells=[];
    const customDefs=[],houseDefs=[];
    let sx=0,sz=0;
    pendingCells.forEach(i=>{
      if(i<0||i>=N*N)return;
      const o=S.o[i]||0;
      const rot=S.or&&S.or[i]!=null?S.or[i]:-1;
      const cav=S.cav&&S.cav[i]?[S.cav[i][0],S.cav[i][1]]:0;
      cells.push([i,S.h[i],S.t[i],o,rot,cav]);
      const [px,pz]=pos(i);sx+=px;sz+=pz;
      if(o&&typeof o==='string'&&!o.startsWith('@:')){
        if(typeof customObjById==='function'){
          const co=customObjById(o);
          if(co&&!sentDefs.has('c:'+co.id)){sentDefs.add('c:'+co.id);customDefs.push(co)}
        }
        if(typeof houseById==='function'){
          const hs=houseById(o);
          if(hs&&!sentDefs.has('h:'+hs.id)){sentDefs.add('h:'+hs.id);houseDefs.push(hs)}
        }
      }
    });
    pendingCells.clear();
    if(!cells.length)return;
    const pkt={
      w:S.activeWorld||'w_main',
      n:N,
      cells,
      cx:+(sx/cells.length).toFixed(2),
      cz:+(sz/cells.length).toFixed(2)
    };
    if(customDefs.length||houseDefs.length)pkt.defs={customObjs:customDefs,houses:houseDefs};
    HaritaNet.send('map','cells',pkt);
  }

  function showRemoteCursor(pid,wx,wz){
    if(wx==null||wz==null||!isFinite(wx)||!isFinite(wz))return;
    const meta=getPeerMeta(pid);
    let rec=remoteCursors.get(pid);
    if(!rec){
      const col=new THREE.Color(meta.color||'#2d68c4');
      const m=new THREE.Mesh(cursorGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75}));
      cursorsGroup.add(m);
      rec={mesh:m,life:0,max:1.35};
      remoteCursors.set(pid,rec);
    }
    rec.life=0;
    rec.mesh.visible=true;
    if(rec.mesh.material)rec.mesh.material.opacity=.75;
    rec.mesh.position.set(wx,surfY(wx,wz)+.08,wz);
    ensureAuxLoop();
  }

  function applyRemoteMapCells(pkt,fromId){
    if(!pkt||!Array.isArray(pkt.cells)||!pkt.cells.length)return;
    applyingRemote=true;
    try{
      /* Eksik özel nesne veya ev/kale tanımı geldiyse önce kaydet */
      let addedDef=false;
      if(pkt.defs){
        if(Array.isArray(pkt.defs.customObjs)){
          S.customObjs=S.customObjs||[];
          pkt.defs.customObjs.forEach(co=>{
            if(co&&co.id&&!S.customObjs.some(x=>x.id===co.id)){S.customObjs.push(co);addedDef=true}
          });
        }
        if(Array.isArray(pkt.defs.houses)){
          S.houses=S.houses||[];
          pkt.defs.houses.forEach(hs=>{
            if(hs&&hs.id&&!S.houses.some(x=>x.id===hs.id)){S.houses.push(hs);addedDef=true}
          });
        }
        if(addedDef&&typeof rebuildMapObjTools==='function')rebuildMapObjTools();
      }

      const isActive=!pkt.w||pkt.w===(S.activeWorld||'w_main');
      const targetW=isActive?S:(Array.isArray(S.worlds)?S.worlds.find(w=>w.id===pkt.w):null);
      if(!targetW)return;
      const targetN=isActive?N:(targetW.size||N);
      if(pkt.n&&pkt.n!==targetN)return;

      targetW.or=targetW.or||{};
      targetW.cav=targetW.cav||{};
      for(let k=0;k<pkt.cells.length;k++){
        const [i,h,t,o,rot,cav]=pkt.cells[k];
        if(i<0||i>=targetN*targetN)continue;
        targetW.h[i]=h;
        targetW.t[i]=t;
        if(o)targetW.o[i]=o;else delete targetW.o[i];
        if(rot!=null&&rot>=0)targetW.or[i]=rot;else delete targetW.or[i];
        if(Array.isArray(cav)&&cav.length===2)targetW.cav[i]=[cav[0],cav[1]];else delete targetW.cav[i];
        if(isActive)mark(i);
      }

      if(isActive){
        if(typeof refresh==='function')refresh();
        if(pkt.cx!=null&&pkt.cz!=null)showRemoteCursor(fromId,pkt.cx,pkt.cz);
        if(typeof draw==='function')draw();
        if(!botsTimer){
          botsTimer=setTimeout(()=>{
            botsTimer=0;
            if(typeof rebuildBots==='function')rebuildBots();
          },450);
        }
      }
    }finally{
      applyingRemote=false;
    }
  }

  /* ═══════════════════════════════════════════════════
     2. ÇOK OYUNCULU 3D AVATARLAR (game:pose / game:act)
     ═══════════════════════════════════════════════════ */
  function makeNameSprite(name,color){
    if(typeof document==='undefined'||!document.createElement)return null;
    try{
      const cv=document.createElement('canvas');
      cv.width=256;cv.height=64;
      const ctx=cv.getContext('2d');
      if(!ctx)return null;
      ctx.clearRect(0,0,256,64);
      ctx.fillStyle='rgba(20,18,16,0.78)';
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(14,10,228,44,18);
      else ctx.rect(14,10,228,44);
      ctx.fill();
      ctx.strokeStyle=color||'#2d68c4';
      ctx.lineWidth=3;
      ctx.stroke();
      ctx.fillStyle=color||'#2d68c4';
      ctx.beginPath();ctx.arc(36,32,7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#f5f2eb';
      ctx.font='600 24px "Alegreya Sans",system-ui,sans-serif';
      ctx.textAlign='left';ctx.textBaseline='middle';
      const label=String(name||'Oyuncu').slice(0,16);
      ctx.fillText(label,52,33,178);
      const tex=new THREE.CanvasTexture(cv);
      const matS=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});
      const sp=new THREE.Sprite(matS);
      sp.scale.set(2.2,.55,1);
      sp.position.set(0,1.72,0);
      return sp;
    }catch(e){return null}
  }

  function rebuildRemoteTool(hand,toolId){
    hand.clear();
    if(!toolId)return;
    const g=new THREE.Group();
    if(toolId==='axe'){
      mesh('cyl','#6b4728',0,.14,0,.045,.5,.045,g);
      mesh('box','#a8b0b8',.08,.34,0,.18,.14,.04,g);
    }else if(toolId==='pick'){
      mesh('cyl','#6b4728',0,.14,0,.045,.5,.045,g);
      mesh('box','#8f979e',0,.38,0,.36,.07,.06,g);
    }else if(toolId==='shovel'){
      mesh('cyl','#6b4728',0,.16,0,.045,.52,.045,g);
      mesh('box','#98a0a8',0,.42,0,.16,.18,.04,g);
    }else if(toolId==='rod'){
      mesh('cyl','#7c5832',0,.34,-.18,.03,.9,.03,g).rotation.x=-.65;
    }else if(toolId==='basket'){
      mesh('cyl','#b88a48',0,.05,-.1,.22,.18,.22,g);
    }else if(toolId==='hammer'){
      mesh('cyl','#6b4728',0,.14,0,.045,.48,.045,g);
      mesh('box','#6e747a',0,.36,0,.22,.12,.12,g);
    }else if(toolId==='sword'){
      mesh('cyl','#4c3320',0,.02,0,.04,.16,.04,g);
      mesh('box','#d4a024',0,.11,0,.18,.04,.05,g);
      mesh('box','#cfd6db',0,.38,0,.05,.46,.02,g);
    }else if(toolId==='bow'){
      mesh('box','#7a5230',0,.24,-.04,.04,.3,.05,g).rotation.x=.3;
      mesh('box','#7a5230',0,-.04,-.04,.04,.3,.05,g).rotation.x=-.3;
    }
    hand.add(g);
  }

  function getOrCreateRemoteAvatar(pid){
    let rp=remoteAvatars.get(pid);
    if(rp)return rp;
    const meta=getPeerMeta(pid);
    const root=new THREE.Group();
    const body=new THREE.Group();
    body.scale.setScalar(.58);
    root.add(body);

    const tunic=meta.color||'#2d68c4';
    mesh('box','#2b3550',-.1,.14,0,.13,.28,.15,body);
    mesh('box','#2b3550',.1,.14,0,.13,.28,.15,body);
    const tunicMesh=mesh('box',tunic,0,.47,0,.4,.4,.25,body);
    mesh('ball','#e8bd96',0,.85,0,.65,.65,.65,body);
    mesh('box','#4a2f22',0,.99,.03,.3,.1,.3,body);
    mesh('box','#e8bd96',0,.83,-.18,.06,.06,.08,body);

    const hand=new THREE.Group();
    hand.position.set(.28,.48,-.12);
    body.add(hand);

    const label=makeNameSprite(meta.name,tunic);
    if(label)root.add(label);

    avatarsGroup.add(root);
    rp={
      id:pid,name:meta.name,color:tunic,
      root,body,hand,tunicMesh,label,
      x:0,y:0,z:0,yaw:0,
      tx:0,ty:0,tz:0,tyaw:0,
      tool:'',inH:false,worldId:S.activeWorld||'w_main',
      moving:false,bobPhase:0,swingT:0,
      initialized:false,lastSeen:performance.now()
    };
    remoteAvatars.set(pid,rp);
    return rp;
  }

  function removeRemoteAvatar(pid){
    const rp=remoteAvatars.get(pid);
    if(!rp)return;
    avatarsGroup.remove(rp.root);
    if(rp.label?.material?.map?.dispose)rp.label.material.map.dispose();
    if(rp.label?.material?.dispose)rp.label.material.dispose();
    remoteAvatars.delete(pid);
    if(typeof draw==='function')draw();
  }

  function clearAllRemotes(){
    [...remoteAvatars.keys()].forEach(removeRemoteAvatar);
    remoteCursors.forEach(c=>{
      cursorsGroup.remove(c.mesh);
      if(c.mesh.material?.dispose)c.mesh.material.dispose();
    });
    remoteCursors.clear();
    netPuffs.forEach(p=>netFxGroup.remove(p.mesh));
    netPuffs.length=0;
    pendingCells.clear();
    sentDefs.clear();
    stopAuxLoop();
  }

  function spawnNetBurst(x,y,z,color,count=6){
    for(let i=0;i<count;i++){
      const m=new THREE.Mesh(G.box,mat(color));
      m.position.set(x,y,z);m.scale.setScalar(.08);netFxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=1.0+Math.random()*1.8;
      netPuffs.push({mesh:m,vx:Math.cos(a)*sp,vy:1.5+Math.random()*1.8,vz:Math.sin(a)*sp,life:0,max:.38+Math.random()*.2});
    }
    ensureAuxLoop();
  }

  function handleRemotePose(d,fromId){
    if(!d||typeof d.x!=='number'||typeof d.z!=='number')return;
    const rp=getOrCreateRemoteAvatar(fromId);
    rp.tx=d.x;rp.ty=d.y??surfY(d.x,d.z);rp.tz=d.z;rp.tyaw=d.yaw||0;
    rp.inH=!!d.inH;
    rp.worldId=d.w||'w_main';
    rp.moving=!!d.mv;
    rp.lastSeen=performance.now();
    if(d.tool!==rp.tool){
      rp.tool=d.tool||'';
      rebuildRemoteTool(rp.hand,rp.tool);
    }
    if(!rp.initialized){
      rp.x=rp.tx;rp.y=rp.ty;rp.z=rp.tz;rp.yaw=rp.tyaw;
      rp.root.position.set(rp.x,rp.y,rp.z);
      rp.body.rotation.y=rp.yaw;
      rp.initialized=true;
    }
    ensureAuxLoop();
  }

  function handleRemoteAct(d,fromId){
    const rp=remoteAvatars.get(fromId);
    if(!rp)return;
    rp.swingT=1;
    const px=d?.x??rp.x,py=(d?.y??rp.y)+.42,pz=d?.z??rp.z;
    const col=d?.tool==='sword'||d?.tool==='bow'?'#f0d878':d?.tool==='pick'?'#9ea4a8':'#d8c29a';
    spawnNetBurst(px,py,pz,col,5);
  }

  function broadcastLocalPose(force=false){
    if(!HaritaNet.isOnline())return;
    const activeWalk=typeof walk!=='undefined'&&walk;
    if(!activeWalk){
      if(wasWalking){
        wasWalking=false;lastPose=null;
        HaritaNet.send('game','leave',{});
      }
      return;
    }
    wasWalking=true;
    const now=performance.now();
    const curTool=(typeof mode!=='undefined'&&mode==='game'&&typeof getGameActiveTool==='function')?getGameActiveTool():'';
    const inH=typeof isInsideHouse==='function'&&isInsideHouse();
    const x=+av.position.x.toFixed(3),y=+av.position.y.toFixed(3),z=+av.position.z.toFixed(3),ry=+av.rotation.y.toFixed(3);
    const mv=lastPose?Math.hypot(x-lastPose.x,z-lastPose.z)>.02:false;
    const changed=!lastPose||mv||Math.abs(y-lastPose.y)>.02||Math.abs(ry-lastPose.yaw)>.04||curTool!==lastPose.tool||inH!==lastPose.inH||(S.activeWorld||'w_main')!==lastPose.w;
    if(!force&&!changed&&(now-lastPoseAt)<1200)return;
    const pkt={x,y,z,yaw:ry,tool:curTool,inH,w:S.activeWorld||'w_main',mv};
    lastPose=pkt;lastPoseAt=now;
    HaritaNet.send('game','pose',pkt);
  }

  function netBroadcastGameAct(toolId,opts){
    if(!HaritaNet.isOnline())return;
    let ax=av.position.x,ay=av.position.y,az=av.position.z;
    if(opts&&opts.cell!=null){const p=pos(opts.cell);ax=p[0];az=p[1];ay=surfY(ax,az)}
    else if(opts&&Array.isArray(opts.pt)){ax=opts.pt[0];az=opts.pt[1];ay=surfY(ax,az)}
    HaritaNet.send('game','act',{tool:toolId,x:+ax.toFixed(2),y:+ay.toFixed(2),z:+az.toFixed(2)});
  }

  /* ─── 60 FPS Interpolasyon & Efekt Adımı ─── */
  function stepOnlineSync(dt){
    const myInH=typeof isInsideHouse==='function'&&isInsideHouse();
    const curW=S.activeWorld||'w_main';
    let anyActive=false;

    remoteAvatars.forEach(rp=>{
      const vis=!myInH&&!rp.inH&&rp.worldId===curW;
      rp.root.visible=vis;
      if(!vis)return;
      anyActive=true;
      const k=Math.min(1,dt*12);
      const dx=rp.tx-rp.x,dz=rp.tz-rp.z;
      rp.x+=dx*k;rp.y+=(rp.ty-rp.y)*k;rp.z+=dz*k;
      let dyaw=rp.tyaw-rp.yaw;
      while(dyaw>Math.PI)dyaw-=Math.PI*2;
      while(dyaw<-Math.PI)dyaw+=Math.PI*2;
      rp.yaw+=dyaw*Math.min(1,dt*14);

      const speed=Math.hypot(dx,dz);
      if(rp.moving||speed>.05){
        rp.bobPhase+=dt*11;
        rp.body.position.y=Math.abs(Math.sin(rp.bobPhase))*.065;
      }else{
        rp.body.position.y*=Math.max(0,1-dt*12);
      }
      if(rp.swingT>0){
        rp.swingT=Math.max(0,rp.swingT-dt*4.8);
        rp.hand.rotation.x=-Math.sin(rp.swingT*Math.PI)*1.25;
      }else if(rp.hand.rotation.x!==0){
        rp.hand.rotation.x=0;
      }
      rp.root.position.set(rp.x,rp.y,rp.z);
      rp.body.rotation.y=rp.yaw;
    });

    remoteCursors.forEach((rec,pid)=>{
      rec.life+=dt;
      if(rec.life>=rec.max){
        cursorsGroup.remove(rec.mesh);
        if(rec.mesh.material?.dispose)rec.mesh.material.dispose();
        remoteCursors.delete(pid);
        return;
      }
      anyActive=true;
      const u=rec.life/rec.max;
      const s=1+u*.8;
      rec.mesh.scale.set(s,1,s);
      if(rec.mesh.material)rec.mesh.material.opacity=.75*(1-u);
    });

    for(let i=netPuffs.length-1;i>=0;i--){
      const p=netPuffs[i];p.life+=dt;
      if(p.life>=p.max){netFxGroup.remove(p.mesh);netPuffs.splice(i,1);continue}
      anyActive=true;
      p.vy-=7.2*dt;
      p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
      p.mesh.scale.setScalar(Math.max(.01,.08*(1-p.life/p.max)));
    }
    return anyActive;
  }

  /* Game Mode ve Mod döngüsü dışında da remote avatar/imleç akıcı çizilsin */
  function ensureAuxLoop(){
    if(auxRaf||!HaritaNet.isOnline()||!R)return;
    auxLast=performance.now();
    const tickAux=now=>{
      if(!HaritaNet.isOnline()){auxRaf=0;return}
      const inGameLoop=typeof isGameLoopRunning==='function'&&isGameLoopRunning();
      const inWarLoop=typeof isWarLoopRunning==='function'&&isWarLoopRunning();
      const hasVisuals=remoteAvatars.size>0||remoteCursors.size>0||netPuffs.length>0;
      if(!hasVisuals){auxRaf=0;return}
      auxRaf=requestAnimationFrame(tickAux);
      if(document.hidden||inGameLoop||inWarLoop){auxLast=now;return}
      const dt=Math.min(.05,Math.max(0,(now-auxLast)/1000));auxLast=now;
      stepOnlineSync(dt);
      if(R)R.render(scene,cam);
    };
    auxRaf=requestAnimationFrame(tickAux);
  }
  function stopAuxLoop(){if(auxRaf){cancelAnimationFrame(auxRaf);auxRaf=0}}

  function startPoseLoop(){
    stopPoseLoop();
    if(typeof setInterval==='function')poseTimer=setInterval(()=>broadcastLocalPose(false),66);
  }
  function stopPoseLoop(){if(poseTimer&&typeof clearInterval==='function'){clearInterval(poseTimer);poseTimer=0}}

  /* ─── HaritaNet Dinleyicileri ─── */
  HaritaNet.on('map:cells',(pkt,fromId)=>applyRemoteMapCells(pkt,fromId));
  HaritaNet.on('game:pose',(d,fromId)=>handleRemotePose(d,fromId));
  HaritaNet.on('game:act',(d,fromId)=>handleRemoteAct(d,fromId));
  HaritaNet.on('game:leave',(_,fromId)=>removeRemoteAvatar(fromId));
  HaritaNet.on('peerLeave',peer=>{
    if(peer?.id){
      removeRemoteAvatar(peer.id);
      const c=remoteCursors.get(peer.id);
      if(c){cursorsGroup.remove(c.mesh);remoteCursors.delete(peer.id)}
    }
  });
  HaritaNet.on('peers',list=>{
    const activeIds=new Set((list||[]).map(p=>p.id));
    [...remoteAvatars.keys()].forEach(pid=>{if(!activeIds.has(pid))removeRemoteAvatar(pid)});
    /* İsim/renk güncellendiyse avatar bilgisini yenile */
    (list||[]).forEach(p=>{
      const rp=remoteAvatars.get(p.id);
      if(rp&&(rp.name!==p.name||rp.color!==p.color)){
        rp.name=p.name;rp.color=p.color;
        if(rp.tunicMesh?.material?.color)rp.tunicMesh.material.color.set(p.color);
        if(rp.label){rp.root.remove(rp.label);rp.label=makeNameSprite(p.name,p.color);if(rp.label)rp.root.add(rp.label)}
      }
    });
  });
  HaritaNet.on('state',st=>{
    if(st.isOnline){
      sentDefs.clear();
      startPoseLoop();
      broadcastLocalPose(true);
    }else{
      stopPoseLoop();
      wasWalking=false;lastPose=null;
      clearAllRemotes();
    }
  });

  window.netQueueMapCell=netQueueMapCell;
  window.netFlushMapCells=flushMapCells;
  window.netBroadcastGameAct=netBroadcastGameAct;
  window.stepOnlineSync=stepOnlineSync;
  window.getRemotePlayers=()=>[...remoteAvatars.values()];
})();
