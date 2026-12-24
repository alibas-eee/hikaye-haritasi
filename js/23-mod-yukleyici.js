/* Harici Mod Yükleyici ve Eklenti Motoru (HaritaMods API) */
(function(){
  const STORE_KEY='harita_ext_mods_v1';
  const registry=new Map(); /* id -> { def, source, code, styleEl, mounted, state } */
  let modTabActive=false,activeModId='',autoTried=false,lastRegisteredId='',suppressAutoMount=false;

  function getApi(modId=activeModId){
    return {
      THREE,scene,cam,R,view,S,G,mat,mesh,
      getN:()=>N,
      getRenderMode:()=>renderMode,
      getWaterBumpTex:()=>typeof waterBumpTex!=='undefined'?waterBumpTex:null,
      stepWaterFlow:dt=>typeof stepWaterFlow==='function'?stepWaterFlow(dt):false,
      pos,cellAt,surfY,open,pick,pickHit,mark,refresh,draw,build,clamp,target,
      footprintAnchor,footprintCells,houseById,customObjById,
      $:id=>document.getElementById(id),
      hudHost:$('modHudHost'),
      dockHost:$('modCustomDock'),
      dlgHost:$('modDlgHost'),
      net:typeof HaritaNet!=='undefined'&&modId?HaritaNet.createModApi(modId):null,
      sfx:typeof HaritaSFX!=='undefined'?HaritaSFX:null,
      notify(msg){if($('status'))$('status').textContent=msg}
    };
  }

  function saveStoredMods(){
    const list=[];
    registry.forEach(entry=>{
      if(entry.code)list.push({id:entry.def.id,source:entry.source||'',code:entry.code});
    });
    try{localStorage.setItem(STORE_KEY,JSON.stringify(list))}catch(e){}
  }

  function unmountActive(){
    const entry=registry.get(activeModId);
    if(!entry||!entry.mounted)return;
    try{entry.def.unmount&&entry.def.unmount(getApi(activeModId))}catch(e){console.error('Mod unmount error:',e)}
    if(typeof HaritaSFX!=='undefined')HaritaSFX.stopAllLoops();
    if(typeof HaritaNet!=='undefined')HaritaNet.clearModListeners(activeModId);
    entry.mounted=false;
    if(entry.styleEl){entry.styleEl.remove();entry.styleEl=null}
    if($('modCustomDock'))$('modCustomDock').textContent='';
    if($('modDlgHost'))$('modDlgHost').textContent='';
    const host=$('modHudHost');
    if(host){
      [...host.children].forEach(ch=>{if(ch.id!=='modEmptyCard')ch.remove()});
    }
  }

  function mountMod(id){
    if(activeModId&&activeModId!==id)unmountActive();
    const entry=registry.get(id);
    if(!entry){activeModId='';syncModUI();return false}
    activeModId=id;
    if(!modTabActive){syncModUI();return true}
    if(entry.mounted){syncModUI();return true}
    if(entry.def.styles){
      const st=document.createElement('style');
      st.dataset.modId=id;
      st.textContent=entry.def.styles;
      document.head.appendChild(st);
      entry.styleEl=st;
    }
    if($('modEmptyCard'))$('modEmptyCard').hidden=true;
    try{
      entry.def.mount&&entry.def.mount(getApi(id));
      entry.mounted=true;
    }catch(e){
      console.error('Mod mount error:',e);
      if($('status'))$('status').textContent='Mod başlatılamadı: '+(e.message||e);
    }
    syncModUI();
    return entry.mounted;
  }

  function syncModUI(){
    const sel=$('modSel'),unBtn=$('modUnloadBtn'),empty=$('modEmptyCard');
    const mods=[...registry.values()];
    if(sel){
      sel.textContent='';
      if(!mods.length){
        sel.add(new Option('Yüklü mod yok — 📂 Mod Yükle','',true,true));
      }else{
        mods.forEach(m=>{
          const label=`${m.def.icon||'🧩'} ${m.def.name||m.def.id}${m.def.version?' v'+m.def.version:''}`;
          sel.add(new Option(label,m.def.id,false,m.def.id===activeModId));
        });
      }
    }
    if(unBtn)unBtn.hidden=!mods.length;
    if(empty)empty.hidden=mods.length>0;
  }

  function register(def){
    if(!def||typeof def!=='object'||!def.id){
      throw new Error('Geçersiz mod tanımı (id gerekli)');
    }
    const id=String(def.id).trim();
    if(registry.has(id)&&activeModId===id)unmountActive();
    const prev=registry.get(id);
    registry.set(id,{
      def:{...def,id},
      source:prev?.source||'',
      code:prev?.code||'',
      styleEl:null,
      mounted:false
    });
    lastRegisteredId=id;
    if(!suppressAutoMount&&(!activeModId||activeModId===id||modTabActive)){
      mountMod(id);
    }else{
      if(!activeModId)activeModId=id;
      syncModUI();
    }
    return registry.get(id).def;
  }

  function loadFromCode(code,sourceLabel='',persist=true,activate=true){
    if(typeof code!=='string'||!code.trim())return null;
    lastRegisteredId='';
    const prevSuppress=suppressAutoMount;
    suppressAutoMount=!activate;
    try{
      const fn=new Function('HaritaMods','api',code);
      fn(window.HaritaMods,getApi());
    }catch(e){
      suppressAutoMount=prevSuppress;
      console.error('Mod load error:',e);
      if($('status'))$('status').textContent='Mod yükleme hatası: '+(e.message||e);
      return null;
    }
    suppressAutoMount=prevSuppress;
    const id=lastRegisteredId;
    if(!id||!registry.has(id)){
      if($('status'))$('status').textContent='Dosya HaritaMods.register(...) çağrısı içermiyor';
      return null;
    }
    const entry=registry.get(id);
    entry.source=sourceLabel||id+'.js';
    entry.code=code;
    if(persist)saveStoredMods();
    if(persist&&typeof HaritaVault!=='undefined'&&HaritaVault.saveMod&&typeof HaritaAuth!=='undefined'&&HaritaAuth.isLoggedIn()){
      HaritaVault.saveMod({id:entry.def.id,name:entry.def.name||entry.def.id,icon:entry.def.icon||'🧩',version:entry.def.version||'',source:entry.source,code:entry.code});
    }
    if(activate){
      if(modTabActive)mountMod(id);
      else{activeModId=id;syncModUI()}
    }else{
      if(!activeModId){activeModId=id;if(modTabActive)mountMod(id)}
      syncModUI();
    }
    if(activate&&$('status'))$('status').textContent=`Mod yüklendi: ${entry.def.icon||'🧩'} ${entry.def.name||id}`;
    return entry.def;
  }

  async function loadFromUrl(url,opts={}){
    const clean=String(url||'').trim();
    if(!clean)return null;
    try{
      const res=await fetch(clean,{cache:'no-store'});
      if(!res.ok)throw new Error('HTTP '+res.status);
      const text=await res.text();
      if(clean.toLowerCase().endsWith('.json')){
        return loadDataJson(text,clean);
      }
      return loadFromCode(text,clean,opts.persist!==false,opts.activate!==false);
    }catch(e){
      if(!opts.silent&&$('status')){
        $('status').textContent=location.protocol==='file:'
          ?'Yerel dosyadan (file://) tarayıcı URL okumayı engeller — lütfen "📂 Mod Yükle" ile mods/savas-modu.js dosyasını seç.'
          :`Mod indirilemedi (${clean}): ${e.message||e}`;
      }
      return null;
    }
  }

  function loadDataJson(text,fileName=''){
    let parsed=null;
    try{parsed=JSON.parse(text)}catch(e){
      if($('status'))$('status').textContent='Geçersiz JSON dosyası';
      return false;
    }
    const entry=registry.get(activeModId);
    if(entry&&entry.mounted&&typeof entry.def.onDataFile==='function'){
      const ok=entry.def.onDataFile(parsed,fileName);
      if(ok)return true;
    }
    if($('status'))$('status').textContent='Bu JSON verisini işleyecek aktif bir mod yüklü değil.';
    return false;
  }

  function loadFromFile(file){
    if(!file)return Promise.resolve(null);
    return file.text().then(text=>{
      if(file.name.toLowerCase().endsWith('.json'))return loadDataJson(text,file.name);
      return loadFromCode(text,file.name,true);
    });
  }

  function unload(id=activeModId){
    if(!id||!registry.has(id))return false;
    if(activeModId===id)unmountActive();
    registry.delete(id);
    const next=[...registry.keys()][0]||'';
    activeModId=next;
    saveStoredMods();
    if(next&&modTabActive)mountMod(next);
    else syncModUI();
    if($('status'))$('status').textContent='Mod kaldırıldı';
    return true;
  }

  function restoreStoredMods(){
    let raw=null;
    try{raw=localStorage.getItem(STORE_KEY)}catch(e){}
    if(!raw)return;
    try{
      const arr=JSON.parse(raw);
      if(Array.isArray(arr)){
        arr.forEach(item=>{
          if(item&&typeof item.code==='string'&&item.code.trim()){
            loadFromCode(item.code,item.source||item.id||'',false);
          }
        });
      }
    }catch(e){}
  }

  async function tryAutoDiscoverMods(){
    if(autoTried)return;
    autoTried=true;
    if(typeof location!=='undefined'&&location.protocol==='file:')return;
    try{
      const res=await fetch('mods/index.json',{cache:'no-store'});
      if(!res.ok)return;
      const idx=await res.json();
      const list=Array.isArray(idx?.mods)?idx.mods:[];
      for(const item of list){
        const id=typeof item==='object'?item?.id:'';
        const path=typeof item==='string'?item:item?.file;
        if(!path)continue;
        const existing=id?registry.get(id):null;
        if(existing){
          /* Katalogdaki güncel sürüm sunucuda değiştiyse eski localStorage önbelleğini otomatik yenile */
          try{
            const fRes=await fetch(path,{cache:'no-store'});
            if(fRes.ok){
              const freshCode=await fRes.text();
              if(freshCode&&freshCode!==existing.code){
                const wasActive=activeModId===id;
                loadFromCode(freshCode,path,false,wasActive);
                saveStoredMods();
              }
            }
          }catch(_){}
          continue;
        }
        await loadFromUrl(path,{persist:false,silent:true,activate:!activeModId});
      }
    }catch(e){}
  }

  function enterModMode(){
    modTabActive=true;
    if($('modHudHost'))$('modHudHost').hidden=false;
    tryAutoDiscoverMods();
    if(activeModId&&registry.has(activeModId))mountMod(activeModId);
    else if(registry.size)mountMod([...registry.keys()][0]);
    else syncModUI();
  }

  function exitModMode(){
    modTabActive=false;
    unmountActive();
    if($('modHudHost'))$('modHudHost').hidden=true;
  }

  function handleModMapClick(e){
    const entry=registry.get(activeModId);
    return !!(modTabActive&&entry&&entry.mounted&&entry.def.onMapClick&&entry.def.onMapClick(e));
  }
  function handleModRightClick(e){
    const entry=registry.get(activeModId);
    return !!(modTabActive&&entry&&entry.mounted&&entry.def.onRightClick&&entry.def.onRightClick(e));
  }
  function handleModKeydown(k,e){
    const entry=registry.get(activeModId);
    return !!(modTabActive&&entry&&entry.mounted&&entry.def.onKeydown&&entry.def.onKeydown(k,e));
  }
  function isWarLoopRunning(){
    const entry=registry.get(activeModId);
    return !!(modTabActive&&entry&&entry.mounted&&entry.def.isLoopRunning&&entry.def.isLoopRunning());
  }

  /* ─── UI Bağlantıları ─── */
  if($('modSel'))$('modSel').onchange=()=>{
    const id=$('modSel').value;
    if(id&&registry.has(id))mountMod(id);
  };
  if($('modLoadBtn'))$('modLoadBtn').onclick=()=>$('modFile')?.click();
  if($('modEmptyPickBtn'))$('modEmptyPickBtn').onclick=()=>$('modFile')?.click();
  if($('modEmptyFetchWarBtn'))$('modEmptyFetchWarBtn').onclick=()=>loadFromUrl('mods/savas-modu.js');
  if($('modEmptyFetchConqBtn'))$('modEmptyFetchConqBtn').onclick=()=>loadFromUrl('mods/fetih-modu.js');
  if($('modEmptyFetchTankBtn'))$('modEmptyFetchTankBtn').onclick=()=>loadFromUrl('mods/tank-savas-modu.js');
  if($('modEmptyFetchFlightBtn'))$('modEmptyFetchFlightBtn').onclick=()=>loadFromUrl('mods/ucus-sim-modu.js');
  if($('modEmptyFetchWingBtn'))$('modEmptyFetchWingBtn').onclick=()=>loadFromUrl('mods/wingsuit-modu.js');
  if($('modEmptyFetchArtBtn'))$('modEmptyFetchArtBtn').onclick=()=>loadFromUrl('mods/topcu-iha-modu.js');
  if($('modFile'))$('modFile').onchange=async e=>{
    const files=[...(e.target.files||[])];
    for(const f of files)await loadFromFile(f);
    e.target.value='';
  };
  if($('modUrlBtn'))$('modUrlBtn').onclick=()=>{
    const url=typeof prompt==='function'?prompt('Harici mod dosya yolu veya URL’si girin:','mods/savas-modu.js'):'';
    if(url)loadFromUrl(url);
  };
  if($('modUnloadBtn'))$('modUnloadBtn').onclick=()=>unload(activeModId);
  if($('modEmptyCard'))$('modEmptyCard').addEventListener('pointerdown',e=>e.stopPropagation());

  /* Pencereye .js / .json sürükle-bırak ile mod yükleme */
  view.addEventListener('dragover',e=>{if(modTabActive)e.preventDefault()});
  view.addEventListener('drop',async e=>{
    if(!modTabActive)return;
    const files=[...(e.dataTransfer?.files||[])].filter(f=>/\.(js|json)$/i.test(f.name));
    if(!files.length)return;
    e.preventDefault();
    for(const f of files)await loadFromFile(f);
  });

  window.HaritaMods={
    register,
    loadFromCode,
    loadFromUrl,
    loadFromFile,
    unload,
    mount:mountMod,
    list:()=>[...registry.values()].map(x=>x.def),
    getActive:()=>registry.get(activeModId)?.def||null,
    getActiveCode:()=>{
      const e=registry.get(activeModId);
      if(!e||!e.code)return null;
      return {id:e.def.id,name:e.def.name||e.def.id,icon:e.def.icon||'🧩',version:e.def.version||'',source:e.source||'',code:e.code};
    }
  };
  window.enterModMode=enterModMode;
  window.exitModMode=exitModMode;
  window.handleModMapClick=handleModMapClick;
  window.handleModRightClick=handleModRightClick;
  window.handleModKeydown=handleModKeydown;
  window.isWarLoopRunning=isWarLoopRunning;

  restoreStoredMods();
  syncModUI();
  if(mode==='mod')enterModMode();
})();
