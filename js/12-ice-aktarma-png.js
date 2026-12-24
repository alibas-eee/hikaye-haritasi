/* harita ve olay verisi uygulama / dışarıdan yükleme */
function stripExt(fn){
  return String(fn||'').replace(/\.(harita|olay)\.json$/i,'').replace(/\.json$/i,'');
}
function applyMapData(m,opts={}){
  const oldN=N,newN=m.size;
  if(opts.clearCells){
    S.events.forEach(e=>{e.cell=null});
    S.characters.forEach(c=>{c.k=[]});
    S.items.forEach(it=>{it.k=it.k.filter(x=>!(typeof x[1]==='string'&&x[1].startsWith('g:')))});
  }else if(oldN&&oldN!==newN){
    S.events.forEach(e=>{if(e.cell!=null)e.cell=remapCell(e.cell,oldN,newN)});
    S.characters.forEach(c=>{c.k=c.k.map(([d,cell])=>[d,remapCell(cell,oldN,newN)]).filter(x=>x[1]!=null)});
    S.items.forEach(it=>{
      it.k=it.k.map(([d,h])=>{
        if(typeof h==='string'&&h.startsWith('g:')){
          const mc=remapCell(+h.slice(2),oldN,newN);
          return mc!=null?[d,'g:'+mc]:null;
        }
        return [d,h];
      }).filter(Boolean);
    });
  }
  S.h=Uint8Array.from(m.h);
  S.t=Uint8Array.from(m.t);
  S.o={...(m.o||{})};
  S.or={...(m.or||{})};
  S.cav={};if(m.cav)for(const j in m.cav)S.cav[j]=[...m.cav[j]];
  S.k={...(m.k||{})};
  S.places=Array.isArray(m.places)?m.places.map(p=>({...p})):[];
  if(Array.isArray(m.customObjs))S.customObjs=normCustomObjs(m.customObjs);
  if(Array.isArray(m.houses))S.houses=normHouses(m.houses);
  S.mapName=m.name||'Harita';
  if(typeof rebuildMapObjTools==='function')rebuildMapObjTools();
  pathCache.clear();
  hist=[];wipe();
  for(const j in S.k){const e=at(j,S.day);put(+j,e[1],e[2])}
  cancelGlide();
  if(!walk){
    if(newN>=1000){yaw=0;pitch=1.2;dist=1100;target.set(0,0,0)}
    else if(opts.camera){yaw=opts.camera.yaw;pitch=opts.camera.pitch;dist=opts.camera.dist;target.set(...opts.camera.target)}
    else{yaw=-.16;pitch=.66;dist=Math.max(46,Math.round(newN*.68));target.set(0,1,0)}
  }
  S.events.forEach(e=>{
    if(!e.placeId&&e.cell!=null&&(!e.worldId||e.worldId===S.activeWorld)){
      const match=S.places.find(p=>p.cell===e.cell);
      if(match)e.placeId=match.id;
    }
  });
  if($('mapName'))$('mapName').value=S.mapName;
  if(typeof syncActiveWorldToList==='function')syncActiveWorldToList();
  if(typeof syncWorldUI==='function')syncWorldUI();
  build();story();save('map');
  if(!opts.silent)$('status').textContent=`Harita yüklendi: ${S.mapName} (${newN}×${newN})`;
}
function applyStoryData(st,opts={}){
  Object.assign(S,{events:st.events,characters:st.characters,items:st.items,secrets:st.secrets,lore:st.lore||[],day:st.day,maxDay:st.maxDay,storyName:st.name||'Olaylar'});
  S.events.forEach(e=>{
    if(!e.placeId&&e.cell!=null&&(!e.worldId||e.worldId===S.activeWorld)){
      const match=S.places.find(p=>p.cell===e.cell);
      if(match)e.placeId=match.id;
    }
  });
  sel=0;only='';plotOnly='';
  for(const j in S.k){const e=at(j,S.day);put(+j,e[1],e[2])}
  if($('storyName'))$('storyName').value=S.storyName;
  build();story();save('story');
  if(!opts.silent){
    const extra=st.scaledFrom?` (${st.scaledFrom}→${N} ölçeklendi)`:'';
    $('status').textContent=`Olay verisi yüklendi: ${S.storyName} (${S.events.length} olay)${extra}`;
  }
}
function packBundle(s){
  if(typeof syncActiveWorldToList==='function')syncActiveWorldToList(s);
  const m=packMap(s),st=packStory(s);
  const worlds=(Array.isArray(s.worlds)&&s.worlds.length?s.worlds:[]).map(w=>({
    id:w.id,
    name:w.name||'Dünya',
    atmo:w.atmo||'',
    map:packMap({h:w.h,t:w.t,o:w.o,or:w.or||{},cav:w.cav||{},k:w.k,places:w.places||[],mapName:w.name,mapAt:s.mapAt,at:s.at,customObjs:[]})
  }));
  const out={
    kind:'hikaye',
    v:4,
    at:s.at||Date.now(),
    name:s.storyName||s.mapName||'Birleşik Hikâye',
    map:m,
    story:st
  };
  if(worlds.length>1||(s.portals&&s.portals.length)||(worlds[0]&&worlds[0].atmo)){
    out.activeWorld=s.activeWorld||worlds[0]?.id||'w_main';
    out.worlds=worlds;
    out.portals=s.portals||[];
  }
  return out;
}
function importJsonObject(d,hint,fileName=''){
  const base=stripExt(fileName);
  const hasNestedBundle=d&&typeof d==='object'&&(d.kind==='hikaye'||(d.map&&d.story));
  if(hasNestedBundle){
    const rawM=d.map?{...d.map,kind:'harita',name:d.map.name||d.name||base||'Harita'}:null;
    const rawSt=d.story?{...d.story,kind:'olay',name:d.story.name||d.name||base||'Hikâye'}:null;
    const m=rawM?unpackMap(rawM,base||'Harita'):null;
    const unpackedWorlds=[];
    if(Array.isArray(d.worlds)&&d.worlds.length){
      d.worlds.forEach((w,wi)=>{
        const wm=w&&w.map?unpackMap({...w.map,kind:'harita',name:w.name||w.map.name||('Dünya '+(wi+1))}):null;
        if(wm)unpackedWorlds.push({id:String(w.id||('w_'+wi)),name:String(w.name||wm.name||'Dünya'),atmo:String(w.atmo||''),size:wm.size,h:wm.h,t:wm.t,o:wm.o,or:wm.or||{},cav:wm.cav||{},k:wm.k,places:wm.places});
      });
    }
    const targetN=m?m.size:(unpackedWorlds[0]?.size||N);
    const wSizes=unpackedWorlds.length?new Map(unpackedWorlds.map(w=>[w.id,w.size])):null;
    const st=rawSt?unpackStory(rawSt,targetN,base||'Hikâye',wSizes):null;
    if(!m&&!st&&!unpackedWorlds.length){$('status').textContent='Geçersiz hikâye paketi';return false}
    if(unpackedWorlds.length){
      if(m&&Array.isArray(m.customObjs))S.customObjs=normCustomObjs(m.customObjs);
      if(m&&Array.isArray(m.houses))S.houses=normHouses(m.houses);
      S.worlds=unpackedWorlds;
      S.portals=normPortals(d.portals,S.worlds);
      const actId=S.worlds.some(w=>w.id===d.activeWorld)?d.activeWorld:S.worlds[0].id;
      S.activeWorld=actId;
      const aw=S.worlds.find(w=>w.id===actId)||S.worlds[0];
      Object.assign(S,{h:aw.h,t:aw.t,o:aw.o,or:aw.or,cav:aw.cav||(aw.cav={}),k:aw.k,places:aw.places,mapName:aw.name});
      N=aw.size;
      if($('mapName'))$('mapName').value=S.mapName;
      if(typeof rebuildMapObjTools==='function')rebuildMapObjTools();
      pathCache.clear();hist=[];wipe();
      for(const j in S.k){const e=at(j,S.day);put(+j,e[1],e[2])}
      if(typeof syncWorldUI==='function')syncWorldUI();
    }else if(m){
      S.worlds=[{id:'w_main',name:m.name||'Ana Dünya',atmo:'',size:m.size,h:m.h,t:m.t,o:m.o,or:m.or||{},cav:m.cav||{},k:m.k,places:m.places}];
      S.activeWorld='w_main';
      S.portals=[];
      applyMapData(m,{silent:true});
    }
    if(st)applyStoryData(st,{silent:true});
    else{build();story();save('both')}
    const wInfo=S.worlds.length>1?` · ${S.worlds.length} dünya`:'';
    $('status').textContent=`Hikaye yüklendi (${S.mapName} + ${S.storyName} · ${S.events.length} olay${wInfo})`;
    return true;
  }
  const hasMap=d&&typeof d==='object'&&(typeof d.c==='string'||(Array.isArray(d.h)&&Array.isArray(d.t)));
  const hasStory=d&&typeof d==='object'&&Array.isArray(d.events);
  if(hasMap&&hasStory){
    const m=unpackMap({...d,kind:'harita'},base||'Harita');
    const st=unpackStory({...d,kind:'olay'},m?m.size:N,base||'Olaylar');
    if(m)applyMapData(m,{silent:true});
    if(st)applyStoryData(st,{silent:true});
    $('status').textContent=`Hikaye yüklendi (${S.mapName} + ${S.storyName} · ${S.events.length} olay)`;
    return true;
  }
  if(d?.kind==='harita'||hasMap){
    const m=unpackMap(d,base||'Harita');
    if(!m){$('status').textContent='Geçersiz harita dosyası';return false}
    applyMapData(m);
    return true;
  }
  if(d?.kind==='olay'||hasStory){
    const st=unpackStory(d,N,base||'Olaylar');
    if(!st){$('status').textContent='Geçersiz olay dosyası';return false}
    applyStoryData(st);
    return true;
  }
  $('status').textContent=hint==='map'?'Bu dosya bir harita verisi (.harita.json) değil':hint==='bundle'?'Bu dosyada harita ve olay verisi bulunamadı':'Bu dosya bir olay verisi (.olay.json) değil';
  return false;
}
async function handleFiles(fileList,hint){
  if(!ready||!fileList||!fileList.length)return;
  for(const f of [...fileList]){
    try{
      const parsed=JSON.parse(await f.text());
      importJsonObject(parsed,hint,f.name);
    }catch(e){
      $('status').textContent=`${f.name} okunamadı (geçerli JSON değil)`;
    }
  }
}


/* PNG / Görselden 3D Harita Oluşturucu */
let pngImg=null,pngFileBase='Görsel Harita';
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
  let h=0,s=0;
  if(max!==min){
    const d=max-min;
    s=l>.5?d/(2-max-min):d/(max+min);
    if(max===r)h=(g-b)/d+(g<b?6:0);
    else if(max===g)h=(b-r)/d+2;
    else h=(r-g)/d+4;
    h/=6;
  }
  return [h*360,s,l];
}
function loadPngImageFile(file){
  if(!file)return;
  pngFileBase=stripExt(file.name)||'Görsel Harita';
  const url=URL.createObjectURL(file);
  const im=new Image();
  im.onload=()=>{
    URL.revokeObjectURL(url);
    pngImg=im;
    const prev=$('pngPrev'),ctx=prev.getContext('2d');
    ctx.clearRect(0,0,64,64);
    const sc=Math.min(64/im.width,64/im.height);
    const dw=Math.round(im.width*sc),dh=Math.round(im.height*sc);
    ctx.drawImage(im,Math.floor((64-dw)/2),Math.floor((64-dh)/2),dw,dh);
    $('pngPrevWrap').hidden=false;
    $('pngMeta').textContent=`${pngFileBase} (${im.naturalWidth}×${im.naturalHeight})`;
    $('pngBuildBtn').disabled=false;
    if(mode!=='png')setMode('png');
    buildMapFromPng();
  };
  im.onerror=()=>{
    URL.revokeObjectURL(url);
    $('status').textContent='Görsel okunamadı (PNG/JPG/WebP desteklenir)';
  };
  im.src=url;
}
function buildMapFromPng(){
  if(!pngImg||!ready)return;
  stop();
  const M=clamp(Math.round(+$('pngSize').value)||128,32,512);
  const convMode=$('pngMode').value||'color';
  const maxH=clamp(Math.round(+$('pngMaxH').value)||14,2,HMAX);
  const seaThr=clamp((+$('pngSea').value||32)/100,0,1);
  const invert=$('pngInvert').checked;
  const doSmooth=$('pngSmooth').checked;

  const cv=document.createElement('canvas');
  cv.width=M;cv.height=M;
  const cx=cv.getContext('2d');
  // Preserve aspect ratio centered on water background
  cx.fillStyle='#1f6382';
  cx.fillRect(0,0,M,M);
  const scale=Math.min(M/pngImg.naturalWidth,M/pngImg.naturalHeight);
  const dw=Math.max(1,Math.round(pngImg.naturalWidth*scale));
  const dh=Math.max(1,Math.round(pngImg.naturalHeight*scale));
  const ox=Math.floor((M-dw)/2),oy=Math.floor((M-dh)/2);
  cx.imageSmoothingEnabled=true;
  cx.drawImage(pngImg,ox,oy,dw,dh);
  const data=cx.getImageData(0,0,M,M).data;

  const hArr=new Uint8Array(M*M);
  const tArr=new Uint8Array(M*M);
  const rawElev=new Float32Array(M*M);

  for(let i=0;i<M*M;i++){
    const o=i*4;
    const r=data[o],g=data[o+1],b=data[o+2],a=data[o+3];
    if(a<32){tArr[i]=0;rawElev[i]=0;continue}
    const [hue,sat,lum]=rgbToHsl(r,g,b);
    const luma=(.299*r+.587*g+.114*b)/255;

    if(convMode==='height'){
      let v=invert?1-luma:luma;
      if(v<=seaThr){tArr[i]=0;rawElev[i]=0;continue}
      const norm=(v-seaThr)/Math.max(.05,1-seaThr);
      rawElev[i]=1+norm*(maxH-1);
      tArr[i]=norm<.08?1:norm<.45?2:norm<.72?3:norm<.9?4:5;
    }else if(convMode==='relief'){
      // Blue-dominant pixels -> water; dark strokes -> ridges/rivers; warm/green tones -> land
      const isBlue=(b>r+14&&b>g+6)||(hue>=175&&hue<=245&&sat>.22);
      if(isBlue){tArr[i]=0;rawElev[i]=0;continue}
      let v=invert?luma:1-luma;
      if(v<seaThr*.55){tArr[i]=0;rawElev[i]=0;continue}
      rawElev[i]=1+clamp(v,0,1)*(maxH-1);
      tArr[i]=v>.82?5:v>.62?4:v>.36?3:v>.14?2:1;
    }else{
      // Color map classification (water, sand, grass, forest, mountain, snow, soil/road)
      const isBlue=(b>r+16&&b>g+6)||(hue>=178&&hue<=248&&sat>.24&&lum<.82);
      if(isBlue){
        tArr[i]=0;rawElev[i]=0;continue;
      }
      let v=invert?1-luma:luma;
      if(seaThr>0&&v<seaThr*.42&&sat<.18){
        tArr[i]=0;rawElev[i]=0;continue;
      }
      if(lum>.87&&sat<.18){
        tArr[i]=5;rawElev[i]=maxH; // Snow peak
      }else if(hue>=34&&hue<64&&sat>.22&&lum>.52){
        tArr[i]=1;rawElev[i]=1; // Sand / beach / desert
      }else if(hue>=64&&hue<168&&sat>.16){
        if(lum<.36){tArr[i]=3;rawElev[i]=2+Math.round(maxH*.28)} // Forest
        else{tArr[i]=2;rawElev[i]=1+Math.round(maxH*.16)} // Grass
      }else if(hue>=15&&hue<38&&sat>.22){
        if(lum<.42){tArr[i]=6;rawElev[i]=2+Math.round(maxH*.35)} // Soil / plateau
        else{tArr[i]=4;rawElev[i]=3+Math.round(maxH*.55)} // Highland rock
      }else if(sat<.16){
        // Gray/neutral mountain tones
        const elevNorm=clamp(1-lum,0,1);
        tArr[i]=4;rawElev[i]=2+elevNorm*(maxH-2);
      }else{
        tArr[i]=2;rawElev[i]=1+Math.round(maxH*.2);
      }
    }
  }

  // Optional 3x3 height smoothing on land cells to remove pixel stair-stepping
  if(doSmooth){
    const sm=new Float32Array(rawElev);
    for(let z=1;z<M-1;z++)for(let x=1;x<M-1;x++){
      const i=z*M+x;
      if(tArr[i]===0)continue;
      let acc=0,cnt=0;
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        const j=(z+dz)*M+(x+dx);
        if(tArr[j]!==0){acc+=rawElev[j];cnt++}
      }
      if(cnt)sm[i]=acc/cnt;
    }
    for(let i=0;i<M*M;i++)hArr[i]=tArr[i]===0?0:clamp(Math.round(sm[i]),1,maxH);
  }else{
    for(let i=0;i<M*M;i++)hArr[i]=tArr[i]===0?0:clamp(Math.round(rawElev[i]),1,maxH);
  }

  const m={kind:'harita',v:4,at:Date.now(),name:pngFileBase,size:M,h:hArr,t:tArr,o:{},k:{},places:[]};
  applyMapData(m,{clearCells:false,silent:true});
  if($('pngToMapBtn'))$('pngToMapBtn').hidden=false;
  $('status').textContent=`PNG'den 3D harita oluşturuldu: ${pngFileBase} (${M}×${M})`;
}
if($('pngPickBtn'))$('pngPickBtn').onclick=()=>$('pngFile').click();
if($('pngFile'))$('pngFile').onchange=()=>{
  const f=$('pngFile').files?.[0];
  if(f)loadPngImageFile(f);
  $('pngFile').value='';
};
if($('pngSea'))$('pngSea').oninput=()=>{
  $('pngSeaVal').textContent='%'+(+$('pngSea').value||0);
  if(pngImg)buildMapFromPng();
};
for(const id of ['pngSize','pngMode','pngMaxH','pngInvert','pngSmooth']){
  if($(id))$(id).onchange=()=>{if(pngImg)buildMapFromPng()};
}
if($('pngBuildBtn'))$('pngBuildBtn').onclick=buildMapFromPng;
if($('pngToMapBtn'))$('pngToMapBtn').onclick=()=>setMode('map');

