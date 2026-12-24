/* canlı dünya botları (şehir insanları + orman hayvanları) ve ayarlar menüsü */
(function(){
  const CFG_KEY='harita_bots_cfg';
  const botCfg={enabled:true,city:true,forest:true,density:'med'};
  try{
    const raw=localStorage.getItem(CFG_KEY);
    if(raw){
      const parsed=JSON.parse(raw);
      if(typeof parsed.enabled==='boolean')botCfg.enabled=parsed.enabled;
      if(typeof parsed.city==='boolean')botCfg.city=parsed.city;
      if(typeof parsed.forest==='boolean')botCfg.forest=parsed.forest;
      if(['low','med','high'].includes(parsed.density))botCfg.density=parsed.density;
    }
  }catch(e){}
  function saveBotCfg(){
    try{localStorage.setItem(CFG_KEY,JSON.stringify(botCfg))}catch(e){}
  }

  const botsGroup=new THREE.Group();
  botsGroup.name='ambientBots';
  scene.add(botsGroup);

  const CITY_STRUCTS=new Set(['house','tower','port','camp']);
  const SOLID_OBJS=new Set(['house','tower','rock','port','camp','crate','barrel']);
  const CITY_KINDS=new Set(['Şehir','Hisar']);
  const TUNIC_COLS=['#b84a39','#32689a','#c9902e','#3c7a57','#7c4b8e','#9e5a3c','#4b6472','#b59e7a','#8f3a52','#3d7a74'];
  const PANTS_COLS=['#2e3542','#3d3228','#44494f','#4a3b2c'];
  const SKIN_COLS=['#e8bd96','#dfb086','#f0cbb0','#c9956c'];
  const HAIR_COLS=['#3b271a','#5e4028','#231e1c','#8a6436','#b5a795'];
  const BIRD_COLS=['#3a6ea5','#c84b31','#d4a024','#4a8c5c','#6e5a8c'];
  const ANIMAL_POOL=['deer','deer','fox','wolf','bear','boar','rabbit','rabbit','bird','bird'];

  let bots=[],botSig='',cityCount=0,forestCount=0;
  let botRaf=0,botLast=0,lastIdleRender=0;

  const isSolidObj=o=>{if(!o)return false;if(SOLID_OBJS.has(o)||houseById(o)||isFootprintRef(o))return true;const co=customObjById(o);return !!(co&&co.solid&&!(co.behaviors||[]).some(b=>b.type==='nearOpen'))};
  const isCityObj=o=>!!o&&(CITY_STRUCTS.has(o)||!!customObjById(o)?.city||!!houseById(o)||isFootprintRef(o));
  const isWalkableLand=ci=>ci!=null&&ci>=0&&ci<N*N&&S.t[ci]!==0&&!isSolidObj(S.o[ci]);
  const isForestCell=ci=>ci!=null&&ci>=0&&ci<N*N&&S.t[ci]!==0&&!isSolidObj(S.o[ci])&&(S.t[ci]===3||S.o[ci]==='tree');
  const shortAngleDiff=(a,b)=>{
    let d=b-a;
    while(d>Math.PI)d-=Math.PI*2;
    while(d<-Math.PI)d+=Math.PI*2;
    return d;
  };
  const rand=(a,b)=>a+Math.random()*(b-a);
  const pickRand=arr=>arr[Math.floor(Math.random()*arr.length)];

  function makeCitizenMesh(idx){
    const g=new THREE.Group(),body=new THREE.Group();
    const tunic=TUNIC_COLS[idx%TUNIC_COLS.length];
    const pants=PANTS_COLS[(idx>>1)%PANTS_COLS.length];
    const skin=SKIN_COLS[(idx>>2)%SKIN_COLS.length];
    const hair=HAIR_COLS[idx%HAIR_COLS.length];
    addBlob(g,.72,.72,.02);
    mesh('box',pants,-.08,.12,0,.1,.24,.12,body);
    mesh('box',pants,.08,.12,0,.1,.24,.12,body);
    mesh('cyl',tunic,0,.34,0,.28,.38,.22,body);
    mesh('box',tunic,0,.44,0,.36,.16,.24,body);
    mesh('ball',skin,0,.69,0,.48,.48,.48,body);
    if(idx%4===0){
      mesh('cone',hair,0,.85,0,.32,.18,.32,body);
    }else if(idx%4===1){
      mesh('cyl','#7a5836',0,.82,0,.34,.08,.34,body);
      mesh('cyl','#634529',0,.88,0,.22,.1,.22,body);
    }else{
      mesh('box',hair,0,.78,-.02,.24,.1,.24,body);
    }
    if(idx%5===2){
      mesh('box','#8c633a',.19,.36,.04,.12,.14,.14,body);
    }
    g.add(body);
    return {group:g,body,baseScale:.72};
  }

  function makeAnimalMesh(species,idx){
    const g=new THREE.Group(),body=new THREE.Group();
    if(species==='deer'){
      addBlob(g,.78,1.05,.02);
      const fur=idx%2?'#8c5a2b':'#9c6a38';
      mesh('box',fur,0,.38,0,.26,.24,.66,body);
      mesh('box','#d8c6a8',0,.3,-.02,.22,.1,.52,body);
      for(const [lx,lz] of [[-.09,-.22],[.09,-.22],[-.09,.22],[.09,.22]])mesh('cyl','#5e3a1c',lx,.16,lz,.06,.32,.06,body);
      mesh('box',fur,0,.56,.26,.14,.28,.16,body).rotation.x=.32;
      mesh('box',fur,0,.69,.38,.14,.14,.24,body);
      mesh('box','#f0ece2',0,.44,-.34,.08,.1,.08,body);
      if(idx%3!==2){
        mesh('cyl','#cbb692',-.07,.82,.34,.03,.2,.03,body).rotation.z=.38;
        mesh('cyl','#cbb692',.07,.82,.34,.03,.2,.03,body).rotation.z=-.38;
        mesh('cyl','#cbb692',-.12,.88,.38,.025,.12,.025,body).rotation.x=.45;
        mesh('cyl','#cbb692',.12,.88,.38,.025,.12,.025,body).rotation.x=.45;
      }
      g.add(body);
      return {group:g,body,baseScale:.74};
    }
    if(species==='fox'){
      addBlob(g,.55,.85,.02);
      mesh('box','#c95b26',0,.24,0,.2,.18,.5,body);
      mesh('box','#f4eee4',0,.21,.18,.16,.12,.16,body);
      for(const [lx,lz] of [[-.07,-.16],[.07,-.16],[-.07,.16],[.07,.16]])mesh('cyl','#2c221e',lx,.1,lz,.05,.2,.05,body);
      mesh('box','#c95b26',0,.34,.28,.18,.16,.2,body);
      mesh('cone','#c95b26',0,.32,.42,.1,.14,.1,body).rotation.x=Math.PI/2;
      mesh('pyr','#2c221e',-.06,.45,.26,.06,.1,.06,body);
      mesh('pyr','#2c221e',.06,.45,.26,.06,.1,.06,body);
      const tail=mesh('box','#c95b26',0,.28,-.36,.12,.12,.3,body);tail.rotation.x=.28;
      const tip=mesh('box','#f4eee4',0,.32,-.49,.1,.1,.12,body);tip.rotation.x=.28;
      g.add(body);
      return {group:g,body,baseScale:.68};
    }
    if(species==='wolf'){
      addBlob(g,.65,.95,.02);
      const fur=idx%2?'#737a80':'#5c6369';
      mesh('box',fur,0,.3,0,.24,.22,.62,body);
      mesh('box','#474d52',0,.38,-.02,.2,.1,.44,body);
      for(const [lx,lz] of [[-.08,-.2],[.08,-.2],[-.08,.2],[.08,.2]])mesh('cyl','#4f5559',lx,.14,lz,.06,.28,.06,body);
      mesh('box',fur,0,.42,.32,.2,.18,.24,body);
      mesh('box','#474d52',0,.39,.46,.1,.1,.14,body);
      mesh('pyr','#474d52',-.07,.54,.29,.06,.11,.06,body);
      mesh('pyr','#474d52',.07,.54,.29,.06,.11,.06,body);
      mesh('box','#52585e',0,.3,-.42,.1,.12,.3,body).rotation.x=-.35;
      g.add(body);
      return {group:g,body,baseScale:.72};
    }
    if(species==='bear'){
      addBlob(g,.95,1.15,.02);
      const fur=idx%2?'#4e3424':'#3d281c';
      mesh('box',fur,0,.36,0,.46,.38,.74,body);
      for(const [lx,lz] of [[-.15,-.22],[.15,-.22],[-.15,.22],[.15,.22]])mesh('cyl','#362217',lx,.15,lz,.14,.3,.14,body);
      mesh('box',fur,0,.48,.42,.34,.3,.3,body);
      mesh('box','#7a5840',0,.43,.58,.18,.14,.14,body);
      mesh('ball',fur,-.13,.64,.38,.18,.18,.18,body);
      mesh('ball',fur,.13,.64,.38,.18,.18,.18,body);
      mesh('ball',fur,0,.4,-.4,.16,.16,.16,body);
      g.add(body);
      return {group:g,body,baseScale:.78};
    }
    if(species==='boar'){
      addBlob(g,.65,.8,.02);
      mesh('box','#59473b',0,.25,0,.3,.26,.52,body);
      mesh('box','#3d3129',0,.36,0,.14,.08,.44,body);
      for(const [lx,lz] of [[-.1,-.16],[.1,-.16],[-.1,.16],[.1,.16]])mesh('cyl','#2e241e',lx,.1,lz,.07,.2,.07,body);
      mesh('box','#59473b',0,.27,.28,.24,.22,.2,body);
      mesh('cyl','#7a5e4f',0,.23,.4,.14,.08,.12,body).rotation.x=Math.PI/2;
      mesh('cone','#f2ebd9',-.08,.24,.41,.035,.1,.035,body).rotation.z=.45;
      mesh('cone','#f2ebd9',.08,.24,.41,.035,.1,.035,body).rotation.z=-.45;
      g.add(body);
      return {group:g,body,baseScale:.68};
    }
    if(species==='rabbit'){
      addBlob(g,.38,.45,.02);
      const fur=idx%3===0?'#d6cdc0':idx%3===1?'#a39382':'#bfa88e';
      mesh('ball',fur,0,.17,0,.46,.4,.56,body);
      mesh('ball',fur,0,.26,.14,.32,.32,.34,body);
      mesh('box',fur,-.05,.4,.12,.05,.18,.04,body).rotation.z=.14;
      mesh('box',fur,.05,.4,.12,.05,.18,.04,body).rotation.z=-.14;
      mesh('ball','#f7f4ee',0,.17,-.18,.18,.18,.18,body);
      g.add(body);
      return {group:g,body,baseScale:.66};
    }
    /* forest bird */
    const col=BIRD_COLS[idx%BIRD_COLS.length];
    mesh('box',col,0,0,0,.14,.12,.3,body);
    mesh('ball',col,0,.05,.16,.24,.22,.24,body);
    mesh('cone','#e0a628',0,.04,.27,.06,.1,.06,body).rotation.x=Math.PI/2;
    mesh('box',col,0,.02,-.2,.14,.04,.16,body);
    const wingL=new THREE.Group(),wingR=new THREE.Group();
    wingL.position.set(-.06,.04,0);
    wingR.position.set(.06,.04,0);
    mesh('box',col,-.18,0,-.02,.34,.03,.16,wingL);
    mesh('box',col,.18,0,-.02,.34,.03,.16,wingR);
    body.add(wingL,wingR);
    g.add(body);
    return {group:g,body,wingL,wingR,baseScale:.72};
  }

  function collectZones(){
    const citySet=new Set(),cityRoadSet=new Set(),forestSet=new Set();
    const citySeeds=[];
    const addSeed=(cell,rad)=>{
      if(cell==null||cell<0||cell>=N*N)return;
      citySeeds.push([cell%N,Math.floor(cell/N),rad]);
    };
    for(const k in S.o){
      const o=S.o[k],idx=+k;
      if(isCityObj(o))addSeed(idx,3);
      else if(o==='tree'&&isWalkableLand(idx))forestSet.add(idx);
    }
    (S.places||[]).forEach(pl=>{
      if(pl.cell==null||pl.cell<0||pl.cell>=N*N)return;
      const st=placeAt(pl,S.day);
      if(CITY_KINDS.has(pl.kind)||st.radius>0){
        addSeed(pl.cell,clamp(st.radius||5,4,14));
      }
    });
    for(let s=0;s<citySeeds.length;s++){
      const [sx,sz,r]=citySeeds[s],r2=r*r;
      const x0=Math.max(0,sx-r),x1=Math.min(N-1,sx+r);
      const z0=Math.max(0,sz-r),z1=Math.min(N-1,sz+r);
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        if((x-sx)*(x-sx)+(z-sz)*(z-sz)>r2)continue;
        const ci=z*N+x;
        if(!isWalkableLand(ci))continue;
        citySet.add(ci);
        if(S.t[ci]===7)cityRoadSet.add(ci);
      }
    }
    const stride=N>256?2:1;
    for(let z=0;z<N;z+=stride)for(let x=0;x<N;x+=stride){
      const ci=z*N+x;
      if(S.t[ci]===3&&isWalkableLand(ci))forestSet.add(ci);
    }
    return {
      cityCells:[...citySet],
      cityRoads:[...cityRoadSet],
      forestCells:[...forestSet]
    };
  }

  function pickNearbyCell(pool,hx,hz,maxDist,preferPool){
    const usePref=preferPool&&preferPool.length&&Math.random()<.55?preferPool:pool;
    let best=null,bestD=1e9;
    const tries=Math.min(28,usePref.length);
    for(let t=0;t<tries;t++){
      const ci=pickRand(usePref);
      const [x,z]=pos(ci);
      const d=Math.hypot(x-hx,z-hz);
      if(d<=maxDist&&d>=1.2)return [x+rand(-.32,.32),z+rand(-.32,.32)];
      if(d<bestD){bestD=d;best=[x+rand(-.3,.3),z+rand(-.3,.3)]}
    }
    return best||[hx,hz];
  }

  function computeMapSig(){
    const oKeys=Object.keys(S.o);
    let structs=0,trees=0,forestT=0;
    for(let i=0;i<oKeys.length;i++){
      const v=S.o[oKeys[i]];
      if(isCityObj(v))structs++;
      else if(v==='tree')trees++;
    }
    const step=N>256?4:N>128?2:1;
    for(let i=0;i<S.t.length;i+=step)if(S.t[i]===3)forestT++;
    const plSig=(S.places||[]).map(p=>p.id+':'+p.cell+':'+p.kind+':'+placeAt(p,S.day).radius).join(',');
    return `${N}|${S.mapAt||0}|${renderMode}|${structs}|${trees}|${forestT}|${plSig}|${botCfg.enabled?1:0}|${botCfg.city?1:0}|${botCfg.forest?1:0}|${botCfg.density}`;
  }

  function updateSettingsMeta(){
    const meta=$('setBotsMeta');
    if(!meta)return;
    if(!botCfg.enabled){
      meta.textContent='Botlar şu anda kapalı.';
      return;
    }
    if(cityCount===0&&forestCount===0){
      meta.textContent='Aktif bot yok — haritaya ev/şehir veya orman/ağaç eklediğinizde otomatik olarak dolaşmaya başlarlar.';
      return;
    }
    meta.textContent=`Aktif: ${cityCount} şehir insanı · ${forestCount} orman hayvanı`;
  }

  function syncSettingsUI(){
    const on=botCfg.enabled;
    if($('setBotsOn'))$('setBotsOn').checked=on;
    if($('setBotsCity'))$('setBotsCity').checked=botCfg.city;
    if($('setBotsForest'))$('setBotsForest').checked=botCfg.forest;
    if($('setBotsDensity'))$('setBotsDensity').value=botCfg.density;
    if($('setBotsSub'))$('setBotsSub').classList.toggle('off',!on);
    updateSettingsMeta();
  }

  function stopBotLoop(){
    if(botRaf){cancelAnimationFrame(botRaf);botRaf=0}
  }

  function startBotLoop(){
    if(botRaf||!R||!botCfg.enabled||!bots.length)return;
    botLast=performance.now();
    lastIdleRender=botLast;
    const tickBots=now=>{
      if(!botCfg.enabled||!bots.length){botRaf=0;return}
      botRaf=requestAnimationFrame(tickBots);
      if(document.hidden){botLast=now;return}
      const busyLoop=playing||mode==='game'||(mode==='mod'&&typeof isWarLoopRunning==='function'&&isWarLoopRunning())||!!camGoal;
      if(!busyLoop&&now-lastIdleRender<33)return;
      const dt=Math.min(.08,Math.max(0,(now-botLast)/1000));
      botLast=now;
      stepBots(dt);
      if(!busyLoop){
        lastIdleRender=now;
        R.render(scene,cam);
      }
    };
    botRaf=requestAnimationFrame(tickBots);
  }

  function rebuildBots(force=false){
    if(!R)return;
    const sig=computeMapSig();
    if(!force&&sig===botSig)return;
    botSig=sig;
    botsGroup.clear();
    bots=[];cityCount=0;forestCount=0;
    botsGroup.visible=botCfg.enabled;
    if(!botCfg.enabled){
      stopBotLoop();
      updateSettingsMeta();
      return;
    }
    const zones=collectZones();
    const mul=botCfg.density==='low'?.45:botCfg.density==='high'?1.8:1;

    if(botCfg.city&&zones.cityCells.length){
      const targetN=clamp(Math.round(Math.sqrt(zones.cityCells.length)*1.45*mul),2,Math.min(54,Math.max(4,zones.cityCells.length)));
      for(let i=0;i<targetN;i++){
        const startCell=pickRand(zones.cityCells);
        const [sx,sz]=pos(startCell);
        const x=sx+rand(-.3,.3),z=sz+rand(-.3,.3);
        const rig=makeCitizenMesh(i);
        const [tx,tz]=pickNearbyCell(zones.cityCells,sx,sz,12,zones.cityRoads);
        const bot={
          kind:'city',species:'human',
          x,z,hx:sx,hz:sz,tx,tz,
          heading:rand(-Math.PI,Math.PI),
          speed:rand(.75,1.25),
          wait:rand(0,2.5),
          phase:rand(0,Math.PI*2),
          homeRadius:13,
          pool:zones.cityCells,
          preferPool:zones.cityRoads,
          ...rig
        };
        bot.group.position.set(x,surfY(x,z),z);
        bot.body.rotation.y=bot.heading;
        botsGroup.add(bot.group);
        bots.push(bot);
        cityCount++;
      }
    }

    if(botCfg.forest&&zones.forestCells.length){
      const targetN=clamp(Math.round(Math.sqrt(zones.forestCells.length)*1.35*mul),2,Math.min(54,Math.max(4,zones.forestCells.length)));
      for(let i=0;i<targetN;i++){
        const species=ANIMAL_POOL[i%ANIMAL_POOL.length];
        const startCell=pickRand(zones.forestCells);
        const [sx,sz]=pos(startCell);
        const x=sx+rand(-.35,.35),z=sz+rand(-.35,.35);
        const rig=makeAnimalMesh(species,i);
        const isBird=species==='bird';
        const [tx,tz]=pickNearbyCell(zones.forestCells,sx,sz,isBird?22:15,null);
        const spCfg={
          deer:[.85,1.35,2.0,5.2],
          fox:[1.35,2.0,.6,2.2],
          wolf:[1.2,1.75,.8,2.6],
          bear:[.65,1.0,1.6,4.2],
          boar:[1.05,1.55,.8,2.4],
          rabbit:[1.3,1.95,.7,2.8],
          bird:[2.5,3.8,0,0]
        }[species];
        const alt=isBird?rand(2.3,4.1):0;
        const bot={
          kind:'forest',species,
          x,z,hx:sx,hz:sz,tx,tz,
          alt,baseAlt:alt,
          heading:rand(-Math.PI,Math.PI),
          speed:rand(spCfg[0],spCfg[1]),
          waitMin:spCfg[2],waitMax:spCfg[3],
          wait:isBird?0:rand(0,2.2),
          phase:rand(0,Math.PI*2),
          homeRadius:isBird?24:16,
          pool:zones.forestCells,
          preferPool:null,
          ...rig
        };
        bot.group.position.set(x,surfY(x,z)+alt,z);
        bot.body.rotation.y=bot.heading;
        botsGroup.add(bot.group);
        bots.push(bot);
        forestCount++;
      }
    }

    scaleBots();
    updateSettingsMeta();
    if(bots.length)startBotLoop();
    else stopBotLoop();
  }

  function scaleBots(){
    if(!botsGroup.visible||!bots.length)return;
    const base=walk?.84:(dist<=22?.88:clamp(Math.pow(dist/22,.42)*.88,.88,4.6));
    for(let i=0;i<bots.length;i++){
      const b=bots[i];
      b.group.scale.setScalar(base*b.baseScale);
    }
  }

  function stepBots(dt){
    if(!dt||!bots.length)return;
    for(let i=0;i<bots.length;i++){
      const b=bots[i];
      if(b.species==='bird'){
        b.phase+=dt*11.5;
        const dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);
        if(d<.9){
          const [nx,nz]=pickNearbyCell(b.pool,b.hx,b.hz,b.homeRadius,null);
          b.tx=nx;b.tz=nz;
        }
        const desired=Math.atan2(b.tx-b.x,b.tz-b.z);
        const turn=shortAngleDiff(b.heading,desired);
        b.heading+=clamp(turn,-dt*2.4,dt*2.4);
        b.x=clamp(b.x+Math.sin(b.heading)*b.speed*dt,-N/2+.5,N/2-.5);
        b.z=clamp(b.z+Math.cos(b.heading)*b.speed*dt,-N/2+.5,N/2-.5);
        const y=surfY(b.x,b.z)+b.baseAlt+Math.sin(b.phase*.25)*.32;
        b.group.position.set(b.x,y,b.z);
        b.body.rotation.y=b.heading;
        b.body.rotation.z=clamp(-turn*.6,-.45,.45);
        const flap=Math.sin(b.phase)*.68;
        if(b.wingL)b.wingL.rotation.z=flap;
        if(b.wingR)b.wingR.rotation.z=-flap;
        continue;
      }

      if(b.wait>0){
        b.wait-=dt;
        b.phase+=dt*2.4;
        b.body.position.y=0;
        b.body.rotation.z=0;
        b.body.rotation.x=b.species==='deer'?Math.max(0,Math.sin(b.phase*.6))*.22:0;
        if(b.wait<=0){
          const [nx,nz]=pickNearbyCell(b.pool,b.hx,b.hz,b.homeRadius,b.preferPool);
          b.tx=nx;b.tz=nz;
        }
        continue;
      }

      const dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);
      if(d<.35){
        b.wait=b.kind==='city'?rand(1.2,4.2):rand(b.waitMin||1,b.waitMax||3.5);
        continue;
      }
      const desired=Math.atan2(dx,dz);
      const turn=shortAngleDiff(b.heading,desired);
      b.heading+=turn*Math.min(1,dt*7.5);
      const stepDist=Math.min(d,b.speed*dt);
      const nx=clamp(b.x+Math.sin(b.heading)*stepDist,-N/2+.5,N/2-.5);
      const nz=clamp(b.z+Math.cos(b.heading)*stepDist,-N/2+.5,N/2-.5);
      const nci=cellAt(nx,nz);
      const validNext=b.kind==='city'?isWalkableLand(nci):(isForestCell(nci)||isWalkableLand(nci));
      if(!validNext){
        const [rx,rz]=pickNearbyCell(b.pool,b.hx,b.hz,b.homeRadius,b.preferPool);
        b.tx=rx;b.tz=rz;
        b.wait=rand(.25,.8);
        continue;
      }
      b.x=nx;b.z=nz;
      const gY=surfY(b.x,b.z);
      b.group.position.set(b.x,gY,b.z);
      b.body.rotation.y=b.heading;
      if(b.species==='rabbit'){
        b.phase+=dt*9.5;
        const hop=Math.abs(Math.sin(b.phase));
        b.body.position.y=hop*.24;
        b.body.rotation.x=(.5-hop)*.24;
        b.body.rotation.z=0;
      }else if(b.species==='bear'){
        b.phase+=dt*4.5;
        b.body.position.y=Math.abs(Math.sin(b.phase))*.05;
        b.body.rotation.z=Math.sin(b.phase)*.11;
        b.body.rotation.x=0;
      }else if(b.species==='human'){
        b.phase+=dt*8.0;
        b.body.position.y=Math.abs(Math.sin(b.phase))*.055;
        b.body.rotation.z=Math.sin(b.phase)*.07;
        b.body.rotation.x=0;
      }else{
        b.phase+=dt*8.8;
        b.body.position.y=Math.abs(Math.sin(b.phase))*.065;
        b.body.rotation.x=Math.sin(b.phase)*.06;
        b.body.rotation.z=Math.sin(b.phase)*.04;
      }
    }
  }

  function applySettingsChange(msg){
    saveBotCfg();
    syncSettingsUI();
    rebuildBots(true);
    draw();
    if(msg&&$('status'))$('status').textContent=msg;
  }

  if($('settingsBtn'))$('settingsBtn').onclick=()=>{
    syncSettingsUI();
    if(!$('settingsDlg').open)$('settingsDlg').showModal();
  };
  if($('settingsShut'))$('settingsShut').onclick=()=>$('settingsDlg').close();
  if($('setBotsOn'))$('setBotsOn').onchange=()=>{
    botCfg.enabled=$('setBotsOn').checked;
    applySettingsChange(botCfg.enabled?'Canlı dünya botları açıldı':'Canlı dünya botları kapatıldı');
  };
  if($('setBotsCity'))$('setBotsCity').onchange=()=>{
    botCfg.city=$('setBotsCity').checked;
    applySettingsChange(botCfg.city?'Şehir insanları açıldı':'Şehir insanları kapatıldı');
  };
  if($('setBotsForest'))$('setBotsForest').onchange=()=>{
    botCfg.forest=$('setBotsForest').checked;
    applySettingsChange(botCfg.forest?'Orman hayvanları açıldı':'Orman hayvanları kapatıldı');
  };
  if($('setBotsDensity'))$('setBotsDensity').onchange=()=>{
    botCfg.density=$('setBotsDensity').value;
    applySettingsChange('Bot yoğunluğu güncellendi');
  };

  const ANIMAL_NAMES={deer:'Geyik',fox:'Tilki',wolf:'Kurt',bear:'Ayı',boar:'Yaban Domuzu',rabbit:'Tavşan',bird:'Orman Kuşu'};
  const ANIMAL_LOOT={deer:[2,2],fox:[1,1],wolf:[1,2],bear:[3,3],boar:[2,1],rabbit:[1,1],bird:[1,0]};

  function getForestAnimals(){
    return bots.filter(b=>b.kind==='forest'&&!b.hunted).map(b=>({
      bot:b,species:b.species,name:ANIMAL_NAMES[b.species]||b.species,
      x:b.x,y:b.group.position.y,z:b.z,isBird:b.species==='bird'
    }));
  }

  function huntForestAnimal(bot){
    if(!bot||bot.kind!=='forest'||bot.hunted)return null;
    bot.hunted=true;
    botsGroup.remove(bot.group);
    const idx=bots.indexOf(bot);
    if(idx>=0)bots.splice(idx,1);
    forestCount=Math.max(0,forestCount-1);
    updateSettingsMeta();
    const [meat,hide]=ANIMAL_LOOT[bot.species]||[1,1];
    /* 18 sn sonra ormanda doğal yenilenme */
    setTimeout(()=>{
      if(!botCfg.enabled||!botCfg.forest)return;
      botSig='';
      rebuildBots();
    },18000);
    return {species:bot.species,name:ANIMAL_NAMES[bot.species]||bot.species,meat,hide};
  }

  window.rebuildBots=rebuildBots;
  window.scaleBots=scaleBots;
  window.getForestAnimals=getForestAnimals;
  window.huntForestAnimal=huntForestAnimal;

  syncSettingsUI();
  rebuildBots(true);
})();
