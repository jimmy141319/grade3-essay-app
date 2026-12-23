const $4=k=>document.getElementById(k), read=(k,d)=>{try{return JSON.parse(localStorage.getItem('sprout4_'+k))??d}catch{return d}},save=(k,x)=>{try{localStorage.setItem('sprout4_'+k,JSON.stringify(x));return true}catch{return false}}
const build4='sprout4-20261222-asset-guard3'
const candidate4='sprout4-candidate-20261223-e'
window.sproutAppBuild4=build4
window.sproutCandidate4=candidate4
const fruit4=['apple','pear','banana','orange','peach','grape'],key4=s=>s.toLowerCase().replace(/[^a-z]/g,'')
let audio4=new Audio()
const sounds4=[...fruit4,...fruit4.map(s=>"I'd like "+('ao'.includes(s[0])?'an ':'a ')+s+', please.'),...phrases].map(key4)
// Restaurant playback must prove completion, not just a resolved play() promise.
window.stopKid=()=>{audio4.onplaying=audio4.onended=audio4.onerror=null;audio4.pause()}
window.speakKid=(s,playback)=>{
 const j=sounds4.indexOf(key4(s));if(j<0||j>=12)return false
 window.stopKid()
 // A separate media element for each monitored request prevents an old queued
 // event from being mistaken for the new clip, even when replaying the same src.
 if(playback){
  const clip=audio4=new Audio(),active=()=>audio4===clip
  clip.onplaying=()=>{if(active())playback.start()}
  clip.onended=()=>{if(active())playback.end()}
  clip.onerror=()=>{if(active())playback.error()}
 }
 audio4.src="kids/"+j+".mp3";return audio4.play()
}
const subjects=['小兔實驗室','野餐小餐車','自然單元','英文單元','數學','國語','社會','作文','健體','藝術','綜合','台語',...mysteries.map(x=>x[0]+'進階')]
const pics=['🧮','📖','🏡','✍️','⚽','🎨','🧩','💬']
// Daily learning is counted on Taipei civil dates, not the device's timezone.
// Build the stored Gregorian date from named numeric parts so its schema does
// not depend on a browser locale choosing padded or non-Gregorian output.
const dayFormatter4=new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric'})
const stamp=at=>{
 try{
  const date=at===undefined?new Date():new Date(at)
  if(!Number.isFinite(date.getTime()))return ''
  const parts={}
  for(const part of dayFormatter4.formatToParts(date))parts[part.type]=part.value
  return Number(parts.year)+'/'+Number(parts.month)+'/'+Number(parts.day)
 }catch{return ''}
}
// Legacy log remains read-only: each new attempt owns one independent event key.
// This avoids lost updates from two tabs merging and overwriting the same array.
const eventPrefix4='sprout4_log_event_v1.'
// Validate persisted records before presentation or completion aggregation.
const validCount4=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const validDay4=s=>{
 const m=typeof s==='string'&&s.match(/^(\d{4})\/([1-9]|1[0-2])\/([1-9]|[12]\d|3[01])$/)
 if(!m)return false
 const year=Number(m[1]),month=Number(m[2]),day=Number(m[3]),date=new Date(Date.UTC(year,month-1,day))
 return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day
}
const circuitMission4='penguin-switch-v1'
const hasField4=(r,k)=>Object.prototype.hasOwnProperty.call(r,k)
const circuitRecord4=r=>r.id===2&&r.topic==='好玩的電路'&&r.stars===3&&!hasField4(r,'listening')&&!hasField4(r,'mission')

function validRecord4(r){
 if(!r||typeof r!=='object'||Array.isArray(r)||!validCount4(r.id,subjects.length-1)||
    !validCount4(r.stars,3)||!validDay4(r.day)||(r.topic!=null&&typeof r.topic!=='string'))return false
 // A new interactive circuit event must identify the exact finished mission.
 // Unversioned historical circuit credits remain valid but are not evidence
 // that the child completed the new interactive experiment.
 if(hasField4(r,'circuitMission'))return circuitRecord4(r)&&r.circuitMission===circuitMission4
 // Old records do not have a structured listening result; do not reinterpret
 // their earned stars or completion. A present but invalid result is not legacy.
 if(!Object.prototype.hasOwnProperty.call(r,'listening'))return !Object.prototype.hasOwnProperty.call(r,'mission')
 const l=r.listening
 // Exact v5 producers: six restaurant clips (one star per two independent
 // answers) and three weekly toy listening questions (one star per answer).
 const notebook=r.mission==='classroom-notebook-v1'
 if(Object.prototype.hasOwnProperty.call(r,'mission')&&(!notebook||r.id!==3))return false
 const expected=notebook?2:r.id===1?6:r.id===3?3:0
 if(!expected||!l||typeof l!=='object'||Array.isArray(l)||l.total!==expected||
    ![l.independent,l.assisted,l.skipped].every(n=>validCount4(n,expected))||
    l.independent+l.assisted+l.skipped!==expected)return false
 return r.stars===(r.id===1?Math.floor(l.independent/2):l.independent)
}
function readLog4(){
 try{
  const raw=localStorage.getItem('sprout4_log'),legacy=raw===null?[]:JSON.parse(raw)
  if(!Array.isArray(legacy)||!legacy.every(validRecord4))return null
  const keys=new Set(),limit=localStorage.length
  for(let i=0;i<limit;i++){const key=localStorage.key(i);if(key?.startsWith(eventPrefix4))keys.add(key)}
  const events=new Map(),list=legacy.slice()
  for(const key of [...keys].sort()){
   const value=localStorage.getItem(key)
   if(value===null)continue // An external removal is not a write by this page.
   const record=JSON.parse(value)
   if(!validRecord4(record))return null
   events.set(key,value);list.push(record)
  }
  return {list,events}
 }catch{return null}
}
let records=[],logUnread4=false,eventSequence4=0
const pending4=[],total=()=>records.reduce((a,c)=>a+c.stars,0)
function refreshLog4(){
 const latest=readLog4();logUnread4=latest===null
 if(!logUnread4){
  records=latest.list
  // If a write succeeded but its readback was interrupted, reconcile by the same
  // immutable event key and bytes rather than ever writing a second event.
  for(let i=pending4.length-1;i>=0;i--){
   const p=pending4[i]
   if(p.key&&latest.events.get(p.key)===p.value)pending4.splice(i,1)
  }
 }
 return !logUnread4
}
function newEventKey4(item){
 // Browser Web Crypto provides an independent random identifier in each tab.
 // No predictable fallback: if unavailable, leave this attempt visibly pending.
 try{
  const bytes=new Uint8Array(16)
  window.crypto.getRandomValues(bytes)
  const nonce=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
  return eventPrefix4+String(item.at).padStart(13,'0')+'.'+String(item.seq).padStart(8,'0')+'.'+nonce
 }catch{return null}
}
function flushLog4(){
 // Preserve all old bytes, including unreadable records. A failure still leaves
 // the attempted event pending; no read-modify-write of any shared log array.
 if(!refreshLog4())return false
 for(const item of pending4.slice()){
  try{
   // Never persist bytes that this same build would reject on readback. Keep
   // the attempt visibly pending instead of poisoning the whole event log.
   // A formatter failure may leave only a pending day blank. Once formatting
   // recovers, rebuild that day from the attempt's original completion time;
   // never substitute the retry day or alter any already-persisted record.
   if(item.value!==JSON.stringify(item.record))break
   if(!validRecord4(item.record)){
    const recovered={...item.record,day:stamp(item.at)}
    if(!validRecord4(recovered))break
    item.record=recovered;item.value=JSON.stringify(recovered)
   }
   let written=false
   for(let tries=0;tries<4&&!written;tries++){
    if(!item.key)item.key=newEventKey4(item)
    if(!item.key)break
    const previous=localStorage.getItem(item.key)
    if(previous===item.value){written=true;break}
    if(previous!==null){item.key=null;continue} // refuse to overwrite another event
    localStorage.setItem(item.key,item.value)
    written=localStorage.getItem(item.key)===item.value
    if(!written)break // same key remains attached to pending attempt
   }
   if(!written)break
   pending4.splice(pending4.indexOf(item),1)
  }catch{break}
 }
 refreshLog4() // read back the merged view, including other tabs' committed events
 return !pending4.length&&!logUnread4
}
function savedScore4(){return logUnread4?'⭐ 紀錄待讀取':'⭐ '+total()}
function saveStatus4(prefix,result=false){
 const waiting=pending4.length,stars=pending4.reduce((n,r)=>n+r.record.stars,0),notice=$4(prefix+'Save4'),message=$4(prefix+'SaveText4'),retry=$4(prefix+'SaveRetry4')
 const mathPending=(window.mathWrongNotice4?.()||'')+(window.notebookWrongNotice4?.()||'')+(window.weeklyWrongNotice4?.()||'')
 notice.hidden=!result&&!waiting&&!logUnread4&&!mathPending
 message.textContent=(logUnread4?'無法讀取原有學習紀錄，未覆寫原資料。':'')+(waiting?'有 '+waiting+' 次任務、'+stars+' 顆星尚未儲存，暫未計入學習紀錄；關閉或重開可能遺失。':'')+(!waiting&&!logUnread4&&result?(mathPending?'星星與任務紀錄已儲存。':'學習紀錄已儲存。'):'')+mathPending
 retry.hidden=!waiting&&!logUnread4&&!mathPending
 $4('badge').textContent=savedScore4()+'　我的紀錄'
 $4('score').textContent=savedScore4()
}
// Old activity records have no structured listening outcome. Retain their historical
// completion convention; never infer listening success or alter prior stars from text.
const completed4=r=>!r.listening||r.listening.skipped===0&&r.listening.independent+r.listening.assisted===r.listening.total
// Circuit island completion uses the confirmed task log, not a second unconfirmed mark.
window.circuitProgress4=()=>{
 if(!refreshLog4())return null
 return {complete:records.some(r=>r.circuitMission===circuitMission4&&circuitRecord4(r)),historical:records.some(r=>circuitRecord4(r)&&!hasField4(r,'circuitMission'))}
}
const allSkipped4=r=>!!r.listening&&r.listening.skipped===r.listening.total
const playedToday4=()=>records.filter(a=>a.day===stamp()&&completed4(a))
const nextMission4=()=>{const completed=records.filter(completed4);return [0,1,2,3].find(i=>!completed.some(a=>a.id===i))??(completed.at(-1)?.id===2?3:2)}
let homeDay4
function renderDaily4(force=false){
 if($4('hub').hidden)return
 const day=stamp()
 if(!force&&homeDay4===day)return
 homeDay4=day
 const today=records.filter(a=>a.day===day),played=today.filter(completed4),unfinished=today.filter(a=>!completed4(a)),skips=unfinished.filter(allSkipped4).length,next=nextMission4()
 if(played.length>=2){$4('call').textContent='任務完成，休息一下！';$4('lead').textContent='跟家人分享今天的新發現。';$4('daily').textContent='查看星星'}
 else{$4('call').textContent=['鑰匙掉到草地了！','小動物來點餐囉！','出發！自然探險','用英文交朋友'][next];$4('lead').textContent=['小狐狸和小兔需要一塊磁鐵。','聽聽牠想吃哪一種水果。','挑一個你最好奇的問題。','來聽一句生活裡會用到的英文。'][next];$4('daily').textContent='開始任務　▶'}
 $4('daily').onclick=()=>{refreshHomeProgress4(true);if(playedToday4().length>=2)report4();else open4(nextMission4())}
 $4('report').style.whiteSpace='pre-line'
 $4('report').textContent=(logUnread4?'學習紀錄目前無法完整讀取；以下是本頁最後確認的資料。\n':'')+'今天完成 '+played.length+' 次任務。'+(unfinished.length?'未完成 '+unfinished.length+' 次（全跳過 '+skips+' 次）。':'')+'最近 12 次紀錄'+records.slice(-12).reverse().map(x=>'\n'+x.day+'　'+subjects[x.id]+(x.topic?' · '+x.topic:'')+(x.listening&&!completed4(x)?allSkipped4(x)?'【全跳過】':'【未完成】':'')+'　'+'★'.repeat(x.stars)).join('')
}
const sticker=i=>'<svg viewBox="0 0 130 106" aria-hidden="true"><g stroke="#293a50" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+(i?'<path fill="#fd6053" d="M63 32C-6 0 15 107 57 95Q65 90 76 95C112 100 137 3 63 32Z"/><path d="M64 32q4-23-18-25" fill="none"/><path d="M65 22Q75-4 102 9Q84 31 65 22" fill="#89d485"/>':'<g fill="white"><ellipse cx="43" cy="35" rx="13" ry="31" transform="rotate(-15 43 35)"/><ellipse cx="85" cy="35" rx="13" ry="31" transform="rotate(12 85 35)"/><ellipse cx="65" cy="66" rx="48" ry="34"/></g><path stroke="#ffacb8" stroke-width="7" d="M39 17l5 14m44-14-4 14"/>')+'<path d="M46 57v6m36-6v6m-25 9q7 9 14 0" fill="none"/><path d="M34 70h6m49 0h6" stroke="#ffacb8" stroke-width="6"/></g></svg>'
function renderHomeCards4(){
 $4('quick4').innerHTML=mysteries.map(([sub,pic,name],i)=>'<button data-m="'+(12+i)+'">'+pic+' '+sub+'<small>'+(records.some(r=>r.id===12+i&&completed4(r))?'★ ':'')+name+'</small></button>').join('')
 $4('quests').innerHTML=[['自然實驗','磁鐵、溶解與光影','#bcf0d8','小兔實驗室'],['英文小鎮','聽懂點餐，自己開口說','#ffdbb1','野餐小餐車']].map(([title,desc,color,label],i)=>'<div class="quest4" style="background:'+color+'">'+sticker(i)+'<h3>'+title+'</h3><p>'+desc+'</p><button data-m="'+i+'">'+label+'</button><button data-m="'+(i+2)+'">'+(i?'8':'10')+' 個單元 ›</button></div>').join('')
 $4('others').innerHTML=pics.map((p,i)=>'<button data-m="'+(i+4)+'"><span>'+p+'</span>'+subjects[i+4]+(records.some(a=>a.id===i+4&&completed4(a))?'<small>★ 探險過</small>':'')+'</button>').join('')
}
function refreshHomeProgress4(force=false){
 if($4('hub').hidden)return
 if(!force&&homeDay4===stamp())return
 refreshLog4();renderDaily4(true);renderHomeCards4();saveStatus4('home')
}
window.refreshDaily4=refreshHomeProgress4
function home4(){
 window.stopNotebook4?.();window.stopKid();window.speechSynthesis?.cancel();$4('zone').replaceChildren();$4('shell').hidden=true;$4('hub').hidden=false;window.refreshSchoolWeek?.()
 refreshHomeProgress4(true);scrollTo(0,0)
}
function report4(){refreshHomeProgress4(true);$4('homeInfo').open=true;$4('homeInfo').scrollIntoView()}
$4('home').onclick=home4;$4('badge').onclick=report4
function showCandidate4(){
 let info=document.querySelector?.('#candidateStatus4'),parent=document.querySelector?.('#homeInfo')
 if(!info)info=document.querySelector?.('#buildInfo4')
 if(!info&&parent){info=document.createElement('small');info.id='candidateStatus4';parent.append(info)}
 if(!info)return
 const matched=info.dataset?.candidate===candidate4
 info.dataset.runtimeCandidate=candidate4
 info.textContent=matched?'候選識別：'+candidate4:'版本資源尚未一致；請保留本頁紀錄後重新開啟。候選識別：'+candidate4
}
showCandidate4()
$4('homeSaveRetry4').onclick=()=>{flushLog4();window.retryMathWrong4?.();window.retryNotebookWrong4?.();window.retryWeeklyWrong4?.();refreshHomeProgress4(true)}
document.addEventListener?.('visibilitychange',()=>{if(document.visibilityState!=='hidden')refreshHomeProgress4(true)})
window.addEventListener?.('focus',()=>refreshHomeProgress4(true))
window.addEventListener?.('pageshow',()=>refreshHomeProgress4(true))
window.addEventListener?.('storage',e=>{if(!e||e.key===null||e.key==='sprout4_log'||e.key?.startsWith(eventPrefix4))refreshHomeProgress4(true)})
$4('hub').addEventListener('click',e=>{
 const circuit=e.target.closest('[data-circuit-entry]')
 if(circuit)return open4(2,3)
 const english=e.target.closest('[data-notebook-entry]')
 if(english)return open4(3,'notebook')
 let b=e.target.closest('[data-m]');if(b)open4(+b.dataset.m)
})
function updateGuard4(root){
 const notices=()=>[window.mathWrongNotice4?.(),window.notebookWrongNotice4?.(),window.weeklyWrongNotice4?.()].filter(Boolean).join(' ')
 const waiting=()=>pending4.length>0||!!notices()
 const retry=()=>{flushLog4();window.retryMathWrong4?.();window.retryNotebookWrong4?.();window.retryWeeklyWrong4?.()}
 function draw(){
  const blocked=waiting(),detail=notices()
  root.innerHTML='<div class="end4"><div style="font-size:42px">🔄</div><h1>版本更新中</h1>'+(blocked?'<p role="status">還有學習紀錄尚未確認儲存，先保留在這一頁；現在不可重新整理。'+detail+'</p><button class="pill4" data-build-save>重試儲存</button>':'<p role="status">目前沒有待存紀錄，可以重新整理後再開始。</p><button class="pill4" data-build-refresh>重新整理</button>')+'<button class="pill4" data-build-back>回探險地圖</button></div>'
  const save=root.querySelector('[data-build-save]');if(save)save.onclick=()=>{retry();draw()}
  const refresh=root.querySelector('[data-build-refresh]');if(refresh)refresh.onclick=()=>{retry();if(waiting())return draw();try{location.reload()}catch{}}
  root.querySelector('[data-build-back]').onclick=home4
 }
 draw()
}
window.showAssetGuard4=updateGuard4
function open4(id,lesson){
 window.stopNotebook4?.();
 $4('hub').hidden=true;$4('shell').hidden=false;$4('where').textContent=subjects[id];$4('score').textContent=savedScore4()
 let root=document.createElement('div');$4('zone').replaceChildren(root);scrollTo(0,0)
 function finish(stars,topic='',detail){
 if(!root.isConnected)return
 window.speechSynthesis?.cancel();window.stopKid();const at=Date.now(),record={id,topic,stars,day:stamp(at)};if(detail?.listening)record.listening={...detail.listening};if(id===3&&lesson==='notebook')record.mission='classroom-notebook-v1';if(detail?.circuitMission===circuitMission4&&circuitRecord4(record))record.circuitMission=circuitMission4;pending4.push({record,value:JSON.stringify(record),at,seq:++eventSequence4,key:null});flushLog4()
 $4('zone').innerHTML='<div class="end4"><div style="font-size:42px">'+'⭐'.repeat(stars)+'</div><h1>'+(detail?.listening?'聽力練習結束':'探險成功！')+'</h1><p id="result4">今天學到什麼？試著用自己的話說給家人聽。</p><div id="resultSave4" class="saveNotice4"><p id="resultSaveText4" role="status"></p><button class="pill4" id="resultSaveRetry4">重試儲存</button></div><button class="pill4" id="back4">回探險地圖</button><button class="pill4" id="again4">再挑戰一次</button></div>'
 if(detail?.listening)$4('result4').textContent=topic+(allSkipped4(record)?'。本次聽力全部跳過，未完成任務。':!completed4(record)?'。尚有跳過的題目，本次未完成任務。':'。已完成本次練習（閱讀或提示不計獨立聽力星星）。')
 saveStatus4('result',true);$4('resultSaveRetry4').onclick=()=>{flushLog4();window.retryMathWrong4?.();window.retryNotebookWrong4?.();window.retryWeeklyWrong4?.();saveStatus4('result',true)}
 $4('back4').onclick=home4;$4('again4').onclick=()=>open4(id,lesson);scrollTo(0,0)}
 if(id===2&&window.sproutUnitsBuild4!==build4)return updateGuard4(root)
 if(id===3&&lesson==='notebook'){
  if(window.sproutEngUnitsBuild4!==build4||typeof window.startNotebook!=='function')return updateGuard4(root)
  return window.startNotebook(root,finish,home4)
 }
 if(Array.isArray(lesson))return challenge4(root,finish,subjects[id],lesson)
 if(id>=12)return challenge4(root,finish,mysteries[id-12][0])
 if(id===3&&(window.sproutEngUnitsBuild4!==build4||typeof window.startEngUnits!=='function'))return updateGuard4(root)
 const fn=[window.startScience,window.startEnglish,window.startUnits,window.startEngUnits,window.startMath][id]||(id===7?essay4:window.startMore)
 fn(root,finish,subjects[id],lesson)}
function countNoPunct(text) {
  const m = text.match(/[\u4e00-\u9fffA-Za-z0-9]/g);
  return m ? m.length : 0;
}
function essay4(root,finish){
root.className='write4'
const guides=[
['一場意外的發現','你在哪裡？什麼聲音或顏色讓你停下來？','你原本以為是什麼？靠近後看見了什麼？','發現真相時，你做了哪個動作？','我很驚訝。','我蹲下來，才發現那片會走路的枯葉，底下藏著六隻細腳。'],
['如果我是小小發明家','誰遇到麻煩？挑一個生活中的小細節。','發明怎麼用？第一次失敗後你改了哪裡？','試用的人說了什麼？你還想改哪裡？','我的機器很厲害。','雨一落下，曬衣架就咻地滑進屋裡，連一雙小襪子也沒淋濕。'],
['謝謝你幫了我','那天你遇到什麼困難？當時有什麼感覺？','對方做了什麼？試著寫出你們當時說的話。','現在的你會怎樣把這份幫助傳下去？','他對我很好。','他把傘往我這邊挪了挪，到校門口時，我才發現他半邊肩膀都濕了。']]
root.innerHTML='<h2>✍️ 小作家工作室</h2><select aria-label="作文題目" class="pill4">'+guides.map(g=>'<option>'+g[0]+'</option>').join('')+'</select><div id="draft4"></div>'
const sel=root.querySelector('select')
function load(){
const i=sel.selectedIndex,g=guides[i],key='essay'+i,parts=read(key,['','',''])
$4('draft4').innerHTML='<details><summary>一句話怎麼變得有畫面？</summary><p>原句　'+g[4]+'</p><p class="cue">改寫　'+g[5]+'</p>找找看，改寫用了什麼動作或聲音？</details>'+g.slice(1,4).map((t,j)=>'<label><strong>'+['開頭','轉折','結尾'][j]+'</strong>　'+t+'<textarea rows="3"></textarea></label>').join('')+'<p id="chars"></p><details><summary>📖 讀一遍自己的文章</summary><p id="preview4"></p></details><b>送出前，自己檢查</b>'+['讀者知道事情在哪裡或何時發生。','我寫了動作、對話或聲音，讓人想像得出來。','我的結尾寫出事情帶給我的改變。'].map(t=>'<label><input type="checkbox"> '+t+'</label>').join('')+'<p id="help4"></p><button class="pill4" id="ok4">收藏這篇作品</button><p>草稿保存在這台裝置，請別寫住址或電話。</p>'
const boxes=[...root.querySelectorAll('textarea')],checks=[...root.querySelectorAll('input')]
function check(){
 let n=parts.map(countNoPunct),sum=n.reduce((a,b)=>a+b,0)
 $4('chars').textContent='已寫 '+sum+' 字　·　目標 90 字以上'
 $4('preview4').textContent=g[0]+'\n\n'+parts.join('\n\n')
 let msg=n.some(x=>!x)?'先把三個段落寫完。':new Set(parts.map(t=>t.trim())).size<3?'三段要推進故事，想想接下來發生什麼事。':sum<90?'試著補一段人物對話或描述現場的聲音。':checks.some(t=>!t.checked)?'讀一遍，再逐項檢查。':'完成自評了！可以收藏作品。'
 $4('help4').textContent=msg;$4('ok4').disabled=!msg.startsWith('完成')
}
boxes.forEach((box,j)=>{box.value=parts[j];box.oninput=()=>{parts[j]=box.value;save(key,parts);checks.forEach(t=>t.checked=false);check()}})
checks.forEach(t=>t.onchange=check);check()
$4('ok4').onclick=()=>{let list=read('portfolio',[]);list.unshift({title:g[0],day:stamp(),parts});save('portfolio',list.slice(0,20));finish(3,g[0]+'（完成自評）')}
}
sel.onchange=load;load()
let library=document.createElement('details');library.innerHTML='<summary>📚 我的作品集（最近 20 篇）</summary>'
for(let a of read('portfolio',[])){let d=document.createElement('details'),t=document.createElement('summary'),p=document.createElement('p');t.textContent=a.title+'　'+a.day;p.style.whiteSpace='pre-wrap';p.textContent=a.parts.join('\n\n');d.append(t,p);library.append(d)}
root.append(library)
}
home4()
