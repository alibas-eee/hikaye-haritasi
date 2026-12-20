/* zaman çizelgesi */
let only='',plotOnly='',sortMode='time';
const vis=e=>(!only||(e.who||[]).includes(only))&&(!plotOnly||(e.plot||'')===plotOnly);
const orderedEvents=(mode=sortMode)=>{
  const arr=S.events.map((e,n)=>({e,n,d:e.day||1,o:e.order!=null&&e.order!==''?+e.order:1e9}));
  return mode==='scene'?arr.sort((a,b)=>a.o-b.o||a.d-b.d||a.n-b.n):arr.sort((a,b)=>a.d-b.d||a.n-b.n);
};
function chips(){
  const line=$('line');line.textContent='';
  whoFilter(line);
  plotFilter(line);
  const sm=document.createElement('select');sm.setAttribute('aria-label','Sıralama biçimi');
  sm.add(new Option('Kronolojik','time',false,sortMode==='time'));
  sm.add(new Option('Sahne sırası','scene',false,sortMode==='scene'));
  sm.onchange=()=>{sortMode=sm.value;chips()};
  line.appendChild(sm);
  if(S.events.some(vis)){
    const ed=document.createElement('button');ed.textContent='✎ Seçili olayı düzenle';
    ed.onclick=()=>{pinning=false;story();$('dlg').showModal()};
    line.appendChild(ed);
  }
  orderedEvents().forEach(({e,n})=>{
    if(!vis(e))return;
    const b=document.createElement('button'),s=document.createElement('small');
    b.dataset.ev=n;
    const badge=(e.isIntro?'★ ':'')+(sortMode==='scene'&&e.order?'#'+e.order+' ':'');
    const stInfo=EV_STATUS[e.status]||EV_STATUS.fikir;
    b.append(stInfo[0]+' '+badge+(e.title||'Adsız olay'));
    const povC=e.pov?S.characters.find(c=>c.id===e.pov):null;
    if(povC||e.tension>0){
      const meta=document.createElement('span');meta.className='evMeta';
      meta.textContent=(povC?'POV:'+povC.name:'')+(povC&&e.tension>0?' · ':'')+(e.tension>0?'⚡'+e.tension:'');
      b.appendChild(meta);
    }
    const plObj=eventPlace(e);
    const ewId=eventWorld(e);
    const ewName=(S.worlds&&S.worlds.length>1)?(S.worlds.find(w=>w.id===ewId)?.name||''):'';
    s.textContent=fmtDay(e.day||1)+(ewName?' · 🌍'+ewName:'')+(plObj?' · 📍'+plObj.name:'')+(e.plot?' · '+e.plot:'')+(e.when?', '+e.when:'')+(names(e)?', '+names(e):'');
    b.appendChild(s);
    if(n===sel)b.className='on';
    b.onclick=()=>{
      const again=n===sel;sel=n;pinning=false;stop();
      const targetW=eventWorld(e),ec=eventCell(e);
      if(targetW!==S.activeWorld&&typeof switchWorld==='function'){
        switchWorld(targetW,{cell:ec,silentStory:true,silentStatus:true,camera:ec!=null});
      }
      seek(e.day||1,{glide:true,world:false,camera:false});
      if(ec!=null){if(walk)place(ec);else{const [x,z]=pos(ec);glideTo(x,z)}}
      story();build();if(again)$('dlg').showModal();
    };
    line.appendChild(b);
  });
  const add=document.createElement('button');add.textContent='+ Olay ekle';
  add.onclick=addNewEvent;
  line.appendChild(add);
  whoUI();showNews();syncLine(S.day);
}
function syncLine(day=S.day){
  const line=$('line');
  const btns=[...line.querySelectorAll('button[data-ev]')].map(el=>{
    const n=+el.dataset.ev;
    return {n,day:S.events[n]?.day||1,el};
  }).sort((a,b)=>a.day-b.day||a.n-b.n);
  if(!btns.length)return;
  const center=el=>el.offsetLeft+el.offsetWidth/2;
  if(sortMode==='scene'){
    const curBtn=btns.find(x=>x.n===sel);
    if(curBtn){const mx=Math.max(0,line.scrollWidth-line.clientWidth);line.scrollLeft=clamp(center(curBtn.el)-line.clientWidth/2,0,mx)}
    return;
  }
  let cx;
  if(day<=btns[0].day){
    const pick=btns.find(x=>x.n===sel&&x.day===btns[0].day)||btns[0];
    cx=center(pick.el);
  }else if(day>=btns[btns.length-1].day){
    const last=btns[btns.length-1];
    const pick=btns.find(x=>x.n===sel&&x.day===last.day)||last;
    cx=center(pick.el);
  }else{
    const exact=btns.filter(x=>x.day===day);
    if(exact.length){
      const pick=exact.find(x=>x.n===sel)||exact[0];
      cx=center(pick.el);
    }else{
      const a=btns.filter(x=>x.day<day).pop();
      const b=btns.find(x=>x.day>day);
      const f=(day-a.day)/(b.day-a.day);
      cx=center(a.el)+(center(b.el)-center(a.el))*f;
    }
  }
  const max=Math.max(0,line.scrollWidth-line.clientWidth);
  line.scrollLeft=clamp(cx-line.clientWidth/2,0,max);
}
new ResizeObserver(()=>syncLine(S.day)).observe($('line'));

/* olaylara karakter, durum, sır, emanet ve neden-sonuç bağlama */
const names=e=>S.characters.filter(c=>(e.who||[]).includes(c.id)).map(c=>{
  const extras=[];
  if(e.via?.[c.id]&&e.via[c.id]!=='foot')extras.push(VIA[e.via[c.id]]);
  if(e.states?.[c.id])extras.push(e.states[c.id]);
  return c.name+(extras.length?' ('+extras.join(', ')+')':'');
}).join(', ');
function plotFilter(line){
  const plots=[...new Set(S.events.map(e=>e.plot||'').filter(Boolean))];
  if(plotOnly&&!plots.includes(plotOnly))plotOnly='';
  if(!plots.length)return;
  const f=document.createElement('select');f.setAttribute('aria-label','Olay örgüsüne göre filtrele');
  f.add(new Option('Tüm hatlar',''));
  plots.forEach(p=>f.add(new Option(p,p,false,p===plotOnly)));
  f.onchange=()=>{plotOnly=f.value;story();build()};
  line.appendChild(f);
}
function whoFilter(line){
  ensureIds(S);
  if(!S.characters.some(c=>c.id===only))only='';
  $('left').disabled=$('right').disabled=!!only;
  if(!S.characters.length)return;
  const f=document.createElement('select');f.setAttribute('aria-label','Karaktere göre filtrele');
  f.add(new Option('Herkes',''));
  S.characters.forEach(c=>f.add(new Option(c.name,c.id,false,c.id===only)));
  f.onchange=()=>{only=f.value;story();build()};
  line.appendChild(f);
}
function stopsFor(c){
  const bd=birthDay(c);
  const be=birthEvent(c);
  const bCell=be?eventCell(be):null;
  const end=deathDay(c);
  const defW=defaultWorldId(S);
  const stops=new Map(c.k.filter(x=>x[0]>=bd).map(x=>[x[0],{cell:x[1],via:'foot',route:[],worldId:x[2]||defW}]));
  if(be&&bCell!=null&&!stops.has(bd)){
    stops.set(bd,{cell:bCell,via:normVia(be.via&&be.via[c.id]),route:Array.isArray(be.route)?[...be.route]:[],worldId:eventWorld(be)});
  }
  S.events.forEach(e=>{
    const ec=eventCell(e);
    if(ec!=null&&(e.who||[]).includes(c.id)&&(e.day||1)>=bd)
      stops.set(e.day||1,{cell:ec,via:normVia(e.via&&e.via[c.id]),route:Array.isArray(e.route)?[...e.route]:[],worldId:eventWorld(e)});
  });
  return [...stops].filter(x=>x[0]>=bd&&x[0]<=end).sort((a,b)=>a[0]-b[0]);
}
function portalTransitionsForEvent(e){
  const ec=eventCell(e);
  if(!e||ec==null)return [];
  const d2=e.day||1,w2=eventWorld(e),out=[];
  const wName=id=>(S.worlds||[]).find(w=>w.id===id)?.name||id;
  (e.who||[]).forEach(cid=>{
    const c=S.characters.find(x=>x.id===cid);if(!c)return;
    const k=stopsFor(c),idx=k.findIndex(x=>x[0]===d2);
    if(idx>0){
      const prev=k[idx-1][1];
      const w1=prev.worldId||defaultWorldId(S);
      if(w1!==w2){
        const pt=typeof findPortalBetween==='function'?findPortalBetween(w1,w2,d2):null;
        out.push({
          charId:c.id,charName:c.name,
          fromWorldId:w1,fromWorldName:wName(w1),
          toWorldId:w2,toWorldName:wName(w2),
          portalName:pt?pt.name:'',
          open:!!pt
        });
      }
    }
  });
  return out;
}
function travelWarnings(e){
  const ec=eventCell(e);
  if(!e||ec==null)return [];
  const d2=e.day||1,w2=eventWorld(e),scale=Math.max(.25,N/1024),out=[];
  const wName=id=>(S.worlds||[]).find(w=>w.id===id)?.name||id;
  (e.who||[]).forEach(cid=>{
    const c=S.characters.find(x=>x.id===cid);if(!c)return;
    const k=stopsFor(c),idx=k.findIndex(x=>x[0]===d2);
    if(idx>0){
      const [d1,prev]=k[idx-1];
      const w1=prev.worldId||defaultWorldId(S);
      if(w1!==w2){
        const pt=typeof findPortalBetween==='function'?findPortalBetween(w1,w2,d2):null;
        if(!pt)out.push(`${c.name}: ${wName(w1)} → ${wName(w2)} geçişi için Gün ${d2} itibarıyla açık portal yok`);
        return;
      }
      if(w2!==S.activeWorld)return;
      const via=normVia(e.via&&e.via[cid]);
      const leg=legTiming(d1,prev.cell,d2,ec,via,e.route);
      const dd=Math.max(.5,d2-d1),lim=(VIA_MAX[via]||25)*scale*dd;
      if(leg.dist>lim)out.push(`${c.name}: ${d2-d1} günde ${VIA[via]} ~${Math.round(leg.dist)} kare (makul sınır ~${Math.round(lim)})`);
    }
  });
  return out;
}
function whoUI(){
  const box=$('joined'),e=S.events[sel];box.textContent='';$('births').textContent='';$('fallen').textContent='';$('meetsRow').textContent='';$('introRow').textContent='';
  const warnBox=$('travelWarn');warnBox.textContent='';
  if(!e)return;
  const warns=travelWarnings(e);
  warnBox.hidden=!warns.length;
  if(warns.length)warnBox.textContent=warns.map(w=>'⚠ '+w).join(' · ');
  if(!S.characters.length){box.textContent='Karakter bağlamak için önce Karakter aracından karakter ekle.';}
  else S.characters.forEach(c=>{
    const wrap=document.createElement('span');wrap.className='chip';
    const b=document.createElement('button'),on=(e.who||[]).includes(c.id);
    const unborn=(e.day||1)<birthDay(c);
    const gone=(e.day||1)>deathDay(c);
    b.textContent=(unborn?'◌ ':(gone?'† ':''))+c.name;b.disabled=(unborn||gone)&&!on;b.className=on?'on':'';b.setAttribute('aria-pressed',on);
    b.onclick=()=>{
      if(!ready)return;
      e.who=on?e.who.filter(id=>id!==c.id):[...(e.who||[]),c.id];
      if(on){
        e.dead=(e.dead||[]).filter(id=>id!==c.id);
        e.born=(e.born||[]).filter(id=>id!==c.id);
        e.intro=(e.intro||[]).filter(id=>id!==c.id);
        e.meets=(e.meets||[]).filter(([a,b])=>a!==c.id&&b!==c.id);
        if(e.via)delete e.via[c.id];
        if(e.states)delete e.states[c.id];
      }
      story();build();save('story');
    };
    wrap.appendChild(b);
    if(on){
      const s=document.createElement('select');
      s.setAttribute('aria-label',c.name+' ne ile geldi');
      Object.entries(VIA).forEach(([k,v])=>s.add(new Option(v,k)));
      s.value=normVia(e.via&&e.via[c.id]);
      s.onchange=()=>{e.via=e.via||{};e.via[c.id]=s.value;whoUI();chips();build();save('story')};
      wrap.appendChild(s);
      const st=document.createElement('select');
      st.setAttribute('aria-label',c.name+' durumu');
      STATES.forEach(v=>st.add(new Option(v==='__custom__'?'Özel…':(v||'Durum…'),v)));
      const curSt=e.states?.[c.id]||'';
      if(curSt&&!STATES.includes(curSt))st.add(new Option(curSt,curSt));
      st.value=curSt;
      st.onchange=()=>{
        e.states=e.states||{};
        if(st.value==='__custom__'){
          const custom=(prompt(c.name+' için durum etiketi:',curSt)||'').trim();
          if(custom)e.states[c.id]=custom;else delete e.states[c.id];
        }else if(st.value)e.states[c.id]=st.value;
        else delete e.states[c.id];
        chips();build();save('story');
      };
      wrap.appendChild(st);
    }
    box.appendChild(wrap);
  });
  const row=$('fallen');row.textContent='';
  S.characters.forEach(c=>{
    const b=document.createElement('button'),on=(e.dead||[]).includes(c.id);
    b.textContent=c.name;b.className=on?'on':'';b.setAttribute('aria-pressed',on);
    b.onclick=()=>{
      if(!ready)return;
      S.events.forEach(x=>{if(x.dead)x.dead=x.dead.filter(id=>id!==c.id)});
      if(!on){e.dead=[...(e.dead||[]),c.id];if(!(e.who||[]).includes(c.id))e.who=[...(e.who||[]),c.id]}
      story();build();save('story');
    };
    row.appendChild(b);
    if(on){
      const s=document.createElement('select');s.setAttribute('aria-label',c.name+' öldükten sonra');
      s.add(new Option('Mezar oluşsun','grave'));s.add(new Option('Haritadan silinsin','gone'));
      s.value=c.after||'grave';
      s.onchange=()=>{c.after=s.value;build();save('story')};
      row.appendChild(s);
    }
  });
  birthsUI(e);
  meetsUI(e);
  introUI(e);
  secretsUI(e);
  lettersUI(e);
  eventItemsUI(e);
  causesUI(e);
}
function birthsUI(e){
  const row=$('births');if(!row)return;
  row.textContent='';
  S.characters.forEach(c=>{
    const b=document.createElement('button'),on=(e.born||[]).includes(c.id);
    b.textContent='✦ '+c.name;b.className=on?'on':'';b.setAttribute('aria-pressed',on);
    b.onclick=()=>{
      if(!ready)return;
      S.events.forEach(x=>{if(x.born)x.born=x.born.filter(id=>id!==c.id)});
      if(!on){
        e.born=[...(e.born||[]),c.id];
        if(!(e.who||[]).includes(c.id))e.who=[...(e.who||[]),c.id];
        const ed=e.day||1;
        c.k=c.k.filter(x=>x[0]>=ed);
        const ec=eventCell(e);
        if(ec!=null&&!c.k.some(x=>x[0]===ed))c.k.push([ed,ec]);
        c.k.sort((a,b)=>a[0]-b[0]);
      }
      story();build();save('story');
    };
    row.appendChild(b);
  });
}
function ensureAcquaintance(idA,idB){
  const a=S.characters.find(x=>x.id===idA),b=S.characters.find(x=>x.id===idB);
  if(!a||!b||idA===idB)return;
  a.relations=a.relations||[];
  if(!a.relations.some(r=>r.to===idB))a.relations.push({to:idB,label:'Tanıştı'});
  b.relations=b.relations||[];
  if(!b.relations.some(r=>r.to===idA))b.relations.push({to:idA,label:'Tanıştı'});
}
function meetsUI(e){
  const row=$('meetsRow');if(!row)return;
  row.textContent='';
  const pool=S.characters.filter(c=>(e.who||[]).includes(c.id));
  const candidates=pool.length>=2?pool:S.characters;
  const pairs=Array.isArray(e.meets)?e.meets:[];
  pairs.forEach(([aId,bId],idx)=>{
    const na=S.characters.find(x=>x.id===aId)?.name||aId;
    const nb=S.characters.find(x=>x.id===bId)?.name||bId;
    const chip=document.createElement('span');chip.className='chip';
    chip.textContent=`🤝 ${na} ↔ ${nb}`;
    const rm=document.createElement('button');rm.textContent='×';rm.style.padding='1px 5px';
    rm.onclick=()=>{e.meets.splice(idx,1);meetsUI(e);showNews();save('story')};
    chip.appendChild(rm);row.appendChild(chip);
  });
  if(candidates.length>=2){
    const sA=document.createElement('select');sA.setAttribute('aria-label','Tanışan 1. karakter');
    const sB=document.createElement('select');sB.setAttribute('aria-label','Tanışan 2. karakter');
    candidates.forEach(c=>{sA.add(new Option(c.name,c.id));sB.add(new Option(c.name,c.id))});
    if(candidates.length>1)sB.selectedIndex=1;
    const add=document.createElement('button');add.textContent='+ Tanışma ekle';
    add.onclick=()=>{
      const a=sA.value,b=sB.value;
      if(!a||!b||a===b)return;
      e.meets=e.meets||[];
      const exists=e.meets.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
      if(!exists)e.meets.push([a,b]);
      ensureAcquaintance(a,b);
      story();build();save('story');
    };
    row.append(sA,sB,add);
  }
}
function introUI(e){
  const row=$('introRow');if(!row)return;
  row.textContent='';
  const btn=document.createElement('button');
  btn.textContent='★ Şahıs tanıtım olayı';
  btn.className=e.isIntro?'on':'';
  btn.setAttribute('aria-pressed',!!e.isIntro);
  btn.onclick=()=>{
    e.isIntro=!e.isIntro;
    if(e.isIntro&&!(e.introChars||[]).length&&(e.who||[]).length){
      e.introChars=[...e.who];
    }
    story();chips();showNews();save('story');
  };
  row.appendChild(btn);
  if(e.isIntro){
    const lbl=document.createElement('span');lbl.className='mute';lbl.style.fontSize='13px';
    lbl.textContent='Tanıtılan şahıslar:';
    row.appendChild(lbl);
    S.characters.forEach(c=>{
      const ic=Array.isArray(e.introChars)&&e.introChars.length?e.introChars:(e.who||[]);
      const on=ic.includes(c.id);
      const cb=document.createElement('button');
      cb.textContent=c.name;cb.className=on?'on':'';cb.style.fontSize='13px';cb.style.padding='3px 8px';
      cb.onclick=()=>{
        const cur=Array.isArray(e.introChars)&&e.introChars.length?[...e.introChars]:[...(e.who||[])];
        e.introChars=on?cur.filter(id=>id!==c.id):[...cur,c.id];
        introUI(e);chips();showNews();save('story');
      };
      row.appendChild(cb);
    });
  }
}
function lettersUI(e){
  const box=$('evLetters');if(!box)return;
  box.textContent='';
  if(!S.characters.length){box.textContent='Önce Karakter aracından karakter ekle.';return}
  const ed=e.day||1;
  (e.letters||[]).forEach((l,li)=>{
    const cFrom=S.characters.find(x=>x.id===l.from)?.name||l.from;
    const toNames=(l.to||[]).map(id=>S.characters.find(x=>x.id===id)?.name||id).join(', ');
    const secName=l.secretId?(S.secrets.find(s=>s.id===l.secretId)?.text||''):'';
    const row=document.createElement('div');
    row.style.cssText='width:100%;display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:3px 6px;border:1px solid var(--line);border-radius:6px;background:var(--panel);font-size:13px';
    row.textContent=`✉ ${cFrom} → ${toNames}${l.arriveDay?` (Ulaşma: ${fmtDay(l.arriveDay)})`:''}${l.text?' — '+l.text:''}${secName?' [Sır: '+secName+']':''}`;
    const rm=document.createElement('button');rm.textContent='×';rm.style.padding='1px 6px';rm.style.marginLeft='auto';
    rm.onclick=()=>{e.letters.splice(li,1);lettersUI(e);drawLetters(S.day);showNews();draw();save('story')};
    row.appendChild(rm);
    box.appendChild(row);
  });
  const form=document.createElement('div');
  form.style.cssText='width:100%;display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:4px';
  const sFrom=document.createElement('select');sFrom.setAttribute('aria-label','Gönderen karakter');
  const sTo=document.createElement('select');sTo.setAttribute('aria-label','Alıcı karakter');
  S.characters.forEach(c=>{sFrom.add(new Option('Gönderen: '+c.name,c.id));sTo.add(new Option('Alıcı: '+c.name,c.id))});
  if((e.who||[]).length)sFrom.value=e.who[0];
  if(S.characters.length>1)sTo.selectedIndex=sFrom.selectedIndex===0?1:0;
  const inpArr=document.createElement('input');inpArr.type='number';inpArr.min=ed;inpArr.value=Math.min(S.maxDay||360,ed+5);inpArr.style.width='68px';inpArr.title='Ulaşacağı gün';inpArr.setAttribute('aria-label','Ulaşacağı gün');
  const inpTxt=document.createElement('input');inpTxt.placeholder='Mektup / mesaj özeti…';inpTxt.style.flex='1';inpTxt.style.minWidth='140px';inpTxt.setAttribute('aria-label','Mektup içeriği');
  const sSec=document.createElement('select');sSec.setAttribute('aria-label','Aktarılan sır');
  sSec.add(new Option('Sır yok',''));
  S.secrets.forEach(sc=>sSec.add(new Option('Sır: '+sc.text.slice(0,28),sc.id)));
  const add=document.createElement('button');add.textContent='+ Mektup gönder';
  add.onclick=()=>{
    const from=sFrom.value,to=sTo.value;
    if(!from||!to||from===to)return;
    const arriveDay=Math.max(ed,Math.round(+inpArr.value)||ed);
    const text=inpTxt.value.trim();
    const secretId=sSec.value||'';
    e.letters=e.letters||[];
    e.letters.push({id:uid('lt'),from,to:[to],text,arriveDay,secretId});
    if(secretId){
      const sc=S.secrets.find(x=>x.id===secretId);
      if(sc){
        sc.learned=sc.learned||{};
        if(sc.learned[to]==null||sc.learned[to]>arriveDay)sc.learned[to]=arriveDay;
      }
    }
    lettersUI(e);drawLetters(S.day);showNews();draw();save('story');
  };
  form.append(sFrom,sTo,inpArr,inpTxt,sSec,add);
  box.appendChild(form);
}
function secretsUI(e){
  const box=$('evSecrets');box.textContent='';
  const ed=e.day||1;
  const inp=document.createElement('input');inp.placeholder='Yeni sır / bilgi…';inp.style.flex='1';
  const add=document.createElement('button');add.textContent='+ Sır ekle';
  add.onclick=()=>{
    const txt=inp.value.trim();if(!txt)return;
    const learned={};(e.who||[]).forEach(cid=>learned[cid]=ed);
    S.secrets.push({id:uid('s'),text:txt,day:ed,learned});
    inp.value='';story();save('story');
  };
  box.append(inp,add);
  S.secrets.forEach(sc=>{
    const line=document.createElement('div');line.style.width='100%';line.style.display='flex';line.style.flexWrap='wrap';line.style.gap='4px';line.style.alignItems='center';
    const lbl=document.createElement('strong');lbl.textContent=`${sc.text} (${fmtDay(sc.day||1)}):`;lbl.style.fontSize='13px';
    line.appendChild(lbl);
    S.characters.forEach(c=>{
      const ld=sc.learned?.[c.id],knows=ld!=null&&ld<=ed;
      const b=document.createElement('button');
      b.textContent=c.name+(knows?' ✓':' ?');
      b.title=knows?`${c.name} ${fmtDay(ld)} itibarıyla biliyor`:`${c.name} bu günde henüz bilmiyor (öğrendi işaretlemek için bas)`;
      b.className=knows?'on':'';
      b.onclick=()=>{
        sc.learned=sc.learned||{};
        if(knows)delete sc.learned[c.id];else sc.learned[c.id]=ed;
        secretsUI(e);showNews();save('story');
      };
      line.appendChild(b);
    });
    const rm=document.createElement('button');rm.textContent='×';rm.title='Sırrı sil';
    rm.onclick=()=>{S.secrets=S.secrets.filter(x=>x.id!==sc.id);secretsUI(e);showNews();save('story')};
    line.appendChild(rm);
    box.appendChild(line);
  });
}
function eventItemsUI(e){
  const box=$('evItems');box.textContent='';
  if(!S.items.length){box.textContent='Önce Emanet aracından taşınabilir bir nesne ekle.';return}
  const ed=e.day||1;
  S.items.forEach(it=>{
    const row=document.createElement('span');row.className='chip';
    const lbl=document.createElement('span');lbl.textContent=it.name+':';
    const s=document.createElement('select');s.setAttribute('aria-label',it.name+' bu olayda kimde');
    s.add(new Option('Değişmesin',''));
    S.characters.forEach(c=>s.add(new Option(c.name,'c:'+c.id)));
    const ec=eventCell(e);if(ec!=null)s.add(new Option('Bu olayın yeri','g:'+ec));
    const exact=it.k.find(x=>x[0]===ed);
    s.value=exact?exact[1]:'';
    s.onchange=()=>{
      it.k=it.k.filter(x=>x[0]!==ed);
      if(s.value)it.k.push([ed,s.value]);
      it.k.sort((a,b)=>a[0]-b[0]);
      build();timeUI();save('story');
    };
    row.append(lbl,s);box.appendChild(row);
  });
}
function causesUI(e){
  const box=$('evCauses');box.textContent='';
  const others=S.events.filter(x=>x.id!==e.id);
  if(!others.length){box.textContent='Bağlamak için en az bir olay daha ekle.';return}
  const makeGrp=(hdr,isIncoming)=>{
    const w=document.createElement('div');
    w.style.width='100%';w.style.display='flex';w.style.flexWrap='wrap';w.style.gap='4px';w.style.alignItems='center';
    const lbl=document.createElement('strong');lbl.textContent=hdr;lbl.style.fontSize='13px';
    w.appendChild(lbl);
    others.forEach(oe=>{
      const on=isIncoming?(oe.causes||[]).includes(e.id):(e.causes||[]).includes(oe.id);
      const b=document.createElement('button');
      b.textContent=`${isIncoming?'←':'→'} ${oe.title||'Adsız'} (${fmtDay(oe.day||1)})`;
      b.className=on?'on':'';b.setAttribute('aria-pressed',on);
      if(on&&isIncoming)b.style.borderColor='#1698b3';
      b.onclick=()=>{
        if(isIncoming){
          oe.causes=on?(oe.causes||[]).filter(id=>id!==e.id):[...(oe.causes||[]),e.id];
        }else{
          e.causes=on?(e.causes||[]).filter(id=>id!==oe.id):[...(e.causes||[]),oe.id];
        }
        causesUI(e);drawArcs();draw();save('story');
      };
      w.appendChild(b);
    });
    box.appendChild(w);
  };
  makeGrp('Tetikleyenler (mavi-camgöbeği yay):',true);
  makeGrp('Tetiklediği olaylar (kırmızı yay):',false);
}
let armed=false;
function renderEventRoutes(e){
  const box=$('evRoutes');if(!box)return;
  box.textContent='';
  if(!e)return;
  const wps=Array.isArray(e.route)?e.route:[];
  if(!wps.length)return;
  const lbl=document.createElement('span');lbl.className='mute';lbl.style.fontSize='13px';
  lbl.textContent=`Özel rota (${wps.length} ara nokta):`;
  box.appendChild(lbl);
  wps.forEach((wc,idx)=>{
    const [wx,wz]=pos(wc);
    const chip=document.createElement('span');chip.className='chip';
    chip.textContent=`#${idx+1} (${Math.round(wx+N/2)},${Math.round(wz+N/2)})`;
    const rm=document.createElement('button');rm.textContent='×';rm.style.padding='1px 5px';
    rm.onclick=()=>{e.route.splice(idx,1);renderEventRoutes(e);drawRoutePreview();draw();save('story')};
    chip.appendChild(rm);box.appendChild(chip);
  });
}
function story(){
  sel=clamp(sel,0,Math.max(0,S.events.length-1));
  if(S.events[sel]&&!vis(S.events[sel])){const n=S.events.findIndex(vis);if(n>=0)sel=n}
  const e=S.events[sel]&&vis(S.events[sel])?S.events[sel]:null;$('edit').hidden=!e;armed=false;$('del').textContent='Olayı sil';
  const ecNow=eventCell(e);
  $('pin').textContent=pinning==='event'?'Haritada bir kareye tıkla':ecNow!=null?'Serbest kare seç':'Yeri işaretle';
  if($('routePin')){
    const wCnt=e&&Array.isArray(e.route)?e.route.length:0;
    $('routePin').textContent=pinning==='route'?'Rotayı bitir':(wCnt?`Rota çiz (${wCnt})`:'Rota çiz');
    $('routePin').classList.toggle('on',pinning==='route');
    $('routePin').disabled=!e||ecNow==null;
  }
  if($('routeClear')){
    const wCnt=e&&Array.isArray(e.route)?e.route.length:0;
    $('routeClear').hidden=!wCnt;
  }
  renderEventRoutes(e);
  if(e){
    for(const k of ['title','when','note','plot'])$(k).value=e[k]||'';
    if($('evDay')){$('evDay').max=S.maxDay||360;$('evDay').value=clamp(Math.round(e.day||1),1,S.maxDay||360)}
    $('evConflict').value=e.conflict||'';
    $('order').value=e.order!=null?e.order:'';
    const pls=$('evPlace');
    if(pls){
      pls.textContent='';
      pls.add(new Option(e.cell!=null&&!e.placeId?'Konum: Serbest harita karesi (veya yer seç…)':'Konum: Yer seçilmedi (serbest kare)',''));
      if(typeof syncActiveWorldToList==='function')syncActiveWorldToList();
      const worlds=Array.isArray(S.worlds)&&S.worlds.length?S.worlds:[{id:S.activeWorld||'w_main',name:S.mapName||'Ana Dünya',places:S.places||[]}];
      const multi=worlds.length>1;
      worlds.forEach(w=>{
        (w.places||[]).forEach(p=>{
          const prefix=multi?`🌍 ${w.name} · `:'';
          pls.add(new Option(`${prefix}📍 ${p.name}${p.kind?' ('+p.kind+')':''}${p.cell==null?' [konumsuz]':''}`,p.id));
        });
      });
      pls.value=e.placeId||'';
    }
    const ps=$('evPov');ps.textContent='';
    ps.add(new Option('Bakış açısı (POV)…',''));
    S.characters.forEach(c=>ps.add(new Option('POV: '+c.name,c.id)));
    ps.value=e.pov||'';
    $('evTension').value=String(e.tension||0);
    $('evStatus').value=EV_STATUS[e.status]?e.status:'fikir';
    updateWordCount();
  }
  chips();timeUI();charUI();itemUI();placeUI();
}
function updateWordCount(){
  const txt=($('note').value||'').trim();
  const wc=txt?txt.split(/\s+/).length:0;
  if($('evWordCount'))$('evWordCount').textContent=`${wc} kelime`;
}
for(const k of ['title','when','note','plot'])$(k).oninput=()=>{S.events[sel][k]=$(k).value;if(k==='note')updateWordCount();chips();if(k==='plot')drawArcs();save('story')};
if($('evDay'))$('evDay').oninput=()=>{
  const e=S.events[sel];if(!e)return;
  const mx=S.maxDay||360;
  let v=Math.round(+$('evDay').value)||1;
  if(v>mx){S.maxDay=v;if($('maxDay'))$('maxDay').value=v}
  v=clamp(v,1,S.maxDay);
  e.day=v;
  S.day=v;
  syncDayTerrain(v);
  timeUI();chips();build();save('story');
};
if($('evPlace'))$('evPlace').onchange=()=>{
  const e=S.events[sel];if(!e)return;
  e.placeId=$('evPlace').value||'';
  const hit=e.placeId?findPlaceInAllWorlds(e.placeId):null;
  if(hit&&hit.place&&hit.place.cell!=null){
    e.worldId=hit.world.id;
    e.cell=hit.place.cell;
    if(hit.world.id!==S.activeWorld&&typeof switchWorld==='function'){
      switchWorld(hit.world.id,{cell:hit.place.cell,portalColor:'#9b5de5',portalLabel:`${hit.world.name} · ${hit.place.name}`,silentStory:true});
    }else if(!walk){
      const [x,z]=pos(hit.place.cell);glideTo(x,z,420);
    }
  }
  story();build();save('story');
};
$('evConflict').oninput=()=>{if(!S.events[sel])return;S.events[sel].conflict=$('evConflict').value;showNews();save('story')};
$('evPov').onchange=()=>{if(!S.events[sel])return;S.events[sel].pov=$('evPov').value;chips();save('story')};
$('evTension').onchange=()=>{if(!S.events[sel])return;S.events[sel].tension=clamp(Math.round(+$('evTension').value)||0,0,5);chips();save('story')};
$('evStatus').onchange=()=>{if(!S.events[sel])return;S.events[sel].status=$('evStatus').value;chips();save('story')};
$('order').oninput=()=>{const v=$('order').value;S.events[sel].order=v===''?null:Math.max(1,Math.round(+v));chips();save('story')};
function move(d){
  if(sortMode==='scene'){
    const list=orderedEvents('scene'),idx=list.findIndex(x=>x.n===sel),j=idx+d;
    if(idx<0||j<0||j>=list.length)return;
    list.forEach((x,k)=>x.e.order=k+1);
    const tmp=list[idx].e.order;list[idx].e.order=list[j].e.order;list[j].e.order=tmp;
    story();save('story');return;
  }
  const j=sel+d,a=S.events;if(j<0||j>=a.length)return;[a[sel],a[j]]=[a[j],a[sel]];sel=j;story();save('story');
}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
function addNewEvent(){
  if(!ready)return;
  if(mode!=='story')setMode('story');
  const nextOrd=Math.max(0,...S.events.map(x=>+x.order||0))+1;
  S.events.push({id:uid('e'),worldId:S.activeWorld,title:'',when:'',note:'',cell:null,day:S.day,who:only?[only]:[],born:[],meets:[],isIntro:false,introChars:[],letters:[],plot:plotOnly||'',pov:only||'',tension:0,status:'fikir',conflict:'',causes:[],order:nextOrd,states:{}});
  sel=S.events.length-1;story();build();save('story');$('dlg').showModal();$('title').focus();
}
$('addEvTop').onclick=addNewEvent;
$('pin').onclick=()=>{if(mode!=='story')setMode('story');pinning='event';$('dlg').close();story();$('status').textContent='Haritada bir kareye tıkla'};
if($('routePin'))$('routePin').onclick=()=>{
  if(mode!=='story')setMode('story');
  if(pinning==='route'){pinning=false;story();build();$('dlg').showModal();return}
  pinning='route';$('dlg').close();story();build();
  $('status').textContent='Rota ara noktalarını haritada sırayla tıkla (bitirmek için Enter veya Esc)';
};
if($('routeClear'))$('routeClear').onclick=()=>{
  const e=S.events[sel];if(!e)return;
  e.route=[];story();build();save('story');
};
function syncPlacesBtnUI(){
  const b=$('togglePlacesBtn');if(!b)return;
  b.classList.toggle('on',showPlaceLabels);
  b.setAttribute('aria-pressed',showPlaceLabels);
  b.textContent=showPlaceLabels?'Açık':'Kapalı';
}
if($('togglePlacesBtn'))$('togglePlacesBtn').onclick=()=>{
  showPlaceLabels=!showPlaceLabels;
  try{localStorage.setItem('harita_places',showPlaceLabels?'1':'0')}catch(e){}
  syncPlacesBtnUI();draw();
};
syncPlacesBtnUI();
$('shut').onclick=()=>$('dlg').close();
$('del').onclick=()=>{
  if(!armed){armed=true;$('del').textContent='Silmek için tekrar bas';return}
  const deadId=S.events[sel]?.id;
  S.events.splice(sel,1);
  if(deadId)S.events.forEach(x=>{if(x.causes)x.causes=x.causes.filter(id=>id!==deadId)});
  $('dlg').close();story();build();save('story');
};

