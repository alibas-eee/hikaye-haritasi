/* Hikâye Haritası — Çekirdek Çok Oyunculu Ağ Katmanı (HaritaNet)
   Tüm modlar (Harita, Hikâye, Oyun ve Harici Modlar) için ortak P2P / adaptör tabanlı oda & senkronizasyon motoru. */
(function(){
  const PROFILE_KEY='harita_net_profile_v1';
  const ACTIVE_ROOM_KEY='harita_active_room_v1';
  const ROOM_PREFIX='haritahikaye-v1-';
  const CODE_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PEERJS_URLS=[
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];
  const DEFAULT_COLORS=['#2d68c4','#c93545','#2f8f5b','#c97a22','#7d49b8','#1d8a99'];

  const listeners=new Map();       /* topic -> Set<fn> */
  const modListeners=new Map();    /* modId -> Map<type, Set<fn>> */
  const peers=new Map();           /* peerId -> {id,name,color,isHost,mode,ping} */
  const chatHistory=[];

  let status='offline';            /* offline | connecting | online */
  let role='';                     /* '' | 'host' | 'guest' */
  let roomCode='';
  let roomName='';
  let currentRoomMeta=null;
  let myId='';
  let hostId='';
  let unreadChat=0;
  let pingTimer=0,hbTimer=0;
  let pendingModOffer=null;
  let transport=null;
  let customTransportFactory=null;
  let peerJsPromise=null;

  /* ─── Profil (Takma Ad & Renk) ─── */
  function loadProfile(){
    try{
      const raw=localStorage.getItem(PROFILE_KEY);
      if(raw){
        const p=JSON.parse(raw);
        if(p&&p.name)return {name:String(p.name).slice(0,24),color:String(p.color||DEFAULT_COLORS[0])};
      }
    }catch(e){}
    return {
      name:'Oyuncu '+Math.floor(100+Math.random()*900),
      color:DEFAULT_COLORS[Math.floor(Math.random()*DEFAULT_COLORS.length)]
    };
  }
  let profile=loadProfile();
  function saveProfile(){
    try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile))}catch(e){}
  }

  function genRoomCode(){
    let out='';
    for(let i=0;i<6;i++)out+=CODE_CHARS[Math.floor(Math.random()*CODE_CHARS.length)];
    return out;
  }
  function cleanRoomCode(raw){
    return String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
  }

  /* ─── Event Bus ─── */
  function on(topic,fn){
    if(!listeners.has(topic))listeners.set(topic,new Set());
    listeners.get(topic).add(fn);
    return ()=>listeners.get(topic)?.delete(fn);
  }
  function emit(topic,...args){
    const set=listeners.get(topic);
    if(!set)return;
    set.forEach(fn=>{try{fn(...args)}catch(e){console.error('HaritaNet listener error:',topic,e)}});
  }

  function onMod(modId,type,fn){
    if(!modListeners.has(modId))modListeners.set(modId,new Map());
    const m=modListeners.get(modId);
    if(!m.has(type))m.set(type,new Set());
    m.get(type).add(fn);
    return ()=>m.get(type)?.delete(fn);
  }
  function clearModListeners(modId){
    modListeners.delete(modId);
  }
  function dispatchModMsg(modId,type,payload,fromId){
    const m=modListeners.get(modId);
    if(!m)return;
    const set=m.get(type);
    if(set)set.forEach(fn=>{try{fn(payload,fromId,type)}catch(e){console.error('Mod net error:',modId,type,e)}});
    const wild=m.get('*');
    if(wild)wild.forEach(fn=>{try{fn(payload,fromId,type)}catch(e){console.error('Mod net * error:',modId,type,e)}});
  }

  /* ─── PeerJS Lazy Loader ─── */
  function loadPeerJS(){
    if(typeof window.Peer==='function')return Promise.resolve(window.Peer);
    if(peerJsPromise)return peerJsPromise;
    peerJsPromise=new Promise((resolve,reject)=>{
      let idx=0;
      const tryNext=()=>{
        if(idx>=PEERJS_URLS.length){peerJsPromise=null;reject(new Error('PeerJS kütüphanesi yüklenemedi (internet bağlantısı gerekli).'));return}
        const sc=document.createElement('script');
        sc.src=PEERJS_URLS[idx++];
        sc.async=true;
        sc.onload=()=>{
          if(typeof window.Peer==='function')resolve(window.Peer);
          else tryNext();
        };
        sc.onerror=()=>tryNext();
        document.head.appendChild(sc);
      };
      tryNext();
    });
    return peerJsPromise;
  }

  /* ─── Varsayılan Transport: PeerJS (WebRTC P2P) ─── */
  function createPeerJsTransport(){
    let peer=null;
    const conns=new Map(); /* peerId -> DataConnection */
    let cbs={};
    const peerCfg={
      debug:0,
      config:{
        iceServers:[
          {urls:'stun:stun.l.google.com:19302'},
          {urls:'stun:stun1.l.google.com:19302'}
        ]
      }
    };
    function wireConn(conn){
      const pid=conn.peer;
      conn.on('open',()=>{
        conns.set(pid,conn);
        cbs.onPeerOpen&&cbs.onPeerOpen(pid);
      });
      conn.on('data',msg=>{
        cbs.onData&&cbs.onData(pid,msg);
      });
      conn.on('close',()=>{
        conns.delete(pid);
        cbs.onPeerClose&&cbs.onPeerClose(pid);
      });
      conn.on('error',err=>{
        cbs.onError&&cbs.onError(err);
      });
    }
    return {
      name:'peerjs-webrtc',
      async host(code,handlers){
        cbs=handlers||{};
        const PeerCtor=await loadPeerJS();
        return new Promise((resolve,reject)=>{
          let settled=false;
          peer=new PeerCtor(ROOM_PREFIX+code,peerCfg);
          peer.on('open',id=>{
            settled=true;
            resolve(id);
          });
          peer.on('connection',conn=>wireConn(conn));
          peer.on('error',err=>{
            if(!settled){settled=true;reject(err)}
            else cbs.onError&&cbs.onError(err);
          });
          peer.on('disconnected',()=>{
            if(peer&&!peer.destroyed){
              try{peer.reconnect()}catch(_){}
            }
            cbs.onError&&cbs.onError(new Error('Sinyal sunucusu bağlantısı koptu — yeniden bağlanılıyor…'));
          });
        });
      },
      async join(code,handlers){
        cbs=handlers||{};
        const PeerCtor=await loadPeerJS();
        return new Promise((resolve,reject)=>{
          let settled=false;
          peer=new PeerCtor(undefined,peerCfg);
          const timer=setTimeout(()=>{
            if(!settled){settled=true;reject(new Error('Odaya bağlanma zaman aşımına uğradı — oda kodunu kontrol et.'))}
          },14000);
          peer.on('open',id=>{
            const conn=peer.connect(ROOM_PREFIX+code,{reliable:true});
            conn.on('open',()=>{
              clearTimeout(timer);
              conns.set(conn.peer,conn);
              if(!settled){settled=true;resolve({myId:id,hostId:conn.peer})}
              cbs.onPeerOpen&&cbs.onPeerOpen(conn.peer);
            });
            conn.on('data',msg=>cbs.onData&&cbs.onData(conn.peer,msg));
            conn.on('close',()=>{
              conns.delete(conn.peer);
              cbs.onPeerClose&&cbs.onPeerClose(conn.peer);
            });
            conn.on('error',err=>{
              clearTimeout(timer);
              if(!settled){settled=true;reject(err)}
              else cbs.onError&&cbs.onError(err);
            });
          });
          peer.on('error',err=>{
            clearTimeout(timer);
            const friendly=err?.type==='peer-unavailable'
              ?new Error('Oda sahibi şu an çevrimiçi değil veya oda kapalı.')
              :err;
            if(!settled){settled=true;reject(friendly)}
            else cbs.onError&&cbs.onError(friendly);
          });
        });
      },
      sendTo(pid,msg){
        const c=conns.get(pid);
        if(c&&c.open){try{c.send(msg);return true}catch(e){return false}}
        return false;
      },
      broadcast(msg,exceptId=''){
        let n=0;
        conns.forEach((c,pid)=>{
          if(pid===exceptId||!c.open)return;
          try{c.send(msg);n++}catch(e){}
        });
        return n;
      },
      close(){
        conns.forEach(c=>{try{c.close()}catch(e){}});
        conns.clear();
        if(peer){try{peer.destroy()}catch(e){}}
        peer=null;
      }
    };
  }

  /* ─── Dahili Sunucu Rölesi Transportu (SSE + POST — Anında Bağlantı, NAT/Firewall Sorunu Yok) ─── */
  function createServerRelayTransport(baseUrl=''){
    const cleanBase=String(baseUrl||'').replace(/\/+$/,'');
    let es=null,code='',selfId='',closed=false;
    let cbs={};
    let sendChain=Promise.resolve();

    function enqueueSend(payload){
      if(closed||!selfId||!code)return false;
      sendChain=sendChain.then(()=>fetch(cleanBase+'/api/relay/send',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({code,from:selfId,...payload}),
        cache:'no-store'
      })).catch(()=>{});
      return true;
    }

    function openStream(roomC,roleName,handlers){
      cbs=handlers||{};
      code=roomC;
      closed=false;
      selfId='p_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
      return new Promise((resolve,reject)=>{
        let settled=false;
        const url=`${cleanBase}/api/relay/events?code=${encodeURIComponent(code)}&role=${encodeURIComponent(roleName)}&pid=${encodeURIComponent(selfId)}`;
        es=new EventSource(url);
        const timer=setTimeout(()=>{
          if(!settled){
            settled=true;
            try{es.close()}catch(_){}
            reject(new Error('Sunucu rölesine bağlanma zaman aşımına uğradı.'));
          }
        },8000);
        es.onmessage=ev=>{
          let pkt=null;
          try{pkt=JSON.parse(ev.data)}catch(_){return}
          if(pkt.type==='open'){
            clearTimeout(timer);
            selfId=pkt.myId||selfId;
            if(!settled){
              settled=true;
              if(roleName==='host')resolve(selfId);
              else resolve({myId:selfId,hostId:pkt.hostId});
            }
            return;
          }
          if(pkt.type==='error'){
            clearTimeout(timer);
            try{es.close()}catch(_){}
            const err=new Error(pkt.error||'Oda bağlantısı kurulamadı.');
            if(!settled){settled=true;reject(err)}
            else cbs.onError&&cbs.onError(err);
            return;
          }
          if(pkt.type==='peerOpen'){cbs.onPeerOpen&&cbs.onPeerOpen(pkt.pid);return}
          if(pkt.type==='peerClose'){cbs.onPeerClose&&cbs.onPeerClose(pkt.pid);return}
          if(pkt.type==='data'){cbs.onData&&cbs.onData(pkt.from,pkt.msg);return}
        };
        es.onerror=()=>{
          if(!settled){
            clearTimeout(timer);
            settled=true;
            try{es.close()}catch(_){}
            reject(new Error('Sunucu rölesine erişilemedi.'));
          }else if(!closed&&es&&es.readyState===EventSource.CLOSED){
            cbs.onPeerClose&&cbs.onPeerClose('');
          }
        };
      });
    }

    return {
      name:'server-relay-sse',
      host:(roomC,handlers)=>openStream(roomC,'host',handlers),
      join:(roomC,handlers)=>openStream(roomC,'guest',handlers),
      sendTo:(pid,msg)=>enqueueSend({to:pid,msg}),
      broadcast:(msg,exceptId='')=>enqueueSend({exceptId:exceptId||'',msg}),
      close(){
        closed=true;
        if(es){try{es.close()}catch(_){}}
        es=null;
      }
    };
  }

  function makeTransport(){
    if(customTransportFactory)return customTransportFactory();
    if(typeof EventSource==='function'&&typeof HaritaVault!=='undefined'&&HaritaVault.getRelayBaseUrl){
      const relayBase=HaritaVault.getRelayBaseUrl();
      if(relayBase!==null)return createServerRelayTransport(relayBase);
    }
    return createPeerJsTransport();
  }

  /* ─── Yardımcı: Dünya & Mod Paketleme ─── */
  function captureWorldBundle(){
    if(typeof packBundle==='function'&&typeof S!=='undefined'){
      try{return packBundle(S)}catch(e){console.error('packBundle failed:',e)}
    }
    return null;
  }
  function applyWorldBundle(bundle){
    if(!bundle||typeof importJsonObject!=='function')return false;
    try{
      const ok=importJsonObject(bundle,'bundle',bundle.name||'Online Harita');
      if(typeof draw==='function')draw();
      return ok;
    }catch(e){console.error('applyWorldBundle failed:',e);return false}
  }
  function getActiveModOffer(){
    if(typeof HaritaMods==='undefined'||!HaritaMods.getActiveCode)return null;
    const info=HaritaMods.getActiveCode();
    if(!info||!info.code)return null;
    return {id:info.id,name:info.name||info.id,icon:info.icon||'🧩',version:info.version||'',source:info.source||'',code:info.code};
  }

  /* ─── Mesaj Gönderme & Yönlendirme ─── */
  function sendRaw(msg,targetPeerId=null){
    if(status!=='online'||!transport)return false;
    const packet={...msg,from:myId,ts:Date.now()};
    if(role==='host'){
      if(targetPeerId)return transport.sendTo(targetPeerId,packet);
      return transport.broadcast(packet)>0;
    }
    /* Guest -> her zaman Host'a gönderir; Host gerekirse hedefe/herkese iletir */
    if(targetPeerId&&targetPeerId!==hostId)packet.to=targetPeerId;
    return transport.sendTo(hostId,packet);
  }

  function send(channel,type,payload=null,targetPeerId=null){
    return sendRaw({ch:channel,t:type,d:payload},targetPeerId);
  }
  function sendMod(modId,type,payload=null,targetPeerId=null){
    return sendRaw({ch:'mod',m:modId,t:type,d:payload},targetPeerId);
  }

  function broadcastPeersList(){
    if(role!=='host'||status!=='online')return;
    const list=[...peers.values()];
    transport.broadcast({ch:'sys',t:'peers',d:list,from:myId,ts:Date.now()});
    syncNetUI();
    emit('peers',list);
  }

  function appendChat(entry){
    chatHistory.push(entry);
    if(chatHistory.length>120)chatHistory.shift();
    const dlg=$('onlineDlg');
    if(!dlg||!dlg.open){
      if(!entry.sys&&entry.from!==myId){
        unreadChat++;
        showChatToast(`${entry.name}: ${entry.text}`);
      }
    }
    renderChatLog();
    syncNetUI();
    emit('chat',entry);
  }

  function showChatToast(text){
    const st=$('status');
    if(st)st.textContent='💬 '+text;
  }

  function handleIncoming(fromPid,msg){
    if(!msg||typeof msg!=='object')return;
    const sender=msg.from||fromPid;

    /* ─── Sistem mesajları ─── */
    if(msg.ch==='sys'){
      if(msg.t==='hello'&&role==='host'){
        const info={
          id:fromPid,
          name:String(msg.d?.name||'Misafir').slice(0,24),
          color:String(msg.d?.color||DEFAULT_COLORS[1]),
          isHost:false,
          mode:String(msg.d?.mode||'story'),
          ping:0
        };
        peers.set(fromPid,info);
        const offer=getActiveModOffer();
        transport.sendTo(fromPid,{
          ch:'sys',t:'welcome',from:myId,ts:Date.now(),
          d:{
            roomCode,yourId:fromPid,hostId:myId,
            peers:[...peers.values()],
            hostMode:typeof mode!=='undefined'?mode:'story',
            worldBundle:captureWorldBundle(),
            modOffer:offer?{id:offer.id,name:offer.name,icon:offer.icon,version:offer.version}:null
          }
        });
        appendChat({sys:true,text:`${info.name} odaya katıldı.`,ts:Date.now()});
        broadcastPeersList();
        emit('peerJoin',info);
        return;
      }
      if(msg.t==='welcome'&&role==='guest'){
        myId=msg.d?.yourId||myId;
        hostId=msg.d?.hostId||fromPid;
        peers.clear();
        (msg.d?.peers||[]).forEach(p=>peers.set(p.id,p));
        if(msg.d?.worldBundle){
          applyWorldBundle(msg.d.worldBundle);
        }
        appendChat({sys:true,text:`${roomCode} odasına bağlandın! Host haritası senkronize edildi.`,ts:Date.now()});
        syncNetUI();
        emit('state',getState());
        emit('peers',[...peers.values()]);
        return;
      }
      if(msg.t==='peers'&&role==='guest'){
        peers.clear();
        (msg.d||[]).forEach(p=>peers.set(p.id,p));
        syncNetUI();
        emit('peers',[...peers.values()]);
        return;
      }
      if(msg.t==='worldSync'&&role==='guest'){
        if(msg.d&&applyWorldBundle(msg.d)){
          appendChat({sys:true,text:'🗺 Host güncel haritayı paylaştı ve yüklendi.',ts:Date.now()});
        }
        return;
      }
      if(msg.t==='modOffer'&&role==='guest'){
        if(msg.d&&msg.d.code){
          pendingModOffer=msg.d;
          appendChat({sys:true,text:`🧩 Host "${msg.d.icon||''} ${msg.d.name}" harici modunu paylaştı.`,ts:Date.now()});
          syncNetUI();
          emit('modOffer',msg.d);
        }
        return;
      }
      if(msg.t==='modeChange'){
        const p=peers.get(fromPid);
        if(p){p.mode=String(msg.d||'story');if(role==='host')broadcastPeersList();else syncNetUI()}
        return;
      }
      if(msg.t==='ping'){
        transport.sendTo(fromPid,{ch:'sys',t:'pong',d:msg.d,from:myId,ts:Date.now()});
        return;
      }
      if(msg.t==='pong'&&role==='guest'){
        const rtt=Math.max(1,Date.now()-(msg.d||Date.now()));
        const me=peers.get(myId);
        if(me)me.ping=rtt;
        transport.sendTo(hostId,{ch:'sys',t:'pingReport',d:rtt,from:myId,ts:Date.now()});
        syncNetUI();
        return;
      }
      if(msg.t==='pingReport'&&role==='host'){
        const p=peers.get(fromPid);
        if(p){p.ping=Number(msg.d)||0;syncNetUI()}
        return;
      }
      return;
    }

    /* ─── Sohbet mesajı ─── */
    if(msg.ch==='chat'&&msg.t==='msg'){
      const p=peers.get(sender);
      const entry={
        from:sender,
        name:p?.name||msg.d?.name||'Oyuncu',
        color:p?.color||msg.d?.color||'#2d68c4',
        text:String(msg.d?.text||'').slice(0,300),
        ts:msg.ts||Date.now()
      };
      if(!entry.text)return;
      if(role==='host')transport.broadcast({ch:'chat',t:'msg',d:entry,from:sender,ts:entry.ts},fromPid);
      appendChat(entry);
      return;
    }

    /* ─── Host rölesi (Misafir -> diğer Misafirlere) ─── */
    if(role==='host'){
      if(msg.to&&msg.to!==myId){
        transport.sendTo(msg.to,{...msg,from:sender});
        return;
      }
      if(!msg.to&&msg.relay!==false){
        transport.broadcast({...msg,from:sender},fromPid);
      }
    }

    /* ─── Harici Mod mesajı ─── */
    if(msg.ch==='mod'&&msg.m){
      dispatchModMsg(msg.m,msg.t,msg.d,sender);
      emit(`mod:${msg.m}:${msg.t}`,msg.d,sender);
      return;
    }

    /* ─── Çekirdek kanallar (map / game / story / custom) ─── */
    if(msg.ch){
      emit(`${msg.ch}:${msg.t}`,msg.d,sender);
      emit(`${msg.ch}:*`,msg.t,msg.d,sender);
    }
  }

  function startPingLoop(){
    stopPingLoop();
    if(role!=='guest'||typeof setInterval!=='function')return;
    pingTimer=setInterval(()=>{
      if(status==='online'&&transport&&hostId){
        transport.sendTo(hostId,{ch:'sys',t:'ping',d:Date.now(),from:myId,ts:Date.now()});
      }
    },5000);
  }
  function stopPingLoop(){if(pingTimer&&typeof clearInterval==='function'){clearInterval(pingTimer);pingTimer=0}}

  function startRoomHeartbeat(){
    stopRoomHeartbeat();
    if(role!=='host'||!roomCode||typeof HaritaVault==='undefined'||!HaritaVault.roomHeartbeat)return;
    if(typeof setInterval!=='function')return;
    hbTimer=setInterval(()=>{
      if(status==='online'&&role==='host'&&roomCode){
        HaritaVault.roomHeartbeat(roomCode,true).catch(()=>{});
      }
    },15000);
  }
  function stopRoomHeartbeat(){if(hbTimer&&typeof clearInterval==='function'){clearInterval(hbTimer);hbTimer=0}}

  async function refreshMyRoomsUI(){
    const host=$('netMyRoomsList');if(!host)return;
    host.textContent='';
    const loggedIn=typeof HaritaAuth!=='undefined'&&HaritaAuth.isLoggedIn();
    if(!loggedIn){
      const row=document.createElement('div');
      row.style.display='flex';row.style.alignItems='center';row.style.gap='8px';row.style.flexWrap='wrap';
      const tx=document.createElement('span');tx.className='mute';tx.style.fontSize='12px';tx.style.flex='1';
      tx.textContent='Kayıtlı odalarını görmek ve kodsuz direkt katılmak için profiline giriş yap.';
      const btn=document.createElement('button');btn.type='button';btn.className='on';btn.style.fontSize='12px';btn.textContent='👤 Giriş Yap';
      btn.onclick=()=>{if($('onlineDlg')?.open)$('onlineDlg').close();HaritaAuth.openDialog('login')};
      row.append(tx,btn);host.appendChild(row);
      return;
    }
    if(typeof HaritaVault==='undefined'||!HaritaVault.listRooms)return;
    try{
      const rooms=await HaritaVault.listRooms();
      if(!rooms.length){
        const emp=document.createElement('div');emp.className='mute';emp.style.fontSize='12px';
        emp.textContent='Henüz kayıtlı odan yok. Yeni oda kur veya bir odaya katıl — otomatik buraya eklenir!';
        host.appendChild(emp);
        return;
      }
      rooms.forEach(r=>{
        const row=document.createElement('div');
        row.className='netRoomRow'+(r.isActive?' live':'');
        const meta=document.createElement('div');meta.className='netRoomRowMeta';
        const title=document.createElement('b');
        title.textContent=`${r.isActive?'🟢':'⚪'} ${r.name}`;
        const sub=document.createElement('small');sub.className='mute';
        sub.textContent=`Kod: ${r.code} · 👥 ${(r.members||[]).length} üye · ${r.isOwner?'👑 Sahip':'Üye'}${r.isActive?` · Aktif (@${r.hostUser||r.owner})`:' · Kapalı'}`;
        meta.append(title,sub);

        const acts=document.createElement('div');acts.className='netRoomRowActs';
        if(r.isActive){
          if(r.isOwner){
            const openB=document.createElement('button');openB.type='button';openB.className='on';openB.textContent='🏠 Odayı Devral';
            openB.onclick=()=>hostRoom(r.code,r.name);
            acts.appendChild(openB);
          }else{
            const joinB=document.createElement('button');joinB.type='button';joinB.className='on';joinB.textContent='🚪 Direkt Katıl';
            joinB.onclick=()=>joinRoom(r.code,r.name);
            acts.appendChild(joinB);
          }
        }else{
          const openB=document.createElement('button');openB.type='button';openB.className='on';openB.textContent='🏠 Odayı Aç';
          openB.onclick=()=>hostRoom(r.code,r.name);
          acts.appendChild(openB);
        }
        if(r.isOwner){
          const delB=document.createElement('button');delB.type='button';delB.className='bad';delB.textContent='✕';delB.title='Odayı kalıcı olarak sil';
          delB.onclick=async()=>{
            if(typeof confirm==='function'&&!confirm(`"${r.name}" (${r.code}) odasını kalıcı olarak silmek istiyor musun?`))return;
            await HaritaVault.deleteRoom(r.code);refreshMyRoomsUI();
          };
          acts.appendChild(delB);
        }else{
          const lvB=document.createElement('button');lvB.type='button';lvB.textContent='Üyelikten Çık';lvB.title='Bu odanın üye listesinden ayrıl';
          lvB.onclick=async()=>{
            if(typeof confirm==='function'&&!confirm(`"${r.name}" (${r.code}) odasının üye listesinden çıkmak istiyor musun?`))return;
            const u=HaritaAuth.getUser();if(u){await HaritaVault.removeRoomMember(r.code,u.username);refreshMyRoomsUI()}
          };
          acts.appendChild(lvB);
        }
        row.append(meta,acts);
        host.appendChild(row);
      });
    }catch(e){
      const err=document.createElement('div');err.className='mute';err.style.fontSize='12px';
      err.textContent='Odalar yüklenemedi.';host.appendChild(err);
    }
  }

  function renderRoomMembersUI(){
    const box=$('netMemberBox'),chips=$('netMemberChips');
    if(!box||!chips)return;
    const loggedIn=typeof HaritaAuth!=='undefined'&&HaritaAuth.isLoggedIn();
    box.hidden=!loggedIn||status!=='online'||!currentRoomMeta;
    if(box.hidden)return;
    const isOwner=!!currentRoomMeta.isOwner;
    if($('netAddMemberInput'))$('netAddMemberInput').hidden=!isOwner;
    if($('netAddMemberBtn'))$('netAddMemberBtn').hidden=!isOwner;
    chips.textContent='';
    (currentRoomMeta.members||[]).forEach(uname=>{
      const sp=document.createElement('span');sp.className='profChip';
      sp.style.border='1px solid var(--line)';sp.style.background='var(--panel)';
      sp.textContent='@'+uname+(uname===currentRoomMeta.owner?' 👑':'');
      if(isOwner&&uname!==currentRoomMeta.owner){
        const xb=document.createElement('button');xb.type='button';xb.textContent='✕';xb.style.padding='0 4px';xb.style.fontSize='11px';xb.style.marginLeft='4px';
        xb.onclick=async()=>{
          try{
            const updated=await HaritaVault.removeRoomMember(roomCode,uname);
            if(updated){currentRoomMeta=updated;renderRoomMembersUI()}
          }catch(e){setLobbyNotice(e?.message||String(e),true)}
        };
        sp.appendChild(xb);
      }
      chips.appendChild(sp);
    });
  }

  function saveActiveRoomSession(code,name,r){
    try{
      if(typeof sessionStorage!=='undefined'){
        if(code)sessionStorage.setItem(ACTIVE_ROOM_KEY,JSON.stringify({code,name:name||'',role:r||'guest'}));
        else sessionStorage.removeItem(ACTIVE_ROOM_KEY);
      }
    }catch(_){}
  }
  function loadActiveRoomSession(){
    try{
      if(typeof sessionStorage==='undefined')return null;
      const raw=sessionStorage.getItem(ACTIVE_ROOM_KEY);
      return raw?JSON.parse(raw):null;
    }catch(_){return null}
  }

  /* ─── Oda Kur / Katıl / Ayrıl ─── */
  async function hostRoom(customCode='',customName=''){
    leaveRoom(true,false);
    const code=cleanRoomCode(customCode)||genRoomCode();
    const rName=String(customName||'').trim().slice(0,40)||('Oda '+code);
    status='connecting';role='host';roomCode=code;roomName=rName;currentRoomMeta=null;pendingModOffer=null;
    syncNetUI();
    try{
      transport=makeTransport();
      const id=await transport.host(code,{
        onPeerOpen:()=>{},
        onData:(pid,msg)=>handleIncoming(pid,msg),
        onPeerClose:pid=>{
          const left=peers.get(pid);
          if(left){
            peers.delete(pid);
            appendChat({sys:true,text:`${left.name} odadan ayrıldı.`,ts:Date.now()});
            broadcastPeersList();
            emit('peerLeave',left);
          }
        },
        onError:err=>{
          appendChat({sys:true,text:`⚠ Bağlantı uyarısı: ${err?.message||err}`,ts:Date.now()});
        }
      });
      myId=id;hostId=id;status='online';
      saveActiveRoomSession(roomCode,roomName,'host');
      peers.clear();
      peers.set(myId,{
        id:myId,name:profile.name,color:profile.color,isHost:true,
        mode:typeof mode!=='undefined'?mode:'story',ping:0
      });
      if(typeof HaritaAuth!=='undefined'&&HaritaAuth.isLoggedIn()&&typeof HaritaVault!=='undefined'&&HaritaVault.upsertRoom){
        try{
          currentRoomMeta=await HaritaVault.upsertRoom(roomCode,roomName);
          if(currentRoomMeta?.name){roomName=currentRoomMeta.name;saveActiveRoomSession(roomCode,roomName,'host')}
          startRoomHeartbeat();
        }catch(_){}
      }
      appendChat({sys:true,text:`🏠 "${roomName}" odası kuruldu! Oda Kodu: ${roomCode}`,ts:Date.now()});
      syncNetUI();
      emit('state',getState());
      return roomCode;
    }catch(err){
      leaveRoom(true,false);
      const msg=err?.type==='unavailable-id'?'Bu oda kodu kullanımda — tekrar dene.':(err?.message||String(err));
      setLobbyNotice('Oda kurulamadı: '+msg,true);
      return null;
    }
  }

  async function joinRoom(rawCode,knownName=''){
    const code=cleanRoomCode(rawCode);
    if(code.length<4){setLobbyNotice('Lütfen geçerli bir oda kodu girin.',true);return false}
    leaveRoom(true,false);
    status='connecting';role='guest';roomCode=code;roomName=knownName||('Oda '+code);currentRoomMeta=null;pendingModOffer=null;
    setLobbyNotice(`⏳ "${roomName}" (${code}) odasına bağlanılıyor…`);
    syncNetUI();
    try{
      transport=makeTransport();
      const res=await transport.join(code,{
        onPeerOpen:()=>{},
        onData:(pid,msg)=>handleIncoming(pid,msg),
        onPeerClose:()=>{
          if(status==='online'){
            appendChat({sys:true,text:'⚠ Oda sahibi bağlantıyı kapattı.',ts:Date.now()});
            leaveRoom(false,false);
          }
        },
        onError:err=>{
          appendChat({sys:true,text:`⚠ Bağlantı hatası: ${err?.message||err}`,ts:Date.now()});
        }
      });
      myId=res.myId;hostId=res.hostId;status='online';
      saveActiveRoomSession(roomCode,roomName,'guest');
      peers.clear();
      peers.set(myId,{
        id:myId,name:profile.name,color:profile.color,isHost:false,
        mode:typeof mode!=='undefined'?mode:'story',ping:0
      });
      /* Giriş yapmış kullanıcı katıldığı odaya otomatik üye olarak kaydedilir -> bir dahaki sefere kodsuz girer */
      if(typeof HaritaAuth!=='undefined'&&HaritaAuth.isLoggedIn()&&typeof HaritaVault!=='undefined'&&HaritaVault.addRoomMember){
        try{
          const u=HaritaAuth.getUser();
          currentRoomMeta=await HaritaVault.addRoomMember(roomCode,u.username);
          if(currentRoomMeta?.name){roomName=currentRoomMeta.name;saveActiveRoomSession(roomCode,roomName,'guest')}
        }catch(_){}
      }
      transport.sendTo(hostId,{
        ch:'sys',t:'hello',from:myId,ts:Date.now(),
        d:{name:profile.name,color:profile.color,mode:typeof mode!=='undefined'?mode:'story'}
      });
      startPingLoop();
      setLobbyNotice('');
      syncNetUI();
      emit('state',getState());
      return true;
    }catch(err){
      leaveRoom(true,false);
      setLobbyNotice('Odaya katılınamadı: '+(err?.message||err),true);
      return false;
    }
  }

  function leaveRoom(silent=false,clearSaved=true){
    const wasOnline=status!=='offline';
    const prevCode=roomCode,prevRole=role;
    stopPingLoop();stopRoomHeartbeat();
    if(clearSaved)saveActiveRoomSession('');
    if(clearSaved&&prevRole==='host'&&prevCode&&typeof HaritaVault!=='undefined'&&HaritaVault.roomHeartbeat){
      HaritaVault.roomHeartbeat(prevCode,false).catch(()=>{});
    }
    if(transport){try{transport.close()}catch(e){}}
    transport=null;
    status='offline';role='';roomCode='';roomName='';currentRoomMeta=null;myId='';hostId='';
    pendingModOffer=null;unreadChat=0;
    peers.clear();
    if(!silent&&wasOnline){
      appendChat({sys:true,text:'Odadan ayrıldın.',ts:Date.now()});
      if($('status'))$('status').textContent='Online odadan ayrıldın';
    }
    syncNetUI();
    if($('onlineDlg')?.open)refreshMyRoomsUI();
    if(wasOnline)emit('state',getState());
  }

  function sendChat(text){
    const clean=String(text||'').trim().slice(0,300);
    if(!clean||status!=='online')return false;
    const entry={from:myId,name:profile.name,color:profile.color,text:clean,ts:Date.now()};
    sendRaw({ch:'chat',t:'msg',d:entry});
    appendChat(entry);
    return true;
  }

  function syncWorldToGuests(){
    if(role!=='host'||status!=='online')return false;
    const bundle=captureWorldBundle();
    if(!bundle)return false;
    transport.broadcast({ch:'sys',t:'worldSync',d:bundle,from:myId,ts:Date.now()});
    appendChat({sys:true,text:'🗺 Güncel harita odadaki herkese gönderildi.',ts:Date.now()});
    return true;
  }

  function shareActiveModToGuests(){
    if(role!=='host'||status!=='online')return false;
    const offer=getActiveModOffer();
    if(!offer){setLobbyNotice('Paylaşmak için önce Mod sekmesinden bir harici mod yükle.',true);return false}
    transport.broadcast({ch:'sys',t:'modOffer',d:offer,from:myId,ts:Date.now()});
    appendChat({sys:true,text:`🧩 "${offer.icon} ${offer.name}" modu odadakilerle paylaşıldı.`,ts:Date.now()});
    return true;
  }

  function acceptModOffer(){
    if(!pendingModOffer||!pendingModOffer.code||typeof HaritaMods==='undefined')return false;
    const offer=pendingModOffer;
    pendingModOffer=null;
    const def=HaritaMods.loadFromCode(offer.code,offer.source||offer.id+'.js',true);
    if(def){
      if(typeof setMode==='function')setMode('mod');
      appendChat({sys:true,text:`✓ "${offer.icon||''} ${offer.name}" modu yüklendi!`,ts:Date.now()});
    }
    syncNetUI();
    return !!def;
  }

  function notifyModeChange(nextMode){
    const me=peers.get(myId);
    if(me)me.mode=nextMode;
    if(status==='online'){
      sendRaw({ch:'sys',t:'modeChange',d:nextMode});
      if(role==='host')broadcastPeersList();
      else syncNetUI();
    }
  }

  function getState(){
    return {
      status,role,roomCode,myId,hostId,
      isOnline:status==='online',
      isHost:status==='online'&&role==='host',
      peers:[...peers.values()]
    };
  }

  /* ─── UI Senkronizasyonu ─── */
  function setLobbyNotice(text,isErr=false){
    const el=$('netNotice');if(!el)return;
    el.textContent=text||'';
    el.hidden=!text;
    el.classList.toggle('err',!!isErr);
  }

  function renderChatLog(){
    const host=$('netChatLog');if(!host)return;
    host.textContent='';
    chatHistory.forEach(m=>{
      const row=document.createElement('div');
      row.className=m.sys?'netMsg sys':'netMsg';
      if(m.sys){
        row.textContent=m.text;
      }else{
        const b=document.createElement('b');
        b.textContent=m.name+': ';
        b.style.color=m.color||'var(--acc)';
        const sp=document.createElement('span');
        sp.textContent=m.text;
        row.append(b,sp);
      }
      host.appendChild(row);
    });
    host.scrollTop=host.scrollHeight;
  }

  function syncNetUI(){
    const btn=$('onlineBtn');
    if(btn){
      btn.classList.toggle('on',status==='online');
      if(status==='online'){
        const badge=unreadChat>0?` · 💬${unreadChat}`:'';
        btn.textContent=`🟢 ${roomCode} (${peers.size})${badge}`;
      }else if(status==='connecting'){
        btn.textContent='⏳ Bağlanıyor…';
      }else{
        btn.textContent='🌐 Online';
      }
    }
    const offBox=$('netOfflineBox'),onBox=$('netOnlineBox');
    if(offBox)offBox.hidden=status==='online';
    if(onBox)onBox.hidden=status!=='online';
    if($('netHostBtn'))$('netHostBtn').disabled=status==='connecting';
    if($('netJoinBtn'))$('netJoinBtn').disabled=status==='connecting';
    if($('netLeaveBtn'))$('netLeaveBtn').hidden=status==='offline';
    if($('netRoomCodeText'))$('netRoomCodeText').textContent=roomCode||'—';
    if($('netRoomNameTitle'))$('netRoomNameTitle').textContent=roomName?`${roomName} · Oda Kodu`:'Oda Kodu';
    if($('netRoleBadge'))$('netRoleBadge').textContent=role==='host'?'👑 Oda Sahibi (Host)':'👤 Misafir';
    if($('netHostTools'))$('netHostTools').hidden=role!=='host';
    renderRoomMembersUI();

    const offerEl=$('netModOffer');
    if(offerEl){
      offerEl.hidden=!pendingModOffer;
      if(pendingModOffer&&$('netModOfferText')){
        $('netModOfferText').textContent=`Host "${pendingModOffer.icon||'🧩'} ${pendingModOffer.name}" harici modunu paylaştı.`;
      }
    }

    const listEl=$('netPeerList');
    if(listEl){
      listEl.textContent='';
      const MODE_TR={map:'Harita',story:'Hikâye',game:'Oyun',mod:'Mod',png:'PNG'};
      peers.forEach(p=>{
        const row=document.createElement('div');
        row.className='netPeerRow';
        const dot=document.createElement('i');
        dot.className='netDot';
        dot.style.background=p.color||'#2d68c4';
        const nm=document.createElement('span');
        nm.className='netPeerName';
        nm.textContent=p.name+(p.id===myId?' (Sen)':'');
        const meta=document.createElement('span');
        meta.className='mute';
        meta.style.fontSize='11.5px';
        meta.textContent=`${p.isHost?'👑 Host':'Oyuncu'} · ${MODE_TR[p.mode]||p.mode}${p.ping?` · ${p.ping}ms`:''}`;
        row.append(dot,nm,meta);
        listEl.appendChild(row);
      });
    }
  }

  function openLobby(){
    const dlg=$('onlineDlg');if(!dlg)return;
    unreadChat=0;
    if($('netNameInput'))$('netNameInput').value=profile.name;
    if($('netColorInput'))$('netColorInput').value=profile.color;
    setLobbyNotice('');
    renderChatLog();
    syncNetUI();
    if(status!=='online')refreshMyRoomsUI();
    if(!dlg.open)dlg.showModal();
  }

  function inviteUrl(){
    try{
      const u=new URL(location.href);
      u.searchParams.set('oda',roomCode);
      return u.toString();
    }catch(e){return roomCode}
  }

  /* ─── UI Olayları ─── */
  function wireUI(){
    if($('onlineBtn'))$('onlineBtn').onclick=openLobby;
    if($('netShut'))$('netShut').onclick=()=>$('onlineDlg')?.close();
    if($('netNameInput'))$('netNameInput').oninput=()=>{
      const v=$('netNameInput').value.trim().slice(0,24);
      if(v){profile.name=v;saveProfile()}
    };
    if($('netColorInput'))$('netColorInput').oninput=()=>{
      profile.color=$('netColorInput').value;saveProfile();
    };
    if($('netHostBtn'))$('netHostBtn').onclick=()=>{
      setLobbyNotice('');
      if($('netNameInput')?.value.trim()){profile.name=$('netNameInput').value.trim().slice(0,24);saveProfile()}
      hostRoom('',$('netRoomNameInput')?.value||'');
    };
    if($('netRefreshRoomsBtn'))$('netRefreshRoomsBtn').onclick=()=>refreshMyRoomsUI();
    if($('netAddMemberBtn'))$('netAddMemberBtn').onclick=async()=>{
      const inp=$('netAddMemberInput');
      const uname=inp?.value.trim()||'';
      if(!uname||!roomCode||typeof HaritaVault==='undefined'||!HaritaVault.addRoomMember)return;
      setLobbyNotice('');
      try{
        const updated=await HaritaVault.addRoomMember(roomCode,uname);
        if(updated){
          currentRoomMeta=updated;
          renderRoomMembersUI();
          if(inp)inp.value='';
          setLobbyNotice(`✓ "@${uname.toLowerCase()}" bu odaya üye eklendi — artık kodsuz direkt katılabilir!`);
        }
      }catch(e){setLobbyNotice(e?.message||String(e),true)}
    };
    if($('netAddMemberInput'))$('netAddMemberInput').onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();$('netAddMemberBtn')?.click()}
    };
    if($('netJoinBtn'))$('netJoinBtn').onclick=()=>{
      setLobbyNotice('');
      if($('netNameInput')?.value.trim()){profile.name=$('netNameInput').value.trim().slice(0,24);saveProfile()}
      joinRoom($('netCodeInput')?.value||'');
    };
    if($('netCodeInput'))$('netCodeInput').onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();$('netJoinBtn')?.click()}
    };
    if($('netCopyCodeBtn'))$('netCopyCodeBtn').onclick=()=>{
      try{navigator.clipboard?.writeText(roomCode);setLobbyNotice(`Oda kodu kopyalandı: ${roomCode}`)}catch(e){}
    };
    if($('netCopyLinkBtn'))$('netCopyLinkBtn').onclick=()=>{
      const url=inviteUrl();
      try{navigator.clipboard?.writeText(url);setLobbyNotice('Davet bağlantısı kopyalandı!')}catch(e){}
    };
    if($('netSyncWorldBtn'))$('netSyncWorldBtn').onclick=()=>syncWorldToGuests();
    if($('netShareModBtn'))$('netShareModBtn').onclick=()=>shareActiveModToGuests();
    if($('netAcceptModBtn'))$('netAcceptModBtn').onclick=()=>acceptModOffer();
    if($('netDismissModBtn'))$('netDismissModBtn').onclick=()=>{pendingModOffer=null;syncNetUI()};
    if($('netLeaveBtn'))$('netLeaveBtn').onclick=()=>leaveRoom(false);
    if($('netChatSend'))$('netChatSend').onclick=()=>{
      const inp=$('netChatInput');
      if(inp&&sendChat(inp.value))inp.value='';
    };
    if($('netChatInput'))$('netChatInput').onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();$('netChatSend')?.click()}
    };

    /* Sayfa yenilenirken PeerJS ID'sini anında serbest bırak ki F5 sonrası otomatik yeniden bağlanma hemen tutsun */
    addEventListener('pagehide',()=>{
      if(transport){try{transport.close()}catch(_){}}
    });

    /* URL'de ?oda=ABC123 varsa lobi kutusuna otomatik doldur; yoksa yenileme öncesi odaya otomatik yeniden bağlan */
    let hasUrlRoom=false;
    try{
      const q=new URLSearchParams(location.search||'');
      const code=cleanRoomCode(q.get('oda')||'');
      if(code.length>=4){
        hasUrlRoom=true;
        if($('netCodeInput'))$('netCodeInput').value=code;
        setTimeout(()=>{
          openLobby();
          setLobbyNotice(`Davet linkinden oda kodu alındı (${code}) — "Katıl"a bas!`);
        },450);
      }
    }catch(e){}

    if(!hasUrlRoom){
      const prev=loadActiveRoomSession();
      if(prev&&prev.code){
        const tryReconnect=async(attempt=0)=>{
          if(status==='online')return;
          if($('status'))$('status').textContent=`🔄 "${prev.name||prev.code}" odasına yeniden bağlanılıyor…`;
          const ok=prev.role==='host'
            ?!!(await hostRoom(prev.code,prev.name))
            :!!(await joinRoom(prev.code,prev.name));
          if(!ok&&attempt<2){
            setTimeout(()=>tryReconnect(attempt+1),1600);
          }
        };
        setTimeout(()=>tryReconnect(0),700);
      }
    }
  }

  /* Auth oturumu sonradan açılınca oda listesini ve aktif oda kaydını otomatik güncelle */
  function bindAuthSync(){
    if(typeof HaritaAuth==='undefined'||!HaritaAuth.onChange)return;
    HaritaAuth.onChange(async user=>{
      if($('onlineDlg')?.open&&status!=='online')refreshMyRoomsUI();
      if(user&&status==='online'&&roomCode&&typeof HaritaVault!=='undefined'){
        try{
          if(role==='host'&&HaritaVault.upsertRoom){
            currentRoomMeta=await HaritaVault.upsertRoom(roomCode,roomName);
            startRoomHeartbeat();
          }else if(role==='guest'&&HaritaVault.addRoomMember){
            currentRoomMeta=await HaritaVault.addRoomMember(roomCode,user.username);
          }
          renderRoomMembersUI();
        }catch(_){}
      }
    });
  }
  setTimeout(bindAuthSync,0);

  /* ─── Genel API ─── */
  window.HaritaNet={
    getState,
    isOnline:()=>status==='online',
    isHost:()=>status==='online'&&role==='host',
    getRoomCode:()=>roomCode,
    getMyId:()=>myId,
    getHostId:()=>hostId,
    getPeers:()=>[...peers.values()],
    getProfile:()=>({...profile}),
    setProfile(p){if(p?.name)profile.name=String(p.name).slice(0,24);if(p?.color)profile.color=String(p.color);saveProfile()},
    hostRoom,
    joinRoom,
    leaveRoom,
    send,
    sendMod,
    sendChat,
    syncWorldToGuests,
    shareActiveModToGuests,
    acceptModOffer,
    notifyModeChange,
    on,
    onMod,
    clearModListeners,
    openLobby,
    setTransportFactory(fn){customTransportFactory=typeof fn==='function'?fn:null},
    createModApi(modId){
      return {
        isOnline:()=>status==='online',
        isHost:()=>status==='online'&&role==='host',
        roomCode:()=>roomCode,
        myId:()=>myId,
        hostId:()=>hostId,
        peers:()=>[...peers.values()],
        send:(type,payload,targetPeerId)=>sendMod(modId,type,payload,targetPeerId),
        on:(type,fn)=>onMod(modId,type,fn),
        onState:fn=>on('state',fn),
        onPeers:fn=>on('peers',fn),
        openLobby
      };
    }
  };

  wireUI();
  syncNetUI();
})();
