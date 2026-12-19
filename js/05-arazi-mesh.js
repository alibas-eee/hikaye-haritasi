/* deterministik gürültü ve topografya yardımcıları */
const hash2=(x,z)=>{let h=Math.imul(x|0,374761393)+Math.imul(z|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const noise2=(x,z)=>{
  const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
  const a=hash2(xi,zi),b=hash2(xi+1,zi),c=hash2(xi,zi+1),d=hash2(xi+1,zi+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
};
const FLAT_OBJ=new Set(['house','tower','port','camp','bridge']);
const isFlatObj=o=>!!o&&(FLAT_OBJ.has(o)||!!customObjById(o)?.flat);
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

const C=64,chunks=new Map(),dirty=new Set(),pins=new THREE.Group();scene.add(pins);
const cast=new THREE.Group(),relics=new THREE.Group(),arcs=new THREE.Group(),lettersGroup=new THREE.Group(),trails=new THREE.Group(),placesGroup=new THREE.Group(),tags={};
scene.add(cast,relics,arcs,lettersGroup,trails,placesGroup);
const landRich=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.02,bumpMap:landBumpTex,bumpScale:.045});
const landFast=new THREE.MeshLambertMaterial({vertexColors:true});
const waterMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.14,metalness:.14,transparent:true,opacity:.84,bumpMap:waterBumpTex,bumpScale:.03});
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
  chunks.delete(k);
}
function wipe(){
  if(chunkBuildRaf){cancelAnimationFrame(chunkBuildRaf);chunkBuildRaf=0}
  [...chunks.keys()].forEach(drop);
  if(typeof clearAllSmartObjs==='function')clearAllSmartObjs();
  dirty.clear();
  N=Math.sqrt(S.h.length);
}
function mark(i){for(const j of [i,i-1,i+1,i-N,i+N,i-N-1,i-N+1,i+N-1,i+N+1])if(j>=0&&j<N*N)dirty.add(Math.floor(j/N/C)*100+Math.floor(j%N/C))}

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
function emitUV(U,u0,v0,u1,v1){
  U.push(u0,v0,u0,v1,u1,v1,u0,v0,u1,v1,u1,v0);
}

function chunk(cx,cz,s){
  const isRich=renderMode==='rich',isBlock=terrainStyle==='block';
  const g=new THREE.Group(),P=[],Nr=[],K=[];
  const UV=isRich?[]:null,WP=isRich?[]:null,WN=isRich?[]:null,WK=isRich?[]:null,WUV=isRich?[]:null;
  const x1=Math.min(N,(cx+1)*C),z1=Math.min(N,(cz+1)*C),h=N/2;
  const at=(x,z)=>Math.min(N-1,z+(s>>1))*N+Math.min(N-1,x+(s>>1));

  for(let z=cz*C;z<z1;z+=s)for(let x=cx*C;x<x1;x+=s){
    const i=at(x,z),ti=S.t[i],hi=S.h[i],y=top_(i);
    const a=x-h,b=Math.min(x+s,N)-h,c=z-h,d=Math.min(z+s,N)-h;

    if(ti===0){
      if(!isRich){
        const po=(ti*2+(((x+z)/s)&1))*3;
        const wr=FAST_PAL[po],wg=FAST_PAL[po+1],wb=FAST_PAL[po+2];
        emitQuad(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,wr,wg,wb,wr,wg,wb);
        if(x+s<N){const low=top_(at(x+s,z));if(low<y)emitQuad(P,Nr,K,b,y,d,b,low,d,b,low,c,b,y,c,1,0,0,wr,wg,wb,wr*.78,wg*.78,wb*.78)}
        if(x-s>=0){const low=top_(at(x-s,z));if(low<y)emitQuad(P,Nr,K,a,y,c,a,low,c,a,low,d,a,y,d,-1,0,0,wr,wg,wb,wr*.78,wg*.78,wb*.78)}
        if(z+s<N){const low=top_(at(x,z+s));if(low<y)emitQuad(P,Nr,K,a,y,d,a,low,d,b,low,d,b,y,d,0,0,1,wr,wg,wb,wr*.78,wg*.78,wb*.78)}
        if(z-s>=0){const low=top_(at(x,z-s));if(low<y)emitQuad(P,Nr,K,b,y,c,b,low,c,a,low,c,a,y,c,0,0,-1,wr,wg,wb,wr*.78,wg*.78,wb*.78)}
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

    let cr,cg,cb;
    if(isRich){
      const col=cellTint(x,z,ti,hi);
      cr=col.r;cg=col.g;cb=col.b;
    }else{
      const po=(ti*2+(((x+z)/s)&1))*3;
      cr=FAST_PAL[po];cg=FAST_PAL[po+1];cb=FAST_PAL[po+2];
      if(ti===4&&hi>=13){
        const sf=clamp((hi-12)/6,0,.72);
        cr+=(SNOW_COL.r-cr)*sf;cg+=(SNOW_COL.g-cg)*sf;cb+=(SNOW_COL.b-cb)*sf;
      }
    }

    let y00=y,y01=y,y11=y,y10=y;
    if(!isBlock){
      const cc=cellCorners(x,z,s);
      y00=cc[0];y01=cc[1];y11=cc[2];y10=cc[3];
    }

    if(isBlock||(y00===y&&y01===y&&y11===y&&y10===y)){
      emitQuad(P,Nr,K,a,y,c,a,y,d,b,y,d,b,y,c,0,1,0,cr,cg,cb,cr,cg,cb);
      if(isRich)emitUV(UV,x*.25,z*.25,(x+s)*.25,(z+s)*.25);
    }else{
      let e1x=0,e1y=y01-y00,e1z=d-c,e2x=b-a,e2y=y11-y00,e2z=d-c;
      let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
      let il=1/(Math.hypot(nx,ny,nz)||1);
      emitTri(P,Nr,K,a,y00,c,a,y01,d,b,y11,d,nx*il,ny*il,nz*il,cr,cg,cb,cr,cg,cb,cr,cg,cb);
      e1x=b-a;e1y=y11-y00;e1z=d-c;e2x=b-a;e2y=y10-y00;e2z=0;
      nx=e1y*e2z-e1z*e2y;ny=e1z*e2x-e1x*e2z;nz=e1x*e2y-e1y*e2x;
      il=1/(Math.hypot(nx,ny,nz)||1);
      emitTri(P,Nr,K,a,y00,c,b,y11,d,b,y10,c,nx*il,ny*il,nz*il,cr,cg,cb,cr,cg,cb,cr,cg,cb);
      if(isRich)emitUV(UV,x*.25,z*.25,(x+s)*.25,(z+s)*.25);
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
      const low=inB?top_(at(u,w)):0;
      const ay=sd[3],by=sd[6],topMax=ay>by?ay:by;
      if(low<topMax-.01){
        let wr=cr,wg=cg,wb=cb;
        if(topMax-low>=.75&&ti!==5){
          wr+=(CLIFF_COL.r-wr)*.65;wg+=(CLIFF_COL.g-wg)*.65;wb+=(CLIFF_COL.b-wb)*.65;
        }
        const aLow=ay<low?ay:low,bLow=by<low?by:low;
        emitQuad(P,Nr,K,sd[2],ay,sd[4],sd[2],aLow,sd[4],sd[5],bLow,sd[7],sd[5],by,sd[7],sd[8],sd[9],sd[10],wr,wg,wb,wr*.72,wg*.72,wb*.72);
        if(isRich)emitUV(UV,x*.25,z*.25,(x+s)*.25,(z+s)*.25);
      }
    }
  }

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nr,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
  if(isRich)geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));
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
  g.userData={geo,wGeo,s};

  /* yakın görünümde nesneler: ağaç ve kayalar InstancedMesh ile toplu çizilir */
  if(s<3){
    const pineTrees=[],leafTrees=[],boulders=[];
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
      chunks.set(k,g);world.add(g);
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
      chunks.set(item.k,g);world.add(g);
      if(performance.now()-t0>=budget)break;
    }
    if(idx<pending.length&&!chunkBuildRaf){
      chunkBuildRaf=requestAnimationFrame(()=>{
        chunkBuildRaf=0;
        if(R&&!playing&&!walk&&!camGoal){refresh();R.render(scene,cam)}
      });
    }
  }
}
