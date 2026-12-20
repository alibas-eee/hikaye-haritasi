/* Markdown bölüm taslağı dışa aktarma */
function buildMarkdown(mode='time'){
  const lines=[`# ${S.storyName||'Hikâye Taslağı'}`,''];
  if(S.mapName)lines.push(`> Harita: **${S.mapName}** (${N}×${N})`,'');
  if(S.places.length){
    lines.push('## Yerler');
    S.places.forEach(p=>lines.push(`- **${p.name}** (${p.kind||'Yer'}${p.radius?', yarıçap: '+p.radius+' kare':''})`));
    lines.push('');
  }
  if(S.characters.length){
    lines.push('## Karakterler');
    S.characters.forEach(c=>{
      const dd=deathDay(c),alive=dd===Infinity;
      const roleTxt=c.role?` — *${c.role}*`:'';
      lines.push(`- **${c.name}**${roleTxt}${alive?'':' († '+fmtDay(dd,true)+')'}`);
      if(c.goal)lines.push(`  - **Amaç:** ${c.goal}`);
      if(c.flaw)lines.push(`  - **Zaaf / Çatışma:** ${c.flaw}`);
      if(c.bio)lines.push(`  - **Biyografi:** ${c.bio}`);
      if((c.relations||[]).length){
        const rels=c.relations.map(r=>{
          const tn=S.characters.find(x=>x.id===r.to)?.name||'?';
          return `${tn} (${r.label||'Bağ'})`;
        }).join(', ');
        lines.push(`  - **İlişkiler:** ${rels}`);
      }
    });
    lines.push('');
  }
  if((S.lore||[]).length){
    lines.push('## Evren Ansiklopedisi (Kodeks)');
    S.lore.forEach(lr=>{
      lines.push(`### ${lr.title} (${lr.cat||'Genel'})`);
      if(lr.tags)lines.push(`- **Etiketler:** ${lr.tags}`);
      if(lr.body)lines.push('',lr.body);
      lines.push('');
    });
  }
  if(S.items.length){
    lines.push('## Emanetler / Nesneler');
    S.items.forEach(it=>{
      const histTxt=[...it.k].sort((a,b)=>a[0]-b[0]).map(([d,h])=>{
        const whoName=h.startsWith('c:')?(S.characters.find(c=>c.id===h.slice(2))?.name||'?'):'Harita karesi #'+h.slice(2);
        return `${fmtDay(d)}: ${whoName}`;
      }).join(' → ');
      lines.push(`- **${it.name}**${histTxt?' — '+histTxt:''}`);
    });
    lines.push('');
  }
  if(S.secrets.length){
    lines.push('## Sırlar ve Bilgi Akışı');
    S.secrets.forEach(sc=>{
      const whoTxt=Object.entries(sc.learned||{}).map(([cid,d])=>{
        const nm=S.characters.find(c=>c.id===cid)?.name||cid;
        return `${nm} (${fmtDay(d)})`;
      }).join(', ');
      lines.push(`- **${sc.text}** (${fmtDay(sc.day||1)})${whoTxt?' — Bilenler: '+whoTxt:''}`);
    });
    lines.push('');
  }
  lines.push(`## Olaylar (${mode==='scene'?'Sahne Sırası':'Kronolojik'})`,'');
  const byId=new Map(S.events.map(e=>[e.id,e]));
  orderedEvents(mode).forEach(({e},idx)=>{
    const stInfo=EV_STATUS[e.status]||EV_STATUS.fikir;
    const povC=e.pov?S.characters.find(c=>c.id===e.pov):null;
    lines.push(`### ${e.order||idx+1}. ${e.title||'Adsız olay'} [${stInfo[1]}]`);
    const plObj=eventPlace(e);
    lines.push(`- **Zaman:** ${fmtDay(e.day||1,true)}${e.when?', '+e.when:''}`);
    if(S.worlds&&S.worlds.length>1){
      const ewName=S.worlds.find(w=>w.id===eventWorld(e))?.name||'';
      if(ewName)lines.push(`- **Dünya:** ${ewName}`);
    }
    if(plObj)lines.push(`- **Yer:** ${plObj.name}`);
    if(typeof portalTransitionsForEvent==='function'){
      const pts=portalTransitionsForEvent(e).filter(pt=>pt.open);
      if(pts.length)lines.push(`- **Portal Geçişi:** ${pts.map(pt=>`${pt.charName} (${pt.portalName} → ${pt.toWorldName})`).join(', ')}`);
    }
    if(e.plot)lines.push(`- **Hat:** ${e.plot}`);
    if(povC)lines.push(`- **Bakış Açısı (POV):** ${povC.name}`);
    if(e.tension>0)lines.push(`- **Gerilim:** ${e.tension}/5`);
    if(e.conflict)lines.push(`- **Sahne Çatışması:** ${e.conflict}`);
    if(names(e))lines.push(`- **Katılanlar:** ${names(e)}`);
    if(e.isIntro){
      const icIds=(e.introChars&&e.introChars.length)?e.introChars:(e.who||[]);
      const icNames=icIds.map(id=>S.characters.find(x=>x.id===id)?.name).filter(Boolean);
      lines.push(`- **Şahıs Tanıtımı:** ${icNames.length?icNames.join(', '):'Evet'}`);
    }
    const bornTxt=S.characters.filter(c=>(e.born||[]).includes(c.id)).map(c=>c.name);
    if(bornTxt.length)lines.push(`- **Doğanlar:** ${bornTxt.join(', ')}`);
    const meetTxt=(e.meets||[]).map(([a,b])=>{
      const na=S.characters.find(x=>x.id===a)?.name,nb=S.characters.find(x=>x.id===b)?.name;
      return na&&nb?`${na} ↔ ${nb}`:'';
    }).filter(Boolean);
    if(meetTxt.length)lines.push(`- **Tanışmalar:** ${meetTxt.join(', ')}`);
    const deadTxt=S.characters.filter(c=>(e.dead||[]).includes(c.id)).map(c=>c.name);
    if(deadTxt.length)lines.push(`- **Ölenler:** ${deadTxt.join(', ')}`);
    if((e.letters||[]).length){
      const ltLines=e.letters.map(l=>{
        const nf=S.characters.find(x=>x.id===l.from)?.name||'?';
        const nt=(l.to||[]).map(id=>S.characters.find(x=>x.id===id)?.name||'?').join(', ');
        return `${nf} → ${nt}${l.arriveDay?' ('+fmtDay(l.arriveDay)+')':''}${l.text?': '+l.text:''}`;
      }).join('; ');
      lines.push(`- **Mektuplar / Ulaklar:** ${ltLines}`);
    }
    const trig=(e.causes||[]).map(id=>byId.get(id)?.title).filter(Boolean);
    if(trig.length)lines.push(`- **Tetiklediği:** ${trig.join(', ')}`);
    if(e.note)lines.push('',e.note);
    lines.push('');
  });
  return lines.join('\n');
}
$('mdExp').onclick=()=>{if(!ready)return;$('mdOut').value=buildMarkdown($('mdSort').value);$('mdDlg').showModal()};
$('mdSort').onchange=()=>{$('mdOut').value=buildMarkdown($('mdSort').value)};
$('mdCopy').onclick=()=>{
  const txt=$('mdOut').value;
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>{$('status').textContent='Taslak panoya kopyalandı'}).catch(()=>{$('mdOut').select();document.execCommand('copy')});
  else{$('mdOut').select();document.execCommand('copy')}
};
$('mdSave').onclick=()=>downloadFile(slug(S.storyName,'hikaye')+'-taslak.md',$('mdOut').value,'text/markdown');
$('mdShut').onclick=()=>$('mdDlg').close();

/* ayrı dosya indirme ve dışarıdan yükleme */
let dl=null;
if(window.claude)claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
$('mapName').value=S.mapName||'';
$('storyName').value=S.storyName||'';
$('mapName').oninput=()=>{S.mapName=$('mapName').value;if(typeof syncActiveWorldToList==='function')syncActiveWorldToList();if(typeof syncWorldUI==='function')syncWorldUI();save('map')};
$('storyName').oninput=()=>{S.storyName=$('storyName').value;save('story')};
$('expMap').onclick=()=>{
  const fn=slug(S.mapName,'harita')+'.harita.json';
  downloadFile(fn,JSON.stringify(packMap(S)),'application/json');
  $('status').textContent=`Harita indirildi: ${fn}`;
};
let storyArmed=false;
if($('storyReset'))$('storyReset').onclick=()=>{
  if(!ready)return;
  if(!storyArmed){storyArmed=true;$('storyReset').textContent='Sıfırlamak için tekrar bas';setTimeout(()=>{storyArmed=false;$('storyReset').textContent='Hikâyeyi sıfırla'},4000);return}
  storyArmed=false;$('storyReset').textContent='Hikâyeyi sıfırla';
  stop();
  const f=fresh();
  applyStoryData({kind:'olay',v:3,at:Date.now(),name:'Yeni Hikâye',mapSize:N,events:[],characters:[],items:[],secrets:[],lore:[],day:1,maxDay:360},{silent:true});
  $('status').textContent='Hikâye ve olaylar temizlendi';
};
$('expStory').onclick=()=>{
  const fn=slug(S.storyName,'olaylar')+'.olay.json';
  downloadFile(fn,JSON.stringify(packStory(S),null,2),'application/json');
  $('status').textContent=`Olay verisi indirildi: ${fn}`;
};
function openSaveMenu(){
  if(!ready)return;
  if($('saveLocalMeta')){
    const t=S.at?new Date(S.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):'henüz yok';
    $('saveLocalMeta').textContent=`Son kayıt: ${t} · ${S.events.length} olay`;
  }
  if(!$('saveDlg').open)$('saveDlg').showModal();
}
if($('saveMenuBtn'))$('saveMenuBtn').onclick=openSaveMenu;
if($('saveShut'))$('saveShut').onclick=()=>$('saveDlg').close();
if($('saveBundleBtn'))$('saveBundleBtn').onclick=()=>{
  const fn=slug(S.storyName||S.mapName,'hikaye')+'.hikaye.json';
  downloadFile(fn,JSON.stringify(packBundle(S),null,2),'application/json');
  $('status').textContent=`Birleşik hikâye indirildi: ${fn}`;
  $('saveDlg').close();
};
if($('saveLocalBtn'))$('saveLocalBtn').onclick=()=>{
  save('both');
  $('status').textContent='Tarayıcıya kaydedildi';
  $('saveDlg').close();
};
if($('saveMapBtn'))$('saveMapBtn').onclick=()=>{$('expMap').click();$('saveDlg').close()};
if($('saveStoryBtn'))$('saveStoryBtn').onclick=()=>{$('expStory').click();$('saveDlg').close()};
if($('saveMdBtn'))$('saveMdBtn').onclick=()=>{$('saveDlg').close();$('mdExp').click()};
function openLoadMenu(){
  if(!ready)return;
  if($('loadDlg')&&!$('loadDlg').open)$('loadDlg').showModal();
}
if($('loadMenuBtn'))$('loadMenuBtn').onclick=openLoadMenu;
if($('loadShut'))$('loadShut').onclick=()=>$('loadDlg').close();
$('impMap').onclick=()=>{if(!ready)return;if($('loadDlg')?.open)$('loadDlg').close();$('fileMap').click()};
$('impStory').onclick=()=>{if(!ready)return;if($('loadDlg')?.open)$('loadDlg').close();$('fileStory').click()};
if($('impBundle'))$('impBundle').onclick=()=>{if(!ready)return;if($('loadDlg')?.open)$('loadDlg').close();$('fileBundle').click()};
$('fileMap').onchange=async()=>{await handleFiles($('fileMap').files,'map');$('fileMap').value=''};
$('fileStory').onchange=async()=>{await handleFiles($('fileStory').files,'story');$('fileStory').value=''};
if($('fileBundle'))$('fileBundle').onchange=async()=>{await handleFiles($('fileBundle').files,'bundle');$('fileBundle').value=''};
view.addEventListener('dragover',e=>{e.preventDefault()});
view.addEventListener('drop',async e=>{
  e.preventDefault();
  const files=[...(e.dataTransfer?.files||[])];
  if(!files.length)return;
  const imgFile=files.find(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(f.name));
  if(imgFile){loadPngImageFile(imgFile);return}
  await handleFiles(files,'auto');
});
let plainArmed=false;
if($('plainReset'))$('plainReset').onclick=()=>{
  if(!ready)return;
  if(!plainArmed){plainArmed=true;$('plainReset').textContent='Sıfırlamak için tekrar bas';setTimeout(()=>{plainArmed=false;$('plainReset').textContent='Düz zemin'},4000);return}
  plainArmed=false;$('plainReset').textContent='Düz zemin';
  stop();
  const f=fresh();
  applyMapData({kind:'harita',v:3,at:Date.now(),name:'Düz Zemin',size:64,h:f.h,t:f.t,o:{},or:{},cav:{},k:{},places:[]},{clearCells:false,silent:true});
  $('status').textContent='Harita temiz düz zemine sıfırlandı (64×64)';
};
$('grow').onclick=()=>{
  if(!ready)return;
  const M=[64,128,256,512,1028].find(v=>v>N);
  if(!M){$('status').textContent='Harita en büyük boyutta (1028×1028)';return}
  const p=(M-N)/2,move=i=>(Math.floor(i/N)+p)*M+i%N+p,h=new Uint8Array(M*M),t=new Uint8Array(M*M),o={},or={},cav={};
  S.h.forEach((v,i)=>{h[move(i)]=v;t[move(i)]=S.t[i]});
  for(const i in S.o)o[move(+i)]=S.o[i];
  for(const i in (S.or||{}))or[move(+i)]=S.or[i];
  for(const i in (S.cav||{}))cav[move(+i)]=[...S.cav[i]];
  S.events.forEach(e=>{if(e.cell!=null)e.cell=move(e.cell)});
  const f=M/N;
  const k={};for(const i in S.k)k[move(+i)]=S.k[i];
  S.characters.forEach(c=>c.k.forEach(x=>{x[1]=move(x[1])}));
  S.items.forEach(it=>it.k.forEach(x=>{if(typeof x[1]==='string'&&x[1].startsWith('g:'))x[1]='g:'+move(+x[1].slice(2))}));
  S.places.forEach(pl=>{if(pl.cell!=null)pl.cell=move(pl.cell);});
  Object.assign(S,{h,t,o,or,cav,k});hist=[];wipe();
  if(typeof syncActiveWorldToList==='function')syncActiveWorldToList();
  if(!walk)zoom(f);
  build();
  save('both');
};
