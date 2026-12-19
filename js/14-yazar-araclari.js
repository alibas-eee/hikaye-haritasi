/* Yazar Araçları: Karakter Dosyası, Evren Ansiklopedisi, Kurgu Denetmeni ve Hızlı Arama */
function jumpToEvent(evIdx,openEdit=false){
  if(evIdx<0||evIdx>=S.events.length)return;
  const ev=S.events[evIdx];
  sel=evIdx;pinning=false;stop();
  if(mode!=='story')setMode('story');
  seek(ev.day||1,{camDur:520});
  const ec=eventCell(ev);
  if(ec!=null){
    if(walk)place(ec);
    else{const [x,z]=pos(ec);glideTo(x,z,520)}
  }
  story();build();
  if(openEdit)$('dlg').showModal();
}

/* 1. Karakter Dosyası */
function renderCharCard(){
  const list=S.characters;
  const selEl=$('ccSel');selEl.textContent='';
  list.forEach((c,i)=>selEl.add(new Option(c.name,i,false,i===who)));
  $('ccEmpty').hidden=list.length>0;
  $('ccBody').hidden=list.length===0;
  if(!list.length)return;
  who=clamp(who,0,list.length-1);
  const c=list[who];
  $('ccName').value=c.name||'';
  $('ccColor').value=validHex(c.color)||'#c23b57';
  $('ccRole').value=c.role||'';
  $('ccGoal').value=c.goal||'';
  $('ccFlaw').value=c.flaw||'';
  $('ccBio').value=c.bio||'';
  const relBox=$('ccRelList');relBox.textContent='';
  (c.relations||[]).forEach((rel,ri)=>{
    const targetC=list.find(x=>x.id===rel.to);
    if(!targetC)return;
    const chip=document.createElement('span');chip.className='chip';
    chip.textContent=`${targetC.name}: ${rel.label||'Bağ'}`;
    const rm=document.createElement('button');rm.textContent='×';rm.style.padding='1px 6px';
    rm.onclick=()=>{c.relations.splice(ri,1);renderCharCard();save('story')};
    chip.appendChild(rm);relBox.appendChild(chip);
  });
  const rt=$('ccRelTarget');rt.textContent='';
  list.filter(x=>x.id!==c.id).forEach(x=>rt.add(new Option(x.name,x.id)));
  $('ccRelAdd').disabled=list.length<2;

  /* Seçili güne göre canlı durum özeti */
  const sum=$('ccLiveSummary');sum.textContent='';
  const hdr=document.createElement('strong');hdr.style.fontSize='13px';
  hdr.textContent=`${fmtDay(S.day,true)} İtibarıyla Durum Özeti`;
  sum.appendChild(hdr);
  const st=stateAt(c,S.day)||'Normal';
  const carried=S.items.filter(it=>itemAt(it,S.day)==='c:'+c.id).map(it=>it.name);
  const knownSec=S.secrets.filter(sc=>sc.learned?.[c.id]!=null&&sc.learned[c.id]<=S.day).map(sc=>sc.text);
  const infoLine=document.createElement('div');infoLine.style.fontSize='13px';
  infoLine.textContent=`Durum: ${st} · Taşıdığı emanetler: ${carried.length?carried.join(', '):'Yok'} · Bildiği sırlar: ${knownSec.length}`;
  sum.appendChild(infoLine);
  const evs=S.events.map((e,n)=>({e,n})).filter(x=>(x.e.who||[]).includes(c.id)||x.e.pov===c.id).sort((a,b)=>(a.e.day||1)-(b.e.day||1));
  const evRow=document.createElement('div');evRow.style.display='flex';evRow.style.flexWrap='wrap';evRow.style.gap='4px';evRow.style.marginTop='4px';
  if(!evs.length){
    const m=document.createElement('span');m.className='mute';m.style.fontSize='12px';m.textContent='Henüz hiçbir olaya bağlanmamış.';
    evRow.appendChild(m);
  }else evs.forEach(({e,n})=>{
    const b=document.createElement('button');b.style.fontSize='12px';
    b.textContent=`${fmtDay(e.day||1)}: ${e.title||'Adsız'}${e.pov===c.id?' [POV]':''}`;
    b.onclick=()=>{$('charDlg').close();jumpToEvent(n,false)};
    evRow.appendChild(b);
  });
  sum.appendChild(evRow);
}
function openCharCard(){
  if(!ready)return;
  renderCharCard();
  $('charDlg').showModal();
}
$('charCardBtn').onclick=openCharCard;
$('charSheetInline').onclick=openCharCard;
$('ccShut').onclick=()=>$('charDlg').close();
$('ccSel').onchange=()=>{who=+$('ccSel').value;charUI();renderCharCard()};
$('ccNew').onclick=()=>{addChar();chips();renderCharCard();save('story')};
$('ccName').oninput=()=>{const c=S.characters[who];if(!c)return;c.name=$('ccName').value;charUI();chips();drawCast(S.day);draw();save('story')};
$('ccColor').oninput=()=>{const c=S.characters[who];if(!c)return;c.color=$('ccColor').value;drawCast(S.day);draw();save('story')};
$('ccRole').oninput=()=>{const c=S.characters[who];if(!c)return;c.role=$('ccRole').value;save('story')};
$('ccGoal').oninput=()=>{const c=S.characters[who];if(!c)return;c.goal=$('ccGoal').value;save('story')};
$('ccFlaw').oninput=()=>{const c=S.characters[who];if(!c)return;c.flaw=$('ccFlaw').value;save('story')};
$('ccBio').oninput=()=>{const c=S.characters[who];if(!c)return;c.bio=$('ccBio').value;save('story')};
$('ccRelAdd').onclick=()=>{
  const c=S.characters[who],tid=$('ccRelTarget').value,lbl=($('ccRelType').value||'').trim()||'Bağ';
  if(!c||!tid)return;
  c.relations=c.relations||[];
  c.relations=c.relations.filter(r=>r.to!==tid);
  c.relations.push({to:tid,label:lbl});
  $('ccRelType').value='';
  renderCharCard();save('story');
};

/* 2. Evren Ansiklopedisi / Kodeks */
let editingLoreId='';
function resetLoreForm(){
  editingLoreId='';
  $('loreTitle').value='';
  $('loreTags').value='';
  $('loreBody').value='';
  $('loreSaveBtn').textContent='+ Ansiklopediye ekle';
  $('loreCancelEdit').hidden=true;
}
function renderLore(){
  const box=$('loreList');box.textContent='';
  const catF=$('loreCatFilter').value;
  const q=($('loreSearch').value||'').trim().toLowerCase();
  const list=(S.lore||[]).filter(lr=>{
    if(catF&&lr.cat!==catF)return false;
    if(!q)return true;
    return [lr.title,lr.cat,lr.tags,lr.body].some(v=>String(v||'').toLowerCase().includes(q));
  });
  if(!list.length){
    const empty=document.createElement('div');empty.className='mute';
    empty.textContent=(S.lore||[]).length?'Aramaya uyan madde bulunamadı.':'Ansiklopedi boş. Büyü kuralları, devletler, takvim veya terimler ekleyebilirsin.';
    box.appendChild(empty);return;
  }
  list.forEach(lr=>{
    const card=document.createElement('div');card.className='wItem';
    const top=document.createElement('div');top.style.display='flex';top.style.gap='6px';top.style.alignItems='center';
    const b=document.createElement('strong');b.textContent=lr.title||'Adsız madde';b.style.marginRight='auto';
    const tagB=document.createElement('span');tagB.className='wBadge';tagB.textContent=lr.cat||'Genel';
    const ed=document.createElement('button');ed.textContent='Düzenle';ed.style.padding='2px 8px';ed.style.fontSize='13px';
    ed.onclick=()=>{
      editingLoreId=lr.id;
      $('loreTitle').value=lr.title||'';
      $('loreCat').value=lr.cat||'Terim / Kavram';
      $('loreTags').value=lr.tags||'';
      $('loreBody').value=lr.body||'';
      $('loreSaveBtn').textContent='Değişikliği kaydet';
      $('loreCancelEdit').hidden=false;
      $('loreTitle').focus();
    };
    const rm=document.createElement('button');rm.textContent='×';rm.style.padding='2px 8px';rm.title='Sil';
    rm.onclick=()=>{
      S.lore=S.lore.filter(x=>x.id!==lr.id);
      if(editingLoreId===lr.id)resetLoreForm();
      renderLore();save('story');
    };
    top.append(b,tagB,ed,rm);
    card.appendChild(top);
    if(lr.tags){
      const tg=document.createElement('div');tg.className='mute';tg.style.fontSize='12px';tg.textContent='Etiketler: '+lr.tags;
      card.appendChild(tg);
    }
    if(lr.body){
      const p=document.createElement('div');p.style.fontSize='14px';p.style.whiteSpace='pre-line';p.textContent=lr.body;
      card.appendChild(p);
    }
    box.appendChild(card);
  });
}
$('loreBtn').onclick=()=>{if(!ready)return;resetLoreForm();renderLore();$('loreDlg').showModal()};
$('loreShut').onclick=()=>$('loreDlg').close();
$('loreCancelEdit').onclick=resetLoreForm;
$('loreCatFilter').onchange=renderLore;
$('loreSearch').oninput=renderLore;
$('loreSaveBtn').onclick=()=>{
  const title=($('loreTitle').value||'').trim();
  if(!title){$('loreTitle').focus();return}
  const cat=$('loreCat').value||'Terim / Kavram';
  const tags=($('loreTags').value||'').trim();
  const body=($('loreBody').value||'').trim();
  S.lore=S.lore||[];
  if(editingLoreId){
    const cur=S.lore.find(x=>x.id===editingLoreId);
    if(cur)Object.assign(cur,{title,cat,tags,body});
  }else{
    S.lore.push({id:uid('l'),title,cat,tags,body});
  }
  resetLoreForm();renderLore();save('story');
};

/* 3. Yazar Denetmeni — Tutarlılık, Tempo ve POV Analizi */
function runStoryAudit(){
  const evs=orderedEvents(sortMode);
  const totalWords=S.events.reduce((acc,e)=>acc+((e.note||'').trim()?String(e.note).trim().split(/\s+/).length:0),0);
  const writtenCnt=S.events.filter(e=>e.status==='yazildi'||e.status==='revize').length;
  const stats=$('auditStats');stats.textContent='';
  [
    `${S.events.length} sahne`,
    `${writtenCnt}/${S.events.length} yazıldı`,
    `~${totalWords} kelime`,
    `${S.characters.length} karakter`,
    `${(S.lore||[]).length} ansiklopedi maddesi`
  ].forEach(txt=>{
    const sp=document.createElement('span');sp.className='wBadge';sp.textContent=txt;stats.appendChild(sp);
  });

  /* Gerilim / Tempo Çubukları */
  const pace=$('auditPace');pace.textContent='';
  evs.forEach(({e,n})=>{
    const bar=document.createElement('div');bar.className='paceBar';
    const t=e.tension||0;
    bar.style.height=(t>0?t*9+6:6)+'px';
    if(!t)bar.style.opacity='.25';
    bar.title=`${e.title||'Adsız'} (${fmtDay(e.day||1)}) — Gerilim: ${t?t+'/5':'Belirtilmemiş'}`;
    bar.onclick=()=>{$('auditDlg').close();jumpToEvent(n,true)};
    pace.appendChild(bar);
  });

  /* POV Dağılımı */
  const povBox=$('auditPov');povBox.textContent='';
  if(S.characters.length){
    S.characters.forEach(c=>{
      const cnt=S.events.filter(e=>e.pov===c.id).length;
      const b=document.createElement('span');b.className='wBadge';
      b.textContent=`POV · ${c.name}: ${cnt} sahne`;
      povBox.appendChild(b);
    });
  }

  /* Tutarlılık ve Kurgu Kontrolleri */
  const issues=[];
  const outgoing=new Set();
  S.events.forEach(e=>(e.causes||[]).forEach(id=>outgoing.add(id)));
  S.events.forEach((e,n)=>{
    const d=e.day||1,lbl=`${e.title||'Adsız olay'} (${fmtDay(d)})`;
    (e.who||[]).forEach(cid=>{
      const c=S.characters.find(x=>x.id===cid);if(!c)return;
      const bd=birthDay(c);
      if(d<bd&&!(e.born||[]).includes(cid))issues.push({sev:'err',evIdx:n,text:`Doğum çelişkisi: ${c.name}, ${fmtDay(bd)} tarihinde doğduğu halde "${lbl}" sahnesinde yer alıyor.`});
      const dd=deathDay(c);
      if(d>dd)issues.push({sev:'err',evIdx:n,text:`Ölüm çelişkisi: ${c.name}, ${fmtDay(dd)} tarihinde öldüğü halde "${lbl}" sahnesinde yer alıyor.`});
    });
    travelWarnings(e).forEach(w=>issues.push({sev:'err',evIdx:n,text:`Yolculuk hızı (${lbl}): ${w}`}));
    S.secrets.forEach(sc=>{
      if(!sc.text||sc.text.length<5)return;
      const key=sc.text.slice(0,18).toLowerCase();
      if(String(e.note||'').toLowerCase().includes(key)){
        const clueless=(e.who||[]).map(cid=>S.characters.find(x=>x.id===cid)).filter(c=>c&&(sc.learned?.[c.id]==null||sc.learned[c.id]>d));
        if(clueless.length)issues.push({sev:'warn',evIdx:n,text:`Sır sızıntısı adayı (${lbl}): "${sc.text}" notta geçiyor ama ${clueless.map(c=>c.name).join(', ')} bu günde henüz bilmiyor.`});
      }
    });
    if(eventCell(e)==null)issues.push({sev:'warn',evIdx:n,text:`Harita konumu eksik: "${lbl}" henüz haritada işaretlenmemiş.`});
    if(!(e.who||[]).length)issues.push({sev:'warn',evIdx:n,text:`Katılımcısız sahne: "${lbl}" olayına hiçbir karakter bağlanmamış.`});
    (e.meets||[]).forEach(([a,b])=>{
      const ca=S.characters.find(x=>x.id===a),cb=S.characters.find(x=>x.id===b);
      if(!ca||!cb)return;
      if(d<birthDay(ca)||d<birthDay(cb))issues.push({sev:'err',evIdx:n,text:`Tanışma çelişkisi (${lbl}): ${ca.name} veya ${cb.name} bu tarihte henüz doğmamış.`});
      if(d>deathDay(ca)||d>deathDay(cb))issues.push({sev:'err',evIdx:n,text:`Tanışma çelişkisi (${lbl}): ${ca.name} veya ${cb.name} bu tarihte ölmüş.`});
    });
    if(S.events.length>1&&!(e.causes||[]).length&&!outgoing.has(e.id)){
      issues.push({sev:'warn',evIdx:n,text:`Bağımsız olay: "${lbl}" hiçbir neden-sonuç yayıyla bağlı değil.`});
    }
  });

  const listBox=$('auditIssues');listBox.textContent='';
  if(!issues.length){
    const ok=document.createElement('div');ok.className='wItem';
    ok.textContent='✓ Kurgu tutarlılık taramasında çelişki veya eksik bağlantı bulunamadı.';
    listBox.appendChild(ok);
    return;
  }
  issues.forEach(it=>{
    const b=document.createElement('button');b.className='wItemBtn';
    if(it.sev==='err')b.style.borderColor='var(--acc)';
    b.textContent=(it.sev==='err'?'⚠ ':'• ')+it.text;
    b.onclick=()=>{$('auditDlg').close();jumpToEvent(it.evIdx,true)};
    listBox.appendChild(b);
  });
}
$('auditBtn').onclick=()=>{if(!ready)return;runStoryAudit();$('auditDlg').showModal()};
$('auditShut').onclick=()=>$('auditDlg').close();

/* 4. Hızlı Arama (Ctrl+K) */
function renderQuickSearch(){
  const q=($('qSearch').value||'').trim().toLowerCase();
  const box=$('qResults');box.textContent='';
  const hits=[];
  S.events.forEach((e,n)=>{
    const hay=[e.title,e.note,e.conflict,e.when,e.plot].join(' ').toLowerCase();
    if(!q||hay.includes(q)){
      hits.push({
        title:`Olay: ${e.title||'Adsız olay'}`,
        sub:`${fmtDay(e.day||1)}${e.plot?' · '+e.plot:''}${e.conflict?' · '+e.conflict:''}`,
        go:()=>{$('searchDlg').close();jumpToEvent(n,false)}
      });
    }
  });
  S.characters.forEach((c,idx)=>{
    const hay=[c.name,c.role,c.goal,c.flaw,c.bio].join(' ').toLowerCase();
    if(!q||hay.includes(q)){
      hits.push({
        title:`Karakter: ${c.name}${c.role?' ('+c.role+')':''}`,
        sub:c.goal||c.bio||'Karakter dosyasını aç',
        go:()=>{$('searchDlg').close();who=idx;openCharCard()}
      });
    }
  });
  S.places.forEach((pl,idx)=>{
    const hay=[pl.name,pl.kind].join(' ').toLowerCase();
    if(!q||hay.includes(q)){
      hits.push({
        title:`Yer: ${pl.name} (${pl.kind||'Yer'})`,
        sub:pl.cell!=null?'Haritada konuma git':'Konum atanmamış',
        go:()=>{
          $('searchDlg').close();
          placeIdx=idx;
          if(pl.cell!=null&&!walk){const [x,z]=pos(pl.cell);glideTo(x,z,520)}
        }
      });
    }
  });
  S.secrets.forEach(sc=>{
    if(!q||String(sc.text||'').toLowerCase().includes(q)){
      hits.push({
        title:`Sır: ${sc.text}`,
        sub:`Ortaya çıkış: ${fmtDay(sc.day||1)}`,
        go:()=>{$('searchDlg').close();stop();seek(sc.day||1,{camDur:520});story();build()}
      });
    }
  });
  (S.lore||[]).forEach(lr=>{
    const hay=[lr.title,lr.cat,lr.tags,lr.body].join(' ').toLowerCase();
    if(!q||hay.includes(q)){
      hits.push({
        title:`Ansiklopedi: ${lr.title} (${lr.cat||'Genel'})`,
        sub:lr.tags||lr.body?.slice(0,80)||'',
        go:()=>{$('searchDlg').close();resetLoreForm();$('loreSearch').value=lr.title;renderLore();$('loreDlg').showModal()}
      });
    }
  });
  if(!hits.length){
    const m=document.createElement('div');m.className='mute';m.textContent='Eşleşen kayıt bulunamadı.';
    box.appendChild(m);return;
  }
  hits.slice(0,30).forEach(h=>{
    const b=document.createElement('button');b.className='wItemBtn';
    const t=document.createElement('strong');t.textContent=h.title;
    const sub=document.createElement('small');sub.className='mute';sub.textContent=h.sub;
    b.append(t,sub);
    b.onclick=h.go;
    box.appendChild(b);
  });
}
function openSearch(){
  $('qSearch').value='';
  renderQuickSearch();
  $('searchDlg').showModal();
  $('qSearch').focus();
}
$('searchBtn').onclick=()=>{if(ready)openSearch()};
$('searchShut').onclick=()=>$('searchDlg').close();
$('qSearch').oninput=renderQuickSearch;
$('qSearch').onkeydown=e=>{
  if(e.key==='Enter'){
    const first=$('qResults').querySelector('button');
    if(first){e.preventDefault();first.click()}
  }
};
