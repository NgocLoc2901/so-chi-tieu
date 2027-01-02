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
function doc(n){return new Promise((ok,loi)=>{const r=db.transaction(n).objectStore(n).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>loi(r.error)})}
async function nap(){
  if(!kho)return;
  khoan=[...kho.khoan].sort((a,b)=>b.thoiGian.localeCompare(a.thoiGian));
  const ds=MAC_DINH.map(m=>m.id), thuTu=id=>id==='khac'?99:ds.includes(id)?ds.indexOf(id):50;
  muc=[...kho.muc].sort((a,b)=>thuTu(a.id)-thuTu(b.id));
  meta=kho.meta;
  chon=new Set([...chon].filter(id=>muc.some(m=>m.id===id)));
}
const BIEU={anuong:'🍜',dilai:'🛵',shopee:'🛍️',hoadon:'🧾',suckhoe:'💊',khac:'📦'};
const mauIcon=id=>({anuong:'#ffb74d',dilai:'#4fc3f7',shopee:'#ff8a65',hoadon:'#aed581',suckhoe:'#f48fb1',khac:'#b39ddb'})[id]||`hsl(${[...String(id)].reduce((t,c)=>(t*31+c.charCodeAt(0))%360,0)} 70% 72%)`;
const hinh=m=>m?.anh?.startsWith('data:image/')?`<img class="av" alt="" src="${an(m.anh)}">`:`<span class="av" style="background:${mauIcon(m?.id)}">${BIEU[m?.id]||an([...(m?.ten||'?')][0])}</span>`;
let anSo=false, thangNgay='', ngayChon='';
const coDinh=()=>kho.codinh||[];
const boDau=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function soSanh(){
  const d=new Date(), t=bayGio().slice(0,7);
  d.setDate(1);d.setMonth(d.getMonth()-1);
  const tr=`${d.getFullYear()}-${hai(d.getMonth()+1)}`;
  const cua=(p,id)=>tong(khoan.filter(k=>k.thoiGian.startsWith(p)&&(!id||k.mucId===id)));
  const chu=x=>anSo?'••••••':x===0?'bằng nhau':`<span class="${x>0?'xoa':'it'}">${x>0?'▲ nhiều hơn':'▼ ít hơn'} ${tien(Math.abs(x))}</span>`;
  if(!cua(tr)) return '<div class="the">Tháng trước chưa có dữ liệu để so sánh.</div>';
  return `<details class="the"><summary>So với tháng trước: ${chu(cua(t)-cua(tr))}</summary><p><small>Tháng này tính đến hôm nay, so với cả tháng trước.</small></p>${muc.filter(m=>cua(t,m.id)||cua(tr,m.id)).map(m=>`<div class="hang">${hinh(m)}<span class="gian">${an(m.ten)}</span>${chu(cua(t,m.id)-cua(tr,m.id))}</div>`).join('')}</details>`;
}
function theCoDinh(){
  if(!coDinh().length) return '';
  const t=bayGio().slice(0,7);
  return `<div class="the"><b>Khoản cố định tháng này</b>${coDinh().map(c=>{const roi=khoan.some(k=>k.cdId===c.id&&k.thoiGian.startsWith(t));return `<div class="hang"><span class="gian">${an(c.ten)}<br><small>${anSo?'••••••':tien(c.soTien)}</small></span><button class="${roi?'':'chinh'}" data-a="ghicd" data-id="${an(c.id)}">${roi?'✓ Đã ghi':'Ghi'}</button></div>`}).join('')}</div>`;
}
function tim(q){
  const chu=boDau(q.trim()), so=/^[\d.,\s₫]+$/.test(chu)?chu.replace(/\D/g,''):'';
  $('#ds').hidden=!!chu;
  const a=chu?khoan.filter(k=>boDau(k.ghiChu||'').includes(chu)||(so&&String(k.soTien).includes(so))):[];
  $('#kq').innerHTML=chu?`<p>${a.length} khoản, tổng ${tien(tong(a))}</p><div class="the">${a.map(dong).join('')||'Không tìm thấy.'}</div>`:'';
}
document.addEventListener('input',e=>{if(key&&e.target.id==='tim')tim(e.target.value)});
const dong=k=>`<button class="dong hang" data-a="sua" data-id="${an(k.id)}">${hinh(muc.find(m=>m.id===k.mucId))}<span class="gian">${an(tenMuc(k.mucId))}<small>${ngayVN(k.thoiGian)} ${k.thoiGian.slice(11,16)} ${an(k.ghiChu||'')}</small></span><b>${tien(k.soTien)}</b></button>`;
const canSaoLuu=()=>khoan.length&&Date.now()-(meta.saoLuu||meta.moc)>7*864e5;

const VE={
tongquan(){
  const h=bayGio(), ngay={};
  khoan.forEach(k=>(ngay[k.thoiGian.slice(0,10)]??=[]).push(k));
  const s=n=>anSo?'••••••':tien(n);
  return `<header><h1>Sổ chi tiêu</h1></header>
  <div class="the noi"><div class="hang"><span>Chi tháng này</span><button data-a="mat">${anSo?'Hiện':'Ẩn'} số</button></div><div class="to">${s(tong(khoan.filter(k=>k.thoiGian.startsWith(h.slice(0,7)))))}</div>Hôm nay: <b>${s(tong(ngay[h.slice(0,10)]||[]))}</b></div>
  <div class="the tat">${[['data-tab="them"','➕','Ghi chi'],['data-tab="thongke"','📊','Thống kê'],['data-a="saoluu"','💾','Sao lưu'],['data-tab="caidat"','🗂️','Mục chi']].map(([a,b,c])=>`<button ${a}><span class="av">${b}</span>${c}</button>`).join('')}</div>
  ${canSaoLuu()?'<div class="the canhbao">Đã hơn 7 ngày chưa sao lưu.</div>':''}
  ${soSanh()}${theCoDinh()}
  <input id="tim" type="search" aria-label="Tìm khoản chi" placeholder="🔍 Tìm theo ghi chú hoặc số tiền"><div id="kq"></div><div id="ds">
  ${Object.entries(ngay).map(([d,a])=>`<h2 class="hang"><span>${ngayVN(d)}</span><span>${tien(tong(a))}</span></h2><div class="the">${a.map(dong).join('')}</div>`).join('')||'<p>Chưa có khoản chi nào. Bấm “Thêm” để ghi khoản đầu tiên.</p>'}</div>`;
},
them(){
  return `<h1>${nhap.id?'Sửa khoản chi':'Thêm khoản chi'}</h1><div class="the to" id="so">${tien(+nhap.so)}</div>
  <div class="luoi">${['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(p=>`<button data-a="phim" data-id="${p}">${p}</button>`).join('')}</div>
  <div class="chip">${muc.map(m=>`<button class="${m.id===nhap.mucId?'chinh':''}" data-a="chonmuc" data-id="${an(m.id)}">${hinh(m)} ${an(m.ten)}</button>`).join('')}</div>
  <input id="ghichu" placeholder="Ghi chú (không bắt buộc)" value="${an(nhap.ghiChu)}">
  <p><input id="luc" type="datetime-local" aria-label="Ngày giờ chi" value="${nhap.thoiGian||bayGio()}"></p>
  <button class="chinh rong" data-a="luu">Lưu</button>
  ${nhap.id?'<button class="rong xoa" data-a="xoakhoan">Xóa khoản này</button>':''}`;
},
thongke(){
  const a=khoan.filter(k=>chon.has(k.mucId));
  let h=`<h1>Thống kê</h1><div class="the"><div class="hang"><button data-a="tatca">Chọn tất cả</button><button data-a="bochon">Bỏ chọn</button></div>
  ${muc.map(m=>`<label class="tich"><input type="checkbox" data-muc="${an(m.id)}" ${chon.has(m.id)?'checked':''}>${hinh(m)}${an(m.ten)}</label>`).join('')}</div>`;
  if(!khoan.length) return h+'<p>Chưa có dữ liệu. Hãy thêm vài khoản chi trước.</p>';
  if(!chon.size) return h+'<p>Tích ít nhất một mục ở trên để xem thống kê.</p>';
  h+=`<div class="the">Tổng từ trước đến nay<div class="to">${tien(tong(a))}</div>
  ${chon.size>1?muc.filter(m=>chon.has(m.id)).map(m=>`<div class="hang"><span>${an(m.ten)}</span><b>${tien(tong(a.filter(k=>k.mucId===m.id)))}</b></div>`).join(''):''}</div>
  <div class="hang"><button class="rong ${che==='thang'?'chinh':''}" data-a="che" data-id="thang">Theo tháng</button><button class="rong ${che==='nam'?'chinh':''}" data-a="che" data-id="nam">Theo năm</button><button class="rong ${che==='ngay'?'chinh':''}" data-a="che" data-id="ngay">Lịch</button><button class="rong ${che==='tron'?'chinh':''}" data-a="che" data-id="tron">Biểu đồ tròn</button></div>`;
  if(!a.length) return h+'<p>Các mục đã tích chưa có khoản chi nào.</p>';
  const cacNam=[...new Set(a.map(k=>+k.thoiGian.slice(0,4)))].sort((x,y)=>y-x);
  if(che==='nam') return h+`<div class="the">${cacNam.map(n=>`<div class="hang"><span>Năm ${n}</span><b>${tien(tong(a.filter(k=>k.thoiGian.startsWith(n+'-'))))}</b></div>`).join('')}</div>`;
  if(che==='tron'||che==='ngay'){
    thangNgay||=bayGio().slice(0,7);
    const t=a.filter(k=>k.thoiGian.startsWith(thangNgay));
    h+=`<p><input type="month" id="tn" aria-label="Chọn tháng" value="${thangNgay}"></p>`;
    if(che==='tron'){
      if(!t.length) return h+'<p>Tháng này không có khoản chi.</p>';
      const mau=['#e53935','#039be5','#43a047','#fb8c00','#8e24aa','#fdd835','#00897b','#6d4c41','#3949ab','#d81b60'], ca=tong(t);
      const p=muc.map(m=>({m,so:tong(t.filter(k=>k.mucId===m.id))})).filter(x=>x.so).sort((x,y)=>y.so-x.so);
      let g=0;const lat=p.map((x,i)=>{const dau=g;g+=x.so/ca*100;return `${mau[i%10]} ${dau}% ${g}%`});
      return h+`<div class="the"><div class="tron" role="img" aria-label="Tỷ lệ chi theo mục" style="background:conic-gradient(${lat})"><div><b>${tien(ca)}</b></div></div>${p.map((x,i)=>`<div class="hang"><i class="o" style="background:${mau[i%10]}"></i><span class="gian">${an(x.m.ten)}</span><span>${Math.round(x.so/ca*100)}%</span><b>${tien(x.so)}</b></div>`).join('')}</div>`;
    }
    const [y,th]=thangNgay.split('-').map(Number), trong=(new Date(y,th-1,1).getDay()+6)%7, so=new Date(y,th,0).getDate();
    const gon=n=>n>=1e6?+(n/1e6).toFixed(1)+'tr':n>=1e3?Math.round(n/1e3)+'k':n;
    let o=['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(trong);
    for(let d=1;d<=so;d++){const n=`${thangNgay}-${hai(d)}`,c=tong(t.filter(k=>k.thoiGian.startsWith(n)));
      o+=`<button class="${n===ngayChon?'chon':''}" data-a="ngay" data-id="${n}">${d}<small>${c?gon(c):''}</small></button>`}
    h+=`<div class="the lich">${o}</div>`;
    if(ngayChon.startsWith(thangNgay)){const x=t.filter(k=>k.thoiGian.startsWith(ngayChon));h+=`<h2 class="hang"><span>${ngayVN(ngayChon)}</span><span>${tien(tong(x))}</span></h2><div class="the">${x.map(dong).join('')||'Không có khoản chi.'}</div>`}
    return h;
  }
  if(!cacNam.includes(nam)) nam=cacNam[0];
  const theo=Array.from({length:12},(_,i)=>a.filter(k=>k.thoiGian.startsWith(`${nam}-${hai(i+1)}`)));
  const max=Math.max(...theo.map(tong));
  h+=`<p><select id="nam" aria-label="Chọn năm">${cacNam.map(n=>`<option value="${n}" ${n===nam?'selected':''}>Năm ${n}</option>`).join('')}</select></p>
  <div class="the bieudo">${theo.map((t,i)=>`<button class="cot ${thang===i?'chon':''}" data-a="thang" data-id="${i}"><span class="khung"><i style="height:${tong(t)?Math.max(3,tong(t)/max*140):0}px"></i></span><b>Th ${i+1}</b>${tien(tong(t))}</button>`).join('')}</div>`;
  if(thang!==null) h+=`<h2>Tháng ${thang+1}/${nam}</h2><div class="the">${theo[thang].map(dong).join('')||'Không có khoản chi.'}</div>`;
  return h;
},
caidat(){
  return `<h1>Cài đặt</h1><h2>Mục chi</h2><div class="the">${muc.map(m=>`<div class="hang">${hinh(m)}<span class="gian">${an(m.ten)}</span><span><label class="anh">Ảnh<input type="file" accept="image/*" data-anh="${an(m.id)}" hidden></label> <button data-a="doiten" data-id="${an(m.id)}">Đổi tên</button> ${m.id==='khac'?'':`<button class="xoa" data-a="xoamuc" data-id="${an(m.id)}">Xóa</button>`}</span></div>`).join('')}<button class="rong" data-a="themmuc">Thêm mục</button></div>
  <h2>Khoản chi cố định</h2><div class="the">${coDinh().map(c=>`<div class="hang"><span class="gian">${an(c.ten)}: ${tien(c.soTien)}<br><small>${an(tenMuc(c.mucId))}</small></span><button class="xoa" data-a="xoacd" data-id="${an(c.id)}">Xóa</button></div>`).join('')}
  <input id="cdten" placeholder="Tên, ví dụ Tiền nhà" aria-label="Tên khoản cố định"><input id="cdso" inputmode="numeric" placeholder="Số tiền (đồng)" aria-label="Số tiền"><select id="cdmuc" aria-label="Mục">${muc.map(m=>`<option value="${an(m.id)}" ${m.id==='hoadon'?'selected':''}>${an(m.ten)}</option>`).join('')}</select><button class="rong" data-a="themcd">Thêm khoản cố định</button></div>
  <button class="rong" data-a="khoa">Khóa sổ ngay 🔒</button>
  <h2>Dữ liệu</h2><div class="the">Sao lưu lần cuối: ${meta.saoLuu?new Date(meta.saoLuu).toLocaleDateString('vi-VN'):'chưa lần nào'}${canSaoLuu()?' <b class="xoa">(nên sao lưu ngay)</b>':''}
  <button class="chinh rong" data-a="saoluu">Sao lưu (JSON)</button><button class="rong" data-a="csv">Xuất CSV cho Excel</button>
  <p>Khôi phục từ file sao lưu:<input type="file" id="tep" accept=".json,application/json"></p></div>`;
}};
function ve(){
  if(!key)return;
  document.body.classList.toggle('ngoai',!['tongquan','them','thongke','caidat'].includes(tab));
  man.innerHTML=VE[tab]();
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('chon',b.dataset.tab===tab));
}
const moi=()=>({so:'',mucId:'anuong',ghiChu:'',thoiGian:''});
function giuNhap(){if(tab==='them'&&$('#ghichu'))nhap.ghiChu=$('#ghichu').value}

async function xuat(ten,noiDung,kieu){
  const f=new File([noiDung],ten,{type:kieu});
  if(navigator.canShare?.({files:[f]})){
    cho=true;
    try{await navigator.share({files:[f]});return true}
    catch(e){if(e.name==='AbortError')return false}
    finally{cho=false}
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
ngay(n){ngayChon=n},
khoa(){mo();return false},
async themcd(){
  const ten=$('#cdten').value.trim(), soTien=+$('#cdso').value.replace(/\D/g,'');
  if(!ten||!soTien||!Number.isSafeInteger(soTien)){alert('Hãy nhập tên và số tiền.');return false}
  const mucId=$('#cdmuc').value;await ghi(s=>s('codinh').put({id:maMoi(),ten,soTien,mucId}));
},
async xoacd(id){if(!confirm('Xóa khoản cố định này? Các khoản đã ghi vẫn giữ nguyên.'))return false;await ghi(s=>s('codinh').delete(id))},
async ghicd(id){
  const c=coDinh().find(x=>x.id===id);
  if(khoan.some(k=>k.cdId===id&&k.thoiGian.startsWith(bayGio().slice(0,7)))&&!confirm('Tháng này đã ghi rồi. Ghi thêm lần nữa?'))return false;
  await ghi(s=>s('khoan').put({id:maMoi(),cdId:id,soTien:c.soTien,mucId:c.mucId,ghiChu:c.ten,thoiGian:bayGio()}));
},
mat(){anSo=!anSo},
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
  await ghi(s=>{s('muc').delete(id);khoan.filter(k=>k.mucId===id).forEach(k=>s('khoan').put({...k,mucId:'khac'}));coDinh().filter(c=>c.mucId===id).forEach(c=>s('codinh').put({...c,mucId:'khac'}))});
  if(nhap.mucId===id)nhap.mucId='khac';
},
async saoluu(){
  if(await xuat(`so-chi-tieu-${bayGio().slice(0,10)}.json`,JSON.stringify({app:'so-chi-tieu',phienBan:2,salt,...await maHoa(kho,key)}),'application/json'))
    await ghi(s=>s('meta').put({k:'saoLuu',v:Date.now()}));
},
async csv(){
  const o=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const dongCSV=[['Ngày','Giờ','Mục','Số tiền','Ghi chú'],...khoan.map(k=>[ngayVN(k.thoiGian),k.thoiGian.slice(11,16),tenMuc(k.mucId),k.soTien,k.ghiChu||''])];
  await xuat('so-chi-tieu.csv','\ufeff'+dongCSV.map(r=>r.map(o).join(',')).join('\r\n'),'text/csv');
}};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||!key)return;
  giuNhap();
  if(b.dataset.tab){tab=b.dataset.tab;if(tab==='them')nhap=moi();scrollTo(0,0);return ve()}
  b.disabled=true;
  try{if(await VIEC[b.dataset.a](b.dataset.id)!==false){await nap();ve()}}
  finally{b.disabled=false}
});
document.addEventListener('change',async e=>{
  const t=e.target;if(!key)return;giuNhap();cho=false;
  if(t.dataset.anh&&t.files[0]){try{const anh=await thuNho(t.files[0]);await ghi(s=>s('muc').put({id:t.dataset.anh,anh}));await nap();ve()}catch{alert('Không dùng được ảnh này.')}}
  if(t.id==='tn'){thangNgay=t.value;ve()}
  if(t.id==='luc')nhap.thoiGian=t.value;
  if(t.dataset.muc){t.checked?chon.add(t.dataset.muc):chon.delete(t.dataset.muc);ve()}
  if(t.id==='nam'){nam=+t.value;thang=null;ve()}
  if(t.id==='tep'&&t.files[0]){
    let d;try{d=await moFile(JSON.parse(await t.files[0].text()))}catch{}
    t.value='';
    if(!hopLe(d))return alert('File hỏng, hoặc sai mật khẩu/PIN của file. Dữ liệu hiện tại vẫn giữ nguyên.');
    if(!confirm(`Ghi đè toàn bộ dữ liệu bằng ${d.khoan.length} khoản chi trong file?`))return;
    await ghi(s=>{s('khoan').clear();s('muc').clear();d.muc.forEach(m=>s('muc').put(m));d.khoan.forEach(k=>s('khoan').put(k));for(const n of ['cv','tq','ngu','hd','nk','tt','sk','ct'])if(Array.isArray(d[n])){s(n).clear();d[n].filter(x=>x&&typeof x.id==='string').forEach(x=>s(n).put(x))}if(Array.isArray(d.codinh)){s('codinh').clear();d.codinh.filter(c=>c&&c.id&&c.ten&&Number.isSafeInteger(c.soTien)&&c.soTien>0).forEach(c=>s('codinh').put(c))}});
    await nap();ve();alert('Đã khôi phục xong.');
  }
});
nhap=moi();
moDB().then(d=>{db=d;navigator.storage?.persist?.();return mo()})
  .catch(()=>man.textContent='Không mở được dữ liệu. Đừng dùng chế độ ẩn danh, rồi tải lại trang.');
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
