const DB='friends34_db', STORE='state';
const defaultNames=Array.from({length:34},(_,i)=>`เพื่อนคนที่ ${String(i+1).padStart(2,'0')}`);
let state={names:defaultNames,days:{},className:'',pin:''},db,photoData='';
const $=id=>document.getElementById(id);
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function getState(){return new Promise(resolve=>{let r=db.transaction(STORE).objectStore(STORE).get('main');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null)})}
function putState(){return new Promise((resolve,reject)=>{let tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(state,'main');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
const dayData=n=>state.days[n]||(state.days[n]={});
function countDay(n){return Object.keys(dayData(n)).length}
function totalChecks(){return Object.values(state.days).reduce((a,d)=>a+Object.keys(d).length,0)}
function dayLabel(n){return `วันที่ ${n}`}
function refresh(){
 $('sPeople').textContent=state.names.length;
 let completed=Array.from({length:34},(_,i)=>i+1).filter(n=>countDay(n)===34).length;
 $('sDays').textContent=`${completed} / 34`; $('sChecks').textContent=`${totalChecks()} / 1156`;
 $('progress').style.width=(totalChecks()/1156*100)+'%';
 $('className').value=state.className||''; $('adminPin').value=state.pin||'';
 fillSelects();renderToday();renderMembers();renderCalendar();renderAlbum();
}
function fillSelects(){
 let d=+$('daySelect').value||1,p=+$('personSelect').value||1;
 $('daySelect').innerHTML=Array.from({length:34},(_,i)=>`<option value="${i+1}">${dayLabel(i+1)}</option>`).join('');$('daySelect').value=d;
 $('personSelect').innerHTML=state.names.map((n,i)=>`<option value="${i+1}">${i+1}. ${esc(n)}</option>`).join('');$('personSelect').value=Math.min(p,state.names.length);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderToday(){
 let d=+$('daySelect').value||1,checks=dayData(d);
 $('dayStatus').textContent=Object.keys(checks).length===34?'ครบ 34 คน':`${Object.keys(checks).length}/34 คน`;
 $('todayRoster').innerHTML=state.names.map((name,i)=>{let c=checks[i+1];return `<div class="person"><div class="avatar">${c?`<img src="${c.photo}" alt="">`:i+1}</div><div class="person-info"><b>${esc(name)}</b><small>${c?esc(c.time||'บันทึกแล้ว'):'ยังไม่ได้เช็คชื่อ'}</small></div><span class="check ${c?'':'notyet'}">${c?'มาแล้ว':'รอ'}</span></div>`}).join('');
 let p=+$('personSelect').value||1,c=checks[p];$('selectedStatus').textContent=c?'สมาชิกคนนี้เช็คชื่อแล้ว — บันทึกใหม่เพื่อแทนที่รูปเดิม':'ยังไม่มีรูปเช็คชื่อของสมาชิกคนนี้';
}
function renderMembers(){
 $('memberRoster').innerHTML=state.names.map((n,i)=>`<div class="person"><div class="avatar">${i+1}</div><div class="person-info"><b>${esc(n)}</b><small>สมาชิกหมายเลข ${i+1}</small></div><button class="secondary editName" data-i="${i}" style="padding:7px 9px;font-size:11px">แก้ชื่อ</button></div>`).join('');
 document.querySelectorAll('.editName').forEach(b=>b.onclick=async()=>{let i=+b.dataset.i,v=prompt('แก้ไขชื่อสมาชิก',state.names[i]);if(v&&v.trim()){state.names[i]=v.trim();await putState();refresh()}});
}
function renderCalendar(){
 $('dayGrid').innerHTML=Array.from({length:34},(_,i)=>{let n=i+1,c=countDay(n);return `<button class="day ${c===34?'done':''} ${n===$('daySelect').value?'selected':''}" data-day="${n}"><b>${n}</b><small>${c}/34 คน</small></button>`}).join('');
 document.querySelectorAll('.day').forEach(b=>b.onclick=()=>{$('daySelect').value=b.dataset.day;switchTab('today');renderToday();renderCalendar()});
}
function renderAlbum(){
 let arr=[];Object.keys(state.days).sort((a,b)=>+a-+b).forEach(d=>Object.keys(state.days[d]).sort((a,b)=>+a-+b).forEach(i=>{let c=state.days[d][i];arr.push({d,i,c})}));
 $('albumGrid').innerHTML=arr.length?arr.map(x=>`<div class="shot"><img src="${x.c.photo}" alt=""><div><b>${esc(state.names[+x.i-1]||'สมาชิก')}</b><small>วันที่ ${x.d} · ${esc(x.c.time||'')}</small></div></div>`).join(''):'<p class="sub">ยังไม่มีรูปในอัลบั้ม เริ่มถ่ายรูปเช็คชื่อเพื่อเก็บความทรงจำได้เลย</p>';
}
function switchTab(t){document.querySelectorAll('.tabview').forEach(x=>x.classList.toggle('hidden',x.id!==t));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===t))}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
$('daySelect').onchange=()=>{renderToday();renderCalendar()};
$('personSelect').onchange=renderToday;
$('photoInput').onchange=e=>{let f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return alert('กรุณาเลือกไฟล์รูปภาพ');let reader=new FileReader();reader.onload=()=>{photoData=reader.result;$('preview').src=photoData;$('preview').classList.remove('hidden');$('previewEmpty').classList.add('hidden')};reader.readAsDataURL(f)};
$('clearPhoto').onclick=()=>{photoData='';$('photoInput').value='';$('preview').removeAttribute('src');$('preview').classList.add('hidden');$('previewEmpty').classList.remove('hidden')};
$('saveCheck').onclick=async()=>{if(!photoData)return alert('กรุณาถ่ายรูปหรือเลือกรูปก่อน');let d=+$('daySelect').value,p=+$('personSelect').value;dayData(d)[p]={photo:photoData,note:$('noteInput').value,time:new Date().toLocaleString('th-TH')};try{await putState();$('noteInput').value='';$('clearPhoto').click();refresh();alert('บันทึกเช็คชื่อเรียบร้อย')}catch(e){alert('พื้นที่จัดเก็บอาจไม่เพียงพอ กรุณาส่งออกข้อมูลสำรองและลองใช้รูปขนาดเล็กลง')}}
$('addName').onclick=async()=>{let n=$('newName').value.trim();if(!n)return alert('กรุณากรอกชื่อ');if(state.names.length>=34)return alert('มีสมาชิกครบ 34 คนแล้ว');state.names.push(n);$('newName').value='';await putState();refresh()};
$('resetNames').onclick=async()=>{if(confirm('คืนชื่อเริ่มต้นทั้ง 34 คน?')){state.names=[...defaultNames];await putState();refresh()}};
$('saveSettings').onclick=async()=>{state.className=$('className').value.trim();state.pin=$('adminPin').value;document.querySelector('.hero-meta .pill:last-child').textContent=state.className||'CLASS OF ______';await putState();alert('บันทึกการตั้งค่าแล้ว')};
$('exportData').onclick=()=>{let blob=new Blob([JSON.stringify(state)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='34-friends-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importData').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.names)||!x.days)throw Error();state=x;await putState();refresh();alert('นำเข้าข้อมูลสำเร็จ')}catch(err){alert('ไฟล์ไม่ถูกต้อง')}e.target.value=''};
$('clearAll').onclick=async()=>{if(confirm('แน่ใจหรือไม่ว่าจะลบรูปและข้อมูลเช็คชื่อทั้งหมด? แนะนำให้ส่งออกข้อมูลสำรองก่อน')){state.days={};await putState();refresh();alert('ลบข้อมูลเช็คชื่อแล้ว')}};
(async()=>{db=await openDB();let saved=await getState();if(saved)state=saved;else await putState();$('preview').classList.add('hidden');$('hero-meta');if(state.className)document.querySelector('.hero-meta .pill:last-child').textContent=state.className;refresh()})();
