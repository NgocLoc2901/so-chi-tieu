'use strict';
let loc='nay', form='', xem='thang', ngayL='';
const iso=d=>`${d.getFullYear()}-${hai(d.getMonth()+1)}-${hai(d.getDate())}`;
const uu=c=>c.uu??(c.gap?2:1), UU=['Thấp','Vừa','Cao'];
const chuoi=t=>{let i=t.ngay.includes(ngayTruoc(0))?0:1,n=0;while(t.ngay.includes(ngayTruoc(i++)))n++;return n};
const dai=t=>{let m=0,n=0,tr=0;[...t.ngay].sort().forEach(d=>{const x=Date.parse(d);n=x-tr===864e5?n+1:1;tr=x;m=Math.max(m,n)});return m};
const tich=(a,id,xong,nhan)=>`<button class="tk ${xong?'xong':''}" data-a="${a}" data-id="${an(id)}" aria-label="${an(nhan)}">${xong?'✓':''}</button>`;
const viec=c=>`<div class="dg">${tich('xong',c.id,c.xong,'Xong: '+c.ten)}<button class="nd" data-a="sua" data-id="cv:${an(c.id)}">${an(c.ten)}<small class="${!c.xong&&c.han&&c.han<ngayTruoc(0)?'xoa':''}">Ưu tiên ${UU[uu(c)].toLowerCase()}${c.han?' · '+an(ngayVN(c.han)):''}</small></button>${nutXoa('cv',c.id)}</div>`;
const dau2=(t,f)=>`<div class="hang"><h1>${t}</h1>${f?`<button class="chinh" data-a="mof">${form?'Đóng':'+ Thêm'}</button>`:''}</div>`;
const chip=(a,hien,ds)=>`<div class="chip">${ds.map(([v,n])=>`<button class="${v===hien?'chinh':''}" data-a="${a}" data-id="${v}">${n}</button>`).join('')}</div>`;
const trong=t=>`<p class="mo">${t}</p>`;
const muc2=(t,tab,chu)=>`<div class="hang"><h2>${t}</h2><button class="lk" data-tab="${tab}">${chu}</button></div>`;
const homNayCv=()=>ds('cv').filter(c=>c.han===ngayTruoc(0)||(!c.xong&&(!c.han||c.han<ngayTruoc(0))));

VE.home=()=>{
  const n=ngayTruoc(0), cv=homNayCv(), x=cv.filter(c=>c.xong).length, tq=ds('tq'), sk=ds('sk').filter(s=>s.ngay===n).sort((a,b)=>a.gio.localeCompare(b.gio)), tre=cv.filter(c=>!c.xong&&c.han&&c.han<n).length;
  return `<p class="mo">${new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'long'})}</p><h1>Xin chào</h1>
  <div class="so2"><div><b>${x}/${cv.length}</b>việc hôm nay<progress max="${cv.length||1}" value="${x}"></progress></div><div><b>${Math.max(0,...tq.map(chuoi))}</b>ngày chuỗi dài nhất hiện tại</div></div>
  ${tre?`<p class="canhbao">${tre} việc đã quá hạn.</p>`:''}
  ${muc2('Việc hôm nay','congviec','Xem tất cả')}${cv.filter(c=>!c.xong).slice(0,4).map(viec).join('')||trong('Không còn việc nào hôm nay.')}
  ${muc2('Lịch hôm nay','lich','Mở lịch')}${sk.map(s=>`<div class="dg"><time>${an(s.gio)||'Cả ngày'}</time><span class="gian">${an(s.ten)}</span></div>`).join('')||trong('Chưa có sự kiện.')}
  ${muc2('Thói quen','thoiquen','Chi tiết')}<p>Hôm nay đã xong ${tq.filter(t=>t.ngay.includes(n)).length}/${tq.length}.</p>`;
};
VE.congviec=()=>{
  const n=ngayTruoc(0), tat=ds('cv'), c=tat.find(x=>'cv:'+x.id===form);
  const a=tat.filter(v=>loc==='xong'?v.xong:loc==='nay'?homNayCv().includes(v)&&!v.xong:loc==='sap'?!v.xong&&v.han>n:true).sort((p,q)=>uu(q)-uu(p)||(p.han||'9').localeCompare(q.han||'9'));
  return dau2('Công việc',1)+(form?`<div class="the"><input id="cvten" placeholder="Việc cần làm" value="${an(c?.ten||'')}"><input id="cvhan" type="date" aria-label="Hạn" value="${an(c?.han||'')}"><select id="cvuu" aria-label="Ưu tiên">${UU.map((u,i)=>`<option value="${i}" ${(c?uu(c):1)===i?'selected':''}>Ưu tiên ${u.toLowerCase()}</option>`).join('')}</select><button class="chinh rong" data-a="themcv">Lưu</button></div>`:'')+chip('loc',loc,[['nay','Hôm nay'],['sap','Sắp tới'],['tat','Tất cả'],['xong','Đã xong']])+(a.map(viec).join('')||trong('Không có việc nào.'));
};
VE.thoiquen=()=>{
  const n=ngayTruoc(0), tq=ds('tq'), x=tq.filter(t=>t.ngay.includes(n)).length, p=tq.length?Math.round(x/tq.length*100):0;
  return dau2('Thói quen',1)+(form?'<div class="the"><input id="tqten" placeholder="Thói quen mới"><button class="chinh rong" data-a="themtq">Lưu</button></div>':'')+
  `<div class="so2"><div><b>${p}%</b>hoàn thành hôm nay<progress max="100" value="${p}"></progress></div><div><b>${Math.max(0,...tq.map(dai))}</b>ngày, chuỗi tốt nhất</div></div>`+
  tq.map(t=>`<div class="dg">${tich('lam',t.id,t.ngay.includes(n),'Hôm nay: '+t.ten)}<span class="gian">${an(t.ten)}<small>${chuoi(t)} ngày liên tiếp</small><span class="cham7" aria-label="7 ngày gần nhất">${[6,5,4,3,2,1,0].map(i=>`<i class="${t.ngay.includes(ngayTruoc(i))?'co':''}"></i>`).join('')}</span></span>${nutXoa('tq',t.id)}</div>`).join('');
};
VE.lich=()=>{
  ngayL||=ngayTruoc(0);
  const d=new Date(ngayL+'T12:00'), dauT=new Date(d);dauT.setDate(d.getDate()-(d.getDay()+6)%7);
  const cua=n=>[...ds('sk').filter(s=>s.ngay===n).sort((a,b)=>a.gio.localeCompare(b.gio)).map(s=>`<div class="dg"><time>${an(s.gio)||'Cả ngày'}</time><span class="gian">${an(s.ten)}</span><button data-a="nhac" data-id="${an(s.id)}">Nhắc</button>${nutXoa('sk',s.id)}</div>`),...ds('cv').filter(c=>c.han===n).map(viec)].join('');
  const o=(x,mo)=>{const n=iso(x);return `<button class="${n===ngayL?'chon':''} ${mo?'mo':''}" data-a="chonngay" data-id="${n}">${x.getDate()}<i class="${cua(n)?'co':''}"></i></button>`};
  const day=(bd,so,loc)=>Array.from({length:so},(_,i)=>{const x=new Date(bd);x.setDate(bd.getDate()+i);return loc(x)});
  let luoi='';
  if(xem==='thang'){const m=new Date(d.getFullYear(),d.getMonth(),1,12);m.setDate(1-(m.getDay()+6)%7);luoi=day(m,42,x=>o(x,x.getMonth()!==d.getMonth())).join('')}
  if(xem==='tuan')luoi=day(dauT,7,x=>o(x)).join('');
  return dau2('Lịch trình',1)+(form?`<div class="the"><input id="skten" placeholder="Sự kiện"><input id="skngay" type="date" aria-label="Ngày" value="${ngayL}"><input id="skgio" type="time" aria-label="Giờ"><button class="chinh rong" data-a="themsk">Lưu</button></div>`:'')+chip('xem',xem,[['thang','Tháng'],['tuan','Tuần'],['ngay','Ngày']])+
  `<div class="hang"><button data-a="lui" data-id="-1" aria-label="Trước">‹</button><b>Tháng ${d.getMonth()+1}, ${d.getFullYear()}</b><button data-a="lui" data-id="1" aria-label="Sau">›</button></div>`+
  (luoi?`<div class="lich7">${['T2','T3','T4','T5','T6','T7','CN'].map(t=>`<small>${t}</small>`).join('')}${luoi}</div>`:'')+`<h2>${ngayVN(ngayL)}</h2>${cua(ngayL)||trong('Ngày này chưa có gì.')}`;
};
VE.khac=()=>`<h1>Thêm</h1>${APP.filter(a=>['tongquan','nhatky','giacngu','hengio','demnguoc','hoc','caidat'].includes(a[0])).map(a=>`<button class="dg rong" data-tab="${a[0]}"><span class="bt">${a[1]}</span>${a[2]}</button>`).join('')}`;
Object.assign(VIEC,{
  mof(){form=form?'':'moi'}, sua(v){form=v;scrollTo(0,0)}, loc(v){loc=v}, xem(v){xem=v}, chonngay(v){ngayL=v},
  lui(s){const d=new Date(ngayL+'T12:00');if(xem==='thang'){d.setDate(1);d.setMonth(d.getMonth()+ +s)}else d.setDate(d.getDate()+ +s*(xem==='tuan'?7:1));ngayL=iso(d)},
  async themcv(){const ten=chu('cvten');if(!ten)return false;const c=ds('cv').find(x=>'cv:'+x.id===form);
    await ghi(s=>s('cv').put({id:c?c.id:maMoi(),xong:c?c.xong:false,ten,han:$('#cvhan').value,uu:+$('#cvuu').value}));form=''},
  async themtq(){const ten=chu('tqten');if(!ten)return false;await them('tq',{ten,ngay:[]});form=''},
  async themsk(){const ten=chu('skten'),ngay=$('#skngay').value;if(!ten||!ngay){alert('Nhập tên và ngày.');return false}await them('sk',{ten,ngay,gio:$('#skgio').value});ngayL=ngay;form=''},
  async nhac(id){const s=ds('sk').find(x=>x.id===id), n=s.ngay.replace(/-/g,''), g=(s.gio||'08:00').replace(':','')+'00';
    await xuat('nhac.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeOS//VI','BEGIN:VEVENT',`UID:${s.id}@lifeos`,`DTSTAMP:${n}T000000Z`,`DTSTART:${n}T${g}`,'DURATION:PT30M',`SUMMARY:${s.ten.replace(/[\\;,]/g,'\\$&')}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Nhac viec','TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'),'text/calendar');return false}
});
document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))form=''},true);
