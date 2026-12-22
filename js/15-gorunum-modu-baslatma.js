function syncRenderModeUI(){
  const isRich=renderMode==='rich';
  if($('renderMode'))$('renderMode').value=renderMode;
  if($('cinePlayBtn')){
    $('cinePlayBtn').classList.toggle('on',isRich);
    $('cinePlayBtn').setAttribute('aria-pressed',isRich);
    $('cinePlayBtn').textContent=isRich?'✦ Sinematik: Açık':'✦ Sinematik';
  }
}
function setRenderMode(next){
  const targetMode=next==='rich'?'rich':'fast';
  if(targetMode===renderMode){syncRenderModeUI();return}
  renderMode=targetMode;
  const isRich=renderMode==='rich';
  try{localStorage.setItem('harita_render',renderMode)}catch(e){}
  if(R){
    R.setPixelRatio(Math.min(devicePixelRatio,isRich?1.75:1.25));
    R.setSize(view.clientWidth,view.clientHeight,false);
    R.shadowMap.enabled=isRich;
    R.shadowMap.needsUpdate=true;
  }
  sun.castShadow=isRich;
  glowMats.length=0;
  Object.values(mats).forEach(m=>{if(m&&m.dispose)m.dispose()});
  for(const k in mats)delete mats[k];
  syncRenderModeUI();
  applyAtmosphere(true);
  wipe();
  if(typeof rebuildBots==='function')rebuildBots(true);
  if(playing){
    drawCast(playPos);
    draw();
  }else{
    build();
  }
  $('status').textContent=isRich?'Sinematik mod etkin (yansıma ve gölgeler açık)':'Hızlı görüntü modu etkin';
}
if($('renderMode'))$('renderMode').onchange=()=>setRenderMode($('renderMode').value);
if($('cinePlayBtn'))$('cinePlayBtn').onclick=()=>setRenderMode(renderMode==='rich'?'fast':'rich');
if($('terrainStyle'))$('terrainStyle').onchange=()=>{
  terrainStyle=$('terrainStyle').value==='block'?'block':'smooth';
  try{localStorage.setItem('harita_terrain',terrainStyle)}catch(e){}
  wipe();
  if(playing){drawCast(playPos);draw()}else build();
};
if($('groundPattern'))$('groundPattern').onchange=()=>{
  const v=$('groundPattern').value;
  groundPattern=['organic','flat','grid','checker'].includes(v)?v:'organic';
  try{localStorage.setItem('harita_ground',groundPattern)}catch(e){}
  if(typeof syncLandMaterials==='function')syncLandMaterials();
  wipe();
  if(playing){drawCast(playPos);draw()}else build();
};
if($('atmoSel'))$('atmoSel').onchange=()=>{
  atmoMode=$('atmoSel').value||'auto';
  try{localStorage.setItem('harita_atmo',atmoMode)}catch(e){}
  applyAtmosphere(true);draw();
};
let lastShimmer=0,lastWaterFlow=0;
function shimmerLoop(now){
  requestAnimationFrame(shimmerLoop);
  if(!R||document.hidden||mode==='game'||(mode==='mod'&&typeof isWarLoopRunning==='function'&&isWarLoopRunning())){lastWaterFlow=now;return}
  let needRender=false;
  const hasFlow=typeof flowingChunks!=='undefined'&&flowingChunks.size>0;
  if(hasFlow){
    const busy=playing||!!camGoal;
    if(busy||now-lastWaterFlow>=33){
      const dt=Math.min(.08,Math.max(0,(now-(lastWaterFlow||now))/1000));
      lastWaterFlow=now;
      if(typeof stepWaterFlow==='function')stepWaterFlow(dt||.033);
      if(!busy)needRender=true;
    }
  }else{
    lastWaterFlow=now;
  }
  if(renderMode==='rich'&&now-lastShimmer>=90){
    lastShimmer=now;
    waterBumpTex.offset.x=(waterBumpTex.offset.x+.0035)%1;
    waterBumpTex.offset.y=(waterBumpTex.offset.y+.0022)%1;
    if(!playing&&!camGoal)needRender=true;
  }
  if(needRender)R.render(scene,cam);
}
syncRenderModeUI();
if(R){applyAtmosphere(true);requestAnimationFrame(shimmerLoop)}
setMode(mode);story();build();load();
