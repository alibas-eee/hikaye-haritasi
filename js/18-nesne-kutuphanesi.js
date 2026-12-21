/* hazır 3D nesne kütüphanesi — yeni nesneleri OBJECT_LIBRARY dizisine ekleyebilirsin */
const OBJECT_LIBRARY=[
  /* ─── Şehir & Mimari ─── */
  {
    id:'lib_windmill',name:'Yel Değirmeni',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:true,
    parts:[
      {g:'cyl',c:'#8a8780',x:0,y:.14,z:0,sx:.62,sy:.28,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#ece2cc',x:0,y:.68,z:0,sx:.48,sy:.84,sz:.48,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#a64338',x:0,y:1.28,z:0,sx:.64,sy:.42,sz:.64,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#5a3c24',x:0,y:.86,z:.28,sx:.1,sy:.1,sz:.14,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#dfd7c6',x:0,y:.86,z:.35,sx:.12,sy:1.18,sz:.04,rx:0,ry:0,rz:20,em:false},
      {g:'box',c:'#dfd7c6',x:0,y:.86,z:.35,sx:1.18,sy:.12,sz:.04,rx:0,ry:0,rz:20,em:false},
      {g:'box',c:'#ffbe55',x:0,y:.48,z:.24,sx:.12,sy:.16,sz:.03,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_wall',name:'Kale Suru',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'box',c:'#8a8780',x:0,y:.42,z:0,sx:.98,sy:.84,sz:.38,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#75726b',x:-.34,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#75726b',x:0,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#75726b',x:.34,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_gate',name:'Kale Kapısı',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:-.34,y:.64,z:0,sx:.32,sy:1.28,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#8a8780',x:.34,y:.64,z:0,sx:.32,sy:1.28,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:-.34,y:1.44,z:0,sx:.4,sy:.36,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:.34,y:1.44,z:0,sx:.4,sy:.36,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#99958d',x:0,y:.74,z:0,sx:.52,sy:.42,sz:.3,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#4a3525',x:0,y:.28,z:0,sx:.34,sy:.56,sz:.22,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#a8324a',x:0,y:1.06,z:.16,sx:.18,sy:.26,sz:.04,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_mosque',name:'Kubbeli Cami',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'box',c:'#dfd7c6',x:0,y:.06,z:0,sx:.94,sy:.12,sz:.94,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#efe8d8',x:0,y:.34,z:0,sx:.66,sy:.46,sz:.66,rx:0,ry:0,rz:0,em:false},
      {g:'dome',c:'#5c7385',x:0,y:.56,z:0,sx:.62,sy:.48,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#d4a024',x:0,y:.86,z:0,sx:.04,sy:.16,sz:.04,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#efe8d8',x:-.36,y:.68,z:-.36,sx:.12,sy:1.2,sz:.12,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:-.36,y:1.4,z:-.36,sx:.15,sy:.28,sz:.15,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#efe8d8',x:.36,y:.68,z:-.36,sx:.12,sy:1.2,sz:.12,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:.36,y:1.4,z:-.36,sx:.15,sy:.28,sz:.15,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#ffbe55',x:0,y:.3,z:.34,sx:.16,sy:.2,sz:.03,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_temple',name:'Antik Tapınak',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'box',c:'#cfc7b6',x:0,y:.06,z:0,sx:.94,sy:.12,sz:.94,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#e3dccb',x:0,y:.16,z:0,sx:.78,sy:.1,sz:.78,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f0ebe0',x:-.28,y:.52,z:-.28,sx:.1,sy:.64,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f0ebe0',x:.28,y:.52,z:-.28,sx:.1,sy:.64,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f0ebe0',x:-.28,y:.52,z:.28,sx:.1,sy:.64,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f0ebe0',x:.28,y:.52,z:.28,sx:.1,sy:.64,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#ded6c4',x:0,y:.88,z:0,sx:.82,sy:.1,sz:.82,rx:0,ry:0,rz:0,em:false},
      {g:'dome',c:'#d4a024',x:0,y:.92,z:0,sx:.62,sy:.48,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'gem',c:'#ffbe55',x:0,y:.44,z:0,sx:.22,sy:.32,sz:.22,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_inn',name:'Kervansaray / Han',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:true,
    parts:[
      {g:'box',c:'#8c857b',x:0,y:.05,z:0,sx:.94,sy:.1,sz:.86,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#e8dec8',x:0,y:.34,z:0,sx:.86,sy:.48,sz:.76,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#6e4d2e',x:0,y:.34,z:0,sx:.88,sy:.08,sz:.78,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#9c3e32',x:0,y:.78,z:0,sx:1.12,sy:.42,sz:1.02,rx:0,ry:45,rz:0,em:false},
      {g:'box',c:'#756f68',x:.26,y:.86,z:-.18,sx:.14,sy:.36,sz:.14,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#ffbe55',x:-.2,y:.28,z:.39,sx:.14,sy:.14,sz:.03,rx:0,ry:0,rz:0,em:true},
      {g:'box',c:'#ffbe55',x:.2,y:.28,z:.39,sx:.14,sy:.14,sz:.03,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_clocktower',name:'Saat Kulesi',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'box',c:'#8a8780',x:0,y:.14,z:0,sx:.62,sy:.28,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#cfc9bc',x:0,y:.82,z:0,sx:.44,sy:1.12,sz:.44,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#dfd7c6',x:0,y:1.48,z:0,sx:.52,sy:.24,sz:.52,rx:0,ry:0,rz:0,em:false},
      {g:'ball',c:'#ffbe55',x:0,y:1.48,z:.26,sx:.32,sy:.32,sz:.06,rx:0,ry:0,rz:0,em:true},
      {g:'ball',c:'#ffbe55',x:0,y:1.48,z:-.26,sx:.32,sy:.32,sz:.06,rx:0,ry:0,rz:0,em:true},
      {g:'pyr',c:'#394b74',x:0,y:1.88,z:0,sx:.62,sy:.56,sz:.62,rx:0,ry:45,rz:0,em:false}
    ]
  },
  {
    id:'lib_fountain',name:'Meydan Çeşmesi',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#9c9991',x:0,y:.12,z:0,sx:.82,sy:.24,sz:.82,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#4ea6c8',x:0,y:.22,z:0,sx:.68,sy:.08,sz:.68,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b8b4ab',x:0,y:.38,z:0,sx:.18,sy:.44,sz:.18,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#9c9991',x:0,y:.54,z:0,sx:.38,sy:.08,sz:.38,rx:0,ry:0,rz:0,em:false},
      {g:'ball',c:'#85d4f0',x:0,y:.68,z:0,sx:.24,sy:.32,sz:.24,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_market',name:'Pazar Tezgâhı',cat:'Şehir & Mimari',
    flat:true,solid:true,city:true,randRot:true,
    parts:[
      {g:'box',c:'#8c6239',x:0,y:.18,z:0,sx:.74,sy:.34,sz:.42,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:-.32,y:.44,z:-.16,sx:.05,sy:.82,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:.32,y:.44,z:-.16,sx:.05,sy:.82,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:-.32,y:.4,z:.16,sx:.05,sy:.72,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:.32,y:.4,z:.16,sx:.05,sy:.72,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#a8324a',x:0,y:.82,z:0,sx:.84,sy:.06,sz:.54,rx:12,ry:0,rz:0,em:false},
      {g:'ball',c:'#d4a024',x:-.18,y:.4,z:0,sx:.26,sy:.22,sz:.26,rx:0,ry:0,rz:0,em:false},
      {g:'ball',c:'#3c7a57',x:.14,y:.4,z:.02,sx:.24,sy:.2,sz:.24,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_lantern',name:'Sokak Feneri',cat:'Şehir & Mimari',
    flat:false,solid:false,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#2e3336',x:0,y:.04,z:0,sx:.22,sy:.08,sz:.22,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#2e3336',x:0,y:.56,z:0,sx:.07,sy:.98,sz:.07,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#2e3336',x:.12,y:1.02,z:0,sx:.26,sy:.05,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'gem',c:'#ffbe55',x:.22,y:.9,z:0,sx:.24,sy:.34,sz:.24,rx:0,ry:0,rz:0,em:true}
    ]
  },

  /* ─── Doğa, Çöl & Kıyı ─── */
  {
    id:'lib_palm',name:'Palmiye Ağacı',cat:'Doğa & Kıyı',
    flat:false,solid:false,city:false,randRot:true,
    parts:[
      {g:'cyl',c:'#825c39',x:0,y:.22,z:0,sx:.14,sy:.44,sz:.14,rx:6,ry:0,rz:0,em:false},
      {g:'cyl',c:'#8f6741',x:0,y:.62,z:.04,sx:.12,sy:.44,sz:.12,rx:12,ry:0,rz:0,em:false},
      {g:'cyl',c:'#997049',x:0,y:1.0,z:.12,sx:.1,sy:.4,sz:.1,rx:16,ry:0,rz:0,em:false},
      {g:'box',c:'#3c7a45',x:.28,y:1.18,z:.16,sx:.62,sy:.06,sz:.18,rx:0,ry:0,rz:-24,em:false},
      {g:'box',c:'#3c7a45',x:-.28,y:1.18,z:.16,sx:.62,sy:.06,sz:.18,rx:0,ry:0,rz:24,em:false},
      {g:'box',c:'#45874d',x:0,y:1.18,z:.44,sx:.18,sy:.06,sz:.62,rx:24,ry:0,rz:0,em:false},
      {g:'box',c:'#45874d',x:0,y:1.18,z:-.12,sx:.18,sy:.06,sz:.62,rx:-24,ry:0,rz:0,em:false},
      {g:'ball',c:'#634022',x:0,y:1.12,z:.16,sx:.24,sy:.22,sz:.24,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_cactus',name:'Çöl Kaktüsü',cat:'Doğa & Kıyı',
    flat:false,solid:true,city:false,randRot:true,
    parts:[
      {g:'cyl',c:'#3d7a47',x:0,y:.42,z:0,sx:.18,sy:.84,sz:.18,rx:0,ry:0,rz:0,em:false},
      {g:'ball',c:'#3d7a47',x:0,y:.84,z:0,sx:.32,sy:.32,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#3d7a47',x:.16,y:.44,z:0,sx:.24,sy:.1,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#3d7a47',x:.26,y:.6,z:0,sx:.12,sy:.34,sz:.12,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#3d7a47',x:-.16,y:.34,z:0,sx:.24,sy:.1,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#3d7a47',x:-.26,y:.48,z:0,sx:.12,sy:.3,sz:.12,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_well',name:'Su Kuyusu',cat:'Doğa & Kıyı',
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:0,y:.18,z:0,sx:.54,sy:.36,sz:.54,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#3f8fb0',x:0,y:.34,z:0,sx:.38,sy:.06,sz:.38,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#6e4d2e',x:-.24,y:.5,z:0,sx:.06,sy:.62,sz:.06,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#6e4d2e',x:.24,y:.5,z:0,sx:.06,sy:.62,sz:.06,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#9c523b',x:0,y:.94,z:0,sx:.72,sy:.3,sz:.72,rx:0,ry:45,rz:0,em:false}
    ]
  },
  {
    id:'lib_lighthouse',name:'Deniz Feneri',cat:'Doğa & Kıyı',
    flat:true,solid:true,city:false,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:0,y:.12,z:0,sx:.62,sy:.24,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f2eee4',x:0,y:.48,z:0,sx:.44,sy:.48,sz:.44,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b83a32',x:0,y:.92,z:0,sx:.4,sy:.4,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f2eee4',x:0,y:1.3,z:0,sx:.36,sy:.38,sz:.36,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#2e3336',x:0,y:1.52,z:0,sx:.46,sy:.08,sz:.46,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#ffcf66',x:0,y:1.68,z:0,sx:.28,sy:.26,sz:.28,rx:0,ry:0,rz:0,em:true},
      {g:'cone',c:'#b83a32',x:0,y:1.94,z:0,sx:.42,sy:.3,sz:.42,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_boat',name:'Yelkenli Tekne',cat:'Doğa & Kıyı',
    flat:false,solid:false,city:false,randRot:true,
    parts:[
      {g:'box',c:'#7a5230',x:0,y:.1,z:0,sx:.44,sy:.18,sz:.86,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#6b4526',x:0,y:.1,z:.54,sx:.44,sy:.24,sz:.24,rx:90,ry:0,rz:0,em:false},
      {g:'cyl',c:'#4f331c',x:0,y:.54,z:.04,sx:.05,sy:.84,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#f6f2e8',x:0,y:.62,z:0,sx:.58,sy:.54,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#a8324a',x:0,y:.94,z:.04,sx:.04,sy:.12,sz:.2,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_ruins',name:'Antik Harabe',cat:'Doğa & Kıyı',
    flat:false,solid:true,city:false,randRot:true,
    parts:[
      {g:'box',c:'#9c988e',x:0,y:.05,z:0,sx:.88,sy:.1,sz:.82,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b8b3a6',x:-.28,y:.44,z:-.22,sx:.14,sy:.74,sz:.14,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b8b3a6',x:.26,y:.32,z:-.22,sx:.14,sy:.5,sz:.14,rx:0,ry:0,rz:8,em:false},
      {g:'cyl',c:'#aba69a',x:-.26,y:.22,z:.22,sx:.14,sy:.32,sz:.14,rx:0,ry:0,rz:-6,em:false},
      {g:'cyl',c:'#a6a196',x:.18,y:.14,z:.2,sx:.14,sy:.52,sz:.14,rx:84,ry:30,rz:0,em:false},
      {g:'rock',c:'#8a8780',x:.04,y:.14,z:-.06,sx:.36,sy:.26,sz:.34,rx:0,ry:20,rz:0,em:false}
    ]
  },

  /* ─── Savaş & Fantastik ─── */
  {
    id:'lib_catapult',name:'Mancınık',cat:'Savaş & Fantastik',
    flat:true,solid:true,city:false,randRot:true,
    parts:[
      {g:'box',c:'#6e4d2e',x:0,y:.16,z:0,sx:.48,sy:.1,sz:.78,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#3d2a1a',x:-.28,y:.14,z:-.24,sx:.22,sy:.08,sz:.22,rx:0,ry:0,rz:90,em:false},
      {g:'cyl',c:'#3d2a1a',x:.28,y:.14,z:-.24,sx:.22,sy:.08,sz:.22,rx:0,ry:0,rz:90,em:false},
      {g:'cyl',c:'#3d2a1a',x:-.28,y:.14,z:.24,sx:.22,sy:.08,sz:.22,rx:0,ry:0,rz:90,em:false},
      {g:'cyl',c:'#3d2a1a',x:.28,y:.14,z:.24,sx:.22,sy:.08,sz:.22,rx:0,ry:0,rz:90,em:false},
      {g:'box',c:'#5c3d22',x:-.18,y:.38,z:.1,sx:.08,sy:.42,sz:.08,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#5c3d22',x:.18,y:.38,z:.1,sx:.08,sy:.42,sz:.08,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#855d38',x:0,y:.44,z:-.06,sx:.08,sy:.08,sz:.72,rx:32,ry:0,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:0,y:.64,z:-.36,sx:.32,sy:.32,sz:.32,rx:0,ry:0,rz:0,em:false}
    ]
  },
  {
    id:'lib_obelisk',name:'Büyü Dikilitaşı',cat:'Savaş & Fantastik',
    flat:true,solid:true,city:false,randRot:false,
    parts:[
      {g:'box',c:'#3d424a',x:0,y:.08,z:0,sx:.68,sy:.16,sz:.68,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#252a30',x:0,y:.74,z:0,sx:.32,sy:1.18,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#252a30',x:0,y:1.48,z:0,sx:.44,sy:.32,sz:.44,rx:0,ry:45,rz:0,em:false},
      {g:'gem',c:'#4ed4e8',x:0,y:1.84,z:0,sx:.34,sy:.48,sz:.34,rx:0,ry:0,rz:0,em:true},
      {g:'box',c:'#4ed4e8',x:0,y:.78,z:.17,sx:.06,sy:.64,sz:.02,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_campfire',name:'Kamp Ateşi',cat:'Savaş & Fantastik',
    flat:false,solid:false,city:false,randRot:false,
    parts:[
      {g:'rock',c:'#7a7e82',x:.22,y:.08,z:0,sx:.24,sy:.18,sz:.24,rx:0,ry:0,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:-.22,y:.08,z:0,sx:.24,sy:.18,sz:.24,rx:0,ry:40,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:0,y:.08,z:.22,sx:.24,sy:.18,sz:.24,rx:0,ry:80,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:0,y:.08,z:-.22,sx:.24,sy:.18,sz:.24,rx:0,ry:120,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:0,y:.1,z:0,sx:.08,sy:.44,sz:.08,rx:78,ry:25,rz:0,em:false},
      {g:'cyl',c:'#4a3019',x:0,y:.1,z:0,sx:.08,sy:.44,sz:.08,rx:78,ry:115,rz:0,em:false},
      {g:'cone',c:'#ff8826',x:0,y:.26,z:0,sx:.26,sy:.38,sz:.26,rx:0,ry:0,rz:0,em:true},
      {g:'gem',c:'#ffd24d',x:0,y:.28,z:0,sx:.2,sy:.34,sz:.2,rx:0,ry:0,rz:0,em:true}
    ]
  },
  {
    id:'lib_banner',name:'Savaş Sancağı',cat:'Savaş & Fantastik',
    flat:false,solid:false,city:false,randRot:true,
    parts:[
      {g:'cyl',c:'#5c3d22',x:0,y:.64,z:0,sx:.06,sy:1.28,sz:.06,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#d4a024',x:0,y:1.34,z:0,sx:.1,sy:.16,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#5c3d22',x:.18,y:1.18,z:0,sx:.36,sy:.05,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#a8324a',x:.2,y:.94,z:0,sx:.34,sy:.46,sz:.03,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#d4a024',x:.2,y:.94,z:.02,sx:.1,sy:.22,sz:.02,rx:0,ry:0,rz:0,em:false}
    ]
  }
];

(function(){
  const thumbCache=new Map();

  function renderLibThumbs(){
    if(thumbCache.size===OBJECT_LIBRARY.length||typeof THREE==='undefined')return;
    let r=null;
    try{
      r=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
      r.setSize(180,130,false);
      r.toneMapping=THREE.ACESFilmicToneMapping;
      r.toneMappingExposure=1.08;
      const sc=new THREE.Scene();
      sc.background=new THREE.Color('#bfd6da');
      const cam=new THREE.PerspectiveCamera(38,180/130,.05,30);
      sc.add(new THREE.HemisphereLight(0xe6f4ff,0x52664a,.9));
      const sun=new THREE.DirectionalLight(0xfff2dc,1.02);
      sun.position.set(3,5,4);
      sc.add(sun);
      const tile=new THREE.Mesh(
        new THREE.BoxGeometry(1,.08,1),
        new THREE.MeshStandardMaterial({color:'#7ba45a',roughness:.9,metalness:0})
      );
      tile.position.y=-.04;
      sc.add(tile);
      const root=new THREE.Group();
      sc.add(root);

      OBJECT_LIBRARY.forEach(item=>{
        if(thumbCache.has(item.id))return;
        root.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()});
        root.clear();
        let maxY=.6;
        item.parts.forEach(p=>{
          const geo=G[p.g]||G.box;
          const cfg={color:p.c,roughness:.76,metalness:.06};
          if(p.em){cfg.emissive=new THREE.Color(p.c);cfg.emissiveIntensity=.55}
          const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial(cfg));
          m.position.set(p.x,p.y,p.z);
          m.scale.set(p.sx,p.sy,p.sz);
          m.rotation.set((p.rx||0)*Math.PI/180,(p.ry||0)*Math.PI/180,(p.rz||0)*Math.PI/180);
          root.add(m);
          if(p.y+p.sy*.5>maxY)maxY=p.y+p.sy*.5;
        });
        const cy=clamp(maxY*.44,.32,1.05);
        const dist=clamp(maxY*1.45+1.1,1.9,3.8);
        cam.position.set(dist*.62,cy+dist*.48,dist*.72);
        cam.lookAt(0,cy,0);
        r.render(sc,cam);
        if(typeof r.domElement.toDataURL==='function'){
          thumbCache.set(item.id,r.domElement.toDataURL('image/png'));
        }
      });
      root.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()});
      tile.geometry.dispose();
      tile.material.dispose();
      r.dispose();
    }catch(e){
      if(r&&r.dispose)try{r.dispose()}catch(_){}
    }
  }

  function ensureLibraryObjInMap(item){
    S.customObjs=Array.isArray(S.customObjs)?S.customObjs:[];
    let existing=S.customObjs.find(o=>o.id===item.id);
    if(!existing){
      existing=normCustomObj(JSON.parse(JSON.stringify(item)),S.customObjs.length);
      S.customObjs.push(existing);
      rebuildMapObjTools();
      save('map');
    }
    return existing;
  }

  function useLibraryObj(item){
    const obj=ensureLibraryObjInMap(item);
    $('objLibDlg').close();
    if(mode==='game'&&typeof selectGameBuild==='function'){
      selectGameBuild(obj.id);
      return;
    }
    if(mode!=='map')setMode('map');
    setMapSubTab('obj');
    selectTool(obj.id);
    if($('status'))$('status').textContent=`Kütüphaneden "${obj.name}" seçildi — haritada yerleştirmek için karelere tıkla`;
  }

  function editLibraryObj(item){
    const obj=ensureLibraryObjInMap(item);
    $('objLibDlg').close();
    if(typeof openObjDesigner==='function')openObjDesigner(obj.id);
  }

  function populateCategories(){
    const sel=$('libCatFilter');if(!sel)return;
    const prev=sel.value;
    sel.textContent='';
    sel.add(new Option('Tüm kategoriler',''));
    const cats=[...new Set(OBJECT_LIBRARY.map(x=>x.cat||'Genel'))];
    cats.forEach(c=>sel.add(new Option(c,c,false,c===prev)));
  }

  function renderLibraryGrid(){
    const grid=$('libGrid');if(!grid)return;
    const cat=$('libCatFilter')?$('libCatFilter').value:'';
    const q=($('libSearch')?$('libSearch').value:'').trim().toLowerCase();
    const list=OBJECT_LIBRARY.filter(item=>{
      if(cat&&(item.cat||'Genel')!==cat)return false;
      if(q&&!(item.name+' '+(item.cat||'')).toLowerCase().includes(q))return false;
      return true;
    });
    grid.textContent='';
    if($('libCount'))$('libCount').textContent=`${list.length} / ${OBJECT_LIBRARY.length} hazır nesne`;
    if(!list.length){
      const em=document.createElement('div');
      em.className='mute';em.style.gridColumn='1/-1';em.textContent='Eşleşen nesne bulunamadı.';
      grid.appendChild(em);
      return;
    }
    list.forEach(item=>{
      const inMap=!!customObjById(item.id);
      const card=document.createElement('div');
      card.className='libCard'+(inMap?' inMap':'');
      const url=thumbCache.get(item.id);
      if(url){
        const img=document.createElement('img');
        img.className='libThumb';img.src=url;img.alt=item.name;
        img.title='Haritada kullanmak için tıkla';
        img.onclick=()=>useLibraryObj(item);
        card.appendChild(img);
      }
      const ttl=document.createElement('b');
      ttl.textContent=item.name;
      const meta=document.createElement('div');
      meta.className='libMeta';
      const tags=[item.cat||'Genel',`${item.parts.length} parça`];
      if(item.city)tags.push('Şehir');
      if(item.parts.some(p=>p.em))tags.push('☾ Işıklı');
      if(inMap)tags.push('✓ Haritada');
      meta.textContent=tags.join(' · ');
      const acts=document.createElement('div');
      acts.className='libActs';
      const useBtn=document.createElement('button');
      useBtn.type='button';useBtn.className='on';useBtn.textContent='Kullan';
      useBtn.onclick=()=>useLibraryObj(item);
      const edBtn=document.createElement('button');
      edBtn.type='button';edBtn.textContent='Düzenle';
      edBtn.title='3D Nesne Tasarımcısında aç ve özelleştir';
      edBtn.onclick=()=>editLibraryObj(item);
      acts.append(useBtn,edBtn);
      card.append(ttl,meta,acts);
      grid.appendChild(card);
    });
  }

  function openObjLibrary(){
    if(!ready)return;
    populateCategories();
    renderLibThumbs();
    renderLibraryGrid();
    const dlg=$('objLibDlg');
    if(dlg&&!dlg.open)dlg.showModal();
  }

  if($('libCatFilter'))$('libCatFilter').onchange=renderLibraryGrid;
  if($('libSearch'))$('libSearch').oninput=renderLibraryGrid;
  if($('libShut'))$('libShut').onclick=()=>$('objLibDlg').close();
  if($('libOpenDesigner'))$('libOpenDesigner').onclick=()=>{
    $('objLibDlg').close();
    if(typeof openObjDesigner==='function')openObjDesigner();
  };

  window.OBJECT_LIBRARY=OBJECT_LIBRARY;
  window.openObjLibrary=openObjLibrary;
})();
