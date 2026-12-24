function ensureIds(s){
  (s.characters||[]).forEach((c,n)=>{
    if(!c.id)c.id='c'+n+'_'+Date.now().toString(36);
    c.k=Array.isArray(c.k)?c.k:[];
    if(c.role==null)c.role='';
    if(c.goal==null)c.goal='';
    if(c.flaw==null)c.flaw='';
    if(c.bio==null)c.bio='';
    if(!Array.isArray(c.relations))c.relations=[];
  });
  (s.events||[]).forEach((e,n)=>{
    if(!e.id)e.id='e'+n+'_'+Date.now().toString(36);
    if(!Array.isArray(e.causes))e.causes=[];
    if(!Array.isArray(e.route))e.route=[];
    if(e.plot==null)e.plot='';
    if(e.placeId==null)e.placeId='';
    if(e.pov==null)e.pov='';
    e.tension=clamp(Math.round(+e.tension||0),0,5);
    if(!EV_STATUS[e.status])e.status='fikir';
    if(e.conflict==null)e.conflict='';
    if(!Array.isArray(e.born))e.born=[];
    if(!Array.isArray(e.meets))e.meets=[];
    e.isIntro=!!e.isIntro;
    if(!Array.isArray(e.introChars))e.introChars=[];
    if(!Array.isArray(e.letters))e.letters=[];
    if(!e.states||typeof e.states!=='object')e.states={};
    if(e.via&&typeof e.via==='object')for(const k in e.via)if(e.via[k]==='fly')e.via[k]='plane';
  });
  (s.items||[]).forEach((it,n)=>{if(!it.id)it.id='i'+n+'_'+Date.now().toString(36);it.k=Array.isArray(it.k)?it.k:[]});
  (s.secrets||[]).forEach((sc,n)=>{if(!sc.id)sc.id='s'+n+'_'+Date.now().toString(36);sc.learned=sc.learned||{}});
  (s.places||[]).forEach((pl,n)=>{if(!pl.id)pl.id='p'+n+'_'+Date.now().toString(36)});
  if(!Array.isArray(s.lore))s.lore=[];
  s.lore.forEach((lr,n)=>{if(!lr.id)lr.id='l'+n+'_'+Date.now().toString(36);if(lr.cat==null)lr.cat='Terim / Kavram';if(lr.tags==null)lr.tags='';if(lr.body==null)lr.body=''});
}
function unpackMap(d,fallbackName=''){
  if(!d||typeof d!=='object')return null;
  if(d.kind&&d.kind!=='harita')return null;
  const b=(d.v||0)>=4?HB:((d.v||0)>=3?5:4),m=(1<<b)-1;
  let h=d.h,t=d.t;
  if(typeof d.c==='string'){
    const runs=d.c.split(',').map(r=>r.split('.').map(v=>parseInt(v,36))),len=runs.reduce((a,r)=>a+(r[1]||0),0);
    if(!(len>0&&len<=1028*1028))return null;
    h=new Uint8Array(len);t=new Uint8Array(len);let i=0;
    for(const [v,n] of runs){if(!Number.isFinite(v)||!(n>0))return null;h.fill(v&m,i,i+n);t.fill(v>>b,i,i+n);i+=n}
  }
  if(!h||!t||h.length!==t.length)return null;
  const size=Math.sqrt(h.length);
  if(!Number.isInteger(size)||size%2||size<32||size>1028||!t.every(v=>TERR[v]))return null;
  const k={};
  if(d.k&&typeof d.k==='object')for(const i in d.k){
    const idx=+i;if(!(idx>=0&&idx<size*size&&Array.isArray(d.k[i])))continue;
    k[idx]=b===HB?d.k[i].map(x=>[...x]):d.k[i].map(([day,c,o])=>[day,(c>>b)*HS+(c&m),o]);
  }
  const o={};
  if(d.o&&typeof d.o==='object')for(const i in d.o){
    const idx=+i;if(idx>=0&&idx<size*size&&d.o[i])o[idx]=d.o[i];
  }
  const or={};
  if(d.or&&typeof d.or==='object')for(const i in d.or){
    const idx=+i,v=Math.round(+d.or[i])&3;
    if(idx>=0&&idx<size*size&&o[idx]!=null)or[idx]=v;
  }
  const cav={};
  if(d.cav&&typeof d.cav==='object')for(const i in d.cav){
    const idx=+i,v=d.cav[i];
    if(idx>=0&&idx<size*size&&Array.isArray(v)&&v.length>=2){
      const fH=clamp(Math.round(+v[0]||0),0,HMAX-2);
      const cH=clamp(Math.round(+v[1]||0),fH+1,Math.max(fH+1,h[idx]-1));
      if(cH<h[idx]&&cH>fH)cav[idx]=[fH,cH];
    }
  }
  const places=Array.isArray(d.places)?d.places.map(p=>{
    const col=validHex(p.color)||'#2f6fd0';
    const pk=normPlaceK(p.k);
    const out={...p,cell:remapCell(p.cell,size,size),radius:clamp(Math.round(+p.radius||0),0,200),color:col};
    if(pk.length)out.k=pk;else delete out.k;
    return out;
  }):[];
  const customObjs=normCustomObjs(d.customObjs);
  const houses=normHouses(d.houses);
  const out={kind:'harita',v:4,at:d.at||0,name:String(d.name||fallbackName||'Adsız harita'),size,h:Uint8Array.from(h),t:Uint8Array.from(t),o,or,cav,k,places,customObjs,houses};
  ensureIds(out);
  return out;
}
function packMap(s){
  const runs=[];let last=-1,n=0;
  for(let i=0;i<=s.h.length;i++){
    const v=i<s.h.length?s.t[i]*HS+s.h[i]:-1;
    if(v!==last){if(n)runs.push(last.toString(36)+'.'+n.toString(36));last=v;n=0}
    n++;
  }
  const size=Math.sqrt(s.h.length);
  return {kind:'harita',v:4,at:s.mapAt||s.at||0,name:s.mapName||'Harita',size,c:runs.join(','),o:s.o,or:s.or||{},cav:s.cav||{},k:s.k,places:s.places||[],customObjs:s.customObjs||[],houses:s.houses||[]};
}
function unpackStory(d,curN,fallbackName='',worldSizes=null){
  if(!d||typeof d!=='object'||!Array.isArray(d.events))return null;
  if(d.kind&&d.kind!=='olay')return null;
  const srcN=Number(d.mapSize)||curN;
  const validSrc=Number.isInteger(srcN)&&srcN>=32&&srcN<=1028;
  const mapCell=(c,wid)=>{
    if(wid&&worldSizes&&worldSizes.has(wid)){
      const wn=worldSizes.get(wid);
      return remapCell(c,wn,wn);
    }
    return remapCell(c,validSrc?srcN:curN,curN);
  };
  const events=d.events.map(e=>({...e,worldId:e.worldId||'',placeId:e.placeId||'',cell:mapCell(e.cell,e.worldId),route:Array.isArray(e.route)?e.route.map(rc=>mapCell(rc,e.worldId)).filter(c=>c!=null):[],causes:Array.isArray(e.causes)?[...e.causes]:[],born:Array.isArray(e.born)?[...e.born]:[],meets:Array.isArray(e.meets)?e.meets.filter(p=>Array.isArray(p)&&p.length===2).map(p=>[p[0],p[1]]):[],isIntro:!!e.isIntro,introChars:Array.isArray(e.introChars)?[...e.introChars]:[],letters:Array.isArray(e.letters)?e.letters.map(l=>({id:l.id||uid('lt'),from:l.from||'',to:Array.isArray(l.to)?[...l.to]:(l.to?[l.to]:[]),text:String(l.text||''),arriveDay:l.arriveDay!=null?Math.max(1,Math.round(+l.arriveDay)):null,secretId:l.secretId||''})):[],states:e.states&&typeof e.states==='object'?{...e.states}:{}}));
  const characters=(Array.isArray(d.characters)?d.characters:[]).map(c=>({
    ...c,
    k:(Array.isArray(c.k)?c.k:[]).map(x=>{
      const mc=mapCell(x[1],x[2]);
      return mc!=null?(x[2]?[x[0],mc,x[2]]:[x[0],mc]):null;
    }).filter(Boolean)
  }));
  const items=(Array.isArray(d.items)?d.items:[]).map(it=>({
    ...it,
    k:(Array.isArray(it.k)?it.k:[]).map(([day,h])=>{
      if(typeof h==='string'&&h.startsWith('g:')){
        const mc=mapCell(+h.slice(2));
        return mc!=null?[day,'g:'+mc]:null;
      }
      return [day,h];
    }).filter(Boolean)
  }));
  const secrets=Array.isArray(d.secrets)?d.secrets.map(sc=>({...sc,learned:sc.learned&&typeof sc.learned==='object'?{...sc.learned}:{}})):[];
  const lore=Array.isArray(d.lore)?d.lore.map(lr=>({...lr})):[];
  let maxDay=Math.max(30,Math.min(36500,Math.round(d.maxDay||360)));
  events.forEach(e=>{if((e.day||1)>maxDay)maxDay=Math.min(36500,e.day)});
  characters.forEach(c=>c.k.forEach(([day])=>{if(day>maxDay)maxDay=Math.min(36500,day)}));
  items.forEach(it=>it.k.forEach(([day])=>{if(day>maxDay)maxDay=Math.min(36500,day)}));
  const out={kind:'olay',v:3,at:d.at||0,name:String(d.name||fallbackName||'Adsız olaylar'),mapSize:curN,scaledFrom:validSrc&&srcN!==curN?srcN:0,events,characters,items,secrets,lore,day:clamp(d.day||1,1,maxDay),maxDay};
  ensureIds(out);
  return out;
}
function packStory(s){
  return {kind:'olay',v:3,at:s.storyAt||s.at||0,name:s.storyName||'Olaylar',mapSize:Math.sqrt(s.h.length),day:s.day,maxDay:s.maxDay,events:s.events,characters:s.characters,items:s.items,secrets:s.secrets,lore:s.lore||[]};
}
