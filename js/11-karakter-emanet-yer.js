/* karakterler: {id, name, color, k:[[gün, kare], ...]} */
const HUES=['#c23b57','#2f6fd0','#d98a1f','#7b4fc0','#168f7a','#333333'];
let who=0,charArmed=false;
function birthEvent(c){
  if(!c||!Array.isArray(S.events))return null;
  return S.events.find(e=>Array.isArray(e.born)&&e.born.includes(c.id))||null;
}
function birthDay(c){
  const be=birthEvent(c);
  if(be)return be.day||1;
  return 1;
}
function deathDay(c){return Math.min(...S.events.filter(e=>(e.dead||[]).includes(c.id)).map(e=>e.day||1))}
function stateAt(c,day){
  const end=deathDay(c);if(day>=end)return 'Ölü';
  const histSt=S.events.filter(e=>(e.day||1)<=day&&e.states&&e.states[c.id]).sort((a,b)=>(a.day||1)-(b.day||1));
  return histSt.length?histSt[histSt.length-1].states[c.id]:'';
}
function spot(c,day){
  const bd=birthDay(c);
  if(day<bd)return null;
  const end=deathDay(c);day=Math.min(day,end);
  const k=stopsFor(c);
  if(!k.length||day<k[0][0])return null;
  let i=0;while(i<k.length-1&&k[i+1][0]<=day)i++;
  const s1=k[i][1],w1=s1.worldId||defaultWorldId(S),curVia=normVia(s1.via);
  const posIn=(wid,cell)=>{
    const w=typeof worldById==='function'?worldById(wid):null;
    const wn=w?w.size:N,ci=clamp(Math.floor(cell||0),0,wn*wn-1);
    return [ci%wn-wn/2+.5,Math.floor(ci/wn)-wn/2+.5];
  };
  const a=posIn(w1,s1.cell);
  if(i===k.length-1)return [a[0],a[1],curVia,0,0,w1];
  const nxt=k[i+1],s2=nxt[1],w2=s2.worldId||defaultWorldId(S),nxtVia=normVia(s2.via);
  if(w1!==w2){
    const gap=Math.max(0,nxt[0]-k[i][0]);
    if(gap<=0)return [a[0],a[1],curVia,0,0,w1];
    const pt=typeof findPortalBetween==='function'?findPortalBetween(w1,w2,day):null;
    const travDays=Math.min(gap,Math.max(1,gap*.6));
    const depDay=nxt[0]-travDays;
    if(day<=depDay)return [a[0],a[1],curVia,0,0,w1];
    const f=clamp((day-depDay)/travDays,0,1);
    if(pt){
      if(f<.5){
        const u=f*2;
        if(w1===S.activeWorld){
          const lp=legPath(s1.cell,pt.fromCell,nxtVia,s2.route);
          const [sx,sz,hdg]=sampleLeg(lp,u);
          return [sx,sz,nxtVia,hdg,f,w1];
        }
        const b=posIn(w1,pt.fromCell);
        return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,nxtVia,Math.atan2(b[0]-a[0],b[1]-a[1]),f,w1];
      }else{
        const u=(f-.5)*2;
        if(w2===S.activeWorld){
          const lp=legPath(pt.toCell,s2.cell,nxtVia,[]);
          const [sx,sz,hdg]=sampleLeg(lp,u);
          return [sx,sz,nxtVia,hdg,f,w2];
        }
        const p2=posIn(w2,pt.toCell),e2=posIn(w2,s2.cell);
        return [p2[0]+(e2[0]-p2[0])*u,p2[1]+(e2[1]-p2[1])*u,nxtVia,Math.atan2(e2[0]-p2[0],e2[1]-p2[1]),f,w2];
      }
    }
    if(f>=.5){const e2=posIn(w2,s2.cell);return [e2[0],e2[1],nxtVia,0,f,w2]}
    return [a[0],a[1],curVia,0,f,w1];
  }
  if(w1!==S.activeWorld)return [a[0],a[1],curVia,0,0,w1];
  const leg=legTiming(k[i][0],s1.cell,nxt[0],s2.cell,nxtVia,s2.route);
  if(leg.travelDays<=0)return [a[0],a[1],nxtVia,0,0,w1];
  if(day<=leg.departDay)return [a[0],a[1],curVia,0,0,w1];
  const f=clamp((day-leg.departDay)/leg.travelDays,0,1);
  const [sx,sz,heading]=sampleLeg(leg.path,f);
  return [sx,sz,nxtVia,heading,f,w1];
}
function drawRoutePreview(){
  disposeGroup(routePreview);
  if(mode!=='story'||playing)return;
  const e=S.events[sel];
  const ec=eventCell(e);
  if(!e||ec==null||eventWorld(e)!==S.activeWorld)return;
  const wps=Array.isArray(e.route)?e.route.filter(c=>c!=null&&c>=0&&c<N*N):[];
  // Preview active event's routes for participating characters (or waypoint chain if no prior stop)
  const drawn=new Set();
  (e.who||[]).forEach(cid=>{
    const c=S.characters.find(x=>x.id===cid);if(!c)return;
    const k=stopsFor(c),idx=k.findIndex(x=>x[0]===(e.day||1));
    if(idx>0){
      const prevCell=k[idx-1][1].cell;
      const via=normVia(e.via&&e.via[cid]);
      const key=`${prevCell}|${ec}|${via}|${wps.join(',')}`;
      if(drawn.has(key))return;
      drawn.add(key);
      const lp=legPath(prevCell,ec,via,wps);
      const alt=via==='plane'?3.6:.48;
      const pts3=lp.pts.map(([tx,tz])=>new THREE.Vector3(tx,surfY(tx,tz)+alt,tz));
      const geo=new THREE.BufferGeometry().setFromPoints(pts3);
      const col=via==='ship'?'#1b88b8':via==='plane'?'#7b52c9':c.color||'#e0294f';
      const lm=new THREE.LineDashedMaterial({color:col,dashSize:1.6,gapSize:.9,transparent:true,opacity:.95});
      const ln=new THREE.Line(geo,lm);ln.computeLineDistances();
      routePreview.add(ln);
    }
  });
  wps.forEach((wc,wi)=>{
    const [wx,wz]=pos(wc),wy=surfY(wx,wz);
    const s=Math.max(.55,dist/55);
    mesh('gem','#e0294f',wx,wy+.55*s,wz,s,s*1.2,s,routePreview);
    const sp=new THREE.Sprite(tag('wp',String(wi+1),'#ffffff','#a8324a'));
    sp.position.set(wx,wy+1.35*s,wz);sp.scale.set(1.1*s,.38*s,1);
    routePreview.add(sp);
  });
}
function drawCast(day){
  cast.clear();disposeGroup(trails);
  const byChar=new Map();
  S.characters.forEach(c=>{
    const p=spot(c,day);if(!p||(p[5]&&p[5]!==S.activeWorld))return;
    byChar.set(c.id,p);
    const dead=day>=deathDay(c),st=stateAt(c,day),g=new THREE.Group(),body=new THREE.Group();
    const lbl=(dead?'† ':'')+c.name+(!dead&&st?' ['+st+']':'');
    const cMat=tag('c',lbl,'#ffffff','rgba(18,28,30,0.9)');
    const label=new THREE.Sprite(cMat);
    if(dead&&c.after==='gone')return;
    const v=normVia(p[2]),heading=p[3]||0,travF=p[4]||0,moving=travF>0&&travF<1;
    let dy=0,airLift=0;
    if(dead){
      mesh('box','#7a5c40',0,.08,.2,.55,.16,.8,body);mesh('box','#a9adb0',0,.5,-.25,.55,.85,.16,body);
      mesh('box',c.color,0,.65,-.16,.34,.1,.03,body);
    }else{
      if(v==='plane'){
        airLift=moving?1.8+Math.sin(travF*Math.PI)*3.4:1.6;
        dy=airLift;
      }else{
        dy=v==='horse'?.38:v==='ship'?.24:v==='cart'?.26:0;
      }
      body.rotation.y=heading;
      const bSx=v==='plane'?1.65:v==='ship'?1.4:v==='cart'?1.2:1.0;
      const bSz=v==='plane'?1.85:v==='ship'?1.8:v==='cart'?1.45:1.0;
      addBlob(g,bSx,bSz,.02);
      if(v==='horse'){
        mesh('box','#6e472b',0,.28,0,.32,.28,.82,body);
        mesh('box','#5a3820',0,.49,.34,.18,.34,.22,body).rotation.x=.38;
        mesh('box','#6e472b',0,.63,.46,.16,.16,.28,body);
        mesh('box','#3b2414',0,.28,-.44,.08,.3,.1,body);
        for(const [lx,lz] of [[-.11,-.28],[.11,-.28],[-.11,.28],[.11,.28]])mesh('cyl','#4f311b',lx,.12,lz,.07,.24,.07,body);
      }else if(v==='ship'){
        mesh('box','#7a5230',0,.14,0,.76,.24,1.32,body);
        mesh('pyr','#7a5230',0,.14,.84,.76,.24,.44,body).rotation.x=Math.PI/2;
        mesh('box','#634024',0,.28,-.42,.68,.16,.42,body);
        mesh('cyl','#4f331c',0,.68,.06,.06,1.12,.06,body);
        mesh('box','#f6f2e8',0,.76,.02,.76,.74,.06,body);
        mesh('box','#a8324a',0,1.22,.06,.04,.16,.24,body);
      }else if(v==='cart'){
        mesh('box','#8c6239',0,.26,-.06,.76,.3,1.02,body);
        mesh('dome','#ebe3d1',0,.44,-.06,.72,.42,.96,body);
        mesh('box','#6e472b',0,.24,.64,.26,.22,.46,body);
        mesh('box','#5a3820',0,.44,.84,.15,.26,.2,body).rotation.x=.35;
        for(const [wx,wz] of [[-.42,-.32],[.42,-.32],[-.42,.22],[.42,.22]])mesh('cyl','#3b3530',wx,.14,wz,.07,.28,.28,body).rotation.z=Math.PI/2;
      }else if(v==='plane'){
        const py=dy+.48;
        mesh('cyl','#f2f6f8',0,py,0,.28,1.55,.28,body).rotation.x=Math.PI/2;
        mesh('cone','#d93848',0,py,.9,.28,.3,.28,body).rotation.x=Math.PI/2;
        mesh('box','#ffffff',0,py+.02,.08,1.95,.06,.38,body);
        mesh('box','#2b5b8c',0,py+.03,.08,1.88,.07,.1,body);
        mesh('box','#ffffff',0,py+.04,-.66,.74,.05,.22,body);
        mesh('pyr','#d93848',0,py+.22,-.66,.06,.34,.24,body);
        mesh('cyl','#2e3336',0,py,.94,.04,.08,.04,body).rotation.x=Math.PI/2;
        mesh('box','#2e3336',0,py,.96,.34,.04,.02,body);
      }
      if(v!=='plane'){
        mesh('cyl',c.color,0,dy+.34,0,.36,.58,.28,body);
        mesh('box',c.color,0,dy+.48,0,.44,.22,.32,body);
        mesh('ball','#e8bd96',0,dy+.84,0,.64,.64,.64,body);
      }
      /* yalnızca son / aktif olayla ilgili tek rota izi (eski çizgiler birikmez) */
      const stops=stopsFor(c);
      if(stops.length>1){
        const pts=[];
        const dRound=Math.round(day);
        const activeEvs=S.events.filter(e=>vis(e)&&Math.round(e.day||1)===dRound);
        const activeWho=new Set(activeEvs.flatMap(e=>e.who||[]));
        let idx=0;
        while(idx<stops.length-1&&stops[idx+1][0]<=day)idx++;
        if(idx<stops.length-1&&stops[idx+1][0]>day){
          /* Karakter şu an idx -> idx+1 yolunda hareket ediyorsa yalnızca bu yolculuk çizgisini çiz */
          const [sd,stObj]=stops[idx],nxt=stops[idx+1];
          const w1=stObj.worldId||defaultWorldId(S),w2=nxt[1].worldId||defaultWorldId(S);
          if(w1===S.activeWorld&&w2===S.activeWorld){
            const leg=legTiming(sd,stObj.cell,nxt[0],nxt[1].cell,nxt[1].via,nxt[1].route);
            if(leg.travelDays>0&&day>leg.departDay){
              const f=clamp((day-leg.departDay)/leg.travelDays,0,1);
              const {pts:lpts,cum,dist:ldist}=leg.path;
              const segAlt=normVia(nxt[1].via)==='plane'?2.6:.44;
              const [sx,sz]=pos(stObj.cell);
              pts.push(new THREE.Vector3(sx,surfY(sx,sz)+segAlt,sz));
              const targetD=f*ldist;
              for(let k=1;k<lpts.length;k++){
                if(cum[k]<targetD){
                  const [tx,tz]=lpts[k];
                  pts.push(new THREE.Vector3(tx,surfY(tx,tz)+segAlt,tz));
                }else break;
              }
              pts.push(new THREE.Vector3(p[0],surfY(p[0],p[1])+(v==='plane'?dy+.4:0)+.44,p[1]));
            }
          }
        }else if(idx>0&&Math.round(stops[idx][0])===dRound&&activeWho.has(c.id)){
          /* Karakter bu günkü son olaya yeni ulaştıysa yalnızca bu olaya geliş rotasını göster */
          const prev=stops[idx-1],[sd,stObj]=stops[idx];
          if((prev[1].worldId||defaultWorldId(S))===S.activeWorld&&(stObj.worldId||defaultWorldId(S))===S.activeWorld){
            const leg=legTiming(prev[0],prev[1].cell,sd,stObj.cell,stObj.via,stObj.route);
            const segAlt=normVia(stObj.via)==='plane'?2.6:.44;
            leg.path.pts.forEach(([tx,tz])=>pts.push(new THREE.Vector3(tx,surfY(tx,tz)+segAlt,tz)));
          }
        }
        if(pts.length>1){
          const geo=new THREE.BufferGeometry().setFromPoints(pts);
          const lm=new THREE.LineDashedMaterial({color:c.color,dashSize:1.3,gapSize:.75,transparent:true,opacity:.88});
          const ln=new THREE.Line(geo,lm);ln.computeLineDistances();
          trails.add(ln);
        }
      }
    }
    const ch=.44,cw=ch*(cMat.userData?.aspect||4);
    g.add(body);label.position.y=1.5+dy;label.scale.set(cw,ch,1);g.add(label);
    g.position.set(p[0],surfY(p[0],p[1]),p[1]);
    const n=cast.children.filter(o=>Math.hypot(o.userData.x-g.position.x,o.position.z-g.position.z)<.3).length;
    g.userData={x:g.position.x,n,label,lw:cw,lh:ch};label.position.y=1.5+dy+n*.5;
    cast.add(g);
  });
  drawRoutePreview();
  drawLetters(day);
  drawItems(day,byChar);
}
function itemAt(it,day){
  const k=[...(it.k||[])].sort((a,b)=>a[0]-b[0]);
  if(!k.length||day<k[0][0])return null;
  let cur=k[0][1];
  for(const x of k){if(x[0]>day)break;cur=x[1]}
  return cur;
}
function drawLetters(day){
  disposeGroup(lettersGroup);
  if(mode!=='story')return;
  S.events.forEach(e=>{
    const sentDay=e.day||1;
    (e.letters||[]).forEach(l=>{
      if(!l.from||!(l.to||[]).length)return;
      const arrDay=l.arriveDay!=null?Math.max(sentDay,l.arriveDay):sentDay+Math.max(1,Math.min(5,10));
      if(day<sentDay-0.01||day>arrDay+0.5)return;
      const cFrom=S.characters.find(x=>x.id===l.from);
      if(!cFrom)return;
      const ec=eventCell(e);
      const pFrom=spot(cFrom,sentDay)||(ec!=null?pos(ec):null);
      if(!pFrom)return;
      const x1=pFrom[0],z1=pFrom[1],y1=surfY(x1,z1)+1.6;
      const frac=arrDay>sentDay?clamp((day-sentDay)/(arrDay-sentDay),0,1):1;
      (l.to||[]).forEach(toId=>{
        const cTo=S.characters.find(x=>x.id===toId);
        if(!cTo)return;
        const pTo=spot(cTo,arrDay)||spot(cTo,day);
        if(!pTo)return;
        const x2=pTo[0],z2=pTo[1],y2=surfY(x2,z2)+1.6;
        const span=Math.hypot(x2-x1,z2-z1);
        const midY=Math.max(y1,y2)+Math.min(26,Math.max(2.6,span*.18));
        const curve=new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(x1,y1,z1),
          new THREE.Vector3((x1+x2)/2,midY,(z1+z2)/2),
          new THREE.Vector3(x2,y2,z2)
        );
        const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
        const lm=new THREE.LineDashedMaterial({color:'#e8a838',dashSize:1.2,gapSize:.8,transparent:true,opacity:.9});
        const ln=new THREE.Line(geo,lm);ln.computeLineDistances();
        lettersGroup.add(ln);
        const pt=curve.getPoint(frac);
        const sp=new THREE.Sprite(tag('ltr','✉','#fff7d6','rgba(84,48,8,0.92)'));
        const sh=Math.max(.55,Math.min(2.6,dist/36));
        sp.position.set(pt.x,pt.y+.45,pt.z);
        sp.scale.set(sh*1.4,sh,1);
        lettersGroup.add(sp);
      });
    });
  });
}
function drawItems(day,byChar){
  relics.clear();
  S.items.forEach((it,idx)=>{
    const h=itemAt(it,day);if(!h)return;
    let x,z,yOff=.75;
    if(h.startsWith('c:')){
      const cp=byChar.get(h.slice(2));if(!cp)return;
      x=cp[0]+.45;z=cp[1]-.3;yOff=1.15;
    }else if(h.startsWith('g:')){
      const ci=+h.slice(2);if(!(ci>=0&&ci<N*N))return;
      [x,z]=pos(ci);
    }else return;
    const g=new THREE.Group();
    mesh('gem',it.color||'#e0b422',0,yOff,0,1,1.3,1,g);
    const iMat=tag('i','◆ '+it.name,'#ffe484','rgba(32,22,4,0.92)');
    const sp=new THREE.Sprite(iMat);
    const ih=.42,iw=ih*(iMat.userData?.aspect||4);
    sp.position.y=yOff+.75;sp.scale.set(iw,ih,1);g.add(sp);
    addBlob(g,.7,.7,.02);g.position.set(x,surfY(x,z),z);
    relics.add(g);
  });
}
function charUI(){
  const list=S.characters,c=list[who=clamp(who,0,Math.max(0,list.length-1))];
  $('who').textContent='';
  list.forEach((v,n)=>$('who').add(new Option(v.name,n,false,n===who)));
  $('charName').value=c?c.name:'';
  const st=c?stateAt(c,S.day):'';
  $('charState').textContent=st?'Durum: '+st:'';
  for(const id of ['who','charName','charOff','charDel'])$(id).disabled=!c;
  charArmed=false;$('charDel').textContent='Karakteri sil';
}
function addChar(){
  const n=S.characters.length;
  S.characters.push({id:uid('c'),name:'Karakter '+(n+1),color:HUES[n%HUES.length],k:[]});who=n;charUI();
}
function changed(){stop();build();chips();timeUI();save('story')}
function placeChar(i){
  if(!S.characters.length)addChar();
  stop();
  const c=S.characters[who];
  if(S.day<birthDay(c)){$('status').textContent=c.name+' bu günden sonra doğacak ('+fmtDay(birthDay(c))+')';return}
  if(S.day>deathDay(c)){$('status').textContent=c.name+' bu günden önce öldü';return}
  c.k=c.k.filter(x=>x[0]!==S.day).concat([[S.day,i,S.activeWorld]]).sort((a,b)=>a[0]-b[0]);
  changed();
}
$('newChar').onclick=()=>{if(!ready)return;addChar();chips();save('story')};
$('who').onchange=()=>{who=+$('who').value;charUI()};
$('charName').oninput=()=>{S.characters[who].name=$('charName').value;$('who').options[who].text=$('charName').value;chips();drawCast(S.day);draw();save('story')};
$('charOff').onclick=()=>{const c=S.characters[who];c.k=c.k.filter(x=>x[0]!==S.day);changed()};
$('charDel').onclick=()=>{
  if(!charArmed){charArmed=true;$('charDel').textContent='Silmek için tekrar bas';return}
  const cid=S.characters[who]?.id;
  S.characters.splice(who,1);
  if(cid){
    S.items.forEach(it=>{it.k=it.k.filter(x=>x[1]!=='c:'+cid)});
    S.events.forEach(ev=>{
      ev.who=(ev.who||[]).filter(id=>id!==cid);
      ev.born=(ev.born||[]).filter(id=>id!==cid);
      ev.intro=(ev.intro||[]).filter(id=>id!==cid);
      ev.dead=(ev.dead||[]).filter(id=>id!==cid);
      ev.meets=(ev.meets||[]).filter(([a,b])=>a!==cid&&b!==cid);
      ev.letters=(ev.letters||[]).filter(l=>l.from!==cid).map(l=>({...l,to:(l.to||[]).filter(id=>id!==cid)})).filter(l=>l.to.length);
      if(ev.pov===cid)ev.pov='';
    });
  }
  charUI();changed();
};

/* emanetler / taşınabilir nesneler */
let itemIdx=0,itemArmed=false;
function itemUI(){
  const list=S.items,it=list[itemIdx=clamp(itemIdx,0,Math.max(0,list.length-1))];
  $('itemSel').textContent='';
  list.forEach((v,n)=>$('itemSel').add(new Option(v.name,n,false,n===itemIdx)));
  $('itemName').value=it?it.name:'';
  const hs=$('itemHolder');hs.textContent='';
  hs.add(new Option('Haritaya bırak (kareye tıkla)',''));
  S.characters.forEach(c=>hs.add(new Option('Karakter: '+c.name,'c:'+c.id)));
  const cur=it?itemAt(it,S.day):'';
  hs.value=cur&&cur.startsWith('c:')?cur:'';
  for(const id of ['itemSel','itemName','itemHolder','itemOff','itemDel'])$(id).disabled=!it;
  itemArmed=false;$('itemDel').textContent='Emaneti sil';
}
function addItem(){
  const n=S.items.length;
  S.items.push({id:uid('i'),name:'Emanet '+(n+1),color:'#e0b422',k:[]});
  itemIdx=n;itemUI();
}
function placeItem(i){
  if(!S.items.length)addItem();
  const it=S.items[itemIdx];
  it.k=it.k.filter(x=>x[0]!==S.day).concat([[S.day,'g:'+i]]).sort((a,b)=>a[0]-b[0]);
  changed();
}
$('newItem').onclick=()=>{if(!ready)return;addItem();chips();save('story')};
$('itemSel').onchange=()=>{itemIdx=+$('itemSel').value;itemUI()};
$('itemName').oninput=()=>{S.items[itemIdx].name=$('itemName').value;$('itemSel').options[itemIdx].text=$('itemName').value;drawCast(S.day);draw();save('story')};
$('itemHolder').onchange=()=>{
  const it=S.items[itemIdx];if(!it||!$('itemHolder').value)return;
  it.k=it.k.filter(x=>x[0]!==S.day).concat([[S.day,$('itemHolder').value]]).sort((a,b)=>a[0]-b[0]);
  changed();
};
$('itemOff').onclick=()=>{const it=S.items[itemIdx];if(!it)return;it.k=it.k.filter(x=>x[0]!==S.day);changed()};
$('itemDel').onclick=()=>{
  if(!itemArmed){itemArmed=true;$('itemDel').textContent='Silmek için tekrar bas';return}
  S.items.splice(itemIdx,1);itemUI();changed();
};

/* kalıcı yer adları ve bölge sınırları */
let placeIdx=0,placeArmed=false;
function placeUI(){
  const list=S.places,pl=list[placeIdx=clamp(placeIdx,0,Math.max(0,list.length-1))];
  $('placeSel').textContent='';
  list.forEach((v,n)=>$('placeSel').add(new Option(v.name,n,false,n===placeIdx)));
  const st=pl?placeAt(pl,S.day):{radius:0,color:'#2f6fd0',exact:false};
  $('placeName').value=pl?pl.name:'';
  $('placeKind').value=pl?(pl.kind||'Şehir'):'Şehir';
  $('placeRad').value=st.radius;
  $('placeColor').value=st.color;
  const kLen=pl&&Array.isArray(pl.k)?pl.k.length:0;
  $('placeKeyInfo').textContent=pl?(kLen?`${kLen} gün kaydı`:'Sabit'):'';
  $('placeKeyOff').disabled=!pl||!st.exact;
  for(const id of ['placeSel','placeName','placeKind','placeRad','placeColor','placeDel'])$(id).disabled=!pl;
  placeArmed=false;$('placeDel').textContent='Yeri sil';
}
function addPlace(cell=null){
  const n=S.places.length;
  const r=clamp(Math.round(+$('placeRad').value)||0,0,200);
  const col=validHex($('placeColor').value)||'#2f6fd0';
  const pl={id:uid('p'),name:'Yer '+(n+1),kind:$('placeKind').value||'Şehir',cell,radius:S.day===1?r:0,color:col};
  if(S.day>1&&(r>0||col!=='#2f6fd0'))pl.k=[[1,0,col],[S.day,r,col]];
  S.places.push(pl);
  placeIdx=n;placeUI();
}
function placeSpot(i){
  if(!S.places.length)addPlace(i);
  else S.places[placeIdx].cell=i;
  build();placeUI();save('map');
}
$('newPlace').onclick=()=>{if(!ready)return;addPlace(null);save('map');$('status').textContent='Yer etiketini koymak için haritada bir kareye tıkla'};
$('placeSel').onchange=()=>{placeIdx=+$('placeSel').value;const pl=S.places[placeIdx];if(pl&&pl.cell!=null&&!walk){const [x,z]=pos(pl.cell);glideTo(x,z)}placeUI()};
$('placeName').oninput=()=>{const pl=S.places[placeIdx];if(!pl)return;pl.name=$('placeName').value;$('placeSel').options[placeIdx].text=pl.name;drawPlaces(S.day);draw();save('map')};
$('placeKind').onchange=()=>{const pl=S.places[placeIdx];if(!pl)return;pl.kind=$('placeKind').value;drawPlaces(S.day);draw();save('map')};
$('placeRad').oninput=()=>{
  const pl=S.places[placeIdx];if(!pl)return;
  const st=placeAt(pl,S.day);
  recordPlace(pl,clamp(Math.round(+$('placeRad').value)||0,0,200),st.color,S.day);
  placeUI();timeUI();drawPlaces(S.day);draw();save('map');
};
$('placeColor').oninput=()=>{
  const pl=S.places[placeIdx];if(!pl)return;
  const st=placeAt(pl,S.day);
  recordPlace(pl,st.radius,$('placeColor').value,S.day);
  placeUI();timeUI();drawPlaces(S.day);draw();save('map');
};
$('placeKeyOff').onclick=()=>{
  const pl=S.places[placeIdx];if(!pl||!Array.isArray(pl.k))return;
  pl.k=pl.k.filter(x=>x[0]!==S.day);
  if(!pl.k.length)delete pl.k;
  placeUI();timeUI();drawPlaces(S.day);draw();save('map');
};
$('placeDel').onclick=()=>{
  if(!placeArmed){placeArmed=true;$('placeDel').textContent='Silmek için tekrar bas';return}
  const deadPl=S.places[placeIdx];
  if(deadPl){
    S.events.forEach(ev=>{if(ev.placeId===deadPl.id){if(deadPl.cell!=null)ev.cell=deadPl.cell;ev.placeId=''}});
  }
  S.places.splice(placeIdx,1);placeUI();story();build();save('both');
};

