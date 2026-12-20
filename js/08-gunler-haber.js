/* günler: S.k[kare] = [[gün, arazi kodu, nesne], ...] */
function at(j,day){let e=S.k[j][0];for(const x of S.k[j]){if(x[0]>day)break;e=x}return e}
function put(j,code,o){
  if(S.t[j]*HS+S.h[j]===code&&(S.o[j]||0)===o)return;
  S.h[j]=code&HM;S.t[j]=code>>HB;if(o)S.o[j]=o;else delete S.o[j];mark(j);
}
function record(j,old,oldObj){
  let k=S.k[j];
  if(!k){if(S.day===1)return;k=S.k[j]=[[1,old,oldObj]]}
  const e=[S.day,S.t[j]*HS+S.h[j],S.o[j]||0],n=k.findIndex(x=>x[0]>=S.day);
  if(n<0)k.push(e);else k.splice(n,k[n][0]===S.day?1:0,e);
}
function timeUI(){
  const mx=S.maxDay||360,span=Math.max(1,mx-1);
  $('day').max=mx;$('day').value=S.day;
  $('maxDay').value=mx;
  $('dayText').textContent=fmtDay(S.day);
  $('dayText').title=fmtDay(S.day,true);
  $('mapDayBtn').textContent=fmtDay(S.day);
  const days=new Set();
  for(const j in S.k)for(const x of S.k[j])if(x[0]>1)days.add(x[0]);
  S.characters.forEach(c=>c.k.forEach(x=>{if(x[0]>1)days.add(x[0])}));
  S.items.forEach(it=>it.k.forEach(x=>{if(x[0]>1)days.add(x[0])}));
  S.places.forEach(pl=>(pl.k||[]).forEach(x=>{if(x[0]>1)days.add(x[0])}));
  S.events.forEach(e=>{if((e.day||1)>1)days.add(e.day||1)});
  $('marks').textContent='';
  days.forEach(d=>{if(d<=mx){const b=document.createElement('b');b.style.left=(d-1)/span*100+'%';$('marks').appendChild(b)}});
}
$('maxDay').onchange=()=>{
  if(!ready)return;
  const v=clamp(Math.round(+$('maxDay').value)||360,30,36500);
  S.maxDay=v;
  if(S.day>v)seek(v);
  timeUI();chips();save('story');
};
function syncDayTerrain(day){
  const dInt=Math.floor(day);
  for(const j in S.k){const e=at(j,dInt);put(+j,e[1],e[2])}
}
function seek(day,opts={}){
  const mx=S.maxDay||360;
  S.day=clamp(Math.round(day),1,mx);
  syncDayTerrain(S.day);
  $('day').value=S.day;$('dayText').textContent=fmtDay(S.day);$('dayText').title=fmtDay(S.day,true);$('mapDayBtn').textContent=fmtDay(S.day);
  const here=S.events.filter(e=>vis(e)&&(e.day||1)===S.day),first=here.find(e=>eventCell(e)!=null);
  if(first&&opts.world!==false&&eventWorld(first)!==S.activeWorld&&typeof switchWorld==='function'){
    switchWorld(eventWorld(first),{cell:eventCell(first),silentStory:true,silentStatus:true,camera:opts.camera});
  }else if(first&&!walk&&opts.camera!==false){
    const [x,z]=pos(eventCell(first));
    glideTo(x,z,opts.camDur||620);
  }
  const reached=S.events.map((e,n)=>({e,n,d:e.day||1})).filter(x=>vis(x.e)&&x.d<=S.day).sort((a,b)=>a.d-b.d||a.n-b.n);
  if(reached.length){
    const cur=reached[reached.length-1].d;
    if(!vis(S.events[sel]||{})||(S.events[sel].day||1)!==cur){sel=reached.find(x=>x.d===cur).n;story()}
  }
  syncLine(day);
  build();showNews();
}

/* olay kartı (üstte yarı saydam, oynatmada başlık odaklı kademeli belirir ve kaybolur) */
let newsKey='',newsHideTimer=0,newsDay=null,newsAlpha=1,portalNoticeText='',portalNoticeUntil=0;
function showPortalNotice(text,durMs=2600){
  portalNoticeText=String(text||'').trim();
  portalNoticeUntil=portalNoticeText?performance.now()+durMs:0;
}
$('news').addEventListener('pointerdown',e=>e.stopPropagation());
$('news').addEventListener('wheel',e=>{if($('news').classList.contains('big'))e.stopPropagation()});
$('news').onclick=()=>{
  const box=$('news');
  box.classList.toggle('big');
  if(!box.hidden&&newsDay!=null)renderNewsDay(newsDay,playing?newsAlpha:1);
  placeNews();
};
function renderNewsDay(targetDay,alpha=1){
  const box=$('news'),d=Math.round(targetDay);
  newsDay=d;newsAlpha=alpha;
  const here=S.events.filter(e=>vis(e)&&Math.round(e.day||1)===d);
  clearTimeout(newsHideTimer);
  if(!here.length||alpha<=0.01){
    if(playing&&portalNoticeText&&performance.now()<portalNoticeUntil){
      const pKey='pt|'+portalNoticeText;
      if(pKey!==newsKey){
        newsKey=pKey;
        box.textContent='';
        const b=document.createElement('b');
        b.textContent='⚡ '+portalNoticeText;
        box.append(b);
      }
      const rem=portalNoticeUntil-performance.now();
      const pa=clamp(rem<500?rem/500:1,0,1);
      box.hidden=false;
      box.classList.add('show');
      box.style.opacity=pa.toFixed(3);
      box.style.transform=`translate(-50%,${((1-pa)*-6).toFixed(1)}px)`;
      return;
    }
    newsKey='';
    box.classList.remove('show');
    box.style.opacity='0';
    box.style.transform='translate(-50%,-6px)';
    if(!playing)newsHideTimer=setTimeout(()=>{if(!box.classList.contains('show'))box.hidden=true},460);
    else box.hidden=true;
    return;
  }
  const isBig=box.classList.contains('big');
  const titleOnly=playing&&!isBig;
  const key=d+'|'+here.map(e=>e.id).join(',')+'|'+(isBig?1:0)+'|'+(playing?1:0);
  if(key!==newsKey){
    newsKey=key;
    box.textContent='';
    here.forEach(e=>{
      const b=document.createElement('b');
      const ttl=(e.title||'Adsız olay')+(isBig?' ⤡':' ⤢');
      if(playing){
        const tm=document.createElement('span');
        tm.className='newsTime';
        tm.textContent=(e.when&&e.when.trim())?e.when.trim():fmtDay(d);
        b.append(tm,' · ',ttl);
      }else{
        b.textContent=(e.order?'#'+e.order+' ':'')+ttl;
      }
      if(titleOnly){
        box.append(b);
        return;
      }
      const div=document.createElement('div');
      const povC=e.pov?S.characters.find(c=>c.id===e.pov):null;
      const tTag=e.tension>0?` · Gerilim ${e.tension}/5`:'';
      const plObj=eventPlace(e);
      const ewName=(S.worlds&&S.worlds.length>1)?(S.worlds.find(w=>w.id===eventWorld(e))?.name||''):'';
      const locTag=(ewName?' · 🌍 '+ewName:'')+(plObj?' · 📍 '+plObj.name:'');
      const lines=[fmtDay(d,true)+(e.when?', '+e.when:'')+locTag+(e.plot?' · '+e.plot:'')+(povC?' · POV: '+povC.name:'')+tTag];
      if(e.conflict)lines.push('Çatışma: '+e.conflict);
      if(names(e))lines.push(names(e));
      if(typeof portalTransitionsForEvent==='function'){
        const pts=portalTransitionsForEvent(e).filter(pt=>pt.open);
        pts.forEach(pt=>lines.push(`⚡ ${pt.charName}, ${pt.portalName} üzerinden ${pt.toWorldName} dünyasına geçti`));
      }
      if(e.isIntro){
        const icIds=(e.introChars&&e.introChars.length)?e.introChars:(e.who||[]);
        const icNames=icIds.map(id=>S.characters.find(x=>x.id===id)?.name).filter(Boolean);
        lines.push('★ Şahıs Tanıtımı'+(icNames.length?': '+icNames.join(', '):''));
      }
      const bornTxt=S.characters.filter(c=>(e.born||[]).includes(c.id)).map(c=>'✦ '+c.name+' doğdu');
      if(bornTxt.length)lines.push(...bornTxt);
      const meetTxt=(e.meets||[]).map(([a,b])=>{
        const na=S.characters.find(x=>x.id===a)?.name,nb=S.characters.find(x=>x.id===b)?.name;
        return na&&nb?`🤝 ${na} ile ${nb} tanıştı`:'';
      }).filter(Boolean);
      if(meetTxt.length)lines.push(...meetTxt);
      const deadTxt=S.characters.filter(c=>(e.dead||[]).includes(c.id)).map(c=>'† '+c.name+' öldü');
      if(deadTxt.length)lines.push(...deadTxt);
      const ltrTxt=(e.letters||[]).map(l=>{
        const nf=S.characters.find(x=>x.id===l.from)?.name||'?';
        const nt=(l.to||[]).map(id=>S.characters.find(x=>x.id===id)?.name||'?').join(', ');
        return `✉ ${nf} → ${nt}${l.text?': '+l.text:''}`;
      });
      if(ltrTxt.length)lines.push(...ltrTxt);
      const secTxt=S.secrets.filter(sc=>sc.day===d).map(sc=>'Sır: '+sc.text);
      if(secTxt.length)lines.push(...secTxt);
      const w=travelWarnings(e);
      if(w.length)lines.push(...w.map(t=>'⚠ '+t));
      if(e.note)lines.push(e.note);
      div.textContent=lines.join('\n');
      box.append(b,div);
    });
  }
  const wasHidden=box.hidden;
  box.hidden=false;
  if(playing){
    const a=clamp(alpha,0,1);
    const e=a*a*(3-2*a);
    box.classList.add('show');
    box.style.opacity=e.toFixed(3);
    box.style.transform=`translate(-50%,${((1-e)*-8).toFixed(1)}px)`;
  }else{
    box.style.opacity='';
    box.style.transform='';
    if(wasHidden)requestAnimationFrame(()=>box.classList.add('show'));
    else box.classList.add('show');
  }
}
function showNews(){
  renderNewsDay(S.day,1);
}
function placeNews(){
  const box=$('news');
  if(!box.hidden){
    box.style.left='50%';
    box.style.top='10px';
  }
}
let playing=false,playRaf=0,playPos=1;
