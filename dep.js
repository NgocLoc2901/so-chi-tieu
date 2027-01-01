'use strict';
const MAT=['😄','🙂','😐','😟','😠'];
const vong=(r,p,m)=>`<circle cx="90" cy="90" r="${r}" fill="none" stroke="#ffffff14" stroke-width="14"/><circle cx="90" cy="90" r="${r}" fill="none" stroke="${m}" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(.01,Math.min(100,p))} 100" transform="rotate(-90 90 90)"/>`;
const phutNgu=()=>{const x=[...ds('ngu')].filter(x=>x.thuc).sort((a,b)=>b.thuc.localeCompare(a.thuc))[0];return x?Math.round((new Date(x.thuc)-new Date(x.ngu))/6e4):0};
VE.home=()=>{
  const nay=ngayTruoc(0), tt=ds('tt'), tq=ds('tq'), cv=ds('cv');
  const pTq=tq.length?tq.filter(t=>t.ngay.includes(nay)).length/tq.length*100:0;
  const pCv=cv.length?cv.filter(c=>c.xong).length/cv.length*100:0, ngu=phutNgu();
  const tuan=[6,5,4,3,2,1,0].map(i=>{const d=ngayTruoc(i),m=tt.find(x=>x.id===d);return `<div class="${i?'':'nay'}"><small>${['CN','T2','T3','T4','T5','T6','T7'][new Date(d+'T12:00').getDay()]}</small><b>${+d.slice(8)}</b><span>${m?MAT[m.m]:'·'}</span></div>`}).join('');
  const thang=[5,4,3,2,1,0].map(i=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const p=`${d.getFullYear()}-${hai(d.getMonth()+1)}`;return {n:d.getMonth()+1,so:tong(khoan.filter(k=>k.thoiGian.startsWith(p)))}});
  const max=Math.max(1,...thang.map(t=>t.so));
  return `<p class="giua mo">Xin chào</p><h1 class="giua">Hôm nay bạn thế nào?</h1><div class="tuan">${tuan}</div>
  <div class="chonmat">${MAT.map((e,i)=>`<button class="${tt.find(x=>x.id===nay)?.m===i?'chinh':''}" data-a="tamtrang" data-id="${i}" aria-label="Tâm trạng ${i+1}">${e}</button>`).join('')}</div>
  <div class="the giua"><svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true">${vong(78,pTq,'#a8e6dc')}${vong(58,pCv,'#e9e58f')}${vong(38,ngu/480*100,'#e6c8ff')}</svg>
  <div class="ba"><div><b>${Math.round(pTq)}%</b><small style="color:#a8e6dc">● Thói quen</small></div><div><b>${Math.round(pCv)}%</b><small style="color:#e9e58f">● Công việc</small></div><div><b>${(ngu/60).toFixed(1)}h</b><small style="color:#e6c8ff">● Giấc ngủ</small></div></div></div>
  <div class="the"><div class="hang"><span>Chi 6 tháng</span><b>${anSo?'••••••':tien(thang[5].so)}</b></div><div class="cotnho">${thang.map(t=>`<div><i style="height:${Math.max(6,t.so/max*80)}px"></i><small>T${t.n}</small></div>`).join('')}</div></div>
  <div class="apps">${APP.map(([t,i,ten,m])=>`<button data-tab="${t}"><span style="background:${m}">${i}</span>${ten}</button>`).join('')}</div>`;
};
const nguCu=VE.giacngu;
VE.giacngu=()=>{const p=phutNgu();return nguCu().replace('</h1>',`</h1><div class="the giua"><svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true">${vong(76,p/480*100,'#a8e6dc')}<text x="90" y="96" text-anchor="middle" font-size="34" font-weight="700" fill="#eef3f0">${Math.round(p/480*100)}%</text><text x="90" y="120" text-anchor="middle" font-size="13" fill="#9fb0a9">so với 8 giờ</text></svg><p>Giấc gần nhất: <b>${gio(p)}</b></p></div>`)};
VIEC.tamtrang=async i=>{await ghi(s=>s('tt').put({id:ngayTruoc(0),m:+i}))};
