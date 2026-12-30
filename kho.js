'use strict';
// Mã hóa, đăng nhập, tự khóa
let key=null, salt=null, kho=null, hang=Promise.resolve(), cho=false, anLuc=0;
const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
const tuB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function taoKhoa(mk,pin,muoi){
  const goc=await crypto.subtle.importKey('raw',new TextEncoder().encode(mk+'\u0000'+pin),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:tuB64(muoi),iterations:600000},goc,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function maHoa(obj,k){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  return {iv:b64(iv),data:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(obj))))};
}
const giaiMa=async(x,k)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:tuB64(x.iv)},k,tuB64(x.data))));
const layMeta=k=>new Promise((ok,loi)=>{const r=db.transaction('meta').objectStore('meta').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>loi(r.error)});
function giaoDich(viec){return new Promise((ok,loi)=>{const t=db.transaction(['khoan','muc','meta'],'readwrite');t.oncomplete=ok;t.onabort=()=>loi(t.error);viec(n=>t.objectStore(n))})}

// Sửa trên bản sao, mã hóa, ghi xong mới dùng
function ghi(viec){
  const chay=async()=>{
    const k=key;if(!k)throw new Error('Đã khóa');
    const moiKho=structuredClone(kho);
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
async function khoa(){
  key=kho=null;khoan=[];muc=[];meta={};chon.clear();nhap=moi();tab='tongquan';thang=null;cho=false;
  document.body.classList.add('khoa');man.innerHTML='';
  const co=await layMeta('kho');
  const o=(id,nhan,them='')=>`<label>${nhan}<input id="${id}" type="password" required ${them}></label>`;
  const so='inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off"';
  man.innerHTML=`<form id="vao" class="the"><h1>🔒 Sổ chi tiêu</h1>
  ${co?'':'<p>Tạo mật khẩu và mã PIN để khóa sổ.</p><p class="canhbao">Quên mật khẩu hoặc PIN là mất toàn bộ dữ liệu, kể cả file sao lưu. Không ai lấy lại được.</p>'}
  ${o('mk','Mật khẩu'+(co?'':' (ít nhất 10 ký tự)'),co?'':'minlength="10"')}${co?'':o('mk2','Nhập lại mật khẩu')}
  ${o('pin','Mã PIN 6 số',so)}${co?'':o('pin2','Nhập lại PIN',so)+'<label class="tich"><input type="checkbox" required>Tôi đã ghi mật khẩu và PIN ở nơi an toàn</label>'}
  <button class="chinh rong">${co?'Mở sổ':'Tạo khóa'}</button><p id="loi" class="xoa" role="alert"></p>
  ${co?'<button type="button" class="rong" id="quen">Quên mật khẩu?</button>':''}</form>`;
}
async function dangNhap(){
  const nut=$('#vao .chinh'), bao=s=>{$('#loi').textContent=s;nut.disabled=false};
  nut.disabled=true;$('#loi').textContent='Đang xử lý…';
  const mk=$('#mk').value, pin=$('#pin').value, x=await layMeta('kho');
  if(x){
    const sai=await layMeta('sai')||{k:'sai',n:0,den:0};
    if(Date.now()<sai.den)return bao(`Nhập sai nhiều lần. Đợi ${Math.ceil((sai.den-Date.now())/1000)} giây.`);
    const k=await taoKhoa(mk,pin,x.salt);
    try{kho=await giaiMa(x,k)}catch{
      sai.n++;if(sai.n>=5)sai.den=Date.now()+Math.min(900,30*2**(sai.n-5))*1000;
      await giaoDich(s=>s('meta').put(sai));return bao('Sai mật khẩu hoặc mã PIN.');
    }
    await giaoDich(s=>s('meta').delete('sai'));key=k;salt=x.salt;
  }else{
    if(mk!==$('#mk2').value||pin!==$('#pin2').value)return bao('Hai lần nhập không giống nhau.');
    // Chuyển dữ liệu cũ: mã hóa, giải thử, rồi mới xóa bản cũ trong cùng một lần ghi
    const cu={muc:await doc('muc'),khoan:await doc('khoan'),meta:Object.fromEntries((await doc('meta')).map(a=>[a.k,a.v]))};
    const muoi=b64(crypto.getRandomValues(new Uint8Array(16))), k=await taoKhoa(mk,pin,muoi);
    const moiX={k:'kho',salt:muoi,...await maHoa(cu,k)};
    const thu=await giaiMa(moiX,k);
    if(thu.khoan.length!==cu.khoan.length)return bao('Chuyển dữ liệu thất bại. Dữ liệu cũ vẫn còn nguyên.');
    await giaoDich(s=>{s('meta').put(moiX);s('khoan').clear();s('muc').clear();s('meta').delete('moc');s('meta').delete('saoLuu')});
    key=k;salt=muoi;kho=thu;
  }
  document.body.classList.remove('khoa');await nap();ve();
}
async function moFile(f){
  if(f.phienBan!==2)return f;
  const mk=$('#fmk').value, pin=$('#fpin').value;
  const k=!mk&&!pin&&f.salt===salt?key:await taoKhoa(mk,pin,f.salt);
  return {app:f.app,...await giaiMa(f,k)};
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
    await giaoDich(s=>['khoan','muc','meta'].forEach(n=>s(n).clear()));
    await giaoDich(s=>MAC_DINH.forEach(m=>s('muc').put(m)));khoa();
  }
},true);
document.addEventListener('cancel',()=>cho=false,true);
// Rời app là khóa. Khi đang chọn file hoặc chia sẻ thì cho tối đa 60 giây
document.addEventListener('visibilitychange',()=>{
  if(!key)return;
  if(document.hidden){if(cho)anLuc=Date.now();else khoa()}
  else{if(anLuc&&Date.now()-anLuc>60000)khoa();anLuc=0}
});
addEventListener('pagehide',()=>{if(key)khoa()});
