function tag(key,label,fg='#ffffff',halo='rgba(18,28,30,0.88)'){
  const txt=String(label||'').trim()||' ';
  const ck=key+'|'+txt+'|'+fg+'|'+halo;
  if(!tags[ck]){
    const font='600 32px "Alegreya Sans",system-ui,sans-serif';
    const c=document.createElement('canvas'),x=c.getContext('2d');
    x.font=font;
    const tw=Math.ceil(x.measureText(txt).width);
    const w=Math.max(96,tw+36),h=60;
    c.width=w;c.height=h;
    x.clearRect(0,0,w,h);
    x.font=font;
    x.textAlign='center';
    x.textBaseline='middle';
    x.lineJoin='round';
    x.miterLimit=2;
    x.save();
    x.shadowColor='rgba(0,0,0,0.42)';
    x.shadowBlur=4;
    x.shadowOffsetY=1.5;
    x.strokeStyle=halo;
    x.lineWidth=6.5;
    x.strokeText(txt,w/2,h/2+1);
    x.restore();
    x.fillStyle=fg;
    x.fillText(txt,w/2,h/2+1);
    const tex=new THREE.CanvasTexture(c);
    tex.needsUpdate=true;
    const sm=new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false});
    sm.userData={aspect:w/h};
    tags[ck]=sm;
  }
  return tags[ck];
}
const UP_VEC=new THREE.Vector3(0,1,0);
function drawArcs(){
  disposeGroup(arcs);
  const byId=new Map(S.events.map(e=>[e.id,e]));
  const selEv=S.events[sel]&&vis(S.events[sel])?S.events[sel]:null;
  const edges=[];
  S.events.forEach(e=>{
    const ec=eventCell(e);
    if(!vis(e)||ec==null||eventWorld(e)!==S.activeWorld||!(e.causes||[]).length)return;
    e.causes.forEach(tid=>{
      const te=byId.get(tid);
      const tc=eventCell(te);
      if(!te||!vis(te)||tc==null||eventWorld(te)!==S.activeWorld||tc===ec)return;
      const role=selEv?(e.id===selEv.id?'out':te.id===selEv.id?'in':'other'):'other';
      edges.push({e,te,ec,tc,role});
    });
  });
  const hasFocus=edges.some(x=>x.role!=='other');
  edges.forEach(({e,te,ec,tc,role})=>{
    const [x1,z1]=pos(ec),y1=surfY(x1,z1)+1.1;
    const [x2,z2]=pos(tc),y2=surfY(x2,z2)+1.1;
    const span=Math.hypot(x2-x1,z2-z1);
    const boost=role==='other'?0:1.2;
    const midY=Math.max(y1,y2)+Math.min(20,Math.max(1.6,span*.12))+boost;
    const curve=new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x1,y1,z1),
      new THREE.Vector3((x1+x2)/2,midY,(z1+z2)/2),
      new THREE.Vector3(x2,y2,z2)
    );
    const col=role==='out'?'#e0294f':role==='in'?'#1698b3':'#8c5662';
    const op=role==='other'?(hasFocus?.3:.72):.96;
    const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
    const m=new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op});
    arcs.add(new THREE.Line(geo,m));
    if(role!=='other'){
      const pTip=curve.getPoint(.86);
      const tan=curve.getTangent(.86).normalize();
      const s=Math.max(.75,Math.min(4.2,span*.035));
      const cone=mesh('cone',col,pTip.x,pTip.y,pTip.z,s*.75,s*1.5,s*.75,arcs);
      cone.quaternion.setFromUnitVectors(UP_VEC,tan);
    }
  });
}
let showPlaceLabels=true;
try{if(localStorage.getItem('harita_places')==='0')showPlaceLabels=false}catch(e){}
const routePreview=new THREE.Group();
scene.add(routePreview);
function drawPlaces(day=S.day){
  disposeGroup(placesGroup);
  S.places.forEach((pl,idx)=>{
    if(pl.cell==null||pl.cell>=N*N)return;
    const st=placeAt(pl,day);
    const [x,z]=pos(pl.cell),y=surfY(x,z);
    const tier=pl.tier||(pl.kind==='Şehir'?1:2);
    const isSelPlace=mode==='story'&&tool==='place'&&idx===placeIdx;
    const showKind=pl.kind&&pl.kind!=='Şehir';
    const badge=st.radius>0?'● ':(tier===1?'◈ ':'');
    const lbl=badge+(pl.name||'Yer')+(showKind?' · '+pl.kind:'');
    const fg=tier===1?'#fff7d6':'#eef7f5';
    const halo=st.radius>0?st.color:(tier===1?'rgba(24,28,36,0.94)':'rgba(18,36,40,0.88)');
    const pMat=tag('p',lbl,fg,halo);
    const sp=new THREE.Sprite(pMat);
    const ph=.5,pw=ph*(pMat.userData?.aspect||4);
    sp.position.set(x,y+1.25,z);sp.scale.set(pw,ph,1);
    sp.userData={x,z,y,tier,isSelPlace};
    placesGroup.add(sp);
    const r=st.radius;
    if(r>0){
      const pts=[],segs=48;
      for(let i=0;i<segs;i++){
        const ang=i/segs*Math.PI*2,px=clamp(x+Math.cos(ang)*r,-N/2+.5,N/2-.5),pz=clamp(z+Math.sin(ang)*r,-N/2+.5,N/2-.5);
        pts.push(new THREE.Vector3(px,surfY(px,pz)+.3,pz));
      }
      const geo=new THREE.BufferGeometry().setFromPoints(pts);
      const m=new THREE.LineBasicMaterial({color:st.color,transparent:true,opacity:.9});
      placesGroup.add(new THREE.LineLoop(geo,m));
      const fillVerts=[];
      const cy=y+.16;
      for(let i=0;i<segs;i++){
        const p1=pts[i],p2=pts[(i+1)%segs];
        fillVerts.push(x,cy,z,p1.x,p1.y-.14,p1.z,p2.x,p2.y-.14,p2.z);
      }
      const fGeo=new THREE.BufferGeometry();
      fGeo.setAttribute('position',new THREE.Float32BufferAttribute(fillVerts,3));
      const fMat=new THREE.MeshBasicMaterial({color:st.color,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false});
      placesGroup.add(new THREE.Mesh(fGeo,fMat));
    }
  });
}
function build(){
  pins.clear();
  S.events.forEach((e,n)=>{
    const ec=eventCell(e);
    if(ec==null||!vis(e)||eventWorld(e)!==S.activeWorld)return;
    const [x,z]=pos(ec),g=new THREE.Group(),b=n===sel?1.4:1;
    const baseY=surfY(x,z)+(S.o[ec]?2.2:0);
    g.position.set(x,baseY,z);
    g.userData={evIndex:n,evId:e.id,x,y:baseY,z,head:1.35};
    addBlob(g,.75,.75,.02);
    mesh('cyl','#2e3336',0,.6,0,.06,1.2,.06,g);
    mesh('ball',n===sel?'#e0294f':'#f2b134',0,1.35,0,b,b,b,g,{r:.3,m:.25});
    pins.add(g);
  });
  drawArcs();
  drawPlaces(S.day);
  if(typeof drawPortals==='function')drawPortals(S.day);
  drawCast(S.day);
  if(typeof rebuildBots==='function'&&!stroke)rebuildBots();
  draw();
}
let yaw=.6,pitch=.85,dist=62;const target=new THREE.Vector3(0,0,0);
const av=new THREE.Group();av.visible=false;av.scale.setScalar(.58);scene.add(av);
mesh('box','#2b3550',-.1,.14,0,.13,.28,.15,av);mesh('box','#2b3550',.1,.14,0,.13,.28,.15,av);
mesh('box','#c23b57',0,.47,0,.4,.4,.25,av);mesh('ball','#e8bd96',0,.85,0,.65,.65,.65,av);
mesh('box','#4a2f22',0,.99,.03,.3,.1,.3,av);mesh('box','#e8bd96',0,.83,-.18,.06,.06,.08,av);
let walk=false,goal=null,over=null,last=0;const held=new Set();
const cellAt=(x,z)=>Math.abs(x)<N/2&&Math.abs(z)<N/2?Math.floor(z+N/2)*N+Math.floor(x+N/2):null;
const open=i=>{if(i==null)return false;const o=S.o[i];if(!o||o==='tree'||o==='bridge')return true;const co=customObjById(o);return !!(co&&(!co.solid||(co.behaviors||[]).some(b=>b.type==='nearOpen')))};
function place(i){
  if(open(i)){const [a,b]=pos(i);av.position.set(a,surfY(a,b),b);goal=null;return}
  const [x,z]=i!=null?pos(i):[0,0];let best=i??0,d=1e9;
  for(let j=0;j<N*N;j++)if(open(j)){const q=(j%N-N/2+.5-x)**2+(Math.floor(j/N)-N/2+.5-z)**2;if(q<d){d=q;best=j}}
  const [a,b]=pos(best);av.position.set(a,surfY(a,b),b);goal=null;
}
