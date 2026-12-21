/* akıllı nesne kütüphanesi (SMART_OBJECT_LIBRARY) ve canlı davranış motoru */
const SMART_OBJECT_LIBRARY=[
  /* ─── Mekanik & Şehir ─── */
  {
    id:'smart_windmill',name:'Dönen Yel Değirmeni',cat:'Mekanik & Şehir',smart:true,
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:0,y:.14,z:0,sx:.62,sy:.28,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#ece2cc',x:0,y:.68,z:0,sx:.48,sy:.84,sz:.48,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#a64338',x:0,y:1.28,z:0,sx:.64,sy:.42,sz:.64,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#5a3c24',x:0,y:.86,z:.28,sx:.1,sy:.1,sz:.14,rx:0,ry:0,rz:0,em:false},
      {tag:'kanat',g:'box',c:'#dfd7c6',x:0,y:.86,z:.35,sx:.12,sy:1.18,sz:.04,rx:0,ry:0,rz:0,em:false},
      {tag:'kanat',g:'box',c:'#dfd7c6',x:0,y:.86,z:.35,sx:1.18,sy:.12,sz:.04,rx:0,ry:0,rz:0,em:false},
      {tag:'pencere',g:'box',c:'#ffbe55',x:0,y:.48,z:.24,sx:.12,sy:.16,sz:.03,rx:0,ry:0,rz:0,em:true}
    ],
    behaviors:[
      {part:'kanat',type:'spin',axis:'y',speed:65,amp:0,radius:5,day:1},
      {part:'pencere',type:'nightGlow',axis:'z',speed:1,amp:1,radius:5,day:1}
    ]
  },
  {
    id:'smart_lighthouse',name:'Dönen Deniz Feneri',cat:'Mekanik & Şehir',smart:true,
    flat:true,solid:true,city:false,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:0,y:.12,z:0,sx:.62,sy:.24,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f2eee4',x:0,y:.48,z:0,sx:.44,sy:.48,sz:.44,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b83a32',x:0,y:.92,z:0,sx:.4,sy:.4,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#f2eee4',x:0,y:1.3,z:0,sx:.36,sy:.38,sz:.36,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#2e3336',x:0,y:1.52,z:0,sx:.46,sy:.08,sz:.46,rx:0,ry:0,rz:0,em:false},
      {tag:'isik',g:'cyl',c:'#ffcf66',x:0,y:1.68,z:0,sx:.28,sy:.26,sz:.28,rx:0,ry:0,rz:0,em:true},
      {tag:'isik',g:'box',c:'#ffe48a',x:0,y:1.68,z:0,sx:1.4,sy:.1,sz:.1,rx:0,ry:0,rz:0,em:true},
      {g:'cone',c:'#b83a32',x:0,y:1.94,z:0,sx:.42,sy:.3,sz:.42,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'isik',type:'spin',axis:'z',speed:95,amp:0,radius:5,day:1},
      {part:'isik',type:'nightGlow',axis:'z',speed:1,amp:1,radius:5,day:1}
    ]
  },
  {
    id:'smart_clocktower',name:'Sarkaçlı Saat Kulesi',cat:'Mekanik & Şehir',smart:true,
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'box',c:'#8a8780',x:0,y:.14,z:0,sx:.62,sy:.28,sz:.62,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#cfc9bc',x:0,y:.82,z:0,sx:.44,sy:1.12,sz:.44,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#dfd7c6',x:0,y:1.48,z:0,sx:.52,sy:.24,sz:.52,rx:0,ry:0,rz:0,em:false},
      {tag:'saat',g:'ball',c:'#ffbe55',x:0,y:1.48,z:.26,sx:.32,sy:.32,sz:.06,rx:0,ry:0,rz:0,em:true},
      {tag:'sarkac',g:'box',c:'#d4a024',x:0,y:.86,z:.24,sx:.06,sy:.44,sz:.04,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#394b74',x:0,y:1.88,z:0,sx:.62,sy:.56,sz:.62,rx:0,ry:45,rz:0,em:false}
    ],
    behaviors:[
      {part:'sarkac',type:'sway',axis:'y',speed:2.8,amp:18,radius:5,day:1},
      {part:'saat',type:'nightGlow',axis:'z',speed:1,amp:1,radius:5,day:1}
    ]
  },
  {
    id:'smart_fountain',name:'Fıskiyeli Çeşme',cat:'Mekanik & Şehir',smart:true,
    flat:true,solid:true,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#9c9991',x:0,y:.12,z:0,sx:.82,sy:.24,sz:.82,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#4ea6c8',x:0,y:.22,z:0,sx:.68,sy:.08,sz:.68,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#b8b4ab',x:0,y:.38,z:0,sx:.18,sy:.44,sz:.18,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#9c9991',x:0,y:.54,z:0,sx:.38,sy:.08,sz:.38,rx:0,ry:0,rz:0,em:false},
      {tag:'su',g:'ball',c:'#85d4f0',x:0,y:.7,z:0,sx:.24,sy:.36,sz:.24,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'su',type:'bob',axis:'z',speed:4.2,amp:.07,radius:5,day:1},
      {part:'su',type:'pulse',axis:'z',speed:4.2,amp:.16,radius:5,day:1}
    ]
  },

  /* ─── Savunma & Olay ─── */
  {
    id:'smart_gate',name:'Otomatik Kale Kapısı',cat:'Savunma & Olay',smart:true,
    flat:true,solid:false,city:true,randRot:false,
    parts:[
      {g:'cyl',c:'#8a8780',x:-.34,y:.64,z:0,sx:.32,sy:1.28,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'cyl',c:'#8a8780',x:.34,y:.64,z:0,sx:.32,sy:1.28,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:-.34,y:1.44,z:0,sx:.4,sy:.36,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#394b74',x:.34,y:1.44,z:0,sx:.4,sy:.36,sz:.4,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#99958d',x:0,y:.84,z:0,sx:.52,sy:.36,sz:.3,rx:0,ry:0,rz:0,em:false},
      {tag:'kapi',g:'box',c:'#4a3525',x:0,y:.32,z:0,sx:.36,sy:.62,sz:.14,rx:0,ry:0,rz:0,em:false},
      {tag:'sancak',g:'box',c:'#a8324a',x:0,y:1.12,z:.16,sx:.18,sy:.26,sz:.04,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'kapi',type:'nearOpen',axis:'z',speed:4,amp:.56,radius:5,day:1},
      {part:'sancak',type:'sway',axis:'x',speed:2.5,amp:10,radius:5,day:1}
    ]
  },
  {
    id:'smart_beacon',name:'Uyarı Ateşi Kulesi',cat:'Savunma & Olay',smart:true,
    flat:true,solid:true,city:false,randRot:false,
    parts:[
      {g:'box',c:'#7a7770',x:0,y:.14,z:0,sx:.68,sy:.28,sz:.68,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#969289',x:0,y:.66,z:0,sx:.48,sy:.78,sz:.48,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#635f59',x:0,y:1.1,z:0,sx:.58,sy:.12,sz:.58,rx:0,ry:0,rz:0,em:false},
      {tag:'ates',g:'cone',c:'#ff7b1c',x:0,y:1.34,z:0,sx:.34,sy:.44,sz:.34,rx:0,ry:0,rz:0,em:true},
      {tag:'ates',g:'gem',c:'#ffd24d',x:0,y:1.36,z:0,sx:.24,sy:.36,sz:.24,rx:0,ry:0,rz:0,em:true}
    ],
    behaviors:[
      {part:'ates',type:'nearGlow',axis:'z',speed:2,amp:1,radius:6,day:1},
      {part:'ates',type:'flicker',axis:'z',speed:9,amp:.18,radius:6,day:1}
    ]
  },
  {
    id:'smart_campfire',name:'Canlı Kamp Ateşi',cat:'Savunma & Olay',smart:true,
    flat:false,solid:false,city:false,randRot:false,
    parts:[
      {g:'rock',c:'#7a7e82',x:.22,y:.08,z:0,sx:.24,sy:.18,sz:.24,rx:0,ry:0,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:-.22,y:.08,z:0,sx:.24,sy:.18,sz:.24,rx:0,ry:40,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:0,y:.08,z:.22,sx:.24,sy:.18,sz:.24,rx:0,ry:80,rz:0,em:false},
      {g:'rock',c:'#7a7e82',x:0,y:.08,z:-.22,sx:.24,sy:.18,sz:.24,rx:0,ry:120,rz:0,em:false},
      {g:'cyl',c:'#5c3d22',x:0,y:.1,z:0,sx:.08,sy:.44,sz:.08,rx:78,ry:25,rz:0,em:false},
      {g:'cyl',c:'#4a3019',x:0,y:.1,z:0,sx:.08,sy:.44,sz:.08,rx:78,ry:115,rz:0,em:false},
      {tag:'alev',g:'cone',c:'#ff8826',x:0,y:.26,z:0,sx:.26,sy:.38,sz:.26,rx:0,ry:0,rz:0,em:true},
      {tag:'alev',g:'gem',c:'#ffd24d',x:0,y:.28,z:0,sx:.2,sy:.34,sz:.2,rx:0,ry:0,rz:0,em:true}
    ],
    behaviors:[
      {part:'alev',type:'flicker',axis:'z',speed:10,amp:.2,radius:5,day:1}
    ]
  },
  {
    id:'smart_banner',name:'Dalgalanan Sancak',cat:'Savunma & Olay',smart:true,
    flat:false,solid:false,city:false,randRot:false,
    parts:[
      {g:'cyl',c:'#5c3d22',x:0,y:.64,z:0,sx:.06,sy:1.28,sz:.06,rx:0,ry:0,rz:0,em:false},
      {g:'cone',c:'#d4a024',x:0,y:1.34,z:0,sx:.1,sy:.16,sz:.1,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#5c3d22',x:.18,y:1.18,z:0,sx:.36,sy:.05,sz:.05,rx:0,ry:0,rz:0,em:false},
      {tag:'bayrak',g:'box',c:'#a8324a',x:.2,y:.94,z:0,sx:.34,sy:.46,sz:.03,rx:0,ry:0,rz:0,em:false},
      {tag:'bayrak',g:'box',c:'#d4a024',x:.2,y:.94,z:.02,sx:.1,sy:.22,sz:.02,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'bayrak',type:'sway',axis:'x',speed:3.2,amp:14,radius:5,day:1}
    ]
  },

  /* ─── Büyü & Fantastik ─── */
  {
    id:'smart_obelisk',name:'Süzülen Büyü Dikilitaşı',cat:'Büyü & Fantastik',smart:true,
    flat:true,solid:true,city:false,randRot:false,
    parts:[
      {g:'box',c:'#3d424a',x:0,y:.08,z:0,sx:.68,sy:.16,sz:.68,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#252a30',x:0,y:.74,z:0,sx:.32,sy:1.18,sz:.32,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#252a30',x:0,y:1.48,z:0,sx:.44,sy:.32,sz:.44,rx:0,ry:45,rz:0,em:false},
      {tag:'kristal',g:'gem',c:'#4ed4e8',x:0,y:1.86,z:0,sx:.36,sy:.5,sz:.36,rx:0,ry:0,rz:0,em:true},
      {tag:'run',g:'box',c:'#4ed4e8',x:0,y:.78,z:.17,sx:.06,sy:.64,sz:.02,rx:0,ry:0,rz:0,em:true}
    ],
    behaviors:[
      {part:'kristal',type:'bob',axis:'z',speed:2.4,amp:.12,radius:5,day:1},
      {part:'kristal',type:'spin',axis:'z',speed:75,amp:0,radius:5,day:1},
      {part:'run',type:'nearGlow',axis:'z',speed:2,amp:1,radius:6,day:1}
    ]
  },
  {
    id:'smart_portal',name:'Büyülü Portal',cat:'Büyü & Fantastik',smart:true,
    flat:true,solid:false,city:false,randRot:false,
    parts:[
      {g:'box',c:'#474b52',x:0,y:.06,z:0,sx:.88,sy:.12,sz:.42,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#565b63',x:-.34,y:.6,z:0,sx:.18,sy:1.0,sz:.24,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#565b63',x:.34,y:.6,z:0,sx:.18,sy:1.0,sz:.24,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#474b52',x:0,y:1.14,z:0,sx:.92,sy:.18,sz:.28,rx:0,ry:0,rz:0,em:false},
      {tag:'portal',g:'gem',c:'#9b5de5',x:0,y:.6,z:0,sx:.62,sy:.92,sz:.1,rx:0,ry:0,rz:0,em:true},
      {tag:'portal',g:'gem',c:'#4ed4e8',x:0,y:.6,z:0,sx:.36,sy:.56,sz:.14,rx:0,ry:0,rz:0,em:true}
    ],
    behaviors:[
      {part:'portal',type:'spin',axis:'y',speed:85,amp:0,radius:5,day:1},
      {part:'portal',type:'pulse',axis:'z',speed:3.6,amp:.14,radius:5,day:1}
    ]
  },

  /* ─── Doğa & Kıyı ─── */
  {
    id:'smart_boat',name:'Sallanan Yelkenli',cat:'Doğa & Kıyı',smart:true,
    flat:false,solid:false,city:false,randRot:false,
    parts:[
      {g:'box',c:'#7a5230',x:0,y:.1,z:0,sx:.44,sy:.18,sz:.86,rx:0,ry:0,rz:0,em:false},
      {g:'pyr',c:'#6b4526',x:0,y:.1,z:.54,sx:.44,sy:.24,sz:.24,rx:90,ry:0,rz:0,em:false},
      {g:'cyl',c:'#4f331c',x:0,y:.54,z:.04,sx:.05,sy:.84,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#f6f2e8',x:0,y:.62,z:0,sx:.58,sy:.54,sz:.05,rx:0,ry:0,rz:0,em:false},
      {g:'box',c:'#a8324a',x:0,y:.94,z:.04,sx:.04,sy:.12,sz:.2,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'*',type:'sway',axis:'y',speed:1.9,amp:7,radius:5,day:1},
      {part:'*',type:'bob',axis:'z',speed:2.1,amp:.04,radius:5,day:1}
    ]
  },
  {
    id:'smart_palm',name:'Rüzgârlı Palmiye',cat:'Doğa & Kıyı',smart:true,
    flat:false,solid:false,city:false,randRot:true,
    parts:[
      {g:'cyl',c:'#825c39',x:0,y:.22,z:0,sx:.14,sy:.44,sz:.14,rx:6,ry:0,rz:0,em:false},
      {g:'cyl',c:'#8f6741',x:0,y:.62,z:.04,sx:.12,sy:.44,sz:.12,rx:12,ry:0,rz:0,em:false},
      {g:'cyl',c:'#997049',x:0,y:1.0,z:.12,sx:.1,sy:.4,sz:.1,rx:16,ry:0,rz:0,em:false},
      {tag:'yaprak',g:'box',c:'#3c7a45',x:.28,y:1.18,z:.16,sx:.62,sy:.06,sz:.18,rx:0,ry:0,rz:-24,em:false},
      {tag:'yaprak',g:'box',c:'#3c7a45',x:-.28,y:1.18,z:.16,sx:.62,sy:.06,sz:.18,rx:0,ry:0,rz:24,em:false},
      {tag:'yaprak',g:'box',c:'#45874d',x:0,y:1.18,z:.44,sx:.18,sy:.06,sz:.62,rx:24,ry:0,rz:0,em:false},
      {tag:'yaprak',g:'box',c:'#45874d',x:0,y:1.18,z:-.12,sx:.18,sy:.06,sz:.62,rx:-24,ry:0,rz:0,em:false},
      {g:'ball',c:'#634022',x:0,y:1.12,z:.16,sx:.24,sy:.22,sz:.24,rx:0,ry:0,rz:0,em:false}
    ],
    behaviors:[
      {part:'yaprak',type:'sway',axis:'x',speed:1.8,amp:6,radius:5,day:1}
    ]
  }
];

(function(){
  const SMART_KEY='harita_smart_on';
  const BEH_LABELS={
    spin:'↻ Döner',bob:'↕ Süzülür',sway:'⇄ Sallanır',flicker:'🔥 Titrer',
    pulse:'✦ Nabız',nightGlow:'☾ Gece yanar',nearOpen:'🚪 Yaklaşınca açılır',
    nearGlow:'✨ Yaklaşınca parlar',dayHide:'⏳ Günde gizlenir',dayShow:'📅 Günde görünür'
  };
  let smartEnabled=true;
  try{if(localStorage.getItem(SMART_KEY)==='0')smartEnabled=false}catch(e){}

  const liveByChunk=new Map();
  let liveList=[],smartRaf=0,smartLast=0,smartClock=0,smartIdleRender=0;
  const thumbCache=new Map();
  const scriptCache=new Map();

  const isSmartObj=co=>!!(co&&((Array.isArray(co.behaviors)&&co.behaviors.length)||(typeof co.script==='string'&&co.script.trim())));
  const axisMap=a=>a==='x'?'x':a==='y'?'z':'y'; /* UI Z-up -> Three.js Y-up */

  function compileSmartScript(src){
    const code=String(src||'').trim();
    if(!code)return {fn:null,err:''};
    if(scriptCache.has(code))return scriptCache.get(code);
    try{
      const fn=new Function('ctx','dt','t',code);
      const out={fn,err:''};
      if(scriptCache.size>60)scriptCache.clear();
      scriptCache.set(code,out);
      return out;
    }catch(e){
      return {fn:null,err:e.message||String(e)};
    }
  }

  function matchParts(parts,selector){
    if(!selector||selector==='*')return parts;
    if(/^\d+$/.test(selector)){
      const i=Number(selector);
      return parts[i]?[parts[i]]:[];
    }
    const low=selector.toLowerCase();
    return parts.filter(p=>(p.tag||'').toLowerCase()===low);
  }

  function makePartProxy(pe){
    const m=pe.mesh;
    return {
      get x(){return m.position.x},set x(v){m.position.x=+v||0},
      get y(){return m.position.z},set y(v){m.position.z=+v||0},
      get z(){return m.position.y},set z(v){m.position.y=+v||0},
      get sx(){return m.scale.x},set sx(v){m.scale.x=Math.max(.01,+v||.01)},
      get sy(){return m.scale.z},set sy(v){m.scale.z=Math.max(.01,+v||.01)},
      get sz(){return m.scale.y},set sz(v){m.scale.y=Math.max(.01,+v||.01)},
      get rx(){return m.rotation.x*180/Math.PI},set rx(v){m.rotation.x=(+v||0)*Math.PI/180},
      get ry(){return m.rotation.z*180/Math.PI},set ry(v){m.rotation.z=(+v||0)*Math.PI/180},
      get rz(){return m.rotation.y*180/Math.PI},set rz(v){m.rotation.y=(+v||0)*Math.PI/180},
      get visible(){return m.visible},set visible(v){m.visible=!!v},
      get glow(){return m.material&&m.material.emissiveIntensity!=null?m.material.emissiveIntensity:0},
      set glow(v){if(m.material&&m.material.emissiveIntensity!=null)m.material.emissiveIntensity=clamp(+v||0,0,3)}
    };
  }

  function evaluateSmartInstance(inst,dt,t,env){
    const parts=inst.parts;
    /* reset to base transform before applying declarative behaviors */
    for(let i=0;i<parts.length;i++){
      const p=parts[i];
      p.mesh.position.set(p.bx,p.by,p.bz);
      p.mesh.scale.set(p.bsx,p.bsy,p.bsz);
      p.mesh.rotation.set(p.brx,p.bry,p.brz);
      p.mesh.visible=true;
    }
    const behs=inst.co.behaviors||[];
    const phaseOff=inst.phase||0;
    const isNight=env.atmo==='night'||env.atmo==='golden';

    for(let bi=0;bi<behs.length;bi++){
      const b=behs[bi];
      const targets=matchParts(parts,b.part);
      if(!targets.length)continue;
      const ax=axisMap(b.axis);
      const tLocal=t+phaseOff;

      if(b.type==='spin'){
        const key='spin_'+bi;
        inst.state[key]=((inst.state[key]||0)+(b.speed||60)*dt)%360;
        const rad=inst.state[key]*Math.PI/180;
        for(let j=0;j<targets.length;j++)targets[j].mesh.rotation[ax]+=rad;
      }else if(b.type==='bob'){
        const off=Math.sin(tLocal*(b.speed||2.5))*(b.amp||.12);
        for(let j=0;j<targets.length;j++)targets[j].mesh.position[ax]+=off;
      }else if(b.type==='sway'){
        const rad=Math.sin(tLocal*(b.speed||2.5))*(b.amp||10)*Math.PI/180;
        for(let j=0;j<targets.length;j++)targets[j].mesh.rotation[ax]+=rad;
      }else if(b.type==='flicker'){
        const sp=b.speed||9,am=b.amp||.18;
        const f1=Math.sin(tLocal*sp)*.5+Math.sin(tLocal*sp*2.3+1.3)*.3+Math.cos(tLocal*sp*3.7)*.2;
        const sMul=1+f1*am;
        for(let j=0;j<targets.length;j++){
          const m=targets[j].mesh;
          m.scale.y*=sMul;
          m.scale.x*=1-f1*am*.35;
          m.scale.z*=1-f1*am*.35;
          m.position.y+=Math.max(0,f1)*am*.08;
        }
      }else if(b.type==='pulse'){
        const pMul=1+Math.sin(tLocal*(b.speed||3.5))*(b.amp||.14);
        for(let j=0;j<targets.length;j++){
          const m=targets[j].mesh;
          m.scale.x*=pMul;m.scale.y*=pMul;m.scale.z*=pMul;
        }
      }else if(b.type==='nightGlow'){
        for(let j=0;j<targets.length;j++){
          const m=targets[j].mesh;
          if(m.material&&m.material.emissiveIntensity!=null){
            m.material.emissiveIntensity=env.atmo==='night'?1.4:env.atmo==='golden'?.65:.05;
          }
        }
      }else if(b.type==='nearOpen'){
        const active=env.nearChar(b.radius||5);
        const key='open_'+bi;
        const cur=inst.state[key]||0;
        const goal=active?1:0;
        const next=cur+(goal-cur)*Math.min(1,dt*Math.max(1,b.speed||4));
        inst.state[key]=next;
        const off=next*(b.amp||.45);
        for(let j=0;j<targets.length;j++)targets[j].mesh.position[ax]+=off;
      }else if(b.type==='nearGlow'){
        const active=env.nearChar(b.radius||6);
        for(let j=0;j<targets.length;j++){
          const m=targets[j].mesh;
          m.visible=active||isNight||!b.hideWhenOff;
          if(m.material&&m.material.emissiveIntensity!=null){
            m.material.emissiveIntensity=active?1.6:(isNight?.55:.05);
          }
          if(active){
            const boost=1+Math.sin(tLocal*6)*.08;
            m.scale.x*=boost;m.scale.y*=boost;m.scale.z*=boost;
          }
        }
      }else if(b.type==='dayHide'){
        const hidden=env.day>=(b.day||30);
        for(let j=0;j<targets.length;j++)targets[j].mesh.visible=!hidden;
      }else if(b.type==='dayShow'){
        const shown=env.day>=(b.day||30);
        for(let j=0;j<targets.length;j++)targets[j].mesh.visible=shown;
      }
    }

    if(inst.co.script&&inst.co.script.trim()){
      const compiled=compileSmartScript(inst.co.script);
      if(compiled.fn){
        const ctx={
          part:sel=>{
            const hit=matchParts(parts,String(sel))[0];
            return hit?makePartProxy(hit):makePartProxy({mesh:{position:{x:0,y:0,z:0},scale:{x:1,y:1,z:1},rotation:{x:0,y:0,z:0},visible:true,material:null}});
          },
          parts:sel=>matchParts(parts,String(sel)).map(makePartProxy),
          nearChar:r=>env.nearChar(r||5),
          day:env.day,
          atmo:env.atmo,
          state:inst.state
        };
        try{
          compiled.fn(ctx,dt,t);
          inst.scriptErr='';
        }catch(e){
          inst.scriptErr=e.message||String(e);
        }
      }else{
        inst.scriptErr=compiled.err;
      }
    }
  }

  function rebuildLiveList(){
    liveList=[];
    liveByChunk.forEach(arr=>{for(let i=0;i<arr.length;i++)liveList.push(arr[i])});
    updateSmartMeta();
    if(smartEnabled&&liveList.length)startSmartLoop();
    else stopSmartLoop();
  }

  function registerSmartObj(chunkKey,co,x,y,z,partEntries){
    const arr=liveByChunk.get(chunkKey)||[];
    arr.push({
      chunkKey,co,x,y,z,
      phase:((Math.abs(Math.round(x*13+z*29))%100)/100)*Math.PI*2,
      parts:partEntries,
      state:{},
      scriptErr:''
    });
    liveByChunk.set(chunkKey,arr);
    rebuildLiveList();
  }

  function unregisterChunkSmartObjs(chunkKey){
    const arr=liveByChunk.get(chunkKey);
    if(!arr)return;
    arr.forEach(inst=>{
      inst.parts.forEach(p=>{if(p.ownMat&&p.mesh.material&&p.mesh.material.dispose)p.mesh.material.dispose()});
    });
    liveByChunk.delete(chunkKey);
    rebuildLiveList();
  }

  function clearAllSmartObjs(){
    liveByChunk.forEach(arr=>{
      arr.forEach(inst=>{
        inst.parts.forEach(p=>{if(p.ownMat&&p.mesh.material&&p.mesh.material.dispose)p.mesh.material.dispose()});
      });
    });
    liveByChunk.clear();
    liveList=[];
    stopSmartLoop();
    updateSmartMeta();
  }

  function getActiveCharPositions(){
    const day=playing?playPos:S.day;
    const pts=[];
    for(let i=0;i<S.characters.length;i++){
      const p=spot(S.characters[i],day);
      if(p)pts.push(p);
    }
    if(walk)pts.push([av.position.x,av.position.z]);
    return {day,pts};
  }

  function stepSmartObjs(dt){
    if(!smartEnabled||!liveList.length)return;
    smartClock+=dt;
    const {day,pts}=getActiveCharPositions();
    const atmo=activeAtmo||'day';
    for(let i=0;i<liveList.length;i++){
      const inst=liveList[i];
      const env={
        day,atmo,
        nearChar:r=>{
          const r2=(r||5)*(r||5);
          for(let k=0;k<pts.length;k++){
            const dx=pts[k][0]-inst.x,dz=pts[k][1]-inst.z;
            if(dx*dx+dz*dz<=r2)return true;
          }
          return false;
        }
      };
      evaluateSmartInstance(inst,dt,smartClock,env);
    }
  }

  function stopSmartLoop(){
    if(smartRaf){cancelAnimationFrame(smartRaf);smartRaf=0}
  }

  function startSmartLoop(){
    if(smartRaf||!R||!smartEnabled||!liveList.length)return;
    smartLast=performance.now();
    smartIdleRender=smartLast;
    const tick=now=>{
      if(!smartEnabled||!liveList.length){smartRaf=0;return}
      smartRaf=requestAnimationFrame(tick);
      if(document.hidden){smartLast=now;return}
      const busy=playing||mode==='game'||(mode==='mod'&&typeof isWarLoopRunning==='function'&&isWarLoopRunning())||!!camGoal;
      if(!busy&&now-smartIdleRender<33)return;
      const dt=Math.min(.08,Math.max(0,(now-smartLast)/1000));
      smartLast=now;
      stepSmartObjs(dt);
      if(!busy){
        smartIdleRender=now;
        R.render(scene,cam);
      }
    };
    smartRaf=requestAnimationFrame(tick);
  }

  function updateSmartMeta(){
    const el=$('setSmartMeta');if(!el)return;
    if(!smartEnabled){el.textContent='Akıllı nesne animasyonları kapalı.';return}
    el.textContent=liveList.length?`Sahnede aktif: ${liveList.length} akıllı nesne`:'Haritada henüz akıllı nesne yok (Harita → Nesneler → ⚡ Akıllı kütüphane).';
  }

  if($('setSmartOn')){
    $('setSmartOn').checked=smartEnabled;
    $('setSmartOn').onchange=()=>{
      smartEnabled=$('setSmartOn').checked;
      try{localStorage.setItem(SMART_KEY,smartEnabled?'1':'0')}catch(e){}
      if(smartEnabled&&liveList.length)startSmartLoop();
      else stopSmartLoop();
      updateSmartMeta();
      if($('status'))$('status').textContent=smartEnabled?'Akıllı nesne animasyonları açıldı':'Akıllı nesne animasyonları kapatıldı';
    };
  }
  updateSmartMeta();

  /* ─── Akıllı Nesne Kütüphanesi Penceresi ─── */
  function renderSmartThumbs(){
    if(thumbCache.size===SMART_OBJECT_LIBRARY.length||typeof THREE==='undefined')return;
    let r=null;
    try{
      r=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
      r.setSize(180,130,false);
      r.toneMapping=THREE.ACESFilmicToneMapping;
      r.toneMappingExposure=1.08;
      const sc=new THREE.Scene();
      sc.background=new THREE.Color('#b6cfd6');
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

      SMART_OBJECT_LIBRARY.forEach(item=>{
        if(thumbCache.has(item.id))return;
        root.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()});
        root.clear();
        let maxY=.6;
        item.parts.forEach(p=>{
          const geo=G[p.g]||G.box;
          const cfg={color:p.c,roughness:.76,metalness:.06};
          if(p.em){cfg.emissive=new THREE.Color(p.c);cfg.emissiveIntensity=.75}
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

  function ensureSmartObjInMap(item){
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

  function useSmartObj(item){
    const obj=ensureSmartObjInMap(item);
    $('smartLibDlg').close();
    if(mode==='game'&&typeof selectGameBuild==='function'){
      selectGameBuild(obj.id);
      return;
    }
    if(mode!=='map')setMode('map');
    setMapSubTab('obj');
    selectTool(obj.id);
    if($('status'))$('status').textContent=`Akıllı nesne "${obj.name}" seçildi — haritada yerleştirmek için karelere tıkla`;
  }

  function editSmartObj(item){
    const obj=ensureSmartObjInMap(item);
    $('smartLibDlg').close();
    if(typeof openObjDesigner==='function')openObjDesigner(obj.id);
  }

  function populateSmartCategories(){
    const sel=$('smartCatFilter');if(!sel)return;
    const prev=sel.value;
    sel.textContent='';
    sel.add(new Option('Tüm kategoriler',''));
    const cats=[...new Set(SMART_OBJECT_LIBRARY.map(x=>x.cat||'Genel'))];
    cats.forEach(c=>sel.add(new Option(c,c,false,c===prev)));
  }

  function renderSmartGrid(){
    const grid=$('smartGrid');if(!grid)return;
    const cat=$('smartCatFilter')?$('smartCatFilter').value:'';
    const q=($('smartSearch')?$('smartSearch').value:'').trim().toLowerCase();
    const list=SMART_OBJECT_LIBRARY.filter(item=>{
      if(cat&&(item.cat||'Genel')!==cat)return false;
      if(q&&!(item.name+' '+(item.cat||'')).toLowerCase().includes(q))return false;
      return true;
    });
    grid.textContent='';
    if($('smartCount'))$('smartCount').textContent=`${list.length} / ${SMART_OBJECT_LIBRARY.length} akıllı nesne`;
    if(!list.length){
      const em=document.createElement('div');
      em.className='mute';em.style.gridColumn='1/-1';em.textContent='Eşleşen akıllı nesne bulunamadı.';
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
        img.onclick=()=>useSmartObj(item);
        card.appendChild(img);
      }
      const ttl=document.createElement('b');
      ttl.textContent='⚡ '+item.name;
      const meta=document.createElement('div');
      meta.className='libMeta';
      const behTags=[...new Set((item.behaviors||[]).map(b=>BEH_LABELS[b.type]||b.type))];
      if(inMap)behTags.push('✓ Haritada');
      meta.textContent=behTags.join(' · ');
      const acts=document.createElement('div');
      acts.className='libActs';
      const useBtn=document.createElement('button');
      useBtn.type='button';useBtn.className='on';useBtn.textContent='Kullan';
      useBtn.onclick=()=>useSmartObj(item);
      const edBtn=document.createElement('button');
      edBtn.type='button';edBtn.textContent='Düzenle';
      edBtn.title='3D Nesne Tasarımcısında davranışlarıyla birlikte düzenle';
      edBtn.onclick=()=>editSmartObj(item);
      acts.append(useBtn,edBtn);
      card.append(ttl,meta,acts);
      grid.appendChild(card);
    });
  }

  function openSmartLibrary(){
    if(!ready)return;
    populateSmartCategories();
    renderSmartThumbs();
    renderSmartGrid();
    const dlg=$('smartLibDlg');
    if(dlg&&!dlg.open)dlg.showModal();
  }

  if($('smartCatFilter'))$('smartCatFilter').onchange=renderSmartGrid;
  if($('smartSearch'))$('smartSearch').oninput=renderSmartGrid;
  if($('smartShut'))$('smartShut').onclick=()=>$('smartLibDlg').close();
  if($('smartOpenDesigner'))$('smartOpenDesigner').onclick=()=>{
    $('smartLibDlg').close();
    if(typeof openObjDesigner==='function')openObjDesigner('__new_smart__');
  };

  window.SMART_OBJECT_LIBRARY=SMART_OBJECT_LIBRARY;
  window.SMART_BEH_LABELS=BEH_LABELS;
  window.isSmartObj=isSmartObj;
  window.evaluateSmartInstance=evaluateSmartInstance;
  window.registerSmartObj=registerSmartObj;
  window.unregisterChunkSmartObjs=unregisterChunkSmartObjs;
  window.clearAllSmartObjs=clearAllSmartObjs;
  window.openSmartLibrary=openSmartLibrary;
})();
