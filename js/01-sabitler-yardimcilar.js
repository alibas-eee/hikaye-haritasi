let N=64,seq=1;const HMAX=63,HB=6,HS=64,HM=63,$=id=>document.getElementById(id);
const uid=p=>p+Date.now().toString(36)+(seq++).toString(36);
const TERR=[['Su','#3f8fb0'],['Kum','#d9c48a'],['Çimen','#7ba45a'],['Orman','#477a4c'],['Kaya','#8b8f91'],['Kar','#eef3f4'],['Toprak','#a07a52'],['Yol','#c7b899'],['Demiryolu','#595d62']];
const OBJ={tree:'Ağaç',bush:'Çalı',house:'Ev',tower:'Kule',rock:'Kayalık',port:'Liman',camp:'Ordugâh',bridge:'Köprü',crate:'Tahta Kutu',barrel:'Büyük Fıçı'};
const G_KINDS=new Set(['box','cyl','cone','pyr','dome','ball','rock','gem']);
const SMART_TYPES=new Set(['spin','bob','sway','flicker','pulse','nightGlow','nearOpen','nearGlow','dayHide','dayShow']);
function customObjById(id){return (S?.customObjs||[]).find(o=>o.id===id)||null}
function houseById(id){return (S?.houses||[]).find(h=>h.id===id)||null}
function isObjTool(id){return !!(OBJ[id]||customObjById(id)||houseById(id))}
function normCustomObj(o,idx=0){
  if(!o||typeof o!=='object')return null;
  const rawId=String(o.id||'').trim().replace(/[^a-zA-Z0-9_-]/g,'');
  const id=rawId&&!OBJ[rawId]&&rawId!=='erase'&&rawId!=='rot'?rawId:('co_'+Date.now().toString(36)+idx);
  const parts=(Array.isArray(o.parts)?o.parts:[]).map(p=>{
    if(!p||typeof p!=='object')return null;
    const g=G_KINDS.has(p.g)?p.g:'box';
    const c=validHex(p.c)||'#d8cfc0';
    const tag=String(p.tag||'').trim().slice(0,20);
    const out={
      g,c,
      x:clamp(Number(p.x)||0,-2,2),
      y:clamp(Number(p.y)||0,-1,6),
      z:clamp(Number(p.z)||0,-2,2),
      sx:clamp(Number(p.sx)||.4,.02,4),
      sy:clamp(Number(p.sy)||.4,.02,6),
      sz:clamp(Number(p.sz)||.4,.02,4),
      rx:clamp(Number(p.rx)||0,-180,180),
      ry:clamp(Number(p.ry)||0,-180,180),
      rz:clamp(Number(p.rz)||0,-180,180),
      em:!!p.em
    };
    if(tag)out.tag=tag;
    return out;
  }).filter(Boolean).slice(0,48);
  const behaviors=(Array.isArray(o.behaviors)?o.behaviors:[]).map(b=>{
    if(!b||typeof b!=='object'||!SMART_TYPES.has(b.type))return null;
    const axis=['x','y','z'].includes(b.axis)?b.axis:'z';
    return {
      part:String(b.part||'*').trim().slice(0,20)||'*',
      type:b.type,
      axis,
      speed:clamp(Number(b.speed)||60,-720,720),
      amp:clamp(Number(b.amp)||.18,0,180),
      radius:clamp(Number(b.radius)||5,1,60),
      day:clamp(Math.round(Number(b.day)||30),1,36500)
    };
  }).filter(Boolean).slice(0,16);
  const script=typeof o.script==='string'?o.script.slice(0,4000):'';
  const smart=!!(o.smart||behaviors.length||script.trim());
  const res={
    id,
    name:String(o.name||'Özel nesne').trim().slice(0,32)||'Özel nesne',
    flat:o.flat!==false,
    solid:o.solid!==false,
    city:!!o.city,
    randRot:!!o.randRot,
    parts:parts.length?parts:[{g:'box',c:'#dfd7c6',x:0,y:.25,z:0,sx:.6,sy:.5,sz:.6,rx:0,ry:0,rz:0,em:false}]
  };
  if(smart)res.smart=true;
  if(behaviors.length)res.behaviors=behaviors;
  if(script.trim())res.script=script;
  return res;
}
function normCustomObjs(arr){
  if(!Array.isArray(arr))return [];
  const seen=new Set(),out=[];
  arr.forEach((o,i)=>{
    const n=normCustomObj(o,i);
    if(n&&!seen.has(n.id)){seen.add(n.id);out.push(n)}
  });
  return out;
}
const HOUSE_FLOORS=new Set(['wood','stone','tile','carpet']);
const HOUSE_ROOFS=new Set(['gable','flat','dome','castle']);
const HOUSE_FOOTPRINTS=new Set([1,2,3,5]);
const isFootprintRef=o=>typeof o==='string'&&o.startsWith('@:');
function footprintAnchor(i){
  if(i==null)return null;
  const o=S?.o?.[i];
  if(isFootprintRef(o)){
    const a=Number(o.slice(2));
    return Number.isInteger(a)&&a>=0&&a<N*N?a:i;
  }
  return i;
}
function houseFootprint(objId){
  const h=houseById(objId);
  return h&&HOUSE_FOOTPRINTS.has(h.footprint)?h.footprint:1;
}
function footprintCells(center,fp=1,gridN=N){
  if(center==null||center<0||center>=gridN*gridN)return null;
  if(fp<=1)return [center];
  const cx=center%gridN,cz=Math.floor(center/gridN);
  const start=fp===2?0:-Math.floor(fp/2);
  const end=start+fp-1;
  if(cx+start<0||cz+start<0||cx+end>=gridN||cz+end>=gridN)return null;
  const out=[];
  for(let dz=start;dz<=end;dz++)for(let dx=start;dx<=end;dx++){
    out.push((cz+dz)*gridN+(cx+dx));
  }
  return out;
}
function normHouse(h,idx=0){
  if(!h||typeof h!=='object')return null;
  const rawId=String(h.id||'').trim().replace(/[^a-zA-Z0-9_-]/g,'');
  const id=rawId&&!OBJ[rawId]&&rawId!=='erase'&&rawId!=='rot'?rawId:('hs_'+Date.now().toString(36)+idx);
  const w=clamp(Math.round(Number(h.w)||8),6,12);
  const d=clamp(Math.round(Number(h.d)||8),6,12);
  const stories=clamp(Math.round(Number(h.stories)||1),1,3);
  const basement=!!h.basement;
  const rawFp=Math.round(Number(h.footprint)||1);
  const footprint=HOUSE_FOOTPRINTS.has(rawFp)?rawFp:1;
  const minFl=basement?-1:0,maxFl=stories-1;
  const st=h.style&&typeof h.style==='object'?h.style:{};
  const style={
    extWall:validHex(st.extWall)||'#d8cab0',
    extRoof:validHex(st.extRoof)||'#7a3b2e',
    roofType:HOUSE_ROOFS.has(st.roofType)?st.roofType:'gable',
    intWall:validHex(st.intWall)||'#d8cab0',
    floor:HOUSE_FLOORS.has(st.floor)?st.floor:'wood',
    trim:validHex(st.trim)||'#4a321e',
    warmLight:st.warmLight!==false
  };
  const floors={};
  if(h.floors&&typeof h.floors==='object'){
    for(const key in h.floors){
      const m=key.match(/^(?:(-?\d+):)?(\d+),(\d+)$/);
      if(!m)continue;
      const fl=m[1]!=null?+m[1]:0,gx=+m[2],gz=+m[3];
      if(fl>=minFl&&fl<=maxFl&&gx<w&&gz<d&&HOUSE_FLOORS.has(h.floors[key])){
        floors[fl!==0?`${fl}:${gx},${gz}`:`${gx},${gz}`]=h.floors[key];
      }
    }
  }
  const items=(Array.isArray(h.items)?h.items:[]).map((it,ii)=>{
    if(!it||typeof it!=='object'||!it.kind)return null;
    const fl=it.fl!=null?Math.round(Number(it.fl)):0;
    if(fl<minFl||fl>maxFl)return null;
    const gx=clamp(Math.round(Number(it.gx)||0),0,w-1);
    const gz=clamp(Math.round(Number(it.gz)||0),0,d-1);
    const out={
      id:String(it.id||('fi_'+ii+'_'+fl+'_'+gx+'_'+gz)),
      kind:String(it.kind).slice(0,40),
      gx,gz,
      rot:Math.round(Number(it.rot)||0)&3
    };
    if(fl!==0)out.fl=fl;
    const col=validHex(it.color);
    if(col)out.color=col;
    return out;
  }).filter(Boolean).slice(0,420);
  const dWall=h.door&&['N','S','E','W'].includes(h.door.wall)?h.door.wall:'S';
  const dMax=(dWall==='N'||dWall==='S')?w-2:d-2;
  const rawDPos=h.door&&h.door.pos!=null?Number(h.door.pos):(h.doorX!=null?Number(h.doorX):Math.floor(((dWall==='N'||dWall==='S')?w:d)/2));
  const door={wall:dWall,pos:clamp(Math.round(rawDPos),1,Math.max(1,dMax))};
  const doorKey=`${door.wall}:${door.pos}`;
  let winSlots=[];
  if(Array.isArray(h.winSlots)){
    const seenW=new Set();
    h.winSlots.forEach(s=>{
      const m=String(s||'').match(/^(?:(-?\d+):)?([NSEW]):(\d+)$/);
      if(!m)return;
      const fl=m[1]!=null?+m[1]:0,wl=m[2],p=+m[3],lim=(wl==='N'||wl==='S')?w:d;
      if(fl<minFl||fl>maxFl||p<0||p>=lim)return;
      const normK=fl!==0?`${fl}:${wl}:${p}`:`${wl}:${p}`;
      if((fl===0&&normK===doorKey)||seenW.has(normK))return;
      seenW.add(normK);winSlots.push(normK);
    });
  }else{
    const oldW=Array.isArray(h.windows)?h.windows:['N','E','W'];
    if(oldW.includes('N')){winSlots.push(`N:${Math.max(1,Math.floor(w/3))}`,`N:${Math.min(w-2,Math.floor(w*2/3))}`)}
    if(oldW.includes('E'))winSlots.push(`E:${Math.floor(d/2)}`);
    if(oldW.includes('W'))winSlots.push(`W:${Math.floor(d/2)}`);
    winSlots=[...new Set(winSlots)].filter(k=>k!==doorKey);
  }
  return {
    id,
    name:String(h.name||'Orta Çağ Evi').trim().slice(0,32)||'Orta Çağ Evi',
    w,d,stories,basement,footprint,
    wallH:clamp(Number(h.wallH)||3.1,2.4,4.2),
    style,floors,items,door,doorX:door.pos,winSlots
  };
}
function normHouses(arr){
  if(!Array.isArray(arr))return [];
  const seen=new Set(),out=[];
  arr.forEach((h,i)=>{
    const n=normHouse(h,i);
    if(n&&!seen.has(n.id)){seen.add(n.id);out.push(n)}
  });
  return out;
}
const validHex=c=>typeof c==='string'&&/^#[0-9a-fA-F]{6}$/.test(c)?c.toLowerCase():'';
function normPlaceK(k){
  if(!Array.isArray(k))return [];
  const byDay=new Map();
  k.forEach(item=>{
    if(!Array.isArray(item)||item.length<2)return;
    const d=Math.max(1,Math.round(+item[0]||1));
    const r=clamp(Math.round(+item[1]||0),0,200);
    const col=validHex(item[2])||'#2f6fd0';
    byDay.set(d,[d,r,col]);
  });
  return [...byDay.values()].sort((a,b)=>a[0]-b[0]);
}
function placeAt(pl,day=S.day){
  const baseRad=clamp(Math.round(+pl?.radius||0),0,200);
  const baseCol=validHex(pl?.color)||'#2f6fd0';
  const k=Array.isArray(pl?.k)?pl.k:[];
  if(!k.length||day<k[0][0])return {radius:baseRad,color:baseCol,exact:false};
  let cur=k[0];
  for(const x of k){if(x[0]>day)break;cur=x}
  return {
    radius:clamp(Math.round(+cur[1]||0),0,200),
    color:validHex(cur[2])||baseCol,
    exact:Math.round(cur[0])===Math.round(day)
  };
}
function recordPlace(pl,radius,color,day=S.day){
  const d=Math.max(1,Math.round(day||1));
  const r=clamp(Math.round(+radius||0),0,200);
  const col=validHex(color)||'#2f6fd0';
  const baseRad=clamp(Math.round(+pl.radius||0),0,200);
  const baseCol=validHex(pl.color)||'#2f6fd0';
  if(!Array.isArray(pl.k)||!pl.k.length){
    if(d===1){pl.radius=r;pl.color=col;return}
    pl.k=[[1,baseRad,baseCol]];
  }
  const n=pl.k.findIndex(x=>x[0]>=d);
  const entry=[d,r,col];
  if(n<0)pl.k.push(entry);
  else pl.k.splice(n,pl.k[n][0]===d?1:0,entry);
  if(d===1){pl.radius=r;pl.color=col}
}
const STATES=['','Müttefik','Düşman','Yaralı','Tutsak','Yozlaşmış','__custom__'];
const VIA={foot:'Yürüyerek',horse:'Atla',cart:'Arabayla',ship:'Gemiyle',plane:'Uçakla'};
const VIA_MAX={foot:25,cart:36,horse:60,ship:110,plane:320,fly:320};
const normVia=v=>v==='fly'?'plane':(VIA[v]?v:'foot');
const NAV_TOOLS=[['look','Kuşbakışı'],['walk','Gez']];
const MAP_PAINT_TOOLS=[['up','Yükselt'],['down','Alçalt'],...TERR.map((t,i)=>['t'+i,t[0],t[1]])];
const MAP_OBJ_TOOLS=[...Object.entries(OBJ),['rot','↻ Döndür'],['erase','Nesne sil']];
const MAP_TOOLS=[...MAP_PAINT_TOOLS,...MAP_OBJ_TOOLS];
const STORY_TOOLS=[['char','Karakter'],['item','Emanet'],['place','Yerler']];
const MAP_PAINT_IDS=new Set(MAP_PAINT_TOOLS.map(x=>x[0]));
const MAP_OBJ_IDS=new Set(MAP_OBJ_TOOLS.map(x=>x[0]));
const MAP_TOOL_IDS=new Set(MAP_TOOLS.map(x=>x[0]));
const STORY_TOOL_IDS=new Set(STORY_TOOLS.map(x=>x[0]));
function fresh(){
  const M=64,h=new Uint8Array(M*M),t=new Uint8Array(M*M),o={},or={},cav={},k={};
  t.fill(2);
  h.fill(1);
  return {
    v:4,at:0,mapAt:0,storyAt:0,mapName:'Ana Dünya',storyName:'Yeni Hikâye',
    h,t,o,or,cav,k,places:[],customObjs:[],houses:[],
    activeWorld:'w_main',
    worlds:[{id:'w_main',name:'Ana Dünya',atmo:'',size:M,h,t,o,or,cav,k,places:[]}],
    portals:[],
    events:[],
    characters:[],items:[],secrets:[],lore:[],day:1,maxDay:360
  };
}
function defaultWorldId(s=S){return (s?.worlds&&s.worlds[0]?.id)||'w_main'}
function eventWorld(e){return (e&&e.worldId)||defaultWorldId(S)}
function normPortals(arr,worlds){
  if(!Array.isArray(arr))return [];
  const wMap=new Map((worlds||[]).map(w=>[w.id,w.size||N]));
  const out=[];
  arr.forEach((p,i)=>{
    if(!p||typeof p!=='object'||!p.from||!p.to)return;
    const fw=String(p.from.worldId||''),tw=String(p.to.worldId||'');
    if(!wMap.has(fw)||!wMap.has(tw))return;
    const fMax=wMap.get(fw)*wMap.get(fw),tMax=wMap.get(tw)*wMap.get(tw);
    const fc=Math.floor(Number(p.from.cell)),tc=Math.floor(Number(p.to.cell));
    if(!(fc>=0&&fc<fMax&&tc>=0&&tc<tMax))return;
    out.push({
      id:String(p.id||uid('pt_')),
      name:String(p.name||'Portal '+(i+1)).trim().slice(0,36)||'Portal',
      from:{worldId:fw,cell:fc},
      to:{worldId:tw,cell:tc},
      twoWay:p.twoWay!==false,
      color:validHex(p.color)||'#9b5de5',
      openDay:clamp(Math.round(Number(p.openDay)||1),1,36500)
    });
  });
  return out;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function remapCell(cell,srcN,dstN){
  if(cell==null||!Number.isFinite(+cell))return null;
  const ci=Math.round(+cell);
  if(!srcN||srcN===dstN)return ci>=0&&ci<dstN*dstN?ci:null;
  const sx=ci%srcN,sz=Math.floor(ci/srcN);
  if(sx<0||sz<0||sx>=srcN||sz>=srcN)return null;
  const dx=clamp(Math.round(sx*(dstN-1)/(srcN-1)),0,dstN-1);
  const dz=clamp(Math.round(sz*(dstN-1)/(srcN-1)),0,dstN-1);
  return dz*dstN+dx;
}
function slug(s,fallback){
  const tr={'ç':'c','Ç':'c','ğ':'g','Ğ':'g','ı':'i','İ':'i','ö':'o','Ö':'o','ş':'s','Ş':'s','ü':'u','Ü':'u'};
  const out=String(s||'').replace(/[çÇğĞıİöÖşŞüÜ]/g,ch=>tr[ch]||ch).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return out||fallback;
}
const EV_STATUS={fikir:['○','Fikir'],taslak:['◐','Taslak'],yazildi:['●','Yazıldı'],revize:['★','Revize']};
function findPlaceInAllWorlds(placeId,preferredWorldId=''){
  if(!placeId)return null;
  const worlds=Array.isArray(S?.worlds)&&S.worlds.length?S.worlds:[{id:S?.activeWorld||'w_main',name:S?.mapName||'Ana Dünya',places:S?.places||[]}];
  if(preferredWorldId){
    const pw=worlds.find(w=>w.id===preferredWorldId);
    const hit=pw&&(pw.places||[]).find(p=>p.id===placeId);
    if(hit)return {place:hit,world:pw};
  }
  for(let i=0;i<worlds.length;i++){
    const w=worlds[i];
    const hit=(w.places||[]).find(p=>p.id===placeId);
    if(hit)return {place:hit,world:w};
  }
  const loc=(S?.places||[]).find(p=>p.id===placeId);
  return loc?{place:loc,world:worlds.find(w=>w.id===S.activeWorld)||worlds[0]}:null;
}
function eventPlace(e){
  if(!e||!e.placeId)return null;
  const hit=findPlaceInAllWorlds(e.placeId,e.worldId);
  return hit?hit.place:null;
}
function eventCell(e){
  const pl=eventPlace(e);
  if(pl&&pl.cell!=null)return pl.cell;
  return e?e.cell:null;
}
