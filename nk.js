'use strict';
const net=d=>`<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const HINH={congviec:'M4 5h16v14H4zM8 12l3 3 5-6',tongquan:'M3 7h18v12H3zM3 7l13-3v3M16 13h2',thoiquen:'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',giacngu:'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',nhatky:'M6 3h13v18H6a2 2 0 0 1 0-4h13M9 8h6',caidat:'M4 7h16M4 17h16M9 4v6M15 14v6'};
APP.forEach(a=>{a[1]=net(HINH[a[0]]);a[3]='#262624'});
MAT.splice(0,5,...['#8fbf9f','#b9c98a','#c9c3b4','#8ea6c4','#c98676'].map(m=>`<i class="cham" style="background:${m}"></i>`));
const LOAI={'Suy nghĩ':'M5 5h14v10H10l-5 4z','Ý tưởng':'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z','Đã học':'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14'};
let nkNgay='', nkMo=false, nkSua='';
VE.nhatky=()=>{
  const tat=[...ds('nk')].sort((a,b)=>b.luc.localeCompare(a.luc)), sua=tat.find(x=>x.id===nkSua);
  const a=nkNgay?tat.filter(x=>x.luc.startsWith(nkNgay)):tat;
  const tuan=[6,5,4,3,2,1,0].map(i=>{const d=ngayTruoc(i);return `<button class="${d===nkNgay?'chon':''}" data-a="nkngay" data-id="${d}"><small>${['CN','T2','T3','T4','T5','T6','T7'][new Date(d+'T12:00').getDay()]}</small>${+d.slice(8)}<i class="${tat.some(x=>x.luc.startsWith(d))?'co':''}"></i></button>`}).join('');
  let truoc='';
  const dongTG=a.map(x=>{const d=x.luc.slice(0,10), dau=d!==truoc?`<h2 class="ngaytg">${ngayVN(d)}</h2>`:'';truoc=d;
    return `<div class="ghi">${dau}<div class="moc"><time>${x.luc.slice(11,16)}</time><span class="nut">${net(LOAI[x.loai]||LOAI['Suy nghĩ'])}</span><article><small>${an(x.loai)}</small><h3>${an(x.td||'')}</h3><p>${an(x.chu)}</p><button data-a="nksua" data-id="${an(x.id)}">Sửa</button>${nutXoa('nk',x.id)}</article></div></div>`}).join('');
  return `<button data-tab="home">‹ Trang chủ</button><h1 class="tua">Nhật ký</h1><p class="mo">${tat.length} ghi chép</p><div class="dai">${tuan}</div>
  ${nkMo?`<div class="the"><select id="nkloai" aria-label="Loại">${Object.keys(LOAI).map(l=>`<option ${sua?.loai===l?'selected':''}>${l}</option>`).join('')}</select><input id="nktd" placeholder="Tiêu đề" value="${an(sua?.td||'')}"><textarea id="nkchu" rows="6" placeholder="Hôm nay có gì đáng nhớ?">${sua?an(sua.chu):''}</textarea><div class="hang"><button data-a="nkmo">Hủy</button><button class="chinh" data-a="themnk">${sua?'Lưu sửa':'Lưu'}</button></div></div>`:''}
  <input id="timnk" type="search" placeholder="Tìm trong nhật ký" aria-label="Tìm ghi chú">${dongTG||'<p class="mo">Chưa có ghi chép nào.</p>'}${nkMo?'':'<button class="noinut" data-a="nkmo" aria-label="Viết mới">+</button>'}`;
};
Object.assign(VIEC,{
  nkngay(d){nkNgay=nkNgay===d?'':d},
  nkmo(){nkMo=!nkMo;nkSua=''},
  nksua(id){nkSua=id;nkMo=true;scrollTo(0,0)},
  async themnk(){
    const c=$('#nkchu').value.trim(), loai=$('#nkloai').value, td=$('#nktd').value.trim();if(!c)return false;
    const cu=ds('nk').find(x=>x.id===nkSua);
    await ghi(s=>s('nk').put(cu?{id:cu.id,loai,td,chu:c}:{id:maMoi(),loai,td,chu:c,luc:bayGio()}));
    nkMo=false;nkSua='';nkNgay='';
  }
});
