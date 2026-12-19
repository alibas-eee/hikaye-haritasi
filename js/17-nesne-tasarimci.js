/* uygulama içi 3D nesne tasarımcısı */
(function(){
  const SHAPE_LABELS={box:'Kutu',cyl:'Silindir',cone:'Koni',pyr:'Piramit',dome:'Kubbe',ball:'Küre',rock:'Kaya',gem:'Kristal'};
  const PALETTE=['#dfd7c6','#8a8780','#6e4d2e','#a64338','#394b74','#3c7a57','#d4a024','#2e3336','#4ea6c8','#d9c48a','#ffbe55','#a8324a'];
  const FIELDS=[
    ['x','Konum X',-1,1,.02],['z','Konum Y',-1,1,.02],['y','Konum Z',0,3,.02],
    ['sx','Genişlik X',.04,2,.02],['sz','Derinlik Y',.04,2,.02],['sy','Yükseklik Z',.04,2.5,.02],
    ['rx','Döndür X°',-180,180,5],['rz','Döndür Y°',-180,180,5],['ry','Döndür Z°',-180,180,5]
  ];
  const PRESETS={
    windmill:{
      name:'Yel Değirmeni',flat:true,solid:true,city:true,randRot:true,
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
    wall:{
      name:'Kale Suru',flat:true,solid:true,city:true,randRot:false,
      parts:[
        {g:'box',c:'#8a8780',x:0,y:.42,z:0,sx:.98,sy:.84,sz:.38,rx:0,ry:0,rz:0,em:false},
        {g:'box',c:'#75726b',x:-.34,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false},
        {g:'box',c:'#75726b',x:0,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false},
        {g:'box',c:'#75726b',x:.34,y:.92,z:0,sx:.2,sy:.18,sz:.4,rx:0,ry:0,rz:0,em:false},
        {g:'box',c:'#4a3525',x:0,y:.24,z:0,sx:.28,sy:.48,sz:.42,rx:0,ry:0,rz:0,em:false}
      ]
    },
    temple:{
      name:'Tapınak',flat:true,solid:true,city:true,randRot:false,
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
    fountain:{
      name:'Çeşme',flat:true,solid:true,city:true,randRot:false,
      parts:[
        {g:'cyl',c:'#9c9991',x:0,y:.12,z:0,sx:.82,sy:.24,sz:.82,rx:0,ry:0,rz:0,em:false},
        {g:'cyl',c:'#4ea6c8',x:0,y:.22,z:0,sx:.68,sy:.08,sz:.68,rx:0,ry:0,rz:0,em:false},
        {g:'cyl',c:'#b8b4ab',x:0,y:.38,z:0,sx:.18,sy:.44,sz:.18,rx:0,ry:0,rz:0,em:false},
        {g:'cyl',c:'#9c9991',x:0,y:.54,z:0,sx:.38,sy:.08,sz:.38,rx:0,ry:0,rz:0,em:false},
        {g:'ball',c:'#85d4f0',x:0,y:.68,z:0,sx:.24,sy:.32,sz:.24,rx:0,ry:0,rz:0,em:false}
      ]
    },
    lantern:{
      name:'Fener',flat:false,solid:false,city:true,randRot:false,
      parts:[
        {g:'cyl',c:'#2e3336',x:0,y:.04,z:0,sx:.24,sy:.08,sz:.24,rx:0,ry:0,rz:0,em:false},
        {g:'cyl',c:'#2e3336',x:0,y:.56,z:0,sx:.07,sy:.98,sz:.07,rx:0,ry:0,rz:0,em:false},
        {g:'box',c:'#2e3336',x:.12,y:1.02,z:0,sx:.26,sy:.05,sz:.05,rx:0,ry:0,rz:0,em:false},
        {g:'gem',c:'#ffbe55',x:.22,y:.9,z:0,sx:.24,sy:.34,sz:.24,rx:0,ry:0,rz:0,em:true}
      ]
    },
    market:{
      name:'Pazar Tezgâhı',flat:true,solid:true,city:true,randRot:true,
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
    }
  };

  let curObjId='',selPart=0,delArmed=false,dirtyDesigner=false;
  let pvR=null,pvScene=null,pvCam=null,pvRoot=null,pvHemi=null,pvSun=null,pvRaf=0;
  let pvYaw=.65,pvPitch=.46,pvDist=2.7,pvSpin=true,pvNight=false,pvAnim=true,pvNear=false,pvDrag=null;
  let pvSmartInst=null,pvSelLine=null,pvClock=0;
  const fieldEls={};

  function getCurObj(){
    S.customObjs=Array.isArray(S.customObjs)?S.customObjs:[];
    let o=S.customObjs.find(x=>x.id===curObjId);
    if(!o&&S.customObjs.length){o=S.customObjs[0];curObjId=o.id}
    return o||null;
  }

  function createObj(template){
    S.customObjs=Array.isArray(S.customObjs)?S.customObjs:[];
    const base=template?JSON.parse(JSON.stringify(template)):{
      name:'Özel Nesne '+(S.customObjs.length+1),
      flat:true,solid:true,city:false,randRot:false,
      parts:[
        {g:'box',c:'#dfd7c6',x:0,y:.26,z:0,sx:.62,sy:.52,sz:.62,rx:0,ry:0,rz:0,em:false},
        {g:'pyr',c:'#a64338',x:0,y:.68,z:0,sx:.88,sy:.36,sz:.88,rx:0,ry:45,rz:0,em:false}
      ]
    };
    base.id=uid('co_');
    const obj=normCustomObj(base,S.customObjs.length);
    S.customObjs.push(obj);
    curObjId=obj.id;
    selPart=0;
    dirtyDesigner=true;
    return obj;
  }

  function snapPartToGround(p){
    if(!p)return;
    const hMul={box:.5,cyl:.5,cone:.5,pyr:.5,dome:.02,ball:.28,rock:.32,gem:.24}[p.g]??.5;
    p.y=+clamp(p.sy*hMul,0,3).toFixed(2);
  }

  function initPreview(){
    if(pvR)return;
    const host=$('coCanvasBox');if(!host)return;
    try{
      pvR=new THREE.WebGLRenderer({antialias:true,alpha:false});
      pvR.setPixelRatio(Math.min(devicePixelRatio,1.75));
      pvR.toneMapping=THREE.ACESFilmicToneMapping;
      pvR.toneMappingExposure=1.06;
      host.textContent='';
      host.appendChild(pvR.domElement);
      pvScene=new THREE.Scene();
      pvCam=new THREE.PerspectiveCamera(40,1,.05,40);
      pvHemi=new THREE.HemisphereLight(0xe3f2ff,0x52664a,.85);
      pvSun=new THREE.DirectionalLight(0xfff2dc,1.0);
      pvSun.position.set(3,5,4);
      pvScene.add(pvHemi,pvSun);

      /* 1x1 referans harita karesi */
      const tile=new THREE.Mesh(
        new THREE.BoxGeometry(1,.08,1),
        new THREE.MeshStandardMaterial({color:'#7ba45a',roughness:.9,metalness:0})
      );
      tile.position.y=-.04;
      pvScene.add(tile);
      const grid=new THREE.GridHelper(1,4,0x2e4348,0x4d6b47);
      grid.position.y=.003;
      pvScene.add(grid);

      pvRoot=new THREE.Group();
      pvScene.add(pvRoot);

      host.addEventListener('pointerdown',e=>{
        pvDrag=[e.clientX,e.clientY];
        host.setPointerCapture(e.pointerId);
      });
      host.addEventListener('pointermove',e=>{
        if(!pvDrag)return;
        const dx=e.clientX-pvDrag[0],dy=e.clientY-pvDrag[1];
        pvDrag=[e.clientX,e.clientY];
        pvYaw-=dx*.012;
        pvPitch=clamp(pvPitch+dy*.01,-.1,1.35);
      });
      const endDrag=e=>{pvDrag=null;try{host.releasePointerCapture(e.pointerId)}catch(_){}};
      host.addEventListener('pointerup',endDrag);
      host.addEventListener('pointercancel',endDrag);
      host.addEventListener('wheel',e=>{
        e.preventDefault();
        pvDist=clamp(pvDist*(e.deltaY>0?1.1:.91),1.1,6.5);
      },{passive:false});
    }catch(e){
      host.textContent='3D önizleme başlatılamadı.';
    }
  }

  function applyPreviewLighting(){
    if(!pvScene)return;
    if(pvNight){
      pvScene.background=new THREE.Color('#132136');
      pvHemi.color.setHex(0x36527d);pvHemi.groundColor.setHex(0x141d26);pvHemi.intensity=.6;
      pvSun.color.setHex(0x82a8e6);pvSun.intensity=.48;
    }else{
      pvScene.background=new THREE.Color('#bfd6da');
      pvHemi.color.setHex(0xe3f2ff);pvHemi.groundColor.setHex(0x52664a);pvHemi.intensity=.88;
      pvSun.color.setHex(0xfff2dc);pvSun.intensity=1.02;
    }
  }

  function rebuildPreview(){
    if(!pvRoot)return;
    pvRoot.traverse(o=>{
      if(o.material&&o.material.dispose)o.material.dispose();
      if(o.userData?.ownGeo&&o.geometry&&o.geometry.dispose)o.geometry.dispose();
    });
    pvRoot.clear();
    pvSmartInst=null;pvSelLine=null;
    const obj=getCurObj();
    if(!obj)return;
    const entries=[];
    const hasGlowBeh=(obj.behaviors||[]).some(b=>b.type==='nightGlow'||b.type==='nearGlow');
    obj.parts.forEach((p,idx)=>{
      const geo=G[p.g]||G.box;
      const matCfg={color:p.c,roughness:.76,metalness:.06};
      if(p.em||hasGlowBeh){
        matCfg.emissive=new THREE.Color(p.c);
        matCfg.emissiveIntensity=p.em?(pvNight?1.25:.32):0;
      }
      const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial(matCfg));
      const rx=p.rx*Math.PI/180,ry=p.ry*Math.PI/180,rz=p.rz*Math.PI/180;
      m.position.set(p.x,p.y,p.z);
      m.scale.set(p.sx,p.sy,p.sz);
      m.rotation.set(rx,ry,rz);
      pvRoot.add(m);
      entries.push({mesh:m,tag:p.tag||'',bx:p.x,by:p.y,bz:p.z,bsx:p.sx,bsy:p.sy,bsz:p.sz,brx:rx,bry:ry,brz:rz});
      if(idx===selPart){
        const edges=new THREE.EdgesGeometry(geo);
        const line=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:'#a8324a',depthTest:false,transparent:true,opacity:.85}));
        line.userData.ownGeo=true;
        line.position.copy(m.position);
        line.scale.set(p.sx*1.025,p.sy*1.025,p.sz*1.025);
        line.rotation.copy(m.rotation);
        pvRoot.add(line);
        pvSelLine={line,mesh:m};
      }
    });
    pvSmartInst={co:obj,parts:entries,state:{},phase:0,scriptErr:''};
  }

  function startPreviewLoop(){
    if(pvRaf||!pvR)return;
    let last=performance.now();
    const step=now=>{
      const dlg=$('objDlg');
      if(!dlg||!dlg.open){pvRaf=0;return}
      pvRaf=requestAnimationFrame(step);
      const dt=Math.min(.05,Math.max(0,(now-last)/1000));
      last=now;
      pvClock+=dt;
      if(pvSpin&&!pvDrag)pvYaw+=dt*.55;
      if(pvAnim&&pvSmartInst&&typeof evaluateSmartInstance==='function'&&typeof isSmartObj==='function'&&isSmartObj(pvSmartInst.co)){
        evaluateSmartInstance(pvSmartInst,dt,pvClock,{
          day:S.day||1,
          atmo:pvNight?'night':'day',
          nearChar:()=>pvNear
        });
        if(pvSelLine){
          const m=pvSelLine.mesh,l=pvSelLine.line;
          l.visible=m.visible;
          l.position.copy(m.position);
          l.scale.set(m.scale.x*1.025,m.scale.y*1.025,m.scale.z*1.025);
          l.rotation.copy(m.rotation);
        }
        const errEl=$('coScriptErr');
        if(errEl){
          errEl.hidden=!pvSmartInst.scriptErr;
          if(pvSmartInst.scriptErr)errEl.textContent='Script hatası: '+pvSmartInst.scriptErr;
        }
      }
      const host=$('coCanvasBox');
      if(host&&host.clientWidth>0&&host.clientHeight>0){
        const w=host.clientWidth,h=host.clientHeight;
        if(pvR.domElement.width!==Math.round(w*pvR.getPixelRatio())||pvR.domElement.height!==Math.round(h*pvR.getPixelRatio())){
          pvR.setSize(w,h,false);
          pvCam.aspect=w/h;
          pvCam.updateProjectionMatrix();
        }
      }
      pvCam.position.set(
        pvDist*Math.cos(pvPitch)*Math.sin(pvYaw),
        .55+pvDist*Math.sin(pvPitch),
        pvDist*Math.cos(pvPitch)*Math.cos(pvYaw)
      );
      pvCam.lookAt(0,.5,0);
      pvR.render(pvScene,pvCam);
    };
    pvRaf=requestAnimationFrame(step);
  }

  function buildStaticControls(){
    const addHost=$('coAddShapes');
    if(addHost&&!addHost.childElementCount){
      Object.entries(SHAPE_LABELS).forEach(([g,lbl])=>{
        const b=document.createElement('button');
        b.type='button';
        b.textContent='+ '+lbl;
        b.style.fontSize='12px';b.style.padding='3px 7px';
        b.onclick=()=>{
          const obj=getCurObj();if(!obj||obj.parts.length>=48)return;
          const prev=obj.parts[selPart];
          const np={
            g,c:prev?prev.c:'#dfd7c6',
            x:0,y:.3,z:0,sx:.44,sy:.44,sz:.44,rx:0,ry:0,rz:0,em:false
          };
          snapPartToGround(np);
          obj.parts.push(np);
          selPart=obj.parts.length-1;
          dirtyDesigner=true;
          renderDesigner();
        };
        addHost.appendChild(b);
      });
    }
    const palHost=$('coPalette');
    if(palHost&&!palHost.childElementCount){
      PALETTE.forEach(hex=>{
        const b=document.createElement('button');
        b.type='button';b.style.background=hex;b.title=hex;b.setAttribute('aria-label','Renk '+hex);
        b.onclick=()=>{
          const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
          p.c=hex;dirtyDesigner=true;renderDesigner();
        };
        palHost.appendChild(b);
      });
    }
    const slHost=$('coSliders');
    if(slHost&&!slHost.childElementCount){
      FIELDS.forEach(([key,lbl,mn,mx,st])=>{
        const wrap=document.createElement('div');wrap.className='coField';
        const hdr=document.createElement('div');hdr.className='coFieldHeader';
        const sp=document.createElement('span');sp.textContent=lbl;
        const num=document.createElement('input');
        num.type='number';num.min=mn;num.max=mx;num.step=st;num.setAttribute('aria-label',lbl);
        const rng=document.createElement('input');
        rng.type='range';rng.min=mn;rng.max=mx;rng.step=st;rng.setAttribute('aria-label',lbl);
        const applyVal=v=>{
          const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
          const val=clamp(Number(v)||0,mn,mx);
          p[key]=st>=1?Math.round(val):+val.toFixed(2);
          num.value=p[key];rng.value=p[key];
          dirtyDesigner=true;
          rebuildPreview();
        };
        rng.oninput=()=>applyVal(rng.value);
        num.oninput=()=>applyVal(num.value);
        hdr.append(sp,num);wrap.append(hdr,rng);slHost.appendChild(wrap);
        fieldEls[key]={num,rng};
      });
    }
  }

  function syncSmartFlag(obj){
    if(!obj)return;
    const hasSmart=!!((obj.behaviors&&obj.behaviors.length)||(obj.script&&obj.script.trim()));
    if(hasSmart)obj.smart=true;else delete obj.smart;
  }

  function renderBehaviorsUI(obj){
    const behs=Array.isArray(obj.behaviors)?obj.behaviors:[];
    if($('coBehCount'))$('coBehCount').textContent=behs.length;
    const partSel=$('coBehPart');
    if(partSel){
      const prev=partSel.value;
      partSel.textContent='';
      partSel.add(new Option('Tüm parçalar (*)','*'));
      const seenTags=new Set();
      obj.parts.forEach(p=>{
        if(p.tag&&!seenTags.has(p.tag)){
          seenTags.add(p.tag);
          partSel.add(new Option('Etiket: '+p.tag,p.tag));
        }
      });
      obj.parts.forEach((p,i)=>partSel.add(new Option(`#${i+1} ${SHAPE_LABELS[p.g]||p.g}${p.tag?' ['+p.tag+']':''}`,String(i))));
      if([...partSel.options].some(o=>o.value===prev))partSel.value=prev;
    }
    const list=$('coBehList');
    if(list){
      list.textContent='';
      const labels=(typeof SMART_BEH_LABELS==='object'&&SMART_BEH_LABELS)||{};
      behs.forEach((b,bi)=>{
        const chip=document.createElement('span');chip.className='chip';
        const info=(b.type==='dayHide'||b.type==='dayShow')?`Gün ${b.day}`:(b.type==='nearOpen'||b.type==='nearGlow')?`r=${b.radius}`:`${b.axis.toUpperCase()} · ${b.speed}`;
        chip.textContent=`${b.part} → ${labels[b.type]||b.type} (${info})`;
        const rm=document.createElement('button');
        rm.type='button';rm.textContent='×';rm.style.padding='0 5px';
        rm.onclick=()=>{
          obj.behaviors.splice(bi,1);
          syncSmartFlag(obj);
          dirtyDesigner=true;
          renderDesigner();
        };
        chip.appendChild(rm);
        list.appendChild(chip);
      });
    }
    if($('coScript'))$('coScript').value=obj.script||'';
    if($('coScriptErr'))$('coScriptErr').hidden=true;
  }

  function renderDesigner(){
    const obj=getCurObj();
    const sel=$('coSel');
    if(sel){
      sel.textContent='';
      (S.customObjs||[]).forEach(o=>sel.add(new Option((o.smart?'⚡ ':'')+o.name,o.id,false,o.id===obj?.id)));
    }
    delArmed=false;
    if($('coDelObj'))$('coDelObj').textContent='Nesneyi sil';
    if(!obj)return;
    selPart=clamp(selPart,0,Math.max(0,obj.parts.length-1));
    if($('coName'))$('coName').value=obj.name;
    if($('coFlat'))$('coFlat').checked=obj.flat;
    if($('coSolid'))$('coSolid').checked=obj.solid;
    if($('coCity'))$('coCity').checked=obj.city;
    if($('coRandRot'))$('coRandRot').checked=obj.randRot;
    if($('coPartCount'))$('coPartCount').textContent=obj.parts.length;

    const list=$('coPartsList');
    if(list){
      list.textContent='';
      obj.parts.forEach((p,idx)=>{
        const b=document.createElement('button');
        b.type='button';
        b.className=idx===selPart?'on':'';
        const dot=document.createElement('i');dot.style.background=p.c;
        b.append(dot,`${idx+1}. ${SHAPE_LABELS[p.g]||p.g}${p.tag?' ['+p.tag+']':''}${p.em?' ✦':''}`);
        b.onclick=()=>{selPart=idx;renderDesigner()};
        list.appendChild(b);
      });
    }
    const p=obj.parts[selPart];
    if(p){
      if($('coPartShape'))$('coPartShape').value=p.g;
      if($('coPartColor'))$('coPartColor').value=p.c;
      if($('coPartTag'))$('coPartTag').value=p.tag||'';
      if($('coPartEm'))$('coPartEm').checked=!!p.em;
      if($('coDelPart'))$('coDelPart').disabled=obj.parts.length<=1;
      FIELDS.forEach(([key])=>{
        if(fieldEls[key]){
          fieldEls[key].num.value=p[key];
          fieldEls[key].rng.value=p[key];
        }
      });
    }
    renderBehaviorsUI(obj);
    rebuildPreview();
  }

  function commitDesignerToMap(){
    rebuildMapObjTools();
    if(dirtyDesigner){
      dirtyDesigner=false;
      wipe();
      build();
      save('map');
    }
  }

  function openObjDesigner(initialId){
    if(!ready)return;
    S.customObjs=Array.isArray(S.customObjs)?S.customObjs:[];
    if(initialId==='__new_smart__'){
      createObj({
        name:'Akıllı Nesne '+(S.customObjs.length+1),
        flat:true,solid:true,city:false,randRot:false,smart:true,
        parts:[
          {g:'box',c:'#474b52',x:0,y:.14,z:0,sx:.62,sy:.28,sz:.62,rx:0,ry:0,rz:0,em:false},
          {tag:'kristal',g:'gem',c:'#4ed4e8',x:0,y:.78,z:0,sx:.36,sy:.52,sz:.36,rx:0,ry:0,rz:0,em:true}
        ],
        behaviors:[
          {part:'kristal',type:'spin',axis:'z',speed:80,amp:0,radius:5,day:1},
          {part:'kristal',type:'bob',axis:'z',speed:2.6,amp:.1,radius:5,day:1}
        ]
      });
    }else if(initialId&&customObjById(initialId))curObjId=initialId;
    else if(customObjById(tool))curObjId=tool;
    else if(!S.customObjs.length)createObj(PRESETS.windmill);
    else if(!customObjById(curObjId))curObjId=S.customObjs[0].id;
    selPart=0;
    buildStaticControls();
    const dlg=$('objDlg');
    if(!dlg)return;
    if(!dlg.open)dlg.showModal();
    initPreview();
    applyPreviewLighting();
    renderDesigner();
    startPreviewLoop();
  }

  if($('coSel'))$('coSel').onchange=()=>{curObjId=$('coSel').value;selPart=0;renderDesigner()};
  if($('coNew'))$('coNew').onclick=()=>{createObj(null);renderDesigner();if($('coName'))$('coName').focus()};
  if($('coPreset'))$('coPreset').onchange=()=>{
    const key=$('coPreset').value;if(!key||!PRESETS[key])return;
    createObj(PRESETS[key]);
    $('coPreset').value='';
    renderDesigner();
  };
  if($('coName'))$('coName').oninput=()=>{
    const obj=getCurObj();if(!obj)return;
    obj.name=$('coName').value.trim().slice(0,32)||'Özel nesne';
    const opt=$('coSel')&&[...$('coSel').options].find(o=>o.value===obj.id);
    if(opt)opt.textContent=obj.name;
    dirtyDesigner=true;
  };
  if($('coFlat'))$('coFlat').onchange=()=>{const o=getCurObj();if(o){o.flat=$('coFlat').checked;dirtyDesigner=true}};
  if($('coSolid'))$('coSolid').onchange=()=>{const o=getCurObj();if(o){o.solid=$('coSolid').checked;dirtyDesigner=true}};
  if($('coCity'))$('coCity').onchange=()=>{const o=getCurObj();if(o){o.city=$('coCity').checked;dirtyDesigner=true}};
  if($('coRandRot'))$('coRandRot').onchange=()=>{const o=getCurObj();if(o){o.randRot=$('coRandRot').checked;dirtyDesigner=true}};

  if($('coPartShape'))$('coPartShape').onchange=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
    p.g=$('coPartShape').value;dirtyDesigner=true;renderDesigner();
  };
  if($('coPartColor'))$('coPartColor').oninput=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
    p.c=$('coPartColor').value;dirtyDesigner=true;renderDesigner();
  };
  if($('coPartTag'))$('coPartTag').oninput=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
    const t=$('coPartTag').value.trim().slice(0,20);
    if(t)p.tag=t;else delete p.tag;
    dirtyDesigner=true;
    renderBehaviorsUI(obj);
    rebuildPreview();
  };
  if($('coPartEm'))$('coPartEm').onchange=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
    p.em=$('coPartEm').checked;dirtyDesigner=true;renderDesigner();
  };
  if($('coSnapGround'))$('coSnapGround').onclick=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p)return;
    snapPartToGround(p);dirtyDesigner=true;renderDesigner();
  };
  if($('coDupPart'))$('coDupPart').onclick=()=>{
    const obj=getCurObj(),p=obj&&obj.parts[selPart];if(!p||obj.parts.length>=48)return;
    const copy={...p,x:+clamp(p.x+.16,-1,1).toFixed(2)};
    obj.parts.splice(selPart+1,0,copy);
    selPart++;dirtyDesigner=true;renderDesigner();
  };
  if($('coDelPart'))$('coDelPart').onclick=()=>{
    const obj=getCurObj();if(!obj||obj.parts.length<=1)return;
    obj.parts.splice(selPart,1);
    selPart=clamp(selPart,0,obj.parts.length-1);
    dirtyDesigner=true;renderDesigner();
  };

  if($('coSpinBtn'))$('coSpinBtn').onclick=()=>{
    pvSpin=!pvSpin;
    $('coSpinBtn').classList.toggle('on',pvSpin);
    $('coSpinBtn').setAttribute('aria-pressed',pvSpin);
  };
  if($('coAnimBtn'))$('coAnimBtn').onclick=()=>{
    pvAnim=!pvAnim;
    $('coAnimBtn').classList.toggle('on',pvAnim);
    $('coAnimBtn').setAttribute('aria-pressed',pvAnim);
    if(!pvAnim)rebuildPreview();
  };
  if($('coNearBtn'))$('coNearBtn').onclick=()=>{
    pvNear=!pvNear;
    $('coNearBtn').classList.toggle('on',pvNear);
    $('coNearBtn').setAttribute('aria-pressed',pvNear);
  };
  if($('coBehType'))$('coBehType').onchange=()=>{
    const t=$('coBehType').value;
    const defs={spin:[80,0],bob:[2.5,.12],sway:[2.5,12],flicker:[9,.18],pulse:[3.5,.15],nightGlow:[1,1],nearOpen:[4,.45],nearGlow:[2,5],dayHide:[1,30],dayShow:[1,30]}[t]||[60,.2];
    if($('coBehSpeed'))$('coBehSpeed').value=defs[0];
    if($('coBehVal'))$('coBehVal').value=defs[1];
  };
  if($('coBehAdd'))$('coBehAdd').onclick=()=>{
    const obj=getCurObj();if(!obj)return;
    obj.behaviors=Array.isArray(obj.behaviors)?obj.behaviors:[];
    if(obj.behaviors.length>=16)return;
    const type=$('coBehType')?$('coBehType').value:'spin';
    const part=$('coBehPart')?$('coBehPart').value:'*';
    const axis=$('coBehAxis')?$('coBehAxis').value:'z';
    const speed=Number($('coBehSpeed')?.value)||60;
    const val=Number($('coBehVal')?.value)||.2;
    const entry={
      part,type,axis,speed,
      amp:(type==='nearGlow')?1:val,
      radius:(type==='nearOpen'||type==='nearGlow')?clamp(val||5,1,60):5,
      day:(type==='dayHide'||type==='dayShow')?clamp(Math.round(val||30),1,36500):30
    };
    obj.behaviors.push(entry);
    syncSmartFlag(obj);
    dirtyDesigner=true;
    renderDesigner();
  };
  if($('coScript'))$('coScript').oninput=()=>{
    const obj=getCurObj();if(!obj)return;
    const code=$('coScript').value.slice(0,4000);
    if(code.trim())obj.script=code;else delete obj.script;
    syncSmartFlag(obj);
    dirtyDesigner=true;
    rebuildPreview();
  };
  if($('coNightBtn'))$('coNightBtn').onclick=()=>{
    pvNight=!pvNight;
    $('coNightBtn').classList.toggle('on',pvNight);
    $('coNightBtn').setAttribute('aria-pressed',pvNight);
    applyPreviewLighting();
    rebuildPreview();
  };
  if($('coCamResetBtn'))$('coCamResetBtn').onclick=()=>{pvYaw=.65;pvPitch=.46;pvDist=2.7};

  if($('coExpJson'))$('coExpJson').onclick=()=>{
    const obj=getCurObj();if(!obj)return;
    const fn=slug(obj.name,'ozel-nesne')+'.nesne.json';
    downloadFile(fn,JSON.stringify({kind:'nesne',v:1,...obj},null,2),'application/json');
    if($('status'))$('status').textContent=`Özel nesne indirildi: ${fn}`;
  };
  if($('coImpJson'))$('coImpJson').onclick=()=>$('coFileJson').click();
  if($('coFileJson'))$('coFileJson').onchange=async()=>{
    const f=$('coFileJson').files?.[0];
    $('coFileJson').value='';
    if(!f)return;
    try{
      const data=JSON.parse(await f.text());
      const items=Array.isArray(data)?data:(Array.isArray(data.customObjs)?data.customObjs:[data]);
      let added=0;
      items.forEach(item=>{
        if(!item||!Array.isArray(item.parts))return;
        const copy={...item,id:uid('co_')};
        const obj=normCustomObj(copy,S.customObjs.length);
        if(obj){S.customObjs.push(obj);curObjId=obj.id;added++}
      });
      if(added){
        selPart=0;dirtyDesigner=true;renderDesigner();
        if($('status'))$('status').textContent=`${added} özel nesne yüklendi`;
      }else if($('status'))$('status').textContent='Geçerli özel nesne bulunamadı';
    }catch(e){
      if($('status'))$('status').textContent='JSON dosyası okunamadı';
    }
  };

  if($('coDelObj'))$('coDelObj').onclick=()=>{
    const obj=getCurObj();if(!obj)return;
    if(!delArmed){delArmed=true;$('coDelObj').textContent='Silmek için tekrar bas';return}
    const deadId=obj.id;
    S.customObjs=S.customObjs.filter(x=>x.id!==deadId);
    for(const k in S.o)if(S.o[k]===deadId){delete S.o[k];if(S.or)delete S.or[k]}
    if(tool===deadId)tool='look';
    dirtyDesigner=true;
    if(!S.customObjs.length){
      $('objDlg').close();
      commitDesignerToMap();
      return;
    }
    curObjId=S.customObjs[0].id;
    selPart=0;
    renderDesigner();
  };

  if($('coUseBtn'))$('coUseBtn').onclick=()=>{
    const obj=getCurObj();
    $('objDlg').close();
    commitDesignerToMap();
    if(obj){
      if(mode!=='map')setMode('map');
      setMapSubTab('obj');
      selectTool(obj.id);
      if($('status'))$('status').textContent=`"${obj.name}" seçildi — haritada yerleştirmek için karelere tıkla`;
    }
  };
  if($('coShut'))$('coShut').onclick=()=>{
    $('objDlg').close();
    commitDesignerToMap();
  };
  if($('objDlg'))$('objDlg').addEventListener('close',()=>{
    if(pvRaf){cancelAnimationFrame(pvRaf);pvRaf=0}
    commitDesignerToMap();
  });

  window.openObjDesigner=openObjDesigner;
})();
