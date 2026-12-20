/* Hikâye Haritası Harici Modu: ⚔ Savaş Modu (mods/savas-modu.js)
   Kullanım: Mod sekmesi -> "📂 Mod Yükle" ile bu dosyayı seçin veya pencereye sürükleyip bırakın. */
(function(){
  if(typeof HaritaMods==='undefined'||!HaritaMods.register){
    throw new Error('HaritaMods API bulunamadı — lütfen Hikâye Haritası içinde yükleyin.');
  }

  const WAR_CSS=`
#warScore{align-self:center;display:flex;align-items:center;gap:10px;padding:5px 14px;font-size:13px;font-weight:600}
.warTeamTag.blue{color:#2a65c8}
.warTeamTag.red{color:#c93545}
#warPowerBar{width:140px;height:8px;border-radius:99px;overflow:hidden;display:flex;background:rgba(0,0,0,.22);border:1px solid var(--glass-line)}
#warBlueFill{background:#3478e6;height:100%;transition:width .2s}
#warRedFill{background:#d93b4b;height:100%;transition:width .2s}
#warPrepBox{position:absolute;top:52px;left:10px;width:min(360px,calc(100vw - 24px));max-height:calc(100% - 118px);overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.warPrepHead{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.warPresets{display:flex;gap:4px;flex-wrap:wrap}
.warPresets button{font-size:11.5px;padding:3px 7px}
#warUnitList{display:flex;flex-direction:column;gap:5px}
.warUnitRow{display:flex;align-items:center;gap:6px;padding:5px 7px;border:1px solid var(--glass-line);border-radius:7px;background:var(--glass-btn)}
.warUnitMeta{flex:1;min-width:0}
.warUnitMeta b{font-size:13px;display:block;line-height:1.2}
.warUnitMeta small{font-size:11px;color:var(--mute);display:block;line-height:1.25}
.warStepper{display:inline-flex;align-items:center;gap:3px}
.warStepper button{padding:2px 7px;font-size:12px;min-width:24px}
.warStepper span{min-width:22px;text-align:center;font-weight:700;font-size:13px}
.warTotals{font-size:12px;padding:6px 8px;border-radius:7px;background:var(--bg);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
#warDeployBar{align-self:center;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 12px}
#warBanner{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 24px;text-align:center;border-color:var(--acc);box-shadow:0 8px 28px rgba(0,0,0,.32);font-family:Alegreya,Georgia,serif}
#warCmdBar{align-self:center;max-width:calc(100% - 12px);padding:7px 10px;display:flex;flex-direction:column;gap:5px}
#warSelInfo{font-size:12px;text-align:center}
.warCmdRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
.warGrp{display:inline-flex;gap:4px;flex-wrap:wrap;align-items:center}
.warGrp button{font-size:12.5px;padding:4px 9px;background:var(--glass-btn);border-color:var(--glass-line)}
.warGrp button.on{background:var(--panel);border-color:var(--acc);box-shadow:inset 0 -3px var(--acc)}
#warJsonDlg{width:min(820px,96vw);max-height:90vh}
.warTbl{width:100%;border-collapse:collapse;font-size:12px}
.warTbl th,.warTbl td{border:1px solid var(--line);padding:4px 6px;text-align:left;white-space:nowrap}
.warTbl th{background:var(--bg);font-weight:600}
`;

  let WAR_UNITS_DATA={
    birimler:[
      {
        id:'piyade',isim:'Piyade',sinif:'piyade',
        can:60,saldiri:6,zirh:{yakin:1,pierce:1},
        saldiri_hizi:2.0,hiz:0.9,gorus:4,
        maliyet:{yemek:50,odun:0,altin:20,tas:0},
        uretim_suresi:21,nufus:1,uretim_binasi:'kisla',cag:1,
        bonus:[{hedef:'bina',deger:2}]
      },
      {
        id:'mizrakli',isim:'Mızraklı',sinif:'mizrakli',
        can:45,saldiri:3,zirh:{yakin:0,pierce:0},
        saldiri_hizi:3.0,hiz:1.0,gorus:4,
        maliyet:{yemek:35,odun:25,altin:0,tas:0},
        uretim_suresi:22,nufus:1,uretim_binasi:'kisla',cag:1,
        bonus:[{hedef:'suvari',deger:15}]
      },
      {
        id:'okcu',isim:'Okçu',sinif:'okcu',
        can:30,saldiri:4,zirh:{yakin:0,pierce:0},
        saldiri_hizi:2.0,hiz:0.96,gorus:6,
        menzil:5,isabet:0.8,mermi_hizi:7,
        maliyet:{yemek:0,odun:25,altin:45,tas:0},
        uretim_suresi:35,nufus:1,uretim_binasi:'okcu_alani',cag:2,
        bonus:[]
      },
      {
        id:'suvari',isim:'Süvari',sinif:'suvari',
        can:100,saldiri:10,zirh:{yakin:2,pierce:2},
        saldiri_hizi:1.8,hiz:1.35,gorus:5,
        maliyet:{yemek:60,odun:0,altin:75,tas:0},
        uretim_suresi:30,nufus:1,uretim_binasi:'ahir',cag:2,
        bonus:[{hedef:'okcu',deger:5}]
      },
      {
        id:'topcu',isim:'Topçu',sinif:'topcu',
        can:50,saldiri:40,zirh:{yakin:0,pierce:2},
        saldiri_hizi:6.0,hiz:0.7,gorus:11,
        menzil:12,min_menzil:3,isabet:0.9,mermi_hizi:10,
        alan_hasari_yaricap:0.5,
        maliyet:{yemek:0,odun:150,altin:175,tas:0},
        uretim_suresi:56,nufus:3,uretim_binasi:'kusatma_atolyesi',cag:3,
        bonus:[{hedef:'bina',deger:200},{hedef:'kusatma',deger:40}]
      },
      {
        id:'mancinik',isim:'Mancınık',sinif:'mancinik',
        can:50,saldiri:40,zirh:{yakin:0,pierce:6},
        saldiri_hizi:6.0,hiz:0.6,gorus:9,
        menzil:7,min_menzil:3,isabet:0.5,mermi_hizi:4,
        alan_hasari_yaricap:1.5,
        maliyet:{yemek:0,odun:160,altin:135,tas:0},
        uretim_suresi:46,nufus:3,uretim_binasi:'kusatma_atolyesi',cag:3,
        bonus:[{hedef:'bina',deger:35},{hedef:'okcu',deger:20}]
      }
    ]
  };

  let UNIT_BY_ID=new Map(WAR_UNITS_DATA.birimler.map(u=>[u.id,u]));
  const UNIT_ICON={piyade:'⚔',mizrakli:'🔱',okcu:'🏹',suvari:'🐎',topcu:'💣',mancinik:'🪨'};
  const BUILDING_LABEL={kisla:'Kışla',okcu_alani:'Okçu Alanı',ahir:'Ahır',kusatma_atolyesi:'Kuşatma Atölyesi'};
  const ORDER_LABEL={move:'📍 Yönlendir',attack:'⚔ Saldır',retreat:'🏃 Geri Çekil',hold:'✋ Bekle',defend:'🛡 Savun'};
  const SIEGE_CLASSES=new Set(['topcu','mancinik']);
  const RANGED_CLASSES=new Set(['okcu','topcu','mancinik']);
  const PRESETS={
    small:{blue:{piyade:5,mizrakli:3,okcu:4,suvari:2,topcu:0,mancinik:0},red:{piyade:5,mizrakli:3,okcu:4,suvari:2,topcu:0,mancinik:0}},
    field:{blue:{piyade:8,mizrakli:6,okcu:6,suvari:4,topcu:1,mancinik:1},red:{piyade:8,mizrakli:6,okcu:6,suvari:4,topcu:1,mancinik:1}},
    siege:{blue:{piyade:8,mizrakli:4,okcu:8,suvari:3,topcu:3,mancinik:2},red:{piyade:10,mizrakli:6,okcu:8,suvari:4,topcu:1,mancinik:2}}
  };

  let A=null,mounted=false,warPhase='prep';
  let prepTeam='blue',deployTeam='blue',pendingClickOrder=null;
  const roster={blue:{...PRESETS.small.blue},red:{...PRESETS.small.red}};
  const rally={blue:null,red:null};
  const units=[],projectiles=[],fxPuffs=[],orderMarkers=[];
  const selectedIds=new Set();
  const buildingHp=new Map();
  const destroyedBuildings=[];
  const ui={};
  let unitSeq=1,warRaf=0,warLast=0,warClock=0,uiAcc=0;
  let stats={blueDead:0,redDead:0,blueDmg:0,redDmg:0};
  let warRoot=null,warUnitsGroup=null,warFxGroup=null,warFlagsGroup=null,waypointGroup=null;
  let ringGeo=null,selRingMat=null,hpBgMat=null,hpBlueMat=null,hpRedMat=null;

  function mk(tag,props={},...kids){
    const el=document.createElement(tag);
    for(const [k,v] of Object.entries(props)){
      if(k==='style'&&typeof v==='object')Object.assign(el.style,v);
      else if(k==='className')el.className=v;
      else if(k==='text')el.textContent=v;
      else if(k in el)el[k]=v;
      else el.setAttribute(k,v);
    }
    if(props.id)ui[props.id]=el;
    kids.forEach(c=>{if(c!=null)el.append(c)});
    return el;
  }

  function buildUI(){
    const dock=A.dockHost,hud=A.hudHost,dlgs=A.dlgHost;
    dock.textContent='';dlgs.textContent='';
    [...hud.children].forEach(c=>{if(c.id!=='modEmptyCard')c.remove()});

    /* Dock kontrolleri */
    const aiSel=mk('select',{id:'warAiStance'},
      mk('option',{value:'attack',text:'Saldırgan',selected:true}),
      mk('option',{value:'defend',text:'Savunma'}),
      mk('option',{value:'hold',text:'Bekle'})
    );
    dock.append(
      mk('button',{id:'warPrepToggleBtn',type:'button',className:'on',text:'⚙ Savaş Hazırlığı'}),
      mk('button',{id:'warDeployBtn',type:'button',text:'📍 Savaş Düzeni Al'}),
      mk('button',{id:'warStartBtn',type:'button',text:'⚔ Savaşı Başlat'}),
      mk('button',{id:'warPauseBtn',type:'button',text:'⏸ Duraklat',hidden:true}),
      mk('button',{id:'warResetBtn',type:'button',text:'🔄 Sıfırla'}),
      mk('span',{className:'sep'}),
      mk('label',{className:'mute',text:'Düşman AI:',style:{fontSize:'12px'}}),
      aiSel,
      mk('button',{id:'warJsonBtn',type:'button',text:'📊 Birim Verileri'})
    );

    /* Skorboard */
    const score=mk('div',{id:'warScore',className:'gGlass'},
      mk('span',{id:'warBlueStat',className:'warTeamTag blue',text:'🔵 Mavi: 0'}),
      mk('div',{id:'warPowerBar'},mk('div',{id:'warBlueFill'}),mk('div',{id:'warRedFill'})),
      mk('span',{id:'warRedStat',className:'warTeamTag red',text:'🔴 Kırmızı: 0'}),
      mk('span',{id:'warPhaseBadge',className:'mute',text:'Hazırlık'})
    );

    /* Savaş Hazırlığı Paneli */
    const prep=mk('div',{id:'warPrepBox',className:'gGlass'},
      mk('div',{className:'warPrepHead'},
        mk('strong',{text:'⚔ Savaş Hazırlığı',style:{fontFamily:'Alegreya,Georgia,serif',fontSize:'16px'}}),
        mk('div',{className:'hsFloorSw'},
          mk('button',{id:'warPrepBlue',type:'button',className:'on',text:'🔵 Bizim Ordu',style:{padding:'2px 8px',fontSize:'12px'}}),
          mk('button',{id:'warPrepRed',type:'button',text:'🔴 Düşman',style:{padding:'2px 8px',fontSize:'12px'}})
        ),
        mk('button',{id:'warPrepClose',type:'button',text:'✕',style:{marginLeft:'auto',padding:'2px 7px',fontSize:'12px'}})
      ),
      mk('div',{className:'warPresets'},
        mk('button',{id:'warPreSmall',type:'button',text:'Küçük Çatışma'}),
        mk('button',{id:'warPreField',type:'button',text:'Meydan Savaşı'}),
        mk('button',{id:'warPreSiege',type:'button',text:'Kale Kuşatması'}),
        mk('button',{id:'warPreClear',type:'button',text:'Temizle'})
      ),
      mk('div',{id:'warUnitList'}),
      mk('div',{id:'warPrepTotals',className:'warTotals'}),
      mk('button',{id:'warPrepDeployGo',type:'button',className:'on',text:'📍 Savaş Düzeni Al (Haritaya Yerleştir)',style:{width:'100%',fontWeight:'600'}})
    );

    /* Yerleştirme Çubuğu */
    const dep=mk('div',{id:'warDeployBar',className:'gGlass',hidden:true},
      mk('div',{className:'hsFloorSw'},
        mk('button',{id:'warDepBlue',type:'button',className:'on',text:'🔵 Mavi Orduyu Yerleştir',style:{padding:'3px 9px',fontSize:'12px'}}),
        mk('button',{id:'warDepRed',type:'button',text:'🔴 Kırmızı Orduyu Yerleştir',style:{padding:'3px 9px',fontSize:'12px'}})
      ),
      mk('span',{id:'warDepHint',className:'mute',text:'Haritada istenilen alana tıkla — ordu savaş düzeninde yerleşir',style:{fontSize:'12px'}}),
      mk('button',{id:'warAutoEnemyBtn',type:'button',text:'⚡ Düşmanı Karşıya Yerleştir',style:{fontSize:'12px'}}),
      mk('button',{id:'warDepDoneBtn',type:'button',text:'✓ Yerleştirmeyi Bitir',style:{fontSize:'12px'}}),
      mk('button',{id:'warDepStartBtn',type:'button',className:'on',text:'⚔ Savaşı Başlat',style:{fontSize:'12px'}})
    );

    /* Sonuç Banner + Komut Çubuğu */
    const banner=mk('div',{id:'warBanner',className:'gGlass',hidden:true});
    const cmd=mk('div',{id:'warCmdBar',className:'gGlass',hidden:true},
      mk('div',{id:'warSelInfo',className:'mute'}),
      mk('div',{className:'warCmdRow'},
        mk('div',{id:'warSquadBtns',className:'warGrp'}),
        mk('span',{className:'sep'}),
        mk('div',{id:'warOrderBtns',className:'warGrp'},
          mk('button',{id:'warCmdMove',type:'button',text:'📍 Yönlendir',title:'Seçili birimleri haritada tıkladığın yere gönder (G veya Sağ Tık)'}),
          mk('button',{id:'warCmdAttack',type:'button',text:'⚔ Saldır',title:'Saldırı emri ver (Z)'}),
          mk('button',{id:'warCmdRetreat',type:'button',text:'🏃 Geri Çekil',title:'Geri çekilme emri ver (X)'}),
          mk('button',{id:'warCmdHold',type:'button',text:'✋ Bekle',title:'Mevziyi koru ve kıpırdama (C)'}),
          mk('button',{id:'warCmdDefend',type:'button',text:'🛡 Savun',title:'Savunma düzeni al (V)'})
        )
      )
    );
    hud.append(score,prep,dep,banner,cmd);

    /* Birim Verileri JSON Diyaloğu */
    const dlg=mk('dialog',{id:'warJsonDlg'},
      mk('div',{className:'wBox'},
        mk('div',{style:{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}},
          mk('strong',{text:'📊 Birim Özellikleri & JSON Verisi',style:{fontFamily:'Alegreya,Georgia,serif',fontSize:'17px'}}),
          mk('button',{id:'warJsonCopy',type:'button',text:'JSON Kopyala',style:{marginLeft:'auto',fontSize:'12px'}})
        ),
        mk('div',{id:'warStatsTable',style:{overflowX:'auto'}}),
        mk('details',{},
          mk('summary',{text:'Ham JSON Verisi',style:{cursor:'pointer',fontSize:'13px',fontWeight:'500'}}),
          mk('pre',{id:'warJsonPre',style:{margin:'6px 0 0',padding:'8px',background:'var(--bg)',border:'1px solid var(--line)',borderRadius:'6px',font:'11.5px/1.35 ui-monospace,monospace',maxHeight:'220px',overflow:'auto'}})
        )
      ),
      mk('div',{className:'dlgFoot'},mk('button',{id:'warJsonShut',type:'button',text:'Kapat'}))
    );
    dlgs.append(dlg);

    [score,prep,dep,banner,cmd].forEach(el=>el.addEventListener('pointerdown',e=>e.stopPropagation()));
    wireUIEvents();
  }

  /* ─── 3D Birim Modelleri ─── */
  function buildUnitMesh(def,team){
    const {THREE,mesh,G}=A;
    const root=new THREE.Group(),body=new THREE.Group();
    root.add(body);
    const tc=team==='blue'?'#2d68c4':'#c43242',tcDk=team==='blue'?'#1f488c':'#8a222e';
    const skin='#e6bc95',steel='#aeb7bf',iron='#3a3f45',wood='#6e4928',horseCol=team==='blue'?'#7d5432':'#4f3622';
    const P=(g,c,x,y,z,sx,sy,sz,par=body)=>mesh(g,c,x,y,z,sx,sy,sz,par);
    let weaponPivot=null;

    if(def.sinif==='piyade'){
      P('box',tcDk,-.09,.15,0,.11,.3,.13);P('box',tcDk,.09,.15,0,.11,.3,.13);
      P('box',tc,0,.46,0,.34,.36,.22);P('ball',skin,0,.76,0,.38,.38,.38);P('dome',steel,0,.84,0,.34,.22,.34);
      P('box',tc,-.22,.48,.12,.06,.34,.26);P('box','#d4a024',-.25,.48,.12,.02,.16,.12);
      weaponPivot=new THREE.Group();weaponPivot.position.set(.2,.48,.08);body.add(weaponPivot);
      P('box',steel,0,.18,.14,.05,.42,.07,weaponPivot).rotation.x=.45;
      P('box','#d4a024',0,.04,.04,.14,.04,.05,weaponPivot);
    }else if(def.sinif==='mizrakli'){
      P('box',tcDk,-.08,.15,0,.1,.3,.12);P('box',tcDk,.08,.15,0,.1,.3,.12);
      P('box',tc,0,.45,0,.32,.34,.2);P('ball',skin,0,.75,0,.36,.36,.36);P('cone',steel,0,.92,0,.32,.2,.32);
      P('cyl',tc,-.2,.46,.1,.22,.06,.22).rotation.z=Math.PI/2;
      weaponPivot=new THREE.Group();weaponPivot.position.set(.19,.46,.08);body.add(weaponPivot);
      P('cyl',wood,0,.32,.22,.045,1.25,.045,weaponPivot).rotation.x=.55;
      P('pyr',steel,0,.84,.58,.08,.22,.08,weaponPivot).rotation.x=.55;
    }else if(def.sinif==='okcu'){
      P('box','#473a2c',-.08,.14,0,.1,.28,.11);P('box','#473a2c',.08,.14,0,.1,.28,.11);
      P('box',tc,0,.43,0,.3,.34,.2);P('ball',skin,0,.72,0,.34,.34,.34);P('dome',tcDk,0,.79,-.02,.32,.24,.34);
      P('cyl',wood,-.08,.48,-.14,.09,.3,.09).rotation.z=.25;
      weaponPivot=new THREE.Group();weaponPivot.position.set(.16,.5,.16);body.add(weaponPivot);
      P('box',wood,0,.14,.06,.04,.24,.05,weaponPivot).rotation.x=.35;
      P('box',wood,0,-.12,.06,.04,.24,.05,weaponPivot).rotation.x=-.35;
      P('cyl','#efe8d8',0,.01,.02,.015,.44,.015,weaponPivot);
    }else if(def.sinif==='suvari'){
      P('box',horseCol,0,.48,0,.38,.34,.78);P('box',tc,0,.5,.02,.42,.22,.52);
      P('box',horseCol,0,.74,.36,.2,.32,.24).rotation.x=.35;P('box',horseCol,0,.84,.5,.16,.16,.24);
      for(const [lx,lz] of [[-.13,.28],[.13,.28],[-.13,-.28],[.13,-.28]])P('box',horseCol,lx,.2,lz,.09,.4,.09);
      P('box',tc,0,.86,-.04,.32,.34,.22);P('ball',skin,0,1.14,-.04,.34,.34,.34);P('dome',steel,0,1.22,-.04,.32,.22,.32);
      P('box',tc,-.2,.86,.06,.06,.3,.24);
      weaponPivot=new THREE.Group();weaponPivot.position.set(.2,.88,.08);body.add(weaponPivot);
      P('box',steel,0,.22,.22,.05,.58,.08,weaponPivot).rotation.x=.65;
    }else if(def.sinif==='topcu'){
      P('box',wood,0,.22,-.04,.46,.16,.72);
      P('cyl',wood,-.28,.2,.06,.38,.08,.38).rotation.z=Math.PI/2;
      P('cyl',wood,.28,.2,.06,.38,.08,.38).rotation.z=Math.PI/2;
      weaponPivot=new THREE.Group();weaponPivot.position.set(0,.4,.04);body.add(weaponPivot);
      P('cyl',iron,0,0,.18,.24,.88,.24,weaponPivot).rotation.x=Math.PI/2-.08;
      P('cyl','#c99a2e',0,.02,.32,.27,.08,.27,weaponPivot).rotation.x=Math.PI/2-.08;
      P('box',tc,-.34,.38,-.24,.24,.32,.18);P('ball',skin,-.34,.64,-.24,.28,.28,.28);P('dome',tcDk,-.34,.72,-.24,.26,.16,.26);
    }else{
      P('box',wood,0,.22,0,.64,.14,.84);
      P('box','#52361f',-.24,.46,.04,.1,.48,.12);P('box','#52361f',.24,.46,.04,.1,.48,.12);P('box','#52361f',0,.68,.04,.58,.1,.12);
      for(const [wx,wz] of [[-.36,.26],[.36,.26],[-.36,-.26],[.36,-.26]])P('cyl','#4a301a',wx,.16,wz,.28,.07,.28).rotation.z=Math.PI/2;
      weaponPivot=new THREE.Group();weaponPivot.position.set(0,.28,.12);body.add(weaponPivot);
      P('box','#825a34',0,.28,-.26,.09,.09,.82,weaponPivot).rotation.x=.55;
      P('box',tc,0,.52,-.56,.26,.12,.26,weaponPivot);
      P('rock','#8a8e91',0,.58,-.56,.22,.22,.22,weaponPivot);
    }

    const selRing=new THREE.Mesh(ringGeo,selRingMat);
    selRing.position.y=.03;
    selRing.scale.setScalar(SIEGE_CLASSES.has(def.sinif)?1.45:def.sinif==='suvari'?1.2:1);
    selRing.visible=false;root.add(selRing);

    const hpY=def.sinif==='suvari'?1.52:SIEGE_CLASSES.has(def.sinif)?1.18:1.14;
    const hpBg=new THREE.Mesh(G.box,hpBgMat);hpBg.position.set(0,hpY,0);hpBg.scale.set(.68,.07,.04);hpBg.visible=false;root.add(hpBg);
    const hpBar=new THREE.Mesh(G.box,team==='blue'?hpBlueMat:hpRedMat);hpBar.position.set(0,hpY,0);hpBar.scale.set(.64,.05,.05);hpBar.visible=false;root.add(hpBar);

    body.scale.setScalar(SIEGE_CLASSES.has(def.sinif)?.92:.78);
    return {root,body,weaponPivot,selRing,hpBg,hpBar};
  }

  function isBridgeCell(ci){
    const o=A.S.o[ci];
    if(!o)return false;
    if(o==='bridge')return true;
    const co=A.customObjById(o);
    return !!(co&&/köprü|kopru|bridge|iskele|geçit|gecit/i.test(co.name||co.id||''));
  }

  function isWalkableWarCell(ci){
    const n=A.getN();
    if(ci==null||ci<0||ci>=n*n)return false;
    if(isBridgeCell(ci))return true;
    return A.S.t[ci]!==0&&A.open(ci);
  }

  function unitGroundY(wx,wz){
    const ci=A.cellAt(wx,wz);
    return A.surfY(wx,wz)+(ci!=null&&A.S.o[ci]==='bridge'?.26:0);
  }

  function hasClearWarLine(sx,sz,tx,tz){
    const d=Math.hypot(tx-sx,tz-sz);
    const steps=Math.max(2,Math.ceil(d/.42));
    let prevCx=-1,prevCz=-1;
    const n=A.getN();
    for(let i=0;i<=steps;i++){
      const t=i/steps,px=sx+(tx-sx)*t,pz=sz+(tz-sz)*t;
      const ci=A.cellAt(px,pz);
      if(!isWalkableWarCell(ci))return false;
      const cx=ci%n,cz=Math.floor(ci/n);
      if(prevCx>=0&&cx!==prevCx&&cz!==prevCz){
        if(!isWalkableWarCell(prevCz*n+cx)||!isWalkableWarCell(cz*n+prevCx))return false;
      }
      prevCx=cx;prevCz=cz;
    }
    return true;
  }

  function findWarPath(sx,sz,tx,tz,maxExp=5000){
    const n=A.getN();
    const sCi=A.cellAt(sx,sz),gCi=A.cellAt(tx,tz);
    if(sCi==null||gCi==null)return null;
    if(sCi===gCi||hasClearWarLine(sx,sz,tx,tz))return [[tx,tz]];
    if(!isWalkableWarCell(gCi))return null;
    const gx=gCi%n,gz=Math.floor(gCi/n);
    const hFn=ci=>{const dx=Math.abs((ci%n)-gx),dz=Math.abs(Math.floor(ci/n)-gz);return dx+dz+(1.414-2)*Math.min(dx,dz)};
    const heap=[],push=(f,ci)=>{
      let i=heap.length;heap.push([f,ci]);
      while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}
    },pop=()=>{
      const top=heap[0],last=heap.pop();
      if(heap.length){
        heap[0]=last;let i=0;
        for(;;){
          const l=i*2+1,r=l+1;let s=i;
          if(l<heap.length&&heap[l][0]<heap[s][0])s=l;
          if(r<heap.length&&heap[r][0]<heap[s][0])s=r;
          if(s===i)break;[heap[i],heap[s]]=[heap[s],heap[i]];i=s;
        }
      }
      return top;
    };
    const gMap=new Map([[sCi,0]]),came=new Map(),closed=new Set();
    push(hFn(sCi),sCi);
    const dirs=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.414],[1,-1,1.414],[-1,1,1.414],[1,1,1.414]];
    let exp=0,found=false;
    while(heap.length&&exp<maxExp){
      const cur=pop()[1];
      if(closed.has(cur))continue;
      if(cur===gCi){found=true;break}
      closed.add(cur);exp++;
      const cx=cur%n,cz=Math.floor(cur/n),cg=gMap.get(cur);
      for(let k=0;k<8;k++){
        const dx=dirs[k][0],dz=dirs[k][1],nx=cx+dx,nz=cz+dz;
        if(nx<0||nz<0||nx>=n||nz>=n)continue;
        const ni=nz*n+nx;
        if(closed.has(ni)||!isWalkableWarCell(ni))continue;
        if(dx&&dz&&(!isWalkableWarCell(cz*n+nx)||!isWalkableWarCell(nz*n+cx)))continue;
        const ng=cg+dirs[k][2];
        const prevG=gMap.get(ni);
        if(prevG===undefined||ng<prevG){
          gMap.set(ni,ng);came.set(ni,cur);push(ng+hFn(ni),ni);
        }
      }
    }
    if(!found)return null;
    const cells=[];
    for(let c=gCi;c!=null&&c!==sCi;c=came.get(c))cells.push(c);
    cells.reverse();
    const pts=[];
    for(let i=0;i<cells.length;i++){
      const c=cells[i];
      if(i===cells.length-1){pts.push([tx,tz]);break}
      const prev=i>0?cells[i-1]:sCi,next=cells[i+1];
      const keep=isBridgeCell(c)||isBridgeCell(prev)||isBridgeCell(next)
        ||((c%n)-(prev%n))!==((next%n)-(c%n))
        ||(Math.floor(c/n)-Math.floor(prev/n))!==(Math.floor(next/n)-Math.floor(c/n));
      if(keep)pts.push(A.pos(c));
    }
    return pts.length?pts:[[tx,tz]];
  }

  function findOpenNear(wx,wz,maxR=6){
    const n=A.getN();
    const cx=A.clamp(Math.floor(wx+n/2),0,n-1),cz=A.clamp(Math.floor(wz+n/2),0,n-1);
    if(isWalkableWarCell(cz*n+cx))return [wx,wz];
    for(let r=1;r<=maxR;r++){
      for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
        if(Math.abs(dx)!==r&&Math.abs(dz)!==r)continue;
        const ux=cx+dx,uz=cz+dz;
        if(ux<0||uz<0||ux>=n||uz>=n)continue;
        if(isWalkableWarCell(uz*n+ux))return A.pos(uz*n+ux);
      }
    }
    return [A.clamp(wx,-n/2+1,n/2-1),A.clamp(wz,-n/2+1,n/2-1)];
  }

  function calcDamage(attDef,targetDef,targetOrder,isBuilding=false){
    const isRanged=RANGED_CLASSES.has(attDef.sinif);
    let armor=isBuilding?(isRanged?2:1):targetDef?(isRanged?(targetDef.zirh?.pierce||0):(targetDef.zirh?.yakin||0)):0;
    if(!isBuilding&&targetOrder==='defend')armor+=1;
    let bonusSum=0;
    for(const b of (attDef.bonus||[])){
      if(isBuilding&&b.hedef==='bina')bonusSum+=b.deger;
      else if(!isBuilding&&targetDef&&(b.hedef===targetDef.sinif||(b.hedef==='kusatma'&&SIEGE_CLASSES.has(targetDef.sinif))))bonusSum+=b.deger;
    }
    return Math.max(1,Math.round(attDef.saldiri-armor+bonusSum));
  }

  function spawnWarBurst(x,y,z,color,count=8,speed=2.8,szBase=.09){
    for(let i=0;i<count;i++){
      const m=new A.THREE.Mesh(A.G.box,A.mat(color));
      m.position.set(x,y,z);m.scale.setScalar(szBase);warFxGroup.add(m);
      const a=Math.random()*Math.PI*2,sp=(.35+Math.random()*.85)*speed;
      fxPuffs.push({mesh:m,vx:Math.cos(a)*sp,vy:1.4+Math.random()*2.5,vz:Math.sin(a)*sp,life:0,max:.38+Math.random()*.3,sz:szBase});
    }
  }

  function spawnOrderRing(x,z,color){
    const m=new A.THREE.Mesh(ringGeo,new A.THREE.MeshBasicMaterial({color,transparent:true,opacity:.85}));
    m.position.set(x,unitGroundY(x,z)+.06,z);warFxGroup.add(m);
    orderMarkers.push({mesh:m,life:0,max:.75});
  }

  function showWaypointMarker(x,z,color){
    if(!waypointGroup)return;
    waypointGroup.clear();
    const g=new A.THREE.Group();
    g.position.set(x,unitGroundY(x,z)+.05,z);
    const hex='#'+color.toString(16).padStart(6,'0');
    const ring=new A.THREE.Mesh(ringGeo,new A.THREE.MeshBasicMaterial({color,transparent:true,opacity:.78}));
    ring.scale.set(1.25,1,1.25);
    g.add(ring);
    A.mesh('cyl',hex,0,.45,0,.04,.9,.04,g);
    A.mesh('cone',hex,0,.95,0,.22,.28,.22,g);
    g.userData.ring=ring;
    waypointGroup.add(g);
  }
  function clearWaypointMarker(){if(waypointGroup)waypointGroup.clear()}

  function assignFormationTargets(targets,wx,wz,order){
    const [cx0,cz0]=findOpenNear(wx,wz,8);
    let sx=0,sz=0;
    targets.forEach(u=>{sx+=u.x;sz+=u.z});
    sx/=targets.length;sz/=targets.length;
    let fx=cx0-sx,fz=cz0-sz;
    const dist=Math.hypot(fx,fz);
    if(dist>.25){fx/=dist;fz/=dist}else{fx=1;fz=0}
    const rx=-fz,rz=fx;
    const hasSiege=targets.some(u=>SIEGE_CLASSES.has(u.def.sinif));
    const spacing=hasSiege?1.45:1.05;
    const perRow=Math.min(8,Math.max(1,Math.ceil(Math.sqrt(targets.length*1.6))));
    const totalRows=Math.ceil(targets.length/perRow);
    targets.forEach((u,idx)=>{
      const row=Math.floor(idx/perRow),col=idx%perRow;
      const inRow=Math.min(perRow,targets.length-row*perRow);
      const lat=(col-(inRow-1)/2)*spacing;
      const dep=((totalRows-1)/2-row)*spacing;
      const gx=cx0+fx*dep+rx*lat,gz=cz0+fz*dep+rz*lat;
      const [dx,dz]=targets.length===1?[cx0,cz0]:findOpenNear(gx,gz,4);
      u.targetPt=[dx,dz];
      u.path=findWarPath(u.x,u.z,dx,dz);
      u.chasePath=null;u.repathCd=0;u.moveStuck=0;
      if(order==='move'||order==='defend'){u.homeX=dx;u.homeZ=dz}
    });
    return [cx0,cz0];
  }

  function rebuildFlags(){
    warFlagsGroup.clear();
    for(const team of ['blue','red']){
      const r=rally[team];if(!r)continue;
      const g=new A.THREE.Group();
      g.position.set(r[0],A.surfY(r[0],r[1]),r[1]);
      A.mesh('cyl','#4a321e',0,.75,0,.06,1.5,.06,g);
      A.mesh('box',team==='blue'?'#2d68c4':'#c43242',.28,1.25,0,.52,.32,.04,g);
      warFlagsGroup.add(g);
    }
  }

  function clearTeamUnits(team){
    for(let i=units.length-1;i>=0;i--){
      if(units[i].team===team){
        selectedIds.delete(units[i].id);
        warUnitsGroup.remove(units[i].rig.root);
        units.splice(i,1);
      }
    }
  }

  function deployArmyAt(team,wx,wz){
    const counts=roster[team];
    const total=Object.values(counts).reduce((a,b)=>a+(b||0),0);
    if(!total){A.notify(`${team==='blue'?'Mavi':'Kırmızı'} orduda hiç asker seçilmedi!`);return 0}
    clearTeamUnits(team);
    rally[team]=[wx,wz];
    rebuildFlags();
    const other=rally[team==='blue'?'red':'blue'];
    let fx=team==='blue'?1:-1,fz=0;
    if(other){const dx=other[0]-wx,dz=other[1]-wz,d=Math.hypot(dx,dz);if(d>.5){fx=dx/d;fz=dz/d}}
    const rx=-fz,rz=fx,facingYaw=Math.atan2(fx,fz);
    let spawned=0;

    const placeOne=(id,tx,tz)=>{
      const def=UNIT_BY_ID.get(id);if(!def)return;
      const [px,pz]=findOpenNear(tx,tz,5);
      const py=unitGroundY(px,pz);
      const rig=buildUnitMesh(def,team);
      rig.root.position.set(px,py,pz);rig.body.rotation.y=facingYaw;
      warUnitsGroup.add(rig.root);
      units.push({
        id:'wu_'+(unitSeq++),team,def,hp:def.can,maxHp:def.can,
        x:px,y:py,z:pz,homeX:px,homeZ:pz,yaw:facingYaw,
        order:team==='blue'?'defend':(ui.warAiStance?.value||'attack'),
        targetPt:null,path:null,chasePath:null,repathCd:0,targetUnitId:null,targetBuildingCell:null,moveStuck:0,
        cd:Math.random()*.35,swingT:0,bobPhase:Math.random()*Math.PI*2,dead:false,rig
      });
      spawned++;
    };

    [{ids:['mizrakli','piyade'],depth:1.6,spacing:1.05},{ids:['okcu'],depth:0,spacing:1.05},{ids:['topcu','mancinik'],depth:-1.8,spacing:1.65}].forEach(row=>{
      const list=[];row.ids.forEach(id=>{for(let k=0;k<(counts[id]||0);k++)list.push(id)});
      if(!list.length)return;
      const perLine=Math.min(10,Math.max(4,Math.ceil(Math.sqrt(list.length*2.2))));
      list.forEach((id,idx)=>{
        const rIdx=Math.floor(idx/perLine),col=idx%perLine,inRow=Math.min(perLine,list.length-rIdx*perLine);
        const lat=(col-(inRow-1)/2)*row.spacing,dep=row.depth-rIdx*1.05;
        placeOne(id,wx+fx*dep+rx*lat,wz+fz*dep+rz*lat);
      });
    });
    for(let k=0;k<(counts.suvari||0);k++){
      const side=(k%2===0)?1:-1,rank=Math.floor(k/2);
      const lat=side*(3.8+(rank%3)*1.15),dep=.6-Math.floor(rank/3)*1.25;
      placeOne('suvari',wx+fx*dep+rx*lat,wz+fz*dep+rz*lat);
    }
    if(other){
      units.forEach(u=>{if(u.team!==team){u.yaw=Math.atan2(wx-u.x,wz-u.z);u.rig.body.rotation.y=u.yaw}});
    }
    spawnOrderRing(wx,wz,team==='blue'?0x3478e6:0xd93b4b);
    if(team==='blue')selectBlueSquad('all');
    syncWarUI();A.draw();
    return spawned;
  }

  function autoPlaceEnemyOpposite(){
    const n=A.getN(),b=rally.blue;
    let ex=12,ez=0;
    if(b){ex=A.clamp(b[0]+(b[0]>0?-14:14),-n/2+5,n/2-5);ez=A.clamp(b[1],-n/2+5,n/2-5)}
    const [fx,fz]=findOpenNear(ex,ez,8);
    const cnt=deployArmyAt('red',fx,fz);
    if(cnt){
      if(warPhase==='deploy'&&units.some(u=>!u.dead&&u.team==='blue')){
        warPhase='ready';
        A.notify(`🔴 Düşman (${cnt} birim) yerleşti! Birimleri seçip haritada istediğin yere yönlendirebilir veya ⚔ Savaşı Başlat'a basabilirsin.`);
        syncWarUI();
      }else A.notify(`🔴 Düşman ordusu (${cnt} birim) karşı cepheye konuşlandı!`);
    }
    return cnt;
  }

  function syncSelectionVisuals(){
    units.forEach(u=>{u.rig.selRing.visible=!u.dead&&selectedIds.has(u.id)});
    syncWarCmdBar();
  }
  function selectBlueSquad(cls){
    selectedIds.clear();
    units.forEach(u=>{if(!u.dead&&u.team==='blue'&&(cls==='all'||u.def.sinif===cls))selectedIds.add(u.id)});
    pendingClickOrder=null;syncSelectionVisuals();A.draw();
  }
  function selectSingleUnit(u,additive=false){
    if(!additive)selectedIds.clear();
    if(u&&!u.dead&&u.team==='blue'){
      if(additive&&selectedIds.has(u.id))selectedIds.delete(u.id);
      else selectedIds.add(u.id);
    }
    pendingClickOrder=null;syncSelectionVisuals();A.draw();
  }

  function issueOrder(order,opts={}){
    let targets=units.filter(u=>!u.dead&&u.team==='blue'&&selectedIds.has(u.id));
    if(!targets.length){selectBlueSquad('all');targets=units.filter(u=>!u.dead&&u.team==='blue'&&selectedIds.has(u.id))}
    if(!targets.length){A.notify('Komut verilecek Mavi birlik yok');return false}
    let markerPt=null;
    const isPointMove=!!(opts.pt&&!opts.targetUnitId&&opts.targetBuildingCell==null);
    if(isPointMove){
      markerPt=assignFormationTargets(targets,opts.pt[0],opts.pt[1],order);
    }
    targets.forEach(u=>{
      u.order=order;
      u.moveStuck=0;
      u.targetUnitId=opts.targetUnitId||null;
      u.targetBuildingCell=opts.targetBuildingCell!=null?opts.targetBuildingCell:null;
      if(isPointMove){
        /* assignFormationTargets zaten her birime ayrı düzenli hedef nokta ve rota atadı */
      }else if(opts.pt){
        u.targetPt=[opts.pt[0],opts.pt[1]];
        u.path=findWarPath(u.x,u.z,opts.pt[0],opts.pt[1]);
        u.chasePath=null;u.repathCd=0;
        if(order==='defend'||order==='move'){u.homeX=opts.pt[0];u.homeZ=opts.pt[1]}
      }else if(order==='retreat'){
        u.targetPt=rally.blue?[rally.blue[0],rally.blue[1]]:[u.homeX,u.homeZ];
        u.path=findWarPath(u.x,u.z,u.targetPt[0],u.targetPt[1]);
        u.chasePath=null;u.repathCd=0;
      }else if(order==='defend'){
        u.homeX=u.x;u.homeZ=u.z;u.targetPt=null;u.path=null;u.chasePath=null;
      }else{
        u.targetPt=null;u.path=null;u.chasePath=null;
      }
    });
    if(opts.pt){
      const px=markerPt?markerPt[0]:opts.pt[0],pz=markerPt?markerPt[1]:opts.pt[1];
      const col=order==='move'?0x48c774:order==='attack'?0xee4455:order==='defend'?0x3c91ff:0xffcc33;
      spawnOrderRing(px,pz,col);
      if(isPointMove)showWaypointMarker(px,pz,col);
      else clearWaypointMarker();
    }else if(order==='hold'||order==='defend'){
      clearWaypointMarker();
    }
    pendingClickOrder=null;
    A.notify(`${ORDER_LABEL[order]||order} → ${targets.length} birim`);
    syncWarCmdBar();
    return true;
  }

  function isSiegeableBuildingCell(ci){
    const n=A.getN();
    if(ci==null||ci<0||ci>=n*n||!A.S.o[ci])return false;
    const anc=A.footprintAnchor(ci),ao=A.S.o[anc];
    return ao==='house'||ao==='tower'||ao==='port'||ao==='camp'||!!A.houseById(ao)||!!A.customObjById(ao);
  }
  function getOrCreateBuildingTarget(ci){
    const anc=A.footprintAnchor(ci);
    if(buildingHp.has(anc))return buildingHp.get(anc);
    const ao=A.S.o[anc],hs=A.houseById(ao),fp=hs?(hs.footprint||1):1;
    const maxHp=fp>=5?1400:fp>=3?900:fp>=2?550:ao==='tower'?450:280;
    const cells=fp>1?(A.footprintCells(anc,fp)||[anc]):[anc];
    const [bx,bz]=A.pos(anc);
    const rec={cell:anc,hp:maxHp,maxHp,x:bx+(fp===2?.5:0),z:bz+(fp===2?.5:0),origObj:ao,origRot:A.S.or?.[anc],cells,destroyed:false};
    buildingHp.set(anc,rec);
    return rec;
  }
  function damageBuilding(rec,dmg){
    if(!rec||rec.destroyed)return;
    rec.hp=Math.max(0,rec.hp-dmg);
    spawnWarBurst(rec.x,A.surfY(rec.x,rec.z)+.9,rec.z,'#c9b89c',6,2.4,.1);
    if(rec.hp<=0){
      rec.destroyed=true;
      destroyedBuildings.push({cell:rec.cell,origObj:rec.origObj,origRot:rec.origRot,cells:rec.cells});
      rec.cells.forEach(c=>{delete A.S.o[c];if(A.S.or)delete A.S.or[c];A.mark(c)});
      A.refresh();
      spawnWarBurst(rec.x,A.surfY(rec.x,rec.z)+1.1,rec.z,'#8c7a62',22,4.2,.16);
      A.notify('💥 Bir bina kuşatma altında yıkıldı!');
    }
  }
  function restoreDestroyedBuildings(){
    if(!destroyedBuildings.length){buildingHp.clear();return}
    while(destroyedBuildings.length){
      const b=destroyedBuildings.pop();
      b.cells.forEach(c=>{A.S.o[c]=c===b.cell?b.origObj:('@:'+b.cell);A.mark(c)});
      if(b.origRot!=null){A.S.or=A.S.or||{};A.S.or[b.cell]=b.origRot}
    }
    buildingHp.clear();A.refresh();
  }

  function fireProjectile(att,tx,ty,tz,targetUnit,targetBld){
    const def=att.def,acc=def.isabet!=null?def.isabet:1,hitRoll=Math.random()<=acc;
    let aimX=tx,aimZ=tz;
    if(!hitRoll){
      const scatter=def.sinif==='mancinik'?1.4:def.sinif==='topcu'?.85:.65,a=Math.random()*Math.PI*2;
      aimX+=Math.cos(a)*scatter;aimZ+=Math.sin(a)*scatter;
    }
    const sx=att.x,sy=att.y+(def.sinif==='topcu'?.52:def.sinif==='mancinik'?.85:.68),sz=att.z;
    const dx=aimX-sx,dz=aimZ-sz,distH=Math.max(.4,Math.hypot(dx,dz));
    const speed=Math.max(2,def.mermi_hizi||7),flightT=distH/speed;
    const arcH=def.sinif==='mancinik'?Math.min(5.2,distH*.48+1.4):def.sinif==='okcu'?Math.min(2.2,distH*.18+.4):Math.min(1.1,distH*.07+.15);
    const g=new A.THREE.Group();
    if(def.sinif==='okcu'){
      A.mesh('cyl','#7a5230',0,0,0,.03,.52,.03,g).rotation.x=Math.PI/2;
      A.mesh('cone','#cfd6db',0,0,.28,.06,.12,.06,g).rotation.x=Math.PI/2;
    }else if(def.sinif==='topcu'){
      A.mesh('ball','#232629',0,0,0,.26,.26,.26,g);
      spawnWarBurst(sx,sy,sz,'#ff9424',5,2.0,.08);
    }else A.mesh('rock','#8a8e91',0,0,0,.42,.42,.42,g);
    g.position.set(sx,sy,sz);g.rotation.y=Math.atan2(dx,dz);warFxGroup.add(g);
    projectiles.push({mesh:g,att,team:att.team,def,sx,sy,sz,ex:aimX,ey:ty+.35,ez:aimZ,t:0,dur:flightT,arcH,hitRoll,targetUnit,targetBld});
  }

  function applyDamageToUnit(att,victim,dmg){
    if(!victim||victim.dead)return;
    victim.hp=Math.max(0,victim.hp-dmg);
    if(att.team==='blue')stats.blueDmg+=dmg;else stats.redDmg+=dmg;
    const ratio=victim.hp/victim.maxHp;
    victim.rig.hpBg.visible=true;victim.rig.hpBar.visible=true;
    victim.rig.hpBar.scale.x=Math.max(.02,.64*ratio);victim.rig.hpBar.position.x=-.32*(1-ratio);
    spawnWarBurst(victim.x,victim.y+.5,victim.z,'#d93848',4,1.8,.06);
    if(victim.hp<=0){
      victim.dead=true;selectedIds.delete(victim.id);
      warUnitsGroup.remove(victim.rig.root);
      if(victim.team==='blue')stats.blueDead++;else stats.redDead++;
      spawnWarBurst(victim.x,victim.y+.35,victim.z,victim.team==='blue'?'#3478e6':'#d93b4b',10,2.6,.09);
    }
  }

  function resolveProjectileImpact(p){
    const splash=p.def.alan_hasari_yaricap||0;
    if(splash>0){
      const friendlyFire=p.def.sinif==='mancinik';
      spawnWarBurst(p.ex,p.ey,p.ez,p.def.sinif==='topcu'?'#ff8c24':'#b5aa96',p.def.sinif==='mancinik'?14:10,3.4,.12);
      for(let i=0;i<units.length;i++){
        const u=units[i];
        if(u.dead||(!friendlyFire&&u.team===p.team))continue;
        const d=Math.hypot(u.x-p.ex,u.z-p.ez);
        if(d<=splash+.35){
          const falloff=A.clamp(1-(d/(splash+.45))*.45,.55,1);
          applyDamageToUnit(p.att,u,Math.max(1,Math.round(calcDamage(p.def,u.def,u.order,false)*falloff)));
        }
      }
      if(p.targetBld&&!p.targetBld.destroyed&&Math.hypot(p.targetBld.x-p.ex,p.targetBld.z-p.ez)<=splash+1.4){
        damageBuilding(p.targetBld,calcDamage(p.def,null,'',true));
      }
      return;
    }
    if(p.targetBld&&!p.targetBld.destroyed&&p.hitRoll){damageBuilding(p.targetBld,calcDamage(p.def,null,'',true));return}
    if(p.hitRoll&&p.targetUnit&&!p.targetUnit.dead&&Math.hypot(p.targetUnit.x-p.ex,p.targetUnit.z-p.ez)<1.4){
      applyDamageToUnit(p.att,p.targetUnit,calcDamage(p.def,p.targetUnit.def,p.targetUnit.order,false));
    }else spawnWarBurst(p.ex,A.surfY(p.ex,p.ez)+.08,p.ez,'#c9bfa8',3,1.2,.05);
  }

  function findBestEnemy(u,maxDist){
    const minR=u.def.min_menzil||0;
    let best=null,bestScore=1e9;
    for(let i=0;i<units.length;i++){
      const o=units[i];if(o.dead||o.team===u.team)continue;
      const d=Math.hypot(o.x-u.x,o.z-u.z);if(d>maxDist)continue;
      let score=d;
      if((u.def.bonus||[]).some(b=>b.hedef===o.def.sinif||(b.hedef==='kusatma'&&SIEGE_CLASSES.has(o.def.sinif))))score-=2.8;
      if(minR>0&&d<minR)score+=12;
      if(score<bestScore){bestScore=score;best=o}
    }
    return best;
  }

  function moveUnitToward(u,tx,tz,dt){
    const dx=tx-u.x,dz=tz-u.z,d=Math.hypot(dx,dz);
    if(d<.16)return false;
    const stepD=Math.min(d,u.def.hiz*2.2*dt);
    const fx=u.x+(dx/d)*stepD,fz=u.z+(dz/d)*stepD;
    const curCi=A.cellAt(u.x,u.z),fwdCi=A.cellAt(fx,fz);
    const onBridge=(curCi!=null&&isBridgeCell(curCi))||(fwdCi!=null&&isBridgeCell(fwdCi));
    let nx=fx,nz=fz;
    for(let j=0;j<units.length;j++){
      const o=units[j];if(o===u||o.dead)continue;
      const sx=nx-o.x,sz=nz-o.z,sd=Math.hypot(sx,sz);
      const baseSep=(SIEGE_CLASSES.has(u.def.sinif)||SIEGE_CLASSES.has(o.def.sinif))?.95:.56;
      const minSep=onBridge?Math.min(baseSep,.36):baseSep;
      if(sd>.001&&sd<minSep){const push=(minSep-sd)*(onBridge?.14:.35);nx+=(sx/sd)*push;nz+=(sz/sd)*push}
    }
    const applyPos=(px,pz)=>{
      u.x=px;u.z=pz;u.y=unitGroundY(px,pz);u.yaw=Math.atan2(dx,dz);
      u.bobPhase+=dt*9.5*u.def.hiz;
      u.rig.root.position.set(u.x,u.y,u.z);u.rig.body.rotation.y=u.yaw;
      u.rig.body.position.y=Math.abs(Math.sin(u.bobPhase))*(u.def.sinif==='suvari'?.09:.055);
      return true;
    };
    if(isWalkableWarCell(A.cellAt(nx,nz)))return applyPos(nx,nz);
    if(isWalkableWarCell(fwdCi))return applyPos(fx,fz);
    if(isWalkableWarCell(A.cellAt(fx,u.z)))return applyPos(fx,u.z);
    if(isWalkableWarCell(A.cellAt(u.x,fz)))return applyPos(u.x,fz);
    return false;
  }

  function moveUnitNav(u,tx,tz,dt){
    u.repathCd=Math.max(0,(u.repathCd||0)-dt);
    if(u.chasePath&&u.chasePath.length){
      const end=u.chasePath[u.chasePath.length-1];
      if(Math.hypot(end[0]-tx,end[1]-tz)>2.5&&u.repathCd<=0){
        u.chasePath=findWarPath(u.x,u.z,tx,tz);
        u.repathCd=.75;
      }
    }
    if(u.chasePath&&u.chasePath.length){
      while(u.chasePath.length>1&&Math.hypot(u.chasePath[0][0]-u.x,u.chasePath[0][1]-u.z)<=.42)u.chasePath.shift();
      const wp=u.chasePath[0];
      if(moveUnitToward(u,wp[0],wp[1],dt))return true;
      if(u.repathCd<=0){u.chasePath=findWarPath(u.x,u.z,tx,tz);u.repathCd=.75}
      return false;
    }
    if(moveUnitToward(u,tx,tz,dt))return true;
    if(u.repathCd<=0){
      u.chasePath=findWarPath(u.x,u.z,tx,tz);
      u.repathCd=.75;
      if(u.chasePath&&u.chasePath.length)return moveUnitToward(u,u.chasePath[0][0],u.chasePath[0][1],dt);
    }
    return false;
  }

  function stepMarchToPoint(u,tx,tz,dt,arriveDist=.45){
    const dFinal=Math.hypot(tx-u.x,tz-u.z);
    if(dFinal<=arriveDist){
      u.homeX=u.x;u.homeZ=u.z;u.targetPt=null;u.path=null;u.moveStuck=0;
      u.rig.body.position.y=0;
      if(u.order==='move'||u.order==='retreat')u.order='defend';
      return false;
    }
    u.repathCd=Math.max(0,(u.repathCd||0)-dt);
    if((!u.path||!u.path.length)&&!hasClearWarLine(u.x,u.z,tx,tz)&&u.repathCd<=0){
      u.path=findWarPath(u.x,u.z,tx,tz);
      u.repathCd=.8;
    }
    let goalX=tx,goalZ=tz;
    if(u.path&&u.path.length){
      while(u.path.length>1&&Math.hypot(u.path[0][0]-u.x,u.path[0][1]-u.z)<=.42)u.path.shift();
      goalX=u.path[0][0];goalZ=u.path[0][1];
    }
    const moved=moveUnitToward(u,goalX,goalZ,dt);
    if(moved){u.moveStuck=0;return true}
    if(u.repathCd<=0){
      u.path=findWarPath(u.x,u.z,tx,tz);
      u.repathCd=.8;
      if(u.path&&u.path.length&&moveUnitToward(u,u.path[0][0],u.path[0][1],dt)){u.moveStuck=0;return true}
    }
    u.moveStuck=(u.moveStuck||0)+dt;
    if(u.moveStuck>1.6){
      u.homeX=u.x;u.homeZ=u.z;u.targetPt=null;u.path=null;u.moveStuck=0;
      u.rig.body.position.y=0;
      if(u.order==='move'||u.order==='retreat')u.order='defend';
      return false;
    }
    return true;
  }

  function stepWar(dt){
    warClock+=dt;
    A.stepWaterFlow(dt);
    const wTex=A.getWaterBumpTex();
    if(A.getRenderMode()==='rich'&&wTex){wTex.offset.x=(wTex.offset.x+dt*.039)%1;wTex.offset.y=(wTex.offset.y+dt*.024)%1}

    let anyBlueMarching=false;

    if(warPhase==='battle'){
      let blueAlive=0,redAlive=0;
      for(let i=0;i<units.length;i++){
        const u=units[i];if(u.dead)continue;
        if(u.team==='blue')blueAlive++;else redAlive++;
        u.cd=Math.max(0,u.cd-dt);
        if(u.swingT>0){u.swingT=Math.max(0,u.swingT-dt*4.5);if(u.rig.weaponPivot)u.rig.weaponPivot.rotation.x=-Math.sin(u.swingT*Math.PI)*1.15}
        else if(u.rig.weaponPivot&&u.rig.weaponPivot.rotation.x!==0)u.rig.weaponPivot.rotation.x=0;

        const isRanged=RANGED_CLASSES.has(u.def.sinif),atkRange=isRanged?(u.def.menzil||5):1.18,minRange=u.def.min_menzil||0;
        if(u.order==='move'&&u.targetPt){
          const marching=stepMarchToPoint(u,u.targetPt[0],u.targetPt[1],dt,.45);
          if(marching&&u.team==='blue')anyBlueMarching=true;
          continue;
        }
        if(u.order==='retreat'){
          const rx=u.targetPt?u.targetPt[0]:(rally[u.team]?rally[u.team][0]:u.homeX);
          const rz=u.targetPt?u.targetPt[1]:(rally[u.team]?rally[u.team][1]:u.homeZ);
          const marching=stepMarchToPoint(u,rx,rz,dt,.7);
          if(marching&&u.team==='blue')anyBlueMarching=true;
          continue;
        }
        let bldTarget=u.targetBuildingCell!=null?buildingHp.get(u.targetBuildingCell):null;
        if(bldTarget&&bldTarget.destroyed){u.targetBuildingCell=null;bldTarget=null}
        let foe=u.targetUnitId?units.find(x=>x.id===u.targetUnitId&&!x.dead):null;
        if(!foe){
          const scanR=u.order==='hold'?atkRange:((u.order==='defend'||(u.order==='attack'&&u.targetPt))?Math.max(u.def.gorus+2,atkRange+1):999);
          foe=findBestEnemy(u,scanR);
        }
        if(bldTarget&&(!foe||u.order==='attack')){
          const bd=Math.hypot(bldTarget.x-u.x,bldTarget.z-u.z);
          if(bd<=atkRange+1.2&&bd>=minRange){
            u.yaw=Math.atan2(bldTarget.x-u.x,bldTarget.z-u.z);u.rig.body.rotation.y=u.yaw;
            if(u.cd<=0){
              u.cd=u.def.saldiri_hizi;u.swingT=1;
              if(isRanged)fireProjectile(u,bldTarget.x,A.surfY(bldTarget.x,bldTarget.z)+.5,bldTarget.z,null,bldTarget);
              else damageBuilding(bldTarget,calcDamage(u.def,null,'',true));
            }
          }else if(u.order!=='hold')moveUnitNav(u,bldTarget.x,bldTarget.z,dt);
          continue;
        }
        if(foe){
          const d=Math.hypot(foe.x-u.x,foe.z-u.z);
          if(d<=atkRange&&d>=minRange){
            u.yaw=Math.atan2(foe.x-u.x,foe.z-u.z);u.rig.body.rotation.y=u.yaw;u.rig.body.position.y=0;
            if(u.cd<=0){
              u.cd=u.def.saldiri_hizi;u.swingT=1;
              if(isRanged)fireProjectile(u,foe.x,foe.y,foe.z,foe,null);
              else applyDamageToUnit(u,foe,calcDamage(u.def,foe.def,foe.order,false));
            }
          }else if(d<minRange&&u.order!=='hold'){
            const ang=Math.atan2(u.z-foe.z,u.x-foe.x);
            moveUnitToward(u,u.x+Math.cos(ang)*2,u.z+Math.sin(ang)*2,dt);
          }else if(u.order==='attack')moveUnitNav(u,foe.x,foe.z,dt);
          else if(u.order==='defend'){
            if(Math.hypot(u.x-u.homeX,u.z-u.homeZ)<Math.max(4,u.def.gorus))moveUnitNav(u,foe.x,foe.z,dt);
            else moveUnitNav(u,u.homeX,u.homeZ,dt);
          }
        }else if(u.order==='attack'&&u.targetPt){
          const marching=stepMarchToPoint(u,u.targetPt[0],u.targetPt[1],dt,.8);
          if(marching&&u.team==='blue')anyBlueMarching=true;
        }else if(u.order==='defend'&&u.targetPt){
          const marching=stepMarchToPoint(u,u.targetPt[0],u.targetPt[1],dt,.5);
          if(marching&&u.team==='blue')anyBlueMarching=true;
        }else if(u.order==='defend'&&Math.hypot(u.homeX-u.x,u.homeZ-u.z)>.6){
          moveUnitNav(u,u.homeX,u.homeZ,dt);
        }
      }
      if(units.length&&(blueAlive===0||redAlive===0)){warPhase='ended';showBattleResult(blueAlive>0?'blue':'red')}
    }else if(warPhase!=='paused'){
      /* Savaş başlamadan önce veya bittikten sonra da birimler haritada yönlendirilebilsin */
      for(let i=0;i<units.length;i++){
        const u=units[i];if(u.dead||!u.targetPt)continue;
        if(u.order==='move'||u.order==='retreat'||u.order==='defend'||u.order==='attack'){
          const marching=stepMarchToPoint(u,u.targetPt[0],u.targetPt[1],dt,.42);
          if(marching&&u.team==='blue')anyBlueMarching=true;
        }
      }
    }

    if(waypointGroup&&waypointGroup.children.length){
      if(!anyBlueMarching&&warPhase!=='paused')clearWaypointMarker();
      else{
        const g=waypointGroup.children[0];
        if(g){
          g.position.y=unitGroundY(g.position.x,g.position.z)+.06+Math.sin(warClock*5)*.08;
          if(g.userData.ring){const s=1.15+Math.sin(warClock*4)*.15;g.userData.ring.scale.set(s,1,s)}
        }
      }
    }

    for(let i=projectiles.length-1;i>=0;i--){
      const p=projectiles[i];p.t+=dt;
      const u=A.clamp(p.t/p.dur,0,1);
      p.mesh.position.set(p.sx+(p.ex-p.sx)*u,p.sy+(p.ey-p.sy)*u+Math.sin(u*Math.PI)*p.arcH,p.sz+(p.ez-p.sz)*u);
      if(p.def.sinif==='mancinik'){p.mesh.rotation.x+=dt*6;p.mesh.rotation.z+=dt*4}
      if(u>=1){warFxGroup.remove(p.mesh);projectiles.splice(i,1);resolveProjectileImpact(p)}
    }
    for(let i=fxPuffs.length-1;i>=0;i--){
      const f=fxPuffs[i];f.life+=dt;
      if(f.life>=f.max){warFxGroup.remove(f.mesh);fxPuffs.splice(i,1);continue}
      f.vy-=8.2*dt;f.mesh.position.x+=f.vx*dt;f.mesh.position.y+=f.vy*dt;f.mesh.position.z+=f.vz*dt;
      f.mesh.scale.setScalar(Math.max(.01,f.sz*(1-f.life/f.max)));
    }
    for(let i=orderMarkers.length-1;i>=0;i--){
      const o=orderMarkers[i];o.life+=dt;
      if(o.life>=o.max){warFxGroup.remove(o.mesh);if(o.mesh.material?.dispose)o.mesh.material.dispose();orderMarkers.splice(i,1);continue}
      const s=1+(o.life/o.max)*2.2;o.mesh.scale.set(s,1,s);
      if(o.mesh.material)o.mesh.material.opacity=.85*(1-o.life/o.max);
    }

    uiAcc+=dt;if(uiAcc>=.18){uiAcc=0;syncScoreboard()}
    if(A.R)A.R.render(A.scene,A.cam);
  }

  function startWarLoop(){
    if(warRaf||!A.R||!mounted)return;
    warLast=performance.now();
    const loop=now=>{
      if(!mounted){warRaf=0;return}
      warRaf=requestAnimationFrame(loop);
      if(document.hidden){warLast=now;return}
      const dt=Math.min(.05,Math.max(0,(now-warLast)/1000));warLast=now;
      stepWar(dt);
    };
    warRaf=requestAnimationFrame(loop);
  }
  function stopWarLoop(){if(warRaf){cancelAnimationFrame(warRaf);warRaf=0}}

  function pickUnitAtScreen(clientX,clientY,teamFilter=null){
    if(!A.R||!units.length)return null;
    const r=A.view.getBoundingClientRect(),mx=clientX-r.left,my=clientY-r.top;
    let best=null,bestD=28;
    for(let i=0;i<units.length;i++){
      const u=units[i];if(u.dead||(teamFilter&&u.team!==teamFilter))continue;
      const v=new A.THREE.Vector3(u.x,u.y+.5,u.z).project(A.cam);
      if(v.z>=1)continue;
      const sx=(v.x+1)/2*r.width,sy=(1-v.y)/2*r.height,d=Math.hypot(sx-mx,sy-my);
      if(d<bestD){bestD=d;best=u}
    }
    return best;
  }

  function renderPrepPanel(){
    const list=ui.warUnitList,totEl=ui.warPrepTotals;if(!list||!totEl)return;
    const counts=roster[prepTeam];list.textContent='';
    let sumU=0,sumPop=0,f=0,w=0,g=0,st=0;
    WAR_UNITS_DATA.birimler.forEach(u=>{
      const cnt=counts[u.id]||0;
      sumU+=cnt;sumPop+=cnt*u.nufus;
      f+=cnt*(u.maliyet?.yemek||0);w+=cnt*(u.maliyet?.odun||0);g+=cnt*(u.maliyet?.altin||0);st+=cnt*(u.maliyet?.tas||0);
      const bonusTxt=(u.bonus||[]).map(b=>`${b.hedef}+${b.deger}`).join(', ')||'Yok';
      const extraTxt=[u.menzil?`Menzil: ${u.min_menzil?u.min_menzil+'–':''}${u.menzil}`:'Yakın',u.isabet!=null?`İsabet: %${Math.round(u.isabet*100)}`:'',u.alan_hasari_yaricap?`Alan: ${u.alan_hasari_yaricap}`:''].filter(Boolean).join(' · ');
      const sub=mk('button',{type:'button',text:'−'});sub.onclick=()=>{counts[u.id]=Math.max(0,(counts[u.id]||0)-1);renderPrepPanel()};
      const add=mk('button',{type:'button',text:'+'});add.onclick=()=>{counts[u.id]=Math.min(40,(counts[u.id]||0)+1);renderPrepPanel()};
      const add5=mk('button',{type:'button',text:'+5'});add5.onclick=()=>{counts[u.id]=Math.min(40,(counts[u.id]||0)+5);renderPrepPanel()};
      const row=mk('div',{className:'warUnitRow',title:`${u.isim} (Çağ ${u.cag} · ${BUILDING_LABEL[u.uretim_binasi]||u.uretim_binasi})\nCan: ${u.can} · Saldırı: ${u.saldiri} · Zırh: ${u.zirh.yakin}/${u.zirh.pierce}\n${extraTxt}\nBonus: ${bonusTxt}`},
        mk('div',{className:'warUnitMeta'},
          mk('b',{text:`${UNIT_ICON[u.sinif]||''} ${u.isim} (Çağ ${u.cag})`}),
          mk('small',{text:`❤${u.can} ⚔${u.saldiri} 🛡${u.zirh.yakin}/${u.zirh.pierce} · ${extraTxt} · Nüfus:${u.nufus}`})
        ),
        mk('div',{className:'warStepper'},sub,mk('span',{text:String(cnt)}),add,add5)
      );
      list.appendChild(row);
    });
    totEl.textContent=`Birim: ${sumU} · Nüfus: ${sumPop} | 🌾${f} · 🪵${w} · 🪙${g}${st?' · 🪨'+st:''}`;
    ui.warPrepBlue?.classList.toggle('on',prepTeam==='blue');
    ui.warPrepRed?.classList.toggle('on',prepTeam==='red');
  }

  function syncScoreboard(){
    let bCnt=0,rCnt=0,bHp=0,rHp=0;
    for(const u of units){if(u.dead)continue;if(u.team==='blue'){bCnt++;bHp+=u.hp}else{rCnt++;rHp+=u.hp}}
    if(ui.warBlueStat)ui.warBlueStat.textContent=`🔵 Mavi: ${bCnt}`;
    if(ui.warRedStat)ui.warRedStat.textContent=`🔴 Kırmızı: ${rCnt}`;
    const bPct=(bHp+rHp)>0?Math.round((bHp/(bHp+rHp))*100):50;
    if(ui.warBlueFill)ui.warBlueFill.style.width=bPct+'%';
    if(ui.warRedFill)ui.warRedFill.style.width=(100-bPct)+'%';
    if(ui.warPhaseBadge)ui.warPhaseBadge.textContent={prep:'Hazırlık',deploy:'📍 Savaş Düzeni',ready:'✓ Düzen Hazır',battle:'⚔ Savaş Sürüyor',paused:'⏸ Duraklatıldı',ended:'🏁 Savaş Bitti'}[warPhase]||'';
  }

  function syncWarCmdBar(){
    const bar=ui.warCmdBar;if(!bar)return;
    const blueAlive=units.filter(u=>!u.dead&&u.team==='blue');
    bar.hidden=!blueAlive.length;if(bar.hidden)return;
    const sqHost=ui.warSquadBtns;
    if(sqHost){
      sqHost.textContent='';
      const allB=mk('button',{type:'button',className:selectedIds.size===blueAlive.length?'on':'',text:`Tümü (${blueAlive.length})`});
      allB.onclick=()=>selectBlueSquad('all');sqHost.appendChild(allB);
      WAR_UNITS_DATA.birimler.forEach(def=>{
        const grp=blueAlive.filter(u=>u.def.sinif===def.sinif);if(!grp.length)return;
        const b=mk('button',{type:'button',className:(grp.every(u=>selectedIds.has(u.id))&&selectedIds.size===grp.length)?'on':'',text:`${UNIT_ICON[def.sinif]||''} ${def.isim} (${grp.length})`});
        b.onclick=()=>selectBlueSquad(def.sinif);sqHost.appendChild(b);
      });
    }
    const selUnits=blueAlive.filter(u=>selectedIds.has(u.id));
    if(ui.warSelInfo){
      if(!selUnits.length)ui.warSelInfo.textContent='Birlik seçmek için mavi askere tıkla (Shift+Tık çoklu seçim) veya sınıf düğmesini kullan';
      else if(selUnits.length===1){const u=selUnits[0],d=u.def;ui.warSelInfo.textContent=`${UNIT_ICON[d.sinif]||''} ${d.isim} · ❤ ${u.hp}/${u.maxHp} · ⚔ ${d.saldiri} · 🛡 ${d.zirh.yakin}/${d.zirh.pierce}${d.menzil?` · Menzil ${d.menzil}`:''} · ${ORDER_LABEL[u.order]||u.order} · Haritada istediğin yere tıkla/sağ tıkla → yönlendir`}
      else ui.warSelInfo.textContent=`${selUnits.length} birim seçili (${ORDER_LABEL[selUnits[0].order]||''}) · Haritada istediğin yere tıkla veya sağ tıkla → yönlendir · G: Yönlendir · Z: Saldır · X: Geri Çekil · C: Bekle · V: Savun`;
    }
    const co=pendingClickOrder||(selUnits.length?selUnits[0].order:'');
    ui.warCmdMove?.classList.toggle('on',co==='move');
    ui.warCmdAttack?.classList.toggle('on',co==='attack');
    ui.warCmdRetreat?.classList.toggle('on',co==='retreat');
    ui.warCmdHold?.classList.toggle('on',co==='hold');
    ui.warCmdDefend?.classList.toggle('on',co==='defend');
  }

  function showBattleResult(winner){
    const ban=ui.warBanner;if(!ban)return;
    ban.textContent='';
    const rBtn=mk('button',{type:'button',className:'on',text:'🔄 Yeni Savaş Hazırla'});
    rBtn.onclick=()=>resetWar();
    ban.append(
      mk('div',{text:winner==='blue'?'🏆 ZAFER! Mavi Ordu Savaşı Kazandı!':'💀 YENİLGİ! Kırmızı Ordu Üstün Geldi',style:{fontSize:'22px',fontWeight:'700'}}),
      mk('div',{className:'mute',text:`Verilen Hasar: ${stats.blueDmg} · Kaybımız: ${stats.blueDead} | Düşman Kaybı: ${stats.redDead}`,style:{fontSize:'13px',margin:'6px 0 10px'}}),
      mk('div',{style:{display:'flex',gap:'8px',justifyContent:'center'}},rBtn)
    );
    ban.hidden=false;syncWarUI();
  }

  function syncWarUI(){
    syncScoreboard();syncWarCmdBar();
    if(ui.warDeployBar)ui.warDeployBar.hidden=warPhase!=='deploy';
    ui.warDepBlue?.classList.toggle('on',deployTeam==='blue');
    ui.warDepRed?.classList.toggle('on',deployTeam==='red');
    ui.warDeployBtn?.classList.toggle('on',warPhase==='deploy');
    ui.warPrepToggleBtn?.classList.toggle('on',!ui.warPrepBox?.hidden);
    if(ui.warStartBtn){ui.warStartBtn.hidden=warPhase==='battle';ui.warStartBtn.textContent=warPhase==='paused'?'▶ Devam Et':'⚔ Savaşı Başlat'}
    if(ui.warPauseBtn)ui.warPauseBtn.hidden=warPhase!=='battle';
  }

  function startBattle(){
    if(!units.some(u=>!u.dead&&u.team==='blue'))deployArmyAt('blue',A.target.x-6,A.target.z);
    if(!units.some(u=>!u.dead&&u.team==='red'))autoPlaceEnemyOpposite();
    if(!units.length){A.notify('Önce Savaş Hazırlığı panelinden asker seç!');return false}
    if(ui.warPrepBox)ui.warPrepBox.hidden=true;
    if(ui.warBanner)ui.warBanner.hidden=true;
    warPhase='battle';
    const aiOrd=ui.warAiStance?.value||'attack';
    units.forEach(u=>{if(!u.dead&&u.team==='red')u.order=aiOrd});
    A.notify('⚔ Savaş başladı!');
    syncWarUI();return true;
  }

  function toggleBattleStartPause(){
    if(warPhase==='battle'){warPhase='paused';A.notify('⏸ Savaş duraklatıldı');syncWarUI()}
    else if(warPhase==='paused'){warPhase='battle';A.notify('▶ Savaş devam ediyor');syncWarUI()}
    else startBattle();
  }

  function resetWar(){
    units.forEach(u=>warUnitsGroup.remove(u.rig.root));units.length=0;
    projectiles.forEach(p=>warFxGroup.remove(p.mesh));projectiles.length=0;
    fxPuffs.forEach(f=>warFxGroup.remove(f.mesh));fxPuffs.length=0;
    orderMarkers.forEach(o=>warFxGroup.remove(o.mesh));orderMarkers.length=0;
    warFlagsGroup.clear();clearWaypointMarker();selectedIds.clear();rally.blue=null;rally.red=null;
    restoreDestroyedBuildings();
    stats={blueDead:0,redDead:0,blueDmg:0,redDmg:0};
    warPhase='prep';
    if(ui.warBanner)ui.warBanner.hidden=true;
    if(ui.warPrepBox)ui.warPrepBox.hidden=false;
    renderPrepPanel();syncWarUI();A.draw();
  }

  function openUnitJsonModal(){
    const dlg=ui.warJsonDlg,tbl=ui.warStatsTable,pre=ui.warJsonPre;if(!dlg)return;
    if(tbl){
      tbl.textContent='';
      const t=mk('table',{className:'warTbl'});
      const head=mk('tr');
      ['Birim','Çağ','Can','Saldırı','Zırh (Y/O)','Hız','Menzil','İsabet','Alan','Nüfus','Bina','Bonus'].forEach(h=>head.appendChild(mk('th',{text:h})));
      t.appendChild(head);
      WAR_UNITS_DATA.birimler.forEach(u=>{
        const tr=mk('tr');
        [`${UNIT_ICON[u.sinif]||''} ${u.isim}`,String(u.cag),String(u.can),String(u.saldiri),`${u.zirh.yakin}/${u.zirh.pierce}`,String(u.hiz),u.menzil?(u.min_menzil?`${u.min_menzil}–${u.menzil}`:String(u.menzil)):'Yakın',u.isabet!=null?`%${Math.round(u.isabet*100)}`:'—',u.alan_hasari_yaricap!=null?String(u.alan_hasari_yaricap):'—',String(u.nufus),BUILDING_LABEL[u.uretim_binasi]||u.uretim_binasi,(u.bonus||[]).map(b=>`${b.hedef}+${b.deger}`).join(', ')||'—']
          .forEach(c=>tr.appendChild(mk('td',{text:c})));
        t.appendChild(tr);
      });
      tbl.appendChild(t);
    }
    if(pre)pre.textContent=JSON.stringify(WAR_UNITS_DATA,null,2);
    if(!dlg.open)dlg.showModal();
  }

  function wireUIEvents(){
    ui.warPrepToggleBtn.onclick=()=>{ui.warPrepBox.hidden=!ui.warPrepBox.hidden;if(!ui.warPrepBox.hidden)renderPrepPanel();syncWarUI()};
    ui.warPrepClose.onclick=()=>{ui.warPrepBox.hidden=true;syncWarUI()};
    ui.warPrepBlue.onclick=()=>{prepTeam='blue';renderPrepPanel()};
    ui.warPrepRed.onclick=()=>{prepTeam='red';renderPrepPanel()};
    ui.warPreSmall.onclick=()=>{roster[prepTeam]={...PRESETS.small[prepTeam]};renderPrepPanel()};
    ui.warPreField.onclick=()=>{roster[prepTeam]={...PRESETS.field[prepTeam]};renderPrepPanel()};
    ui.warPreSiege.onclick=()=>{roster[prepTeam]={...PRESETS.siege[prepTeam]};renderPrepPanel()};
    ui.warPreClear.onclick=()=>{WAR_UNITS_DATA.birimler.forEach(u=>{roster[prepTeam][u.id]=0});renderPrepPanel()};
    const goDeploy=()=>{ui.warPrepBox.hidden=true;ui.warBanner.hidden=true;warPhase='deploy';deployTeam='blue';A.notify('📍 Savaş Düzeni: Haritada bir alana tıklayarak Mavi Orduyu yerleştir!');syncWarUI()};
    ui.warDeployBtn.onclick=goDeploy;
    ui.warPrepDeployGo.onclick=goDeploy;
    ui.warDepBlue.onclick=()=>{deployTeam='blue';syncWarUI()};
    ui.warDepRed.onclick=()=>{deployTeam='red';syncWarUI()};
    ui.warAutoEnemyBtn.onclick=()=>autoPlaceEnemyOpposite();
    ui.warDepDoneBtn.onclick=()=>{warPhase='ready';A.notify('✓ Yerleştirme tamamlandı — birimleri seçip haritada istediğin yere tıkla/sağ tıkla!');syncWarUI()};
    ui.warDepStartBtn.onclick=()=>startBattle();
    ui.warStartBtn.onclick=()=>toggleBattleStartPause();
    ui.warPauseBtn.onclick=()=>toggleBattleStartPause();
    ui.warResetBtn.onclick=()=>resetWar();
    ui.warAiStance.onchange=()=>{const st=ui.warAiStance.value;units.forEach(u=>{if(!u.dead&&u.team==='red')u.order=st})};
    ui.warCmdMove.onclick=()=>{
      if(warPhase==='deploy')warPhase='ready';
      if(!selectedIds.size)selectBlueSquad('all');
      pendingClickOrder='move';
      A.notify('📍 Yönlendir: Haritada seçili birliklerin gideceği noktaya tıkla!');
      syncWarUI();
    };
    ui.warCmdAttack.onclick=()=>{if(warPhase==='deploy')warPhase='ready';issueOrder('attack');pendingClickOrder='attack';syncWarUI()};
    ui.warCmdRetreat.onclick=()=>{if(warPhase==='deploy')warPhase='ready';issueOrder('retreat');pendingClickOrder='retreat';syncWarUI()};
    ui.warCmdHold.onclick=()=>{if(warPhase==='deploy')warPhase='ready';issueOrder('hold');syncWarUI()};
    ui.warCmdDefend.onclick=()=>{if(warPhase==='deploy')warPhase='ready';issueOrder('defend');pendingClickOrder='defend';syncWarUI()};
    ui.warJsonBtn.onclick=()=>openUnitJsonModal();
    ui.warJsonShut.onclick=()=>ui.warJsonDlg.close();
    ui.warJsonCopy.onclick=()=>{try{navigator.clipboard?.writeText(JSON.stringify(WAR_UNITS_DATA,null,2));A.notify('Birim JSON verisi kopyalandı')}catch(e){}};
  }

  HaritaMods.register({
    id:'war',
    name:'Savaş Modu',
    icon:'⚔',
    version:'1.1',
    description:'6 Orta Çağ asker sınıfı (Piyade, Mızraklı, Okçu, Süvari, Topçu, Mancınık), savaş düzeni yerleştirme, harita üstünde birlik yönlendirme ve taktik muharebe komutları.',
    styles:WAR_CSS,
    mount(api){
      A=api;mounted=true;
      ringGeo=new A.THREE.CylinderGeometry(.42,.42,.04,16);
      selRingMat=new A.THREE.MeshBasicMaterial({color:0xffd84d,transparent:true,opacity:.85});
      hpBgMat=new A.THREE.MeshBasicMaterial({color:0x1a1e22});
      hpBlueMat=new A.THREE.MeshBasicMaterial({color:0x3c91ff});
      hpRedMat=new A.THREE.MeshBasicMaterial({color:0xee4455});
      warRoot=new A.THREE.Group();warRoot.name='warModeRoot';
      warUnitsGroup=new A.THREE.Group();warFxGroup=new A.THREE.Group();warFlagsGroup=new A.THREE.Group();waypointGroup=new A.THREE.Group();
      warRoot.add(warUnitsGroup,warFxGroup,warFlagsGroup,waypointGroup);
      A.scene.add(warRoot);
      buildUI();
      renderPrepPanel();
      syncWarUI();
      startWarLoop();
      window.WAR_UNITS_DATA=WAR_UNITS_DATA;
      window.warApi={deployArmyAt,startBattle,resetWar,issueOrder,selectBlueSquad,selectSingleUnit,stepWar,calcDamage,getUnits:()=>units,getPhase:()=>warPhase,getRoster:()=>roster,ui};
    },
    unmount(){
      mounted=false;stopWarLoop();
      if(warPhase==='battle')warPhase='paused';
      units.length=0;projectiles.length=0;fxPuffs.length=0;orderMarkers.length=0;selectedIds.clear();
      rally.blue=null;rally.red=null;
      restoreDestroyedBuildings();
      if(warRoot&&A&&A.scene){A.scene.remove(warRoot)}
      warRoot=warUnitsGroup=warFxGroup=warFlagsGroup=waypointGroup=null;
      warPhase='prep';
    },
    isLoopRunning:()=>!!(mounted&&warRaf),
    onDataFile(json,fileName){
      if(!json||!Array.isArray(json.birimler)||!json.birimler.length)return false;
      WAR_UNITS_DATA={birimler:json.birimler};
      UNIT_BY_ID=new Map(WAR_UNITS_DATA.birimler.map(u=>[u.id,u]));
      window.WAR_UNITS_DATA=WAR_UNITS_DATA;
      renderPrepPanel();
      A.notify(`⚔ Özel birim verisi yüklendi: ${fileName||'JSON'} (${WAR_UNITS_DATA.birimler.length} birim)`);
      return true;
    },
    onMapClick(e){
      if(!mounted)return false;
      if(warPhase==='deploy'){
        const ci=A.pick(e);if(ci==null)return false;
        const [wx,wz]=A.pos(ci),n=deployArmyAt(deployTeam,wx,wz);
        if(n){
          const hasBlue=units.some(u=>!u.dead&&u.team==='blue');
          const hasRed=units.some(u=>!u.dead&&u.team==='red');
          if(deployTeam==='blue'&&!hasRed){
            deployTeam='red';
            A.notify(`🔵 Mavi Ordu (${n} birim) yerleşti! Şimdi haritaya tıklayıp 🔴 Düşmanı yerleştir veya ⚡ Düşmanı Karşıya Yerleştir'e bas.`);
          }else if(hasBlue&&hasRed){
            warPhase='ready';
            A.notify(`✓ Ordular yerleşti! Birimleri seçip haritada istediğin yere yönlendirebilir veya ⚔ Savaşı Başlat'a basabilirsin.`);
          }else{
            A.notify(`${deployTeam==='blue'?'🔵 Mavi Ordu':'🔴 Kırmızı Ordu'} (${n} birim) savaş düzenine geçti!`);
          }
          syncWarUI();
        }
        return true;
      }
      const hitBlue=pickUnitAtScreen(e.clientX,e.clientY,'blue');
      if(hitBlue&&(!pendingClickOrder||e.shiftKey)){
        selectSingleUnit(hitBlue,!!e.shiftKey);
        const cnt=selectedIds.size;
        A.notify(cnt>1?`${cnt} birim seçili — haritada gitmelerini istediğin yere tıkla`:`Seçildi: ${UNIT_ICON[hitBlue.def.sinif]||''} ${hitBlue.def.isim} (${hitBlue.hp}/${hitBlue.maxHp} Can) — gitmesi için haritada bir yere tıkla`);
        return true;
      }
      const hitRed=pickUnitAtScreen(e.clientX,e.clientY,'red');
      if(hitRed&&selectedIds.size){issueOrder('attack',{targetUnitId:hitRed.id,pt:[hitRed.x,hitRed.z]});return true}
      const ci=A.pick(e);
      if(ci!=null&&selectedIds.size){
        const [wx,wz]=A.pos(ci);
        if(isSiegeableBuildingCell(ci)&&(pendingClickOrder==='attack'||!pendingClickOrder)){
          const bld=getOrCreateBuildingTarget(ci);
          issueOrder('attack',{targetBuildingCell:bld.cell,pt:[bld.x,bld.z]});return true;
        }
        const ord=pendingClickOrder||'move';
        issueOrder(ord,{pt:[wx,wz]});
        return true;
      }
      return false;
    },
    onRightClick(e){
      if(!mounted)return false;
      const hasBlue=units.some(u=>!u.dead&&u.team==='blue');
      if(!hasBlue)return false;
      if(warPhase==='deploy'){warPhase='ready';syncWarUI()}
      if(!selectedIds.size)selectBlueSquad('all');
      if(!selectedIds.size)return false;
      const hitRed=pickUnitAtScreen(e.clientX,e.clientY,'red');
      if(hitRed){issueOrder('attack',{targetUnitId:hitRed.id,pt:[hitRed.x,hitRed.z]});return true}
      const ci=A.pick(e);if(ci==null)return false;
      const [wx,wz]=A.pos(ci);
      if(isSiegeableBuildingCell(ci)){const bld=getOrCreateBuildingTarget(ci);issueOrder('attack',{targetBuildingCell:bld.cell,pt:[bld.x,bld.z]});return true}
      issueOrder('move',{pt:[wx,wz]});return true;
    },
    onKeydown(k,e){
      if(!mounted)return false;
      if(k==='escape'){
        if(pendingClickOrder){e.preventDefault();pendingClickOrder=null;syncWarCmdBar();return true}
        if(warPhase==='deploy'){e.preventDefault();warPhase='ready';syncWarUI();return true}
      }
      if(k===' '){e.preventDefault();toggleBattleStartPause();return true}
      if(k==='0'){e.preventDefault();selectBlueSquad('all');return true}
      if(k>='1'&&k<='6'){e.preventDefault();const def=WAR_UNITS_DATA.birimler[Number(k)-1];if(def)selectBlueSquad(def.sinif);return true}
      if(k==='g'){e.preventDefault();if(warPhase==='deploy')warPhase='ready';if(!selectedIds.size)selectBlueSquad('all');pendingClickOrder='move';A.notify('📍 Yönlendir: Haritada seçili birliklerin gideceği noktaya tıkla!');syncWarUI();return true}
      if(k==='z'){e.preventDefault();if(warPhase==='deploy')warPhase='ready';issueOrder('attack');pendingClickOrder='attack';syncWarUI();return true}
      if(k==='x'){e.preventDefault();if(warPhase==='deploy')warPhase='ready';issueOrder('retreat');pendingClickOrder='retreat';syncWarUI();return true}
      if(k==='c'){e.preventDefault();if(warPhase==='deploy')warPhase='ready';issueOrder('hold');syncWarUI();return true}
      if(k==='v'){e.preventDefault();if(warPhase==='deploy')warPhase='ready';issueOrder('defend');pendingClickOrder='defend';syncWarUI();return true}
      return false;
    }
  });
})();
