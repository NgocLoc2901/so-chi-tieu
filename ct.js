'use strict';
// Đếm ngược 120 ngày và lịch học theo thứ
const THU=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
const ct=id=>ds('ct').find(x=>x.id===id)||{};
function dem(){
  const bd=ct('dem').bd;if(!bd)return null;
  const qua=Math.round((new Date(ngayTruoc(0)+'T12:00')-new Date(bd+'T12:00'))/864e5);
  const dich=new Date(bd+'T12:00');dich.setDate(dich.getDate()+120);
  return {bd,qua:Math.max(0,Math.min(120,qua)),con:Math.max(0,120-qua),dich:dich.toLocaleDateString('vi-VN')};
}
const homNayHoc=()=>ct('lich')['t'+new Date().getDay()]||'';
APP.push(['demnguoc',net('M6 3h12M6 21h12M7 3c0 6 10 6 10 9S7 15 7 21M17 3c0 6-10 6-10 9s10 3 10 9'),'Đếm ngược 120 ngày','#262624'],['hoc',net('M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14'),'Hôm nay học gì','#262624']);
VE.demnguoc=()=>{
  const d=dem(), a=ds('ct').filter(x=>x.viec), n=a.filter(x=>x.xong).length, p=a.length?Math.round(n/a.length*100):0, tg=d?Math.round(d.qua/120*100):0;
  const h=c=>`<div class="hang"><button data-a="xongct" data-id="${an(c.id)}" aria-label="Đánh dấu xong">${c.xong?'☑':'☐'}</button><span class="gian">${c.xong?`<s>${an(c.ten)}</s>`:an(c.ten)}</span>${nutXoa('ct',c.id)}</div>`;
  return dau('120 ngày chuyển việc')+(d?`<div class="the giua"><div class="socl">${d.con}</div><p>ngày còn lại · đích ${d.dich}</p></div>
  <div class="the"><div class="hang"><span>Thời gian đã trôi qua</span><b>${tg}%</b></div><progress max="120" value="${d.qua}" aria-label="Thời gian đã trôi qua"></progress><small>${d.qua}/120 ngày</small></div>`:'')+
  `<div class="the giua"><div class="vongct" role="img" aria-label="Công việc đã xong ${p}%" style="background:conic-gradient(#6ea8ff ${p}%,#8884 0)"><div><b>${p}%</b></div></div><p>Đã xong ${n}/${a.length} việc</p></div>
  <h2>Việc cần làm</h2><div class="the"><input id="vcten" placeholder="Ví dụ: Sửa CV"><button class="chinh rong" data-a="themvc">Thêm việc</button>${[...a].sort((x,y)=>x.xong-y.xong).map(h).join('')}</div>
  <div class="the"><label>Ngày bắt đầu<input id="bd" type="date" value="${d?d.bd:ngayTruoc(0)}"></label><button class="rong ${d?'':'chinh'}" data-a="batdau">${d?'Đổi ngày':'Bắt đầu đếm'}</button></div>`;
};
VE.hoc=()=>{
  const nay=homNayHoc(), xong=ct('lich').xong===ngayTruoc(0), l=ct('lich');
  return dau('Hôm nay học gì')+`<div class="the giua"><p>${THU[new Date().getDay()]}</p><h2 class="baihoc">${nay?an(nay):'Chưa có bài cho hôm nay'}</h2>${nay?`<button class="rong ${xong?'':'chinh'}" data-a="hocxong">${xong?'✓ Đã học':'Đánh dấu đã học'}</button>`:''}</div>
  <details class="the" ${nay?'':'open'}><summary>Lịch học trong tuần</summary>${[1,2,3,4,5,6,0].map(i=>`<label>${THU[i]}<input id="t${i}" value="${an(l['t'+i]||'')}" placeholder="Nội dung học"></label>`).join('')}<button class="chinh rong" data-a="luulich">Lưu lịch học</button></details>`;
};
const nhaCu=VE.home;
VE.home=()=>{const d=dem(), h=homNayHoc();return nhaCu()+`<button class="the rong" data-tab="demnguoc">Chuyển việc: <b>${d?'còn '+d.con+' ngày':'chưa bắt đầu'}</b></button><button class="the rong" data-tab="hoc">Hôm nay học: <b>${h?an(h):'chưa đặt lịch'}</b></button>`};
Object.assign(VIEC,{
  async themvc(){const ten=$('#vcten').value.trim();if(!ten)return false;await them('ct',{viec:true,ten,xong:false})},
  async xongct(id){const c=ds('ct').find(x=>x.id===id);await ghi(s=>s('ct').put({id,xong:!c.xong}))},
  async batdau(){const bd=$('#bd').value;if(!bd)return false;await ghi(s=>s('ct').put({id:'dem',bd}))},
  async luulich(){const o={id:'lich'};for(let i=0;i<7;i++)o['t'+i]=$('#t'+i).value.trim();await ghi(s=>s('ct').put(o))},
  async hocxong(){const n=ngayTruoc(0);await ghi(s=>s('ct').put({id:'lich',xong:ct('lich').xong===n?'':n}))}
});
