function setWalk(on){
  if(on===walk)return;cancelGlide();walk=on;av.visible=on;held.clear();goal=null;
  if(on){over={dist,pitch,t:target.clone()};place(cellAt(target.x,target.z)??N*N/2+N/2);dist=6;pitch=.4;last=performance.now();requestAnimationFrame(tick)}
  else{dist=over.dist;pitch=over.pitch;target.copy(over.t)}
  draw();
}
function isInCaveAt(cell,y){
  const cav=cell!=null&&S.cav&&S.cav[cell];
  return !!(cav&&cav[1]>cav[0]&&cav[1]<S.h[cell]&&y<cav[1]*.4+.4-.12);
}
function step(x,z){
  if(typeof isInsideHouse==='function'&&isInsideHouse())return stepInsideHouse(x,z);
  const p=av.position,from=cellAt(p.x,p.z),to=cellAt(x,z);
  if(to==null)return false;
  if(to!==from){
    if(open(from)&&!open(to))return false;
    const fromInCave=isInCaveAt(from,p.y);
    const nextY=walkSurfY(x,z,p.y);
    if(fromInCave&&nextY>p.y+.85)return false;
    if(!fromInCave&&mode==='game'&&nextY>p.y+1.25)return false;
  }
  p.x=x;p.z=z;return true;
}
function tick(now){
  if(!walk)return;
  requestAnimationFrame(tick);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)),p=av.position;last=now;
  const has=(...k)=>k.some(v=>held.has(v))?1:0;
  const mm=window.mobMove;
  const f=clamp(has('w','arrowup')-has('s','arrowdown')+(mm?mm.f:0),-1,1);
  const r=clamp(has('d','arrowright')-has('a','arrowleft')+(mm?mm.r:0),-1,1);
  const turn=clamp(has('q')-has('e')+(mm?mm.turn:0),-1,1);
  const manualMag=Math.min(1,Math.hypot(f,r));
  let vx=r*Math.cos(yaw)-f*Math.sin(yaw),vz=-r*Math.sin(yaw)-f*Math.cos(yaw);
  if(manualMag>.04)goal=null;
  else if(goal){vx=goal[0]-p.x;vz=goal[1]-p.z;if(Math.hypot(vx,vz)<.1){goal=null;vx=vz=0}}
  const len=Math.hypot(vx,vz);
  yaw+=turn*dt*2;
  if(len>.02){
    const spd=manualMag>.04?3.5*manualMag:3.5;
    const s=spd*dt/len,a=step(p.x+vx*s,p.z),b=step(p.x,p.z+vz*s);
    if(!a&&!b)goal=null;
    av.rotation.y=Math.atan2(-vx,-vz);
  }
  const inH=typeof isInsideHouse==='function'&&isInsideHouse();
  const hFloorY=inH&&typeof getHouseFloorY==='function'?getHouseFloorY():.02;
  const i=inH?null:cellAt(p.x,p.z),dy=inH?(hFloorY-p.y):(i!=null?walkSurfY(p.x,p.z,p.y)-p.y:0);p.y+=dy*Math.min(1,dt*12);
  if(len>.02&&!inH&&typeof checkWalkPortal==='function')checkWalkPortal();
  if(len>.02||Math.abs(turn)>.01||Math.abs(dy)>.005)draw(mode==='game'&&typeof isGameLoopRunning==='function'&&isGameLoopRunning());
}
function draw(skipRender=false){
  if(!R)return;
  const inH=typeof isInsideHouse==='function'&&isInsideHouse();
  const showStoryLayers=mode==='story'&&!inH;
  pins.visible=showStoryLayers&&!playing;
  arcs.visible=showStoryLayers;
  lettersGroup.visible=showStoryLayers;
  cast.visible=showStoryLayers;
  trails.visible=showStoryLayers;
  relics.visible=showStoryLayers;
  routePreview.visible=showStoryLayers;
  placesGroup.visible=!inH;
  if(!inH)applyAtmosphere(false);
  if(walk)target.set(av.position.x,av.position.y+.52,av.position.z);
  const avCell=!inH&&walk?cellAt(av.position.x,av.position.z):null;
  const avCav=avCell!=null&&S.cav&&S.cav[avCell]&&S.cav[avCell][1]>S.cav[avCell][0]&&S.cav[avCell][1]<S.h[avCell]?S.cav[avCell]:null;
  const inCave=!!(avCav&&av.position.y<avCav[1]*.4+.4-.12);
  const effDist=inH?clamp(dist,3.2,8.5):(inCave?Math.min(dist,2.2):dist);
  const effPitch=inH?clamp(pitch,.25,1.15):pitch;
  cam.position.set(target.x+effDist*Math.cos(effPitch)*Math.sin(yaw),target.y+effDist*Math.sin(effPitch),target.z+effDist*Math.cos(effPitch)*Math.cos(yaw));
  if(inH){
    const hBaseY=typeof getHouseFloorY==='function'?getHouseFloorY():.02;
    cam.position.y=Math.max(cam.position.y,hBaseY+1.05);
    cam.lookAt(target);
    if(!skipRender)R.render(scene,cam);
    return;
  }
  const under=cellAt(cam.position.x,cam.position.z);
  if(inCave){
    const ceilY=avCav[1]*.4+.4;
    cam.position.y=clamp(cam.position.y,av.position.y+.18,ceilY-.12);
  }else if(walk&&under!=null){
    cam.position.y=Math.max(cam.position.y,surfY(cam.position.x,cam.position.z)+(S.o[under]&&S.o[under]!=='tree'&&S.o[under]!=='bush'&&S.o[under]!=='bridge'?2.4:.6));
  }
  cam.lookAt(target);
  skyDome.position.copy(cam.position);
  if(scene.fog){
    const baseD=scene.fog.userData?.baseD||.0014;
    scene.fog.density=walk?baseD*1.5:clamp(baseD*(48/Math.max(28,dist)),.00025,baseD*1.4);
  }
  sun.position.set(target.x+sunOffset[0],sunOffset[1],target.z+sunOffset[2]);
  if(renderMode==='rich'){
    sun.target.position.set(target.x,0,target.z);
    sun.target.updateMatrixWorld();
    const sr=clamp(dist*.9,20,96);
    sun.shadow.camera.left=-sr;sun.shadow.camera.right=sr;
    sun.shadow.camera.top=sr;sun.shadow.camera.bottom=-sr;
    sun.shadow.camera.updateProjectionMatrix();
  }
  refresh();
  const ps=walk?1:Math.max(1,dist/40);
  const cs=walk?.58:(dist<=22?.56:clamp(Math.pow(dist/22,.42)*.56,.56,3.1));
  const lblBoost=walk?1.45:(dist<=22?1.55:clamp(Math.pow(dist/22,.44)*1.55,1.55,6.8));
  pins.children.forEach(g=>g.scale.setScalar(ps));
  cast.children.forEach(g=>{
    g.scale.setScalar(cs);
    g.position.x=g.userData.x+g.userData.n*.55*cs;
    const sp=g.userData.label;
    if(sp)sp.scale.set((g.userData.lw||1.6)*lblBoost,(g.userData.lh||.44)*lblBoost,1);
  });
  relics.children.forEach(g=>g.scale.setScalar(cs));
  if(typeof scalePortals==='function')scalePortals();
  if(typeof scaleBots==='function')scaleBots();
  placesGroup.children.forEach(o=>{
    if(!o.isSprite)return;
    const u=o.userData||{},tier=u.tier||1;
    const visByZoom=showPlaceLabels&&(walk||(tier===1)||(tier===2&&dist<720)||(tier>=3&&dist<340)||u.isSelPlace);
    o.visible=visByZoom;
    if(!visByZoom)return;
    const baseS=walk?1:clamp(Math.pow(dist/22,.78),1.15,44);
    const tierMul=tier===1?1.24:tier===2?1.0:.86;
    const h=.66*baseS*tierMul,w=h*(o.material.userData?.aspect||4);
    o.scale.set(w,h,1);
    o.position.y=(u.y??0)+.95+h*.55;
  });
  if(!skipRender)R.render(scene,cam);
  placeNews();
}
let camGoal=null,camRaf=0;
function cancelGlide(){
  camGoal=null;
  if(camRaf){cancelAnimationFrame(camRaf);camRaf=0}
}
function glideTo(x,z,dur=620){
  if(walk)return;
  const tx=clamp(x,-N/2,N/2),tz=clamp(z,-N/2,N/2);
  if(Math.hypot(tx-target.x,tz-target.z)<.25){target.set(tx,0,tz);draw();return}
  cancelGlide();
  camGoal={x0:target.x,z0:target.z,x1:tx,z1:tz,t0:performance.now(),dur:Math.max(120,dur)};
  const stepCam=now=>{
    if(!camGoal)return;
    const u=clamp((now-camGoal.t0)/camGoal.dur,0,1);
    const e=1-(1-u)**3;
    target.x=camGoal.x0+(camGoal.x1-camGoal.x0)*e;
    target.z=camGoal.z0+(camGoal.z1-camGoal.z0)*e;
    draw();
    if(u<1)camRaf=requestAnimationFrame(stepCam);
    else{camGoal=null;camRaf=0}
  };
  camRaf=requestAnimationFrame(stepCam);
}
new ResizeObserver(()=>{if(!R)return;const w=view.clientWidth,h=view.clientHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}).observe(view);

/* etkileşim */
const ray=new THREE.Raycaster(),ptr=new Map();let stroke=null,pinch=0,panning=false,tap=null;
const tilt=d=>clamp(pitch+d,walk?-.45:.2,walk?1.2:1.5);
function pickHit(e){
  const r=view.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
  const {origin:o,direction:d}=ray.ray;
  const tMax=d.y<-.001?Math.max(2,(o.y+.4)/(-d.y)):45;
  const tStart=d.y<-.001?Math.max(0,(HMAX*.4+.6-o.y)/d.y):.12;
  let wasInAirCaveCell=-1;
  for(let t=tStart;t<=tMax;t+=.1){
    const rx=o.x+d.x*t,ry=o.y+d.y*t,rz=o.z+d.z*t;
    if(ry<-.2)break;
    const i=cellAt(rx,rz);
    if(i==null)continue;
    const topY=surfY(rx,rz);
    if(ry<=topY){
      const cav=S.cav&&S.cav[i];
      if(cav&&cav[1]>cav[0]&&cav[1]<S.h[i]){
        const fY=cav[0]*.4+.4,cY=cav[1]*.4+.4;
        if(ry>fY+.04&&ry<cY-.04){wasInAirCaveCell=i;continue}
        if(wasInAirCaveCell===i||isInCaveAt(i,o.y)){
          if(ry>=cY-.08)return {cell:i,x:rx,y:ry,z:rz,topY,face:'ceiling'};
          if(ry<=fY+.08)return {cell:i,x:rx,y:ry,z:rz,topY,face:'floor'};
        }
      }
      const face=ry<topY-.45?'side':'top';
      return {cell:i,x:rx,y:ry,z:rz,topY,face};
    }
    wasInAirCaveCell=-1;
  }
  return null;
}
function pick(e){const h=pickHit(e);return h?h.cell:null}
function snapshot(){hist.push(new Map());if(hist.length>40)hist.shift()}
function snapCell(before,j){
  if(before&&!before.has(j))before.set(j,[S.h[j],S.t[j],S.o[j],S.k[j]&&S.k[j].map(a=>[...a]),S.or&&S.or[j]]);
}
function clearFootprintAt(cell,before){
  const anchor=footprintAnchor(cell);
  if(anchor==null)return;
  const ancObj=S.o[anchor];
  const fp=houseFootprint(ancObj);
  const refTag='@:'+anchor;
  const cells=fp>1?(footprintCells(anchor,fp)||[anchor]):[anchor];
  const touched=new Set(cells);
  /* her ihtimale karşı çevredeki @:anchor artıklarını da temizle */
  const ax=anchor%N,az=Math.floor(anchor/N);
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
    const ux=ax+dx,uz=az+dz;
    if(ux<0||uz<0||ux>=N||uz>=N)continue;
    const ci=uz*N+ux;
    if(S.o[ci]===refTag)touched.add(ci);
  }
  touched.forEach(ci=>{
    snapCell(before,ci);
    const old=S.t[ci]*HS+S.h[ci],oldObj=S.o[ci]||0;
    delete S.o[ci];if(S.or)delete S.or[ci];
    if(oldObj){record(ci,old,oldObj);mark(ci)}
  });
}
function placeMultiTileHouse(center,objId,before){
  const fp=houseFootprint(objId);
  const cells=footprintCells(center,fp);
  if(!cells){
    if($('status'))$('status').textContent=`Bu ${fp}×${fp} yapı harita kenarına sığmıyor`;
    return false;
  }
  /* üzerine geldiği eski büyük yapıları temizle */
  cells.forEach(ci=>{
    if(S.o[ci]&&(isFootprintRef(S.o[ci])||houseFootprint(S.o[ci])>1))clearFootprintAt(ci,before);
  });
  const baseH=S.h[center];
  S.or=S.or||{};
  cells.forEach(ci=>{
    snapCell(before,ci);
    const old=S.t[ci]*HS+S.h[ci],oldObj=S.o[ci]||0;
    S.h[ci]=baseH;
    if(S.t[ci]===0)S.t[ci]=2;
    S.o[ci]=ci===center?objId:('@:'+center);
    delete S.or[ci];
    record(ci,old,oldObj);
    mark(ci);
  });
  return true;
}
function apply(i){
  if(i==null||stroke.has(i))return;stroke.add(i);
  const singleCell=isObjTool(tool)||tool==='rot';
  const r=singleCell?0:+$('brush').value,cx=i%N,cz=Math.floor(i/N),before=hist[hist.length-1];
  for(let z=Math.max(0,cz-r);z<=Math.min(N-1,cz+r);z++)for(let x=Math.max(0,cx-r);x<=Math.min(N-1,cx+r);x++){
    if((x-cx)**2+(z-cz)**2>r*r+r)continue;
    const j=z*N+x;
    const seen=before.has(j);
    snapCell(before,j);
    if(seen&&(tool==='up'||tool==='down'))continue;
    const old=S.t[j]*HS+S.h[j],oldObj=S.o[j]||0,oldRot=S.or&&S.or[j]!=null?S.or[j]:null;
    if(tool==='up')S.h[j]=Math.min(HMAX,S.h[j]+1);
    else if(tool==='down')S.h[j]=Math.max(0,S.h[j]-1);
    else if(tool==='rot'){
      const anc=footprintAnchor(j);
      if(anc!=null&&S.o[anc]){
        snapCell(before,anc);
        S.or=S.or||{};S.or[anc]=((S.or[anc]!=null?S.or[anc]:0)+1)&3;
        mark(anc);
      }
      continue;
    }
    else if(tool==='erase'){
      if(S.o[j]&&(isFootprintRef(S.o[j])||houseFootprint(S.o[j])>1)){clearFootprintAt(j,before);continue}
      delete S.o[j];if(S.or)delete S.or[j];
    }
    else if(isObjTool(tool)){
      const anc=footprintAnchor(j);
      if(anc!=null&&S.o[anc]===tool){
        snapCell(before,anc);
        S.or=S.or||{};S.or[anc]=((S.or[anc]!=null?S.or[anc]:0)+1)&3;
        mark(anc);
        continue;
      }
      if(houseFootprint(tool)>1){
        placeMultiTileHouse(j,tool,before);
        continue;
      }
      if(S.o[j]&&(isFootprintRef(S.o[j])||houseFootprint(S.o[j])>1))clearFootprintAt(j,before);
      S.or=S.or||{};S.o[j]=tool;delete S.or[j];
    }
    else S.t[j]=+tool.slice(1);
    const newRot=S.or&&S.or[j]!=null?S.or[j]:null;
    if(old!==S.t[j]*HS+S.h[j]||oldObj!==(S.o[j]||0)){record(j,old,oldObj);mark(j)}
    else if(oldRot!==newRot)mark(j);
  }
  build();
}
let downPt=null,rDownPt=null,hoverPinIdx=-1;
view.addEventListener('contextmenu',e=>{
  e.preventDefault();
  const moved=rDownPt&&Math.hypot(e.clientX-rDownPt[0],e.clientY-rDownPt[1])>=6;
  rDownPt=null;
  if(!moved&&mode==='mod'&&typeof handleModRightClick==='function')handleModRightClick(e);
});
function findPinAt(clientX,clientY){
  if(!R||walk||playing||mode!=='story'||!pins.visible||!pins.children.length)return null;
  const r=view.getBoundingClientRect();
  const mx=clientX-r.left,my=clientY-r.top;
  let best=null,bestD=22;
  pins.children.forEach(g=>{
    const u=g.userData;if(!u||u.evIndex==null)return;
    const s=g.scale.y||1;
    const v=new THREE.Vector3(u.x,u.y+u.head*s,u.z).project(cam);
    if(v.z>=1)return;
    const sx=(v.x+1)/2*r.width,sy=(1-v.y)/2*r.height;
    const d=Math.hypot(sx-mx,sy-my);
    if(d<bestD){bestD=d;best={evIndex:u.evIndex,sx,sy}}
  });
  return best;
}
function hidePinTip(){
  hoverPinIdx=-1;
  if($('pinTip'))$('pinTip').hidden=true;
  if(tool==='look'&&!walk)view.style.cursor='';
}
function updatePinTip(e){
  const tip=$('pinTip');if(!tip)return;
  if(walk||ptr.size||!ready){hidePinTip();return}
  const hit=findPinAt(e.clientX,e.clientY);
  if(!hit){
    const pHit=typeof findPortalAt==='function'?findPortalAt(e.clientX,e.clientY):null;
    if(!pHit){hidePinTip();return}
    view.style.cursor=pHit.isOpen?'pointer':'';
    tip.textContent='';
    const b=document.createElement('b');
    b.textContent='⚡ '+pHit.portal.name;
    const sub=pHit.isOpen?`→ ${pHit.destName} (geçmek için tıkla)`:`🔒 Gün ${pHit.portal.openDay} itibarıyla açılır`;
    tip.append(b,sub);
    tip.hidden=false;
    const w=view.clientWidth,h=view.clientHeight,bw=tip.offsetWidth,bh=tip.offsetHeight;
    tip.style.left=clamp(pHit.sx-bw/2,4,Math.max(4,w-bw-4))+'px';
    tip.style.top=clamp(pHit.sy-bh-14,4,Math.max(4,h-bh-4))+'px';
    return;
  }
  const ev=S.events[hit.evIndex];
  if(!ev){hidePinTip();return}
  hoverPinIdx=hit.evIndex;
  view.style.cursor='pointer';
  const inCnt=S.events.filter(x=>vis(x)&&(x.causes||[]).includes(ev.id)).length;
  const outCnt=(ev.causes||[]).filter(id=>S.events.some(x=>x.id===id&&vis(x))).length;
  tip.textContent='';
  const b=document.createElement('b');
  b.textContent=(ev.order?'#'+ev.order+' ':'')+(ev.title||'Adsız olay');
  const meta=[fmtDay(ev.day||1)+(ev.when?', '+ev.when:'')+(ev.plot?' · '+ev.plot:'')];
  if(inCnt||outCnt)meta.push(`← ${inCnt} tetikleyen · → ${outCnt} sonuç`);
  tip.append(b,meta.join('\n'));
  tip.hidden=false;
  const w=view.clientWidth,h=view.clientHeight,bw=tip.offsetWidth,bh=tip.offsetHeight;
  tip.style.left=clamp(hit.sx-bw/2,4,Math.max(4,w-bw-4))+'px';
  tip.style.top=clamp(hit.sy-bh-14,4,Math.max(4,h-bh-4))+'px';
}
view.addEventListener('pointerleave',hidePinTip);
view.addEventListener('pointerdown',e=>{
  hidePinTip();
  downPt=e.button===0?[e.clientX,e.clientY]:null;
  rDownPt=e.button===2?[e.clientX,e.clientY]:null;
  view.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size>1){stroke=null;pinch=0;tap=null;downPt=null;return}
  tap=walk&&e.button===0&&!pinning?[e.clientX,e.clientY]:null;
  panning=e.button===1||(e.button===0&&!e.shiftKey&&tool==='look');
  if(walk)panning=false;
  if(e.button!==0||e.shiftKey||!ready)return;
  if((pinning==='portalFrom'||pinning==='portalTo')&&typeof handlePortalCellPick==='function'){handlePortalCellPick(pick(e));return}
  if(pinning==='event'){const i=pick(e);if(i!=null){const hitPl=S.places.find(p=>p.cell===i);S.events[sel].worldId=S.activeWorld;S.events[sel].placeId=hitPl?hitPl.id:'';S.events[sel].cell=i;pinning=false;story();build();save('story');$('dlg').showModal()}return}
  if(pinning==='route'){
    const i=pick(e);
    if(i!=null&&S.events[sel]){
      const ev=S.events[sel];
      ev.route=Array.isArray(ev.route)?ev.route:[];
      if(ev.route[ev.route.length-1]!==i)ev.route.push(i);
      build();save('story');
      $('status').textContent=`Rota noktası #${ev.route.length} eklendi — yeni nokta tıkla veya Enter / Bitir'e bas`;
    }
    return;
  }
  if(tool==='char'){const i=pick(e);if(i!=null)placeChar(i);return}
  if(tool==='item'){const i=pick(e);if(i!=null)placeItem(i);return}
  if(tool==='place'){const i=pick(e);if(i!=null)placeSpot(i);return}
  if(tool!=='look'&&tool!=='walk'){stop();snapshot();stroke=new Set();apply(pick(e))}
});
view.addEventListener('pointermove',e=>{
  const p=ptr.get(e.pointerId);
  if(!p){updatePinTip(e);return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size>1){
    const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(pinch)zoom(pinch/d);pinch=d;yaw-=dx*.003;pitch=tilt(dy*.003);draw();return;
  }
  if(stroke){apply(pick(e));return}
  if(panning)pan(dx,dy);
  else{cancelGlide();if(playing)manualOrbitHold=true;yaw-=dx*.006;pitch=tilt(dy*.006);draw()}
});
function pan(dx,dy){
  cancelGlide();
  const k=dist*.0017;
  target.x=clamp(target.x-(dx*Math.cos(yaw)+dy*Math.sin(yaw))*k,-N/2,N/2);
  target.z=clamp(target.z-(-dx*Math.sin(yaw)+dy*Math.cos(yaw))*k,-N/2,N/2);
  draw();
}
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(ready)openSearch();return}
  if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();
  if((k==='escape'||k==='enter')&&pinning){
    e.preventDefault();
    const wasPt=pinning==='portalFrom'||pinning==='portalTo';
    pinning=false;
    if(wasPt){if($('worldDlg')&&!$('worldDlg').open)$('worldDlg').showModal();return}
    story();build();$('dlg').showModal();return;
  }
  if(k==='escape'&&playing){e.preventDefault();stop();return}
  if(mode==='game'){
    const inH=typeof isInsideHouse==='function'&&isInsideHouse();
    if(k==='escape'&&inH){e.preventDefault();exitHouse();return}
    if(k==='e'&&!e.repeat&&typeof isHouseInteractReady==='function'&&isHouseInteractReady()){e.preventDefault();triggerHouseInteract();return}
    if(inH){
      if((k===' '||k==='f')&&typeof triggerHouseInteract==='function'){e.preventDefault();triggerHouseInteract();return}
    }else{
      if(k>='1'&&k<='8'&&typeof selectGameToolIdx==='function'){e.preventDefault();selectGameToolIdx(Number(k)-1);return}
      if((k===' '||k==='f')&&typeof triggerGameAction==='function'){e.preventDefault();triggerGameAction();return}
    }
  }
  if(mode==='mod'&&typeof handleModKeydown==='function'&&handleModKeydown(k,e))return;
  if(k===' '&&mode==='story'){e.preventDefault();$('play').click();return}
  if((k==='['||k===']')&&mode==='story'){
    const list=orderedEvents().filter(x=>vis(x.e));
    if(!list.length)return;
    const idx=list.findIndex(x=>x.n===sel);
    const next=k==='['?list[Math.max(0,(idx<0?0:idx)-1)]:list[Math.min(list.length-1,(idx<0?-1:idx)+1)];
    if(next){
      sel=next.n;pinning=false;stop();seek(next.e.day||1,{camDur:480});
      const nc=eventCell(next.e);if(nc!=null&&walk)place(nc);
      story();build();
    }
    e.preventDefault();return;
  }
  if(walk){if(/^(w|a|s|d|q|e|arrow.+)$/.test(k)){held.add(k);e.preventDefault()}return}
  const m={w:[0,30],arrowup:[0,30],s:[0,-30],arrowdown:[0,-30],a:[30,0],arrowleft:[30,0],d:[-30,0],arrowright:[-30,0]}[k];
  if(m)pan(...m);
  else if(k==='q'||k==='e'){yaw+=k==='q'?.12:-.12;draw()}
  else return;
  e.preventDefault();
});
addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
addEventListener('blur',()=>held.clear());
const end=e=>{
  if(walk&&tap&&e.type==='pointerup'&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<8){
    const handled=mode==='game'&&typeof handleGameTap==='function'&&handleGameTap(e);
    if(!handled){const i=pick(e);if(i!=null)goal=pos(i)}
  }
  else if(!walk&&tool==='look'&&!pinning&&downPt&&e.type==='pointerup'&&Math.hypot(e.clientX-downPt[0],e.clientY-downPt[1])<6){
    if(mode==='mod'&&typeof handleModMapClick==='function'){
      if(e.button===0)handleModMapClick(e);
    }else{
      const hit=findPinAt(e.clientX,e.clientY);
      if(hit!=null&&S.events[hit.evIndex]){
        const ev=S.events[hit.evIndex];
        sel=hit.evIndex;stop();seek(ev.day||1,{camDur:480});story();build();
      }else if(typeof findPortalAt==='function'){
        const pHit=findPortalAt(e.clientX,e.clientY);
        if(pHit&&pHit.isOpen)enterPortal(pHit.portal,pHit.dir);
      }
    }
  }
  downPt=null;tap=null;ptr.delete(e.pointerId);pinch=0;if(stroke){stroke=null;timeUI();save('map');if(typeof rebuildBots==='function'){rebuildBots();draw()}}};
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
let zoomRaf=0,wheelMul=1;
function zoom(f){
  dist=clamp(dist*f,walk?3:8,walk?14:Math.max(90,N*1.8));
  draw();
}
view.addEventListener('wheel',e=>{
  e.preventDefault();
  if(playing)manualZoomHold=true;
  const dy=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*120:e.deltaY;
  const step=clamp(dy,-120,120)/100;
  wheelMul*=Math.pow(1.12,step);
  if(!zoomRaf){
    zoomRaf=requestAnimationFrame(()=>{
      zoomRaf=0;
      const f=wheelMul;
      wheelMul=1;
      zoom(f);
    });
  }
},{passive:false});

const toolBtns=[];
function makeToolBtn([id,name,color],host){
  const b=document.createElement('button');b.textContent=name;b.dataset.tool=id;
  if(color){const s=document.createElement('i');s.style.background=color;b.prepend(s)}
  b.onclick=()=>selectTool(id);
  host.appendChild(b);
  toolBtns.push(b);
}
let mapSubTab='paint';
function setMapSubTab(tab){
  mapSubTab=tab==='obj'?'obj':'paint';
  const isPaint=mapSubTab==='paint';
  if($('mapPaintTools'))$('mapPaintTools').hidden=!isPaint;
  if($('mapObjTools'))$('mapObjTools').hidden=isPaint;
  if($('brush'))$('brush').hidden=!isPaint;
  if($('mapTabPaint')){$('mapTabPaint').classList.toggle('on',isPaint);$('mapTabPaint').setAttribute('aria-pressed',isPaint)}
  if($('mapTabObj')){$('mapTabObj').classList.toggle('on',!isPaint);$('mapTabObj').setAttribute('aria-pressed',!isPaint)}
  if(isPaint&&(MAP_OBJ_IDS.has(tool)||customObjById(tool)||houseById(tool)))selectTool('look');
  if(!isPaint&&MAP_PAINT_IDS.has(tool))selectTool('look');
}
if($('mapTabPaint'))$('mapTabPaint').onclick=()=>setMapSubTab('paint');
if($('mapTabObj'))$('mapTabObj').onclick=()=>setMapSubTab('obj');
function rebuildMapObjTools(sync=true){
  const host=$('mapObjTools');if(!host)return;
  for(let i=toolBtns.length-1;i>=0;i--)if(host.contains(toolBtns[i]))toolBtns.splice(i,1);
  host.textContent='';
  MAP_OBJ_TOOLS.forEach(t=>makeToolBtn(t,host));
  (S.customObjs||[]).forEach(co=>{
    const col=co.parts?.[0]?.c||'#a8324a';
    makeToolBtn([co.id,(co.smart?'⚡ ':'')+co.name,col],host);
  });
  (S.houses||[]).forEach(hs=>{
    const fp=hs.footprint||1,isC=hs.style?.roofType==='castle'||fp>=3;
    makeToolBtn([hs.id,`${isC?'🏰':'🏠'} ${fp>1?`[${fp}×${fp}] `:''}${hs.name}`,hs.style?.extRoof||'#7a3b2e'],host);
  });
  const libBtn=document.createElement('button');
  libBtn.id='openObjLibBtn';
  libBtn.type='button';
  libBtn.textContent='📚 Nesne kütüphanesi';
  libBtn.title='Hazır 3D nesne kütüphanesini aç ve haritada kullan';
  libBtn.onclick=()=>{if(typeof openObjLibrary==='function')openObjLibrary()};
  host.appendChild(libBtn);
  const smartBtn=document.createElement('button');
  smartBtn.id='openSmartLibBtn';
  smartBtn.type='button';
  smartBtn.textContent='⚡ Akıllı kütüphane';
  smartBtn.title='Hareketli ve etkileşimli akıllı 3D nesne kütüphanesini aç';
  smartBtn.onclick=()=>{if(typeof openSmartLibrary==='function')openSmartLibrary()};
  host.appendChild(smartBtn);
  const btn=document.createElement('button');
  btn.id='openObjDesignerBtn';
  btn.type='button';
  btn.textContent='✦ Nesne tasarla';
  btn.title='Kendi 3D harita nesneni tasarla veya düzenle';
  btn.onclick=()=>{if(typeof openObjDesigner==='function')openObjDesigner()};
  host.appendChild(btn);
  const hBtn=document.createElement('button');
  hBtn.id='openHouseDesignerBtn';
  hBtn.type='button';
  hBtn.textContent='🏰 Ev / Kale tasarla';
  hBtn.title='İçine girilebilen 3D Orta Çağ evi veya çoklu kare kale tasarla';
  hBtn.onclick=()=>{if(typeof openHouseDesigner==='function')openHouseDesigner()};
  host.appendChild(hBtn);
  if(sync)syncToolUI();
}
NAV_TOOLS.forEach(t=>makeToolBtn(t,$('mapNav')));
MAP_PAINT_TOOLS.forEach(t=>makeToolBtn(t,$('mapPaintTools')));
rebuildMapObjTools(false);
NAV_TOOLS.forEach(t=>makeToolBtn(t,$('storyNav')));
STORY_TOOLS.forEach(t=>makeToolBtn(t,$('storyTools')));
setMapSubTab('paint');
function syncToolUI(){
  toolBtns.forEach(b=>b.classList.toggle('on',b.dataset.tool===tool));
  $('chars').hidden=playing||mode!=='story'||tool!=='char';
  $('itemsBar').hidden=playing||mode!=='story'||tool!=='item';
  $('placesBar').hidden=playing||mode!=='story'||tool!=='place';
}
let gameHdrOpen=false,modHdrOpen=true;
function syncPlayChrome(){
  document.body.classList.toggle('playing',playing);
  const isMap=mode==='map',isPng=mode==='png',isStory=mode==='story',isGame=mode==='game',isMod=mode==='mod';
  const hdr=document.querySelector('header');
  if(hdr)hdr.hidden=playing||(isGame&&!gameHdrOpen)||(isMod&&!modHdrOpen);
  const notch=$('gameMenuNotch');
  if(notch){
    notch.hidden=playing||(!isGame&&!isMod);
    const isOpen=isGame?gameHdrOpen:modHdrOpen;
    notch.textContent=isOpen?(isMod?'▴ Gizle':'▴ Menü'):'▾ Menü';
    notch.setAttribute('aria-expanded',isOpen);
  }
  $('mapDock').hidden=playing||!isMap;
  if($('pngDock'))$('pngDock').hidden=playing||!isPng;
  if($('modDock'))$('modDock').hidden=playing||!isMod||!modHdrOpen;
  $('storyDock').hidden=playing||!isStory;
  if($('line'))$('line').hidden=playing;
  for(const id of ['dayText','maxDay','speed','autoCamBtn','cinePlayBtn']){
    if($(id))$(id).hidden=playing;
  }
  if(playing)hidePinTip();
  if(typeof pins!=='undefined')pins.visible=isStory&&!playing;
  syncToolUI();
}
if($('gameMenuNotch')){
  $('gameMenuNotch').addEventListener('pointerdown',e=>e.stopPropagation());
  $('gameMenuNotch').onclick=()=>{
    if(mode==='mod')modHdrOpen=!modHdrOpen;
    else gameHdrOpen=!gameHdrOpen;
    syncPlayChrome();
  };
}
function selectTool(id){
  tool=id;pinning=false;setWalk(id==='walk');
  syncToolUI();
  story();
}
function setMode(next){
  const prevMode=mode;
  mode=(next==='map'||next==='png'||next==='game'||next==='mod')?next:'story';
  try{localStorage.setItem('harita_mode',mode)}catch(e){}
  const isMap=mode==='map',isPng=mode==='png',isStory=mode==='story',isGame=mode==='game',isMod=mode==='mod';
  if(prevMode==='game'&&!isGame&&typeof exitGameMode==='function')exitGameMode();
  if(prevMode==='mod'&&!isMod&&typeof exitModMode==='function')exitModMode();
  if(!isStory){
    if(playing)stop();
    if($('news'))$('news').hidden=true;
    hidePinTip();
  }else{
    showNews();
  }
  $('story').hidden=!isStory;
  $('modeMap').classList.toggle('on',isMap);
  $('modeMap').setAttribute('aria-pressed',isMap);
  if($('modePng')){$('modePng').classList.toggle('on',isPng);$('modePng').setAttribute('aria-pressed',isPng)}
  $('modeStory').classList.toggle('on',isStory);
  $('modeStory').setAttribute('aria-pressed',isStory);
  if($('modeGame')){$('modeGame').classList.toggle('on',isGame);$('modeGame').setAttribute('aria-pressed',isGame)}
  if($('modeMod')){$('modeMod').classList.toggle('on',isMod);$('modeMod').setAttribute('aria-pressed',isMod)}
  if(!isStory&&STORY_TOOL_IDS.has(tool)){tool='look';pinning=false}
  if(!isMap&&(MAP_TOOL_IDS.has(tool)||customObjById(tool)||houseById(tool))){tool='look';pinning=false}
  if(isGame){
    gameHdrOpen=false;
    pinning=false;
    setWalk(true);
    if(typeof enterGameMode==='function')enterGameMode();
  }else if(isMod){
    gameHdrOpen=false;
    modHdrOpen=true;
    pinning=false;
    tool='look';
    setWalk(false);
    if(typeof enterModMode==='function')enterModMode();
  }else{
    gameHdrOpen=false;
    if(prevMode==='game'&&tool!=='walk')setWalk(false);
  }
  syncPlayChrome();
  if(typeof HaritaNet!=='undefined'&&HaritaNet.notifyModeChange)HaritaNet.notifyModeChange(mode);
  draw();
}
$('modeMap').onclick=()=>setMode('map');
if($('modePng'))$('modePng').onclick=()=>{if($('loadDlg')?.open)$('loadDlg').close();setMode('png')};
if($('pngCloseBtn'))$('pngCloseBtn').onclick=()=>setMode('map');
$('modeStory').onclick=()=>setMode('story');
if($('modeGame'))$('modeGame').onclick=()=>setMode('game');
if($('modeMod'))$('modeMod').onclick=()=>setMode('mod');
$('mapDayBtn').onclick=()=>setMode('story');
$('undo').onclick=()=>{if(!ready||!hist.length)return;for(const [j,[h,t,o,k,rot]] of hist.pop()){if(k)S.k[j]=k;else delete S.k[j];S.or=S.or||{};if(rot!=null)S.or[j]=rot;else delete S.or[j];const e=k&&at(j,S.day);put(j,e?e[1]:t*HS+h,e?e[2]:o||0);mark(j)}timeUI();build();save('map')};

