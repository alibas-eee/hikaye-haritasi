const pathCache=new Map();
function pathTerrainCost(i,via){
  const ti=S.t[i];
  if(via==='ship'){
    if(ti!==0)return 1e6;
    const x=i%N,z=Math.floor(i/N);
    const nearShore=(x>0&&S.t[i-1]!==0)||(x<N-1&&S.t[i+1]!==0)||(z>0&&S.t[i-N]!==0)||(z<N-1&&S.t[i+N]!==0);
    return nearShore?1.32:.86;
  }
  if(via==='plane'||via==='fly')return 1;
  if(ti===0)return 1e6;
  if(ti===8)return .55;
  if(ti===7)return .62;
  if(ti===2||ti===1||ti===6)return 1.0;
  if(ti===3)return 1.3;
  if(ti===4)return via==='cart'?3.8:1.95;
  if(ti===5)return via==='cart'?4.5:2.3;
  return 1.15;
}
function blockTerrainCost(sx,sz,step,via){
  const x0=sx*step,z0=sz*step;
  if(step<=1)return pathTerrainCost(Math.min(N-1,z0)*N+Math.min(N-1,x0),via);
  const x1=Math.min(N-1,x0+step-1),z1=Math.min(N-1,z0+step-1);
  const xm=Math.min(N-1,x0+(step>>1)),zm=Math.min(N-1,z0+(step>>1));
  const samples=[
    zm*N+xm,
    z0*N+x0,z0*N+x1,z1*N+x0,z1*N+x1,
    z0*N+xm,z1*N+xm,zm*N+x0,zm*N+x1
  ];
  let best=1e6,sum=0,ok=0;
  for(let k=0;k<samples.length;k++){
    const c=pathTerrainCost(samples[k],via);
    if(c<1e5){ok++;sum+=c;if(c<best)best=c}
  }
  if(!ok)return 1e6;
  return best*.65+(sum/ok)*.35;
}
function findTerrainPath(c1,c2,via='foot'){
  via=normVia(via);
  const [x1,z1]=pos(c1),[x2,z2]=pos(c2);
  if(via==='plane'||c1===c2)return [[x1,z1],[x2,z2]];
  const ix1=c1%N,iz1=Math.floor(c1/N),ix2=c2%N,iz2=Math.floor(c2/N);
  const span=Math.max(Math.abs(ix2-ix1),Math.abs(iz2-iz1));
  const step=span>180?Math.ceil(span/150):1;
  const gx1=Math.floor(ix1/step),gz1=Math.floor(iz1/step);
  const gx2=Math.floor(ix2/step),gz2=Math.floor(iz2/step);
  if(gx1===gx2&&gz1===gz2)return [[x1,z1],[x2,z2]];
  const W=Math.ceil(N/step);
  const pad=Math.max(36,Math.round(span/step*.85));
  const minX=Math.max(0,Math.min(gx1,gx2)-pad),maxX=Math.min(W-1,Math.max(gx1,gx2)+pad);
  const minZ=Math.max(0,Math.min(gz1,gz2)-pad),maxZ=Math.min(W-1,Math.max(gz1,gz2)+pad);
  const bw=maxX-minX+1,bh=maxZ-minZ+1,tot=bw*bh;
  if(tot>65000)return [[x1,z1],[x2,z2]];
  const start=(gz1-minZ)*bw+(gx1-minX),goal=(gz2-minZ)*bw+(gx2-minX);
  const gScore=new Float32Array(tot);gScore.fill(1e12);
  const parent=new Int32Array(tot);parent.fill(-1);
  const closed=new Uint8Array(tot);
  const cellCost=new Float32Array(tot);
  for(let rz=0;rz<bh;rz++)for(let rx=0;rx<bw;rx++){
    cellCost[rz*bw+rx]=blockTerrainCost(minX+rx,minZ+rz,step,via);
  }
  cellCost[start]=1;cellCost[goal]=1;
  gScore[start]=0;
  const openIdx=[start],openF=[Math.hypot(gx2-gx1,gz2-gz1)*1.05];
  const push=(idx,f)=>{
    openIdx.push(idx);openF.push(f);
    let k=openIdx.length-1;
    while(k>0){
      const p=(k-1)>>1;
      if(openF[p]<=f)break;
      openIdx[k]=openIdx[p];openF[k]=openF[p];k=p;
    }
    openIdx[k]=idx;openF[k]=f;
  };
  const pop=()=>{
    const top=openIdx[0];
    const li=openIdx.pop(),lf=openF.pop();
    if(openIdx.length){
      let k=0,len=openIdx.length;
      while(true){
        let l=k*2+1,r=l+1,m=k;
        if(l<len&&openF[l]<openF[m])m=l;
        if(r<len&&openF[r]<openF[m])m=r;
        if(m===k)break;
        openIdx[k]=openIdx[m];openF[k]=openF[m];k=m;
      }
      openIdx[k]=li;openF[k]=lf;
    }
    return top;
  };
  const dirs=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.414],[1,-1,1.414],[-1,1,1.414],[1,1,1.414]];
  let found=false,guard=0;
  while(openIdx.length&&guard++<90000){
    const cur=pop();
    if(cur===goal){found=true;break}
    if(closed[cur])continue;
    closed[cur]=1;
    const cx=cur%bw,cz=Math.floor(cur/bw),cg=gScore[cur];
    for(let d=0;d<8;d++){
      const nx=cx+dirs[d][0],nz=cz+dirs[d][1];
      if(nx<0||nz<0||nx>=bw||nz>=bh)continue;
      const ni=nz*bw+nx;
      if(closed[ni])continue;
      const cCost=cellCost[ni];
      if(cCost>=1e5)continue;
      if(d>=4&&(cellCost[cz*bw+nx]>=1e5||cellCost[nz*bw+cx]>=1e5))continue;
      const ng=cg+dirs[d][2]*cCost;
      if(ng<gScore[ni]){
        gScore[ni]=ng;
        parent[ni]=cur;
        const hx=(minX+nx)-gx2,hz=(minZ+nz)-gz2;
        push(ni,ng+Math.hypot(hx,hz)*1.05);
      }
    }
  }
  if(!found)return [[x1,z1],[x2,z2]];
  const gridNodes=[];
  let cur=goal;
  while(cur!==-1){
    gridNodes.push([cur%bw,Math.floor(cur/bw)]);
    cur=parent[cur];
  }
  gridNodes.reverse();
  // Line-of-sight string-pulling to eliminate unnecessary grid zig-zags
  const canWalkLine=(a,b)=>{
    let x0=a[0],y0=a[1],x1=b[0],y1=b[1];
    const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0);
    const sx=x0<x1?1:-1,sy=y0<y1?1:-1;
    let err=dx-dy,maxC=0;
    while(true){
      const c=cellCost[y0*bw+x0];
      if(c>=1e5)return false;
      if(c>maxC)maxC=c;
      if(x0===x1&&y0===y1)break;
      const e2=2*err;
      if(e2>-dy){err-=dy;x0+=sx}
      if(e2<dx){err+=dx;y0+=sy}
    }
    return maxC<=2.6;
  };
  let culled=gridNodes;
  if(gridNodes.length>2){
    culled=[gridNodes[0]];
    let anchor=0;
    while(anchor<gridNodes.length-1){
      let far=gridNodes.length-1;
      while(far>anchor+1&&!canWalkLine(gridNodes[anchor],gridNodes[far]))far--;
      culled.push(gridNodes[far]);
      anchor=far;
    }
  }
  const raw=culled.map(([rx,rz])=>[
    Math.min(N-1,(minX+rx)*step+step*.5)-N/2,
    Math.min(N-1,(minZ+rz)*step+step*.5)-N/2
  ]);
  raw[0]=[x1,z1];raw[raw.length-1]=[x2,z2];
  // Chaikin corner-smoothing pass for organic coastline / road curves
  let pts=raw;
  if(pts.length>2){
    const sm=[pts[0]];
    for(let i=0;i<pts.length-1;i++){
      const p0=pts[i],p1=pts[i+1];
      if(i>0)sm.push([p0[0]*.75+p1[0]*.25,p0[1]*.75+p1[1]*.25]);
      if(i<pts.length-2)sm.push([p0[0]*.25+p1[0]*.75,p0[1]*.25+p1[1]*.75]);
    }
    sm.push(pts[pts.length-1]);
    pts=sm;
  }
  return pts;
}
function legPath(c1,c2,via='foot',waypoints=[]){
  via=normVia(via);
  const wps=Array.isArray(waypoints)?waypoints.filter(c=>c!=null&&c>=0&&c<N*N):[];
  const key=`${N}|${S.mapAt||0}|${c1}|${c2}|${via}|${wps.join(',')}`;
  if(pathCache.has(key))return pathCache.get(key);
  const nodes=[c1,...wps,c2];
  let pts=[];
  for(let i=0;i<nodes.length-1;i++){
    const segPts=findTerrainPath(nodes[i],nodes[i+1],via);
    if(i>0)segPts.shift();
    pts.push(...segPts);
  }
  if(pts.length<2)pts=[pos(c1),pos(c2)];
  const cum=[0];
  let total=0;
  for(let i=1;i<pts.length;i++){
    total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    cum.push(total);
  }
  const out={pts,cum,dist:total};
  if(pathCache.size>400)pathCache.clear();
  pathCache.set(key,out);
  return out;
}
function sampleLeg(leg,f){
  const {pts,cum,dist}=leg;
  if(!pts.length)return [0,0,0];
  if(pts.length===1||dist<.001){
    const p=pts[0];return [p[0],p[1],0];
  }
  const targetD=clamp(f,0,1)*dist;
  let i=1;
  while(i<cum.length-1&&cum[i]<targetD)i++;
  const d0=cum[i-1],d1=cum[i],segLen=Math.max(1e-6,d1-d0);
  const u=clamp((targetD-d0)/segLen,0,1);
  const a=pts[i-1],b=pts[i];
  const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;
  const heading=Math.atan2(b[0]-a[0],b[1]-a[1]);
  return [x,z,heading];
}
function legTiming(d1,cell1,d2,cell2,via='foot',waypoints=[]){
  const gap=Math.max(0,d2-d1);
  if(gap<=0||cell1==null||cell2==null)return {departDay:d2,travelDays:0,dist:0,path:null};
  const path=legPath(cell1,cell2,via,waypoints);
  const dist=path.dist;
  if(dist<.01)return {departDay:d2,travelDays:0,dist:0,path};
  const scale=Math.max(.25,N/1024);
  const speed=(VIA_MAX[normVia(via)]||25)*scale;
  const rawDays=dist/speed;
  const travelDays=Math.min(gap,Math.max(.25,rawDays));
  return {departDay:d2-travelDays,travelDays,dist,path};
}
function speedCfg(){
  const v=String($('speed').value);
  if(v==='2')return {secPerDay:1.1,travelMin:.8,travelMax:5.5,idleBase:.65,idleMax:.95,hold:1.35};
  if(v==='30')return {secPerDay:1/3,travelMin:.3,travelMax:2.2,idleBase:.25,idleMax:.38,hold:.6};
  return {secPerDay:2/3,travelMin:.45,travelMax:3.6,idleBase:.45,idleMax:.65,hold:1.0};
}
function planSegment(dStart,dEnd){
  const departs=[];
  S.characters.forEach(c=>{
    const stops=stopsFor(c);
    for(let i=0;i<stops.length-1;i++){
      const [d1,s1]=stops[i],[d2,s2]=stops[i+1];
      if(d1<dEnd&&d2>=dEnd){
        const w1=s1.worldId||defaultWorldId(S),w2=s2.worldId||defaultWorldId(S);
        if(w1!==w2){
          const gap=Math.max(0,d2-d1);
          const travDays=Math.min(gap,Math.max(1,gap*.6));
          departs.push(clamp(d2-travDays,dStart,dEnd));
        }else{
          const leg=legTiming(d1,s1.cell,d2,s2.cell,s2.via);
          if(leg.travelDays>0&&leg.departDay<dEnd){
            departs.push(clamp(leg.departDay,dStart,dEnd));
          }
        }
      }
    }
  });
  const departDay=departs.length?Math.min(...departs):dEnd;
  const idleDays=Math.max(0,departDay-dStart);
  const travelDays=Math.max(0,dEnd-departDay);
  return {dStart,departDay,dEnd,idleDays,travelDays};
}
function idleDuration(idleDays){
  if(idleDays<=.001)return 0;
  const cfg=speedCfg();
  return Math.min(cfg.idleMax,cfg.idleBase*(.35+.14*Math.log2(idleDays+1)));
}
function travelDuration(travelDays){
  if(travelDays<=.001)return 0;
  const cfg=speedCfg();
  return clamp(travelDays*cfg.secPerDay,cfg.travelMin,cfg.travelMax);
}
let autoPlayCam=true,manualZoomHold=false,manualOrbitHold=false,playDesiredYaw=null,playDesiredPitch=null;
try{if(localStorage.getItem('harita_autocam')==='0')autoPlayCam=false}catch(e){}
function syncAutoCamUI(){
  const b=$('autoCamBtn');if(!b)return;
  b.classList.toggle('on',autoPlayCam);
  b.setAttribute('aria-pressed',autoPlayCam);
}
if($('autoCamBtn'))$('autoCamBtn').onclick=()=>{
  autoPlayCam=!autoPlayCam;
  manualZoomHold=false;
  try{localStorage.setItem('harita_autocam',autoPlayCam?'1':'0')}catch(e){}
  syncAutoCamUI();
};
syncAutoCamUI();

function eventPosOnDay(d){
  const ev=S.events.find(e=>vis(e)&&Math.round(e.day||1)===Math.round(d)&&eventCell(e)!=null);
  const ec=eventCell(ev);
  return ec!=null?pos(ec):null;
}
const normAngle=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a};
function charApproachYaw(c,day){
  if(!c)return null;
  const p=spot(c,day);
  if(p&&(p[4]||0)>0&&(p[4]||0)<1){
    // Character is actively moving: heading is travel direction, so +PI is behind them (direction they came from)
    return normAngle((p[3]||0)+Math.PI+.28);
  }
  const k=stopsFor(c);
  if(k.length>=2){
    let idx=k.findIndex(x=>x[0]>=Math.round(day));
    if(idx<0)idx=k.length-1;
    if(idx===0&&k.length>1)idx=1;
    if(idx>0){
      const [d1,s1]=k[idx-1],[d2,s2]=k[idx];
      const leg=legTiming(d1,s1.cell,d2,s2.cell,s2.via,s2.route);
      if(leg.path&&leg.path.pts.length>=2){
        const f=phaseHint=>phaseHint==='depart'?.08:.92;
        const [,,hdg]=sampleLeg(leg.path,Math.round(day)<d2?f('depart'):f('arrive'));
        return normAngle(hdg+Math.PI+.28);
      }
      const [x1,z1]=pos(s1.cell),[x2,z2]=pos(s2.cell);
      if(Math.hypot(x2-x1,z2-z1)>.1){
        return normAngle(Math.atan2(x2-x1,z2-z1)+Math.PI+.28);
      }
    }
  }
  return null;
}
function playCameraFraming(day,targetDay,phase,dt){
  const closeDist=clamp(Math.round(N*.055),22,36);
  const maxAutoDist=Math.max(110,N*1.35);
  const dRound=Math.round(targetDay);
  const targetEvs=S.events.filter(e=>vis(e)&&Math.round(e.day||1)===dRound);
  const evWhoIds=[...new Set(targetEvs.flatMap(e=>e.who||[]))];

  // Prefer POV character if specified on the event, then user filter, then first participant
  const povId=targetEvs.find(e=>e.pov)?.pov||'';
  let focusChar=only?S.characters.find(x=>x.id===only):null;
  if(!focusChar&&povId){
    focusChar=S.characters.find(x=>x.id===povId)||null;
  }
  if(!focusChar&&evWhoIds.length){
    focusChar=S.characters.find(x=>x.id===evWhoIds[0])||null;
  }
  if(!focusChar){
    focusChar=S.characters.find(c=>spot(c,day)!=null)||null;
  }

  // Collect positions and incoming directions of active characters
  const pts=[];
  const dirVecs=[];
  const focusSpot=focusChar?spot(focusChar,day):null;
  if(focusSpot&&focusSpot[5]&&focusSpot[5]!==S.activeWorld&&typeof switchWorld==='function'){
    const pt=typeof findPortalBetween==='function'?findPortalBetween(S.activeWorld,focusSpot[5],day):null;
    const dw=typeof worldById==='function'?worldById(focusSpot[5]):null;
    const destName=dw?.name||'Yeni Dünya';
    const charName=focusChar?.name||'Karakter';
    const msg=pt?`${charName}, ${pt.name} geçidinden ${destName} dünyasına geçti`:`${charName} → ${destName}`;
    switchWorld(focusSpot[5],{
      portalColor:pt?.color||'#9b5de5',
      portalLabel:msg,
      portalDuration:1200,
      silentStory:true,camera:false,forceBuild:true
    });
    if(typeof showPortalNotice==='function')showPortalNotice(msg,2600);
    if(!walk)target.set(focusSpot[0],0,focusSpot[1]);
  }
  if(walk||!autoPlayCam)return;
  if(focusSpot){
    pts.push([focusSpot[0],focusSpot[1]]);
    const fy=charApproachYaw(focusChar,day);
    if(fy!=null)dirVecs.push([Math.sin(fy)*1.5,Math.cos(fy)*1.5]);
  }

  const groupIds=evWhoIds.length>1?evWhoIds:S.characters.map(c=>c.id);
  groupIds.forEach(cid=>{
    if(focusChar&&cid===focusChar.id)return;
    const c=S.characters.find(x=>x.id===cid);
    if(!c)return;
    const p=spot(c,day);
    if(!p)return;
    const isMoving=(p[4]||0)>0&&(p[4]||0)<1;
    if(evWhoIds.includes(cid)||isMoving){
      pts.push([p[0],p[1]]);
      const cy=charApproachYaw(c,day);
      if(cy!=null)dirVecs.push([Math.sin(cy),Math.cos(cy)]);
    }
  });

  if(!pts.length){
    const ep=eventPosOnDay(targetDay)||eventPosOnDay(day);
    if(ep)pts.push(ep);
  }
  if(!pts.length)return;

  // Compute camera yaw looking from the direction the character(s) came from toward their destination
  let desiredYaw=yaw;
  if(dirVecs.length){
    let sx=0,sz=0;
    dirVecs.forEach(([vx,vz])=>{sx+=vx;sz+=vz});
    if(Math.hypot(sx,sz)>.05)desiredYaw=Math.atan2(sx,sz);
  }
  // Lower pitch slightly during travel for a dramatic over-the-shoulder / journey perspective,
  // and raise slightly on arrival/hold to see the gathering clearly
  const desiredPitch=phase==='travel'?.56:.74;

  let desiredX=pts[0][0],desiredZ=pts[0][1],desiredDist=closeDist;

  if(pts.length>1){
    let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
    pts.forEach(([px,pz])=>{
      if(px<minX)minX=px;if(px>maxX)maxX=px;
      if(pz<minZ)minZ=pz;if(pz>maxZ)maxZ=pz;
    });
    const spanX=maxX-minX,spanZ=maxZ-minZ;
    const maxSpan=Math.max(spanX,spanZ);
    const fovRad=(cam.fov||44)*Math.PI/180;
    const aspect=Math.max(.6,cam.aspect||1.4);
    const visHalfZ=dist*Math.tan(fovRad*.5)*.72;
    const visHalfX=visHalfZ*aspect;
    const outOfFocus=spanX>visHalfX*1.55||spanZ>visHalfZ*1.55;

    if(phase==='hold'&&pts.length===1){
      desiredDist=closeDist;
    }else if(outOfFocus||maxSpan>closeDist*.55){
      const fitZ=(spanZ*.5)/Math.max(.2,Math.tan(fovRad*.5)*.68);
      const fitX=(spanX*.5)/Math.max(.2,Math.tan(fovRad*.5)*aspect*.68);
      const neededDist=Math.max(closeDist,fitX,fitZ)*1.22;
      desiredDist=clamp(neededDist,closeDist,maxAutoDist);
      const midX=(minX+maxX)*.5,midZ=(minZ+maxZ)*.5;
      const blend=clamp((desiredDist-closeDist)/Math.max(12,closeDist),0,1);
      desiredX=pts[0][0]*(1-blend)+midX*blend;
      desiredZ=pts[0][1]*(1-blend)+midZ*blend;
    }else{
      desiredX=(minX+maxX)*.5;
      desiredZ=(minZ+maxZ)*.5;
      desiredDist=closeDist;
    }
  }

  const posLerp=Math.min(1,dt*6.5);
  target.x+=(desiredX-target.x)*posLerp;
  target.z+=(desiredZ-target.z)*posLerp;
  if(!manualZoomHold){
    const zoomLerp=Math.min(1,dt*3.4);
    dist+=(desiredDist-dist)*zoomLerp;
  }
  if(!manualOrbitHold){
    const rotLerp=Math.min(1,dt*2.4);
    yaw=normAngle(yaw+normAngle(desiredYaw-yaw)*rotLerp);
    pitch+=(desiredPitch-pitch)*rotLerp;
  }
}
function setPlayDayReadout(d){
  const dispDay=clamp(Math.round(d),1,S.maxDay||360);
  if(dispDay!==S.day){
    S.day=dispDay;
    syncDayTerrain(dispDay);
    drawPlaces(dispDay);
    $('day').value=dispDay;
    $('dayText').textContent=fmtDay(dispDay);
    $('dayText').title=fmtDay(dispDay,true);
    $('mapDayBtn').textContent=fmtDay(dispDay);
  }
}
function stop(){
  if(!playing)return;
  playing=false;
  if(typeof showPortalNotice==='function')showPortalNotice('');
  manualZoomHold=false;manualOrbitHold=false;
  if(playRaf){cancelAnimationFrame(playRaf);playRaf=0}
  $('play').textContent='Oynat';
  syncPlayChrome();
  S.day=clamp(Math.round(playPos),1,S.maxDay||360);
  timeUI();syncLine(S.day);drawCast(S.day);showNews();draw();save('story');
}
$('play').onclick=()=>{
  if(playing){stop();return}
  cancelGlide();
  manualZoomHold=false;manualOrbitHold=false;
  const mx=S.maxDay||360;
  const evDays=[...new Set(S.events.filter(vis).map(e=>clamp(Math.round(e.day||1),1,mx)))].sort((a,b)=>a-b);
  const waypoints=evDays.length?evDays:[1,mx];
  const endDay=waypoints[waypoints.length-1];
  if(S.day>=endDay)seek(waypoints[0],{camera:false});
  playing=true;
  playPos=S.day;
  $('news').classList.remove('big');
  $('play').textContent='Durdur';
  syncPlayChrome();
  let dA=S.day,dB=waypoints.find(d=>d>S.day)??endDay;
  let seg=planSegment(dA,dB);
  let phase=evDays.includes(S.day)?'hold':(seg.idleDays>.001?'fast':'travel');
  let phaseElapsed=0,last=performance.now();
  if(phase==='hold'){
    playCameraFraming(S.day,S.day,'hold',.18);
    renderNewsDay(S.day,1);
  }else{
    playCameraFraming(S.day,dB,phase,.18);
    renderNewsDay(dB,0);
  }
  const updatePlayNews=(segProg,hasA,hasB)=>{
    const outEnd=.28,inStart=.68;
    if(hasA&&hasB&&dA===dB){renderNewsDay(dB,1);return}
    if(hasA&&segProg<outEnd){
      renderNewsDay(dA,1-segProg/outEnd);
    }else if(hasB&&segProg>inStart){
      renderNewsDay(dB,(segProg-inStart)/(1-inStart));
    }else{
      renderNewsDay(dB,0);
    }
  };
  const finishSegment=()=>{
    dA=dB;
    playPos=dB;
    seek(dB,{camera:false});
    if(dB>=endDay){stop();return false}
    phase='hold';
    phaseElapsed=0;
    manualZoomHold=false;manualOrbitHold=false;
    renderNewsDay(dA,1);
    return true;
  };
  const stepPlay=now=>{
    if(!playing)return;
    const dt=Math.min(.08,Math.max(0,(now-last)/1000));
    last=now;
    const cfg=speedCfg();
    const totalSegDays=Math.max(.001,dB-dA);
    const hasA=evDays.includes(dA),hasB=evDays.includes(dB);
    if(phase==='hold'){
      phaseElapsed+=dt;
      const holdSpan=Math.max(.35,cfg.hold);
      const outSpan=Math.min(.42,holdSpan*.36);
      const rem=holdSpan-phaseElapsed;
      const nextDay=waypoints.find(d=>d>dA);
      playCameraFraming(dA,dA,'hold',dt);
      drawCast(dA);
      draw();
      if(nextDay!=null&&rem<outSpan){
        renderNewsDay(dA,clamp(rem/outSpan,0,1));
      }else{
        renderNewsDay(dA,1);
      }
      if(phaseElapsed>=holdSpan){
        if(nextDay==null){stop();return}
        cancelGlide();
        dB=nextDay;
        seg=planSegment(dA,dB);
        phase=seg.idleDays>.001?'fast':'travel';
        phaseElapsed=0;
        renderNewsDay(dB,0);
      }
      playRaf=requestAnimationFrame(stepPlay);
      return;
    }
    if(phase==='fast'){
      const fDur=idleDuration(seg.idleDays);
      phaseElapsed+=dt;
      const u=fDur>0?clamp(phaseElapsed/fDur,0,1):1;
      const e=u*u*(3-2*u);
      playPos=seg.dStart+(seg.departDay-seg.dStart)*e;
      setPlayDayReadout(playPos);
      updatePlayNews((playPos-dA)/totalSegDays,false,hasB);
      playCameraFraming(playPos,dB,'fast',dt);
      syncLine(playPos);
      drawCast(playPos);
      draw();
      if(u>=1){
        playPos=seg.departDay;
        setPlayDayReadout(playPos);
        if(seg.travelDays>.001){
          phase='travel';
          phaseElapsed=0;
        }else{
          finishSegment();
        }
      }
      playRaf=requestAnimationFrame(stepPlay);
      return;
    }
    /* phase === 'travel': aktif yolculuk günleri gerçekçi sürede oynar (3 gün = Normal'de 2 sn) */
    const tDur=travelDuration(seg.travelDays);
    phaseElapsed+=dt;
    const u=tDur>0?clamp(phaseElapsed/tDur,0,1):1;
    playPos=seg.departDay+(seg.dEnd-seg.departDay)*u;
    setPlayDayReadout(playPos);
    updatePlayNews((playPos-dA)/totalSegDays,false,hasB);
    playCameraFraming(playPos,dB,'travel',dt);
    if(renderMode==='rich'){
      waterBumpTex.offset.x=(waterBumpTex.offset.x+dt*.04)%1;
      waterBumpTex.offset.y=(waterBumpTex.offset.y+dt*.025)%1;
    }
    syncLine(playPos);
    drawCast(playPos);
    draw();
    if(u>=1)finishSegment();
    playRaf=requestAnimationFrame(stepPlay);
  };
  playRaf=requestAnimationFrame(stepPlay);
};
$('day').oninput=()=>{stop();seek(+$('day').value)};
$('day').onchange=()=>{timeUI();save('story')};
$('setday').onclick=()=>{if(!ready)return;S.events[sel].day=S.day;chips();build();save('story')};

