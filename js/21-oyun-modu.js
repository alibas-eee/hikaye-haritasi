/* oyun modu: elde 3D alet taşıma, toplama, balıkçılık, inşa ve avlanma */
(function(){
  const INV_KEY='harita_game_inv';
  const ICONS={
    axe:'<svg viewBox="0 0 16 16"><path d="M3 14L11 6" stroke="#7a5230" stroke-width="2.2" stroke-linecap="round"/><path d="M9 3c2.8 0 4.5 1.8 4.5 4.2l-3.2 1.1L7.8 5.8z" fill="#9ea8b0" stroke="#475159" stroke-width=".9"/></svg>',
    pick:'<svg viewBox="0 0 16 16"><path d="M3 14L11 6" stroke="#7a5230" stroke-width="2.2" stroke-linecap="round"/><path d="M5 3.5c3.2-1 6.5.2 8.2 3.3l-1.9 1.2C10.1 6 7.8 5.2 5.4 5.6z" fill="#9ea8b0" stroke="#475159" stroke-width=".9"/></svg>',
    shovel:'<svg viewBox="0 0 16 16"><path d="M13 3L7 9" stroke="#7a5230" stroke-width="2.1" stroke-linecap="round"/><path d="M11.5 1.8l2.7 2.7" stroke="#5c3d22" stroke-width="1.8" stroke-linecap="round"/><path d="M7.6 8.4L4.2 11.8c-.9.9-1.6 2-2.2 2.2.2-.6 1.3-1.3 2.2-2.2l3.4-3.4z" fill="#a8b2ba"/><path d="M5.5 7.5l3 3-2.6 2.6c-1.1 1.1-2.7 1.3-3.5.5s-.6-2.4.5-3.5z" fill="#9ea8b0" stroke="#475159" stroke-width=".9"/></svg>',
    rod:'<svg viewBox="0 0 16 16"><path d="M2.5 14C4.5 9 8 5 12.5 2.5" fill="none" stroke="#7a5230" stroke-width="2" stroke-linecap="round"/><path d="M12.5 2.5v8.2" stroke="#5c7d8a" stroke-width="1"/><circle cx="12.5" cy="11.6" r="2.2" fill="#d93848" stroke="#fff" stroke-width=".8"/></svg>',
    basket:'<svg viewBox="0 0 16 16"><path d="M4.5 7c0-2.5 1.5-4 3.5-4s3.5 1.5 3.5 4" fill="none" stroke="#7a5230" stroke-width="1.6"/><path d="M2.5 7h11l-1.4 6.5H3.9z" fill="#c49152" stroke="#6e4722" stroke-width="1"/><path d="M3.2 10h9.6" stroke="#7a5230" stroke-width=".9"/></svg>',
    hammer:'<svg viewBox="0 0 16 16"><path d="M3 13.5L9.5 7" stroke="#7a5230" stroke-width="2.2" stroke-linecap="round"/><path d="M7.2 4.2l3.8-2.2 2.8 4.4-3.8 2.2z" fill="#7d868e" stroke="#3c434a" stroke-width=".9"/></svg>',
    sword:'<svg viewBox="0 0 16 16"><path d="M3 13l2.2-2.2" stroke="#5c3d22" stroke-width="2.2" stroke-linecap="round"/><path d="M4 9l3 3" stroke="#d4a024" stroke-width="1.8" stroke-linecap="round"/><path d="M6.2 9.8L13.5 2.5l-1 4.2-4.7 4.7z" fill="#cfd8de" stroke="#525d66" stroke-width=".9"/></svg>',
    bow:'<svg viewBox="0 0 16 16"><path d="M5 2.5c5.5 1.5 5.5 9.5 0 11" fill="none" stroke="#7a5230" stroke-width="2" stroke-linecap="round"/><path d="M5 2.5v11" stroke="#c9bfa8" stroke-width="1"/><path d="M3 8h10.5M11 6l2.5 2-2.5 2" fill="none" stroke="#475159" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wood:'<svg viewBox="0 0 16 16"><rect x="2" y="5" width="10.5" height="6" rx="2.5" fill="#8c5b32" stroke="#4f3119" stroke-width="1"/><ellipse cx="12" cy="8" rx="2" ry="3" fill="#d4b082" stroke="#4f3119" stroke-width="1"/><circle cx="12" cy="8" r=".8" fill="#8c5b32"/></svg>',
    stone:'<svg viewBox="0 0 16 16"><polygon points="3,12 2,7.5 5.5,3.5 11,4 14,8.5 12,12.5" fill="#9aa2a8" stroke="#4d5459" stroke-width="1"/><polygon points="5.5,3.5 11,4 9.5,8.2 4.5,7.8" fill="#bcc4ca"/></svg>',
    fish:'<svg viewBox="0 0 16 16"><path d="M2 8c2.2-3 6-3.8 9.2-1.8L14 4.5v7l-2.8-1.7C8 11.8 4.2 11 2 8z" fill="#4ea6c8" stroke="#265b73" stroke-width="1"/><circle cx="5.2" cy="7.5" r=".9" fill="#16262e"/></svg>',
    mushroom:'<svg viewBox="0 0 16 16"><rect x="6.3" y="8.2" width="3.4" height="5.2" rx="1.2" fill="#f0e7d5" stroke="#8c7d65" stroke-width=".9"/><path d="M2.2 9C2.4 4.6 5 2.6 8 2.6s5.6 2 5.8 6.4z" fill="#c9382e" stroke="#7d211b" stroke-width=".9"/><circle cx="6" cy="5.6" r="1.1" fill="#fff"/><circle cx="10.2" cy="6.4" r=".9" fill="#fff"/></svg>',
    meat:'<svg viewBox="0 0 16 16"><ellipse cx="7.5" cy="8.5" rx="5.2" ry="4" fill="#b84a39" stroke="#6b251b" stroke-width="1"/><circle cx="12.6" cy="5.4" r="1.7" fill="#f2eadc" stroke="#8a7c68" stroke-width=".9"/><ellipse cx="6.8" cy="8.5" rx="2.2" ry="1.4" fill="#e69a88"/></svg>',
    hide:'<svg viewBox="0 0 16 16"><path d="M4 2.8c2.2 1 5.8 1 8 0l1.2 2.4-1.4 2.8 1.4 3.2-2.2 2c-1.8-.8-4.2-.8-6 0l-2.2-2 1.4-3.2-1.4-2.8z" fill="#b8844c" stroke="#6b4822" stroke-width="1"/></svg>'
  };
  function makeIcon(id){
    const sp=document.createElement('span');
    sp.className='gIc';
    sp.innerHTML=ICONS[id]||'';
    return sp;
  }
  const TOOLS=[
    {id:'axe',key:'1',name:'Balta',hint:'Ağaçların yanına gelip tıkla veya Boşluk/F ile odun kes'},
    {id:'pick',key:'2',name:'Kazma',hint:'Yüksek yamacın alt yüzeyine vurup mağara oy, kayalık kır veya zemini alçalt'},
    {id:'shovel',key:'3',name:'Kürek',hint:'Araziye tıkla veya Boşluk/F ile zemini yükselt'},
    {id:'rod',key:'4',name:'Olta',hint:'Su kıyısına gelip suya tıkla veya Boşluk/F ile olta at'},
    {id:'basket',key:'5',name:'Sepet',hint:'Orman ve çayırdaki mantarların yanına gelip topla'},
    {id:'hammer',key:'6',name:'Çekiç',hint:'Yan menüden yapı seç, boş kareye tıkla veya Boşluk/F ile inşa et'},
    {id:'sword',key:'7',name:'Kılıç',hint:'Orman hayvanlarına yaklaşıp tıkla veya Boşluk/F ile kes'},
    {id:'bow',key:'8',name:'Ok',hint:'Nişan almak istediğin yöne tıkla veya Boşluk/F ile ok at'}
  ];
  const BASE_RECIPES=[
    {id:'house',icon:'🏠',name:'Ev',wood:3,stone:2},
    {id:'tower',icon:'🗼',name:'Kule',wood:2,stone:4},
    {id:'bridge',icon:'🌉',name:'Köprü',wood:3,stone:1},
    {id:'camp',icon:'⛺',name:'Ordugâh',wood:3,stone:0},
    {id:'port',icon:'⚓',name:'Liman',wood:4,stone:2}
  ];
  const FISH_NAMES=['Alabalık','Sazan','Levrek','Turna','Somon'];
  const TREE_IDS=new Set(['tree','lib_palm','smart_palm']);

  const inv={wood:0,stone:0,fish:0,mushroom:0,meat:0,hide:0};
  try{
    const saved=JSON.parse(localStorage.getItem(INV_KEY)||'null');
    if(saved&&typeof saved==='object'){
      for(const k in inv)if(Number.isFinite(+saved[k])&&+saved[k]>=0)inv[k]=Math.floor(+saved[k]);
    }
  }catch(e){}
  function saveInv(){
    try{localStorage.setItem(INV_KEY,JSON.stringify(inv))}catch(e){}
  }

  let activeTool='axe',activeBuild='house',gameActive=false;
  let toolsOpen=true,mobPadOn=false;
  const mobMove={f:0,r:0,turn:0};
  window.mobMove=mobMove;
  let gameRaf=0,gameLast=0,toastTimer=0,swingT=0,actionCd=0;
  let fishing=null; /* {x,z,t,dur,bobber} */

  function isCompactScreen(){
    try{
      if(typeof window==='undefined')return false;
      if(window.innerWidth&&window.innerWidth<=820)return true;
      if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches)return true;
    }catch(e){}
    return false;
  }
  function isTouchLike(){
    try{
      if(isCompactScreen())return true;
      if(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)return true;
    }catch(e){}
    return false;
  }
  const chopHits=new Map();
  const mineHits=new Map();
  const mushrooms=[];
  const arrows=[];
  const particles=[];

  const gameRoot=new THREE.Group();gameRoot.name='gameModeRoot';gameRoot.visible=false;scene.add(gameRoot);
  const mushroomsGroup=new THREE.Group();gameRoot.add(mushroomsGroup);
  const fxGroup=new THREE.Group();gameRoot.add(fxGroup);

  const toolHand=new THREE.Group();
  toolHand.position.set(.26,.46,-.12);
  toolHand.visible=false;
  av.add(toolHand);

  function showToast(msg){
    const el=$('gameToast');if(!el)return;
    clearTimeout(toastTimer);
    el.textContent=msg;
    el.hidden=false;
    toastTimer=setTimeout(()=>{el.hidden=true},2400);
  }

  function facePoint(tx,tz){
    const dx=tx-av.position.x,dz=tz-av.position.z;
    if(Math.hypot(dx,dz)>.02)av.rotation.y=Math.atan2(-dx,-dz);
  }

  function avatarForward(){
    return [-Math.sin(av.rotation.y),-Math.cos(av.rotation.y)];
  }

  function spawnBurst(x,y,z,color,count=8,speed=2.6){
    for(let i=0;i<count;i++){
      const m=new THREE.Mesh(G.box,mat(color));
      const sz=.06+Math.random()*.07;
      m.scale.set(sz,sz,sz);
      m.position.set(x,y,z);
      fxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=(.4+Math.random()*.8)*speed;
      particles.push({
        mesh:m,
        vx:Math.cos(a)*sp,vy:1.4+Math.random()*2.2,vz:Math.sin(a)*sp,
        life:0,max:.42+Math.random()*.28
      });
    }
  }

  function buildHeldToolMesh(toolId){
    toolHand.clear();
    if(toolId==='axe'){
      mesh('cyl','#6e472b',0,.14,-.08,.06,.62,.06,toolHand).rotation.x=-.35;
      mesh('box','#9ea6ad',0,.34,-.22,.06,.22,.22,toolHand);
      mesh('box','#c5cdd4',0,.34,-.32,.04,.2,.06,toolHand);
    }else if(toolId==='pick'){
      mesh('cyl','#6e472b',0,.14,-.08,.06,.64,.06,toolHand).rotation.x=-.35;
      mesh('box','#7f8890',0,.36,-.2,.07,.09,.44,toolHand).rotation.x=.2;
      mesh('pyr','#b5bec4',0,.36,-.44,.06,.14,.08,toolHand).rotation.x=-Math.PI/2;
    }else if(toolId==='shovel'){
      mesh('cyl','#7a5230',0,.16,-.08,.055,.68,.055,toolHand).rotation.x=-.32;
      mesh('box','#5c3d22',0,.48,.02,.18,.05,.05,toolHand);
      mesh('box','#9ea6ad',0,-.16,-.22,.2,.22,.04,toolHand).rotation.x=-.32;
      mesh('pyr','#b8c0c7',0,-.3,-.26,.2,.14,.04,toolHand).rotation.x=Math.PI-.32;
    }else if(toolId==='rod'){
      mesh('cyl','#7a5230',0,.36,-.44,.04,1.25,.04,toolHand).rotation.x=-.95;
      mesh('cyl','#e8eef0',0,.48,-.96,.012,.52,.012,toolHand);
      mesh('ball','#d93848',0,.2,-.96,.14,.14,.14,toolHand);
    }else if(toolId==='basket'){
      mesh('cyl','#b5844a',0,-.04,-.12,.32,.26,.32,toolHand);
      mesh('box','#8c5f2d',0,.12,-.12,.34,.04,.06,toolHand);
      mesh('ball','#d94a38',-.04,.08,-.12,.1,.1,.1,toolHand);
    }else if(toolId==='hammer'){
      mesh('cyl','#6e472b',0,.12,-.08,.06,.56,.06,toolHand).rotation.x=-.32;
      mesh('box','#6b7278',0,.34,-.18,.18,.16,.28,toolHand);
    }else if(toolId==='sword'){
      mesh('cyl','#4f331c',0,0,-.04,.05,.18,.05,toolHand);
      mesh('box','#d4a024',0,.1,-.08,.22,.05,.06,toolHand);
      mesh('box','#d2dbe0',0,.38,-.16,.05,.56,.09,toolHand).rotation.x=-.28;
      mesh('pyr','#eef3f5',0,.66,-.24,.05,.14,.09,toolHand).rotation.x=-.28;
    }else if(toolId==='bow'){
      mesh('box','#7a502c',0,.26,-.2,.05,.24,.06,toolHand).rotation.x=.38;
      mesh('box','#7a502c',0,.06,-.24,.05,.24,.06,toolHand);
      mesh('box','#7a502c',0,-.14,-.2,.05,.24,.06,toolHand).rotation.x=-.38;
      mesh('cyl','#e6dfd0',0,.06,-.12,.015,.62,.015,toolHand);
      mesh('cyl','#9c7448',0,.06,-.28,.025,.52,.025,toolHand).rotation.x=Math.PI/2;
    }
  }

  function allRecipes(){
    const list=[...BASE_RECIPES];
    (S.houses||[]).forEach(hs=>{
      const fp=hs.footprint||1;
      const isC=hs.style?.roofType==='castle'||fp>=3;
      const costs={1:[4,3],2:[8,6],3:[12,12],5:[20,20]}[fp]||[4,3];
      list.push({id:hs.id,icon:isC?'🏰':'🏠',name:(fp>1?`[${fp}×${fp}] `:'')+hs.name,wood:costs[0],stone:costs[1]});
    });
    (S.customObjs||[]).forEach(co=>{
      list.push({id:co.id,icon:co.smart?'⚡':'✦',name:co.name,wood:3,stone:2});
    });
    return list;
  }

  function renderInvUI(){
    const el=$('gameInv');if(!el)return;
    el.textContent='';
    const items=[
      ['wood','Odun',inv.wood],
      ['stone','Taş',inv.stone],
      ['fish','Balık',inv.fish],
      ['mushroom','Mantar',inv.mushroom],
      ['meat','Et',inv.meat],
      ['hide','Deri',inv.hide]
    ];
    items.forEach(([key,lbl,val])=>{
      const sp=document.createElement('span');
      sp.title=lbl;
      sp.append(makeIcon(key),`${lbl}: ${val}`);
      el.appendChild(sp);
    });
  }

  function renderActiveInfo(){
    const el=$('gameActiveInfo');if(!el)return;
    el.textContent='';
    const cur=TOOLS.find(t=>t.id===activeTool)||TOOLS[0];
    const main=document.createElement('span');
    if(activeTool==='hammer'){
      const recipes=allRecipes();
      const rc=recipes.find(r=>r.id===activeBuild)||recipes[0];
      main.textContent=`İnşa: ${rc.icon} ${rc.name}`;
      el.append(makeIcon('hammer'),main);
      const cost=document.createElement('span');
      cost.className='gaSub';
      cost.textContent=`(${rc.wood} Odun, ${rc.stone} Taş) · Zemine dokun`;
      el.appendChild(cost);
    }else{
      main.textContent=cur.name;
      el.append(makeIcon(cur.id),main);
      const sub=document.createElement('span');
      sub.className='gaSub';
      sub.textContent=cur.hint;
      el.appendChild(sub);
    }
    const actIc=$('mobActIcon');
    if(actIc){actIc.textContent='';actIc.appendChild(makeIcon(cur.id))}
  }

  function syncToolsDrawer(){
    const dr=$('gameLeftDrawer'),notch=$('gameToolsNotch');
    if(dr)dr.hidden=!toolsOpen;
    if(notch){
      notch.setAttribute('aria-expanded',String(toolsOpen));
      notch.textContent='';
      if(toolsOpen){
        notch.textContent='◂ Gizle';
      }else{
        notch.append(makeIcon(activeTool),' Aletler ▸');
      }
    }
    renderActiveInfo();
  }

  function setToolsOpen(open){
    toolsOpen=!!open;
    syncToolsDrawer();
  }

  function syncMobPad(){
    const pad=$('mobPad'),tgl=$('mobPadToggle');
    if(pad)pad.hidden=!mobPadOn;
    if(tgl){
      tgl.classList.toggle('on',mobPadOn);
      tgl.setAttribute('aria-pressed',String(mobPadOn));
    }
    if(!mobPadOn){mobMove.f=0;mobMove.r=0;mobMove.turn=0}
  }

  function renderBuildBar(){
    const bar=$('gameBuildBar');if(!bar)return;
    bar.hidden=activeTool!=='hammer';
    if(bar.hidden)return;
    const recipes=allRecipes();
    if(!recipes.some(r=>r.id===activeBuild))activeBuild=recipes[0].id;
    bar.textContent='';
    recipes.forEach(rc=>{
      const b=document.createElement('button');
      b.type='button';
      b.className=rc.id===activeBuild?'on':'';
      const lbl=document.createElement('span');
      lbl.textContent=`${rc.icon} ${rc.name}`;
      const cost=document.createElement('span');
      cost.style.display='inline-flex';cost.style.alignItems='center';cost.style.gap='4px';cost.className='mute';
      if(rc.wood)cost.append(String(rc.wood),makeIcon('wood'));
      if(rc.stone)cost.append(String(rc.stone),makeIcon('stone'));
      b.append(lbl,cost);
      b.onclick=()=>{
        activeBuild=rc.id;
        renderBuildBar();
        setToolsOpen(false);
        showToast(`🔨 İnşa seçildi: ${rc.icon} ${rc.name} — Zemine dokunarak kur`);
      };
      bar.appendChild(b);
    });
    const objLibBtn=document.createElement('button');
    objLibBtn.id='gameObjLibBtn';
    objLibBtn.type='button';objLibBtn.style.justifyContent='center';objLibBtn.style.marginTop='2px';
    objLibBtn.textContent='📚 Nesne Kütüphanesi';
    objLibBtn.title='Hazır 3D nesne kütüphanesinden inşa edilecek nesne seç';
    objLibBtn.onclick=()=>{if(typeof openObjLibrary==='function')openObjLibrary()};
    bar.appendChild(objLibBtn);
    const smartLibBtn=document.createElement('button');
    smartLibBtn.id='gameSmartLibBtn';
    smartLibBtn.type='button';smartLibBtn.style.justifyContent='center';
    smartLibBtn.textContent='⚡ Akıllı Kütüphane';
    smartLibBtn.title='Hareketli / etkileşimli akıllı nesne kütüphanesinden seç';
    smartLibBtn.onclick=()=>{if(typeof openSmartLibrary==='function')openSmartLibrary()};
    bar.appendChild(smartLibBtn);
    const newHs=document.createElement('button');
    newHs.type='button';newHs.style.justifyContent='center';
    newHs.textContent='🏰 + Ev / Kale Tasarla';
    newHs.onclick=()=>{if(typeof openHouseDesigner==='function')openHouseDesigner()};
    bar.appendChild(newHs);
  }

  function renderHotbar(){
    const bar=$('gameHotbar');if(!bar)return;
    bar.textContent='';
    TOOLS.forEach(t=>{
      const b=document.createElement('button');
      b.type='button';
      b.className=t.id===activeTool?'on':'';
      b.title=t.hint;
      const sm=document.createElement('small');sm.textContent=t.key;
      b.append(sm,makeIcon(t.id),t.name);
      b.onclick=()=>selectGameTool(t.id,true);
      bar.appendChild(b);
    });
    const act=document.createElement('button');
    act.type='button';act.className='on';act.style.justifyContent='center';act.style.marginTop='2px';act.textContent='▶ Kullan (F)';
    act.onclick=()=>triggerGameAction();
    bar.appendChild(act);
    const hsBtn=document.createElement('button');
    hsBtn.id='gameHouseDesignBtn';
    hsBtn.type='button';hsBtn.style.justifyContent='center';
    hsBtn.textContent='🏰 Ev / Kale';
    hsBtn.title='İçine girilebilen 3D Orta Çağ evi veya çoklu kare kale tasarla';
    hsBtn.onclick=()=>{if(typeof openHouseDesigner==='function')openHouseDesigner()};
    bar.appendChild(hsBtn);
    const cur=TOOLS.find(t=>t.id===activeTool);
    if($('gameHint')&&cur)$('gameHint').textContent=`${cur.name}: ${cur.hint}`;
    syncToolsDrawer();
  }

  function selectGameTool(id,fromUI=false){
    if(!TOOLS.some(t=>t.id===id))return;
    activeTool=id;
    cancelFishing();
    buildHeldToolMesh(activeTool);
    if(fromUI){
      if(id==='hammer')toolsOpen=true;
      else if(isCompactScreen())toolsOpen=false;
    }
    renderHotbar();
    renderBuildBar();
    draw();
  }

  function selectGameToolIdx(idx){
    if(TOOLS[idx])selectGameTool(TOOLS[idx].id);
  }

  /* ─── Mantar üretimi ─── */
  function spawnMushrooms(){
    mushroomsGroup.clear();
    mushrooms.length=0;
    const candidates=[];
    const stride=N>256?3:N>128?2:1;
    for(let z=0;z<N;z+=stride)for(let x=0;x<N;x+=stride){
      const ci=z*N+x;
      if(S.t[ci]===0)continue;
      if(S.o[ci]&&S.o[ci]!=='tree')continue;
      if(S.t[ci]===3||S.o[ci]==='tree')candidates.push(ci,ci); /* ormanda 2x ağırlık */
      else if(S.t[ci]===2)candidates.push(ci);
    }
    if(!candidates.length)return;
    const targetCnt=clamp(Math.round(Math.sqrt(candidates.length)*1.4),10,44);
    const used=new Set();
    for(let k=0;k<targetCnt;k++){
      const ci=candidates[Math.floor(Math.random()*candidates.length)];
      if(used.has(ci))continue;
      used.add(ci);
      const [bx,bz]=pos(ci);
      const x=bx+(Math.random()-.5)*.6,z=bz+(Math.random()-.5)*.6,y=surfY(x,z);
      const red=k%3!==0;
      const g=new THREE.Group();
      g.position.set(x,y,z);
      mesh('cyl','#f2eadc',0,.07,0,.07,.14,.07,g);
      mesh('dome',red?'#c9382e':'#b88442',0,.13,0,.22,.14,.22,g);
      if(red)mesh('ball','#ffffff',.04,.2,.03,.06,.06,.06,g);
      mushroomsGroup.add(g);
      mushrooms.push({x,y,z,cell:ci,group:g,name:red?'Kırmızı Mantar':'Orman Mantarı'});
    }
  }

  function cancelFishing(){
    if(!fishing)return;
    if(fishing.bobber)fxGroup.remove(fishing.bobber);
    fishing=null;
  }

  /* ─── 7 Araç Eylemi ─── */
  function findNearestCellOf(pred,maxR,preferCell=null){
    if(preferCell!=null&&pred(preferCell)){
      const [px,pz]=pos(preferCell);
      if(Math.hypot(px-av.position.x,pz-av.position.z)<=maxR+1.1)return preferCell;
    }
    const ax=av.position.x,az=av.position.z;
    const cx=Math.floor(ax+N/2),cz=Math.floor(az+N/2),ir=Math.ceil(maxR);
    let best=null,bestD=maxR;
    for(let z=Math.max(0,cz-ir);z<=Math.min(N-1,cz+ir);z++)for(let x=Math.max(0,cx-ir);x<=Math.min(N-1,cx+ir);x++){
      const ci=z*N+x;
      if(!pred(ci))continue;
      const [px,pz]=pos(ci);
      const d=Math.hypot(px-ax,pz-az);
      if(d<=bestD){bestD=d;best=ci}
    }
    return best;
  }

  function doAxe(preferCell){
    const ci=findNearestCellOf(i=>TREE_IDS.has(S.o[i]),2.6,preferCell);
    if(ci==null){showToast('Balta: Yakında kesilecek ağaç yok');return false}
    const [tx,tz]=pos(ci),ty=surfY(tx,tz);
    facePoint(tx,tz);
    swingT=1;
    spawnBurst(tx,ty+.5,tz,'#7a5230',7,2.4);
    spawnBurst(tx,ty+.8,tz,'#3c7a45',5,2.0);
    const hits=(chopHits.get(ci)||0)+1;
    if(hits<2){
      chopHits.set(ci,hits);
      showToast('Ağaç kesiliyor… (1/2)');
      return true;
    }
    chopHits.delete(ci);
    delete S.o[ci];if(S.or)delete S.or[ci];
    mark(ci);build();save('map');
    const gain=2+Math.floor(Math.random()*2);
    inv.wood+=gain;saveInv();renderInvUI();
    showToast(`Ağaç kesildi! +${gain} Odun`);
    return true;
  }

  function doPick(preferCell,hitY=null,topY=null,hitFace=null){
    const rockCi=findNearestCellOf(i=>S.o[i]==='rock',2.8,preferCell);
    if(rockCi!=null&&(preferCell==null||preferCell===rockCi)){
      const [tx,tz]=pos(rockCi),ty=surfY(tx,tz);
      facePoint(tx,tz);
      swingT=1;
      spawnBurst(tx,ty+.35,tz,'#9ea4a8',9,2.8);
      const hits=(mineHits.get(rockCi)||0)+1;
      if(hits<2){
        mineHits.set(rockCi,hits);
        showToast('⛏ Kayalık kırılıyor… (1/2)');
        return true;
      }
      mineHits.delete(rockCi);
      delete S.o[rockCi];if(S.or)delete S.or[rockCi];
      mark(rockCi);build();save('map');
      const gain=2+Math.floor(Math.random()*2);
      inv.stone+=gain;saveInv();renderInvUI();
      showToast(`⛏ Kayalık kırıldı! +${gain} Taş`);
      return true;
    }
    let ci=preferCell;
    const [fx,fz]=avatarForward();
    if(ci==null){
      ci=cellAt(av.position.x+fx*1.2,av.position.z+fz*1.2);
      if(ci!=null&&S.cav&&S.cav[ci]){
        const ci2=cellAt(av.position.x+fx*2.1,av.position.z+fz*2.1);
        if(ci2!=null)ci=ci2;
      }
    }
    if(ci==null||ci<0||ci>=N*N){showToast('⛏ Kazılacak zemin yok');return false}
    const [tx,tz]=pos(ci);
    if(Math.hypot(tx-av.position.x,tz-av.position.z)>4.4){goal=[tx,tz];return false}
    facePoint(tx,tz);
    swingT=1;

    const myH=clamp(Math.round((av.position.y-.4)/.4),0,HMAX-3);
    const cellH=S.h[ci];
    const cav=S.cav&&S.cav[ci]&&S.cav[ci][1]>S.cav[ci][0]&&S.cav[ci][1]<cellH?S.cav[ci]:null;

    /* 1) Mağara tavanına vurulduysa: tavanı +1 yükselt (çatı biterse gökyüzüne aç!) */
    if(cav&&hitFace==='ceiling'){
      const fH=cav[0],cH=cav[1];
      if(cH+1<cellH){
        S.cav[ci]=[fH,cH+1];
        mark(ci);build();save('map');
        spawnBurst(tx,(cH+1)*.4+.4,tz,'#7f858a',10,2.6);
        inv.stone+=1;saveInv();renderInvUI();
        showToast(`⛏ Mağara tavanı yükseltildi (Tavan: ${cH+1}) · +1 Taş`);
      }else{
        delete S.cav[ci];
        const old=S.t[ci]*HS+S.h[ci],oldObj=S.o[ci]||0;
        S.h[ci]=fH;
        record(ci,old,oldObj);
        mark(ci);build();save('map');
        spawnBurst(tx,cellH*.4+.4,tz,'#9ea4a8',14,3.0);
        inv.stone+=2;saveInv();renderInvUI();
        showToast('⛏ Mağara tavanı gökyüzüne açıldı! +2 Taş');
      }
      return true;
    }

    /* 2) Mağara tabanına vurulduysa: tabanı -1 derinleştir */
    if(cav&&hitFace==='floor'){
      const fH=cav[0],cH=cav[1];
      if(fH<=0){showToast('⛏ Mağara tabanı en alt seviyede (0)');return false}
      S.cav[ci]=[fH-1,cH];
      mark(ci);build();save('map');
      spawnBurst(tx,fH*.4+.4,tz,'#7f858a',9,2.4);
      inv.stone+=1;saveInv();renderInvUI();
      showToast(`⛏ Mağara tabanı derinleştirildi (Seviye ${fH-1}) · +1 Taş`);
      return true;
    }

    /* 3) Yan yüzü görünen yüksek karenin alt kısmına vurulduysa mağara boşluğu oy! */
    const hitSide=hitFace==='side'||(hitY!=null&&topY!=null&&hitY<topY-.45)||(hitY==null&&cellH>=myH+3);
    if(hitSide&&cellH>=myH+3&&S.t[ci]!==0&&!cav){
      const floorH=clamp(myH,0,cellH-3);
      const ceilH=Math.min(cellH-1,floorH+3);
      S.cav=S.cav||{};
      S.cav[ci]=[floorH,ceilH];
      mark(ci);build();save('map');
      spawnBurst(tx,floorH*.4+.9,tz,'#7f858a',12,2.8);
      inv.stone+=2;saveInv();renderInvUI();
      showToast('⛏ Mağara boşluğu oyuldu! (+2 Taş)');
      return true;
    }

    const isRockT=S.t[ci]===4;
    if(S.h[ci]<=0){
      if(isRockT){
        spawnBurst(tx,surfY(tx,tz)+.25,tz,'#9ea4a8',7,2.4);
        inv.stone+=1;saveInv();renderInvUI();
        showToast('⛏ Kaya kazıldı! +1 Taş');
        return true;
      }
      showToast('⛏ Zemin zaten en alt seviyede (0)');
      return false;
    }
    const old=S.t[ci]*HS+S.h[ci],oldObj=S.o[ci]||0;
    S.h[ci]=Math.max(0,S.h[ci]-1);
    if(S.cav&&S.cav[ci]&&S.h[ci]<=S.cav[ci][1])delete S.cav[ci];
    record(ci,old,oldObj);
    mark(ci);build();save('map');
    spawnBurst(tx,surfY(tx,tz)+.3,tz,isRockT?'#9ea4a8':'#8c6b48',8,2.5);
    const gain=isRockT?2:1;
    inv.stone+=gain;saveInv();renderInvUI();
    showToast(`⛏ Zemin alçaltıldı (Seviye ${S.h[ci]}) · +${gain} Taş`);
    return true;
  }

  function doShovel(preferCell,hitFace=null){
    let ci=preferCell;
    if(ci==null){
      const [fx,fz]=avatarForward();
      ci=cellAt(av.position.x+fx*1.4,av.position.z+fz*1.4);
    }
    if(ci==null||ci<0||ci>=N*N){showToast('⛰ Yükseltilecek zemin yok');return false}
    const [tx,tz]=pos(ci);
    if(Math.hypot(tx-av.position.x,tz-av.position.z)>4.4){goal=[tx,tz];return false}
    facePoint(tx,tz);
    swingT=1;
    const cav=S.cav&&S.cav[ci]&&S.cav[ci][1]>S.cav[ci][0]&&S.cav[ci][1]<S.h[ci]?S.cav[ci]:null;
    if(cav&&hitFace==='floor'){
      if(cav[0]+2>=cav[1]){
        delete S.cav[ci];
        mark(ci);build();save('map');
        spawnBurst(tx,cav[0]*.4+.6,tz,'#a07a52',9,2.4);
        showToast('⛰ Mağara boşluğu toprakla dolduruldu');
        return true;
      }
      S.cav[ci]=[cav[0]+1,cav[1]];
      mark(ci);build();save('map');
      spawnBurst(tx,(cav[0]+1)*.4+.4,tz,'#a07a52',8,2.4);
      showToast(`⛰ Mağara tabanı yükseltildi (Seviye ${cav[0]+1})`);
      return true;
    }
    if(S.h[ci]>=HMAX){
      showToast(`⛰ Zemin en yüksek seviyede (${HMAX})`);
      return false;
    }
    const old=S.t[ci]*HS+S.h[ci],oldObj=S.o[ci]||0;
    S.h[ci]=Math.min(HMAX,S.h[ci]+1);
    if(S.t[ci]===0)S.t[ci]=6; /* su doldurulursa toprağa dönüşür */
    record(ci,old,oldObj);
    mark(ci);build();save('map');
    spawnBurst(tx,surfY(tx,tz)+.3,tz,'#a07a52',8,2.4);
    showToast(`⛰ Zemin yükseltildi (Seviye ${S.h[ci]})`);
    return true;
  }

  function doRod(preferCell){
    if(fishing){
      cancelFishing();
      showToast('🎣 Olta geri çekildi');
      return true;
    }
    const ci=findNearestCellOf(i=>S.t[i]===0,3.6,preferCell);
    if(ci==null){showToast('🎣 Balık tutmak için su kıyısına yaklaş');return false}
    const [tx,tz]=pos(ci),ty=surfY(tx,tz);
    facePoint(tx,tz);
    swingT=1;
    const bob=new THREE.Group();
    mesh('ball','#d93848',0,.06,0,.18,.18,.18,bob);
    mesh('ball','#ffffff',0,.02,0,.16,.12,.16,bob);
    bob.position.set(tx,ty+.02,tz);
    fxGroup.add(bob);
    spawnBurst(tx,ty+.08,tz,'#bfe8f5',6,1.6);
    fishing={x:tx,z:tz,y:ty,t:0,dur:1.3+Math.random()*1.1,bobber:bob};
    showToast('🎣 Olta atıldı, balık bekleniyor…');
    return true;
  }

  function doBasket(preferPoint){
    let bestIdx=-1,bestD=2.5;
    for(let i=0;i<mushrooms.length;i++){
      const m=mushrooms[i];
      const dAv=Math.hypot(m.x-av.position.x,m.z-av.position.z);
      if(dAv>2.8)continue;
      const d=preferPoint?Math.hypot(m.x-preferPoint[0],m.z-preferPoint[1]):dAv;
      if(d<bestD){bestD=d;bestIdx=i}
    }
    if(bestIdx<0){showToast('🧺 Yakında mantar yok — orman veya çayıra bak');return false}
    const m=mushrooms.splice(bestIdx,1)[0];
    facePoint(m.x,m.z);
    swingT=1;
    mushroomsGroup.remove(m.group);
    spawnBurst(m.x,m.y+.2,m.z,'#e8d49c',7,1.8);
    inv.mushroom+=1;saveInv();renderInvUI();
    showToast(`🧺 ${m.name} toplandı! +1 🍄 Mantar`);
    return true;
  }

  function doHammer(preferCell){
    const rc=allRecipes().find(r=>r.id===activeBuild)||BASE_RECIPES[0];
    if(inv.wood<rc.wood||inv.stone<rc.stone){
      showToast(`Yetersiz malzeme — Gerekli: ${rc.wood} Odun, ${rc.stone} Taş`);
      return false;
    }
    const fp=typeof houseFootprint==='function'?houseFootprint(rc.id):1;
    let ci=preferCell;
    if(ci==null){
      const [fx,fz]=avatarForward();
      const ahead=fp>=5?3.6:fp>=3?2.6:fp>=2?1.9:1.4;
      ci=cellAt(av.position.x+fx*ahead,av.position.z+fz*ahead);
    }
    if(ci==null||ci<0||ci>=N*N){showToast('🔨 Geçerli bir zemin seç');return false}
    const [tx,tz]=pos(ci);
    if(Math.hypot(tx-av.position.x,tz-av.position.z)>4.6+fp*.8){
      goal=[tx,tz];
      showToast('🔨 İnşa etmek için biraz daha yaklaş');
      return false;
    }
    if(fp>1){
      const cells=footprintCells(ci,fp);
      if(!cells){showToast(`🔨 ${fp}×${fp} yapı harita kenarına sığmıyor`);return false}
      if(cells.some(c=>S.t[c]===0)){showToast(`🔨 ${fp}×${fp} alanın tamamı kara olmalı (suya kurulamaz)`);return false}
      if(cells.some(c=>S.o[c])){showToast(`🔨 ${fp}×${fp} alanda başka nesneler var, boş yer seç`);return false}
      const avCell=cellAt(av.position.x,av.position.z);
      if(cells.includes(avCell)){showToast(`🔨 ${fp}×${fp} yapının kaplayacağı alandan biraz geri çekil`);return false}
      facePoint(tx,tz);
      swingT=1;
      inv.wood-=rc.wood;inv.stone-=rc.stone;saveInv();renderInvUI();
      const baseH=S.h[ci];
      S.or=S.or||{};
      cells.forEach(c=>{
        S.h[c]=baseH;
        S.o[c]=c===ci?rc.id:('@:'+ci);
        delete S.or[c];
        mark(c);
      });
      build();save('map');
      spawnBurst(tx,surfY(tx,tz)+.8,tz,'#d8cbb0',18,3.2);
      showToast(`🏰 ${rc.name} inşa edildi!`);
      return true;
    }
    const allowWater=rc.id==='bridge'||rc.id==='port'||/boat|gemi|tekne|yelkenli|iskele|köprü|kopru|bridge|liman/i.test((rc.id||'')+' '+(rc.name||''));
    if(!allowWater&&S.t[ci]===0){
      showToast('🔨 Bu yapı suya inşa edilemez');return false;
    }
    if(S.o[ci]){
      showToast('🔨 Bu karede zaten bir nesne var');return false;
    }
    facePoint(tx,tz);
    swingT=1;
    inv.wood-=rc.wood;inv.stone-=rc.stone;saveInv();renderInvUI();
    S.o[ci]=rc.id;if(S.or)delete S.or[ci];
    mark(ci);build();save('map');
    spawnBurst(tx,surfY(tx,tz)+.45,tz,'#e8d5a8',12,2.6);
    showToast(`🔨 ${rc.name} inşa edildi!`);
    return true;
  }

  function doSword(preferPoint){
    swingT=1;
    const animals=typeof getForestAnimals==='function'?getForestAnimals():[];
    let best=null,bestD=2.9;
    for(let i=0;i<animals.length;i++){
      const a=animals[i];
      const dAv=Math.hypot(a.x-av.position.x,a.z-av.position.z);
      if(dAv>3.0)continue;
      const d=preferPoint?Math.hypot(a.x-preferPoint[0],a.z-preferPoint[1]):dAv;
      if(d<bestD){bestD=d;best=a}
    }
    if(!best){
      const [fx,fz]=avatarForward();
      spawnBurst(av.position.x+fx*.7,av.position.y+.4,av.position.z+fz*.7,'#e3ece8',4,1.6);
      showToast('⚔ Yakında avlanacak orman hayvanı yok');
      return true;
    }
    facePoint(best.x,best.z);
    const res=huntForestAnimal(best.bot);
    if(res){
      spawnBurst(best.x,best.y+.35,best.z,'#d94a38',10,2.8);
      inv.meat+=res.meat;inv.hide+=res.hide;saveInv();renderInvUI();
      showToast(`⚔ ${res.name} kesildi! +${res.meat} 🍖 Et${res.hide?` · +${res.hide} 🐾 Deri`:''}`);
    }
    return true;
  }

  function doBow(targetPoint){
    let dx,dz,dy=0;
    if(targetPoint){
      dx=targetPoint[0]-av.position.x;
      dz=targetPoint[1]-av.position.z;
      const dist2=Math.hypot(dx,dz);
      if(dist2>.05){dx/=dist2;dz/=dist2}
      else{[dx,dz]=avatarForward()}
      facePoint(targetPoint[0],targetPoint[1]);
      const targetY=surfY(targetPoint[0],targetPoint[1])+.35;
      dy=clamp((targetY-(av.position.y+.45))/Math.max(1.5,dist2),-.25,.38);
    }else{
      [dx,dz]=avatarForward();
      dy=.08;
    }
    swingT=1;
    const g=new THREE.Group();
    mesh('cyl','#7a5230',0,0,0,.035,.65,.035,g).rotation.x=Math.PI/2;
    mesh('cone','#cfd6db',0,0,.35,.07,.14,.07,g).rotation.x=Math.PI/2;
    mesh('box','#f4f1ea',0,0,-.28,.12,.02,.14,g);
    const sx=av.position.x+dx*.45,sy=av.position.y+.48,sz=av.position.z+dz*.45;
    g.position.set(sx,sy,sz);
    g.rotation.y=Math.atan2(dx,dz);
    fxGroup.add(g);
    const speed=18;
    arrows.push({
      mesh:g,x:sx,y:sy,z:sz,
      vx:dx*speed,vy:dy*speed+1.2,vz:dz*speed,
      stuck:false,life:0,max:3.2
    });
    return true;
  }

  function triggerGameAction(opts={}){
    if(!gameActive||performance.now()<actionCd)return false;
    actionCd=performance.now()+220;
    let ok=false;
    if(activeTool==='axe')ok=doAxe(opts.cell??null);
    else if(activeTool==='pick')ok=doPick(opts.cell??null,opts.hitY??null,opts.topY??null,opts.hitFace??null);
    else if(activeTool==='shovel')ok=doShovel(opts.cell??null,opts.hitFace??null);
    else if(activeTool==='rod')ok=doRod(opts.cell??null);
    else if(activeTool==='basket')ok=doBasket(opts.pt||null);
    else if(activeTool==='hammer')ok=doHammer(opts.cell??null);
    else if(activeTool==='sword')ok=doSword(opts.pt||null);
    else if(activeTool==='bow')ok=doBow(opts.pt||null);
    if(ok&&typeof HaritaSFX!=='undefined'){
      if(activeTool==='axe')HaritaSFX.toolHit('wood',0.85);
      else if(activeTool==='pick')HaritaSFX.toolHit('stone',0.85);
      else if(activeTool==='shovel')HaritaSFX.toolHit('dirt',0.8);
      else if(activeTool==='hammer')HaritaSFX.toolHit('build',0.85);
      else if(activeTool==='sword')HaritaSFX.sword(0.9);
      else if(activeTool==='bow')HaritaSFX.bow(0.9);
      else if(activeTool==='rod'||activeTool==='basket')HaritaSFX.chime(true,0.45);
    }
    if(ok&&typeof netBroadcastGameAct==='function')netBroadcastGameAct(activeTool,opts);
    return ok;
  }

  function handleGameTap(e){
    if(!gameActive)return false;
    if(typeof isInsideHouse==='function'&&isInsideHouse())return true;
    const hit=typeof pickHit==='function'?pickHit(e):null;
    const ci=hit?hit.cell:pick(e);
    if(ci==null)return false;
    const pt=pos(ci);
    const d=Math.hypot(pt[0]-av.position.x,pt[1]-av.position.z);
    if(S.o[ci]&&typeof resolveHouseForObject==='function'&&resolveHouseForObject(S.o[ci])&&d<=3.6){
      return enterHouse(S.o[ci],typeof footprintAnchor==='function'?footprintAnchor(ci):ci);
    }
    const opts={cell:ci,pt,hitY:hit?hit.y:null,topY:hit?hit.topY:null,hitFace:hit?hit.face:null};
    if(activeTool==='bow')return triggerGameAction(opts);
    if(activeTool==='hammer'){
      if(d<=4.6)return triggerGameAction(opts);
      return false;
    }
    if(activeTool==='axe'&&TREE_IDS.has(S.o[ci])&&d<=3.4)return triggerGameAction(opts);
    if((activeTool==='pick'||activeTool==='shovel')&&d<=4.4)return triggerGameAction(opts);
    if(activeTool==='rod'&&S.t[ci]===0&&d<=4.2)return triggerGameAction(opts);
    if(activeTool==='basket'&&mushrooms.some(m=>Math.hypot(m.x-pt[0],m.z-pt[1])<1.4&&Math.hypot(m.x-av.position.x,m.z-av.position.z)<=3.0)){
      return triggerGameAction(opts);
    }
    if(activeTool==='sword'){
      const animals=typeof getForestAnimals==='function'?getForestAnimals():[];
      if(animals.some(a=>Math.hypot(a.x-pt[0],a.z-pt[1])<1.8&&Math.hypot(a.x-av.position.x,a.z-av.position.z)<=3.2)){
        return triggerGameAction(opts);
      }
    }
    return false;
  }

  function stepGame(dt){
    let dirtyDraw=false;
    if(swingT>0){
      swingT=Math.max(0,swingT-dt*4.5);
      toolHand.rotation.x=-Math.sin(swingT*Math.PI)*1.35;
      dirtyDraw=true;
    }else if(toolHand.rotation.x!==0){
      toolHand.rotation.x=0;
      dirtyDraw=true;
    }

    if(fishing){
      fishing.t+=dt;
      if(fishing.bobber){
        fishing.bobber.position.y=fishing.y+.03+Math.sin(fishing.t*6)*.035;
      }
      if(Math.hypot(fishing.x-av.position.x,fishing.z-av.position.z)>5.2){
        cancelFishing();
        showToast('🎣 Sudan uzaklaştın, olta iptal edildi');
      }else if(fishing.t>=fishing.dur){
        const fx=fishing.x,fy=fishing.y,fz=fishing.z;
        cancelFishing();
        spawnBurst(fx,fy+.15,fz,'#9be0f5',10,2.4);
        inv.fish+=1;saveInv();renderInvUI();
        const fName=FISH_NAMES[Math.floor(Math.random()*FISH_NAMES.length)];
        showToast(`🐟 ${fName} yakalandı! +1 Balık`);
      }
      dirtyDraw=true;
    }

    if(arrows.length){
      const animals=typeof getForestAnimals==='function'?getForestAnimals():[];
      for(let i=arrows.length-1;i>=0;i--){
        const a=arrows[i];
        a.life+=dt;
        if(a.life>=a.max){
          fxGroup.remove(a.mesh);arrows.splice(i,1);dirtyDraw=true;continue;
        }
        if(!a.stuck){
          a.vy-=9.8*dt;
          a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
          a.mesh.position.set(a.x,a.y,a.z);
          /* hayvan isabet kontrolü */
          let hit=null;
          for(let k=0;k<animals.length;k++){
            const an=animals[k];
            const dH=Math.hypot(a.x-an.x,a.z-an.z);
            const dY=Math.abs(a.y-(an.y+(an.isBird?0:.35)));
            if(dH<.9&&dY<1.1){hit=an;break}
          }
          if(hit){
            const res=huntForestAnimal(hit.bot);
            fxGroup.remove(a.mesh);arrows.splice(i,1);
            if(res){
              spawnBurst(hit.x,hit.y+.35,hit.z,'#d94a38',12,3.0);
              inv.meat+=res.meat;inv.hide+=res.hide;saveInv();renderInvUI();
              showToast(`🏹 ${res.name} avlandı! +${res.meat} 🍖 Et${res.hide?` · +${res.hide} 🐾 Deri`:''}`);
            }
            dirtyDraw=true;continue;
          }
          const gy=surfY(a.x,a.z);
          if(a.y<=gy+.05||Math.abs(a.x)>=N/2-.5||Math.abs(a.z)>=N/2-.5){
            a.y=gy+.05;a.mesh.position.y=a.y;
            a.stuck=true;a.life=Math.max(a.life,a.max-1.6);
            spawnBurst(a.x,a.y+.05,a.z,'#c9b896',4,1.2);
          }
        }
        dirtyDraw=true;
      }
    }

    if(particles.length){
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.life+=dt;
        if(p.life>=p.max){
          fxGroup.remove(p.mesh);particles.splice(i,1);dirtyDraw=true;continue;
        }
        p.vy-=7.5*dt;
        p.mesh.position.x+=p.vx*dt;
        p.mesh.position.y+=p.vy*dt;
        p.mesh.position.z+=p.vz*dt;
        const s=Math.max(.01,1-p.life/p.max);
        p.mesh.scale.setScalar(.09*s);
        dirtyDraw=true;
      }
    }
    if(typeof stepHouseInterior==='function')stepHouseInterior(dt);
    if(typeof stepWaterFlow==='function')stepWaterFlow(dt);
    if(typeof stepOnlineSync==='function')stepOnlineSync(dt);
    if(renderMode==='rich'&&typeof waterBumpTex!=='undefined'&&waterBumpTex){
      waterBumpTex.offset.x=(waterBumpTex.offset.x+dt*.039)%1;
      waterBumpTex.offset.y=(waterBumpTex.offset.y+dt*.024)%1;
    }
    if(R)R.render(scene,cam);
  }

  function startGameLoop(){
    if(gameRaf||!R||!gameActive)return;
    gameLast=performance.now();
    const loop=now=>{
      if(!gameActive){gameRaf=0;return}
      gameRaf=requestAnimationFrame(loop);
      if(document.hidden){gameLast=now;return}
      const dt=Math.min(.05,Math.max(0,(now-gameLast)/1000));
      gameLast=now;
      stepGame(dt);
    };
    gameRaf=requestAnimationFrame(loop);
  }

  function stopGameLoop(){
    if(gameRaf){cancelAnimationFrame(gameRaf);gameRaf=0}
  }

  function enterGameMode(){
    gameActive=true;
    gameRoot.visible=true;
    toolHand.visible=true;
    toolsOpen=!isCompactScreen();
    mobPadOn=isTouchLike();
    buildHeldToolMesh(activeTool);
    if($('gameHud'))$('gameHud').hidden=false;
    spawnMushrooms();
    renderInvUI();
    renderHotbar();
    renderBuildBar();
    syncMobPad();
    startGameLoop();
  }

  function exitGameMode(){
    if(typeof isInsideHouse==='function'&&isInsideHouse())exitHouse({silent:true});
    gameActive=false;
    mobMove.f=0;mobMove.r=0;mobMove.turn=0;
    stopGameLoop();
    cancelFishing();
    gameRoot.visible=false;
    toolHand.visible=false;
    if($('gameHud'))$('gameHud').hidden=true;
    arrows.forEach(a=>fxGroup.remove(a.mesh));arrows.length=0;
    particles.forEach(p=>fxGroup.remove(p.mesh));particles.length=0;
    mushroomsGroup.clear();mushrooms.length=0;
  }

  function onGameWorldChanged(){
    if(!gameActive)return;
    cancelFishing();
    chopHits.clear();mineHits.clear();
    spawnMushrooms();
    renderBuildBar();
  }

  /* ─── Mobil Sanal Joystick, Açılır Alet Çekmecesi & Dokunmatik Aksiyonlar ─── */
  function wireMobileAndDrawerUI(){
    const stopP=el=>{if(el)el.addEventListener('pointerdown',e=>e.stopPropagation())};
    for(const id of ['gameInv','gameHotbar','gameBuildBar','gameToolsNotch','gameActiveInfo','mobPadToggle','mobJoy','mobTurnL','mobTurnR','mobActBtn']){
      stopP($(id));
    }
    if($('gameToolsNotch'))$('gameToolsNotch').onclick=()=>setToolsOpen(!toolsOpen);
    if($('gameActiveInfo'))$('gameActiveInfo').onclick=()=>setToolsOpen(!toolsOpen);
    if($('mobPadToggle'))$('mobPadToggle').onclick=()=>{mobPadOn=!mobPadOn;syncMobPad()};

    /* Sanal Analog Joystick */
    const joy=$('mobJoy'),knob=$('mobKnob');
    if(joy&&knob){
      let joyPid=null;
      const maxR=36;
      const updateJoy=(cx,cy)=>{
        const rc=joy.getBoundingClientRect();
        const ox=rc.left+rc.width/2,oy=rc.top+rc.height/2;
        let dx=cx-ox,dy=cy-oy;
        const d=Math.hypot(dx,dy);
        if(d>maxR){dx=dx/d*maxR;dy=dy/d*maxR}
        knob.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
        const nx=dx/maxR,ny=dy/maxR;
        mobMove.r=Math.abs(nx)<.12?0:nx;
        mobMove.f=Math.abs(ny)<.12?0:-ny;
      };
      const resetJoy=()=>{
        joyPid=null;
        joy.classList.remove('active');
        knob.style.transform='translate(0px,0px)';
        mobMove.f=0;mobMove.r=0;
      };
      joy.addEventListener('pointerdown',e=>{
        e.stopPropagation();
        joyPid=e.pointerId;
        if(joy.setPointerCapture)try{joy.setPointerCapture(e.pointerId)}catch(_){}
        joy.classList.add('active');
        updateJoy(e.clientX,e.clientY);
      });
      joy.addEventListener('pointermove',e=>{
        if(joyPid!==e.pointerId)return;
        e.stopPropagation();
        updateJoy(e.clientX,e.clientY);
      });
      joy.addEventListener('pointerup',e=>{if(joyPid===e.pointerId){e.stopPropagation();resetJoy()}});
      joy.addEventListener('pointercancel',e=>{if(joyPid===e.pointerId)resetJoy()});
    }

    /* Kamera Döndürme Düğmeleri */
    const bindTurn=(id,dir)=>{
      const b=$(id);if(!b)return;
      b.addEventListener('pointerdown',e=>{e.stopPropagation();mobMove.turn=dir});
      const stopT=()=>{if(mobMove.turn===dir)mobMove.turn=0};
      b.addEventListener('pointerup',stopT);
      b.addEventListener('pointercancel',stopT);
      b.addEventListener('pointerleave',stopT);
    };
    bindTurn('mobTurnL',1);
    bindTurn('mobTurnR',-1);

    /* Sağ Başparmak Kullan / Etkileşim Düğmesi */
    if($('mobActBtn'))$('mobActBtn').onclick=()=>{
      if(typeof isInsideHouse==='function'&&isInsideHouse()&&typeof triggerHouseInteract==='function')triggerHouseInteract();
      else triggerGameAction();
    };
    addEventListener('blur',()=>{mobMove.f=0;mobMove.r=0;mobMove.turn=0});
  }
  wireMobileAndDrawerUI();

  window.enterGameMode=enterGameMode;
  window.exitGameMode=exitGameMode;
  window.selectGameTool=selectGameTool;
  window.selectGameToolIdx=selectGameToolIdx;
  window.triggerGameAction=triggerGameAction;
  window.handleGameTap=handleGameTap;
  window.onGameWorldChanged=onGameWorldChanged;
  window.getGameInv=()=>({...inv});
  window.getGameActiveTool=()=>activeTool;
  window.isGameLoopRunning=()=>!!(gameActive&&gameRaf);
  window.renderGameBuildBar=renderBuildBar;
  window.renderGameHotbar=renderHotbar;
  window.setGameToolsOpen=setToolsOpen;
  window.setMobilePadOn=on=>{mobPadOn=!!on;syncMobPad()};
  window.selectGameBuild=id=>{
    activeBuild=id;
    selectGameTool('hammer');
    setToolsOpen(false);
    const rc=allRecipes().find(r=>r.id===activeBuild);
    if(rc)showToast(`🔨 İnşa seçildi: ${rc.icon} ${rc.name} — Zemine dokunarak kur`);
  };

  if(mode==='game')enterGameMode();
})();
