'use strict';
let am=null, giuMan=null;
const KHOA_HG='hengio-xong';
const docHG=()=>{try{return +localStorage.getItem(KHOA_HG)||0}catch{return 0}};
let xongLuc=docHG();
const luuHG=v=>{xongLuc=v;try{localStorage.setItem(KHOA_HG,v)}catch{}};
const conLai=()=>{const s=Math.max(0,Math.ceil((xongLuc-Date.now())/1000));return `${hai(Math.floor(s/60))}:${hai(s%60)}`};
APP.push(['hengio',net('M12 8v5l3 2M12 4a9 9 0 1 0 .01 0M9 2h6'),'Hẹn giờ','#262624']);
VE.hengio=()=>dau('Hẹn giờ')+`<div class="the giua"><div class="to" id="dem">${conLai()}</div>
<input id="phut" inputmode="numeric" placeholder="Số phút, ví dụ 25" aria-label="Số phút"><button class="chinh rong" data-a="chay">Bắt đầu</button>${xongLuc?'<button class="rong" data-a="dung">Dừng</button>':''}
<p class="canhbao">Đồng hồ này chỉ báo chắc chắn khi app đang mở trên màn hình.</p></div>
<p>Muốn được nhắc khi đã đóng app: vào Lịch, tạo sự kiện rồi bấm <b>Nhắc</b>.</p>`;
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
