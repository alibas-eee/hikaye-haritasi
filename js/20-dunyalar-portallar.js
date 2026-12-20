/* çoklu dünya (S.worlds) ve portallar (S.portals) yöneticisi */
(function(){
  const portalsGroup=new THREE.Group();
  portalsGroup.name='portals';
  scene.add(portalsGroup);

  let portalFxTimer=0,portalCooldownUntil=0;
  let draftFrom=null,draftTo=null,delWorldId='';

  function ensureWorlds(s=S){
    if(!Array.isArray(s.worlds)||!s.worlds.length){
      const M=Math.round(Math.sqrt(s.h.length))||64;
      s.worlds=[{id:'w_main',name:s.mapName||'Ana Dünya',atmo:'',size:M,h:s.h,t:s.t,o:s.o,or:s.or||{},cav:s.cav||{},k:s.k,places:s.places||[]}];
      s.activeWorld='w_main';
    }
    if(!s.worlds.some(w=>w.id===s.activeWorld))s.activeWorld=s.worlds[0].id;
    if(!Array.isArray(s.portals))s.portals=[];
  }

  function syncActiveWorldToList(s=S){
    ensureWorlds(s);
    const aw=s.worlds.find(w=>w.id===s.activeWorld);
    if(!aw)return;
    aw.h=s.h;aw.t=s.t;aw.o=s.o;aw.or=s.or||{};aw.cav=s.cav||{};aw.k=s.k;aw.places=s.places||[];
    aw.size=Math.round(Math.sqrt(s.h.length))||N;
    if(s.mapName)aw.name=s.mapName;
  }

  function worldById(id){
    ensureWorlds(S);
    return S.worlds.find(w=>w.id===id)||null;
  }

  function worldPos(worldId,cell){
    const w=worldById(worldId);
    const wn=w?w.size:N;
    const c=clamp(Math.floor(cell||0),0,wn*wn-1);
    return [c%wn-wn/2+.5,Math.floor(c/wn)-wn/2+.5];
  }

  function playPortalFx(color='#9b5de5',label='',durMs=520){
    const fx=$('portalFx');if(!fx)return;
    clearTimeout(portalFxTimer);
    fx.style.background=`radial-gradient(circle at center, ${color}cc 0%, ${color}55 45%, rgba(10,16,24,0.88) 100%)`;
    fx.textContent=label?'⚡ '+label:'';
    fx.classList.add('on');
    portalFxTimer=setTimeout(()=>fx.classList.remove('on'),durMs);
  }

  function findOpenNeighborCell(cell){
    const cx=cell%N,cz=Math.floor(cell/N);
    const offsets=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1],[0,2],[2,0]];
    for(const [dx,dz] of offsets){
      const nx=cx+dx,nz=cz+dz;
      if(nx<0||nz<0||nx>=N||nz>=N)continue;
      const ni=nz*N+nx;
      if(S.t[ni]!==0&&open(ni))return ni;
    }
    return cell;
  }

  function switchWorld(worldId,opts={}){
    ensureWorlds(S);
    syncActiveWorldToList(S);
    const targetW=S.worlds.find(w=>w.id===worldId);
    if(!targetW)return false;
    const changed=targetW.id!==S.activeWorld;
    if(opts.portalColor)playPortalFx(opts.portalColor,opts.portalLabel||targetW.name,opts.portalDuration||520);
    if(changed){
      S.activeWorld=targetW.id;
      S.h=targetW.h;S.t=targetW.t;S.o=targetW.o;S.or=targetW.or||(targetW.or={});S.cav=targetW.cav||(targetW.cav={});
      S.k=targetW.k;S.places=targetW.places||(targetW.places=[]);
      S.mapName=targetW.name;
      N=targetW.size||Math.round(Math.sqrt(S.h.length))||64;
      if($('mapName'))$('mapName').value=S.mapName;
      pathCache.clear();
      hist=[];
      wipe();
      syncDayTerrain(S.day);
      applyAtmosphere(true);
      syncWorldUI();
    }
    if(opts.cell!=null&&opts.cell>=0&&opts.cell<N*N){
      if(walk){
        const landCell=opts.walkOffset?findOpenNeighborCell(opts.cell):opts.cell;
        place(landCell);
      }else if(opts.camera!==false){
        const [x,z]=pos(opts.cell);
        cancelGlide();
        target.set(x,0,z);
      }
    }else if(changed&&!walk&&opts.camera!==false){
      cancelGlide();
      target.set(0,0,0);
    }
    if(changed||opts.forceBuild){
      build();
      if(!opts.silentStory)story();
      if(changed&&typeof onGameWorldChanged==='function')onGameWorldChanged();
    }else{
      draw();
    }
    if(changed&&$('status')&&!opts.silentStatus){
      $('status').textContent=`Dünya: ${targetW.name}`;
    }
    return true;
  }

  function findPortalBetween(w1,w2,day=S.day){
    ensureWorlds(S);
    if(!w1||!w2||w1===w2)return null;
    for(let i=0;i<S.portals.length;i++){
      const pt=S.portals[i];
      if((pt.openDay||1)>day)continue;
      if(pt.from.worldId===w1&&pt.to.worldId===w2){
        return {portal:pt,fromCell:pt.from.cell,toCell:pt.to.cell,color:pt.color||'#9b5de5',name:pt.name};
      }
      if(pt.twoWay&&pt.to.worldId===w1&&pt.from.worldId===w2){
        return {portal:pt,fromCell:pt.to.cell,toCell:pt.from.cell,color:pt.color||'#9b5de5',name:pt.name};
      }
    }
    return null;
  }

  function enterPortal(pt,dir='fwd'){
    if(!pt)return;
    const dest=dir==='rev'?pt.from:pt.to;
    const dw=worldById(dest.worldId);
    if(!dw)return;
    portalCooldownUntil=performance.now()+2200;
    switchWorld(dest.worldId,{
      cell:dest.cell,
      walkOffset:true,
      portalColor:pt.color||'#9b5de5',
      portalLabel:`${pt.name} → ${dw.name}`,
      silentStory:playing
    });
  }

  function drawPortals(day=S.day){
    disposeGroup(portalsGroup);
    ensureWorlds(S);
    const active=S.activeWorld;
    S.portals.forEach(pt=>{
      const ends=[];
      if(pt.from.worldId===active)ends.push({cell:pt.from.cell,dest:pt.to,dir:'fwd'});
      if(pt.twoWay&&pt.to.worldId===active)ends.push({cell:pt.to.cell,dest:pt.from,dir:'rev'});
      ends.forEach(({cell,dest,dir})=>{
        if(cell==null||cell<0||cell>=N*N)return;
        const dw=worldById(dest.worldId);if(!dw)return;
        const isOpen=day>=(pt.openDay||1);
        const [x,z]=pos(cell),y=surfY(x,z);
        const col=isOpen?(pt.color||'#9b5de5'):'#7a838a';
        const g=new THREE.Group();
        g.position.set(x,y,z);
        /* zemin halkası */
        const pts=[],segs=28,rad=.58;
        for(let s=0;s<segs;s++){
          const a=s/segs*Math.PI*2;
          pts.push(new THREE.Vector3(Math.cos(a)*rad,.08,Math.sin(a)*rad));
        }
        const geo=new THREE.BufferGeometry().setFromPoints(pts);
        const lm=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:isOpen?.92:.4});
        g.add(new THREE.LineLoop(geo,lm));
        /* etiket */
        const txt=isOpen?`⚡ ${pt.name} → ${dw.name}`:`🔒 ${pt.name} (Gün ${pt.openDay})`;
        const pMat=tag('pt',txt,'#ffffff',isOpen?col:'rgba(36,44,48,0.88)');
        const sp=new THREE.Sprite(pMat);
        const lh=.48,lw=lh*(pMat.userData?.aspect||4);
        sp.position.set(0,1.65,0);
        sp.scale.set(lw,lh,1);
        g.add(sp);
        g.userData={portal:pt,dir,x,y,z,destName:dw.name,isOpen,label:sp,lw,lh};
        portalsGroup.add(g);
      });
    });
    scalePortals();
  }

  function scalePortals(){
    if(!portalsGroup.children.length)return;
    const hideLabels=playing;
    const sc=walk?1:(dist<=22?1:clamp(Math.pow(dist/22,.48),1,5.5));
    portalsGroup.children.forEach(g=>{
      const u=g.userData;if(!u||!u.label)return;
      u.label.visible=!hideLabels;
      u.label.scale.set((u.lw||1.8)*sc,(u.lh||.48)*sc,1);
      u.label.position.y=1.45+.3*sc;
    });
  }

  function findPortalAt(clientX,clientY){
    if(!R||walk||playing||!portalsGroup.children.length)return null;
    const r=view.getBoundingClientRect();
    const mx=clientX-r.left,my=clientY-r.top;
    let best=null,bestD=26;
    portalsGroup.children.forEach(g=>{
      const u=g.userData;if(!u||!u.portal)return;
      const v=new THREE.Vector3(u.x,u.y+.9,u.z).project(cam);
      if(v.z>=1)return;
      const sx=(v.x+1)/2*r.width,sy=(1-v.y)/2*r.height;
      const d=Math.hypot(sx-mx,sy-my);
      if(d<bestD){bestD=d;best={portal:u.portal,dir:u.dir,destName:u.destName,isOpen:u.isOpen,sx,sy}}
    });
    return best;
  }

  function checkWalkPortal(){
    if(!walk||playing||performance.now()<portalCooldownUntil||!portalsGroup.children.length)return;
    const ax=av.position.x,az=av.position.z;
    for(let i=0;i<portalsGroup.children.length;i++){
      const u=portalsGroup.children[i].userData;
      if(!u||!u.isOpen)continue;
      if(Math.hypot(ax-u.x,az-u.z)<.78){
        enterPortal(u.portal,u.dir);
        return;
      }
    }
  }

  /* ─── UI: Dünya seçici & Dünyalar/Portallar Penceresi ─── */
  function syncWorldUI(){
    ensureWorlds(S);
    const sel=$('worldSel');
    if(sel){
      sel.textContent='';
      S.worlds.forEach(w=>sel.add(new Option(w.name||'Dünya',w.id,false,w.id===S.activeWorld)));
    }
    if($('worldMgrBtn')){
      $('worldMgrBtn').textContent=S.worlds.length>1?`🌍 Dünyalar (${S.worlds.length})`:'🌍 Dünyalar';
    }
  }

  function syncPortalDraftLabels(){
    const fm=$('ptFromMeta'),tm=$('ptToMeta');
    if(fm){
      if(draftFrom!=null){
        const [x,z]=worldPos(draftFrom.worldId,draftFrom.cell);
        const w=worldById(draftFrom.worldId);
        fm.textContent=`${w?.name||'?'} (${Math.round(x+(w?.size||N)/2)}, ${Math.round(z+(w?.size||N)/2)})`;
      }else fm.textContent='Seçilmedi';
    }
    if(tm){
      if(draftTo!=null){
        const [x,z]=worldPos(draftTo.worldId,draftTo.cell);
        const w=worldById(draftTo.worldId);
        tm.textContent=`${w?.name||'?'} (${Math.round(x+(w?.size||N)/2)}, ${Math.round(z+(w?.size||N)/2)})`;
      }else tm.textContent='Seçilmedi';
    }
  }

  function renderWorldDialog(){
    ensureWorlds(S);
    syncActiveWorldToList(S);
    syncWorldUI();
    const wl=$('worldList');
    if(wl){
      wl.textContent='';
      S.worlds.forEach(w=>{
        const isAct=w.id===S.activeWorld;
        const row=document.createElement('div');
        row.className='wRow'+(isAct?' act':'');
        const inp=document.createElement('input');
        inp.value=w.name;inp.style.flex='1';inp.style.minWidth='120px';inp.setAttribute('aria-label','Dünya adı');
        inp.onchange=()=>{
          w.name=inp.value.trim().slice(0,36)||'Dünya';
          if(isAct){S.mapName=w.name;if($('mapName'))$('mapName').value=w.name}
          syncWorldUI();renderWorldDialog();save('both');
        };
        const atSel=document.createElement('select');
        atSel.setAttribute('aria-label','Dünya atmosferi');
        [['','Işık: Varsayılan'],['day','Gün ortası'],['golden','Altın saat'],['mist','Sisli'],['night','Gece']].forEach(([v,l])=>atSel.add(new Option(l,v,false,(w.atmo||'')===v)));
        atSel.onchange=()=>{
          w.atmo=atSel.value;
          if(isAct){applyAtmosphere(true);draw()}
          save('both');
        };
        const meta=document.createElement('span');
        meta.className='mute';meta.style.fontSize='12px';
        meta.textContent=`${w.size}×${w.size}`;
        const go=document.createElement('button');
        go.type='button';go.textContent=isAct?'Aktif':'Geç';go.disabled=isAct;
        go.onclick=()=>{switchWorld(w.id);renderWorldDialog()};
        row.append(inp,atSel,meta,go);
        if(S.worlds.length>1){
          const del=document.createElement('button');
          del.type='button';del.textContent=delWorldId===w.id?'Emin misin?':'Sil';
          del.onclick=()=>{
            if(delWorldId!==w.id){delWorldId=w.id;renderWorldDialog();return}
            delWorldId='';
            S.worlds=S.worlds.filter(x=>x.id!==w.id);
            S.portals=S.portals.filter(p=>p.from.worldId!==w.id&&p.to.worldId!==w.id);
            if(S.activeWorld===w.id)switchWorld(S.worlds[0].id);
            else{drawPortals(S.day);draw()}
            renderWorldDialog();save('both');
          };
          row.appendChild(del);
        }
        wl.appendChild(row);
      });
    }

    const pl=$('portalList');
    if(pl){
      pl.textContent='';
      if(!S.portals.length){
        const em=document.createElement('div');
        em.className='mute';em.style.fontSize='13px';
        em.textContent='Henüz portal yok. Önce 2. bir dünya ekle, sonra çıkış ve varış karelerini seçip bağla.';
        pl.appendChild(em);
      }else S.portals.forEach(pt=>{
        const fw=worldById(pt.from.worldId),tw=worldById(pt.to.worldId);
        const row=document.createElement('div');row.className='wRow';
        const dot=document.createElement('i');dot.style.background=pt.color||'#9b5de5';
        const lbl=document.createElement('span');lbl.style.flex='1';lbl.style.fontSize='13px';
        lbl.textContent=`${pt.name}: ${fw?.name||'?'} ${pt.twoWay?'↔':'→'} ${tw?.name||'?'}${pt.openDay>1?` (Gün ${pt.openDay}+)`:''}`;
        const go=document.createElement('button');go.type='button';go.textContent='Git';go.style.fontSize='12px';go.style.padding='3px 8px';
        go.onclick=()=>{$('worldDlg').close();switchWorld(pt.from.worldId,{cell:pt.from.cell,portalColor:pt.color,portalLabel:pt.name})};
        const rm=document.createElement('button');rm.type='button';rm.textContent='×';rm.style.padding='2px 7px';
        rm.onclick=()=>{S.portals=S.portals.filter(x=>x.id!==pt.id);drawPortals(S.day);draw();renderWorldDialog();save('both')};
        row.append(dot,lbl,go,rm);
        pl.appendChild(row);
      });
    }

    const fSel=$('ptFromW'),tSel=$('ptToW');
    if(fSel&&tSel){
      const pf=fSel.value||S.activeWorld;
      const ptPrev=tSel.value||(S.worlds.find(w=>w.id!==pf)?.id||S.worlds[0].id);
      fSel.textContent='';tSel.textContent='';
      S.worlds.forEach(w=>{
        fSel.add(new Option(w.name,w.id,false,w.id===pf));
        tSel.add(new Option(w.name,w.id,false,w.id===ptPrev));
      });
    }
    syncPortalDraftLabels();
  }

  function addNewWorld(mapData,nameFallback){
    ensureWorlds(S);
    syncActiveWorldToList(S);
    const id=uid('w_');
    let w;
    if(mapData){
      w={id,name:mapData.name||nameFallback||('Dünya '+(S.worlds.length+1)),atmo:'',size:mapData.size,h:mapData.h,t:mapData.t,o:mapData.o,or:mapData.or||{},cav:mapData.cav||{},k:mapData.k,places:mapData.places||[]};
      if(Array.isArray(mapData.customObjs)&&mapData.customObjs.length){
        const have=new Set((S.customObjs||[]).map(x=>x.id));
        mapData.customObjs.forEach(co=>{if(!have.has(co.id))S.customObjs.push(co)});
        rebuildMapObjTools();
      }
    }else{
      const f=fresh();
      w={id,name:nameFallback||('Dünya '+(S.worlds.length+1)),atmo:'',size:64,h:f.h,t:f.t,o:{},or:{},cav:{},k:{},places:[]};
    }
    S.worlds.push(w);
    switchWorld(w.id);
    renderWorldDialog();
    save('both');
    return w;
  }

  function placeSmartPortalObjOnWorld(worldId,cell){
    const w=worldById(worldId);if(!w||cell==null)return;
    const lib=(typeof SMART_OBJECT_LIBRARY!=='undefined')&&SMART_OBJECT_LIBRARY.find(x=>x.id==='smart_portal');
    if(lib){
      S.customObjs=Array.isArray(S.customObjs)?S.customObjs:[];
      if(!S.customObjs.some(o=>o.id===lib.id)){
        S.customObjs.push(normCustomObj(JSON.parse(JSON.stringify(lib)),S.customObjs.length));
        rebuildMapObjTools();
      }
      w.o[cell]=lib.id;
      if(worldId===S.activeWorld){S.o[cell]=lib.id;mark(cell)}
    }
  }

  function handlePortalCellPick(cell){
    if(cell==null)return false;
    if(pinning==='portalFrom'){
      draftFrom={worldId:S.activeWorld,cell};
      pinning=false;
      renderWorldDialog();
      if(!$('worldDlg').open)$('worldDlg').showModal();
      return true;
    }
    if(pinning==='portalTo'){
      draftTo={worldId:S.activeWorld,cell};
      pinning=false;
      renderWorldDialog();
      if(!$('worldDlg').open)$('worldDlg').showModal();
      return true;
    }
    return false;
  }

  if($('worldSel'))$('worldSel').onchange=()=>switchWorld($('worldSel').value);
  if($('worldMgrBtn'))$('worldMgrBtn').onclick=()=>{
    if(!ready)return;
    delWorldId='';
    renderWorldDialog();
    if(!$('worldDlg').open)$('worldDlg').showModal();
  };
  if($('worldShut'))$('worldShut').onclick=()=>$('worldDlg').close();
  if($('wNewBtn'))$('wNewBtn').onclick=()=>addNewWorld(null);
  if($('wImpBtn'))$('wImpBtn').onclick=()=>$('wImpFile').click();
  if($('wImpFile'))$('wImpFile').onchange=async()=>{
    const f=$('wImpFile').files?.[0];
    $('wImpFile').value='';
    if(!f)return;
    try{
      const data=JSON.parse(await f.text());
      const rawMap=data.map&&data.kind==='hikaye'?data.map:data;
      const m=unpackMap(rawMap,stripExt(f.name));
      if(m)addNewWorld(m,stripExt(f.name));
      else if($('status'))$('status').textContent='Geçerli harita dosyası bulunamadı';
    }catch(e){
      if($('status'))$('status').textContent='Harita dosyası okunamadı';
    }
  };
  if($('ptPickFrom'))$('ptPickFrom').onclick=()=>{
    const wid=$('ptFromW')?.value||S.activeWorld;
    $('worldDlg').close();
    if(wid!==S.activeWorld)switchWorld(wid);
    pinning='portalFrom';
    if($('status'))$('status').textContent='Portal ÇIKIŞ karesini seçmek için haritada bir kareye tıkla (iptal: Esc)';
  };
  if($('ptPickTo'))$('ptPickTo').onclick=()=>{
    const wid=$('ptToW')?.value||S.activeWorld;
    $('worldDlg').close();
    if(wid!==S.activeWorld)switchWorld(wid);
    pinning='portalTo';
    if($('status'))$('status').textContent='Portal VARIŞ karesini seçmek için haritada bir kareye tıkla (iptal: Esc)';
  };
  if($('ptAddBtn'))$('ptAddBtn').onclick=()=>{
    if(!draftFrom||!draftTo){
      if($('status'))$('status').textContent='Önce hem Çıkış hem de Varış karesini haritadan seç';
      return;
    }
    const name=($('ptName')?.value||'').trim()||`Portal ${S.portals.length+1}`;
    const color=$('ptColor')?.value||'#9b5de5';
    const twoWay=$('ptTwoWay')?$('ptTwoWay').checked:true;
    const openDay=clamp(Math.round(Number($('ptOpenDay')?.value)||1),1,36500);
    const autoObj=$('ptAutoObj')?$('ptAutoObj').checked:true;
    const pt={id:uid('pt_'),name,from:{...draftFrom},to:{...draftTo},twoWay,color,openDay};
    S.portals.push(pt);
    if(autoObj){
      placeSmartPortalObjOnWorld(pt.from.worldId,pt.from.cell);
      placeSmartPortalObjOnWorld(pt.to.worldId,pt.to.cell);
    }
    draftFrom=null;draftTo=null;
    if($('ptName'))$('ptName').value='';
    build();
    renderWorldDialog();
    save('both');
    if($('status'))$('status').textContent=`Portal bağlandı: ${pt.name}`;
  };

  window.ensureWorlds=ensureWorlds;
  window.syncActiveWorldToList=syncActiveWorldToList;
  window.switchWorld=switchWorld;
  window.findPortalBetween=findPortalBetween;
  window.enterPortal=enterPortal;
  window.drawPortals=drawPortals;
  window.scalePortals=scalePortals;
  window.findPortalAt=findPortalAt;
  window.checkWalkPortal=checkWalkPortal;
  window.handlePortalCellPick=handlePortalCellPick;
  window.syncWorldUI=syncWorldUI;
  window.worldById=worldById;

  ensureWorlds(S);
  syncWorldUI();
})();
