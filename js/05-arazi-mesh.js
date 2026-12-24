/* deterministik gürültü ve topografya yardımcıları */
const hash2=(x,z)=>{let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const noise2=(x,z)=>{
  const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
  const a=hash2(xi,zi),b=hash2(xi+1,zi),c=hash2(xi,zi+1),d=hash2(xi+1,zi+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
};
const FLAT_OBJ=new Set(['house','tower','port','camp','bridge','crate','barrel']);
const isFlatObj=o=>!!o&&(FLAT_OBJ.has(o)||!!customObjById(o)?.flat||!!houseById(o)||isFootprintRef(o));
const top_=i=>i==null||i<0||i>=S.h.length?.4:(S.t[i]===0?S.h[i]*.4+.25:S.h[i]*.4+.4);
const pos=i=>{const c=i==null?0:clamp(Math.floor(i),0,N*N-1);return [c%N-N/2+.5,Math.floor(c/N)-N/2+.5]};

function cellCorners(cx,cz,s=1){
  const i=Math.min(N-1,cz+(s>>1))*N+Math.min(N-1,cx+(s>>1));
  const y0=top_(i);
  if(terrainStyle==='block'||S.t[i]===0||S.t[i]===7||S.t[i]===8||isFlatObj(S.o[i]))return [y0,y0,y0,y0];
  const xEnd=Math.min(N,cx+s),zEnd=Math.min(N,cz+s);
  const cY=(gx,gz)=>{
    let sum=0,cnt=0,minY=1e9,maxY=-1e9,waterY=null;
    for(const [dx,dz] of [[-1,-1],[0,-1],[-1,0],[0,0]]){
      const ux=clamp(gx+dx,0,N-1),uz=clamp(gz+dz,0,N-1),j=uz*N+ux;
      const yj=top_(j);
      if(S.t[j]===0){if(waterY==null||yj>waterY)waterY=yj;continue}
      sum+=yj;cnt++;
      if(yj<minY)minY=yj;
      if(yj>maxY)maxY=yj;
    }
    if(!cnt||maxY-minY>.85)return y0;
    let avg=sum/cnt;
    if(waterY!=null)avg=avg*.62+waterY*.38;
    const micro=(noise2(gx*.45,gz*.45)-.5)*.08;
    return Math.max(.26,avg+micro);
  };
  return [cY(cx,cz),cY(cx,zEnd),cY(xEnd,zEnd),cY(xEnd,cz)];
}
function surfY(wx,wz){
  const fx=wx+N/2,fz=wz+N/2;
  if(fx<0||fz<0||fx>=N||fz>=N)return .4;
  const cx=Math.floor(fx),cz=Math.floor(fz),i=cz*N+cx;
  if(terrainStyle==='block'||S.t[i]===0)return top_(i);
  const [y00,y01,y11,y10]=cellCorners(cx,cz,1);
  const u=fx-cx,v=fz-cz;
  return (y00*(1-u)+y10*u)*(1-v)+(y01*(1-u)+y11*u)*v;
}
function walkSurfY(wx,wz,curY=null){
  const i=cellAt(wx,wz);
  if(i!=null&&S.cav&&S.cav[i]){
    const [fH,cH]=S.cav[i];
    if(cH>fH&&cH<S.h[i]){
      const fY=fH*.4+.4,cY=cH*.4+.4;
      if(curY!=null&&curY<cY-.12)return fY;
    }
  }
  return surfY(wx,wz);
}
function subIntervals(a0,a1,blockers){
  if(a1<=a0+.01)return [];
  let segs=[[a0,a1]];
  for(let bi=0;bi<blockers.length;bi++){
    const b0=blockers[bi][0],b1=blockers[bi][1];
    const next=[];
    for(let si=0;si<segs.length;si++){
      const [s0,s1]=segs[si];
      if(b1<=s0+.005||b0>=s1-.005){next.push([s0,s1]);continue}
      if(b0>s0+.01)next.push([s0,b0]);
      if(b1<s1-.01)next.push([b1,s1]);
    }
    segs=next;
    if(!segs.length)break;
  }
  return segs;
}

const C=64,chunks=new Map(),dirty=new Set(),pins=new THREE.Group();scene.add(pins);
const cast=new THREE.Group(),relics=new THREE.Group(),arcs=new THREE.Group(),lettersGroup=new THREE.Group(),trails=new THREE.Group(),placesGroup=new THREE.Group(),tags={};
scene.add(cast,relics,arcs,lettersGroup,trails,placesGroup);
const landRich=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,bumpMap:landBumpTex,bumpScale:.045,map:landDetailTex});
const landFast=new THREE.MeshLambertMaterial({vertexColors:true,map:landDetailTex});
function syncLandMaterials(){
  const tex=groundPattern==='organic'?landDetailTex:(groundPattern==='grid'?landGridTex:null);
  if(landFast.map!==tex){landFast.map=tex;landFast.needsUpdate=true}
  if(landRich.map!==tex){landRich.map=tex;landRich.needsUpdate=true}
}
syncLandMaterials();
const waterMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.14,metalness:.14,transparent:true,opacity:.84,bumpMap:waterBumpTex,bumpScale:.03});
const waterFlowMat=new THREE.MeshBasicMaterial({map:waterFlowTex,vertexColors:true,transparent:true,opacity:.84,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
const flowingChunks=new Set(),waterfallDrops=new Map();
const waterfallMistGroup=new THREE.Group();waterfallMistGroup.name='waterfallMist';scene.add(waterfallMistGroup);
const mistMat=new THREE.MeshBasicMaterial({color:0xe8f6fa,transparent:true,opacity:.36,depthWrite:false});
const mistPool=[];let waterFlowClock=0;
function syncMistPool(){
  let total=0;
  waterfallDrops.forEach(arr=>{total+=arr.length});
  const want=Math.min(36,total*2);
  while(mistPool.length<want){
    const m=new THREE.Mesh(G.ball,mistMat);
    m.visible=false;
    waterfallMistGroup.add(m);
    mistPool.push({mesh:m,life:Math.random(),max:.9+Math.random()*.7,x:0,y:0,z:0,vx:0,vy:0,vz:0,active:false});
  }
  if(!want)for(let i=0;i<mistPool.length;i++){mistPool[i].mesh.visible=false;mistPool[i].active=false}
}
function stepWaterFlow(dt){
  if(!flowingChunks.size)return false;
  waterFlowClock+=dt;
  waterFlowTex.offset.y=(waterFlowTex.offset.y+dt*1.25)%1;
  waterFlowTex.offset.x=Math.sin(waterFlowClock*1.4)*.04;
  if(mistPool.length&&waterfallDrops.size){
    const allFalls=[];
    waterfallDrops.forEach(arr=>{for(let i=0;i<arr.length;i++)allFalls.push(arr[i])});
    if(allFalls.length){
      const activeN=Math.min(mistPool.length,allFalls.length*2);
      for(let i=0;i<mistPool.length;i++){
        const p=mistPool[i];
        if(i>=activeN){p.mesh.visible=false;p.active=false;continue}
        p.life+=dt;
        if(!p.active||p.life>=p.max){
          const f=allFalls[(i+Math.floor(waterFlowClock*3))%allFalls.length];
          p.active=true;p.life=p.life>=p.max?0:Math.random()*p.max;
          p.max=.85+Math.random()*.65;
          const tang=(Math.random()-.5)*.7;
          p.x=f.x-f.dz*tang;p.y=f.y;p.z=f.z+f.dx*tang;
          p.vx=f.dx*(.35+Math.random()*.45)+(Math.random()-.5)*.22;
          p.vy=.42+Math.random()*.48;
          p.vz=f.dz*(.35+Math.random()*.45)+(Math.random()-.5)*.22;
        }
        const u=clamp(p.life/p.max,0,1);
        p.mesh.visible=true;
        p.mesh.position.set(p.x+p.vx*p.life,p.y+p.vy*p.life-.18*p.life*p.life,p.z+p.vz*p.life);
        const sc=(.26+u*.45)*(1-u*.75);
        p.mesh.scale.setScalar(Math.max(.03,sc));
      }
    }
  }
  return true;
}
const COL=TERR.map(t=>new THREE.Color(t[1]));
const TMP_COL=new THREE.Color(),CLIFF_COL=new THREE.Color('#6f7477'),SNOW_COL=new THREE.Color('#e6eef0'),BED_COL=new THREE.Color('#235c73'),FOAM_COL=new THREE.Color('#dff2f5'),SHALLOW_COL=new THREE.Color('#5cb3c4');

function disposeGroup(grp){
  grp.traverse(o=>{
    if(o.geometry&&!Object.values(G).includes(o.geometry)&&o.geometry!==blobGeo)o.geometry.dispose();
    if(o.material&&o.material!==blobMat&&(o.material.isLineBasicMaterial||o.material.isLineDashedMaterial||o.material.isMeshBasicMaterial))o.material.dispose();
  });
  grp.clear();
}
let chunkBuildRaf=0;
function drop(k){
  if(typeof unregisterChunkSmartObjs==='function')unregisterChunkSmartObjs(k);
  const g=chunks.get(k);if(!g)return;
  world.remove(g);
  g.userData.geo.dispose();
  if(g.userData.wGeo)g.userData.wGeo.dispose();
  if(g.userData.fGeo)g.userData.fGeo.dispose();
  flowingChunks.delete(k);
  if(waterfallDrops.delete(k))syncMistPool();
  chunks.delete(k);
}
function wipe(){
  if(chunkBuildRaf){cancelAnimationFrame(chunkBuildRaf);chunkBuildRaf=0}
  [...chunks.keys()].forEach(drop);
  flowingChunks.clear();
  waterfallDrops.clear();
  syncMistPool();
  if(typeof clearAllSmartObjs==='function')clearAllSmartObjs();
  dirty.clear();
  N=Math.sqrt(S.h.length);
}
function mark(i){
  for(const j of [i,i-1,i+1,i-N,i+N,i-N-1,i-N+1,i+N-1,i+N+1])if(j>=0&&j<N*N)dirty.add(Math.floor(j/N/C)*100+Math.floor(j%N/C));
  if(typeof netQueueMapCell==='function')netQueueMapCell(i);
}

/* Hızlı mod için sıfır bellek tahsisli ön-hesaplanmış renk tablosu */
const FAST_PAL=new Float32Array(TERR.length*2*3);
TERR.forEach((t,ti)=>{
  const c=new THREE.Color(t[1]);
  for(let p=0;p<2;p++){
    const f=p?.94:1,o=(ti*2+p)*3;
    FAST_PAL[o]=c.r*f;FAST_PAL[o+1]=c.g*f;FAST_PAL[o+2]=c.b*f;
  }
});

function cellTint(x,z,ti,hi){
  TMP_COL.copy(COL[ti]);
  const n=noise2(x*.17,z*.17)-.5;
  const micro=(hash2(x,z)-.5)*.04;
  if(ti===2){
    TMP_COL.offsetHSL(n*.035,n*.08,n*.09+micro);
  }else if(ti===3){
    TMP_COL.offsetHSL(n*.025,n*.06,n*.07+micro);
  }else if(ti===1){
    TMP_COL.offsetHSL(n*.015,n*.05,n*.08+micro);
  }else if(ti===4){
    TMP_COL.offsetHSL(0,0,n*.11+micro);
    if(hi>=13)TMP_COL.lerp(SNOW_COL,clamp((hi-12)/6,0,.72));
  }else if(ti===6){
    TMP_COL.offsetHSL(n*.02,n*.05,n*.08+micro);
  }else{
    TMP_COL.offsetHSL(0,0,n*.04+micro);
  }
  return TMP_COL;
}

const DUMMY=new THREE.Object3D(),INST_COL=new THREE.Color(),WALL_COL=new THREE.Color();
function emitTri(P,Nr,K,x1,y1,z1,x2,y2,z2,x3,y3,z3,nx,ny,nz,r1,g1,b1,r2,g2,b2,r3,g3,b3){
  P.push(x1,y1,z1,x2,y2,z2,x3,y3,z3);
  Nr.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);
  K.push(r1,g1,b1,r2,g2,b2,r3,g3,b3);
}
function emitQuad(P,Nr,K,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,rt,gt,bt,rb,gb,bb){
  P.push(ax,ay,az,bx,by,bz,cx,cy,cz,ax,ay,az,cx,cy,cz,dx,dy,dz);
  Nr.push(nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz);
  K.push(rt,gt,bt,rb,gb,bb,rb,gb,bb,rt,gt,bt,rb,gb,bb,rt,gt,bt);
}
function emitQuad4(P,Nr,K,ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,nx,ny,nz,ra,ga,ba,rb,gb,bb,rc,gc,bc,rd,gd,bd){
  P.push(ax,ay,az,bx,by,bz,cx,cy,cz,ax,ay,az,cx,cy,cz,dx,dy,dz);
  Nr.push(nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz);
  K.push(ra,ga,ba,rb,gb,bb,rc,gc,bc,ra,ga,ba,rc,gc,bc,rd,gd,bd);
}
function isNaturalBlendTerr(ti){return ti>=1&&ti<=6}
function sampleCornerColor(gx,gz,baseTi,baseHi,blendNeighbors,out){
  let r=0,g=0,b=0,wSum=0;
  const canBlend=blendNeighbors&&isNaturalBlendTerr(baseTi);
  if(canBlend){
    const baseY=baseHi*.4+.4;
    for(let k=0;k<4;k++){
      const dx=k&1?0:-1,dz=k&2?0:-1;
      const ux=clamp(gx+dx,0,N-1),uz=clamp(gz+dz,0,N-1),j=uz*N+ux;
      const tj=S.t[j];
      if(!isNaturalBlendTerr(tj))continue;
      const hj=S.h[j],yj=hj*.4+.4;
      if(Math.abs(yj-baseY)>.85)continue;
      const w=tj===baseTi?1.35:.85;
      const c=COL[tj];
      let rr=c.r,gg=c.g,bb=c.b;
      if(tj===4&&hj>=13){
        const sf=clamp((hj-12)/6,0,.72);
        rr+=(SNOW_COL.r-rr)*sf;gg+=(SNOW_COL.g-gg)*sf;bb+=(SNOW_COL.b-bb)*sf;
      }
      r+=rr*w;g+=gg*w;b+=bb*w;wSum+=w;
    }
  }
  if(wSum<=0){
    const c=COL[baseTi];
    r=c.r;g=c.g;b=c.b;
    if(baseTi===4&&baseHi>=13){
      const sf=clamp((baseHi-12)/6,0,.72);
      r+=(SNOW_COL.r-r)*sf;g+=(SNOW_COL.g-g)*sf;b+=(SNOW_COL.b-b)*sf;
    }
  }else{
    r/=wSum;g/=wSum;b/=wSum;
  }
  const n1=noise2(gx*.13,gz*.13)-.5;
  const n2=noise2(gx*.34+17.3,gz*.34-9.1)-.5;
  const amp=blendNeighbors?1:.45;
  const lum=(n1*.11+n2*.045)*amp;
  const warm=(n1*.035-n2*.015)*amp;
  out[0]=clamp(r+lum+(baseTi===2||baseTi===1?warm:0),0,1);
  out[1]=clamp(g+lum+(baseTi===2||baseTi===3?warm*.5:0),0,1);
  out[2]=clamp(b+lum-(baseTi===2||baseTi===1?warm*.7:0),0,1);
}
function sampleWaterCorner(gx,gz,out){
  let nearLand=false;
  for(let k=0;k<4;k++){
    const dx=k&1?0:-1,dz=k&2?0:-1;
    const ux=clamp(gx+dx,0,N-1),uz=clamp(gz+dz,0,N-1);
    if(S.t[uz*N+ux]!==0){nearLand=true;break}
  }
  const base=COL[0];
  let r=base.r,g=base.g,b=base.b;
  if(nearLand){
    r+=(SHALLOW_COL.r-r)*.46;g+=(SHALLOW_COL.g-g)*.46;b+=(SHALLOW_COL.b-b)*.46;
  }
  const wv=(noise2(gx*.19,gz*.19)-.5)*.08+(noise2(gx*.43+5.1,gz*.43-3.7)-.5)*.03;
  out[0]=clamp(r+wv*.7,0,1);
  out[1]=clamp(g+wv*.95,0,1);
  out[2]=clamp(b+wv,0,1);
}
function emitUV(U,u0,v0,u1,v1){
  U.push(u0,v0,u0,v1,u1,v1,u0,v0,u1,v1,u1,v0);
}
function emitFlowQuad(P,K,U,ax,ay,az,au,av,bx,by,bz,bu,bv,cx,cy,cz,cu,cv,dx,dy,dz,du,dv,rt,gt,bt,rb,gb,bb){
  P.push(ax,ay,az,bx,by,bz,cx,cy,cz,ax,ay,az,cx,cy,cz,dx,dy,dz);
  K.push(rt,gt,bt,rb,gb,bb,rb,gb,bb,rt,gt,bt,rb,gb,bb,rt,gt,bt);
  U.push(au,av,bu,bv,cu,cv,au,av,cu,cv,du,dv);
}

function chunk(cx,cz,s){
  const isRich=renderMode==='rich',isBlock=terrainStyle==='block';
  const gp=groundPattern||'organic';
  const isOrganic=gp==='organic',isChecker=gp==='checker',isGrid=gp==='grid';
  const useUV=isRich||isOrganic||isGrid;
  const uvScale=isGrid?1:.25;
  const g=new THREE.Group(),P=[],Nr=[],K=[];
  const UV=useUV?[]:null,WP=isRich?[]:null,WN=isRich?[]:null,WK=isRich?[]:null,WUV=isRich?[]:null;
  const FP=[],FK=[],FUV=[],falls=[];
  const C00=[0,0,0],C01=[0,0,0],C11=[0,0,0],C10=[0,0,0];
  const x1=Math.min(N,(cx+1)*C),z1=Math.min(N,(cz+1)*C),h=N/2;
  const at=(x,z)=>Math.min(N-1,z+(s>>1))*N+Math.min(N-1,x+(s>>1));

  for(let z=cz*C;z<z1;z+=s)for(let x=cx*C;x<x1;x+=s){
    const i=at(x,z),ti=S.t[i],hi=S.h[i],y=top_(i);
    const a=x-h,b=Math.min(x+s,N)-h,c=z-h,d=Math.min(z+s,N)-h;

    if(ti===0){
      const edgeDefs=[[s,0,b,d,b,c],[-s,0,a,c,a,d],[0,s,a,d,b,d],[0,-s,b,c,a,c]];
      let fx=0,fz=0;
      for(let ei=0;ei<4;ei++){
        const [dx,dz,px,pz,qx,qz]=edgeDefs[ei];
        const u=x+dx,w=z+dz;
        if(u<0||w<0||u>=N||w>=N)continue;
        const ni=at(u,w),ny=top_(ni),nx=Math.sign(dx),nz=Math.sign(dz);
        if(ny<y-.05){
          const dropH=y-ny;
          fx+=nx*dropH*2;fz+=nz*dropH*2;
          if(dropH<=.55){
            /* hafif eğim: açılı hızlanan akıntı / köpüklü dere geçişi */
            const y0=y+.026,y1=ny+.032;
            const o0=-.08,o1=.24;
            const v0=y*1.15,v1=(ny-.28)*1.15,u1=s*.85;
            emitFlowQuad(FP,FK,FUV,
              px+nx*o0,y0,pz+nz*o0,0,v0,
              px+nx*o1,y1,pz+nz*o1,0,v1,
              qx+nx*o1,y1,qz+nz*o1,u1,v1,
              qx+nx*o0,y0,qz+nz*o0,u1,v0,
              .76,.94,1,.96,.99,1);
          }else{
            /* dik şelale: 2 kademeli kavisli şelale perdesi + taban köpük halkası */
            const ym=y-dropH*.36,y0=y+.024,y2=ny+.025;
            const o0=.04,o1=.13,o2=.17;
            const u1=s*.95,v0=y*1.2,vm=ym*1.2,v2=ny*1.2;
            emitFlowQuad(FP,FK,FUV,
              px+nx*o0,y0,pz+nz*o0,0,v0,
              px+nx*o1,ym,pz+nz*o1,0,vm,
              qx+nx*o1,ym,qz+nz*o1,u1,vm,
              qx+nx*o0,y0,qz+nz*o0,u1,v0,
              .96,.99,1,.74,.93,1);
            emitFlowQuad(FP,FK,FUV,
              px+nx*o1,ym,pz+nz*o1,0,vm,
              px+nx*o2,y2,pz+nz*o2,0,v2,
              qx+nx*o2,y2,qz+nz*o2,u1,v2,
              qx+nx*o1,ym,qz+nz*o1,u1,vm,
              .74,.93,1,.98,1,1);
            const tx=(qx-px)/(s||1),tz=(qz-pz)/(s||1),fl=.12;
            emitFlowQuad(FP,FK,FUV,
              px+nx*.04,ny+.035,pz+nz*.04,0,0,
              px+nx*.68-tx*fl,ny+.035,pz+nz*.68-tz*fl,0,-.75,
              qx+nx*.68+tx*fl,ny+.035,qz+nz*.68+tz*fl,u1,-.75,
              qx+nx*.04,ny+.035,qz+nz*.04,u1,0,
              .98,1,1,.75,.93,1);
            if(s===1&&dropH>=.7){
              falls.push({x:(px+qx)*.5+nx*.24,y:ny+.06,z:(pz+qz)*.5+nz*.24,dx:nx,dz:nz,drop:dropH});
            }
          }
        }else if(S.t[ni]===0&&ny>y+.05){
          const riseH=ny-y;
          fx-=nx*riseH*1.6;fz-=nz*riseH*1.6;
        }
      }
      if(Math.hypot(fx,fz)<.05){
        /* 2 kare ötedeki su eğimini algıla: basamaklar arası dere akışını sürdür */
        for(let ei=0;ei<4;ei++){
          const dx=edgeDefs[ei][0],dz=edgeDefs[ei][1];
          const u1=x+dx,w1=z+dz,u2=x+dx*2,w2=z+dz*2;
          if(u2<0||w2<0||u2>=N||w2>=N)continue;
          if(S.t[at(u1,w1)]!==0)continue;
          const ni2=at(u2,w2),ny2=top_(ni2),nx=Math.sign(dx),nz=Math.sign(dz);
          if(ny2<y-.05){fx+=nx*(y-ny2)*.7;fz+=nz*(y-ny2)*.7}
          else if(S.t[ni2]===0&&ny2>y+.05){fx-=nx*(ny2-y)*.6;fz-=nz*(ny2-y)*.6}
        }
      }
      const fMag=Math.hypot(fx,fz);
      if(fMag>.05){
        const ux=fx/fMag,uz=fz/fMag,px=-uz,pz=ux;
        const sc=.72,fy=y+.024;
        const str=clamp(fMag*.55,.35,1);
        const cr=.70+.25*str,cg=.90+.09*str,cb=.98+.02*str;
        const uA=(a*px+c*pz)*sc,vA=-(a*ux+c*uz)*sc;
        const uB=(a*px+d*pz)*sc,vB=-(a*ux+d*uz)*sc;
        const uC=(b*px+d*pz)*sc,vC=-(b*ux+d*uz)*sc;
        const uD=(b*px+c*pz)*sc,vD=-(b*ux+c*uz)*sc;
        emitFlowQuad(FP,FK,FUV,a,fy,c,uA,vA,a,fy,d,uB,vB,b,fy,d,uC,vC,b,fy,c,uD,vD,cr,cg,cb,cr,cg,cb);
      }
      if(!isRich){
        let wr,wg,wb;
        if(isChecker){
          const po=(ti*2+(((x+z)/s)&1))*3;
          wr=FAST_PAL[po];wg=FAST_PAL[po+1];wb=FAST_PAL[po+2];
          emitQuad(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,wr,wg,wb,wr,wg,wb);
        }else{
          const xEnd=Math.min(N,x+s),zEnd=Math.min(N,z+s);
          sampleWaterCorner(x,z,C00);sampleWaterCorner(x,zEnd,C01);
          sampleWaterCorner(xEnd,zEnd,C11);sampleWaterCorner(xEnd,z,C10);
          wr=(C00[0]+C01[0]+C11[0]+C10[0])*.25;
          wg=(C00[1]+C01[1]+C11[1]+C10[1])*.25;
          wb=(C00[2]+C01[2]+C11[2]+C10[2])*.25;
          emitQuad4(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,C00[0],C00[1],C00[2],C01[0],C01[1],C01[2],C11[0],C11[1],C11[2],C10[0],C10[1],C10[2]);
        }
        if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
        if(x+s<N){const low=top_(at(x+s,z));if(low<y){emitQuad(P,Nr,K,b,y,d,b,low,d,b,low,c,b,y,c,1,0,0,wr,wg,wb,wr*.78,wg*.78,wb*.78);if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale)}}
        if(x-s>=0){const low=top_(at(x-s,z));if(low<y){emitQuad(P,Nr,K,a,y,c,a,low,c,a,low,d,a,y,d,-1,0,0,wr,wg,wb,wr*.78,wg*.78,wb*.78);if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale)}}
        if(z+s<N){const low=top_(at(x,z+s));if(low<y){emitQuad(P,Nr,K,a,y,d,a,low,d,b,low,d,b,y,d,0,0,1,wr,wg,wb,wr*.78,wg*.78,wb*.78);if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale)}}
        if(z-s>=0){const low=top_(at(x,z-s));if(low<y){emitQuad(P,Nr,K,b,y,c,b,low,c,a,low,c,a,y,c,0,0,-1,wr,wg,wb,wr*.78,wg*.78,wb*.78);if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale)}}
        continue;
      }
      const u0=x*.25,v0=z*.25,u1=(x+s)*.25,v1=(z+s)*.25;
      const nearLand=(x>0&&S.t[at(x-s,z)]!==0)||(x+s<N&&S.t[at(x+s,z)]!==0)||(z>0&&S.t[at(x,z-s)]!==0)||(z+s<N&&S.t[at(x,z+s)]!==0);
      const yBed=Math.max(.02,y-.22);
      const bedC=nearLand?SHALLOW_COL:BED_COL;
      emitQuad(P,Nr,K,a,yBed,c,a,yBed,d,b,yBed,d,b,yBed,c,0,1,0,bedC.r,bedC.g,bedC.b,bedC.r,bedC.g,bedC.b);
      emitUV(UV,u0,v0,u1,v1);
      const wC=cellTint(x,z,0,hi);
      if(nearLand)wC.lerp(SHALLOW_COL,.48).lerp(FOAM_COL,.22);
      const wr=wC.r,wg=wC.g,wb=wC.b;
      emitQuad(WP,WN,WK,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,wr,wg,wb,wr,wg,wb);
      emitUV(WUV,u0,v0,u1,v1);
      for(const [dx,dz,px,pz,qx,qz] of [[s,0,b,d,b,c],[-s,0,a,c,a,d],[0,s,a,d,b,d],[0,-s,b,c,a,c]]){
        const u=x+dx,w=z+dz,low=u<0||w<0||u>=N||w>=N?0:top_(at(u,w));
        if(low<y){
          emitQuad(WP,WN,WK,px,y,pz,px,low,pz,qx,low,qz,qx,y,qz,Math.sign(dx),0,Math.sign(dz),wr,wg,wb,BED_COL.r,BED_COL.g,BED_COL.b);
          emitUV(WUV,u0,v0,u1,v1);
        }
      }
      continue;
    }

    let cr,cg,cb,useCornerCols=false;
    if(isChecker&&!isRich){
      const po=(ti*2+(((x+z)/s)&1))*3;
      cr=FAST_PAL[po];cg=FAST_PAL[po+1];cb=FAST_PAL[po+2];
      if(ti===4&&hi>=13){
        const sf=clamp((hi-12)/6,0,.72);
        cr+=(SNOW_COL.r-cr)*sf;cg+=(SNOW_COL.g-cg)*sf;cb+=(SNOW_COL.b-cb)*sf;
      }
    }else if(isChecker&&isRich){
      const col=cellTint(x,z,ti,hi);
      const cf=(((x+z)/s)&1)?.94:1;
      cr=col.r*cf;cg=col.g*cf;cb=col.b*cf;
    }else{
      const xEnd=Math.min(N,x+s),zEnd=Math.min(N,z+s);
      const blendN=isOrganic&&!isBlock;
      sampleCornerColor(x,z,ti,hi,blendN,C00);
      sampleCornerColor(x,zEnd,ti,hi,blendN,C01);
      sampleCornerColor(xEnd,zEnd,ti,hi,blendN,C11);
      sampleCornerColor(xEnd,z,ti,hi,blendN,C10);
      cr=(C00[0]+C01[0]+C11[0]+C10[0])*.25;
      cg=(C00[1]+C01[1]+C11[1]+C10[1])*.25;
      cb=(C00[2]+C01[2]+C11[2]+C10[2])*.25;
      useCornerCols=true;
    }

    const cav=s===1&&S.cav&&S.cav[i]&&S.cav[i][1]>S.cav[i][0]&&S.cav[i][1]<hi?S.cav[i]:null;
    const fY=cav?cav[0]*.4+.4:0,cY=cav?cav[1]*.4+.4:0;

    let y00=y,y01=y,y11=y,y10=y;
    if(!isBlock){
      const cc=cellCorners(x,z,s);
      y00=cc[0];y01=cc[1];y11=cc[2];y10=cc[3];
      if(cav){
        const minTop=cY+.14;
        if(y00<minTop)y00=minTop;if(y01<minTop)y01=minTop;
        if(y11<minTop)y11=minTop;if(y10<minTop)y10=minTop;
      }
    }

    if(isBlock||(y00===y&&y01===y&&y11===y&&y10===y)){
      if(useCornerCols){
        emitQuad4(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,C00[0],C00[1],C00[2],C01[0],C01[1],C01[2],C11[0],C11[1],C11[2],C10[0],C10[1],C10[2]);
      }else{
        emitQuad(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,cr,cg,cb,cr,cg,cb);
      }
      if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
    }else{
      let e1x=0,e1y=y01-y00,e1z=d-c,e2x=b-a,e2y=y11-y00,e2z=d-c;
      let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
      let il=1/(Math.hypot(nx,ny,nz)||1);
      if(useCornerCols){
        emitTri(P,Nr,K,a,y00,c,a,y01,d,b,y11,d,nx*il,ny*il,nz*il,C00[0],C00[1],C00[2],C01[0],C01[1],C01[2],C11[0],C11[1],C11[2]);
      }else{
        emitTri(P,Nr,K,a,y00,c,a,y01,d,b,y11,d,nx*il,ny*il,nz*il,cr,cg,cb,cr,cg,cb,cr,cg,cb);
      }
      e1x=b-a;e1y=y11-y00;e1z=d-c;e2x=b-a;e2y=y10-y00;e2z=0;
      nx=e1y*e2z-e1z*e2y;ny=e1z*e2x-e1x*e2z;nz=e1x*e2y-e1y*e2x;
      il=1/(Math.hypot(nx,ny,nz)||1);
      if(useCornerCols){
        emitTri(P,Nr,K,a,y00,c,b,y11,d,b,y10,c,nx*il,ny*il,nz*il,C00[0],C00[1],C00[2],C11[0],C11[1],C11[2],C10[0],C10[1],C10[2]);
      }else{
        emitTri(P,Nr,K,a,y00,c,b,y11,d,b,y10,c,nx*il,ny*il,nz*il,cr,cg,cb,cr,cg,cb,cr,cg,cb);
      }
      if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
    }

    if(cav){
      /* mağara tabanı (+Y) ve tavanı (-Y) */
      emitQuad(P,Nr,K,a,fY,c,a,fY,d,b,fY,d,b,fY,c,0,1,0,.28,.30,.32,.26,.28,.30);
      if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
      emitQuad(P,Nr,K,a,cY,c,b,cY,c,b,cY,d,a,cY,d,0,-1,0,.20,.22,.24,.18,.20,.22);
      if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
    }

    const sideDefs=[
      [s,0,b,y11,d,b,y10,c,1,0,0],
      [-s,0,a,y00,c,a,y01,d,-1,0,0],
      [0,s,a,y01,d,b,y11,d,0,0,1],
      [0,-s,b,y10,c,a,y00,c,0,0,-1]
    ];
    for(let si=0;si<4;si++){
      const sd=sideDefs[si],u=x+sd[0],w=z+sd[1];
      const inB=u>=0&&w>=0&&u<N&&w<N;
      const ni=inB?at(u,w):-1;
      const low=inB?top_(ni):0;
      const ay=sd[3],by=sd[6],topMax=ay>by?ay:by;
      if(cav){
        const nCav=inB&&S.cav&&S.cav[ni]&&S.cav[ni][1]>S.cav[ni][0]&&S.cav[ni][1]<S.h[ni]?S.cav[ni]:null;
        const nSolids=!inB?[]:nCav?[[0,nCav[0]*.4+.4],[nCav[1]*.4+.4,low]]:[[0,low]];
        let wr=cr,wg=cg,wb=cb;
        if(topMax-low>=.75&&ti!==5){
          wr+=(CLIFF_COL.r-wr)*.65;wg+=(CLIFF_COL.g-wg)*.65;wb+=(CLIFF_COL.b-wb)*.65;
        }
        /* dış duvarlar: alt katman [0..fY] ve üst tavan sarkıntısı [cY..top] */
        for(const [b0,b1] of [[0,fY],[cY,topMax]]){
          const isTopBand=b0===cY;
          const slices=subIntervals(b0,b1,nSolids);
          for(let k=0;k<slices.length;k++){
            const [s0,s1]=slices[k];
            const topA=isTopBand?Math.max(s0,Math.min(s1,ay)):s1;
            const topB=isTopBand?Math.max(s0,Math.min(s1,by)):s1;
            emitQuad(P,Nr,K,sd[2],topA,sd[4],sd[2],s0,sd[4],sd[5],s0,sd[7],sd[5],topB,sd[7],sd[8],sd[9],sd[10],wr,wg,wb,wr*.72,wg*.72,wb*.72);
            if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
          }
        }
        /* mağara iç duvarları (komşu katı ise içe dönük karanlık kaya duvarı) */
        for(let k=0;k<nSolids.length;k++){
          const lo=Math.max(fY,nSolids[k][0]),hi2=Math.min(cY,nSolids[k][1]);
          if(hi2>lo+.01){
            emitQuad(P,Nr,K,sd[5],hi2,sd[7],sd[5],lo,sd[7],sd[2],lo,sd[4],sd[2],hi2,sd[4],-sd[8],0,-sd[10],.26,.28,.30,.18,.20,.22);
            if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
          }
        }
      }else if(low<topMax-.01){
        let wr=cr,wg=cg,wb=cb;
        if(topMax-low>=.75&&ti!==5){
          wr+=(CLIFF_COL.r-wr)*.65;wg+=(CLIFF_COL.g-wg)*.65;wb+=(CLIFF_COL.b-wb)*.65;
        }
        const aLow=ay<low?ay:low,bLow=by<low?by:low;
        emitQuad(P,Nr,K,sd[2],ay,sd[4],sd[2],aLow,sd[4],sd[5],bLow,sd[7],sd[5],by,sd[7],sd[8],sd[9],sd[10],wr,wg,wb,wr*.72,wg*.72,wb*.72);
        if(useUV)emitUV(UV,x*uvScale,z*uvScale,(x+s)*uvScale,(z+s)*uvScale);
      }
    }
  }

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nr,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
  if(useUV)geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
  const landMesh=new THREE.Mesh(geo,isRich?landRich:landFast);
  if(isRich){
    landMesh.receiveShadow=true;
    landMesh.castShadow=s<3;
  }
  g.add(landMesh);

  let wGeo=null;
  if(isRich&&WP.length){
    wGeo=new THREE.BufferGeometry();
    wGeo.setAttribute('position',new THREE.Float32BufferAttribute(WP,3));
    wGeo.setAttribute('normal',new THREE.Float32BufferAttribute(WN,3));
    wGeo.setAttribute('color',new THREE.Float32BufferAttribute(WK,3));
    wGeo.setAttribute('uv',new THREE.Float32BufferAttribute(WUV,2));
    const wMesh=new THREE.Mesh(wGeo,waterMat);
    wMesh.receiveShadow=true;
    g.add(wMesh);
  }
  let fGeo=null;
  if(FP.length){
    fGeo=new THREE.BufferGeometry();
    fGeo.setAttribute('position',new THREE.Float32BufferAttribute(FP,3));
    fGeo.setAttribute('color',new THREE.Float32BufferAttribute(FK,3));
    fGeo.setAttribute('uv',new THREE.Float32BufferAttribute(FUV,2));
    const fMesh=new THREE.Mesh(fGeo,waterFlowMat);
    fMesh.renderOrder=2;
    g.add(fMesh);
  }
  g.userData={geo,wGeo,fGeo,falls,s};

  /* yakın görünümde nesneler: ağaç, çalı ve kayalar InstancedMesh ile toplu çizilir */
  if(s<3){
    const pineTrees=[],leafTrees=[],bushes=[],boulders=[];
    for(let cz2=cz*C;cz2<z1;cz2++)for(let cx2=cx*C;cx2<x1;cx2++){
      const i=cz2*N+cx2,o=S.o[i];if(!o)continue;
      const [x,z]=pos(i),y=surfY(x,z);
      const r1=hash2(cx2,cz2),r2=hash2(cx2+71,cz2+133),r3=hash2(cx2+19,cz2+251);
      const explicitRot=S.or&&S.or[i]!=null?((S.or[i]&3)*Math.PI/2):null;
      if(o==='tree'){
        const sc=.82+r1*.55,rot=explicitRot??r2*Math.PI*2;
        if(S.t[i]===3||S.h[i]>=6)pineTrees.push({x,y,z,sc,rot,r3});
        else leafTrees.push({x,y,z,sc,rot,r3});
        continue;
      }
      if(o==='bush'){
        bushes.push({x,y,z,sc:.85+r1*.45,rot:explicitRot??r2*Math.PI*2,r3});
        continue;
      }
      if(o==='rock'){
        boulders.push({x,y,z,sc:.8+r1*.5,rot:explicitRot??r2*Math.PI*2,r3});
        continue;
      }
      const makeObjGrp=rot=>{const og=new THREE.Group();og.position.set(x,y,z);og.rotation.y=rot;g.add(og);return og};
      if(o==='house'){
        const hg=makeObjGrp(explicitRot??(Math.floor(r1*4)*Math.PI)/2);
        mesh('box','#7d7a74',0,.05,0,.74,.1,.74,hg);
        mesh('box','#ece2cc',0,.28,0,.66,.38,.64,hg);
        mesh('pyr','#a64338',0,.63,0,.98,.38,.96,hg).rotation.y=Math.PI/4;
        mesh('box','#877f77',.18,.68,-.14,.13,.34,.13,hg);
        mesh('box','#ffbe55',0,.3,.325,.14,.14,.02,hg,{em:'#ff9d2e',ei:0,cast:false});
      }else if(o==='tower'){
        const og=makeObjGrp(explicitRot??0);
        mesh('cyl','#8a8780',0,.08,0,.68,.16,.68,og);
        mesh('cyl','#b8b3a8',0,.82,0,.52,1.4,.52,og);
        mesh('cyl','#9c978d',0,1.56,0,.6,.14,.6,og);
        mesh('cone','#394b74',0,1.94,0,.74,.64,.74,og);
        mesh('box','#ffbe55',0,1.25,.26,.09,.2,.03,og,{em:'#ff9d2e',ei:0,cast:false});
      }else if(o==='port'){
        const og=makeObjGrp(explicitRot??0);
        const put=(k,c,px,py,pz,sx,sy,sz,opts)=>mesh(k,c,px,py,pz,sx,sy,sz,og,opts);
        put('box','#6e4d2e',-.28,.06,-.28,.1,.32,.1);
        put('box','#6e4d2e',.28,.06,-.28,.1,.32,.1);
        put('box','#6e4d2e',-.28,.06,.28,.1,.32,.1);
        put('box','#6e4d2e',.28,.06,.28,.1,.32,.1);
        put('box','#94683d',0,.16,0,.96,.1,.96);
        put('box','#dfd7c6',.12,.38,.16,.46,.34,.38);
        put('pyr','#3b5973',.12,.66,.16,.68,.26,.58).rotation.y=Math.PI/4;
        put('box','#6b4728',-.26,.18,-.2,.22,.1,.48);
        put('cyl','#f4efe4',-.26,.36,-.2,.03,.32,.03);
      }else if(o==='camp'){
        const og=makeObjGrp(explicitRot??0);
        const put=(k,c,px,py,pz,sx,sy,sz,opts)=>mesh(k,c,px,py,pz,sx,sy,sz,og,opts);
        const p1=put('pyr','#f0e8d5',0,.38,0,.88,.72,.88);p1.rotation.y=Math.PI/4;
        put('cyl','#4a3525',0,.78,0,.04,.46,.04);
        put('box','#a8324a',.14,.92,0,.26,.14,.03);
        const p2=put('pyr','#e0d5be',-.32,.22,.24,.46,.42,.46);p2.rotation.y=Math.PI/4+.3;
        put('box','#ff922b',.28,.08,.26,.12,.09,.12,{em:'#ff7b1c',ei:.4,cast:false});
      }else if(o==='bridge'){
        const og=makeObjGrp(explicitRot??0);
        const put=(k,c,px,py,pz,sx,sy,sz,opts)=>mesh(k,c,px,py,pz,sx,sy,sz,og,opts);
        put('box','#a3a7aa',0,.22,0,.98,.11,.88);
        put('box','#777b7e',0,.32,-.39,.98,.13,.09);
        put('box','#777b7e',0,.32,.39,.98,.13,.09);
        put('cyl','#63676a',-.3,.08,-.26,.16,.24,.16);
        put('cyl','#63676a',-.3,.08,.26,.16,.24,.16);
        put('cyl','#63676a',.3,.08,-.26,.16,.24,.16);
        put('cyl','#63676a',.3,.08,.26,.16,.24,.16);
      }else if(o==='crate'){
        /* Tahta Kutu: çerçeveli ahşap sandık + çapraz çıtalar + demir köşebentler */
        const og=makeObjGrp(explicitRot??((r1-.5)*.45));
        const put=(k,c,px,py,pz,sx,sy,sz,opts)=>mesh(k,c,px,py,pz,sx,sy,sz,og,opts);
        put('box','#b88246',0,.31,0,.64,.60,.64);
        /* Üst ve alt ahşap çerçeve kirişleri */
        put('box','#6e4722',0,.04,0,.70,.08,.70);
        put('box','#6e4722',0,.58,0,.70,.08,.70);
        /* 4 dikey köşe çıtası */
        for(const sx of [-.31,.31])for(const sz of [-.31,.31]){
          put('box','#6e4722',sx,.31,sz,.08,.60,.08);
          put('box','#3f444a',sx,.58,sz,.095,.09,.095);
        }
        /* Ön-arka ve yan çapraz ahşap destekler */
        const d1=put('box','#7c5128',0,.31,.33,.66,.07,.04);d1.rotation.z=.72;
        const d2=put('box','#7c5128',0,.31,-.33,.66,.07,.04);d2.rotation.z=-.72;
        const d3=put('box','#7c5128',.33,.31,0,.04,.07,.66);d3.rotation.x=.72;
        const d4=put('box','#7c5128',-.33,.31,0,.04,.07,.66);d4.rotation.x=-.72;
      }else if(o==='barrel'){
        /* Büyük Fıçı: bombeli meşe gövde + 3 dövme demir çember + kapak kenarı ve tıpa */
        const og=makeObjGrp(explicitRot??(r2*Math.PI*2));
        const put=(k,c,px,py,pz,sx,sy,sz,opts)=>mesh(k,c,px,py,pz,sx,sy,sz,og,opts);
        put('cyl','#7c4d24',0,.14,0,.56,.28,.56);
        put('cyl','#915d2f',0,.39,0,.64,.30,.64);
        put('cyl','#7c4d24',0,.64,0,.56,.28,.56);
        /* 3 adet koyu demir çember */
        put('cyl','#353a40',0,.15,0,.60,.055,.60);
        put('cyl','#353a40',0,.39,0,.66,.06,.66);
        put('cyl','#353a40',0,.63,0,.60,.055,.60);
        /* Üst kapak içi + pirinç tıpa */
        put('cyl','#603a1a',0,.78,0,.48,.03,.48);
        put('cyl','#c99c3b',.11,.80,.06,.07,.04,.07);
      }else if(isFootprintRef(o)){
        continue;
      }else{
        const hs=houseById(o);
        if(hs){
          const fp=hs.footprint||1;
          const hg=makeObjGrp(explicitRot??0);
          if(fp===2){hg.position.x+=.5;hg.position.z+=.5}
          const st=hs.style||{};
          const wc=st.extWall||'#d8cab0',rc=st.extRoof||'#7a3b2e',tc=st.trim||'#4a321e';
          const two=(hs.stories||1)>=2,three=(hs.stories||1)>=3;
          const isCastle=st.roofType==='castle'||fp>=3;
          const wOpts=st.warmLight!==false?{em:'#ff9d2e',ei:.42,cast:false}:{};

          if(isCastle){
            /* 🏰 Gerçek çoklu kare Orta Çağ Kalesi (1×1, 2×2, 3×3, 5×5): köşe burçları, mazgallı surlar, kemerli kapı, bayraklar ve iç kule! */
            const span=fp===1?.86:fp-.24;
            const half=span/2;
            const wallCol=wc==='#d8cab0'?'#8a8d91':wc;
            const stoneDk='#65686c',iron='#2c2f34';
            const wallH=fp>=5?1.55:fp>=3?1.22:fp>=2?.95:.68;
            const wallT=fp>=3?.32:fp>=2?.22:.14;
            /* taş avlu tabanı */
            mesh('box','#777a7e',0,.06,0,span+.14,.12,span+.14,hg);
            /* 4 çevre sur duvarı (güneyde kapı boşluklu) */
            mesh('box',wallCol,0,wallH/2+.08,-half+wallT/2,span,wallH,wallT,hg);
            mesh('box',wallCol,-half+wallT/2,wallH/2+.08,0,wallT,wallH,span,hg);
            mesh('box',wallCol,half-wallT/2,wallH/2+.08,0,wallT,wallH,span,hg);
            const gateW=fp>=5?1.15:fp>=3?.86:fp>=2?.62:.34;
            const sideW=Math.max(.1,(span-gateW)/2);
            mesh('box',wallCol,-half+sideW/2,wallH/2+.08,half-wallT/2,sideW,wallH,wallT,hg);
            mesh('box',wallCol,half-sideW/2,wallH/2+.08,half-wallT/2,sideW,wallH,wallT,hg);
            /* kemerli kapı evi + demir parmaklık */
            mesh('box',stoneDk,0,wallH+.14,half-wallT/2,gateW+.36,.42,wallT+.18,hg);
            mesh('box',iron,0,wallH*.44+.08,half-.02,gateW*.78,wallH*.72,.06,hg);
            /* üst mazgal dişleri */
            const mCnt=fp>=5?7:fp>=3?5:3;
            const mSz=span/(mCnt*2.1);
            for(let mi=0;mi<mCnt;mi++){
              const p=-half+.25+(mi/(Math.max(1,mCnt-1)))*(span-.5);
              mesh('box',stoneDk,p,wallH+.16,-half+wallT/2,mSz,.18,wallT+.04,hg);
              mesh('box',stoneDk,p,wallH+.16,half-wallT/2,mSz,.18,wallT+.04,hg);
              mesh('box',stoneDk,-half+wallT/2,wallH+.16,p,wallT+.04,.18,mSz,hg);
              mesh('box',stoneDk,half-wallT/2,wallH+.16,p,wallT+.04,.18,mSz,hg);
            }
            /* 4 köşe yuvarlak taş burç kulesi + koni çatı veya mazgal + sancak */
            const tRad=fp>=5?.62:fp>=3?.44:fp>=2?.3:.18;
            const tH=wallH+(fp>=5?.95:fp>=3?.65:fp>=2?.42:.28);
            for(const [cx,cz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
              const tx=cx*(half-.04),tz=cz*(half-.04);
              mesh('cyl',wallCol,tx,tH/2+.08,tz,tRad*2,tH,tRad*2,hg);
              mesh('cyl',stoneDk,tx,tH+.14,tz,tRad*2.22,.16,tRad*2.22,hg);
              if(st.roofType==='castle'){
                mesh('cone',rc,tx,tH+.22+tRad*.95,tz,tRad*2.35,tRad*1.9,tRad*2.35,hg);
                mesh('cyl','#4a321e',tx,tH+.22+tRad*2.1,tz,.03,.42,.03,hg);
                mesh('box',rc,tx+.13,tH+.22+tRad*2.2,tz,.24,.13,.03,hg);
              }
            }
            /* İç Kale (Keep) — 2×2, 3×3 ve 5×5 kalelerin ortasında yükselen ana şato kulesi */
            if(fp>=2){
              const kW=fp>=5?2.1:fp>=3?1.28:.86;
              const kH=wallH+(three?1.55:two?1.05:.65);
              mesh('box',wallCol,0,kH/2+.08,-span*.06,kW,kH,kW*.92,hg);
              mesh('box',stoneDk,0,kH+.14,-span*.06,kW+.16,.16,kW*.92+.16,hg);
              /* ana kule çatısı veya bayraklı teras */
              mesh('cyl','#4a321e',0,kH+.55,-span*.06,.045,.75,.045,hg);
              mesh('box',rc,.24,kH+.78,-span*.06,.46,.24,.04,hg);
              /* iç kale ışıklı pencereleri */
              const wY1=wallH*.72+.2,wY2=kH-.32;
              mesh('box','#ffbe55',-kW*.24,wY2,kW*.46-span*.06+.02,.16,.22,.03,hg,wOpts);
              mesh('box','#ffbe55',kW*.24,wY2,kW*.46-span*.06+.02,.16,.22,.03,hg,wOpts);
              if(two){
                mesh('box','#ffbe55',-kW*.24,wY1,kW*.46-span*.06+.02,.15,.2,.03,hg,wOpts);
                mesh('box','#ffbe55',kW*.24,wY1,kW*.46-span*.06+.02,.15,.2,.03,hg,wOpts);
              }
              if((hs.items||[]).some(it=>it.kind==='fireplace'||it.kind==='stove')){
                mesh('box',stoneDk,kW*.3,kH+.36,-kW*.25-span*.06,.22,.56,.22,hg);
              }
            }
          }else{
            /* 1×1 veya 2×2 Orta Çağ Evi / Han / Konak */
            const scaleM=fp===2?2.05:1;
            const sx=clamp(.64+(hs.w-6)*.04,.64,.88)*scaleM;
            const sz=clamp(.62+(hs.d-6)*.04,.62,.86)*scaleM;
            const h1=.4*scaleM,h2=.34*scaleM;
            mesh('box','#6e7073',0,.06*scaleM,0,sx+.1*scaleM,.12*scaleM,sz+.1*scaleM,hg);
            mesh('box',wc,0,.12*scaleM+h1/2,0,sx,h1,sz,hg);
            let roofBase=.12*scaleM+h1;
            if(two){
              mesh('box',tc,0,roofBase,0,sx+.08*scaleM,.05*scaleM,sz+.08*scaleM,hg);
              mesh('box',wc,0,roofBase+h2/2,0,sx+.05*scaleM,h2,sz+.05*scaleM,hg);
              roofBase+=h2;
              mesh('box',tc,0,roofBase,0,sx+.08*scaleM,.04*scaleM,sz+.08*scaleM,hg);
              const wy2=roofBase-h2*.48;
              mesh('box','#ffbe55',-sx*.26,wy2,sz/2+.038*scaleM,.1*scaleM,.12*scaleM,.02*scaleM,hg,wOpts);
              mesh('box','#ffbe55',sx*.26,wy2,sz/2+.038*scaleM,.1*scaleM,.12*scaleM,.02*scaleM,hg,wOpts);
              mesh('box','#ffbe55',sx/2+.038*scaleM,wy2,0,.02*scaleM,.12*scaleM,.14*scaleM,hg,wOpts);
              mesh('box','#ffbe55',-sx/2-.038*scaleM,wy2,0,.02*scaleM,.12*scaleM,.14*scaleM,hg,wOpts);
            }
            if(three){
              mesh('box',wc,0,roofBase+h2*.45,0,sx+.04*scaleM,h2*.9,sz+.04*scaleM,hg);
              roofBase+=h2*.9;
            }
            if(st.roofType==='flat'){
              mesh('box',rc,0,roofBase+.04*scaleM,0,sx+.1*scaleM,.07*scaleM,sz+.1*scaleM,hg);
              mesh('box',tc,0,roofBase+.08*scaleM,0,sx+.05*scaleM,.04*scaleM,sz+.05*scaleM,hg);
            }else if(st.roofType==='dome'){
              mesh('dome',rc,0,roofBase,0,sx+.14*scaleM,.52*scaleM,sz+.14*scaleM,hg);
            }else{
              mesh('pyr',rc,0,roofBase+.2*scaleM,0,sx*1.42,.44*scaleM,sz*1.42,hg).rotation.y=Math.PI/4;
            }
            mesh('box',tc,0,.22*scaleM,sz/2+.015*scaleM,.18*scaleM,.32*scaleM,.03*scaleM,hg);
            mesh('ball','#c99a2e',.05*scaleM,.21*scaleM,sz/2+.035*scaleM,.04*scaleM,.04*scaleM,.04*scaleM,hg);
            const wy1=.12*scaleM+h1*.52;
            mesh('box','#ffbe55',-sx*.28,wy1,sz/2+.012*scaleM,.11*scaleM,.13*scaleM,.02*scaleM,hg,wOpts);
            mesh('box','#ffbe55',sx*.28,wy1,sz/2+.012*scaleM,.11*scaleM,.13*scaleM,.02*scaleM,hg,wOpts);
            mesh('box','#ffbe55',sx/2+.012*scaleM,wy1,0,.02*scaleM,.13*scaleM,.14*scaleM,hg,wOpts);
            mesh('box','#ffbe55',-sx/2-.012*scaleM,wy1,0,.02*scaleM,.13*scaleM,.14*scaleM,hg,wOpts);
            if((hs.items||[]).some(it=>it.kind==='fireplace'||it.kind==='stove')){
              mesh('box','#777a7d',sx*.24,roofBase+.24*scaleM,-sz*.2,.13*scaleM,.42*scaleM,.13*scaleM,hg);
            }
          }
        }else{
          const co=customObjById(o);
          if(co&&co.parts.length){
            const rot=explicitRot??(co.randRot?(Math.floor(r1*4)*Math.PI)/2:0);
            const cg=makeObjGrp(rot);
            const smart=typeof isSmartObj==='function'&&isSmartObj(co);
            const needOwnGlow=smart&&(co.behaviors||[]).some(b=>b.type==='nearGlow'||b.type==='nightGlow');
            const pEntries=smart?[]:null;
            co.parts.forEach(p=>{
              const opts=p.em?{em:p.c,ei:.45,cast:false}:{};
              const m=mesh(p.g,p.c,p.x,p.y,p.z,p.sx,p.sy,p.sz,cg,opts);
              let ownMat=false;
              if(needOwnGlow&&p.em&&m.material&&typeof m.material.clone==='function'){
                m.material=m.material.clone();
                ownMat=true;
              }
              const rx=(p.rx||0)*Math.PI/180,ry=(p.ry||0)*Math.PI/180,rz=(p.rz||0)*Math.PI/180;
              if(rx||ry||rz)m.rotation.set(rx,ry,rz);
              if(pEntries)pEntries.push({mesh:m,tag:p.tag||'',ownMat,bx:p.x,by:p.y,bz:p.z,bsx:p.sx,bsy:p.sy,bsz:p.sz,brx:rx,bry:ry,brz:rz});
            });
            if(pEntries&&typeof registerSmartObj==='function')registerSmartObj(cz*100+cx,co,x,y,z,pEntries);
          }
        }
      }
    }

    if(pineTrees.length){
      const trk=new THREE.InstancedMesh(G.cyl,mat('#66462c',{r:.9}),pineTrees.length);
      const c1=new THREE.InstancedMesh(G.cone,mat('#ffffff',{r:.85}),pineTrees.length);
      const c2=new THREE.InstancedMesh(G.cone,mat('#ffffff',{r:.85}),pineTrees.length);
      if(isRich)trk.castShadow=trk.receiveShadow=c1.castShadow=c1.receiveShadow=c2.castShadow=c2.receiveShadow=true;
      pineTrees.forEach((t,idx)=>{
        DUMMY.rotation.set(0,t.rot,0);
        DUMMY.position.set(t.x,t.y+.18*t.sc,t.z);DUMMY.scale.set(.13*t.sc,.36*t.sc,.13*t.sc);DUMMY.updateMatrix();
        trk.setMatrixAt(idx,DUMMY.matrix);
        DUMMY.position.set(t.x,t.y+.56*t.sc,t.z);DUMMY.scale.set(.74*t.sc,.62*t.sc,.74*t.sc);DUMMY.updateMatrix();
        c1.setMatrixAt(idx,DUMMY.matrix);
        DUMMY.position.set(t.x,t.y+.88*t.sc,t.z);DUMMY.scale.set(.54*t.sc,.54*t.sc,.54*t.sc);DUMMY.updateMatrix();
        c2.setMatrixAt(idx,DUMMY.matrix);
        INST_COL.set('#285436').offsetHSL((t.r3-.5)*.04,0,(t.r3-.5)*.08);
        c1.setColorAt(idx,INST_COL);
        INST_COL.offsetHSL(0,0,.04);
        c2.setColorAt(idx,INST_COL);
      });
      g.add(trk,c1,c2);
    }

    if(leafTrees.length){
      const trk=new THREE.InstancedMesh(G.cyl,mat('#6b4a30',{r:.9}),leafTrees.length);
      const crn=new THREE.InstancedMesh(G.dome,mat('#ffffff',{r:.86}),leafTrees.length);
      if(isRich)trk.castShadow=trk.receiveShadow=crn.castShadow=crn.receiveShadow=true;
      leafTrees.forEach((t,idx)=>{
        DUMMY.rotation.set(0,t.rot,0);
        DUMMY.position.set(t.x,t.y+.2*t.sc,t.z);DUMMY.scale.set(.14*t.sc,.4*t.sc,.14*t.sc);DUMMY.updateMatrix();
        trk.setMatrixAt(idx,DUMMY.matrix);
        DUMMY.position.set(t.x,t.y+.56*t.sc,t.z);DUMMY.scale.set(.76*t.sc,.64*t.sc,.76*t.sc);DUMMY.updateMatrix();
        crn.setMatrixAt(idx,DUMMY.matrix);
        INST_COL.set('#3b6e3c').offsetHSL((t.r3-.5)*.06,0,(t.r3-.5)*.1);
        crn.setColorAt(idx,INST_COL);
      });
      g.add(trk,crn);
    }

    if(bushes.length){
      const bsh=new THREE.InstancedMesh(G.dome,mat('#ffffff',{r:.88}),bushes.length*3);
      if(isRich)bsh.castShadow=bsh.receiveShadow=true;
      bushes.forEach((b,idx)=>{
        const ca=Math.cos(b.rot),sa=Math.sin(b.rot);
        DUMMY.rotation.set(0,b.rot,0);
        DUMMY.position.set(b.x,b.y+.06*b.sc,b.z);
        DUMMY.scale.set(.74*b.sc,.56*b.sc,.70*b.sc);DUMMY.updateMatrix();
        bsh.setMatrixAt(idx*3,DUMMY.matrix);
        DUMMY.position.set(b.x+ca*.26*b.sc,b.y+.04*b.sc,b.z+sa*.26*b.sc);
        DUMMY.scale.set(.52*b.sc,.44*b.sc,.50*b.sc);DUMMY.updateMatrix();
        bsh.setMatrixAt(idx*3+1,DUMMY.matrix);
        DUMMY.position.set(b.x-ca*.22*b.sc+sa*.18*b.sc,b.y+.04*b.sc,b.z-sa*.22*b.sc-ca*.18*b.sc);
        DUMMY.scale.set(.48*b.sc,.42*b.sc,.48*b.sc);DUMMY.updateMatrix();
        bsh.setMatrixAt(idx*3+2,DUMMY.matrix);
        INST_COL.set('#386f34').offsetHSL((b.r3-.5)*.05,.04,(b.r3-.5)*.08);
        bsh.setColorAt(idx*3,INST_COL);
        INST_COL.offsetHSL(.02,0,.05);
        bsh.setColorAt(idx*3+1,INST_COL);
        INST_COL.offsetHSL(-.02,0,-.04);
        bsh.setColorAt(idx*3+2,INST_COL);
      });
      g.add(bsh);
    }

    if(boulders.length){
      const rk=new THREE.InstancedMesh(G.rock,mat('#ffffff',{r:.92}),boulders.length*2);
      if(isRich)rk.castShadow=rk.receiveShadow=true;
      boulders.forEach((b,idx)=>{
        DUMMY.rotation.set(b.r3*1.2,b.rot,b.r3*.7);
        DUMMY.position.set(b.x,b.y+.18*b.sc,b.z);DUMMY.scale.set(b.sc,.78*b.sc,b.sc*.92);DUMMY.updateMatrix();
        rk.setMatrixAt(idx*2,DUMMY.matrix);
        DUMMY.rotation.set(b.rot,b.r3*2,0);
        DUMMY.position.set(b.x+Math.cos(b.rot)*.24,b.y+.11*b.sc,b.z+Math.sin(b.rot)*.24);
        DUMMY.scale.set(.52*b.sc,.46*b.sc,.5*b.sc);DUMMY.updateMatrix();
        rk.setMatrixAt(idx*2+1,DUMMY.matrix);
        INST_COL.set('#7a7e82').offsetHSL(0,0,(b.r3-.5)*.12);
        rk.setColorAt(idx*2,INST_COL);
        INST_COL.offsetHSL(0,0,-.06);
        rk.setColorAt(idx*2+1,INST_COL);
      });
      g.add(rk);
    }
  }

  if(s<3)for(let cz2=cz*C;cz2<z1;cz2++)for(let cx2=cx*C;cx2<x1;cx2++){
    const i=cz2*N+cx2,ti=S.t[i];
    if(ti!==7&&ti!==8)continue;
    const [x,z]=pos(i),y=top_(i),put=(k,c,px,py,pz,sx,sy,sz)=>mesh(k,c,px,py,pz,sx,sy,sz,g);
    const hasX=(cx2>0&&S.t[i-1]===ti)||(cx2<N-1&&S.t[i+1]===ti);
    const hasZ=(cz2>0&&S.t[i-N]===ti)||(cz2<N-1&&S.t[i+N]===ti);
    if(ti===7){
      if(hasX||!hasZ)put('box','#ded3ba',x,y+.025,z,.94,.04,.34);
      if(hasZ)put('box','#ded3ba',x,y+.025,z,.34,.04,.94);
    }else if(ti===8){
      if(hasX||!hasZ){
        for(const ox of [-.32,0,.32])put('box','#5b3f29',x+ox,y+.025,z,.1,.04,.58);
        put('box','#c5cfd4',x,y+.06,z-.18,1,.04,.07);
        put('box','#c5cfd4',x,y+.06,z+.18,1,.04,.07);
      }
      if(hasZ){
        for(const oz of [-.32,0,.32])put('box','#5b3f29',x,y+.025,z+oz,.58,.04,.1);
        put('box','#c5cfd4',x-.18,y+.06,z,.07,.04,1);
        put('box','#c5cfd4',x+.18,y+.06,z,.07,.04,1);
      }
    }
  }
  return g;
}
function mountChunk(k,g){
  chunks.set(k,g);world.add(g);
  if(g.userData.fGeo)flowingChunks.add(k);
  if(g.userData.falls&&g.userData.falls.length){waterfallDrops.set(k,g.userData.falls);syncMistPool()}
}
function refresh(){
  const s=walk||dist<95?1:dist<210?2:dist<440?4:dist<720?8:16;
  const far=(walk?96:Math.max(88,dist*1.48))+C*.72;
  const pending=[];
  for(let cz=0;cz*C<N;cz++)for(let cx=0;cx*C<N;cx++){
    const k=cz*100+cx;
    const d2=Math.hypot((cx+.5)*C-N/2-target.x,(cz+.5)*C-N/2-target.z);
    if(d2>=far){drop(k);dirty.delete(k);continue}
    const existing=chunks.get(k);
    if(existing&&existing.userData.s===s&&!dirty.has(k))continue;
    if(dirty.has(k)){
      dirty.delete(k);
      drop(k);
      const g=chunk(cx,cz,s);
      mountChunk(k,g);
    }else{
      pending.push({cx,cz,k,d2});
    }
  }
  if(pending.length){
    pending.sort((a,b)=>a.d2-b.d2);
    const t0=performance.now();
    const budget=renderMode==='rich'?7.5:5.0;
    let idx=0;
    while(idx<pending.length){
      const item=pending[idx++];
      drop(item.k);
      const g=chunk(item.cx,item.cz,s);
      mountChunk(item.k,g);
      if(performance.now()-t0>=budget)break;
    }
    if(idx<pending.length&&!chunkBuildRaf){
      chunkBuildRaf=requestAnimationFrame(()=>{
        chunkBuildRaf=0;
        if(R&&!playing&&!camGoal){refresh();if(mode!=='game')R.render(scene,cam)}
      });
    }
  }
}
