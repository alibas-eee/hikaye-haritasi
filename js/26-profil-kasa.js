/* Hikâye Haritası — Hibrit Kullanıcı Profili ve Kişisel Kayıt Alanı (HaritaAuth + HaritaVault)
   Varsayılan olarak tarayıcı içi güvenli yerel kasa (IndexedDB + localStorage fallback, SHA-256 tuzlu şifre) kullanır.
   İleride bulut (Supabase / Firebase / REST) bağlantısı için HaritaVault.setProvider(cloudProvider) arayüzü hazırdır. */
(function(){
  const SESSION_KEY='harita_auth_session_v1';
  const SRV_TOKEN_KEY='harita_srv_token_v1';
  const SRV_URL_KEY='harita_srv_url_v1';
  const LS_USERS_KEY='harita_vault_users_v1';
  const LS_ITEMS_KEY='harita_vault_items_v1';
  const LS_AUTO_KEY='harita_vault_auto_v1';
  const LS_ROOMS_KEY='harita_vault_rooms_v1';
  const IDB_NAME='harita_user_vault_v1';
  const IDB_VER=1;

  const KIND_META={
    hikaye:{icon:'📦',label:'Hikâye',ext:'.hikaye.json'},
    harita:{icon:'🗺',label:'Harita',ext:'.harita.json'},
    olay:{icon:'📅',label:'Olay Haritası',ext:'.olay.json'},
    mod:{icon:'🧩',label:'Mod',ext:'.js'}
  };

  let currentUser=null;
  let activeTab='all';
  let authMode='login'; /* 'login' | 'register' | 'forgot' | 'reset' */
  let pendingResetToken='';
  let cachedItems=[];
  let autosaveTimer=0;
  const authListeners=new Set();
  const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const cleanEmail=raw=>String(raw||'').trim().toLowerCase().slice(0,120);
  const isValidEmail=raw=>EMAIL_RE.test(cleanEmail(raw));

  /* ─── Salt + SHA-256 Şifre Özetleme (WebCrypto + Saf JS Yedek) ─── */
  function pureSha256(str){
    const utf8=unescape(encodeURIComponent(str));
    const K=[
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bytes=[];
    for(let i=0;i<utf8.length;i++)bytes.push(utf8.charCodeAt(i));
    const bitLen=bytes.length*8;
    bytes.push(0x80);
    while((bytes.length%64)!==56)bytes.push(0);
    const hi=Math.floor(bitLen/0x100000000),lo=bitLen>>>0;
    bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
    const w=new Array(64);
    const rotr=(x,n)=>(x>>>n)|(x<<(32-n));
    for(let i=0;i<bytes.length;i+=64){
      for(let j=0;j<16;j++)w[j]=(bytes[i+j*4]<<24)|(bytes[i+j*4+1]<<16)|(bytes[i+j*4+2]<<8)|bytes[i+j*4+3];
      for(let j=16;j<64;j++){
        const s0=rotr(w[j-15],7)^rotr(w[j-15],18)^(w[j-15]>>>3);
        const s1=rotr(w[j-2],17)^rotr(w[j-2],19)^(w[j-2]>>>10);
        w[j]=(w[j-16]+s0+w[j-7]+s1)>>>0;
      }
      let [a,b,c,d,e,f,g,h]=H;
      for(let j=0;j<64;j++){
        const S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
        const ch=(e&f)^(~e&g);
        const t1=(h+S1+ch+K[j]+w[j])>>>0;
        const S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
        const maj=(a&b)^(a&c)^(b&c);
        const t2=(S0+maj)>>>0;
        h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
      }
      H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
      H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
    }
    return H.map(v=>v.toString(16).padStart(8,'0')).join('');
  }

  async function hashPassword(password,salt){
    const text=`harita-v1:${salt}:${password}`;
    try{
      if(typeof crypto!=='undefined'&&crypto.subtle&&typeof TextEncoder!=='undefined'){
        const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
        return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
      }
    }catch(e){}
    return pureSha256(text);
  }

  function makeSalt(){
    let s='';
    for(let i=0;i<16;i++)s+=Math.floor(Math.random()*16).toString(16);
    return s;
  }
  function cleanUsername(raw){
    return String(raw||'').trim().toLowerCase().replace(/[^a-z0-9_.-]/g,'').slice(0,24);
  }

  /* ─── Varsayılan Sağlayıcı: Yerel IndexedDB + localStorage Fallback ─── */
  function createLocalProvider(){
    let dbProm=null;

    function openDb(){
      if(dbProm)return dbProm;
      if(typeof indexedDB==='undefined'){dbProm=Promise.resolve(null);return dbProm}
      dbProm=new Promise(resolve=>{
        try{
          const req=indexedDB.open(IDB_NAME,IDB_VER);
          req.onupgradeneeded=()=>{
            const db=req.result;
            if(!db.objectStoreNames.contains('users'))db.createObjectStore('users',{keyPath:'username'});
            if(!db.objectStoreNames.contains('items')){
              const st=db.createObjectStore('items',{keyPath:'id'});
              st.createIndex('byUser','userId',{unique:false});
            }
            if(!db.objectStoreNames.contains('autosaves'))db.createObjectStore('autosaves',{keyPath:'userId'});
          };
          req.onsuccess=()=>resolve(req.result);
          req.onerror=()=>resolve(null);
        }catch(e){resolve(null)}
      });
      return dbProm;
    }

    function lsRead(key,fallback){
      try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch(e){return fallback}
    }
    function lsWrite(key,val){
      try{localStorage.setItem(key,JSON.stringify(val));return true}catch(e){return false}
    }

    async function idbAll(storeName){
      const db=await openDb();
      if(!db)return null;
      return new Promise(resolve=>{
        try{
          const tx=db.transaction(storeName,'readonly');
          const req=tx.objectStore(storeName).getAll();
          req.onsuccess=()=>resolve(req.result||[]);
          req.onerror=()=>resolve(null);
        }catch(e){resolve(null)}
      });
    }
    async function idbGet(storeName,key){
      const db=await openDb();
      if(!db)return undefined;
      return new Promise(resolve=>{
        try{
          const tx=db.transaction(storeName,'readonly');
          const req=tx.objectStore(storeName).get(key);
          req.onsuccess=()=>resolve(req.result||null);
          req.onerror=()=>resolve(undefined);
        }catch(e){resolve(undefined)}
      });
    }
    async function idbPut(storeName,val){
      const db=await openDb();
      if(!db)return false;
      return new Promise(resolve=>{
        try{
          const tx=db.transaction(storeName,'readwrite');
          tx.objectStore(storeName).put(val);
          tx.oncomplete=()=>resolve(true);
          tx.onerror=()=>resolve(false);
        }catch(e){resolve(false)}
      });
    }
    async function idbDel(storeName,key){
      const db=await openDb();
      if(!db)return false;
      return new Promise(resolve=>{
        try{
          const tx=db.transaction(storeName,'readwrite');
          tx.objectStore(storeName).delete(key);
          tx.oncomplete=()=>resolve(true);
          tx.onerror=()=>resolve(false);
        }catch(e){resolve(false)}
      });
    }

    function pubUser(rec){
      if(!rec)return null;
      return {id:rec.id,username:rec.username,email:rec.email||'',displayName:rec.displayName||rec.username,color:rec.color||'#2d68c4',createdAt:rec.createdAt||Date.now()};
    }

    return {
      name:'local-hybrid',
      label:'Yerel Kasa (Buluta Hazır)',
      async listPublicUsers(){
        const rows=await idbAll('users');
        if(rows)return rows.map(pubUser);
        const obj=lsRead(LS_USERS_KEY,{});
        return Object.values(obj).map(pubUser);
      },
      async register(rawUser,password,displayName,color,rawEmail=''){
        const username=cleanUsername(rawUser);
        const email=cleanEmail(rawEmail);
        if(username.length<3)throw new Error('Kullanıcı adı en az 3 karakter olmalı (harf, rakam, _, -).');
        if(!isValidEmail(email))throw new Error('Lütfen geçerli bir e-posta adresi girin (ör. ad@alan.com).');
        if(String(password||'').length<4)throw new Error('Şifre en az 4 karakter olmalı.');
        const existing=await this._findUser(username);
        if(existing)throw new Error(`"${username}" kullanıcı adı zaten kayıtlı.`);
        const allUsers=await this._allUsers();
        if(allUsers.some(u=>u&&cleanEmail(u.email)===email))throw new Error('Bu e-posta adresiyle zaten bir hesap kayıtlı.');
        const salt=makeSalt();
        const passHash=await hashPassword(password,salt);
        const rec={
          id:'u_'+username+'_'+Date.now().toString(36),
          username,email,
          displayName:String(displayName||username).trim().slice(0,24)||username,
          color:String(color||'#2d68c4'),
          salt,passHash,createdAt:Date.now()
        };
        const ok=await idbPut('users',rec);
        if(!ok){
          const all=lsRead(LS_USERS_KEY,{});all[username]=rec;lsWrite(LS_USERS_KEY,all);
        }
        const pub=pubUser(rec);
        lsWrite(SESSION_KEY,pub);
        return pub;
      },
      async _allUsers(){
        const rows=await idbAll('users');
        if(rows)return rows;
        return Object.values(lsRead(LS_USERS_KEY,{}));
      },
      async _findUser(username){
        const r=await idbGet('users',username);
        if(r!==undefined)return r;
        const all=lsRead(LS_USERS_KEY,{});
        return all[username]||null;
      },
      async login(rawUser,password){
        const raw=String(rawUser||'').trim().toLowerCase();
        if(!raw||!password)throw new Error('Kullanıcı adı/e-posta ve şifre gerekli.');
        let rec=await this._findUser(cleanUsername(raw));
        if(!rec&&isValidEmail(raw)){
          const all=await this._allUsers();
          rec=all.find(u=>u&&cleanEmail(u.email)===raw)||null;
        }
        if(!rec){
          const isHttp=typeof location!=='undefined'&&/^https?:$/i.test(location.protocol||'');
          throw new Error(isHttp?'Kullanıcı bulunamadı (sunucuya bağlanılamadı — bu telefonun yerel kasası kontrol edildi).':'Kullanıcı bulunamadı.');
        }
        const hash=await hashPassword(password,rec.salt);
        if(hash!==rec.passHash)throw new Error('Şifre hatalı.');
        const pub=pubUser(rec);
        lsWrite(SESSION_KEY,pub);
        return pub;
      },
      async requestReset(rawEmail){
        const email=cleanEmail(rawEmail);
        if(!isValidEmail(email))throw new Error('Lütfen geçerli bir e-posta adresi girin.');
        throw new Error('E-posta ile şifre sıfırlama bağlantısı göndermek için sunucu (node server.js) bağlantısı gerekir.');
      },
      async confirmReset(){
        throw new Error('Şifre sıfırlama için sunucu bağlantısı gerekir.');
      },
      async logout(){
        try{localStorage.removeItem(SESSION_KEY)}catch(e){}
      },
      async getSession(){
        const s=lsRead(SESSION_KEY,null);
        if(!s||!s.username)return null;
        const rec=await this._findUser(s.username);
        return rec?pubUser(rec):null;
      },
      async listItems(userId,kind='all'){
        let all=await idbAll('items');
        if(!all)all=Object.values(lsRead(LS_ITEMS_KEY,{}));
        return all
          .filter(it=>it&&it.userId===userId&&(kind==='all'||it.kind===kind))
          .map(({data,...meta})=>meta)
          .sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
      },
      async saveItem(userId,item){
        const now=Date.now();
        const id=item.id||('vi_'+now.toString(36)+'_'+Math.random().toString(36).slice(2,6));
        const rec={
          id,userId,
          kind:item.kind||'hikaye',
          name:String(item.name||'Adsız Kayıt').trim().slice(0,60)||'Adsız Kayıt',
          updatedAt:now,
          size:item.size||0,
          eventsCount:item.eventsCount||0,
          worldsCount:item.worldsCount||1,
          data:item.data
        };
        const ok=await idbPut('items',rec);
        if(!ok){
          const map=lsRead(LS_ITEMS_KEY,{});map[id]=rec;
          if(!lsWrite(LS_ITEMS_KEY,map))throw new Error('Tarayıcı depolama alanı dolu — bazı eski kayıtları sil veya dosyaya indir.');
        }
        const {data,...meta}=rec;
        return meta;
      },
      async getItem(userId,itemId){
        let rec=await idbGet('items',itemId);
        if(rec===undefined){
          const map=lsRead(LS_ITEMS_KEY,{});rec=map[itemId]||null;
        }
        if(!rec||rec.userId!==userId)return null;
        return rec;
      },
      async deleteItem(userId,itemId){
        const rec=await this.getItem(userId,itemId);
        if(!rec)return false;
        const ok=await idbDel('items',itemId);
        if(!ok){
          const map=lsRead(LS_ITEMS_KEY,{});delete map[itemId];lsWrite(LS_ITEMS_KEY,map);
        }
        return true;
      },
      async saveAutosave(userId,bundle){
        const rec={userId,updatedAt:Date.now(),data:bundle};
        const ok=await idbPut('autosaves',rec);
        if(!ok){
          const map=lsRead(LS_AUTO_KEY,{});map[userId]=rec;lsWrite(LS_AUTO_KEY,map);
        }
        return true;
      },
      async loadAutosave(userId){
        let rec=await idbGet('autosaves',userId);
        if(rec===undefined){
          const map=lsRead(LS_AUTO_KEY,{});rec=map[userId]||null;
        }
        return rec?rec.data:null;
      },
      async listRooms(username){
        const all=lsRead(LS_ROOMS_KEY,{});
        const now=Date.now();
        return Object.values(all)
          .filter(r=>r&&(r.owner===username||(r.members||[]).includes(username)))
          .map(r=>({...r,isOwner:r.owner===username,isActive:!!(r.active&&r.hostSeenAt&&(now-r.hostSeenAt)<40000)}))
          .sort((a,b)=>(b.isActive-a.isActive)||((b.updatedAt||0)-(a.updatedAt||0)));
      },
      async upsertRoom(username,code,name){
        const all=lsRead(LS_ROOMS_KEY,{});
        const c=String(code||'').toUpperCase();
        const now=Date.now();
        const prev=all[c];
        const r=prev?{...prev,name:name||prev.name,active:true,hostUser:username,hostSeenAt:now,updatedAt:now}
          :{code:c,name:name||('Oda '+c),owner:username,members:[username],active:true,hostUser:username,hostSeenAt:now,createdAt:now,updatedAt:now};
        all[c]=r;lsWrite(LS_ROOMS_KEY,all);
        return {...r,isOwner:r.owner===username,isActive:true};
      },
      async roomHeartbeat(username,code,active=true){
        const all=lsRead(LS_ROOMS_KEY,{});
        const r=all[String(code||'').toUpperCase()];if(!r)return null;
        r.active=!!active;r.hostUser=active?username:'';r.hostSeenAt=active?Date.now():0;r.updatedAt=Date.now();
        lsWrite(LS_ROOMS_KEY,all);
        return {...r,isOwner:r.owner===username,isActive:!!active};
      },
      async addRoomMember(username,code,memberUsername){
        const all=lsRead(LS_ROOMS_KEY,{});
        const c=String(code||'').toUpperCase();
        const target=cleanUsername(memberUsername||username);
        const r=all[c];if(!r)throw new Error('Oda bulunamadı.');
        if(!r.members)r.members=[r.owner];
        if(!r.members.includes(target))r.members.push(target);
        r.updatedAt=Date.now();lsWrite(LS_ROOMS_KEY,all);
        return {...r,isOwner:r.owner===username,isActive:!!r.active};
      },
      async removeRoomMember(username,code,memberUsername){
        const all=lsRead(LS_ROOMS_KEY,{});
        const c=String(code||'').toUpperCase();
        const target=cleanUsername(memberUsername);
        const r=all[c];if(!r)return null;
        r.members=(r.members||[]).filter(u=>u!==target);
        r.updatedAt=Date.now();lsWrite(LS_ROOMS_KEY,all);
        return {...r,isOwner:r.owner===username,isActive:!!r.active};
      },
      async deleteRoom(username,code){
        const all=lsRead(LS_ROOMS_KEY,{});
        delete all[String(code||'').toUpperCase()];
        lsWrite(LS_ROOMS_KEY,all);
        return true;
      }
    };
  }

  let provider=createLocalProvider();

  /* ─── Sunucu Dosya Sistemi Sağlayıcısı (server.js -> storage/users/) ─── */
  function createServerProvider(baseUrl=''){
    const cleanBase=String(baseUrl||'').replace(/\/+$/,'');
    function getToken(){try{return localStorage.getItem(SRV_TOKEN_KEY)||''}catch(e){return ''}}
    function setToken(t){try{if(t)localStorage.setItem(SRV_TOKEN_KEY,t);else localStorage.removeItem(SRV_TOKEN_KEY)}catch(e){}}

    async function apiReq(method,urlPath,body=null){
      const headers={'Accept':'application/json'};
      const tok=getToken();
      if(tok)headers['Authorization']='Bearer '+tok;
      if(body!==null)headers['Content-Type']='application/json';
      const res=await fetch(cleanBase+urlPath,{
        method,headers,
        body:body!==null?JSON.stringify(body):undefined,
        cache:'no-store'
      });
      let json={};
      try{json=await res.json()}catch(_){}
      if(!res.ok)throw new Error(json.error||`Sunucu hatası (${res.status})`);
      return json;
    }

    const localRoomsFallback=createLocalProvider();
    return {
      name:'server-fs',
      baseUrl:cleanBase,
      label:cleanBase?`Sunucu FS (${cleanBase})`:'Sunucu Dosya Sistemi (storage/users/)',
      async listPublicUsers(){
        try{const r=await apiReq('GET','/api/auth/users');return r.users||[]}catch(e){return []}
      },
      async register(username,password,displayName,color,email){
        const r=await apiReq('POST','/api/auth/register',{username,password,displayName,color,email});
        if(r.token)setToken(r.token);
        return r.user;
      },
      async login(username,password){
        const r=await apiReq('POST','/api/auth/login',{username,password});
        if(r.token)setToken(r.token);
        return r.user;
      },
      async requestReset(email){
        const clientOrigin=typeof location!=='undefined'&&/^https?:$/i.test(location.protocol)?location.origin:'';
        return apiReq('POST','/api/auth/forgot',{email,clientOrigin});
      },
      async confirmReset(token,password){
        return apiReq('POST','/api/auth/reset',{token,password});
      },
      async logout(){
        try{await apiReq('POST','/api/auth/logout')}catch(_){}
        setToken('');
      },
      async getSession(){
        if(!getToken())return null;
        try{const r=await apiReq('GET','/api/auth/me');return r.user||null}
        catch(_){setToken('');return null}
      },
      async listItems(userId,kind='all'){
        const r=await apiReq('GET','/api/vault/items?kind='+encodeURIComponent(kind));
        return r.items||[];
      },
      async saveItem(userId,item){
        const r=await apiReq('POST','/api/vault/items',item);
        return r.item;
      },
      async getItem(userId,itemId,kind){
        const k=kind||cachedItems.find(x=>x.id===itemId)?.kind||'hikaye';
        const r=await apiReq('GET',`/api/vault/items/${encodeURIComponent(k)}/${encodeURIComponent(itemId)}`);
        return r.item||null;
      },
      async deleteItem(userId,itemId,kind){
        const k=kind||cachedItems.find(x=>x.id===itemId)?.kind||'hikaye';
        await apiReq('DELETE',`/api/vault/items/${encodeURIComponent(k)}/${encodeURIComponent(itemId)}`);
        return true;
      },
      async saveAutosave(userId,bundle){
        await apiReq('PUT','/api/vault/autosave',{data:bundle});
        return true;
      },
      async loadAutosave(){
        const r=await apiReq('GET','/api/vault/autosave');
        return r.data||null;
      },
      async listRooms(username){
        try{
          const r=await apiReq('GET','/api/rooms');
          let srvRooms=r.rooms||[];
          const localList=await localRoomsFallback.listRooms(username);
          if(localList.length){
            const srvCodes=new Set(srvRooms.map(x=>x.code));
            let migrated=false;
            const pendingLocal=[];
            for(const lr of localList){
              if(!lr||!lr.code)continue;
              if(srvCodes.has(lr.code)){
                await localRoomsFallback.deleteRoom(username,lr.code);
                continue;
              }
              if(lr.owner===username){
                try{
                  await apiReq('POST','/api/rooms',{code:lr.code,name:lr.name});
                  if(!lr.isActive){
                    await apiReq('POST',`/api/rooms/${encodeURIComponent(lr.code)}/heartbeat`,{active:false}).catch(()=>{});
                  }
                  for(const mem of (lr.members||[])){
                    if(mem&&mem!==username){
                      await apiReq('POST',`/api/rooms/${encodeURIComponent(lr.code)}/members`,{username:mem}).catch(()=>{});
                    }
                  }
                  await localRoomsFallback.deleteRoom(username,lr.code);
                  migrated=true;
                }catch(e){
                  if(/403|başka bir kullanıcıya ait/.test(e?.message||''))await localRoomsFallback.deleteRoom(username,lr.code);
                  else pendingLocal.push(lr);
                }
              }else{
                try{
                  await apiReq('POST',`/api/rooms/${encodeURIComponent(lr.code)}/members`,{username});
                  await localRoomsFallback.deleteRoom(username,lr.code);
                  migrated=true;
                }catch(_){
                  pendingLocal.push(lr);
                }
              }
            }
            if(migrated){
              const r2=await apiReq('GET','/api/rooms');
              srvRooms=r2.rooms||[];
            }
            if(pendingLocal.length){
              const seen=new Set(srvRooms.map(x=>x.code));
              srvRooms=[...srvRooms,...pendingLocal.filter(x=>!seen.has(x.code))]
                .sort((a,b)=>(b.isActive-a.isActive)||((b.updatedAt||0)-(a.updatedAt||0)));
            }
          }
          return srvRooms;
        }
        catch(_){return localRoomsFallback.listRooms(username)}
      },
      async upsertRoom(username,code,name){
        try{const r=await apiReq('POST','/api/rooms',{code,name});return r.room}
        catch(_){return localRoomsFallback.upsertRoom(username,code,name)}
      },
      async roomHeartbeat(username,code,active=true){
        try{const r=await apiReq('POST',`/api/rooms/${encodeURIComponent(code)}/heartbeat`,{active});return r.room}
        catch(_){return localRoomsFallback.roomHeartbeat(username,code,active)}
      },
      async addRoomMember(username,code,memberUsername){
        try{const r=await apiReq('POST',`/api/rooms/${encodeURIComponent(code)}/members`,{username:memberUsername||username});return r.room}
        catch(e){
          if(/404|Bilinmeyen API/.test(e?.message||''))return localRoomsFallback.addRoomMember(username,code,memberUsername);
          throw e;
        }
      },
      async removeRoomMember(username,code,memberUsername){
        try{const r=await apiReq('DELETE',`/api/rooms/${encodeURIComponent(code)}/members/${encodeURIComponent(memberUsername)}`);return r.room}
        catch(_){return localRoomsFallback.removeRoomMember(username,code,memberUsername)}
      },
      async deleteRoom(username,code){
        try{await apiReq('DELETE',`/api/rooms/${encodeURIComponent(code)}`);await localRoomsFallback.deleteRoom(username,code);return true}
        catch(_){return localRoomsFallback.deleteRoom(username,code)}
      }
    };
  }

  let serverHasRelay=false;
  async function probeServer(baseUrl=''){
    if(typeof fetch!=='function')return false;
    const clean=String(baseUrl||'').replace(/\/+$/,'');
    try{
      const ctrl=typeof AbortController!=='undefined'?new AbortController():null;
      const t=ctrl?setTimeout(()=>ctrl.abort(),5000):0;
      const res=await fetch(clean+'/api/health',{cache:'no-store',signal:ctrl?ctrl.signal:undefined});
      if(t)clearTimeout(t);
      if(!res.ok)return false;
      const j=await res.json();
      if(j&&j.ok&&j.provider==='server-fs'){
        serverHasRelay=!!j.relay;
        return true;
      }
      return false;
    }catch(_){return false}
  }

  async function connectServer(customUrl=''){
    const clean=String(customUrl||'').trim().replace(/\/+$/,'');
    const ok=await probeServer(clean);
    if(!ok)return false;
    try{
      if(clean)localStorage.setItem(SRV_URL_KEY,clean);
      else localStorage.removeItem(SRV_URL_KEY);
    }catch(_){}
    provider=createServerProvider(clean);
    currentUser=null;cachedItems=[];
    const sess=await provider.getSession();
    if(sess){
      currentUser=sess;
      syncOnlineProfile();
      await refreshVaultList();
      if(provider.listRooms)provider.listRooms(sess.username).catch(()=>{});
      if(ready)await restoreUserWorkspace(sess);
    }
    syncProfileUI();
    await renderQuickAccounts();
    emitAuth();
    return true;
  }

  function disconnectServerToLocal(){
    try{localStorage.removeItem(SRV_URL_KEY)}catch(_){}
    provider=createLocalProvider();
    currentUser=null;cachedItems=[];
    syncProfileUI();
    renderQuickAccounts();
    emitAuth();
  }

  function emitAuth(){
    authListeners.forEach(fn=>{try{fn(currentUser)}catch(e){console.error(e)}});
  }

  function syncOnlineProfile(){
    if(currentUser&&typeof HaritaNet!=='undefined'&&HaritaNet.setProfile){
      HaritaNet.setProfile({name:currentUser.displayName||currentUser.username,color:currentUser.color});
    }
  }

  function resetToCleanWorkspace(){
    if(typeof stop==='function')stop();
    const f=fresh();
    ensureIds(f);
    S=f;N=64;
    if($('mapName'))$('mapName').value=S.mapName||'';
    if($('storyName'))$('storyName').value=S.storyName||'';
    if(typeof rebuildMapObjTools==='function')rebuildMapObjTools();
    if(typeof syncWorldUI==='function')syncWorldUI();
    pathCache.clear();hist=[];wipe();build();story();
  }

  /* ─── Kaydetme / Yükleme İşlemleri ─── */
  function buildPayloadForKind(kind){
    if(kind==='mod'){
      const info=typeof HaritaMods!=='undefined'&&HaritaMods.getActiveCode?HaritaMods.getActiveCode():null;
      if(!info||!info.code)return null;
      return {
        data:{kind:'mod',id:info.id,name:info.name||info.id,icon:info.icon||'🧩',version:info.version||'',source:info.source||'',code:info.code},
        size:Math.max(1,Math.round(info.code.length/1024)),
        eventsCount:0,worldsCount:1,
        defaultName:info.name||info.id||'Modum',
        suggestedId:'mod_'+String(info.id||'custom').replace(/[^a-zA-Z0-9_-]/g,'')
      };
    }
    if(kind==='harita'){
      const data=packMap(S);
      return {data,size:data.size||N,eventsCount:0,worldsCount:1,defaultName:S.mapName||'Haritam'};
    }
    if(kind==='olay'){
      const data=packStory(S);
      return {data,size:data.mapSize||N,eventsCount:(S.events||[]).length,worldsCount:(S.worlds||[]).length||1,defaultName:S.storyName||'Olay Haritam'};
    }
    const data=packBundle(S);
    return {data,size:data.map?.size||N,eventsCount:(S.events||[]).length,worldsCount:(S.worlds||[]).length||1,defaultName:S.storyName||S.mapName||'Hikâyem'};
  }

  async function saveCurrentToVault(kind='hikaye',customName='',overwriteId=null){
    if(!currentUser){openProfileDialog('login');setProfNotice('Kendi alanına kaydetmek için giriş yap veya hesap oluştur.',true);return null}
    const built=buildPayloadForKind(kind);
    if(!built){
      setProfNotice('Kaydetmek için önce Mod sekmesinden bir harici mod yükle.',true);
      return null;
    }
    const name=String(customName||built.defaultName).trim()||built.defaultName;
    try{
      const meta=await provider.saveItem(currentUser.id,{
        id:overwriteId||built.suggestedId||undefined,
        kind,name,
        size:built.size,
        eventsCount:built.eventsCount,
        worldsCount:built.worldsCount,
        data:built.data
      });
      await refreshVaultList();
      const km=KIND_META[kind]||KIND_META.hikaye;
      setProfNotice(`${km.icon} "${meta.name}" kişisel alanına kaydedildi!`);
      if($('status'))$('status').textContent=`👤 ${currentUser.displayName}: ${km.label} kaydedildi ("${meta.name}")`;
      return meta;
    }catch(e){
      setProfNotice('Kaydedilemedi: '+(e?.message||e),true);
      return null;
    }
  }

  async function saveModToVault(info){
    if(!currentUser||!info||!info.code)return null;
    try{
      const id='mod_'+String(info.id||'custom').replace(/[^a-zA-Z0-9_-]/g,'');
      const meta=await provider.saveItem(currentUser.id,{
        id,
        kind:'mod',
        name:info.name||info.id||'Özel Mod',
        size:Math.max(1,Math.round(info.code.length/1024)),
        eventsCount:0,worldsCount:1,
        data:{kind:'mod',id:info.id,name:info.name||info.id,icon:info.icon||'🧩',version:info.version||'',source:info.source||'',code:info.code}
      });
      await refreshVaultList();
      return meta;
    }catch(_){return null}
  }

  async function loadItemFromVault(itemId,kind=null){
    if(!currentUser)return false;
    const k=kind||cachedItems.find(x=>x.id===itemId)?.kind;
    const rec=await provider.getItem(currentUser.id,itemId,k);
    if(!rec||!rec.data){setProfNotice('Kayıt bulunamadı.',true);return false}
    if(rec.kind==='mod'){
      if(typeof HaritaMods==='undefined'||!rec.data.code){setProfNotice('Mod yükleyici hazır değil.',true);return false}
      const def=HaritaMods.loadFromCode(rec.data.code,rec.data.source||(rec.name+'.js'),false);
      if(def){
        if(typeof setMode==='function')setMode('mod');
        if($('profileDlg')?.open)$('profileDlg').close();
        if($('status'))$('status').textContent=`👤 ${currentUser.displayName} mod alanından yüklendi: ${rec.data.icon||'🧩'} ${rec.name}`;
        return true;
      }
      return false;
    }
    const hint=rec.kind==='harita'?'map':rec.kind==='olay'?'story':'bundle';
    const ok=typeof importJsonObject==='function'&&importJsonObject(rec.data,hint,rec.name);
    if(ok){
      if(typeof draw==='function')draw();
      if($('profileDlg')?.open)$('profileDlg').close();
      const km=KIND_META[rec.kind]||KIND_META.hikaye;
      if($('status'))$('status').textContent=`👤 ${currentUser.displayName} alanından yüklendi: ${km.icon} ${rec.name}`;
    }
    return ok;
  }

  async function deleteItemFromVault(itemId,kind=null){
    if(!currentUser)return false;
    const k=kind||cachedItems.find(x=>x.id===itemId)?.kind;
    await provider.deleteItem(currentUser.id,itemId,k);
    await refreshVaultList();
    setProfNotice('Kayıt kişisel alanından silindi.');
    return true;
  }

  async function exportUserBackup(){
    if(!currentUser)return false;
    const metas=await provider.listItems(currentUser.id,'all');
    const items=[];
    for(const m of metas){
      const full=await provider.getItem(currentUser.id,m.id,m.kind);
      if(full)items.push(full);
    }
    const backup={kind:'harita_profile_backup',v:1,exportedAt:Date.now(),user:currentUser,items};
    const fn=`profil-${slug(currentUser.username,'kullanici')}.json`;
    if(typeof downloadFile==='function')downloadFile(fn,JSON.stringify(backup,null,2),'application/json');
    setProfNotice(`Profil yedeği indirildi (${items.length} kayıt).`);
    return true;
  }

  async function importUserBackupFile(file){
    if(!currentUser||!file)return 0;
    try{
      const parsed=JSON.parse(await file.text());
      const arr=Array.isArray(parsed?.items)?parsed.items:[];
      let n=0;
      for(const it of arr){
        if(!it||!it.data)continue;
        await provider.saveItem(currentUser.id,{
          kind:it.kind||'hikaye',
          name:it.name||'Yedek Kayıt',
          size:it.size||64,
          eventsCount:it.eventsCount||0,
          worldsCount:it.worldsCount||1,
          data:it.data
        });
        n++;
      }
      await refreshVaultList();
      setProfNotice(`Yedekten ${n} kayıt kişisel alanına aktarıldı!`);
      return n;
    }catch(e){
      setProfNotice('Yedek dosyası okunamadı.',true);
      return 0;
    }
  }

  /* ─── Kullanıcı Bazlı Otomatik Kayıt İzolasyonu ─── */
  function queueUserAutosave(){
    if(!currentUser||!ready)return;
    clearTimeout(autosaveTimer);
    autosaveTimer=setTimeout(async()=>{
      if(!currentUser||!ready)return;
      try{await provider.saveAutosave(currentUser.id,packBundle(S))}catch(e){}
    },650);
  }

  async function restoreUserWorkspace(user){
    if(!user||!ready)return;
    try{
      const saved=await provider.loadAutosave(user.id);
      if(saved&&typeof importJsonObject==='function'){
        importJsonObject(saved,'bundle',saved.name||'Çalışma Alanım');
        if($('status'))$('status').textContent=`👤 Hoş geldin ${user.displayName} — kişisel çalışma alanın yüklendi`;
      }else{
        resetToCleanWorkspace();
        if($('status'))$('status').textContent=`👤 Hoş geldin ${user.displayName} — yeni kişisel çalışma alanı hazır`;
      }
    }catch(e){}
  }

  let initDoneProm=null;
  async function ensureServerDetected(){
    if(provider.name==='server-fs')return true;
    let savedUrl='';
    try{savedUrl=localStorage.getItem(SRV_URL_KEY)||''}catch(_){}
    const candidates=[];
    if(savedUrl)candidates.push(savedUrl);
    const proto=typeof location!=='undefined'?location.protocol:'';
    if(proto==='http:'||proto==='https:')candidates.push('');
    else if(proto==='file:')candidates.push('http://localhost:3000');
    for(const url of candidates){
      if(await probeServer(url)){
        provider=createServerProvider(url);
        syncProfileUI();
        return true;
      }
    }
    return false;
  }

  /* ─── Auth İşlemleri ─── */
  async function registerUser(username,password,displayName,color,email=''){
    if(provider.name==='local-hybrid')await ensureServerDetected();
    const user=await provider.register(username,password,displayName,color,email);
    currentUser=user;
    syncOnlineProfile();
    await restoreUserWorkspace(user);
    await refreshVaultList();
    if(provider.listRooms)provider.listRooms(user.username).catch(()=>{});
    syncProfileUI();
    emitAuth();
    return user;
  }

  async function requestPasswordReset(email){
    if(provider.name==='local-hybrid')await ensureServerDetected();
    return provider.requestReset(email);
  }
  async function confirmPasswordReset(token,newPass){
    if(provider.name==='local-hybrid')await ensureServerDetected();
    return provider.confirmReset(token,newPass);
  }

  async function loginUser(username,password){
    if(provider.name==='local-hybrid')await ensureServerDetected();
    const user=await provider.login(username,password);
    currentUser=user;
    syncOnlineProfile();
    await restoreUserWorkspace(user);
    await refreshVaultList();
    if(provider.listRooms)provider.listRooms(user.username).catch(()=>{});
    syncProfileUI();
    emitAuth();
    return user;
  }

  async function logoutUser(){
    if(currentUser&&ready){
      clearTimeout(autosaveTimer);
      try{await provider.saveAutosave(currentUser.id,packBundle(S))}catch(e){}
    }
    await provider.logout();
    currentUser=null;
    cachedItems=[];
    resetToCleanWorkspace();
    syncProfileUI();
    emitAuth();
    if($('status'))$('status').textContent='Oturum kapatıldı — temiz çalışma alanı';
  }

  /* ─── UI Senkronizasyonu ─── */
  function setProfNotice(text,isErr=false){
    const el=$('profNotice');if(!el)return;
    el.textContent=text||'';
    el.hidden=!text;
    el.classList.toggle('err',!!isErr);
  }

  async function renderQuickAccounts(){
    const host=$('profQuickUsers');if(!host)return;
    host.textContent='';
    if(!provider.listPublicUsers)return;
    const users=await provider.listPublicUsers();
    if(!users.length){host.hidden=true;return}
    host.hidden=false;
    const lbl=document.createElement('span');
    lbl.className='mute';lbl.style.fontSize='11.5px';lbl.textContent='Kayıtlı hesaplar:';
    host.appendChild(lbl);
    users.forEach(u=>{
      const b=document.createElement('button');
      b.type='button';b.className='profChip';
      const d=document.createElement('i');d.className='netDot';d.style.background=u.color||'#2d68c4';
      b.append(d,`@${u.username}`);
      b.onclick=()=>{
        authMode='login';syncAuthTabs();
        if($('profLoginUser'))$('profLoginUser').value=u.username;
        if($('profLoginPass'))$('profLoginPass').focus();
      };
      host.appendChild(b);
    });
  }

  function syncAuthTabs(){
    if($('profTabLogin'))$('profTabLogin').classList.toggle('on',authMode==='login');
    if($('profTabReg'))$('profTabReg').classList.toggle('on',authMode==='register');
    if($('profLoginForm'))$('profLoginForm').hidden=authMode!=='login';
    if($('profRegForm'))$('profRegForm').hidden=authMode!=='register';
    if($('profForgotForm'))$('profForgotForm').hidden=authMode!=='forgot';
    if($('profResetForm'))$('profResetForm').hidden=authMode!=='reset';
  }

  async function refreshVaultList(){
    if(!currentUser){cachedItems=[];renderVaultList();return}
    cachedItems=await provider.listItems(currentUser.id,'all');
    renderVaultList();
  }

  function renderVaultList(){
    const list=$('profList');if(!list)return;
    const q=String($('profSearch')?.value||'').trim().toLowerCase();
    const counts={hikaye:0,harita:0,olay:0,mod:0};
    cachedItems.forEach(it=>{if(counts[it.kind]!=null)counts[it.kind]++});
    if($('profStats')){
      $('profStats').textContent=`📦 ${counts.hikaye} Hikâye · 🗺 ${counts.harita} Harita · 📅 ${counts.olay} Olay · 🧩 ${counts.mod} Mod`;
    }
    const filtered=cachedItems.filter(it=>{
      if(activeTab!=='all'&&it.kind!==activeTab)return false;
      if(q&&!it.name.toLowerCase().includes(q))return false;
      return true;
    });
    list.textContent='';
    if(!filtered.length){
      const emp=document.createElement('div');
      emp.className='mute';emp.style.padding='18px 8px';emp.style.textAlign='center';emp.style.fontSize='13px';
      emp.textContent=cachedItems.length?'Aramana uyan kayıt yok.':'Kişisel alanında henüz kayıt yok — yukarıdaki düğmelerden ilk haritanı veya hikâyeni kaydet!';
      list.appendChild(emp);
      return;
    }
    filtered.forEach(it=>{
      const km=KIND_META[it.kind]||KIND_META.hikaye;
      const dtStr=it.updatedAt?new Date(it.updatedAt).toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
      const row=document.createElement('div');row.className='profItem';
      const info=document.createElement('div');info.className='profItemMeta';
      const title=document.createElement('b');title.textContent=`${km.icon} ${it.name}`;
      const sub=document.createElement('small');sub.className='mute';
      const parts=[km.label];
      if(it.kind==='mod'){if(it.size)parts.push(`${it.size} KB`)}
      else if(it.size)parts.push(`${it.size}×${it.size}`);
      if(it.eventsCount)parts.push(`${it.eventsCount} olay`);
      if(dtStr)parts.push(dtStr);
      sub.textContent=parts.join(' · ');
      info.append(title,sub);

      const acts=document.createElement('div');acts.className='profItemActs';
      const openB=document.createElement('button');openB.type='button';openB.className='on';openB.textContent=it.kind==='mod'?'Yükle':'Aç';
      openB.onclick=()=>loadItemFromVault(it.id,it.kind);
      const updB=document.createElement('button');updB.type='button';updB.textContent='Güncelle';updB.title='Mevcut çalışmayı bu kaydın üzerine yaz';
      updB.onclick=()=>saveCurrentToVault(it.kind,it.name,it.id);
      const dlB=document.createElement('button');dlB.type='button';dlB.textContent='⬇';dlB.title='Dosya olarak indir';
      dlB.onclick=async()=>{
        const full=await provider.getItem(currentUser.id,it.id,it.kind);
        if(full&&full.data&&typeof downloadFile==='function'){
          if(it.kind==='mod'&&full.data.code)downloadFile(slug(it.name,'mod')+'.js',full.data.code,'application/javascript');
          else downloadFile(slug(it.name,it.kind)+km.ext,JSON.stringify(full.data,null,2),'application/json');
        }
      };
      const delB=document.createElement('button');delB.type='button';delB.className='bad';delB.textContent='✕';delB.title='Sil';
      delB.onclick=()=>deleteItemFromVault(it.id,it.kind);
      acts.append(openB,updB,dlB,delB);
      row.append(info,acts);
      list.appendChild(row);
    });
  }

  function syncProfileUI(){
    const btn=$('profileBtn');
    if(btn){
      btn.classList.toggle('on',!!currentUser);
      btn.textContent=currentUser?`👤 ${currentUser.displayName}`:'👤 Giriş Yap';
    }
    if($('profAuthBox'))$('profAuthBox').hidden=!!currentUser;
    if($('profVaultBox'))$('profVaultBox').hidden=!currentUser;
    if($('profLogoutBtn'))$('profLogoutBtn').hidden=!currentUser;
    if($('profBackupWrap'))$('profBackupWrap').hidden=!currentUser;
    if($('profProviderBadge'))$('profProviderBadge').textContent=(provider.name==='server-fs'?'🌐 ':'💾 ')+(provider.label||provider.name);
    if($('profSrvUrl')&&!$('profSrvUrl').value){
      try{$('profSrvUrl').value=localStorage.getItem(SRV_URL_KEY)||''}catch(_){}
    }
    if($('profSrvLocalBtn'))$('profSrvLocalBtn').hidden=provider.name!=='server-fs';
    if(currentUser){
      if($('profUserTitle'))$('profUserTitle').textContent=`${currentUser.displayName} (@${currentUser.username})${currentUser.email?` · ${currentUser.email}`:''}`;
      if($('profUserDot'))$('profUserDot').style.background=currentUser.color||'#2d68c4';
      if($('profSaveName')&&!$('profSaveName').value){
        $('profSaveName').value=S.storyName||S.mapName||'Yeni Çalışma';
      }
    }
    if($('saveToProfMeta')){
      $('saveToProfMeta').textContent=currentUser
        ?`@${currentUser.username} kişisel alanına kaydet`
        :'Giriş yaparak kendi alanına kaydet';
    }
    if($('loadFromProfMeta')){
      $('loadFromProfMeta').textContent=currentUser
        ?`@${currentUser.username} kayıtlı harita, olay ve hikâyeleri`
        :'Giriş yaparak kendi kayıtlarını aç';
    }
    [...($('profFilterTabs')?.children||[])].forEach(b=>{
      b.classList.toggle('on',b.dataset?.kind===activeTab);
    });
    syncAuthTabs();
  }

  async function openProfileDialog(preferMode='login'){
    const dlg=$('profileDlg');if(!dlg)return;
    setProfNotice('');
    if(!currentUser){
      if(initDoneProm)await initDoneProm;
      if(provider.name==='local-hybrid')await ensureServerDetected();
      authMode=preferMode;
      await renderQuickAccounts();
    }else{
      if($('profSaveName'))$('profSaveName').value=S.storyName||S.mapName||'Yeni Çalışma';
      await refreshVaultList();
    }
    syncProfileUI();
    if(!dlg.open)dlg.showModal();
  }

  /* ─── UI Olay Bağlantıları ─── */
  function wireUI(){
    if($('profileBtn'))$('profileBtn').onclick=()=>openProfileDialog('login');
    if($('profShut'))$('profShut').onclick=()=>$('profileDlg')?.close();
    if($('profTabLogin'))$('profTabLogin').onclick=()=>{authMode='login';setProfNotice('');syncAuthTabs()};
    if($('profTabReg'))$('profTabReg').onclick=()=>{authMode='register';setProfNotice('');syncAuthTabs()};

    const doLogin=async()=>{
      setProfNotice('');
      try{
        const rawUser=String($('profLoginUser')?.value||'').trim().replace(/İ/g,'i').replace(/ı/g,'i');
        await loginUser(rawUser,$('profLoginPass')?.value);
        if($('profLoginPass'))$('profLoginPass').value='';
        setProfNotice(`Hoş geldin ${currentUser.displayName}!`);
      }catch(e){setProfNotice(e?.message||String(e),true)}
    };
    const doReg=async()=>{
      setProfNotice('');
      const em=$('profRegEmail')?.value||'';
      if(!isValidEmail(em)){setProfNotice('Lütfen geçerli bir e-posta adresi girin (ör. ad@alan.com).',true);return}
      const p1=$('profRegPass')?.value||'',p2=$('profRegPass2')?.value||'';
      if(p1!==p2){setProfNotice('Şifreler eşleşmiyor.',true);return}
      try{
        await registerUser($('profRegUser')?.value,p1,$('profRegName')?.value,$('profRegColor')?.value,em);
        if($('profRegPass'))$('profRegPass').value='';
        if($('profRegPass2'))$('profRegPass2').value='';
        setProfNotice(`Hesap oluşturuldu! Hoş geldin ${currentUser.displayName}.`);
      }catch(e){setProfNotice(e?.message||String(e),true)}
    };
    const doForgot=async()=>{
      setProfNotice('');
      const devBox=$('profDevResetWrap');
      if(devBox){devBox.hidden=true;devBox.textContent=''}
      const em=$('profForgotEmail')?.value||'';
      if(!isValidEmail(em)){setProfNotice('Lütfen geçerli bir e-posta adresi girin.',true);return}
      try{
        const res=await requestPasswordReset(em);
        setProfNotice(res.message||'Sıfırlama bağlantısı gönderildi.');
        if(res.devResetUrl&&devBox){
          devBox.textContent='';
          const sp=document.createElement('span');sp.textContent='Test sıfırlama bağlantısı: ';
          const a=document.createElement('a');a.href=res.devResetUrl;a.textContent='🔐 Şifreyi Sıfırla';a.style.fontWeight='700';
          a.onclick=ev=>{
            ev.preventDefault();
            try{
              const u=new URL(res.devResetUrl);
              pendingResetToken=u.searchParams.get('reset')||'';
              authMode='reset';syncAuthTabs();setProfNotice('');
            }catch(_){location.href=res.devResetUrl}
          };
          devBox.append(sp,a);
          devBox.hidden=false;
        }
      }catch(e){setProfNotice(e?.message||String(e),true)}
    };
    const doReset=async()=>{
      setProfNotice('');
      const p1=$('profResetPass')?.value||'',p2=$('profResetPass2')?.value||'';
      if(p1.length<4){setProfNotice('Yeni şifre en az 4 karakter olmalı.',true);return}
      if(p1!==p2){setProfNotice('Şifreler eşleşmiyor.',true);return}
      try{
        const res=await confirmPasswordReset(pendingResetToken,p1);
        pendingResetToken='';
        if($('profResetPass'))$('profResetPass').value='';
        if($('profResetPass2'))$('profResetPass2').value='';
        try{
          const u=new URL(location.href);u.searchParams.delete('reset');
          history.replaceState(null,'',u.toString());
        }catch(_){}
        authMode='login';syncAuthTabs();
        if(res.username&&$('profLoginUser'))$('profLoginUser').value=res.username;
        setProfNotice(res.message||'Şifren güncellendi! Yeni şifrenle giriş yapabilirsin.');
      }catch(e){setProfNotice(e?.message||String(e),true)}
    };
    if($('profLoginSubmit'))$('profLoginSubmit').onclick=doLogin;
    if($('profRegSubmit'))$('profRegSubmit').onclick=doReg;
    if($('profForgotLink'))$('profForgotLink').onclick=()=>{authMode='forgot';setProfNotice('');if($('profDevResetWrap'))$('profDevResetWrap').hidden=true;syncAuthTabs()};
    if($('profForgotBack'))$('profForgotBack').onclick=()=>{authMode='login';setProfNotice('');syncAuthTabs()};
    if($('profForgotSubmit'))$('profForgotSubmit').onclick=doForgot;
    if($('profForgotEmail'))$('profForgotEmail').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doForgot()}};
    if($('profResetSubmit'))$('profResetSubmit').onclick=doReset;
    if($('profResetBack'))$('profResetBack').onclick=()=>{pendingResetToken='';authMode='login';setProfNotice('');syncAuthTabs()};
    if($('profResetPass2'))$('profResetPass2').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doReset()}};
    if($('profLoginPass'))$('profLoginPass').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doLogin()}};
    if($('profRegPass2'))$('profRegPass2').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doReg()}};
    if($('profLogoutBtn'))$('profLogoutBtn').onclick=()=>logoutUser();

    if($('profSaveHikaye'))$('profSaveHikaye').onclick=()=>saveCurrentToVault('hikaye',$('profSaveName')?.value);
    if($('profSaveHarita'))$('profSaveHarita').onclick=()=>saveCurrentToVault('harita',$('profSaveName')?.value);
    if($('profSaveOlay'))$('profSaveOlay').onclick=()=>saveCurrentToVault('olay',$('profSaveName')?.value);
    if($('profSaveMod'))$('profSaveMod').onclick=()=>saveCurrentToVault('mod',$('profSaveName')?.value);

    [...($('profFilterTabs')?.children||[])].forEach(b=>{
      b.onclick=()=>{activeTab=b.dataset?.kind||'all';syncProfileUI();renderVaultList()};
    });
    if($('profSearch'))$('profSearch').oninput=()=>renderVaultList();
    if($('profExportBtn'))$('profExportBtn').onclick=()=>exportUserBackup();
    if($('profImportBtn'))$('profImportBtn').onclick=()=>$('profImportFile')?.click();
    if($('profImportFile'))$('profImportFile').onchange=async e=>{
      const f=e.target.files?.[0];
      if(f)await importUserBackupFile(f);
      e.target.value='';
    };

    /* Mevcut Kaydet & Yükle diyaloglarından tek tıkla profile erişim */
    if($('saveToProfBtn'))$('saveToProfBtn').onclick=()=>{
      if($('saveDlg')?.open)$('saveDlg').close();
      openProfileDialog('login');
    };
    if($('loadFromProfBtn'))$('loadFromProfBtn').onclick=()=>{
      if($('loadDlg')?.open)$('loadDlg').close();
      openProfileDialog('login');
    };
    if($('profSrvConnectBtn'))$('profSrvConnectBtn').onclick=async()=>{
      const url=$('profSrvUrl')?.value.trim()||'';
      setProfNotice('Sunucu kontrol ediliyor…');
      const ok=await connectServer(url);
      if(ok)setProfNotice('🌐 Sunucu dosya sistemine bağlanıldı! Tüm hesap ve kayıtlar sunucu diskinde tutulacak.');
      else setProfNotice('Sunucuya ulaşılamadı — "node server.js" çalıştığından ve adresin doğru olduğundan emin ol.',true);
    };
    if($('profSrvLocalBtn'))$('profSrvLocalBtn').onclick=()=>{
      disconnectServerToLocal();
      setProfNotice('Yerel tarayıcı kasasına geçildi.');
    };
  }

  /* ─── Başlangıçta Sunucuyu Algıla & Oturumu Geri Yükle ─── */
  async function initSession(){
    try{
      await ensureServerDetected();

      /* URL'de ?reset=<token> varsa doğrudan şifre sıfırlama formunu aç */
      try{
        const q=new URLSearchParams(location.search||'');
        const rt=(q.get('reset')||'').trim();
        if(rt.length>=20){
          pendingResetToken=rt;
          authMode='reset';
          currentUser=null;
          syncProfileUI();
          setTimeout(()=>{const dlg=$('profileDlg');if(dlg&&!dlg.open)dlg.showModal()},250);
          return;
        }
      }catch(_){}

      const sess=await provider.getSession();
      if(sess){
        currentUser=sess;
        syncOnlineProfile();
        await refreshVaultList();
        if(provider.listRooms)provider.listRooms(sess.username).catch(()=>{});
        syncProfileUI();
        /* load() bitince kullanıcının son çalışma alanını yükle */
        const tryRestore=()=>{
          if(ready&&currentUser)restoreUserWorkspace(currentUser);
          else if(currentUser)setTimeout(tryRestore,120);
        };
        setTimeout(tryRestore,60);
      }
    }catch(e){}
  }

  window.HaritaAuth={
    getUser:()=>currentUser?{...currentUser}:null,
    isLoggedIn:()=>!!currentUser,
    register:registerUser,
    login:loginUser,
    logout:logoutUser,
    requestReset:requestPasswordReset,
    confirmReset:confirmPasswordReset,
    openDialog:openProfileDialog,
    onChange(fn){authListeners.add(fn);return ()=>authListeners.delete(fn)}
  };
  window.HaritaVault={
    saveCurrent:saveCurrentToVault,
    saveMod:saveModToVault,
    loadItem:loadItemFromVault,
    deleteItem:deleteItemFromVault,
    listItems:async(kind='all')=>currentUser?provider.listItems(currentUser.id,kind):[],
    listRooms:async()=>currentUser&&provider.listRooms?provider.listRooms(currentUser.username):[],
    upsertRoom:async(code,name)=>currentUser&&provider.upsertRoom?provider.upsertRoom(currentUser.username,code,name):null,
    roomHeartbeat:async(code,active=true)=>currentUser&&provider.roomHeartbeat?provider.roomHeartbeat(currentUser.username,code,active):null,
    addRoomMember:async(code,memberUsername)=>currentUser&&provider.addRoomMember?provider.addRoomMember(currentUser.username,code,memberUsername):null,
    removeRoomMember:async(code,memberUsername)=>currentUser&&provider.removeRoomMember?provider.removeRoomMember(currentUser.username,code,memberUsername):null,
    deleteRoom:async(code)=>currentUser&&provider.deleteRoom?provider.deleteRoom(currentUser.username,code):false,
    queueAutosave:queueUserAutosave,
    exportBackup:exportUserBackup,
    connectServer,
    disconnectServerToLocal,
    createServerProvider,
    setProvider(customProvider){
      if(customProvider&&typeof customProvider==='object'){
        provider=customProvider;
        syncProfileUI();
      }
    },
    getProviderName:()=>provider.name,
    getRelayBaseUrl:()=>provider.name==='server-fs'&&serverHasRelay?(provider.baseUrl||''):null
  };

  wireUI();
  syncProfileUI();
  initDoneProm=initSession();
})();
