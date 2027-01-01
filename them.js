'use strict';
const TQ0=()=>['Uống đủ nước','Đọc sách','Tập thể dục','Học lập trình'].map((ten,i)=>({id:'tq'+i,ten,ngay:[]}));
const ds=n=>kho[n]||(n==='tq'?TQ0():[]);
const ngayTruoc=i=>{const d=new Date();d.setDate(d.getDate()-i);return `${d.getFullYear()}-${hai(d.getMonth()+1)}-${hai(d.getDate())}`};
const dau=t=>`<button data-tab="home">‹ Trang chủ</button><h1>${t}</h1>`;
const nutXoa=(n,id)=>`<button class="xoa" data-a="bo" data-id="${n}:${an(id)}" aria-label="Xóa">✕</button>`;
const gio=p=>`${Math.floor(p/60)} giờ ${p%60} phút`;
const APP=[['congviec','✅','Công việc','#2f5fe0'],['tongquan','💰','Tài chính','#128a5b'],['thoiquen','🔥','Thói quen','#e4632a'],['giacngu','🌙','Giấc ngủ, thời gian','#6a3fd1'],['nhatky','📔','Nhật ký','#c93a74'],['caidat','⚙️','Cài đặt','#59607d']];
Object.assign(VE,{
home:()=>`<h1>Chào bạn!</h1><p>${new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'numeric'})}</p><div class="apps">${APP.map(([t,i,ten,m])=>`<button data-tab="${t}"><span style="background:${m}">${i}</span>${ten}</button>`).join('')}</div>`,
congviec(){
  const a=[...ds('cv')].sort((x,y)=>(y.gap-x.gap)||(x.han||'9').localeCompare(y.han||'9'));
  const h=c=>`<div class="hang"><button data-a="xong" data-id="${an(c.id)}" aria-label="Đánh dấu xong">${c.xong?'☑':'☐'}</button><span class="gian">${c.gap?'❗ ':''}${an(c.ten)}<br><small class="${!c.xong&&c.han&&c.han<ngayTruoc(0)?'xoa':''}">${c.han?'Hạn '+ngayVN(c.han):''}</small></span>${nutXoa('cv',c.id)}</div>`;
  return dau('Công việc')+`<div class="the"><input id="cvten" placeholder="Việc cần làm"><input id="cvhan" type="date" aria-label="Thời hạn"><label class="tich"><input type="checkbox" id="cvgap">Quan trọng</label><button class="chinh rong" data-a="themcv">Thêm việc</button></div>
  <div class="the">${a.filter(c=>!c.xong).map(h).join('')||'Không còn việc nào.'}</div><details class="the"><summary>Đã xong (${a.filter(c=>c.xong).length})</summary>${a.filter(c=>c.xong).map(h).join('')}</details>`;
},
thoiquen(){
  const nay=ngayTruoc(0);
  const chuoi=t=>{let i=t.ngay.includes(nay)?0:1,n=0;while(t.ngay.includes(ngayTruoc(i++)))n++;return n};
  return dau('Thói quen')+`<div class="the">${ds('tq').map(t=>`<div class="hang"><button class="${t.ngay.includes(nay)?'chinh':''}" data-a="lam" data-id="${an(t.id)}" aria-label="Đánh dấu hôm nay">${t.ngay.includes(nay)?'✓':'○'}</button><span class="gian">${an(t.ten)}<br><small>🔥 ${chuoi(t)} ngày liên tiếp</small></span>${nutXoa('tq',t.id)}</div>`).join('')}</div><div class="the"><input id="tqten" placeholder="Thói quen mới"><button class="rong" data-a="themtq">Thêm</button></div>`;
},
giacngu(){
  const ngu=[...ds('ngu')].sort((a,b)=>b.ngu.localeCompare(a.ngu)), dang=ngu.find(x=>!x.thuc);
  const phut=x=>Math.round((new Date(x.thuc)-new Date(x.ngu))/6e4);
  const tuan=ds('hd').filter(x=>x.ngay>=ngayTruoc(6)), tong={};tuan.forEach(x=>tong[x.ten]=(tong[x.ten]||0)+x.phut);
  return dau('Giấc ngủ, thời gian')+`<div class="the"><button class="chinh rong" data-a="ngu">${dang?'☀️ Đã dậy':'🌙 Đi ngủ'}</button>${ngu.slice(0,7).map(x=>`<div class="hang"><span class="gian">${ngayVN(x.ngu)} ${x.ngu.slice(11)} → ${x.thuc?x.thuc.slice(11):'…'}<br><small>${x.thuc?gio(phut(x)):'Đang ngủ'}</small></span>${nutXoa('ngu',x.id)}</div>`).join('')}</div>
  <h2>Thời gian hoạt động</h2><div class="the"><input id="hdten" placeholder="Hoạt động, ví dụ Đi làm"><input id="hdphut" inputmode="numeric" placeholder="Số phút"><button class="rong" data-a="themhd">Ghi</button></div>
  <h2>Tổng kết 7 ngày</h2><div class="the">${Object.entries(tong).map(([t,p])=>`<div class="hang"><span class="gian">${an(t)}</span><b>${gio(p)}</b></div>`).join('')||'Chưa có dữ liệu.'}</div>`;
},
nhatky:()=>dau('Nhật ký')+`<div class="the"><select id="nkloai" aria-label="Loại ghi chép"><option>Suy nghĩ</option><option>Ý tưởng</option><option>Đã học</option></select><textarea id="nkchu" rows="4" placeholder="Viết gì đó…"></textarea><button class="chinh rong" data-a="themnk">Lưu</button></div><input id="timnk" type="search" placeholder="🔍 Tìm ghi chú cũ" aria-label="Tìm ghi chú">${[...ds('nk')].reverse().map(x=>`<div class="the ghi"><div class="hang"><small>${an(x.loai)} · ${ngayVN(x.luc)}</small>${nutXoa('nk',x.id)}</div><p>${an(x.chu)}</p></div>`).join('')}`
});
const them=(n,o)=>ghi(s=>s(n).put({id:maMoi(),...o}));
const chu=id=>$('#'+id).value.trim();
Object.assign(VIEC,{
async themcv(){if(!chu('cvten'))return false;await them('cv',{ten:chu('cvten'),han:$('#cvhan').value,gap:$('#cvgap').checked,xong:false})},
async xong(id){const c=ds('cv').find(x=>x.id===id);await ghi(s=>s('cv').put({id,xong:!c.xong}))},
async themtq(){if(!chu('tqten'))return false;await them('tq',{ten:chu('tqten'),ngay:[]})},
async lam(id){const t=ds('tq').find(x=>x.id===id), n=ngayTruoc(0);await ghi(s=>s('tq').put({id,ngay:t.ngay.includes(n)?t.ngay.filter(d=>d!==n):[...t.ngay,n]}))},
async ngu(){const d=ds('ngu').find(x=>!x.thuc);if(d)await ghi(s=>s('ngu').put({id:d.id,thuc:bayGio()}));else await them('ngu',{ngu:bayGio()})},
async themhd(){const p=parseInt(chu('hdphut'),10);if(!chu('hdten')||!(p>0&&p<=1440)){alert('Nhập tên và số phút (1–1440).');return false}await them('hd',{ten:chu('hdten'),phut:p,ngay:ngayTruoc(0)})},
async themnk(){if(!chu('nkchu'))return false;await them('nk',{loai:$('#nkloai').value,chu:chu('nkchu'),luc:bayGio()})},
async bo(v){const i=v.indexOf(':');if(!confirm('Xóa mục này?'))return false;await ghi(s=>s(v.slice(0,i)).delete(v.slice(i+1)))}
});
document.addEventListener('input',e=>{if(e.target.id==='timnk'){const q=boDau(e.target.value);document.querySelectorAll('.ghi').forEach(o=>o.hidden=!boDau(o.textContent).includes(q))}});
