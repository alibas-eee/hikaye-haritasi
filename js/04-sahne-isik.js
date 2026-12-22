/* sahne ve gerçekçi görsel katmanı (Hızlı / Sinematik mod destekli) */
let renderMode='fast',terrainStyle='smooth',groundPattern='organic',atmoMode='auto',activeAtmo='';
try{
  const rm=localStorage.getItem('harita_render');if(rm==='fast'||rm==='rich')renderMode=rm;
  const ts=localStorage.getItem('harita_terrain');if(ts==='smooth'||ts==='block')terrainStyle=ts;
  const gp=localStorage.getItem('harita_ground');if(['organic','flat','grid','checker'].includes(gp))groundPattern=gp;
  const am=localStorage.getItem('harita_atmo');if(['auto','day','golden','mist','night'].includes(am))atmoMode=am;
}catch(e){}
if($('renderMode'))$('renderMode').value=renderMode;
if($('terrainStyle'))$('terrainStyle').value=terrainStyle;
if($('groundPattern'))$('groundPattern').value=groundPattern;
if($('atmoSel'))$('atmoSel').value=atmoMode;

const view=$('view'),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(44,1,.5,5200);
let R=null;
try{
  R=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,renderMode==='rich'?1.75:1.25));
  R.toneMapping=THREE.ACESFilmicToneMapping;
  R.toneMappingExposure=1.06;
  R.shadowMap.enabled=renderMode==='rich';
  R.shadowMap.type=THREE.PCFSoftShadowMap;
  view.appendChild(R.domElement);
}catch(e){view.textContent='Bu cihazda 3D görüntü açılamadı (WebGL gerekli).'}

const hemi=new THREE.HemisphereLight(0xdff0ff,0x4d6146,.74);
scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1d6,.96);
sun.position.set(28,52,22);
sun.castShadow=renderMode==='rich';
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.near=2;
sun.shadow.camera.far=240;
sun.shadow.bias=-0.0006;
sun.shadow.normalBias=0.025;
scene.add(sun);
scene.add(sun.target);
const rimLight=new THREE.DirectionalLight(0x9ac4e8,.26);
rimLight.position.set(-24,18,-20);
scene.add(rimLight);
scene.fog=new THREE.FogExp2(0xc8dce0,.0014);

/* gökyüzü kubbesi */
const skyCanvas=document.createElement('canvas');skyCanvas.width=16;skyCanvas.height=256;
const skyCtx=skyCanvas.getContext('2d');
const skyTex=new THREE.CanvasTexture(skyCanvas);
const skyDome=new THREE.Mesh(
  new THREE.SphereGeometry(3400,24,14),
  new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,depthWrite:false,fog:false})
);
skyDome.renderOrder=-10;
scene.add(skyDome);

/* prosedürel arazi ve su mikro-dokuları + temas gölgesi */
function makeGrainTex(size,repeat,mode){
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),img=g.createImageData(size,size),d=img.data;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const idx=(y*size+x)*4;
    let v=128;
    if(mode==='land'){
      const n1=Math.sin(x*.31)*Math.cos(y*.29)*24;
      const n2=Math.sin((x+y)*.67)*14;
      const h=((Math.imul(x*374761393+y*668265263,1274126177)>>>0)&255)-128;
      v=clamp(Math.round(128+n1+n2+h*.22),0,255);
    }else{
      const w1=Math.sin(x*.245+Math.sin(y*.196)*1.6)*36;
      const w2=Math.cos(y*.392-x*.147)*22;
      v=clamp(Math.round(128+w1+w2),0,255);
    }
    d[idx]=d[idx+1]=d[idx+2]=v;d[idx+3]=255;
  }
  g.putImageData(img,0,0);
  const tx=new THREE.CanvasTexture(c);
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.repeat.set(repeat,repeat);
  tx.needsUpdate=true;
  return tx;
}
const landBumpTex=makeGrainTex(256,1,.25&&'land');
const waterBumpTex=makeGrainTex(256,1,'water');
function makeLandDetailTex(size=256){
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),img=g.createImageData(size,size),d=img.data;
  const tau=Math.PI*2;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const ax=(x/size)*tau,ay=(y/size)*tau;
    const w1=Math.sin(ax*2+Math.cos(ay*2)*.8)*Math.cos(ay*2-ax);
    const w2=Math.sin(ax*5-ay*3+Math.sin(ax*3+ay*4)*.6);
    const w3=Math.cos(ax*11+ay*9)*.5;
    const h=(((Math.imul(x*374761393+y*668265263,1274126177)>>>0)&255)/255-.5)*2;
    const v=clamp(Math.round(245+w1*5.5+w2*3.5+w3*2.5+h*4.5),228,255);
    const idx=(y*size+x)*4;
    d[idx]=v;d[idx+1]=v;d[idx+2]=clamp(v-1,226,255);d[idx+3]=255;
  }
  g.putImageData(img,0,0);
  const tx=new THREE.CanvasTexture(c);
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.needsUpdate=true;
  return tx;
}
function makeLandGridTex(size=128){
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),img=g.createImageData(size,size),d=img.data;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const edge=x===0||y===0||x===size-1||y===size-1;
    const v=edge?224:255;
    const idx=(y*size+x)*4;
    d[idx]=v;d[idx+1]=v;d[idx+2]=v;d[idx+3]=255;
  }
  g.putImageData(img,0,0);
  const tx=new THREE.CanvasTexture(c);
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.needsUpdate=true;
  return tx;
}
const landDetailTex=makeLandDetailTex(256);
const landGridTex=makeLandGridTex(128);
function makeWaterFlowTex(size=256){
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),img=g.createImageData(size,size),d=img.data;
  const tau=Math.PI*2;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const ax=(x/size)*tau,ay=(y/size)*tau;
    const s1=Math.sin(ax*5+Math.sin(ay*2)*.9)*Math.cos(ay*2+ax*2);
    const s2=Math.sin(ax*11-Math.sin(ay*3+1.1)*.7)*Math.cos(ay*3-ax*3+.8);
    const s3=Math.sin(ax*19+Math.sin(ay*5+2.3)*.5)*Math.cos(ay*4+ax*5);
    const val=s1*.42+s2*.36+s3*.22;
    const curr=clamp((val+.16)*.72,0,1);
    let foam=clamp((val-.32)*2.9,0,1);
    foam=foam*foam*(3-2*foam);
    const idx=(y*size+x)*4;
    d[idx]=Math.round(158+(248-158)*foam);
    d[idx+1]=Math.round(224+(253-224)*foam);
    d[idx+2]=Math.round(240+(255-240)*foam);
    d[idx+3]=Math.round(clamp(curr*.34+foam*.64,0,.92)*255);
  }
  g.putImageData(img,0,0);
  const tx=new THREE.CanvasTexture(c);
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.needsUpdate=true;
  return tx;
}
const waterFlowTex=makeWaterFlowTex(256);

function makeShadowBlobTex(){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,30);
  gr.addColorStop(0,'rgba(12,20,22,0.44)');
  gr.addColorStop(.55,'rgba(12,20,22,0.18)');
  gr.addColorStop(1,'rgba(12,20,22,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);
  const tx=new THREE.CanvasTexture(c);tx.needsUpdate=true;return tx;
}
const blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.rotateX(-Math.PI/2);
const blobMat=new THREE.MeshBasicMaterial({map:makeShadowBlobTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function addBlob(parent,sx=1.1,sz=1.1,y=.025){
  const m=new THREE.Mesh(blobGeo,blobMat);
  m.position.y=y;m.scale.set(sx,1,sz);
  parent.add(m);return m;
}

const world=new THREE.Group();scene.add(world);
const mats={},glowMats=[];
const mat=(c,opts={})=>{
  const isRich=renderMode==='rich';
  const key=(isRich?'R':'F')+'|'+c+'|'+(opts.r??.78)+'|'+(opts.m??.04)+'|'+(opts.em||'');
  if(!mats[key]){
    if(isRich){
      const cfg={color:c,roughness:opts.r??.78,metalness:opts.m??.04};
      if(opts.em){cfg.emissive=new THREE.Color(opts.em);cfg.emissiveIntensity=opts.ei??0}
      const m=new THREE.MeshStandardMaterial(cfg);
      if(opts.em)glowMats.push(m);
      mats[key]=m;
    }else{
      const m=new THREE.MeshLambertMaterial({color:c});
      mats[key]=m;
    }
  }
  return mats[key];
};
const G={
  box:new THREE.BoxGeometry(1,1,1),
  cone:new THREE.ConeGeometry(.5,1,8),
  pyr:new THREE.ConeGeometry(.5,1,4),
  cyl:new THREE.CylinderGeometry(.5,.5,1,8),
  dome:new THREE.SphereGeometry(.5,10,7,0,Math.PI*2,0,Math.PI*.56),
  rock:new THREE.DodecahedronGeometry(.38,0),
  ball:new THREE.SphereGeometry(.28,10,8),
  gem:new THREE.OctahedronGeometry(.24,0)
};
function mesh(g,c,x,y,z,sx=1,sy=1,sz=1,p=world,opts={}){
  const m=new THREE.Mesh(G[g],mat(c,opts));
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  if(renderMode==='rich'){
    if(opts.cast!==false)m.castShadow=true;
    if(opts.recv!==false)m.receiveShadow=true;
  }
  p.add(m);return m;
}

/* atmosfer önayarları ve gökyüzü gradyanı */
let sunOffset=[28,52,22];
const ATMOS={
  day:{zenith:'#669ec6',horizon:'#cfe2e6',fog:'#c7dce0',fogD:.0012,sunCol:0xfff2dc,sunInt:.96,sunOff:[28,52,22],hemiSky:0xe3f2ff,hemiGnd:0x52664a,hemiInt:.76,rimCol:0x9ac4e8,rimInt:.26,exp:1.05,glow:0},
  golden:{zenith:'#466696',horizon:'#f2b379',fog:'#e6b78a',fogD:.0015,sunCol:0xffa95c,sunInt:1.12,sunOff:[52,22,26],hemiSky:0xffd9b3,hemiGnd:0x4a4538,hemiInt:.68,rimCol:0x7ea4d4,rimInt:.3,exp:1.08,glow:.45},
  mist:{zenith:'#96abb3',horizon:'#d2dde0',fog:'#cdd9dc',fogD:.0026,sunCol:0xe4edf0,sunInt:.58,sunOff:[22,48,18],hemiSky:0xdce6e8,hemiGnd:0x586660,hemiInt:.82,rimCol:0xb8c8cc,rimInt:.22,exp:1.02,glow:.15},
  night:{zenith:'#0b1526',horizon:'#1f3452',fog:'#16263d',fogD:.0019,sunCol:0x82a8e6,sunInt:.62,sunOff:[-30,44,-22],hemiSky:0x36527d,hemiGnd:0x141d26,hemiInt:.64,rimCol:0x486d9e,rimInt:.28,exp:1.14,glow:1.15}
};
function resolveAtmo(){
  if(atmoMode!=='auto')return atmoMode;
  const aw=S?.worlds?.find(w=>w.id===S.activeWorld);
  if(aw&&aw.atmo&&ATMOS[aw.atmo])return aw.atmo;
  const here=S.events.filter(e=>vis(e)&&(e.day||1)===S.day);
  const txt=here.map(e=>(e.when||'')+' '+(e.title||'')).join(' ').toLowerCase();
  if(/gece|karanlık|ay ışığı|geceyarısı/.test(txt))return 'night';
  if(/şafak|sabah|gün batımı|akşam|alacakaranlık|gurup/.test(txt))return 'golden';
  if(/sis|yağmur|fırtına|pus|karlı/.test(txt))return 'mist';
  return 'day';
}
function applyAtmosphere(force=false){
  const key=resolveAtmo();
  if(!force&&key===activeAtmo)return;
  activeAtmo=key;
  const cfg=ATMOS[key]||ATMOS.day;
  const gr=skyCtx.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,cfg.zenith);
  gr.addColorStop(.52,cfg.horizon);
  gr.addColorStop(1,cfg.fog);
  skyCtx.fillStyle=gr;skyCtx.fillRect(0,0,16,256);
  skyTex.needsUpdate=true;
  scene.fog.color.set(cfg.fog);
  scene.fog.userData={baseD:cfg.fogD};
  sun.color.setHex(cfg.sunCol);
  sun.intensity=cfg.sunInt;
  sunOffset=cfg.sunOff;
  hemi.color.setHex(cfg.hemiSky);
  hemi.groundColor.setHex(cfg.hemiGnd);
  hemi.intensity=cfg.hemiInt;
  rimLight.color.setHex(cfg.rimCol);
  rimLight.intensity=cfg.rimInt;
  if(R)R.toneMappingExposure=cfg.exp;
  glowMats.forEach(m=>{m.emissiveIntensity=cfg.glow});
  if(typeof waterFlowMat!=='undefined'&&waterFlowMat&&waterFlowMat.color){
    const fc=key==='night'?0x7da6d6:key==='golden'?0xffebd4:key==='mist'?0xdce8ec:0xffffff;
    waterFlowMat.color.setHex(fc);
  }
}

