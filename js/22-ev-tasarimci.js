/* 3D Orta Çağ Ev & Kale Tasarımcısı (1×1–5×5, Zindan + 3 Kat) ve RPG İç Mekân Gezinme Modülü */
(function(){
  const FLOOR_STYLES={
    wood:{name:'Meşe Tahta',a:'#7a5330',b:'#6c4828',ui:'#8c6239'},
    stone:{name:'Kale Taşı',a:'#727578',b:'#65686b',ui:'#7b7f82'},
    tile:{name:'Pişmiş Tuğla',a:'#a36846',b:'#915a3b',ui:'#a86d4c'},
    carpet:{name:'Kraliyet Halısı',a:'#7c2836',b:'#69202c',ui:'#8a303f'}
  };

  const FURN_LIST=[
    {id:'stairs',icon:'🪜',name:'Ahşap Merdiven',solid:false,interact:'Kat Değiştir'},
    {id:'throne',icon:'👑',name:'Kral Tahtı',solid:true,interact:'Tahta Otur'},
    {id:'banner',icon:'🚩',name:'Duvar Sancağı',solid:false},
    {id:'warTable',icon:'🗺',name:'Savaş Haritası',solid:true,interact:'Strateji İncele'},
    {id:'cellBars',icon:'⛓',name:'Zindan Parmaklığı',solid:true,interact:'Parmaklığı Kontrol Et'},
    {id:'brazier',icon:'🔥',name:'Ateş Mangalı',solid:true,interact:'Mangalı Yak / Söndür'},
    {id:'weaponRack',icon:'⚔',name:'Silahlık',solid:true,interact:'Silahları İncele'},
    {id:'bed',icon:'🛏',name:'Sayvanlı Yatak',solid:true,interact:'Dinlen'},
    {id:'table',icon:'🪵',name:'Ziyafet Masası',solid:true},
    {id:'chair',icon:'🪑',name:'Meşe Sandalye',solid:true},
    {id:'sofa',icon:'🛋',name:'Şömine Sediri',solid:true,interact:'Otur'},
    {id:'bookshelf',icon:'📚',name:'Parşömen Dolabı',solid:true,interact:'Parşömen Oku'},
    {id:'chest',icon:'🧰',name:'Demirli Sandık',solid:true,interact:'Envantere Bak'},
    {id:'fireplace',icon:'🧱',name:'Taş Şömine',solid:true,interact:'Ateşi Yak / Söndür'},
    {id:'lamp',icon:'🕯',name:'Demir Şamdan',solid:false,interact:'Mumu Yak / Söndür'},
    {id:'desk',icon:'📜',name:'Yazı Rahlesi',solid:true,interact:'Notlara Bak'},
    {id:'rug',icon:'🧶',name:'Dokuma Kilim',solid:false},
    {id:'plant',icon:'🏺',name:'Toprak Küp',solid:true},
    {id:'stove',icon:'🍲',name:'Demir Kazan',solid:true,interact:'Çorba Pişir'},
    {id:'barrel',icon:'🛢',name:'Meşe Fıçı',solid:true},
    {id:'armor',icon:'🛡',name:'Zırh Standı',solid:true,interact:'Zırhı İncele'},
    {id:'wall',icon:'🪨',name:'Taş-Ahşap Duvar',solid:true},
    {id:'arch',icon:'🏛',name:'Taş Kemer',solid:false}
  ];
  const FURN_MAP=new Map(FURN_LIST.map(f=>[f.id,f]));

  function makeCastleTemplate(fp,name){
    return {
      name,w:12,d:10,stories:3,basement:true,footprint:fp,wallH:3.2,
      door:{wall:'S',pos:6},
      winSlots:[
        'N:2','N:9','E:2','E:7','W:2','W:7','S:2','S:9',
        '1:N:2','1:N:6','1:N:9','1:E:3','1:E:7','1:W:3','1:W:7','1:S:3','1:S:8'
      ],
      style:{extWall:'#8a8d91',extRoof:'#7c2836',roofType:'castle',intWall:'#8f9296',floor:'stone',trim:'#4a321e',warmLight:true},
      floors:{
        '5,1':'carpet','6,1':'carpet','5,2':'carpet','6,2':'carpet','5,3':'carpet','6,3':'carpet',
        '5,4':'carpet','6,4':'carpet','5,5':'carpet','6,5':'carpet','5,6':'carpet','6,6':'carpet',
        '5,7':'carpet','6,7':'carpet','5,8':'carpet','6,8':'carpet',
        '1:1,1':'carpet','1:2,1':'carpet','1:1,2':'carpet','1:2,2':'carpet'
      },
      items:[
        /* Zindan (-1. Kat): Hücre parmaklıkları, fıçılar, hazine sandıkları, ateş mangalı, yukarı merdiven */
        {id:'c_b1',kind:'cellBars',gx:0,gz:2,rot:0,fl:-1},
        {id:'c_b2',kind:'cellBars',gx:1,gz:2,rot:0,fl:-1},
        {id:'c_b3',kind:'cellBars',gx:2,gz:2,rot:0,fl:-1},
        {id:'c_b4',kind:'wall',gx:3,gz:0,rot:0,fl:-1},
        {id:'c_b5',kind:'wall',gx:3,gz:1,rot:0,fl:-1},
        {id:'c_b6',kind:'wall',gx:3,gz:2,rot:0,fl:-1},
        {id:'c_b7',kind:'chest',gx:10,gz:0,rot:0,fl:-1},
        {id:'c_b8',kind:'chest',gx:11,gz:0,rot:0,fl:-1},
        {id:'c_b9',kind:'barrel',gx:10,gz:2,rot:0,fl:-1},
        {id:'c_b10',kind:'barrel',gx:11,gz:2,rot:0,fl:-1},
        {id:'c_b11',kind:'brazier',gx:5,gz:4,rot:0,fl:-1},
        {id:'c_b12',kind:'brazier',gx:8,gz:4,rot:0,fl:-1},
        {id:'c_b13',kind:'weaponRack',gx:0,gz:7,rot:1,fl:-1},
        {id:'c_b14',kind:'stairs',gx:10,gz:8,rot:0,fl:-1},
        /* 1. Kat: Büyük Taht Salonu, Sancaklar, Zırhlar, Savaş Haritası, Şömine, 2. Kata Merdiven */
        {id:'c_01',kind:'throne',gx:6,gz:1,rot:0,color:'#7c2836'},
        {id:'c_02',kind:'banner',gx:4,gz:0,rot:0,color:'#7c2836'},
        {id:'c_03',kind:'banner',gx:8,gz:0,rot:0,color:'#7c2836'},
        {id:'c_04',kind:'brazier',gx:4,gz:2,rot:0},
        {id:'c_05',kind:'brazier',gx:8,gz:2,rot:0},
        {id:'c_06',kind:'armor',gx:3,gz:4,rot:1},
        {id:'c_07',kind:'armor',gx:9,gz:4,rot:3},
        {id:'c_08',kind:'armor',gx:3,gz:7,rot:1},
        {id:'c_09',kind:'armor',gx:9,gz:7,rot:3},
        {id:'c_10',kind:'warTable',gx:1,gz:5,rot:0},
        {id:'c_11',kind:'weaponRack',gx:0,gz:3,rot:1},
        {id:'c_12',kind:'fireplace',gx:1,gz:0,rot:0},
        {id:'c_13',kind:'table',gx:10,gz:4,rot:0},
        {id:'c_14',kind:'chair',gx:10,gz:3,rot:0},
        {id:'c_15',kind:'chair',gx:10,gz:5,rot:2},
        {id:'c_16',kind:'stairs',gx:1,gz:8,rot:0},
        /* 2. Kat: Kraliyet Yatak Odası & Büyük Kütüphane + 3. Kat Terasına Merdiven */
        {id:'c_20',kind:'wall',gx:5,gz:0,rot:0,fl:1},
        {id:'c_21',kind:'wall',gx:5,gz:1,rot:0,fl:1},
        {id:'c_22',kind:'arch',gx:5,gz:2,rot:1,fl:1},
        {id:'c_23',kind:'wall',gx:5,gz:3,rot:0,fl:1},
        {id:'c_24',kind:'wall',gx:5,gz:4,rot:0,fl:1},
        {id:'c_25',kind:'bed',gx:1,gz:0,rot:0,fl:1,color:'#7c2836'},
        {id:'c_26',kind:'fireplace',gx:3,gz:0,rot:0,fl:1},
        {id:'c_27',kind:'chest',gx:0,gz:3,rot:1,fl:1},
        {id:'c_28',kind:'bookshelf',gx:8,gz:0,rot:0,fl:1},
        {id:'c_29',kind:'bookshelf',gx:9,gz:0,rot:0,fl:1},
        {id:'c_30',kind:'bookshelf',gx:10,gz:0,rot:0,fl:1},
        {id:'c_31',kind:'desk',gx:8,gz:3,rot:0,fl:1},
        {id:'c_32',kind:'chair',gx:8,gz:4,rot:2,fl:1},
        {id:'c_33',kind:'lamp',gx:4,gz:2,rot:0,fl:1},
        {id:'c_34',kind:'lamp',gx:7,gz:2,rot:0,fl:1},
        {id:'c_35',kind:'stairs',gx:10,gz:8,rot:0,fl:1},
        /* 3. Kat: Açık Gökyüzü Mazgallı Kale Terası */
        {id:'c_40',kind:'brazier',gx:1,gz:1,rot:0,fl:2},
        {id:'c_41',kind:'brazier',gx:10,gz:1,rot:0,fl:2},
        {id:'c_42',kind:'brazier',gx:1,gz:8,rot:0,fl:2},
        {id:'c_43',kind:'banner',gx:5,gz:0,rot:0,fl:2,color:'#7c2836'},
        {id:'c_44',kind:'banner',gx:6,gz:0,rot:0,fl:2,color:'#7c2836'},
        {id:'c_45',kind:'weaponRack',gx:5,gz:5,rot:0,fl:2},
        {id:'c_46',kind:'warTable',gx:6,gz:5,rot:0,fl:2}
      ]
    };
  }

  const TEMPLATES={
    cottage:()=>({
      name:'Orta Çağ Köy Evi',w:8,d:8,stories:1,basement:false,footprint:1,wallH:3.1,
      door:{wall:'S',pos:4},
      winSlots:['N:2','N:5','E:3','W:3','S:1','S:6'],
      style:{extWall:'#d8cab0',extRoof:'#7a3b2e',roofType:'gable',intWall:'#d8cab0',floor:'wood',trim:'#4a321e',warmLight:true},
      floors:{'3,0':'stone','4,0':'stone','3,1':'stone','4,1':'stone'},
      items:[
        {id:'i1',kind:'fireplace',gx:3,gz:0,rot:0},
        {id:'i2',kind:'bed',gx:0,gz:0,rot:0,color:'#7c2836'},
        {id:'i3',kind:'chest',gx:0,gz:2,rot:1},
        {id:'i4',kind:'bookshelf',gx:6,gz:0,rot:0},
        {id:'i5',kind:'plant',gx:7,gz:0,rot:0},
        {id:'i6',kind:'rug',gx:3,gz:3,rot:0,color:'#7c2836'},
        {id:'i7',kind:'rug',gx:4,gz:3,rot:0,color:'#7c2836'},
        {id:'i8',kind:'rug',gx:3,gz:4,rot:0,color:'#7c2836'},
        {id:'i9',kind:'rug',gx:4,gz:4,rot:0,color:'#7c2836'},
        {id:'i10',kind:'table',gx:5,gz:3,rot:0},
        {id:'i11',kind:'chair',gx:6,gz:3,rot:3},
        {id:'i12',kind:'chair',gx:5,gz:2,rot:0},
        {id:'i13',kind:'sofa',gx:1,gz:4,rot:1,color:'#355946'},
        {id:'i14',kind:'lamp',gx:1,gz:0,rot:0},
        {id:'i15',kind:'stove',gx:7,gz:5,rot:3},
        {id:'i16',kind:'barrel',gx:7,gz:6,rot:0}
      ]
    }),
    tavern:()=>({
      name:'Orta Çağ Hanı',w:10,d:8,stories:2,basement:false,footprint:2,wallH:3.1,
      door:{wall:'S',pos:5},
      winSlots:['N:2','N:7','E:2','E:5','W:2','W:5','S:2','S:7','1:N:2','1:N:5','1:N:8','1:S:2','1:S:5','1:S:8','1:E:3','1:W:3'],
      style:{extWall:'#d2c2a3',extRoof:'#543825',roofType:'gable',intWall:'#d4c3a3',floor:'wood',trim:'#3f2918',warmLight:true},
      floors:{'0,0':'stone','1,0':'stone','2,0':'stone','0,1':'stone','1,1':'stone','2,1':'stone'},
      items:[
        {id:'t1',kind:'stove',gx:0,gz:0,rot:0},
        {id:'t2',kind:'stove',gx:1,gz:0,rot:0},
        {id:'t3',kind:'barrel',gx:2,gz:0,rot:0},
        {id:'t4',kind:'barrel',gx:0,gz:1,rot:0},
        {id:'t5',kind:'fireplace',gx:5,gz:0,rot:0},
        {id:'t6',kind:'armor',gx:8,gz:0,rot:0},
        {id:'t7',kind:'plant',gx:9,gz:0,rot:0},
        {id:'t8',kind:'table',gx:2,gz:4,rot:0},
        {id:'t9',kind:'chair',gx:1,gz:4,rot:1},
        {id:'t10',kind:'chair',gx:3,gz:4,rot:3},
        {id:'t11',kind:'table',gx:7,gz:4,rot:0},
        {id:'t12',kind:'chair',gx:6,gz:4,rot:1},
        {id:'t13',kind:'chair',gx:8,gz:4,rot:3},
        {id:'t14',kind:'lamp',gx:4,gz:1,rot:0},
        {id:'t15',kind:'lamp',gx:7,gz:1,rot:0},
        {id:'t16',kind:'rug',gx:4,gz:5,rot:0,color:'#802a36'},
        {id:'t17',kind:'rug',gx:5,gz:5,rot:0,color:'#802a36'},
        {id:'t18',kind:'stairs',gx:9,gz:6,rot:2},
        {id:'t20',kind:'wall',gx:4,gz:0,rot:0,fl:1},
        {id:'t21',kind:'wall',gx:4,gz:1,rot:0,fl:1},
        {id:'t22',kind:'wall',gx:4,gz:2,rot:0,fl:1},
        {id:'t23',kind:'wall',gx:4,gz:3,rot:0,fl:1},
        {id:'t24',kind:'wall',gx:0,gz:3,rot:0,fl:1},
        {id:'t25',kind:'wall',gx:1,gz:3,rot:0,fl:1},
        {id:'t26',kind:'arch',gx:2,gz:3,rot:0,fl:1},
        {id:'t27',kind:'wall',gx:3,gz:3,rot:0,fl:1},
        {id:'t28',kind:'wall',gx:5,gz:3,rot:0,fl:1},
        {id:'t29',kind:'arch',gx:6,gz:3,rot:0,fl:1},
        {id:'t30',kind:'wall',gx:7,gz:3,rot:0,fl:1},
        {id:'t31',kind:'wall',gx:8,gz:3,rot:0,fl:1},
        {id:'t32',kind:'wall',gx:9,gz:3,rot:0,fl:1},
        {id:'t33',kind:'bed',gx:0,gz:0,rot:0,fl:1,color:'#7c2836'},
        {id:'t34',kind:'chest',gx:3,gz:0,rot:0,fl:1},
        {id:'t35',kind:'lamp',gx:1,gz:0,rot:0,fl:1},
        {id:'t36',kind:'bed',gx:8,gz:0,rot:0,fl:1,color:'#355946'},
        {id:'t37',kind:'desk',gx:5,gz:0,rot:0,fl:1},
        {id:'t38',kind:'chair',gx:5,gz:1,rot:2,fl:1},
        {id:'t39',kind:'lamp',gx:7,gz:0,rot:0,fl:1},
        {id:'t40',kind:'sofa',gx:2,gz:6,rot:2,fl:1,color:'#7c2836'},
        {id:'t41',kind:'rug',gx:4,gz:5,rot:0,fl:1,color:'#802a36'},
        {id:'t42',kind:'rug',gx:5,gz:5,rot:0,fl:1,color:'#802a36'}
      ]
    }),
    manor:()=>({
      name:'Derebeyi Konağı',w:10,d:10,stories:2,basement:false,footprint:2,wallH:3.2,
      door:{wall:'S',pos:5},
      winSlots:['N:1','N:5','N:8','E:2','E:6','W:2','W:6','S:2','S:8','1:N:2','1:N:5','1:N:8','1:E:2','1:E:7','1:W:2','1:W:7','1:S:2','1:S:5','1:S:8'],
      style:{extWall:'#d9d2c2',extRoof:'#324163',roofType:'gable',intWall:'#dfd6c3',floor:'stone',trim:'#422c1b',warmLight:true},
      floors:{'1:0,0':'carpet','1:1,0':'carpet','1:2,0':'carpet','1:0,1':'carpet','1:1,1':'carpet','1:2,1':'carpet','1:0,2':'carpet','1:1,2':'carpet','1:2,2':'carpet'},
      items:[
        {id:'m1',kind:'fireplace',gx:5,gz:0,rot:0},
        {id:'m2',kind:'bookshelf',gx:8,gz:0,rot:0},
        {id:'m3',kind:'bookshelf',gx:9,gz:0,rot:0},
        {id:'m4',kind:'stairs',gx:1,gz:1,rot:1},
        {id:'m5',kind:'sofa',gx:4,gz:3,rot:2,color:'#7c2836'},
        {id:'m6',kind:'sofa',gx:6,gz:3,rot:2,color:'#7c2836'},
        {id:'m7',kind:'table',gx:5,gz:5,rot:0},
        {id:'m8',kind:'chair',gx:4,gz:5,rot:1},
        {id:'m9',kind:'chair',gx:6,gz:5,rot:3},
        {id:'m10',kind:'rug',gx:4,gz:5,rot:0,color:'#324163'},
        {id:'m11',kind:'rug',gx:5,gz:5,rot:0,color:'#324163'},
        {id:'m12',kind:'rug',gx:6,gz:5,rot:0,color:'#324163'},
        {id:'m13',kind:'armor',gx:1,gz:8,rot:0},
        {id:'m14',kind:'armor',gx:8,gz:8,rot:0},
        {id:'m15',kind:'lamp',gx:3,gz:1,rot:0},
        {id:'m16',kind:'lamp',gx:7,gz:1,rot:0},
        {id:'m17',kind:'stove',gx:0,gz:5,rot:1},
        {id:'m18',kind:'barrel',gx:0,gz:6,rot:0},
        {id:'m20',kind:'wall',gx:5,gz:0,rot:0,fl:1},
        {id:'m21',kind:'wall',gx:5,gz:1,rot:0,fl:1},
        {id:'m22',kind:'arch',gx:5,gz:2,rot:1,fl:1},
        {id:'m23',kind:'wall',gx:5,gz:3,rot:0,fl:1},
        {id:'m24',kind:'wall',gx:5,gz:4,rot:0,fl:1},
        {id:'m25',kind:'bed',gx:8,gz:0,rot:0,fl:1,color:'#324163'},
        {id:'m26',kind:'chest',gx:9,gz:2,rot:3,fl:1},
        {id:'m27',kind:'fireplace',gx:7,gz:0,rot:0,fl:1},
        {id:'m28',kind:'desk',gx:1,gz:7,rot:0,fl:1},
        {id:'m29',kind:'chair',gx:1,gz:8,rot:2,fl:1},
        {id:'m30',kind:'bookshelf',gx:0,gz:6,rot:1,fl:1},
        {id:'m31',kind:'bookshelf',gx:0,gz:7,rot:1,fl:1},
        {id:'m32',kind:'rug',gx:7,gz:3,rot:0,fl:1,color:'#7c2836'},
        {id:'m33',kind:'rug',gx:8,gz:3,rot:0,fl:1,color:'#7c2836'},
        {id:'m34',kind:'lamp',gx:6,gz:1,rot:0,fl:1},
        {id:'m35',kind:'lamp',gx:3,gz:6,rot:0,fl:1}
      ]
    }),
    wizard:()=>({
      name:'Simyacı Kulesi',w:8,d:8,stories:2,basement:false,footprint:1,wallH:3.2,
      door:{wall:'S',pos:4},
      winSlots:['N:2','N:5','E:3','W:3','1:N:2','1:N:5','1:E:3','1:W:3','1:S:3'],
      style:{extWall:'#c7c2b8',extRoof:'#3f3266',roofType:'dome',intWall:'#cfc8bd',floor:'stone',trim:'#3d2e42',warmLight:true},
      floors:{'3,3':'carpet','4,3':'carpet','3,4':'carpet','4,4':'carpet'},
      items:[
        {id:'w1',kind:'bookshelf',gx:0,gz:0,rot:0},
        {id:'w2',kind:'bookshelf',gx:1,gz:0,rot:0},
        {id:'w3',kind:'fireplace',gx:3,gz:0,rot:0},
        {id:'w4',kind:'stove',gx:6,gz:0,rot:0},
        {id:'w5',kind:'desk',gx:3,gz:3,rot:0},
        {id:'w6',kind:'chair',gx:3,gz:4,rot:2},
        {id:'w7',kind:'lamp',gx:2,gz:2,rot:0,color:'#ffb84d'},
        {id:'w8',kind:'lamp',gx:5,gz:2,rot:0,color:'#ffb84d'},
        {id:'w9',kind:'chest',gx:0,gz:5,rot:1},
        {id:'w10',kind:'stairs',gx:6,gz:6,rot:2},
        {id:'w11',kind:'bed',gx:0,gz:0,rot:0,fl:1,color:'#4b3b78'},
        {id:'w12',kind:'bookshelf',gx:3,gz:0,rot:0,fl:1},
        {id:'w13',kind:'bookshelf',gx:4,gz:0,rot:0,fl:1},
        {id:'w14',kind:'bookshelf',gx:5,gz:0,rot:0,fl:1},
        {id:'w15',kind:'desk',gx:4,gz:3,rot:0,fl:1},
        {id:'w16',kind:'chair',gx:4,gz:4,rot:2,fl:1},
        {id:'w17',kind:'lamp',gx:1,gz:2,rot:0,fl:1,color:'#ffb84d'},
        {id:'w18',kind:'plant',gx:7,gz:0,rot:0,fl:1},
        {id:'w19',kind:'rug',gx:3,gz:3,rot:0,fl:1,color:'#4b3b78'}
      ]
    }),
    castle3:()=>makeCastleTemplate(3,'Orta Çağ Kalesi'),
    castle5:()=>makeCastleTemplate(5,'Büyük Şato'),
    empty:(w=8,d=8)=>({
      name:'Orta Çağ Evi',w,d,stories:1,basement:false,footprint:1,wallH:3.1,
      door:{wall:'S',pos:Math.floor(w/2)},
      winSlots:['N:2','N:5','E:3','W:3'],
      style:{extWall:'#d8cab0',extRoof:'#7a3b2e',roofType:'gable',intWall:'#d8cab0',floor:'wood',trim:'#4a321e',warmLight:true},
      floors:{},items:[]
    })
  };

  let defaultHouseCache=null;
  function getDefaultHouse(){
    if(!defaultHouseCache){
      const raw=TEMPLATES.cottage();
      raw.id='__default_house__';
      raw.name='Köy Evi';
      defaultHouseCache=normHouse(raw,0);
    }
    return defaultHouseCache;
  }

  function getFloorLabel(fl,hs){
    if(fl===-1)return 'Zindan';
    if(fl===2&&(hs?.style?.roofType==='castle'||(hs?.footprint||1)>=3))return '3. Kat (Teras)';
    return `${fl+1}. Kat`;
  }

  function getDoorSpec(hs){
    const w=hs.w||8,d=hs.d||8;
    const wl=hs.door&&['N','S','E','W'].includes(hs.door.wall)?hs.door.wall:'S';
    const lim=(wl==='N'||wl==='S')?w-2:d-2;
    const posIdx=clamp(Math.round(hs.door?.pos ?? hs.doorX ?? Math.floor(((wl==='N'||wl==='S')?w:d)/2)),1,Math.max(1,lim));
    const gx=wl==='W'?0:wl==='E'?w-1:posIdx;
    const gz=wl==='N'?0:wl==='S'?d-1:posIdx;
    return {wall:wl,pos:posIdx,gx,gz};
  }

  function winKey(fl,wl,posIdx){return fl!==0?`${fl}:${wl}:${posIdx}`:`${wl}:${posIdx}`}
  function floorKey(fl,gx,gz){return fl!==0?`${fl}:${gx},${gz}`:`${gx},${gz}`}

  function getWinSet(hs){
    if(Array.isArray(hs.winSlots))return new Set(hs.winSlots);
    const w=hs.w||8,d=hs.d||8;
    return new Set([`N:${Math.max(1,Math.floor(w/3))}`,`N:${Math.min(w-2,Math.floor(w*2/3))}`,`E:${Math.floor(d/2)}`,`W:${Math.floor(d/2)}`]);
  }

  /* Belirli bir katta (fl) bulunan ve fl+1'e çıkan merdivenler */
  function getStairsOnFloor(hs,fl){
    return (hs.items||[]).filter(it=>it.kind==='stairs'&&(it.fl||0)===fl);
  }

  function makeGeoSet(){
    return {
      box:new THREE.BoxGeometry(1,1,1),
      cone:new THREE.ConeGeometry(.5,1,8),
      pyr:new THREE.ConeGeometry(.5,1,4),
      cyl:new THREE.CylinderGeometry(.5,.5,1,8),
      dome:new THREE.SphereGeometry(.5,10,7,0,Math.PI*2,0,Math.PI*.56),
      rock:new THREE.DodecahedronGeometry(.38,0),
      ball:new THREE.SphereGeometry(.28,10,8),
      gem:new THREE.OctahedronGeometry(.24,0)
    };
  }

  function addPiece(geoSet,geoName,col,x,y,z,sx,sy,sz,parent,opts={}){
    const matCfg=opts.em?{color:col,emissive:new THREE.Color(opts.em),emissiveIntensity:opts.ei??.6}:{color:col};
    const m=new THREE.Mesh(geoSet[geoName]||geoSet.box,new THREE.MeshLambertMaterial(matCfg));
    m.position.set(x,y,z);
    m.scale.set(sx,sy,sz);
    if(opts.rx)m.rotation.x=opts.rx;
    if(opts.ry)m.rotation.y=opts.ry;
    if(opts.rz)m.rotation.z=opts.rz;
    parent.add(m);
    return m;
  }

  /* ─── 23 Orta Çağ Ev & Kale Eşyası ─── */
  function buildFurnitureMesh(geoSet,item,parent,fxOut,hsStyle={},wallH=3.1){
    const g=new THREE.Group();
    const k=item.kind,c=item.color;
    const P=(gn,col,x,y,z,sx,sy,sz,o)=>addPiece(geoSet,gn,col,x,y,z,sx,sy,sz,g,o);
    const oak='#52361f',darkOak='#3b2615',iron='#303338',stone='#777a7d',stoneDk='#5c5f63',gold='#d4a024';

    if(k==='stairs'){
      const steps=8,totH=wallH-.04;
      for(let s=0;s<steps;s++){
        const frac=(s+.5)/steps;
        const sy=totH*frac;
        const sz=.44-(s/(steps-1))*.88;
        P('box',c||'#6b4728',0,sy-.04,sz,.84,.08,.18);
        P('box',darkOak,0,sy/2-.04,sz-.05,.82,sy-.06,.04);
      }
      P('box',darkOak,-.44,totH*.5,0,.07,totH,.1,{rx:.32});
      P('box',darkOak,.44,totH*.5,0,.07,totH,.1,{rx:.32});
      P('box',oak,-.44,.42,.42,.07,.84,.07);
      P('box',oak,.44,.42,.42,.07,.84,.07);
    }else if(k==='throne'){
      /* 👑 Yükseltilmiş basamaklı Orta Çağ Kral Tahtı */
      const rc=c||'#7c2836';
      P('box',stoneDk,0,.08,0,.96,.16,.96);
      P('box',rc,0,.17,.04,.84,.03,.88);
      P('box',darkOak,0,.38,-.04,.66,.36,.58);
      P('box',rc,0,.58,0,.56,.1,.48);
      P('box',darkOak,0,1.12,-.28,.68,1.28,.12);
      P('box',rc,0,1.08,-.21,.5,.96,.04);
      P('box',gold,0,1.82,-.28,.24,.18,.1); /* taç tepelik */
      P('box',darkOak,-.34,.66,-.04,.1,.48,.58);
      P('box',darkOak,.34,.66,-.04,.1,.48,.58);
      P('ball',gold,-.34,.92,.2,.09,.09,.09);
      P('ball',gold,.34,.92,.2,.09,.09,.09);
    }else if(k==='banner'){
      /* 🚩 Armalı Orta Çağ Sancak Direği */
      const bc=c||'#7c2836';
      P('cyl',iron,0,.04,0,.28,.08,.28);
      P('cyl',oak,0,1.15,0,.06,2.2,.06);
      P('box',gold,0,2.14,0,.64,.06,.06);
      P('pyr',gold,0,2.32,0,.1,.18,.1);
      P('box',bc,0,1.46,.04,.54,1.24,.04);
      P('box',gold,0,1.56,.07,.22,.28,.02);
      P('pyr',bc,0,.74,.04,.54,.24,.04,{rx:Math.PI});
    }else if(k==='warTable'){
      /* 🗺 Savaş Haritası & Strateji Masası */
      P('box',darkOak,0,.5,0,.96,.1,.88);
      for(const [lx,lz] of [[-.4,-.36],[.4,-.36],[-.4,.36],[.4,.36]]){
        P('box',oak,lx,.25,lz,.1,.5,.1);
      }
      P('box','#e6d5ad',0,.56,0,.8,.03,.72); /* parşömen harita */
      P('box','#3f8fb0',-.12,.58,.08,.28,.02,.18); /* nehir/deniz */
      P('cone','#a8324a',-.22,.63,-.1,.09,.12,.09); /* kırmızı birlik */
      P('cone','#a8324a',-.08,.63,-.16,.09,.12,.09);
      P('cone','#324163',.2,.63,.12,.09,.12,.09); /* mavi birlik */
      P('cone','#324163',.08,.63,.18,.09,.12,.09);
      P('cyl','#efe4c8',.34,.62,-.26,.06,.14,.06);
      const wf=P('cone','#ffae33',.34,.73,-.26,.06,.1,.06,{em:'#ff941a',ei:1});
      if(fxOut)fxOut.flames.push({item,meshes:[wf],baseH:[.1],on:true});
    }else if(k==='cellBars'){
      /* ⛓ Ağır Demir Zindan Parmaklığı */
      P('box',stoneDk,0,.08,0,1,.16,.24);
      P('box',iron,0,2.46,0,1,.1,.14);
      P('box',iron,0,1.26,0,1,.08,.12);
      for(let bx=-.4;bx<=.41;bx+=.2){
        P('cyl',iron,bx,1.26,0,.055,2.4,.055);
      }
    }else if(k==='brazier'){
      /* 🔥 Demir Ayaklı Kale Ateş Mangalı */
      P('cyl',iron,0,.06,0,.46,.1,.46);
      P('cyl',iron,0,.44,0,.1,.72,.1);
      P('cyl',iron,0,.84,0,.58,.24,.58);
      P('dome','#4a2416',0,.92,0,.46,.16,.46,{em:'#b83a10',ei:.7});
      const bf1=P('cone','#ff7b1c',0,1.16,0,.34,.44,.34,{em:'#ff6600',ei:1});
      const bf2=P('cone','#ffd247',.04,1.12,.03,.18,.3,.18,{em:'#ffbe24',ei:1});
      if(fxOut){
        fxOut.lamps.push({item,meshes:[bf1,bf2],on:true});
        fxOut.flames.push({item,meshes:[bf1,bf2],baseH:[.44,.3],on:true});
      }
    }else if(k==='weaponRack'){
      /* ⚔ Kılıç, Balta ve Kalkan Silahlığı */
      P('box',darkOak,0,.08,0,.88,.14,.38);
      P('box',oak,-.38,.66,0,.09,1.12,.1);
      P('box',oak,.38,.66,0,.09,1.12,.1);
      P('box',oak,0,.92,0,.84,.08,.09);
      P('box',oak,0,.38,0,.84,.08,.09);
      for(const sx of [-.22,0,.22]){
        P('box','#cfd6db',sx,.74,.07,.06,.74,.03);
        P('box',gold,sx,.42,.08,.18,.04,.04);
        P('cyl',darkOak,sx,.32,.08,.04,.16,.04);
      }
    }else if(k==='bed'){
      P('box',oak,0,.16,0,.88,.18,.94);
      for(const [px,pz] of [[-.4,-.42],[.4,-.42],[-.4,.42],[.4,.42]])P('box',darkOak,px,.54,pz,.08,1.08,.08);
      P('box',oak,0,.44,-.42,.82,.42,.06);
      P('box',darkOak,0,1.04,-.42,.88,.07,.07);
      P('box',darkOak,0,1.04,.42,.88,.07,.07);
      P('box',darkOak,-.4,1.04,0,.07,.07,.88);
      P('box',darkOak,.4,1.04,0,.07,.07,.88);
      P('box','#d9cca8',0,.3,0,.78,.14,.84);
      P('box',c||'#7c2836',0,.33,.1,.8,.12,.6);
      P('box','#a88c68',0,.38,.26,.76,.06,.28);
      P('box','#ede4cf',0,.38,-.28,.54,.1,.22);
    }else if(k==='table'){
      P('box',c||'#6b4728',0,.5,0,.92,.09,.82);
      P('box',darkOak,-.34,.25,0,.1,.5,.62);
      P('box',darkOak,.34,.25,0,.1,.5,.62);
      P('box',darkOak,0,.16,0,.72,.08,.1);
      P('cyl','#b89462',-.18,.57,.06,.22,.03,.22);
      P('cyl','#c79a3b',.18,.61,-.06,.09,.15,.09);
    }else if(k==='chair'){
      P('box',c||'#634124',0,.28,0,.46,.07,.44);
      P('box',darkOak,-.18,.58,-.19,.06,.62,.06);
      P('box',darkOak,.18,.58,-.19,.06,.62,.06);
      P('box',c||'#634124',0,.68,-.19,.36,.16,.05);
      P('box',c||'#634124',0,.48,-.19,.32,.1,.04);
      for(const [lx,lz] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])P('box',darkOak,lx,.14,lz,.06,.28,.06);
    }else if(k==='sofa'){
      const sc=c||'#355946';
      P('box',darkOak,0,.14,0,.94,.16,.7);
      P('box',oak,-.44,.34,0,.1,.48,.68);
      P('box',oak,.44,.34,0,.1,.48,.68);
      P('box',oak,0,.52,-.28,.9,.56,.1);
      P('box',sc,0,.28,.04,.8,.16,.54);
      P('box',sc,0,.48,-.2,.78,.28,.1);
      P('box',gold,-.26,.38,-.06,.2,.14,.14);
    }else if(k==='bookshelf'){
      P('box',darkOak,0,.82,-.14,.92,1.64,.42);
      const bookCols=['#7c2836','#2e4066','#355e43','#8c6228','#5c3824'];
      for(let sh=0;sh<3;sh++){
        const sy=.32+sh*.44;
        P('box',oak,0,sy-.12,-.08,.82,.06,.34);
        for(let bi=0;bi<5;bi++){
          if(sh===2&&bi===3)P('cyl','#dfd2b0',-.3+bi*.15,sy+.02,-.06,.09,.22,.09,{rx:Math.PI/2});
          else P('box',bookCols[(sh*3+bi)%bookCols.length],-.3+bi*.15,sy+.05,-.06,.11,.26,.22);
        }
      }
      P('cyl','#efe4c8',.28,1.72,-.12,.06,.16,.06);
      const cf=P('cone','#ffae33',.28,1.84,-.12,.06,.11,.06,{em:'#ff941a',ei:1});
      if(fxOut)fxOut.flames.push({item,meshes:[cf],baseH:[.11],on:true});
    }else if(k==='chest'){
      P('box',c||'#6b4523',0,.2,0,.78,.36,.52);
      P('cyl',c||'#6b4523',0,.38,0,.5,.78,.5,{rz:Math.PI/2});
      P('box',iron,-.26,.28,0,.07,.46,.55);
      P('box',iron,.26,.28,0,.07,.46,.55);
      P('box',gold,0,.3,.28,.12,.15,.06);
    }else if(k==='fireplace'){
      P('box',stone,0,.64,-.16,.98,1.28,.6);
      P('box',stoneDk,-.38,.36,.08,.24,.72,.26);
      P('box',stoneDk,.38,.36,.08,.24,.72,.26);
      P('box',stoneDk,0,.98,.08,.96,.56,.26);
      P('box',stone,0,1.72,-.2,.62,1.12,.48);
      P('box','#1e1a18',0,.32,.02,.56,.6,.28);
      P('box',darkOak,0,1.28,-.06,1.06,.12,.72);
      P('cyl','#4f331c',-.08,.12,.08,.1,.44,.1,{rz:1.25});
      P('cyl','#3f2715',.08,.12,.06,.1,.44,.1,{rz:-1.2});
      const fl1=P('cone','#ff7b1c',0,.32,.08,.34,.46,.28,{em:'#ff6600',ei:.95});
      const fl2=P('cone','#ffd247',.03,.27,.1,.19,.3,.18,{em:'#ffbc1f',ei:1.0});
      P('cyl','#efe4c8',-.34,1.4,.14,.05,.14,.05);
      P('cyl','#efe4c8',.34,1.4,.14,.05,.14,.05);
      if(fxOut)fxOut.flames.push({item,meshes:[fl1,fl2],baseH:[.46,.3],on:true});
    }else if(k==='lamp'){
      P('cyl',iron,0,.04,0,.32,.08,.32);
      P('cyl',iron,0,.6,0,.06,1.12,.06);
      P('box',iron,0,1.12,0,.34,.05,.05);
      P('cyl','#efe4c8',0,1.22,0,.07,.18,.07);
      P('cyl','#efe4c8',-.14,1.2,0,.06,.14,.06);
      P('cyl','#efe4c8',.14,1.2,0,.06,.14,.06);
      const col=c||'#ffae33';
      const f0=P('cone',col,0,1.36,0,.08,.14,.08,{em:col,ei:1.0});
      const f1=P('cone',col,-.14,1.31,0,.07,.11,.07,{em:col,ei:1.0});
      const f2=P('cone',col,.14,1.31,0,.07,.11,.07,{em:col,ei:1.0});
      if(fxOut){
        fxOut.lamps.push({item,meshes:[f0,f1,f2],on:true});
        fxOut.flames.push({item,meshes:[f0,f1,f2],baseH:[.14,.11,.11],on:true});
      }
    }else if(k==='desk'){
      P('box',c||'#634124',0,.52,0,.92,.08,.64);
      P('box',darkOak,-.38,.26,0,.12,.52,.56);
      P('box',darkOak,.38,.26,0,.12,.52,.56);
      P('box',darkOak,0,.18,-.18,.74,.08,.08);
      P('box','#ebdcb9',-.1,.58,.02,.38,.025,.32);
      P('cyl','#e3d1a6',-.3,.58,.02,.05,.32,.05,{rx:Math.PI/2});
      P('cyl',iron,.2,.6,-.1,.07,.1,.07);
      P('cyl','#f5f0e6',.23,.7,-.1,.025,.22,.025,{rz:-.35});
      P('cyl','#efe4c8',.32,.64,.14,.06,.16,.06);
      const mf=P('cone','#ffae33',.32,.76,.14,.06,.1,.06,{em:'#ff941a',ei:1});
      if(fxOut)fxOut.flames.push({item,meshes:[mf],baseH:[.1],on:true});
    }else if(k==='rug'){
      const rc=c||'#7c2836';
      P('box','#c9a45c',0,.016,0,.98,.02,.98);
      P('box',rc,0,.021,0,.86,.02,.86);
      P('box','#d9c496',0,.025,0,.62,.02,.62);
      P('box',rc,0,.029,0,.42,.02,.42);
    }else if(k==='plant'){
      P('cyl','#9c5234',0,.22,0,.38,.44,.38);
      P('ball','#a85a3b',0,.26,0,.56,.46,.56);
      P('cyl','#8a462b',0,.48,0,.28,.12,.28);
      P('dome',c||'#3d6e41',0,.62,0,.52,.44,.52);
      P('ball','#59874f',.1,.72,.08,.24,.24,.24);
    }else if(k==='stove'){
      P('box',stone,0,.36,0,.92,.72,.76);
      P('box',oak,0,.74,0,.94,.07,.78);
      P('ball',iron,-.18,.86,-.04,.46,.34,.46);
      P('cyl','#b87a38',-.18,.94,-.04,.32,.04,.32);
      P('dome','#c48b48',.22,.82,.1,.26,.16,.2);
      P('cyl','#8a4a2b',.28,.88,-.16,.13,.22,.13);
    }else if(k==='barrel'){
      P('cyl',c||'#6b4523',0,.38,0,.62,.76,.62);
      P('cyl',iron,0,.18,0,.65,.06,.65);
      P('cyl',iron,0,.58,0,.65,.06,.65);
      P('cyl',darkOak,0,.2,.34,.06,.12,.06,{rx:Math.PI/2});
    }else if(k==='armor'){
      P('box',darkOak,0,.06,0,.54,.12,.44);
      P('cyl',oak,0,.72,0,.08,1.26,.08);
      P('box',oak,0,1.06,0,.58,.08,.08);
      P('box','#7d848a',0,.92,0,.4,.46,.22);
      P('dome','#8c949c',0,1.3,0,.3,.34,.3);
      P('box',c||'#7c2836',.26,.72,.14,.32,.44,.06);
      P('box',gold,.26,.72,.175,.1,.24,.03);
    }else if(k==='wall'){
      const wc=c||hsStyle.intWall||'#d8cab0',tc=hsStyle.trim||'#4a321e';
      P('box',stone,0,.36,0,1,.72,1);
      P('box',wc,0,1.62,0,1,1.8,1);
      P('box',tc,0,.74,0,1.03,.1,1.03);
      P('box',tc,0,2.48,0,1.03,.12,1.03);
      P('box',tc,-.44,1.26,0,.12,2.52,1.03);
      P('box',tc,.44,1.26,0,.12,2.52,1.03);
    }else if(k==='arch'){
      const tc=hsStyle.trim||'#4a321e';
      P('box',stone,-.42,1.26,0,.2,2.52,.42);
      P('box',stone,.42,1.26,0,.2,2.52,.42);
      P('box',stoneDk,0,2.24,0,1,.56,.42);
      P('box',tc,0,1.94,0,1,.1,.46);
    }else{
      const co=customObjById(k);
      if(co&&co.parts&&co.parts.length){
        co.parts.forEach(p=>{
          const m=P(p.g,p.c,p.x,p.y,p.z,p.sx,p.sy,p.sz,p.em?{em:p.c,ei:.5}:{});
          if(p.rx||p.ry||p.rz)m.rotation.set((p.rx||0)*Math.PI/180,(p.ry||0)*Math.PI/180,(p.rz||0)*Math.PI/180);
        });
      }else{
        P('box','#a8324a',0,.3,0,.5,.5,.5);
      }
    }
    g.rotation.y=(item.rot||0)*Math.PI/2;
    parent.add(g);
    return g;
  }

  /* ─── Dış Görünüm Önizlemesi (Ev / Konak / 3×3 & 5×5 Burçlu Kale!) ─── */
  function buildExteriorPreview(geoSet,hs,parent){
    const P=(gn,col,x,y,z,sx,sy,sz,o)=>addPiece(geoSet,gn,col,x,y,z,sx,sy,sz,parent,o);
    const st=hs.style||{};
    const wc=st.extWall||'#d8cab0',rc=st.extRoof||'#7a3b2e',tc=st.trim||'#4a321e';
    const fp=hs.footprint||1,two=(hs.stories||1)>=2,three=(hs.stories||1)>=3;
    const isCastle=st.roofType==='castle'||fp>=3;
    const wOpts=st.warmLight!==false?{em:'#ff9d2e',ei:.7}:{};

    if(isCastle){
      const span=fp>=5?4.6:fp>=3?3.6:2.6,half=span/2;
      const wallCol=wc==='#d8cab0'?'#8a8d91':wc,stoneDk='#626569',iron='#2c2f34';
      const wallH=fp>=5?1.65:1.35,wallT=.36;
      P('box','#5d7d47',0,-.1,0,span+2.4,.2,span+2.4);
      P('box','#777a7e',0,.06,0,span+.2,.12,span+.2);
      P('box',wallCol,0,wallH/2+.08,-half+wallT/2,span,wallH,wallT);
      P('box',wallCol,-half+wallT/2,wallH/2+.08,0,wallT,wallH,span);
      P('box',wallCol,half-wallT/2,wallH/2+.08,0,wallT,wallH,span);
      const gateW=span*.28,sideW=(span-gateW)/2;
      P('box',wallCol,-half+sideW/2,wallH/2+.08,half-wallT/2,sideW,wallH,wallT);
      P('box',wallCol,half-sideW/2,wallH/2+.08,half-wallT/2,sideW,wallH,wallT);
      P('box',stoneDk,0,wallH+.16,half-wallT/2,gateW+.44,.48,wallT+.2);
      P('box',iron,0,wallH*.46+.08,half-.02,gateW*.78,wallH*.74,.08);
      const mCnt=fp>=5?7:5,mSz=span/(mCnt*2.1);
      for(let mi=0;mi<mCnt;mi++){
        const p=-half+.32+(mi/(mCnt-1))*(span-.64);
        P('box',stoneDk,p,wallH+.18,-half+wallT/2,mSz,.2,wallT+.05);
        P('box',stoneDk,p,wallH+.18,half-wallT/2,mSz,.2,wallT+.05);
        P('box',stoneDk,-half+wallT/2,wallH+.18,p,wallT+.05,.2,mSz);
        P('box',stoneDk,half-wallT/2,wallH+.18,p,wallT+.05,.2,mSz);
      }
      const tRad=fp>=5?.56:.46,tH=wallH+.82;
      for(const [cx,cz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
        const tx=cx*(half-.04),tz=cz*(half-.04);
        P('cyl',wallCol,tx,tH/2+.08,tz,tRad*2,tH,tRad*2);
        P('cyl',stoneDk,tx,tH+.15,tz,tRad*2.24,.18,tRad*2.24);
        P('cone',rc,tx,tH+.24+tRad*.95,tz,tRad*2.38,tRad*1.9,tRad*2.38);
        P('cyl',tc,tx,tH+.24+tRad*2.15,tz,.04,.5,.04);
        P('box',rc,tx+.18,tH+.24+tRad*2.25,tz,.34,.18,.04);
      }
      const kW=span*.46,kH=wallH+(three?1.7:two?1.15:.7);
      P('box',wallCol,0,kH/2+.08,-span*.06,kW,kH,kW*.9);
      P('box',stoneDk,0,kH+.15,-span*.06,kW+.2,.18,kW*.9+.2);
      P('cyl',tc,0,kH+.65,-span*.06,.05,.9,.05);
      P('box',rc,.3,kH+.92,-span*.06,.56,.3,.05);
      P('box','#ffbe55',-kW*.24,kH-.35,kW*.45-span*.06+.03,.22,.3,.04,wOpts);
      P('box','#ffbe55',kW*.24,kH-.35,kW*.45-span*.06+.03,.22,.3,.04,wOpts);
      if(two){
        P('box','#ffbe55',-kW*.24,wallH+.1,kW*.45-span*.06+.03,.2,.26,.04,wOpts);
        P('box','#ffbe55',kW*.24,wallH+.1,kW*.45-span*.06+.03,.2,.26,.04,wOpts);
      }
      return;
    }

    const sx=clamp(1.7+(hs.w-6)*.14,1.7,2.4),sz=clamp(1.6+(hs.d-6)*.14,1.6,2.3);
    P('box','#5d7d47',0,-.08,0,5.2,.16,5.2);
    P('box','#9e8e72',0,.01,sz/2+.65,.72,.04,1.25);
    P('box','#6e7073',0,.2,0,sx+.24,.4,sz+.24);
    P('box',wc,0,.92,0,sx,1.16,sz);
    for(const [cx,cz] of [[-1,-1],[1,-1],[-1,1],[1,1]])P('box',tc,cx*(sx/2+.01),.92,cz*(sz/2+.01),.12,1.2,.12);
    P('box',tc,0,.44,0,sx+.06,.09,sz+.06);
    P('box',tc,0,1.46,0,sx+.12,.11,sz+.12);
    let roofY=1.5;
    if(two){
      const sx2=sx+.18,sz2=sz+.18;
      P('box',wc,0,2.04,0,sx2,1.06,sz2);
      for(const [cx,cz] of [[-1,-1],[1,-1],[-1,1],[1,1]])P('box',tc,cx*(sx2/2+.01),2.04,cz*(sz2/2+.01),.12,1.08,.12);
      P('box',tc,0,2.56,0,sx2+.08,.1,sz2+.08);
      roofY=2.6;
    }
    const rSx=two?sx+.18:sx,rSz=two?sz+.18:sz;
    if(st.roofType==='flat'){
      P('box',rc,0,roofY+.1,0,rSx+.2,.2,rSz+.2);
      P('box',tc,0,roofY+.24,0,rSx+.1,.1,rSz+.1);
    }else if(st.roofType==='dome'){
      P('dome',rc,0,roofY,0,rSx+.3,1.4,rSz+.3);
    }else{
      P('pyr',rc,0,roofY+.6,0,rSx*1.4,1.24,rSz*1.4,{ry:Math.PI/4});
    }
    const door=getDoorSpec(hs);
    const dRot={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2}[door.wall]||0;
    const dg=new THREE.Group();dg.rotation.y=dRot;parent.add(dg);
    const dDist=(door.wall==='E'||door.wall==='W')?sx/2:sz/2;
    addPiece(geoSet,'box',tc,0,.64,dDist+.04,.48,.92,.09,dg);
    addPiece(geoSet,'box','#303338',0,.82,dDist+.09,.44,.05,.02,dg);
    addPiece(geoSet,'box','#303338',0,.46,dDist+.09,.44,.05,.02,dg);
    addPiece(geoSet,'ball','#c99a2e',.14,.62,dDist+.1,.08,.08,.08,dg);
    const wins=getWinSet(hs);
    const putExtWin=(wx,wy,wz,rotY)=>{
      const wg=new THREE.Group();wg.position.set(wx,wy,wz);wg.rotation.y=rotY;parent.add(wg);
      addPiece(geoSet,'box',tc,0,0,0,.36,.38,.06,wg);
      addPiece(geoSet,'box','#ffbe55',0,0,.02,.26,.28,.04,wg,wOpts);
      addPiece(geoSet,'box',tc,0,0,.045,.26,.04,.02,wg);
      addPiece(geoSet,'box',tc,0,0,.045,.04,.28,.02,wg);
    };
    wins.forEach(s=>{
      const m=String(s).match(/^(?:(-?\d+):)?([NSEW]):(\d+)$/);
      if(!m)return;
      const fl=m[1]!=null?+m[1]:0,wl=m[2],p=+m[3];
      if(fl<0||fl>=(hs.stories||1))return;
      const curSx=fl?sx+.18:sx,curSz=fl?sz+.18:sz;
      const wy=fl?2.04:.96;
      const frac=(wl==='N'||wl==='S')?((p+.5)/hs.w-.5)*curSx*.78:((p+.5)/hs.d-.5)*curSz*.78;
      if(wl==='S')putExtWin(frac,wy,curSz/2+.02,0);
      else if(wl==='N')putExtWin(frac,wy,-curSz/2-.02,Math.PI);
      else if(wl==='E')putExtWin(curSx/2+.02,wy,frac,Math.PI/2);
      else if(wl==='W')putExtWin(-curSx/2-.02,wy,frac,-Math.PI/2);
    });
    if((hs.items||[]).some(it=>it.kind==='fireplace'||it.kind==='stove')){
      P('box','#777a7d',rSx*.24,roofY+.66,-rSz*.2,.34,1.18,.34);
    }
  }

  /* ─── Çok Katlı Orta Çağ İç Mekânı (Zindan -1 · 1. Kat · 2. Kat · 3. Kat Mazgallı Teras) ─── */
  function buildHouseInterior3D(geoSet,hs,parent,opts={}){
    const w=hs.w||8,d=hs.d||8,h=hs.wallH||3.1,stories=hs.stories||1,hasB=!!hs.basement;
    const st=hs.style||{};
    const intWall=st.intWall||'#d8cab0',trim=st.trim||'#4a321e';
    const stone='#75777a',stoneDk='#5b5d60',dungStone='#4a4d52',dungDk='#3c3f44',iron='#303338';
    const baseFloor=st.floor||'wood';
    const door=getDoorSpec(hs);
    const wins=getWinSet(hs);
    const night=!!opts.night;
    const warm=st.warmLight!==false;
    const isCastle=st.roofType==='castle'||(hs.footprint||1)>=3;
    const fx={flames:[],lamps:[],floorMap:new Map(),wallsMap:new Map()};

    const winGlass=night?(warm?'#d98b32':'#2c4770'):(warm?'#f0d8a8':'#aed6e8');
    const winEm=night?(warm?'#c7751c':'#1d3559'):(warm?'#e0be7b':'#8ec4de');
    const winEi=night?(warm?.75:.4):.52;
    const wt=.2,wainH=.74;

    const minFl=hasB?-1:0,maxFl=stories-1;
    for(let fl=minFl;fl<=maxFl;fl++){
      const fg=new THREE.Group();
      fg.position.y=fl*h;
      parent.add(fg);
      fx.floorMap.set(fl,fg);
      const walls={N:null,S:null,E:null,W:null};
      fx.wallsMap.set(fl,walls);

      const isTerrace=fl===2&&isCastle;
      const isDungeon=fl===-1;
      const belowStairs=fl>minFl?getStairsOnFloor(hs,fl-1):[];
      const stairHoleSet=new Set(belowStairs.map(it=>`${it.gx},${it.gz}`));

      if(fl===minFl){
        addPiece(geoSet,'box','#26201c',0,-.13,0,w+.55,.22,d+.55,fg);
      }
      for(let gz=0;gz<d;gz++)for(let gx=0;gx<w;gx++){
        if(stairHoleSet.has(`${gx},${gz}`)){
          /* Alt kattan çıkan merdiven açıklığı + korkuluk */
          const wx=gx-w/2+.5,wz=gz-d/2+.5;
          const stIt=belowStairs.find(it=>it.gx===gx&&it.gz===gz);
          const openDir=stIt?(stIt.rot||0):0;
          const openSide=openDir===0?0:openDir===1?3:openDir===2?2:1;
          const railCol=isDungeon||isTerrace?stoneDk:trim;
          [[0,wx,wz-.47,.96,.06],[1,wx+.47,wz,.06,.96],[2,wx,wz+.47,.96,.06],[3,wx-.47,wz,.06,.96]].forEach(([sd,rx,rz,rsx,rsz])=>{
            if(sd===openSide)return;
            addPiece(geoSet,'box',railCol,rx,.78,rz,rsx,.07,rsz,fg);
            addPiece(geoSet,'box',railCol,rx,.42,rz,rsx,.05,rsz,fg);
          });
          for(const [cx,cz] of [[-.46,-.46],[.46,-.46],[-.46,.46],[.46,.46]]){
            addPiece(geoSet,'box',railCol,wx+cx,.42,wz+cz,.08,.86,.08,fg);
          }
          continue;
        }
        const defFk=isDungeon||isTerrace?'stone':baseFloor;
        const fk=(hs.floors&&hs.floors[floorKey(fl,gx,gz)])||defFk;
        const fs=FLOOR_STYLES[fk]||FLOOR_STYLES.wood;
        const col=isDungeon?(((gx+gz)&1)?'#515459':'#46494e'):(((gx+gz)&1)?fs.b:fs.a);
        const wx=gx-w/2+.5,wz=gz-d/2+.5;
        addPiece(geoSet,'box',col,wx,fl!==minFl?-.04:-.01,wz,.99,fl!==minFl?.1:.04,.99,fg);
        if(fk==='wood'&&!isDungeon){
          const dy=fl!==minFl?.014:.012;
          addPiece(geoSet,'box','#4f341d',wx,dy,wz-.24,.98,.006,.02,fg);
          addPiece(geoSet,'box','#4f341d',wx,dy,wz+.24,.98,.006,.02,fg);
        }
      }

      const buildWall=dir=>{
        const wg=new THREE.Group();fg.add(wg);walls[dir]=wg;
        const horiz=(dir==='N'||dir==='S');
        const len=horiz?w:d;
        const seg=(idx,locY,locZ,sx,sy,sz,col,o)=>{
          const along=idx-len/2+.5;
          if(dir==='N')return addPiece(geoSet,'box',col,along,locY,-d/2-locZ,sx,sy,sz,wg,o);
          if(dir==='S')return addPiece(geoSet,'box',col,along,locY,d/2+locZ,sx,sy,sz,wg,o);
          if(dir==='E')return addPiece(geoSet,'box',col,w/2+locZ,locY,along,sz,sy,sx,wg,o);
          return addPiece(geoSet,'box',col,-w/2-locZ,locY,along,sz,sy,sx,wg,o);
        };
        for(let i=0;i<len;i++){
          if(isTerrace){
            /* 3. Kat: Açık Gökyüzü Mazgallı Kale Terası! */
            seg(i,.52,wt/2,1.02,1.04,wt,i&1?stone:stoneDk);
            if(i%2===0)seg(i,1.26,wt/2,.62,.46,wt+.04,stoneDk); /* mazgal dişi */
            continue;
          }
          const isDoor=fl===0&&door.wall===dir&&door.pos===i;
          const isWin=!isDungeon&&wins.has(winKey(fl,dir,i));
          if(isDoor){
            seg(i,h-.48,wt/2,1.02,.96,wt,isCastle?stone:intWall);
            seg(i,2.14,0,1.04,.14,wt+.08,trim);
            const post=sOff=>{
              const al=i-len/2+.5+sOff;
              if(dir==='N')addPiece(geoSet,'box',trim,al,1.06,-d/2,.12,2.12,wt+.08,wg);
              else if(dir==='S')addPiece(geoSet,'box',trim,al,1.06,d/2,.12,2.12,wt+.08,wg);
              else if(dir==='E')addPiece(geoSet,'box',trim,w/2,1.06,al,wt+.08,2.12,.12,wg);
              else addPiece(geoSet,'box',trim,-w/2,1.06,al,wt+.08,2.12,.12,wg);
            };
            post(-.46);post(.46);
            const al=i-len/2+.5;
            if(dir==='N'){
              addPiece(geoSet,'box',stoneDk,al,.03,-d/2+.06,1,.06,.24,fg);
              addPiece(geoSet,'box','#7c2836',al,.02,-d/2+.42,.88,.024,.52,fg);
              addPiece(geoSet,'box','#d4b472',al,.024,-d/2+.42,.68,.02,.34,fg);
            }else if(dir==='S'){
              addPiece(geoSet,'box',stoneDk,al,.03,d/2-.06,1,.06,.24,fg);
              addPiece(geoSet,'box','#7c2836',al,.02,d/2-.42,.88,.024,.52,fg);
              addPiece(geoSet,'box','#d4b472',al,.024,d/2-.42,.68,.02,.34,fg);
            }else if(dir==='E'){
              addPiece(geoSet,'box',stoneDk,w/2-.06,.03,al,.24,.06,1,fg);
              addPiece(geoSet,'box','#7c2836',w/2-.42,.02,al,.52,.024,.88,fg);
              addPiece(geoSet,'box','#d4b472',w/2-.42,.024,al,.34,.02,.68,fg);
            }else{
              addPiece(geoSet,'box',stoneDk,-w/2+.06,.03,al,.24,.06,1,fg);
              addPiece(geoSet,'box','#7c2836',-w/2+.42,.02,al,.52,.024,.88,fg);
              addPiece(geoSet,'box','#d4b472',-w/2+.42,.024,al,.34,.02,.68,fg);
            }
          }else if(isWin){
            seg(i,wainH/2,wt/2,1.02,wainH,wt,fl>0&&!isCastle?trim:stone);
            seg(i,.98,wt/2,1.02,.48,wt,isCastle?stone:intWall);
            seg(i,h-.38,wt/2,1.02,.76,wt,isCastle?stone:intWall);
            seg(i,1.22,0,1.04,.1,wt+.1,stoneDk);
            seg(i,h-.74,0,1.04,.1,wt+.08,trim);
            seg(i,1.76,wt*.35,.78,1.0,.05,winGlass,{em:winEm,ei:winEi});
            seg(i,1.76,wt*.25,.78,.05,.08,iron);
            seg(i,1.76,wt*.25,.05,1.0,.08,iron);
            const wPost=o=>{
              const al=i-len/2+.5+o;
              if(dir==='N')addPiece(geoSet,'box',trim,al,1.76,-d/2-wt*.2,.12,1.08,wt+.04,wg);
              else if(dir==='S')addPiece(geoSet,'box',trim,al,1.76,d/2+wt*.2,.12,1.08,wt+.04,wg);
              else if(dir==='E')addPiece(geoSet,'box',trim,w/2+wt*.2,1.76,al,wt+.04,1.08,.12,wg);
              else addPiece(geoSet,'box',trim,-w/2-wt*.2,1.76,al,wt+.04,1.08,.12,wg);
            };
            wPost(-.44);wPost(.44);
          }else if(isDungeon){
            /* Zindan: Karanlık kesme taş duvarlar + yüksek demir mazgal */
            seg(i,h/2,wt/2,1.02,h,wt,i&1?dungStone:dungDk);
            if(i%3===1){
              seg(i,h-.45,0,.5,.26,wt+.06,'#1a1e24');
              seg(i,h-.45,-.01,.05,.26,wt+.08,iron);
            }
          }else if(isCastle){
            /* Kale içi: Yontma taş kale duvarları + taş sütunlar */
            seg(i,wainH/2,wt/2,1.02,wainH,wt,i&1?stoneDk:stone);
            seg(i,wainH+(h-wainH)/2,wt/2,1.02,h-wainH,wt,i&1?intWall:stone);
            seg(i,h-.08,-.02,1.02,.16,.1,stoneDk);
          }else{
            seg(i,wainH/2,wt/2,1.02,wainH,wt,fl>0?(i&1?'#5c3e24':'#52361f'):(i&1?stone:stoneDk));
            seg(i,wainH+(h-wainH)/2,wt/2,1.02,h-wainH,wt,intWall);
            seg(i,wainH+.04,-.02,1.02,.09,.06,trim);
            seg(i,h-.08,-.02,1.02,.14,.09,trim);
          }
          if(!isTerrace&&!isDoor&&!isWin&&(i===0||i===len-1||i%2===0)){
            const px=i-len/2+.06;
            const pCol=isDungeon?dungDk:(isCastle?stoneDk:trim);
            if(dir==='N')addPiece(geoSet,'box',pCol,px,h/2,-d/2+.02,.12,h,.1,wg);
            else if(dir==='S')addPiece(geoSet,'box',pCol,px,h/2,d/2-.02,.12,h,.1,wg);
            else if(dir==='E')addPiece(geoSet,'box',pCol,w/2-.02,h/2,px,.1,h,.12,wg);
            else addPiece(geoSet,'box',pCol,-w/2+.02,h/2,px,.1,h,.12,wg);
          }
        }
      };

      buildWall('N');buildWall('S');buildWall('E');buildWall('W');

      (hs.items||[]).forEach(it=>{
        if((it.fl||0)!==fl)return;
        const mfg=buildFurnitureMesh(geoSet,it,fg,fx,st,h);
        mfg.position.set(it.gx-w/2+.5,0,it.gz-d/2+.5);
      });
    }

    return fx;
  }

  /* ═══════════════════════════════════════════════════
     BÖLÜM 1: EV & KALE TASARIMCISI PENCERESİ (#houseDlg)
  ═══════════════════════════════════════════════════ */
  let curHouseId='',editFloor=0,activeToolKind='bed',activeRot=0,activeFloorBrush='',planMode='item',useCustomColor=false;
  let pvR=null,pvScene=null,pvCam=null,pvRoot=null,pvHemi=null,pvSun=null,pvG=null,pvRaf=0;
  let pvYaw=.55,pvPitch=.62,pvDist=12.5,pvNight=false,pvExterior=false,pvDrag=null,pvFx=null,pvClock=0;

  function ensureHousesArr(){S.houses=Array.isArray(S.houses)?S.houses:[]}
  function getCurHouse(){
    ensureHousesArr();
    let h=S.houses.find(x=>x.id===curHouseId);
    if(!h&&S.houses.length){h=S.houses[0];curHouseId=h.id}
    return h||null;
  }

  function createHouse(tplKey='cottage'){
    ensureHousesArr();
    const fn=TEMPLATES[tplKey]||TEMPLATES.cottage;
    const raw=fn();
    raw.id=uid('hs_');
    if(S.houses.length)raw.name=`${raw.name} ${S.houses.length+1}`;
    const hs=normHouse(raw,S.houses.length);
    S.houses.push(hs);
    curHouseId=hs.id;
    editFloor=0;
    syncWorldReferences();
    return hs;
  }

  function syncWorldReferences(){
    if(typeof rebuildMapObjTools==='function')rebuildMapObjTools();
    if(typeof renderGameBuildBar==='function')renderGameBuildBar();
    if(inHouse&&activeInteriorHouse&&activeInteriorHouse.id===curHouseId){
      const minF=activeInteriorHouse.basement?-1:0,maxF=(activeInteriorHouse.stories||1)-1;
      curFloor=clamp(curFloor,minF,maxF);
      rebuildLiveInterior();
    }
  }

  function disposeChildren(grp){
    if(!grp)return;
    grp.traverse(o=>{if(o.material&&typeof o.material.dispose==='function')o.material.dispose()});
    grp.clear();
  }

  function sizePreviewNow(){
    if(!pvR||!pvCam)return false;
    const host=$('hsPrev');
    if(!host||host.clientWidth<=0||host.clientHeight<=0)return false;
    const w=host.clientWidth,h=host.clientHeight;
    const pr=pvR.getPixelRatio();
    const pw=Math.round(w*pr),ph=Math.round(h*pr);
    if(pvR.domElement.width!==pw||pvR.domElement.height!==ph){
      pvR.setSize(w,h,false);
      pvCam.aspect=w/h;
      pvCam.updateProjectionMatrix();
    }
    return true;
  }

  function initHousePreview(){
    if(pvR)return;
    const host=$('hsPrev');if(!host)return;
    try{
      pvR=new THREE.WebGLRenderer({antialias:true,alpha:false});
      pvR.setPixelRatio(Math.min(devicePixelRatio,1.75));
      pvR.toneMapping=THREE.ACESFilmicToneMapping;
      pvR.toneMappingExposure=1.08;
      pvR.domElement.style.width='100%';
      pvR.domElement.style.height='100%';
      pvR.domElement.style.display='block';
      host.textContent='';
      host.appendChild(pvR.domElement);
      if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>renderPreviewFrame()).observe(host);
      pvG=makeGeoSet();
      pvScene=new THREE.Scene();
      pvScene.background=new THREE.Color('#231d18');
      pvCam=new THREE.PerspectiveCamera(42,1,.1,90);
      pvHemi=new THREE.HemisphereLight(0xffe9c7,0x453528,.98);
      pvSun=new THREE.DirectionalLight(0xffdca8,.92);
      pvSun.position.set(8,14,9);
      pvScene.add(pvHemi,pvSun);
      pvRoot=new THREE.Group();
      pvScene.add(pvRoot);

      host.addEventListener('pointerdown',e=>{pvDrag=[e.clientX,e.clientY];host.setPointerCapture?.(e.pointerId)});
      host.addEventListener('pointermove',e=>{
        if(!pvDrag)return;
        pvYaw-=(e.clientX-pvDrag[0])*.012;
        pvPitch=clamp(pvPitch+(e.clientY-pvDrag[1])*.01,.18,1.32);
        pvDrag=[e.clientX,e.clientY];
      });
      const end=e=>{pvDrag=null;try{host.releasePointerCapture?.(e.pointerId)}catch(_){}};
      host.addEventListener('pointerup',end);host.addEventListener('pointercancel',end);
      host.addEventListener('wheel',e=>{e.preventDefault();pvDist=clamp(pvDist*(e.deltaY>0?1.1:.9),4,28)},{passive:false});
    }catch(e){
      host.textContent='3D önizleme başlatılamadı.';
    }
  }

  function applyCutawayToWalls(walls,yawRad){
    if(!walls)return;
    const sx=Math.sin(yawRad),cz=Math.cos(yawRad);
    const setW=(grp,hide)=>{if(!grp)return;grp.scale.y=hide?.07:1;grp.position.y=0};
    setW(walls.S,cz>.18);
    setW(walls.N,cz<-.18);
    setW(walls.E,sx>.18);
    setW(walls.W,sx<-.18);
  }

  function applyCutawayForFx(fx,activeFl,yawRad){
    if(!fx||!fx.floorMap)return;
    fx.floorMap.forEach((fg,fl)=>{
      fg.visible=fl<=activeFl;
      const wObj=fx.wallsMap.get(fl);
      if(wObj)applyCutawayToWalls(wObj,yawRad);
    });
  }

  function renderPreviewFrame(){
    if(!pvR||!pvScene||!pvCam)return;
    sizePreviewNow();
    const hs=getCurHouse();
    const flY=hs&&!pvExterior?editFloor*(hs.wallH||3.1):0;
    if(!pvExterior&&pvFx)applyCutawayForFx(pvFx,editFloor,pvYaw);
    const fp=hs?.footprint||1,two=hs&&(hs.stories||1)>=2;
    const d=pvExterior?Math.min(pvDist,fp>=5?11.5:fp>=3?9.5:two?8.6:7.2):pvDist;
    const ty=pvExterior?(fp>=3?1.5:two?1.4:.95):(flY+.85);
    pvCam.position.set(d*Math.cos(pvPitch)*Math.sin(pvYaw),ty+d*Math.sin(pvPitch),d*Math.cos(pvPitch)*Math.cos(pvYaw));
    pvCam.lookAt(0,ty,0);
    pvR.render(pvScene,pvCam);
  }

  function rebuildPreview3D(){
    const hs=getCurHouse();
    if(!hs||!pvRoot||!pvG)return;
    disposeChildren(pvRoot);
    pvFx=null;
    if(pvExterior){
      buildExteriorPreview(pvG,hs,pvRoot);
      pvScene.background=new THREE.Color(pvNight?'#131e33':'#a9c4cc');
    }else{
      pvFx=buildHouseInterior3D(pvG,hs,pvRoot,{night:pvNight});
      const isTerr=editFloor===2&&(hs.style?.roofType==='castle'||(hs.footprint||1)>=3);
      pvScene.background=new THREE.Color(isTerr?(pvNight?'#0d182b':'#78a7c7'):(pvNight?'#141114':'#241d18'));
    }
    if(pvHemi&&pvSun){
      pvHemi.intensity=pvNight?.58:1.0;
      pvSun.intensity=pvNight?.42:.92;
      pvSun.color.setHex(pvNight?0x9ab4e8:0xffdca8);
    }
    if($('hsMeta')){
      const fp=hs.footprint||1;
      const flInfo=getFloorLabel(editFloor,hs);
      $('hsMeta').textContent=`${fp}×${fp} Harita · ${hs.w}×${hs.d} Oda · ${flInfo} · ${(hs.items||[]).length} eşya`;
    }
    renderPreviewFrame();
  }

  function startPreviewLoop(){
    if(pvRaf||!pvR)return;
    let lastT=performance.now();
    const step=now=>{
      if(!$('houseDlg')?.open){pvRaf=0;return}
      pvRaf=requestAnimationFrame(step);
      const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;
      pvClock+=dt;
      if(pvExterior&&!pvDrag)pvYaw+=dt*.35;
      if(pvFx&&pvFx.flames.length){
        pvFx.flames.forEach((f,i)=>{
          const s=1+Math.sin(pvClock*11+i*2)*.14;
          f.meshes.forEach((m,mi)=>{m.scale.y=(f.baseH[mi]||.2)*s});
        });
      }
      renderPreviewFrame();
    };
    pvRaf=requestAnimationFrame(step);
  }

  function edgeWallForCell(hs,gx,gz){
    const w=hs.w,d=hs.d;
    const onN=gz===0,onS=gz===d-1,onW=gx===0,onE=gx===w-1;
    if(!onN&&!onS&&!onW&&!onE)return null;
    if(onN&&gx>0&&gx<w-1)return {wall:'N',pos:gx};
    if(onS&&gx>0&&gx<w-1)return {wall:'S',pos:gx};
    if(onW&&gz>0&&gz<d-1)return {wall:'W',pos:gz};
    if(onE&&gz>0&&gz<d-1)return {wall:'E',pos:gz};
    if(onN)return {wall:'N',pos:gx};
    if(onS)return {wall:'S',pos:gx};
    if(onW)return {wall:'W',pos:gz};
    return {wall:'E',pos:gz};
  }

  function renderGrid2D(){
    const hs=getCurHouse(),grid=$('hsGrid');
    if(!hs||!grid)return;
    const minF=hs.basement?-1:0,maxF=(hs.stories||1)-1;
    editFloor=clamp(editFloor,minF,maxF);
    const cellSz=hs.w>10||hs.d>10?20:24;
    grid.style.gridTemplateColumns=`repeat(${hs.w}, ${cellSz}px)`;
    grid.textContent='';
    const byPos=new Map();
    (hs.items||[]).forEach(it=>{
      if((it.fl||0)===editFloor)byPos.set(`${it.gx},${it.gz}`,it);
    });
    const belowStairSet=editFloor>minF?new Set(getStairsOnFloor(hs,editFloor-1).map(it=>`${it.gx},${it.gz}`)):new Set();
    const door=getDoorSpec(hs);
    const wins=getWinSet(hs);
    const dotPos=[
      {left:'50%',top:'1px',transform:'translateX(-50%)'},
      {right:'1px',top:'50%',transform:'translateY(-50%)'},
      {left:'50%',bottom:'1px',transform:'translateX(-50%)'},
      {left:'1px',top:'50%',transform:'translateY(-50%)'}
    ];
    for(let gz=0;gz<hs.d;gz++)for(let gx=0;gx<hs.w;gx++){
      const key=`${gx},${gz}`;
      const isDoor=editFloor===0&&gx===door.gx&&gz===door.gz;
      const isStairHole=belowStairSet.has(key);
      const fk=(hs.floors&&hs.floors[floorKey(editFloor,gx,gz)])||(editFloor===-1?'stone':hs.style?.floor||'wood');
      const fs=FLOOR_STYLES[fk]||FLOOR_STYLES.wood;
      const it=byPos.get(key);
      const cell=document.createElement('div');
      let cls='hsCell';
      if(isDoor)cls+=' door'+door.wall;
      if(isStairHole)cls+=' stairHole';
      if(editFloor>=0&&gz===0&&wins.has(winKey(editFloor,'N',gx)))cls+=' winN';
      if(editFloor>=0&&gz===hs.d-1&&wins.has(winKey(editFloor,'S',gx)))cls+=' winS';
      if(editFloor>=0&&gx===hs.w-1&&wins.has(winKey(editFloor,'E',gz)))cls+=' winE';
      if(editFloor>=0&&gx===0&&wins.has(winKey(editFloor,'W',gz)))cls+=' winW';
      cell.className=cls;
      cell.style.width=cellSz+'px';cell.style.height=cellSz+'px';
      cell.style.background=isStairHole?'#3b2b1d':(editFloor===-1?'#52555a':fs.ui);
      if(isStairHole){
        cell.textContent='🪜';
        cell.title='Alt kattan çıkan merdiven açıklığı (iniş)';
      }else if(isDoor&&!it){
        cell.textContent='🚪';
        cell.title='Giriş kapısı';
      }else if(it){
        const f=FURN_MAP.get(it.kind);
        const co=!f?customObjById(it.kind):null;
        cell.textContent=f?f.icon:(co?(co.smart?'⚡':'✦'):'▪');
        cell.title=`${f?f.name:(co?co.name:it.kind)} (${(it.rot||0)*90}°) — Sağ tıkla sil`;
        const dot=document.createElement('span');
        dot.className='hsRotDot';
        Object.assign(dot.style,dotPos[(it.rot||0)&3]);
        cell.appendChild(dot);
      }else{
        cell.title=`${getFloorLabel(editFloor,hs)} (${gx+1}, ${gz+1})`;
      }
      cell.onclick=()=>onGridCellClick(gx,gz,false);
      cell.oncontextmenu=e=>{e.preventDefault();onGridCellClick(gx,gz,true)};
      grid.appendChild(cell);
    }
  }

  function onGridCellClick(gx,gz,forceErase){
    const hs=getCurHouse();if(!hs)return;
    const minF=hs.basement?-1:0,maxF=(hs.stories||1)-1;
    const door=getDoorSpec(hs);
    const belowStairSet=editFloor>minF?new Set(getStairsOnFloor(hs,editFloor-1).map(it=>`${it.gx},${it.gz}`)):new Set();

    if(planMode==='door'&&!forceErase){
      editFloor=0;
      const edge=edgeWallForCell(hs,gx,gz);
      if(!edge){if($('hsPlanHint'))$('hsPlanHint').textContent='🚪 Kapı yalnızca dış duvar kenarındaki karelere koyulabilir.';return}
      const lim=(edge.wall==='N'||edge.wall==='S')?hs.w-2:hs.d-2;
      const p=clamp(edge.pos,1,Math.max(1,lim));
      hs.door={wall:edge.wall,pos:p};hs.doorX=p;
      const dKey=`${hs.door.wall}:${hs.door.pos}`;
      hs.winSlots=(hs.winSlots||[]).filter(s=>s!==dKey);
      const nd=getDoorSpec(hs);
      hs.items=(hs.items||[]).filter(it=>!((it.fl||0)===0&&it.gx===nd.gx&&it.gz===nd.gz));
      save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
      return;
    }

    if(planMode==='window'&&!forceErase){
      if(editFloor<0){if($('hsPlanHint'))$('hsPlanHint').textContent='Zindan (-1. Kat) yer altında olduğu için taş mazgallıdır.';return}
      const edge=edgeWallForCell(hs,gx,gz);
      if(!edge){if($('hsPlanHint'))$('hsPlanHint').textContent='🪟 Pencere yalnızca dış duvar kenarındaki karelere koyulabilir.';return}
      const wKey=winKey(editFloor,edge.wall,edge.pos);
      if(editFloor===0&&wKey===`${door.wall}:${door.pos}`){
        if($('hsPlanHint'))$('hsPlanHint').textContent='🚪 Kapının olduğu kareye pencere koyulamaz.';
        return;
      }
      hs.winSlots=Array.isArray(hs.winSlots)?hs.winSlots:[...getWinSet(hs)];
      const idx=hs.winSlots.indexOf(wKey);
      if(idx>=0)hs.winSlots.splice(idx,1);
      else hs.winSlots.push(wKey);
      save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
      return;
    }

    if(planMode==='floor'&&activeFloorBrush&&!forceErase){
      hs.floors=hs.floors||{};
      hs.floors[floorKey(editFloor,gx,gz)]=activeFloorBrush;
      save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
      return;
    }

    const existingIdx=(hs.items||[]).findIndex(it=>(it.fl||0)===editFloor&&it.gx===gx&&it.gz===gz);
    if(forceErase||planMode==='erase'){
      if(existingIdx>=0){
        hs.items.splice(existingIdx,1);
        save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
      }else if(belowStairSet.has(`${gx},${gz}`)){
        const sIdx=hs.items.findIndex(it=>(it.fl||0)===editFloor-1&&it.kind==='stairs'&&it.gx===gx&&it.gz===gz);
        if(sIdx>=0){hs.items.splice(sIdx,1);save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences()}
      }
      return;
    }

    if(activeToolKind==='stairs'){
      /* Merdiven: alt katta henüz merdiven yoksa o kattan bulunduğun kata bağlar; aksi halde bir üst kata çıkar */
      let targetFl=editFloor;
      if(targetFl>=maxF){
        if(targetFl>minF&&!getStairsOnFloor(hs,targetFl-1).length)targetFl=targetFl-1;
        else if((hs.stories||1)<3){hs.stories=clamp((hs.stories||1)+1,1,3)}
        else targetFl=Math.max(minF,maxF-1);
      }
      if(targetFl===0&&gx===door.gx&&gz===door.gz){
        if($('hsPlanHint'))$('hsPlanHint').textContent='🚪 Kapı önüne merdiven koyulamaz.';
        return;
      }
      const sIdx=(hs.items||[]).findIndex(it=>(it.fl||0)===targetFl&&it.gx===gx&&it.gz===gz);
      if(sIdx>=0&&hs.items[sIdx].kind==='stairs'){
        hs.items[sIdx].rot=((hs.items[sIdx].rot||0)+1)&3;
      }else{
        if(sIdx>=0)hs.items.splice(sIdx,1);
        hs.items=hs.items.filter(it=>!((it.fl||0)===targetFl+1&&it.gx===gx&&it.gz===gz));
        const item={id:uid('fi_'),kind:'stairs',gx,gz,rot:activeRot};
        if(targetFl!==0)item.fl=targetFl;
        if(useCustomColor&&$('hsItemCol'))item.color=$('hsItemCol').value;
        hs.items.push(item);
      }
      save('map');syncDesignerControls();syncWorldReferences();
      return;
    }

    if(editFloor===0&&gx===door.gx&&gz===door.gz){
      if($('hsPlanHint'))$('hsPlanHint').textContent='🚪 Kapı önü giriş-çıkış için açık kalmalı.';
      return;
    }
    if(belowStairSet.has(`${gx},${gz}`)){
      if($('hsPlanHint'))$('hsPlanHint').textContent='🪜 Merdiven açıklığı boş kalmalı (sağ tıkla merdiveni silebilirsin).';
      return;
    }
    if(existingIdx>=0&&hs.items[existingIdx].kind===activeToolKind){
      hs.items[existingIdx].rot=((hs.items[existingIdx].rot||0)+1)&3;
    }else{
      if(existingIdx>=0)hs.items.splice(existingIdx,1);
      const item={id:uid('fi_'),kind:activeToolKind,gx,gz,rot:activeRot};
      if(editFloor!==0)item.fl=editFloor;
      if(useCustomColor&&$('hsItemCol'))item.color=$('hsItemCol').value;
      hs.items.push(item);
    }
    save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
  }

  function renderPalettes(){
    const host=$('hsFurnGrid');if(!host)return;
    host.textContent='';
    FURN_LIST.forEach(f=>{
      const b=document.createElement('button');
      b.type='button';
      b.className=planMode==='item'&&activeToolKind===f.id?'on':'';
      b.textContent=`${f.icon} ${f.name}`;
      b.onclick=()=>{activeToolKind=f.id;planMode='item';activeFloorBrush='';syncDesignerControls()};
      host.appendChild(b);
    });
    const cWrap=$('hsCustomWrap'),cHost=$('hsCustomGrid');
    const cObjs=S.customObjs||[];
    if(cWrap&&cHost){
      cWrap.hidden=!cObjs.length;
      cHost.textContent='';
      cObjs.forEach(co=>{
        const b=document.createElement('button');
        b.type='button';
        b.className=planMode==='item'&&activeToolKind===co.id?'on':'';
        b.textContent=`${co.smart?'⚡':'✦'} ${co.name}`;
        b.onclick=()=>{activeToolKind=co.id;planMode='item';activeFloorBrush='';syncDesignerControls()};
        cHost.appendChild(b);
      });
    }
    const fHost=$('hsFloorBtns');
    if(fHost){
      fHost.textContent='';
      Object.entries(FLOOR_STYLES).forEach(([fk,fs])=>{
        const b=document.createElement('button');
        b.type='button';
        b.className=planMode==='floor'&&activeFloorBrush===fk?'on':'';
        const sw=document.createElement('i');sw.style.background=fs.ui;
        b.append(sw,fs.name);
        b.onclick=()=>{
          if(planMode==='floor'&&activeFloorBrush===fk){planMode='item';activeFloorBrush=''}
          else{planMode='floor';activeFloorBrush=fk}
          syncDesignerControls();
        };
        fHost.appendChild(b);
      });
      const fillAll=document.createElement('button');
      fillAll.type='button';
      fillAll.textContent='Tüm odaya uygula';
      fillAll.onclick=()=>{
        const hs=getCurHouse();if(!hs)return;
        const fk=activeFloorBrush||hs.style?.floor||'wood';
        hs.style.floor=fk;hs.floors={};
        save('map');renderGrid2D();rebuildPreview3D();syncWorldReferences();
      };
      fHost.appendChild(fillAll);
    }
  }

  function syncDesignerControls(){
    const hs=getCurHouse();
    if(hs){
      const minF=hs.basement?-1:0,maxF=(hs.stories||1)-1;
      editFloor=clamp(editFloor,minF,maxF);
    }
    const sel=$('hsSel');
    if(sel){
      sel.textContent='';
      (S.houses||[]).forEach(h=>sel.add(new Option(`${(h.footprint||1)>1?`[${h.footprint}×${h.footprint}] `:''}${h.name}`,h.id,false,h.id===hs?.id)));
    }
    if($('hsFlBBtn')){
      $('hsFlBBtn').classList.toggle('on',editFloor===-1);
      $('hsFlBBtn').textContent=hs?.basement?'Zindan':'+ Zindan';
    }
    if($('hsFl0Btn'))$('hsFl0Btn').classList.toggle('on',editFloor===0);
    if($('hsFl1Btn')){
      $('hsFl1Btn').classList.toggle('on',editFloor===1);
      $('hsFl1Btn').textContent=(hs&&(hs.stories||1)>=2)?'2. Kat':'+ 2. Kat';
    }
    if($('hsFl2Btn')){
      $('hsFl2Btn').classList.toggle('on',editFloor===2);
      const isC=hs&&(hs.style?.roofType==='castle'||(hs.footprint||1)>=3);
      $('hsFl2Btn').textContent=(hs&&(hs.stories||1)>=3)?(isC?'Teras':'3. Kat'):'+ 3. Kat';
    }
    if($('hsRotBtn'))$('hsRotBtn').textContent=`↻ ${activeRot*90}°`;
    if($('hsEraseBtn'))$('hsEraseBtn').classList.toggle('on',planMode==='erase');
    if($('hsDoorToolBtn'))$('hsDoorToolBtn').classList.toggle('on',planMode==='door');
    if($('hsWinToolBtn'))$('hsWinToolBtn').classList.toggle('on',planMode==='window');
    if($('hsViewMode'))$('hsViewMode').textContent=pvExterior?'Dış Görünüm':'İç Mekân';
    if($('hsNight'))$('hsNight').classList.toggle('on',pvNight);
    if($('hsPlanHint')){
      $('hsPlanHint').textContent=
        planMode==='door'?'🚪 Kapı modu: 1. Katta dış duvar kenarına tıkla':
        planMode==='window'?`🪟 Pencere modu (${getFloorLabel(editFloor,hs)}): Dış kenara tıkla`:
        planMode==='erase'?'Silgi modu: Eşyayı kaldırmak için kareye tıkla':
        planMode==='floor'?'Zemin boyama modu: Döşemeyi değiştirmek için karelere tıkla':
        'Sol tık: Koy / Döndür · Sağ tık: Sil · 🪜 Merdiven bulunduğu kattan bir üst kata çıkarır';
    }
    if(hs){
      if($('hsName'))$('hsName').value=hs.name;
      if($('hsSize'))$('hsSize').value=`${hs.w}x${hs.d}`;
      if($('hsStories'))$('hsStories').value=String(hs.stories||1);
      if($('hsBasement'))$('hsBasement').checked=!!hs.basement;
      if($('hsFootprint'))$('hsFootprint').value=String(hs.footprint||1);
      if($('hsIntWall'))$('hsIntWall').value=hs.style?.intWall||'#d8cab0';
      if($('hsTrim'))$('hsTrim').value=hs.style?.trim||'#4a321e';
      if($('hsWarmLight'))$('hsWarmLight').checked=hs.style?.warmLight!==false;
      if($('hsExtWall'))$('hsExtWall').value=hs.style?.extWall||'#d8cab0';
      if($('hsExtRoof'))$('hsExtRoof').value=hs.style?.extRoof||'#7a3b2e';
      if($('hsRoofType'))$('hsRoofType').value=hs.style?.roofType||'gable';
    }
    renderPalettes();
    renderGrid2D();
    rebuildPreview3D();
  }

  function setDesignerTab(tab){
    for(const [k,btnId,panId] of [['furn','hsTabBtnFurn','hsTabFurn'],['struct','hsTabBtnStruct','hsTabStruct'],['ext','hsTabBtnExt','hsTabExt']]){
      const on=k===tab;
      if($(btnId))$(btnId).classList.toggle('on',on);
      if($(panId))$(panId).hidden=!on;
    }
    if(tab==='ext'&&!pvExterior){pvExterior=true;syncDesignerControls()}
    else if(tab!=='ext'&&pvExterior){pvExterior=false;syncDesignerControls()}
  }

  function openHouseDesigner(initialId){
    ensureHousesArr();
    if(initialId&&houseById(initialId))curHouseId=initialId;
    else if(!S.houses.length)createHouse('cottage');
    else if(!houseById(curHouseId))curHouseId=S.houses[0].id;
    editFloor=inHouse&&activeInteriorHouse&&activeInteriorHouse.id===curHouseId?curFloor:0;
    const dlg=$('houseDlg');if(!dlg)return;
    if(!dlg.open)dlg.showModal();
    initHousePreview();
    setDesignerTab('furn');
    syncDesignerControls();
    startPreviewLoop();
  }

  /* ═══════════════════════════════════════════════════
     BÖLÜM 2: OYUN MODUNDA ÇOK KATLI EV & KALE İÇİ GEZİNME
  ═══════════════════════════════════════════════════ */
  let inHouse=false,curFloor=0,stairCooldownUntil=0;
  let activeInteriorHouse=null,interiorFx=null,outdoorSnap=null,interiorClock=0;
  let nearbyDoorInfo=null,nearbyFurnInfo=null;
  const houseInteriorGroup=new THREE.Group();
  houseInteriorGroup.name='houseInterior';
  houseInteriorGroup.visible=false;
  scene.add(houseInteriorGroup);

  const indoorWarmLight=new THREE.HemisphereLight(0xffdfb3,0x3b2c20,.96);
  indoorWarmLight.visible=false;
  scene.add(indoorWarmLight);

  function getHouseFloorY(){
    if(!inHouse||!activeInteriorHouse)return .02;
    return curFloor*(activeInteriorHouse.wallH||3.1)+.02;
  }

  function updateHouseHudTitle(){
    if(!$('houseTitleBadge')||!activeInteriorHouse)return;
    const hs=activeInteriorHouse;
    const multi=(hs.stories||1)>=2||hs.basement;
    const ic=(hs.style?.roofType==='castle'||(hs.footprint||1)>=3)?'🏰':'🏠';
    $('houseTitleBadge').textContent=`${ic} ${hs.name}${multi?` · ${getFloorLabel(curFloor,hs)}`:''}`;
  }

  function updateInteriorSky(){
    if(!inHouse||!activeInteriorHouse)return;
    const hs=activeInteriorHouse;
    const isTerr=curFloor===2&&(hs.style?.roofType==='castle'||(hs.footprint||1)>=3);
    const isNight=activeAtmo==='night';
    const bgHex=isTerr?(isNight?'#0d182b':'#78a7c7'):(curFloor===-1?'#121215':'#1c1613');
    scene.background=new THREE.Color(bgHex);
    if(scene.fog){scene.fog.color.set(bgHex);scene.fog.density=.0004}
  }

  function rebuildLiveInterior(){
    if(!inHouse||!activeInteriorHouse)return;
    disposeChildren(houseInteriorGroup);
    const isNight=activeAtmo==='night';
    interiorFx=buildHouseInterior3D(G,activeInteriorHouse,houseInteriorGroup,{night:isNight});
    updateHouseHudTitle();
    updateInteriorSky();
    applyCutawayForFx(interiorFx,curFloor,yaw);
    draw();
  }

  function showDoorFx(label){
    const fx=$('portalFx');if(!fx)return;
    fx.style.background='radial-gradient(circle at center, rgba(145,92,42,0.86) 0%, rgba(28,20,14,0.94) 100%)';
    fx.textContent=label;
    fx.classList.add('on');
    setTimeout(()=>fx.classList.remove('on'),360);
  }

  function setOutdoorSceneVisible(vis){
    world.visible=vis;
    placesGroup.visible=vis;
    if(typeof waterfallMistGroup!=='undefined')waterfallMistGroup.visible=vis;
    (scene.children||[]).forEach(ch=>{
      if(ch===houseInteriorGroup||ch===av||ch===skyDome||ch===indoorWarmLight||ch.isLight)return;
      if(ch===world||ch===placesGroup||ch===pins||ch===cast||ch===relics||ch===arcs||ch===lettersGroup||ch===trails||ch===routePreview)return;
      if(ch.name==='bots'||ch.name==='gameModeRoot'||ch.name==='portals'||ch.name==='waterfallMist'){
        if(!vis){ch.userData._prevVis=ch.visible;ch.visible=false}
        else if(ch.userData._prevVis!=null){ch.visible=ch.userData._prevVis;delete ch.userData._prevVis}
      }
    });
  }

  function resolveHouseForObject(objId){
    if(!objId)return null;
    if(isFootprintRef(objId)){
      const anc=Number(objId.slice(2));
      return Number.isInteger(anc)&&S.o[anc]?resolveHouseForObject(S.o[anc]):null;
    }
    if(objId==='house')return getDefaultHouse();
    return houseById(objId);
  }

  function doorSpawnPos(hs){
    const w=hs.w||8,d=hs.d||8,door=getDoorSpec(hs);
    const cx=door.gx-w/2+.5,cz=door.gz-d/2+.5;
    if(door.wall==='S')return {x:cx,z:d/2-.9,rot:0,yaw:0,matX:cx,matZ:d/2-.42};
    if(door.wall==='N')return {x:cx,z:-d/2+.9,rot:Math.PI,yaw:Math.PI,matX:cx,matZ:-d/2+.42};
    if(door.wall==='E')return {x:w/2-.9,z:cz,rot:Math.PI/2,yaw:Math.PI/2,matX:w/2-.42,matZ:cz};
    return {x:-w/2+.9,z:cz,rot:-Math.PI/2,yaw:-Math.PI/2,matX:-w/2+.42,matZ:cz};
  }

  function setInteriorFloor(nextFl,stairItem=null){
    if(!inHouse||!activeInteriorHouse)return false;
    const hs=activeInteriorHouse;
    const minF=hs.basement?-1:0,maxF=(hs.stories||1)-1;
    const target=clamp(nextFl,minF,maxF);
    if(target===curFloor)return false;
    const goingUp=target>curFloor;
    curFloor=target;
    stairCooldownUntil=performance.now()+1100;
    const w=hs.w||8,d=hs.d||8;
    av.position.y=getHouseFloorY();
    if(stairItem){
      const sx=stairItem.gx-w/2+.5,sz=stairItem.gz-d/2+.5;
      const rot=stairItem.rot||0;
      const dirs=[[0,-1],[-1,0],[0,1],[1,0]];
      const [dx,dz]=dirs[goingUp?rot:((rot+2)&3)];
      const tx=clamp(sx+dx*.85,-w/2+.5,w/2-.5),tz=clamp(sz+dz*.85,-d/2+.5,d/2-.5);
      stepInsideHouse(tx,tz);
    }
    updateInteriorSky();
    applyCutawayForFx(interiorFx,curFloor,yaw);
    updateHouseHudTitle();
    updateHousePrompt();
    notifyHouse(`🪜 ${getFloorLabel(curFloor,hs)} katına geçildi`);
    draw();
    return true;
  }

  function enterHouse(houseOrId,outsideCell=null){
    const hs=typeof houseOrId==='string'?resolveHouseForObject(houseOrId):houseOrId;
    if(!hs)return false;
    if(mode!=='game')setMode('game');
    if(inHouse)exitHouse({silent:true});
    activeInteriorHouse=hs;
    curFloor=0;
    stairCooldownUntil=0;
    outdoorSnap={
      x:av.position.x,y:av.position.y,z:av.position.z,
      yaw,pitch,dist,cell:outsideCell,
      bg:scene.background||null
    };
    inHouse=true;
    showDoorFx(`🚪 ${hs.name}`);
    setOutdoorSceneVisible(false);
    skyDome.visible=false;
    houseInteriorGroup.visible=true;
    indoorWarmLight.visible=hs.style?.warmLight!==false;
    updateInteriorSky();

    const sp=doorSpawnPos(hs);
    av.position.set(sp.x,.02,sp.z);
    av.rotation.y=sp.rot;
    goal=null;held.clear();
    yaw=sp.yaw;pitch=.56;dist=5.6;

    if($('gameLeft'))$('gameLeft').hidden=true;
    if($('houseHud'))$('houseHud').hidden=false;
    updateHouseHudTitle();
    if($('gameHint'))$('gameHint').textContent='WASD: İçeride gez · E: Etkileşim / Merdiven / Çıkış · Sürükle: Kamera';
    rebuildLiveInterior();
    updateHousePrompt();
    return true;
  }

  function exitHouse(opts={}){
    if(!inHouse)return false;
    inHouse=false;
    curFloor=0;
    const snap=outdoorSnap;
    outdoorSnap=null;
    activeInteriorHouse=null;
    interiorFx=null;
    disposeChildren(houseInteriorGroup);
    houseInteriorGroup.visible=false;
    indoorWarmLight.visible=false;
    scene.background=snap?snap.bg:null;
    skyDome.visible=true;
    setOutdoorSceneVisible(true);
    applyAtmosphere(true);
    if(snap){
      av.position.set(snap.x,snap.y,snap.z);
      yaw=snap.yaw;pitch=snap.pitch;dist=snap.dist;
    }
    goal=null;held.clear();
    if($('gameLeft'))$('gameLeft').hidden=false;
    if($('houseHud'))$('houseHud').hidden=true;
    if(!opts.silent)showDoorFx('🌿 Dışarı çıkıldı');
    if(typeof renderGameHotbar==='function')renderGameHotbar();
    updateHousePrompt();
    draw();
    return true;
  }

  function isInsideHouse(){return inHouse}

  function stepInsideHouse(nx,nz){
    if(!inHouse||!activeInteriorHouse)return false;
    const hs=activeInteriorHouse,w=hs.w||8,d=hs.d||8,pad=.38;
    if(nx<-w/2+pad||nx>w/2-pad||nz<-d/2+pad||nz>d/2-pad)return false;
    const items=hs.items||[];
    for(let i=0;i<items.length;i++){
      const it=items[i];
      if((it.fl||0)!==curFloor)continue;
      const f=FURN_MAP.get(it.kind);
      const co=!f?customObjById(it.kind):null;
      const isSolid=f?f.solid:(co?co.solid!==false:true);
      if(!isSolid)continue;
      const ix=it.gx-w/2+.5,iz=it.gz-d/2+.5;
      const rad=it.kind==='wall'||it.kind==='cellBars'?.54:.4;
      if(Math.abs(nx-ix)<rad&&Math.abs(nz-iz)<rad)return false;
    }
    av.position.x=nx;av.position.z=nz;av.position.y=getHouseFloorY();
    return true;
  }

  function findNearbyOutdoorHouse(){
    if(mode!=='game'||inHouse)return null;
    const cx=Math.floor(av.position.x+N/2),cz=Math.floor(av.position.z+N/2);
    let best=null,bestD=2.55;
    for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
      const ux=cx+dx,uz=cz+dz;
      if(ux<0||uz<0||ux>=N||uz>=N)continue;
      const ci=uz*N+ux,o=S.o[ci];
      if(!o)continue;
      const hs=resolveHouseForObject(o);
      if(!hs)continue;
      const [px,pz]=pos(ci);
      const d=Math.hypot(px-av.position.x,pz-av.position.z);
      if(d<bestD){bestD=d;best={cell:footprintAnchor(ci),house:hs,dist:d}}
    }
    return best;
  }

  /* Mevcut kattaki yukarı çıkaran VE bir alt kattan bu kata ulaşan merdivenleri bul */
  function findNearbyStairAction(hs){
    const w=hs.w||8,d=hs.d||8;
    const minF=hs.basement?-1:0,maxF=(hs.stories||1)-1;
    /* 1. Bu katta yukarı çıkan merdiven */
    if(curFloor<maxF){
      const ups=getStairsOnFloor(hs,curFloor);
      for(let i=0;i<ups.length;i++){
        const st=ups[i],sx=st.gx-w/2+.5,sz=st.gz-d/2+.5;
        const dist2=Math.hypot(av.position.x-sx,av.position.z-sz);
        if(dist2<1.38)return {item:st,targetFl:curFloor+1,dist:dist2,label:`🪜 ${getFloorLabel(curFloor+1,hs)} Çık [E]`};
      }
    }
    /* 2. Bir alt kattan bu kata çıkan merdiven açıklığı (iniş!) */
    if(curFloor>minF){
      const downs=getStairsOnFloor(hs,curFloor-1);
      for(let i=0;i<downs.length;i++){
        const st=downs[i],sx=st.gx-w/2+.5,sz=st.gz-d/2+.5;
        const dist2=Math.hypot(av.position.x-sx,av.position.z-sz);
        if(dist2<1.38)return {item:st,targetFl:curFloor-1,dist:dist2,label:`🪜 ${getFloorLabel(curFloor-1,hs)} İn [E]`};
      }
    }
    return null;
  }

  function findNearbyIndoorInteraction(){
    if(!inHouse||!activeInteriorHouse)return null;
    const hs=activeInteriorHouse,w=hs.w||8,d=hs.d||8;
    if(curFloor===0){
      const sp=doorSpawnPos(hs);
      if(Math.hypot(av.position.x-sp.matX,av.position.z-sp.matZ)<1.35)return {type:'exit',label:'🚪 Dışarı Çık [E]'};
    }
    const stAct=findNearbyStairAction(hs);
    if(stAct)return {type:'stairs',item:stAct.item,targetFl:stAct.targetFl,label:stAct.label};
    let best=null,bestD=1.55;
    (hs.items||[]).forEach(it=>{
      if((it.fl||0)!==curFloor||it.kind==='stairs')return;
      const f=FURN_MAP.get(it.kind);
      if(!f||!f.interact)return;
      const ix=it.gx-w/2+.5,iz=it.gz-d/2+.5;
      const dist2=Math.hypot(av.position.x-ix,av.position.z-iz);
      if(dist2<bestD){bestD=dist2;best={type:'furn',item:it,furn:f,label:`${f.icon} ${f.name}: ${f.interact} [E]`}}
    });
    return best;
  }

  function updateHousePrompt(){
    const btn=$('housePrompt');if(!btn)return;
    if(mode!=='game'){btn.hidden=true;nearbyDoorInfo=null;nearbyFurnInfo=null;return}
    if(inHouse){
      nearbyDoorInfo=null;
      nearbyFurnInfo=findNearbyIndoorInteraction();
      if(nearbyFurnInfo){btn.textContent=nearbyFurnInfo.label;btn.hidden=false}
      else btn.hidden=true;
      return;
    }
    nearbyFurnInfo=null;
    nearbyDoorInfo=findNearbyOutdoorHouse();
    if(nearbyDoorInfo){
      const ic=(nearbyDoorInfo.house.style?.roofType==='castle'||(nearbyDoorInfo.house.footprint||1)>=3)?'🏰':'🚪';
      btn.textContent=`${ic} ${nearbyDoorInfo.house.name} — İçeri Gir [E]`;
      btn.hidden=false;
    }else{
      btn.hidden=true;
    }
  }

  function notifyHouse(msg){
    const el=$('gameToast');if(!el)return;
    el.textContent=msg;el.hidden=false;
    clearTimeout(notifyHouse._t);
    notifyHouse._t=setTimeout(()=>{el.hidden=true},2400);
  }

  function triggerHouseInteract(){
    if(mode!=='game')return false;
    updateHousePrompt();
    if(inHouse){
      if(!nearbyFurnInfo)return false;
      if(nearbyFurnInfo.type==='exit')return exitHouse();
      if(nearbyFurnInfo.type==='stairs')return setInteriorFloor(nearbyFurnInfo.targetFl,nearbyFurnInfo.item);
      const it=nearbyFurnInfo.item,k=it.kind;
      if((k==='fireplace'||k==='brazier')&&interiorFx){
        const f=interiorFx.flames.find(x=>x.item===it);
        if(f){f.on=!f.on;f.meshes.forEach(m=>{m.visible=f.on});notifyHouse(f.on?'🔥 Ateş harlandı':'🪵 Ateş söndürüldü')}
        return true;
      }
      if(k==='lamp'&&interiorFx){
        const l=interiorFx.lamps.find(x=>x.item===it);
        const f=interiorFx.flames.find(x=>x.item===it);
        if(l){l.on=!l.on;if(f)f.on=l.on;l.meshes.forEach(m=>{m.visible=l.on});notifyHouse(l.on?'🕯 Demir şamdan yakıldı':'🌙 Şamdan söndürüldü')}
        return true;
      }
      if(k==='throne'){notifyHouse('👑 Kral tahtına oturup diyarı seyrettin!');return true}
      if(k==='warTable'){notifyHouse('🗺 Savaş haritası üzerinde yeni sefer planı yapıldı!');return true}
      if(k==='cellBars'){notifyHouse('⛓ Zindan parmaklıkları ağır demir kilitle kapalı.');return true}
      if(k==='weaponRack'){notifyHouse('⚔ Kılıçlar, baltalar ve mızraklar savaş düzeninde.');return true}
      if(k==='bed'){notifyHouse('🛏 Kürk örtülü yatakta dinlendin, gücün yerine geldi!');return true}
      if(k==='sofa'){notifyHouse('🛋 Şömine sedirine oturup biraz soluklandın.');return true}
      if(k==='bookshelf'){notifyHouse('📚 Raftan eski bir parşömen rulosu inceledin.');return true}
      if(k==='desk'){notifyHouse('📜 Rahledeki harita notlarına göz attın.');return true}
      if(k==='armor'){notifyHouse('🛡 Zırh ve kılıçlar parlatılmış, sefere hazır.');return true}
      if(k==='chest'){
        const iv=typeof getGameInv==='function'?getGameInv():{};
        notifyHouse(`🧰 Sandık / Çanta: ${iv.wood||0} Odun · ${iv.stone||0} Taş · ${iv.fish||0} Balık · ${iv.meat||0} Et`);
        return true;
      }
      if(k==='stove'){notifyHouse('🍲 Demir kazanda sıcak bir Orta Çağ çorbası kaynadı!');return true}
      return true;
    }
    if(nearbyDoorInfo)return enterHouse(nearbyDoorInfo.house,nearbyDoorInfo.cell);
    return false;
  }

  function stepHouseInterior(dt){
    if(mode!=='game')return;
    interiorClock+=dt;
    if(inHouse&&activeInteriorHouse&&performance.now()>stairCooldownUntil){
      const stAct=findNearbyStairAction(activeInteriorHouse);
      if(stAct&&stAct.dist<.42)setInteriorFloor(stAct.targetFl,stAct.item);
    }
    updateHousePrompt();
    if(!inHouse||!interiorFx)return;
    applyCutawayForFx(interiorFx,curFloor,yaw);
    if(interiorFx.flames.length){
      interiorFx.flames.forEach((f,i)=>{
        if(!f.on)return;
        f.meshes.forEach((m,mi)=>{
          const s=1+Math.sin(interiorClock*(11+mi*3)+i*1.9)*.16;
          m.scale.y=(f.baseH[mi]||.2)*s;
        });
      });
    }
  }

  /* ─── UI Olay Bağlantıları ─── */
  if($('hsSel'))$('hsSel').onchange=()=>{curHouseId=$('hsSel').value;editFloor=0;syncDesignerControls()};
  if($('hsNewBtn'))$('hsNewBtn').onclick=()=>{createHouse($('hsTplSel')?.value||'cottage');save('map');syncDesignerControls()};
  if($('hsTplApply'))$('hsTplApply').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    const tpl=(TEMPLATES[$('hsTplSel')?.value||'cottage']||TEMPLATES.cottage)();
    hs.w=tpl.w;hs.d=tpl.d;hs.stories=tpl.stories||1;hs.basement=!!tpl.basement;hs.footprint=tpl.footprint||1;hs.wallH=tpl.wallH;
    hs.door={...tpl.door};hs.doorX=tpl.door.pos;hs.winSlots=[...tpl.winSlots];
    hs.style={...tpl.style};hs.floors={...tpl.floors};hs.items=tpl.items.map(x=>({...x}));
    editFloor=0;
    save('map');syncDesignerControls();syncWorldReferences();wipe();build();
  };
  if($('hsDelBtn'))$('hsDelBtn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    if(inHouse&&activeInteriorHouse&&activeInteriorHouse.id===hs.id)exitHouse({silent:true});
    S.houses=(S.houses||[]).filter(x=>x.id!==hs.id);
    if(!S.houses.length)createHouse('cottage');
    else curHouseId=S.houses[0].id;
    editFloor=0;
    save('map');syncDesignerControls();syncWorldReferences();
  };
  if($('hsFlBBtn'))$('hsFlBBtn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    if(!hs.basement){hs.basement=true;save('map')}
    editFloor=-1;if(planMode==='door'||planMode==='window')planMode='item';
    syncDesignerControls();syncWorldReferences();
  };
  if($('hsFl0Btn'))$('hsFl0Btn').onclick=()=>{editFloor=0;syncDesignerControls()};
  if($('hsFl1Btn'))$('hsFl1Btn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    if((hs.stories||1)<2){
      hs.stories=2;
      hs.winSlots=Array.isArray(hs.winSlots)?hs.winSlots:[...getWinSet(hs)];
      if(!hs.winSlots.some(s=>s.startsWith('1:'))){
        hs.winSlots.push(`1:N:${Math.max(1,Math.floor(hs.w/3))}`,`1:N:${Math.min(hs.w-2,Math.floor(hs.w*2/3))}`,`1:E:${Math.floor(hs.d/2)}`,`1:W:${Math.floor(hs.d/2)}`);
      }
      save('map');wipe();build();
    }
    editFloor=1;if(planMode==='door')planMode='item';
    syncDesignerControls();syncWorldReferences();
  };
  if($('hsFl2Btn'))$('hsFl2Btn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    if((hs.stories||1)<3){hs.stories=3;save('map');wipe();build()}
    editFloor=2;if(planMode==='door')planMode='item';
    syncDesignerControls();syncWorldReferences();
  };
  if($('hsStories'))$('hsStories').onchange=()=>{
    const hs=getCurHouse();if(!hs)return;
    const ns=clamp(Number($('hsStories').value)||1,1,3);
    hs.stories=ns;
    const maxF=ns-1;
    if(editFloor>maxF)editFloor=maxF;
    hs.items=(hs.items||[]).filter(it=>(it.fl||0)<=maxF);
    hs.winSlots=(hs.winSlots||[]).filter(s=>{const m=s.match(/^(-?\d+):/);return !m||+m[1]<=maxF});
    save('map');syncDesignerControls();syncWorldReferences();wipe();build();
  };
  if($('hsBasement'))$('hsBasement').onchange=()=>{
    const hs=getCurHouse();if(!hs)return;
    hs.basement=$('hsBasement').checked;
    if(!hs.basement){
      if(editFloor===-1)editFloor=0;
      hs.items=(hs.items||[]).filter(it=>(it.fl||0)>=0);
    }
    save('map');syncDesignerControls();syncWorldReferences();
  };
  if($('hsFootprint'))$('hsFootprint').onchange=()=>{
    const hs=getCurHouse();if(!hs)return;
    const fp=Number($('hsFootprint').value)||1;
    hs.footprint=HOUSE_FOOTPRINTS.has(fp)?fp:1;
    if(hs.footprint>=3&&hs.style.roofType!=='castle'){
      hs.style.roofType='castle';
      if(hs.style.extWall==='#d8cab0')hs.style.extWall='#8a8d91';
    }
    save('map');syncDesignerControls();syncWorldReferences();wipe();build();
  };
  if($('hsRotBtn'))$('hsRotBtn').onclick=()=>{activeRot=(activeRot+1)&3;syncDesignerControls()};
  if($('hsEraseBtn'))$('hsEraseBtn').onclick=()=>{planMode=planMode==='erase'?'item':'erase';if(planMode==='erase')activeFloorBrush='';syncDesignerControls()};
  if($('hsDoorToolBtn'))$('hsDoorToolBtn').onclick=()=>{editFloor=0;planMode=planMode==='door'?'item':'door';activeFloorBrush='';syncDesignerControls()};
  if($('hsWinToolBtn'))$('hsWinToolBtn').onclick=()=>{if(editFloor<0)editFloor=0;planMode=planMode==='window'?'item':'window';activeFloorBrush='';syncDesignerControls()};
  if($('hsClearWins'))$('hsClearWins').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    hs.winSlots=(hs.winSlots||[]).filter(s=>{
      const m=s.match(/^(-?\d+):/);
      const fl=m?+m[1]:0;
      return fl!==editFloor;
    });
    save('map');syncDesignerControls();syncWorldReferences();
  };
  if($('hsViewMode'))$('hsViewMode').onclick=()=>{pvExterior=!pvExterior;syncDesignerControls()};
  if($('hsNight'))$('hsNight').onclick=()=>{pvNight=!pvNight;syncDesignerControls()};
  if($('hsItemCol'))$('hsItemCol').oninput=()=>{useCustomColor=true};
  if($('hsItemColReset'))$('hsItemColReset').onclick=()=>{useCustomColor=false};
  if($('hsClearItems'))$('hsClearItems').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    hs.items=(hs.items||[]).filter(it=>(it.fl||0)!==editFloor);
    save('map');syncDesignerControls();syncWorldReferences();
  };
  if($('hsTabBtnFurn'))$('hsTabBtnFurn').onclick=()=>setDesignerTab('furn');
  if($('hsTabBtnStruct'))$('hsTabBtnStruct').onclick=()=>setDesignerTab('struct');
  if($('hsTabBtnExt'))$('hsTabBtnExt').onclick=()=>setDesignerTab('ext');
  if($('hsName'))$('hsName').oninput=()=>{
    const hs=getCurHouse();if(!hs)return;
    hs.name=$('hsName').value.trim().slice(0,32)||'Orta Çağ Evi';
    save('map');syncWorldReferences();
    const opt=$('hsSel')?.options[$('hsSel').selectedIndex];
    if(opt)opt.textContent=`${(hs.footprint||1)>1?`[${hs.footprint}×${hs.footprint}] `:''}${hs.name}`;
  };
  if($('hsSize'))$('hsSize').onchange=()=>{
    const hs=getCurHouse();if(!hs)return;
    const [nw,nd]=$('hsSize').value.split('x').map(Number);
    hs.w=clamp(nw||8,6,12);hs.d=clamp(nd||8,6,12);
    const dr=getDoorSpec(hs);
    hs.door={wall:dr.wall,pos:dr.pos};hs.doorX=dr.pos;
    hs.winSlots=(hs.winSlots||[]).filter(s=>{
      const m=s.match(/^(?:(-?\d+):)?([NSEW]):(\d+)$/);
      if(!m)return false;
      const fl=m[1]!=null?+m[1]:0,wl=m[2],p=+m[3],lim=(wl==='N'||wl==='S')?hs.w:hs.d;
      return fl<(hs.stories||1)&&p>=0&&p<lim&&!(fl===0&&wl===hs.door.wall&&p===hs.door.pos);
    });
    const nd2=getDoorSpec(hs);
    hs.items=(hs.items||[]).filter(it=>it.gx<hs.w&&it.gz<hs.d&&!((it.fl||0)===0&&it.gx===nd2.gx&&it.gz===nd2.gz));
    save('map');syncDesignerControls();syncWorldReferences();
  };
  for(const [id,key] of [['hsIntWall','intWall'],['hsTrim','trim'],['hsExtWall','extWall'],['hsExtRoof','extRoof'],['hsRoofType','roofType']]){
    if($(id))$(id).oninput=$(id).onchange=()=>{
      const hs=getCurHouse();if(!hs)return;
      hs.style[key]=$(id).value;
      save('map');rebuildPreview3D();syncWorldReferences();
      wipe();build();
    };
  }
  if($('hsWarmLight'))$('hsWarmLight').onchange=()=>{
    const hs=getCurHouse();if(!hs)return;
    hs.style.warmLight=$('hsWarmLight').checked;
    save('map');rebuildPreview3D();syncWorldReferences();
  };
  if($('hsEnterBtn'))$('hsEnterBtn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    $('houseDlg').close();
    enterHouse(hs,null);
  };
  if($('hsBuildGameBtn'))$('hsBuildGameBtn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    $('houseDlg').close();
    if(inHouse)exitHouse({silent:true});
    if(mode!=='game')setMode('game');
    if(typeof selectGameBuild==='function')selectGameBuild(hs.id);
    else if(typeof selectGameTool==='function')selectGameTool('hammer');
  };
  if($('hsPlaceMapBtn'))$('hsPlaceMapBtn').onclick=()=>{
    const hs=getCurHouse();if(!hs)return;
    $('houseDlg').close();
    if(inHouse)exitHouse({silent:true});
    setMode('map');setMapSubTab('obj');selectTool(hs.id);
  };
  if($('hsShut'))$('hsShut').onclick=()=>$('houseDlg').close();
  if($('housePrompt')){
    $('housePrompt').addEventListener('pointerdown',e=>e.stopPropagation());
    $('housePrompt').onclick=()=>triggerHouseInteract();
  }
  if($('houseHudTop'))$('houseHudTop').addEventListener('pointerdown',e=>e.stopPropagation());
  if($('houseEditInsideBtn'))$('houseEditInsideBtn').onclick=()=>{
    if(!activeInteriorHouse)return;
    if(activeInteriorHouse.id==='__default_house__'){
      const copy=normHouse({...JSON.parse(JSON.stringify(activeInteriorHouse)),id:uid('hs_'),name:'Köy Evim'},S.houses.length);
      ensureHousesArr();S.houses.push(copy);
      if(outdoorSnap&&outdoorSnap.cell!=null&&S.o[outdoorSnap.cell]==='house'){
        S.o[outdoorSnap.cell]=copy.id;mark(outdoorSnap.cell);
      }
      activeInteriorHouse=copy;
      save('map');syncWorldReferences();
    }
    openHouseDesigner(activeInteriorHouse.id);
  };
  if($('houseExitBtn'))$('houseExitBtn').onclick=()=>exitHouse();

  addEventListener('keydown',e=>{
    if($('houseDlg')?.open&&e.key.toLowerCase()==='r'&&document.activeElement?.tagName!=='INPUT'){
      e.preventDefault();activeRot=(activeRot+1)&3;syncDesignerControls();
    }
  });

  window.openHouseDesigner=openHouseDesigner;
  window.enterHouse=enterHouse;
  window.exitHouse=exitHouse;
  window.isInsideHouse=isInsideHouse;
  window.getHouseFloorY=getHouseFloorY;
  window.stepInsideHouse=stepInsideHouse;
  window.stepHouseInterior=stepHouseInterior;
  window.triggerHouseInteract=triggerHouseInteract;
  window.isHouseInteractReady=()=>!!(nearbyDoorInfo||nearbyFurnInfo);
  window.resolveHouseForObject=resolveHouseForObject;
})();
