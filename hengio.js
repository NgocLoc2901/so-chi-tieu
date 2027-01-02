'use strict';
let am=null, giuMan=null;
const KHOA_HG='hengio-xong';
const docHG=()=>{try{return +localStorage.getItem(KHOA_HG)||0}catch{return 0}};
let xongLuc=docHG();
const luuHG=v=>{xongLuc=v;try{localStorage.setItem(KHOA_HG,v)}catch{}};
const conLai=()=>{const s=Math.max(0,Math.ceil((xongLuc-Date.now())/1000));return `${hai(Math.floor(s/60))}:${hai(s%60)}`};
APP.push(['hengio','⏰','Hẹn giờ','#b08a1e']);
VE.hengio=()=>dau('Hẹn giờ')+`<div class="the giua"><div class="to" id="dem">${conLai()}</div>
<input id="phut" inputmode="numeric" placeholder="Số phút, ví dụ 25" aria-label="Số phút"><button class="chinh rong" data-a="chay">Bắt đầu</button>${xongLuc?'<button class="rong" data-a="dung">Dừng</button>':''}
<p class="canhbao">Đồng hồ này chỉ báo chắc chắn khi app đang mở trên màn hình.</p></div>
<h2>Nhắc khi đã đóng app</h2><div class="the"><input id="nhacten" placeholder="Nhắc việc gì?"><input id="nhacluc" type="datetime-local" aria-label="Lúc nào"><button class="rong" data-a="lich">Thêm vào lịch điện thoại</button></div>`;
async function hetGio(){
  luuHG(0);giuMan?.release().catch(()=>{});
  if(am)for(let i=0;i<6;i++){const o=am.createOscillator();o.frequency.value=880;o.connect(am.destination);o.start(am.currentTime+i*.5);o.stop(am.currentTime+i*.5+.3)}
  navigator.vibrate?.([400,200,400,200,400]);
  try{if(Notification.permission==='granted')(await navigator.serviceWorker.ready).showNotification('Hết giờ!',{icon:'icon-192.png'})}catch{}
  alert('⏰ Hết giờ!');if(key)ve();
}
setInterval(()=>{if(!xongLuc)return;if(Date.now()>=xongLuc)return hetGio();const e=$('#dem');if(e)e.textContent=conLai()},500);
Object.assign(VIEC,{
async chay(){
  const p=parseInt($('#phut').value,10);
  if(!(p>0&&p<=1440)){alert('Nhập số phút từ 1 đến 1440.');return false}
  try{am??=new AudioContext();am.resume()}catch{}
  luuHG(Date.now()+p*6e4);
  try{await Notification.requestPermission()}catch{}
  try{giuMan=await navigator.wakeLock.request('screen')}catch{}
},
dung(){luuHG(0);giuMan?.release().catch(()=>{})}});
VIEC.lich=async()=>{
  const ten=$('#nhacten').value.trim(), luc=$('#nhacluc').value;
  if(!ten||!luc||new Date(luc)<=new Date()){alert('Nhập việc cần nhắc và một thời điểm trong tương lai.');return false}
  const t=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,''), chu=ten.replace(/[\\;,]/g,'\\$&');
  await xuat('nhac-viec.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//so-chi-tieu//VI','BEGIN:VEVENT','UID:'+maMoi(),'DTSTAMP:'+t(new Date()),'DTSTART:'+t(new Date(luc)),'DURATION:PT15M','SUMMARY:'+chu,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+chu,'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'),'text/calendar');
  return false;
};
