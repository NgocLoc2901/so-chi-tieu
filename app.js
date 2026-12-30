'use strict';
const $=s=>document.querySelector(s), man=$('#man');
const MAC_DINH=[['anuong','Ăn uống'],['dilai','Đi lại'],['shopee','Mua đồ Shopee'],['hoadon','Hóa đơn'],['suckhoe','Sức khỏe'],['khac','Khác']].map(([id,ten])=>({id,ten}));
let db, khoan=[], muc=[], meta={}, tab='tongquan', nhap, chon=new Set(), che='thang', nam=new Date().getFullYear(), thang=null;

const tien=n=>n.toLocaleString('vi-VN')+' ₫';
const an=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hai=n=>String(n).padStart(2,'0');
const bayGio=()=>{const d=new Date();return `${d.getFullYear()}-${hai(d.getMonth()+1)}-${hai(d.getDate())}T${hai(d.getHours())}:${hai(d.getMinutes())}`};
const ngayVN=s=>s.slice(0,10).split('-').reverse().join('/');
const tong=a=>a.reduce((s,k)=>s+k.soTien,0);
const tenMuc=id=>(muc.find(m=>m.id===id)||{ten:'Khác'}).ten;
const maMoi=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);

function moDB(){return new Promise((ok,loi)=>{
  const r=indexedDB.open('so-chi-tieu',1);
  r.onupgradeneeded=()=>{const d=r.result;
    d.createObjectStore('khoan',{keyPath:'id'});
    const m=d.createObjectStore('muc',{keyPath:'id'});MAC_DINH.forEach(x=>m.put(x));
    d.createObjectStore('meta',{keyPath:'k'}).put({k:'moc',v:Date.now()});};
  r.onsuccess=()=>ok(r.result); r.onerror=()=>loi(r.error);
})}
// Mọi thay đổi trong một lần ghi: hoặc xong hết, hoặc không đổi gì
function ghi(viec){return new Promise((ok,loi)=>{
  const t=db.transaction(['khoan','muc','meta'],'readwrite');
  t.oncomplete=ok; t.onabort=()=>{alert('Không lưu được dữ liệu. Hãy kiểm tra bộ nhớ máy.');loi(t.error)};
  viec(n=>t.objectStore(n));
})}
function doc(n){return new Promise((ok,loi)=>{const r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>loi(r.error)})}
async function nap(){
  khoan=(await doc('khoan')).sort((a,b)=>b.thoiGian.localeCompare(a.thoiGian));
  const thuTu=id=>id==='khac'?2:MAC_DINH.some(m=>m.id===id)?0:1;
  const ds=MAC_DINH.map(m=>m.id);
  muc=(await doc('muc')).sort((a,b)=>thuTu(a.id)-thuTu(b.id)||ds.indexOf(a.id)-ds.indexOf(b.id));
  meta=Object.fromEntries((await doc('meta')).map(x=>[x.k,x.v]));
  chon=new Set([...chon].filter(id=>muc.some(m=>m.id===id)));
}
const dong=k=>`<button class="dong hang" data-a="sua" data-id="${an(k.id)}"><span>${an(tenMuc(k.mucId))}<small>${ngayVN(k.thoiGian)} ${k.thoiGian.slice(11,16)} ${an(k.ghiChu||'')}</small></span><b>${tien(k.soTien)}</b></button>`;
const canSaoLuu=()=>khoan.length&&Date.now()-(meta.saoLuu||meta.moc)>7*864e5;

const VE={
tongquan(){
  const h=bayGio(), ngay={};
  khoan.forEach(k=>(ngay[k.thoiGian.slice(0,10)]??=[]).push(k));
  return `<h1>Sổ chi tiêu</h1>${canSaoLuu()?'<div class="the">Đã hơn 7 ngày chưa sao lưu.<button class="chinh rong" data-a="saoluu">Sao lưu ngay</button></div>':''}
  <div class="the">Chi tháng này<div class="to">${tien(tong(khoan.filter(k=>k.thoiGian.startsWith(h.slice(0,7)))))}</div>Hôm nay: <b>${tien(tong(ngay[h.slice(0,10)]||[]))}</b></div>
  ${Object.entries(ngay).map(([d,a])=>`<h2 class="hang"><span>${ngayVN(d)}</span><span>${tien(tong(a))}</span></h2><div class="the">${a.map(dong).join('')}</div>`).join('')||'<p>Chưa có khoản chi nào. Bấm “Thêm” để ghi khoản đầu tiên.</p>'}`;
},
them(){
  return `<h1>${nhap.id?'Sửa khoản chi':'Thêm khoản chi'}</h1><div class="the to" id="so">${tien(+nhap.so)}</div>
  <div class="luoi">${['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(p=>`<button data-a="phim" data-id="${p}">${p}</button>`).join('')}</div>
  <div class="chip">${muc.map(m=>`<button class="${m.id===nhap.mucId?'chinh':''}" data-a="chonmuc" data-id="${an(m.id)}">${an(m.ten)}</button>`).join('')}</div>
  <input id="ghichu" placeholder="Ghi chú (không bắt buộc)" value="${an(nhap.ghiChu)}">
  <p><input id="luc" type="datetime-local" aria-label="Ngày giờ chi" value="${nhap.thoiGian||bayGio()}"></p>
  <button class="chinh rong" data-a="luu">Lưu</button>
  ${nhap.id?'<button class="rong xoa" data-a="xoakhoan">Xóa khoản này</button>':''}`;
},
thongke(){
  const a=khoan.filter(k=>chon.has(k.mucId));
  let h=`<h1>Thống kê</h1><div class="the"><div class="hang"><button data-a="tatca">Chọn tất cả</button><button data-a="bochon">Bỏ chọn</button></div>
  ${muc.map(m=>`<label class="tich"><input type="checkbox" data-muc="${an(m.id)}" ${chon.has(m.id)?'checked':''}>${an(m.ten)}</label>`).join('')}</div>`;
  if(!khoan.length) return h+'<p>Chưa có dữ liệu. Hãy thêm vài khoản chi trước.</p>';
  if(!chon.size) return h+'<p>Tích ít nhất một mục ở trên để xem thống kê.</p>';
  h+=`<div class="the">Tổng từ trước đến nay<div class="to">${tien(tong(a))}</div>
  ${chon.size>1?muc.filter(m=>chon.has(m.id)).map(m=>`<div class="hang"><span>${an(m.ten)}</span><b>${tien(tong(a.filter(k=>k.mucId===m.id)))}</b></div>`).join(''):''}</div>
  <div class="hang"><button class="rong ${che==='thang'?'chinh':''}" data-a="che" data-id="thang">Theo tháng</button><button class="rong ${che==='nam'?'chinh':''}" data-a="che" data-id="nam">Theo năm</button></div>`;
  if(!a.length) return h+'<p>Các mục đã tích chưa có khoản chi nào.</p>';
  const cacNam=[...new Set(a.map(k=>+k.thoiGian.slice(0,4)))].sort((x,y)=>y-x);
  if(che==='nam') return h+`<div class="the">${cacNam.map(n=>`<div class="hang"><span>Năm ${n}</span><b>${tien(tong(a.filter(k=>k.thoiGian.startsWith(n+'-'))))}</b></div>`).join('')}</div>`;
  if(!cacNam.includes(nam)) nam=cacNam[0];
  const theo=Array.from({length:12},(_,i)=>a.filter(k=>k.thoiGian.startsWith(`${nam}-${hai(i+1)}`)));
  const max=Math.max(...theo.map(tong));
  h+=`<p><select id="nam" aria-label="Chọn năm">${cacNam.map(n=>`<option value="${n}" ${n===nam?'selected':''}>Năm ${n}</option>`).join('')}</select></p>
  <div class="the bieudo">${theo.map((t,i)=>`<button class="cot ${thang===i?'chon':''}" data-a="thang" data-id="${i}"><span class="khung"><i style="height:${tong(t)?Math.max(3,tong(t)/max*140):0}px"></i></span><b>Th ${i+1}</b>${tien(tong(t))}</button>`).join('')}</div>`;
  if(thang!==null) h+=`<h2>Tháng ${thang+1}/${nam}</h2><div class="the">${theo[thang].map(dong).join('')||'Không có khoản chi.'}</div>`;
  return h;
},
caidat(){
  return `<h1>Cài đặt</h1><h2>Mục chi</h2><div class="the">${muc.map(m=>`<div class="hang"><span>${an(m.ten)}</span><span><button data-a="doiten" data-id="${an(m.id)}">Đổi tên</button> ${m.id==='khac'?'':`<button class="xoa" data-a="xoamuc" data-id="${an(m.id)}">Xóa</button>`}</span></div>`).join('')}<button class="rong" data-a="themmuc">Thêm mục</button></div>
  <h2>Dữ liệu</h2><div class="the">Sao lưu lần cuối: ${meta.saoLuu?new Date(meta.saoLuu).toLocaleDateString('vi-VN'):'chưa lần nào'}${canSaoLuu()?' <b class="xoa">(nên sao lưu ngay)</b>':''}
  <button class="chinh rong" data-a="saoluu">Sao lưu (JSON)</button><button class="rong" data-a="csv">Xuất CSV cho Excel</button>
  <p>Khôi phục từ file sao lưu:<input type="file" id="tep" accept=".json,application/json"></p></div>`;
}};
function ve(){
  man.innerHTML=VE[tab]();
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('chon',b.dataset.tab===tab));
}
const moi=()=>({so:'',mucId:'anuong',ghiChu:'',thoiGian:''});
function giuNhap(){if(tab==='them'&&$('#ghichu'))nhap.ghiChu=$('#ghichu').value}

async function xuat(ten,noiDung,kieu){
  const f=new File([noiDung],ten,{type:kieu});
  if(navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return true}
    catch(e){if(e.name==='AbortError')return false}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=ten;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);return true;
}
function hopLe(d){
  const chuoi=x=>typeof x==='string'&&x;
  if(!d||d.app!=='so-chi-tieu'||!Array.isArray(d.muc)||!Array.isArray(d.khoan))return false;
  if(!d.muc.every(m=>m&&chuoi(m.id)&&chuoi(m.ten)))return false;
  const ids=new Set(d.muc.map(m=>m.id));
  return ids.has('khac')&&d.khoan.every(k=>k&&chuoi(k.id)&&Number.isSafeInteger(k.soTien)&&k.soTien>0&&ids.has(k.mucId)&&/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(k.thoiGian));
}
const VIEC={
phim(p){nhap.so=p==='⌫'?nhap.so.slice(0,-1):(nhap.so+p).replace(/^0+/,'').slice(0,12);$('#so').textContent=tien(+nhap.so);return false},
chonmuc(id){nhap.mucId=id},
async luu(){
  if(!+nhap.so){alert('Hãy nhập số tiền lớn hơn 0.');return false}
  const k={id:nhap.id||maMoi(),soTien:+nhap.so,mucId:nhap.mucId,ghiChu:nhap.ghiChu.trim(),thoiGian:nhap.thoiGian||bayGio()};
  await ghi(s=>s('khoan').put(k));nhap=moi();tab='tongquan';
},
sua(id){const k=khoan.find(x=>x.id===id);nhap={...k,so:String(k.soTien),ghiChu:k.ghiChu||''};tab='them';scrollTo(0,0)},
async xoakhoan(){if(!confirm('Xóa khoản chi này?'))return false;await ghi(s=>s('khoan').delete(nhap.id));nhap=moi();tab='tongquan'},
tatca(){chon=new Set(muc.map(m=>m.id))}, bochon(){chon.clear()},
che(v){che=v}, thang(i){thang=+i},
async themmuc(){const ten=prompt('Tên mục mới:')?.trim();if(ten)await ghi(s=>s('muc').put({id:maMoi(),ten}))},
async doiten(id){const ten=prompt('Tên mới:',tenMuc(id))?.trim();if(ten)await ghi(s=>s('muc').put({id,ten}))},
async xoamuc(id){
  if(!confirm(`Xóa mục “${tenMuc(id)}”? Các khoản chi trong mục sẽ chuyển sang Khác.`))return false;
  await ghi(s=>{s('muc').delete(id);khoan.filter(k=>k.mucId===id).forEach(k=>s('khoan').put({...k,mucId:'khac'}))});
  if(nhap.mucId===id)nhap.mucId='khac';
},
async saoluu(){
  if(await xuat(`so-chi-tieu-${bayGio().slice(0,10)}.json`,JSON.stringify({app:'so-chi-tieu',phienBan:1,muc,khoan}),'application/json'))
    await ghi(s=>s('meta').put({k:'saoLuu',v:Date.now()}));
},
async csv(){
  const o=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const dongCSV=[['Ngày','Giờ','Mục','Số tiền','Ghi chú'],...khoan.map(k=>[ngayVN(k.thoiGian),k.thoiGian.slice(11,16),tenMuc(k.mucId),k.soTien,k.ghiChu||''])];
  await xuat('so-chi-tieu.csv','\ufeff'+dongCSV.map(r=>r.map(o).join(',')).join('\r\n'),'text/csv');
}};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||!db)return;
  giuNhap();
  if(b.dataset.tab){tab=b.dataset.tab;if(tab==='them')nhap=moi();scrollTo(0,0);return ve()}
  b.disabled=true;
  try{if(await VIEC[b.dataset.a](b.dataset.id)!==false){await nap();ve()}}
  finally{b.disabled=false}
});
document.addEventListener('change',async e=>{
  const t=e.target;giuNhap();
  if(t.id==='luc')nhap.thoiGian=t.value;
  if(t.dataset.muc){t.checked?chon.add(t.dataset.muc):chon.delete(t.dataset.muc);ve()}
  if(t.id==='nam'){nam=+t.value;thang=null;ve()}
  if(t.id==='tep'&&t.files[0]){
    let d;try{d=JSON.parse(await t.files[0].text())}catch{}
    t.value='';
    if(!hopLe(d))return alert('File không đúng hoặc bị hỏng. Dữ liệu hiện tại vẫn giữ nguyên.');
    if(!confirm(`Ghi đè toàn bộ dữ liệu bằng ${d.khoan.length} khoản chi trong file?`))return;
    await ghi(s=>{s('khoan').clear();s('muc').clear();d.muc.forEach(m=>s('muc').put(m));d.khoan.forEach(k=>s('khoan').put(k))});
    await nap();ve();alert('Đã khôi phục xong.');
  }
});
nhap=moi();
moDB().then(async d=>{db=d;await nap();ve();navigator.storage?.persist?.()})
  .catch(()=>man.textContent='Không mở được dữ liệu. Đừng dùng chế độ ẩn danh, rồi tải lại trang.');
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
