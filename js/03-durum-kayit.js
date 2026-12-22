let S=fresh();ensureIds(S);
let sel=0,tool='look',mode='story',ready=false,docMap=null,docStory=null,hist=[],timerMap,timerStory,pinning=false;
try{const m=localStorage.getItem('harita_mode');if(m==='map'||m==='story'||m==='png'||m==='game'||m==='mod')mode=m}catch(e){}
const fmtDay=(d,long=false)=>{
  d=Math.round(d||1);
  if((S?.maxDay||360)<=360&&d<=360)return 'Gün '+d;
  const y=Math.floor((d-1)/360)+1,r=((d-1)%360)+1;
  return long?`Yıl ${y}, Gün ${r} (Toplam Gün ${d})`:`Y${y}·G${r}`;
};

/* ayrı kayıt (harita ve olay verisi bağımsız saklanır) */
const pushMapState={busy:false,again:false,local:false};
const pushStoryState={busy:false,again:false,local:false};
function save(scope='both'){
  if(!ready)return;
  const now=Date.now();
  S.at=now;
  if(scope==='map'||scope==='both'){
    S.mapAt=now;
    let loc=false;
    try{localStorage.setItem('harita_map',JSON.stringify(packMap(S)));loc=true}catch(e){}
    pushMapState.local=loc;
    clearTimeout(timerMap);
    timerMap=setTimeout(()=>pushPart('map'),800);
  }
  if(scope==='story'||scope==='both'){
    S.storyAt=now;
    let loc=false;
    try{localStorage.setItem('harita_story',JSON.stringify(packStory(S)));loc=true}catch(e){}
    pushStoryState.local=loc;
    clearTimeout(timerStory);
    timerStory=setTimeout(()=>pushPart('story'),600);
  }
  if(typeof HaritaVault!=='undefined'&&HaritaVault.queueAutosave)HaritaVault.queueAutosave();
  $('status').textContent='Kaydediliyor…';
}
async function pushPart(part){
  const isMap=part==='map',ref=isMap?docMap:docStory,st=isMap?pushMapState:pushStoryState;
  const label=isMap?'Harita':'Olaylar';
  if(!ref){$('status').textContent=st.local?`${label} tarayıcıda kayıtlı`:'Kaydedilemedi, dosyaya indir';return}
  if(st.busy){st.again=true;return}
  st.busy=true;
  try{
    const payload=isMap?packMap(S):packStory(S);
    await ref.set(JSON.parse(JSON.stringify(payload)));
    $('status').textContent=`${label} kaydedildi`;
  }catch(e){
    $('status').textContent=st.local?`${label} yalnızca bu tarayıcıda kayıtlı`:'Kaydedilemedi, dosyaya indir';
  }
  st.busy=false;
  if(st.again){st.again=false;pushPart(part)}
}
async function load(){
  try{
    localStorage.removeItem('harita_map');
    localStorage.removeItem('harita_story');
    localStorage.removeItem('harita');
  }catch(e){}
  const limit=p=>Promise.race([p,new Promise((_,r)=>setTimeout(r,8000))]);
  try{
    const db=window.claude&&await limit(claude.use('db')),user=db&&await limit(claude.use('user')),id=user&&await limit(user.id());
    if(id){
      const col=db.collection('data/users/'+id);
      docMap=col.doc('map');docStory=col.doc('story');
    }
  }catch(e){}
  ready=true;$('status').textContent='Hazır (Düz zemin · Boş hikâye)';
  wipe();build();story();
}
function downloadFile(filename,data,mime='application/json'){
  if(dl)return dl.save({filename,data}).catch(()=>fallbackDl(filename,data,mime));
  fallbackDl(filename,data,mime);
}
function fallbackDl(filename,data,mime){
  const b=new Blob([data],{type:mime+';charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),1000);
}

