'use strict';
// Khóa bằng mật khẩu, mã hóa AES-GCM, tự khóa khi rời app
let key=null, salt=null, kho=null, hang=Promise.resolve(), cho=false, anLuc=0;
const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
const tuB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function taoKhoa(mk,pin,muoi){ // pin='' trừ dữ liệu cũ còn PIN
  const goc=await crypto.subtle.importKey('raw',new TextEncoder().encode(mk+'\u0000'+pin),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:tuB64(muoi),iterations:600000},goc,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function maHoa(obj,k){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  return {v:2,iv:b64(iv),data:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(obj))))};
}
const giaiMa=async(x,k)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:tuB64(x.iv)},k,tuB64(x.data))));
const layMeta=k=>new Promise((ok,loi)=>{const r=db.transaction('meta').objectStore('meta').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>loi(r.error)});
function giaoDich(viec){return new Promise((ok,loi)=>{const t=db.transaction(['khoan','muc','meta'],'readwrite');t.oncomplete=ok;t.onabort=()=>loi(t.error);viec(n=>t.objectStore(n))})}
function ghi(viec){
  const chay=async()=>{
    const k=key;if(!k)throw new Error('Đã khóa');
    const moiKho=structuredClone(kho);for(const n of ['codinh','cv','ngu','hd','nk','tt','sk','ct'])moiKho[n]??=[];moiKho.tq??=TQ0();
    viec(n=>n==='meta'?{put:x=>moiKho.meta[x.k]=x.v}:{
      put(x){const i=moiKho[n].findIndex(y=>y.id===x.id);i<0?moiKho[n].push(x):moiKho[n][i]={...moiKho[n][i],...x}},
      delete(id){moiKho[n]=moiKho[n].filter(y=>y.id!==id)},
      clear(){moiKho[n]=[]}});
    const x={k:'kho',salt,...await maHoa(moiKho,k)};
    try{await giaoDich(s=>s('meta').put(x))}catch(e){alert('Không lưu được dữ liệu. Hãy kiểm tra bộ nhớ máy.');throw e}
    if(key===k)kho=moiKho;
  };
  return hang=hang.catch(()=>{}).then(chay);
}
async function mo(){
  key=kho=null;khoan=[];muc=[];meta={};chon.clear();nhap=moi();tab='home';thang=null;cho=false;
  document.body.classList.add('khoa');man.innerHTML='';
  const x=await layMeta('kho');
  const o=(id,nhan,them='')=>`<label>${nhan}<input id="${id}" type="password" required ${them}></label>`;
  man.innerHTML=`<div class="bia"><i></i><i></i><i></i>
  <svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true"><defs><linearGradient id="lg" x2="1" y2="1"><stop stop-color="#ffe259"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="#fff"/><circle cx="60" cy="72" r="30" fill="url(#lg)"/><path d="M48 66l12 13 12-13M60 79v14M50 82h20" fill="none" stroke="#7a3cf0" stroke-width="5" stroke-linecap="round"/><path d="M60 42V26" stroke="#12a66a" stroke-width="5" stroke-linecap="round"/><path d="M60 32C44 34 38 24 38 16C52 14 60 22 60 32ZM61 28C62 16 72 10 84 12C84 24 74 31 61 28Z" fill="#2fd18b"/></svg>
  <h1>Sổ chi tiêu</h1><p>Ghi từng đồng, lớn từng ngày</p></div>
  <form id="vao"><h2>${x?'Chào mừng trở lại!':'Xin chào!'}</h2>
  ${x?'':'<p class="canhbao">Quên mật khẩu là mất toàn bộ dữ liệu, kể cả file sao lưu. Không ai lấy lại được.</p>'}
  ${o('mk',x?'Mật khẩu':'Tạo mật khẩu (ít nhất 10 ký tự)',x?'':'minlength="10"')}${x?'':o('mk2','Nhập lại mật khẩu')}
  ${x&&!x.v?'<p class="canhbao">Nhập PIN cũ lần cuối. Từ lần sau chỉ cần mật khẩu.</p>'+o('pin','PIN cũ','inputmode="numeric"'):''}
  <button class="chinh rong">${x?'Mở sổ':'Tạo mật khẩu'}</button><p id="loi" class="xoa" role="alert"></p>
  <label class="tich"><input type="checkbox" id="hien">Hiện mật khẩu</label>
  ${x?'<button type="button" class="rong" id="quen">Quên mật khẩu?</button>':''}</form>`;
}
// Mã hóa bằng mật khẩu, giải thử, rồi mới ghi đè và xóa bản cũ trong cùng một lần ghi
async function chuyen(obj,mk){
  delete obj.meta.vt;
  const muoi=b64(crypto.getRandomValues(new Uint8Array(16))), k=await taoKhoa(mk,'',muoi);
  const x={k:'kho',salt:muoi,...await maHoa(obj,k)}, thu=await giaiMa(x,k);
  if(thu.khoan.length!==obj.khoan.length)throw new Error('Chuyển dữ liệu thất bại');
  await giaoDich(s=>{s('meta').put(x);s('khoan').clear();s('muc').clear();['so','sai','moc','saoLuu','vt'].forEach(n=>s('meta').delete(n))});
  key=k;salt=muoi;kho=thu;
}
async function dangNhap(){
  const bao=s=>$('#loi').textContent=s;
  bao('Đang xử lý…');
  const mk=$('#mk').value, x=await layMeta('kho');
  if(x){
    const sai=await layMeta('sai')||{k:'sai',n:0,den:0};
    if(Date.now()<sai.den)return bao(`Nhập sai nhiều lần. Đợi ${Math.ceil((sai.den-Date.now())/1000)} giây.`);
    const k=await taoKhoa(mk,$('#pin')?.value||'',x.salt);let d;
    try{d=await giaiMa(x,k)}catch{
      sai.n++;if(sai.n>=5)sai.den=Date.now()+Math.min(900,30*2**(sai.n-5))*1000;
      await giaoDich(s=>s('meta').put(sai));return bao(x.v?'Sai mật khẩu.':'Sai mật khẩu hoặc PIN cũ.');
    }
    if(x.v){key=k;salt=x.salt;kho=d;await giaoDich(s=>s('meta').delete('sai'))}else await chuyen(d,mk);
  }else{
    if(mk!==$('#mk2').value)return bao('Hai lần nhập không giống nhau.');
    const so=await layMeta('so'); // bản không khóa
    await chuyen(so?so.v:{muc:await doc('muc'),khoan:await doc('khoan'),codinh:[],meta:Object.fromEntries((await doc('meta')).map(a=>[a.k,a.v]))},mk);
  }
  document.body.classList.remove('khoa');await nap();ve();
}
async function moFile(f){
  if(f.phienBan!==2)return f;
  const mk=prompt('Mật khẩu của file sao lưu:')||'', pin=f.v?'':prompt('File cũ, nhập cả PIN của file:')||'';
  return {app:f.app,...await giaiMa(f,await taoKhoa(mk,pin,f.salt))};
}
function thuNho(tep){return new Promise((ok,loi)=>{
  const i=new Image(), u=URL.createObjectURL(tep);
  i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const n=Math.min(i.width,i.height);
    c.getContext('2d').drawImage(i,(i.width-n)/2,(i.height-n)/2,n,n,0,0,96,96);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};
  i.onerror=loi;i.src=u;
})}
document.addEventListener('submit',e=>{e.preventDefault();dangNhap().catch(()=>{$('#loi').textContent='Có lỗi, hãy đóng app rồi mở lại.'})});
document.addEventListener('click',async e=>{
  cho=!!e.target.closest('input[type=file],label.anh');
  if(e.target.id==='quen'&&prompt('Không thể lấy lại mật khẩu. Muốn XÓA TOÀN BỘ dữ liệu và làm lại, gõ XOA:')==='XOA'){
    await giaoDich(s=>{['khoan','muc','meta'].forEach(n=>s(n).clear());MAC_DINH.forEach(m=>s('muc').put(m));s('meta').put({k:'moc',v:Date.now()})});await mo();
  }
},true);
document.addEventListener('change',e=>{if(e.target.id==='hien')for(const i of ['mk','mk2','pin']){const o=$('#'+i);if(o)o.type=e.target.checked?'text':'password'}});
document.addEventListener('cancel',()=>cho=false,true);
document.addEventListener('visibilitychange',()=>{
  if(!key)return;
  if(document.hidden){if(cho)anLuc=Date.now();else mo()}
  else{if(anLuc&&Date.now()-anLuc>60000)mo();anLuc=0}
});
addEventListener('pagehide',()=>{if(key)mo()});
