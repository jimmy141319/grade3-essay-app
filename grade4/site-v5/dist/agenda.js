(()=>{
const $=id=>document.getElementById(id),campus=$('campus'),week=$('weekday')
klPlans['八堵國小']='https://badps.kl.edu.tw/家長專區/八堵國小115學年第一學期課程進度表'
const subjects=['國語','數學','自然','社會','藝術','健體','綜合','英語']
const ls='隆聖國小'
weekly[ls]=Object.fromEntries(lsWeeks.map((r,k)=>[k+1,[118+Math.floor(k/2),...r.slice(0,8)]]))
const pairs=[['聲音從哪裡來？','橡皮筋琴弦被撥動，發出嗡嗡聲。',['聲音是怎麼產生的？','橡皮筋振動','顏色改變','空氣消失','看琴弦來回移動。','物體振動能產生聲音。','weekly-science-sound-source'],['用手輕按琴弦，使它停止振動，會怎樣？','琴弦的聲音停了','聲音更大','音調一直變高','手按住後琴弦還在動嗎？','振動停止，這條弦就不再發聲。','weekly-science-sound-stop'],['隔著一段距離，同學為什麼聽得到？','空氣傳遞振動','光把聲音帶過去','聲音只能透過手傳遞','聲音需要介質。','琴弦帶動周圍的空氣振動，傳到耳朵。','weekly-science-sound-air']],
['電池與燈泡','用電池、導線和小燈泡，想一想電流可以怎麼走。',['哪一種情況燈泡才有可能亮？','形成完整通路','導線中間斷開','只接電池一端','找出能繞一圈的路。','通路讓電流能經過燈泡。','weekly-science-circuit-complete'],['兩顆燈泡串聯，取下一顆，另一顆呢？','熄滅','更亮','亮度不變','串聯只有一條路。','唯一的路斷開，另一顆也無法發亮。','weekly-science-circuit-series'],['兩顆燈泡各接在並聯支路，取下一顆呢？','另一顆仍能亮','一定全熄滅','電池立刻沒電','看看另一條支路。','另一條支路仍是完整通路。','weekly-science-circuit-parallel']]]
const science=k=>['自然','🔬',...pairs[k].slice(0,2),pairs[k].slice(2).map(([q,a,b,c,h,w,id])=>[q,[a,b,c],0,h,w,'',{id}]),{id:'weekly-science-'+(k?'circuit':'sound')}]
const english=['英文','🧸','玩具店找線索','',[
 ['哪個是女孩要的玩具？',['藍色機器人','紅色機器人','藍色風箏'],0,'先找 robot，再找顏色。','blue 是藍色，robot 是機器人。','I want the blue robot, not the red one.',{id:'weekly-english-toys-blue-robot'}],
 ['小龍把球放在哪裡？',['椅子下面','桌上','盒子裡'],0,'聽 under 後面的字。','under the chair 表示在椅子下。','My doll is in the box. My ball is under the chair.',{id:'weekly-english-toys-ball-under-chair'}],
 ['小龍想借什麼？',['黃色風箏','綠色風箏','黃色球'],0,'注意第二句。','第一句先說明已有的物品，第二句才是請求。','I have a green kite. Can I borrow your yellow kite?',{id:'weekly-english-toys-yellow-kite'}]],{mode:'listening',id:'weekly-english-toys'}]
function practice(i,t){
 if(!t)return
 if(i===2){
 if(/聲音的產生|聲音.*傳播/.test(t))return ['聲音挑戰',2,science(0)]
 if(/電路|燈泡|電池/.test(t))return ['電路挑戰',2,science(1)]
 if(/光的直進|反射|影子/.test(t))return ['影子實驗',12]
 if(/月亮|月相|天空/.test(t))return ['天空加練',2,4]
 if(/水生|水域/.test(t))return ['水域加練',2,1]
 if(/地表/.test(t))return ['地表加練',2,0]
 }
 if(i===7){
 if(/Dragon|Toys/i.test(t))return ['玩具聽力',3,english]
 if(/天氣|weather|big wind/i.test(t))return ['天氣聽力',3,0]
 if(/位置|Where/i.test(t))return ['位置加練',3,7]
 if(/食物|pizza|飲料/i.test(t))return ['點餐加練',3,3]
 if(/時間|Going Back/i.test(t))return ['時間加練',3,4]
 if(/感受|thirsty/i.test(t))return ['感受加練',3,1]
 if(/these/i.test(t))return ['複數加練',3,2]
 }
 if(i===1){let j=[/一億|大數/,/乘法/,/角度/,/除法/,/公里/,/三角形/,/小數/,/四則|兩步驟/,/分數/,/統計圖/].findIndex(re=>re.test(t));if(j>=0)return ['數學加練',4,mathUnitsKL[j]]}
}
// City calendar (115-1, Ed. Dept. calendar p.3): Taipei civil dates, not device local time.
const start=Date.UTC(2026,7,31),end=Date.UTC(2027,0,20),day=86400000,taipeiOffset=8*3600000
const weeks=Math.floor((end-start)/day/7)+1
function courseCalendar(){
 const today=Math.floor((Date.now()+taipeiOffset)/day)*day
 const phase=today<start?'before':today>end?'after':'term'
 return {phase,current:phase==='term'?Math.floor((today-start)/day/7)+1:0}
}
function fmt(date){let d=new Date(date);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()}
function range(w){return fmt(start+(w-1)*7*day)+' – '+fmt(Math.min(start+(w*7-1)*day,end))}
function outsideLabel(phase){return phase==='before'?'115 上學期尚未開始':'115 上學期課表已結束'}
const opt=(s,t,v)=>{let o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);return o}
for(const a of new Set(klBooks.map(x=>x.area))){let group=document.createElement('optgroup');group.label=a;campus.append(group);for(const row of klBooks.filter(x=>x.area===a))opt(group,row.name===ls?'隆聖國小（隆盛）':row.name,row.name)}
let q=new URLSearchParams(location.search).get('school')?.replace('隆盛','隆聖')
// A URL may suggest an initial school, but a valid saved parent selection wins on reopen.
function readCampusStore(){
 try{
  const raw=localStorage.getItem('sprout4_kl4campus'),name=raw===null?'':JSON.parse(raw)
  return {ok:true,name:klBooks.find(x=>x.name===name)?.name||''}
 }catch{return {ok:false,name:''}}
}
let campusStore=readCampusStore()
campus.value=campusStore.name||klBooks.find(x=>x.name===q||x.name===q+'國小')?.name||ls
let campusSaveFailed=false
function campusStatus(){
 const status=$('campusSaveText4'),retry=$('campusSaveRetry4')
 const saved=campusStore.ok&&campusStore.name===campus.value
 status.textContent=campusSaveFailed?'這次選校尚未儲存：本頁暫用 '+campus.value+'。重開可能恢復先前儲存的學校或初始選校。'+(campusStore.name&&campusStore.name!==campus.value?' 目前已存學校：'+campusStore.name+'。':''):saved?'已在此瀏覽器記住 '+campus.value+'。':!campusStore.ok?'目前無法確認此瀏覽器的已存選校；本頁暫用 '+campus.value+'。':'目前為初始選校，尚未確認儲存。'
 retry.textContent=campusSaveFailed?'重試記住學校':'記住這所學校'
 retry.hidden=saved&&!campusSaveFailed
}
function syncCampus(){
 campusStore=readCampusStore()
 // A failed explicit choice belongs to this page until the parent confirms it.
 // Do not silently overwrite the temporary selection with another tab's choice.
 if(campusSaveFailed){
  if(campusStore.ok&&campusStore.name===campus.value)campusSaveFailed=false
  campusStatus();return false
 }
 if(campusStore.ok&&campusStore.name&&campusStore.name!==campus.value){
  campus.value=campusStore.name;syncCurrent(true);campusStatus();return true
 }
 campusStatus();return false
}
function rememberCampus(){
 const writeOk=save('kl4campus',campus.value)
 campusStore=readCampusStore()
 campusSaveFailed=!(writeOk&&campusStore.ok&&campusStore.name===campus.value)
 campusStatus()
}
let calendar
function syncCurrent(reset=false){
 const next=courseCalendar()
 if(!reset&&calendar&&next.phase===calendar.phase&&next.current===calendar.current)return false
 calendar=next
 week.replaceChildren()
 if(!calendar.current)opt(week,outsideLabel(calendar.phase),0)
 for(let i=1;i<=weeks;i++)opt(week,'第 '+i+' 週　'+range(i)+(calendar.current===i?' · 本週':''),i)
 // Opening/reloading, switching schools, or crossing a term/week boundary all follow the new current state.
 // Choosing a non-current week is an explicit, temporary view, never stored with the school.
 week.value=String(calendar.current)
 return true
}
const link=(url,title)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>'
function render(){
 syncCurrent()
 const {name,versions,area}=klBooks.find(x=>x.name===campus.value)
 let w=Number(week.value)
 if(!Number.isInteger(w)||w<0||w>weeks||(!w&&calendar.current)){w=calendar.current;week.value=String(w)}
 const row=w?weekly[name]?.[w]:undefined,page=row?.[0],isLs=name===ls
 const t=row?.slice(1)||[],isCurrent=w>0&&w===calendar.current
 const dateText=w?(isCurrent?'本週':'選看第 '+w+' 週（非本週）')+' · '+range(w)+'（市府週區間）':outsideLabel(calendar.phase)
 const raw=isLs?lsPDF:schoolPDF[name]||klPlans[name],source=raw?link(raw+(page?'#page='+page:''),page?'課表第 '+page+' 頁':'校方計畫'):''
 const draft=['二信國小','華興國小','港西國小','五堵國小','仙洞國小'].includes(name)
 let note=name==='尚仁國小'&&w===17&&row?'第 17 週原表日期為 12/22–26，請以班級通知為準':name==='瑪陵國小'&&page?'校訂主題「歲末學習分享」 · 分科待核對':row?'校方預排'+(draft?'（課審版）':''):isCurrent?'本週課次待核對':'所選週課次待核對'
 if(!w)note=calendar.phase==='before'?'開學前，尚無本學期當週課次；可手動選看週表。':'目前沒有新學期週課表資料；可手動選看舊週複習。'
 else if(!calendar.current)note=outsideLabel(calendar.phase)+'・'+note
 $('weekline').innerHTML='<b>'+dateText+'</b><small>'+note+'　'+source+'</small>'
 const pending=w?'週進度待確認':'非本學期當週'
 let box=$('lessonsNow');box.replaceChildren()
 for(const [i,icon] of [[2,'🔬'],[7,'🎧'],[1,'🧮']]){
 let card=document.createElement('article'),label=document.createElement('small'),title=document.createElement('div')
 label.textContent=icon+' '+subjects[i]+' · '+versions[i];title.textContent=t[i]||pending;card.append(label,title)
 let action=practice(i,t[i])
 if(action){let b=document.createElement('button');b.textContent=action[0]+' ›';b.onclick=()=>{if(syncCampus()||syncCurrent()||campus.value!==name||Number(week.value)!==w){render();return}open4(action[1],action[2])};card.append(b)}
 box.append(card)}
 const all=$('allKL');all.replaceChildren()
 subjects.forEach((v,j)=>{let line=document.createElement('div');for(let s of [v,versions[j],t[j]||pending]){let span=document.createElement('span');span.textContent=s;line.append(span)}all.append(line)})
 let extra=isLs?'英文課名照錄校方週表，與出版社所列版本的常見課名有差異。':''
 $('refsKL').innerHTML=area+' · '+name+'　'+source+' '+(isLs?link(lsSource,'校方公告'):'')+'<br>'+link('https://www.knsh.com.tw/service/version','八領域版本查詢')+link('https://king.kl.edu.tw/course','市府課程計畫')+link('https://www.klcg.gov.tw/wSite/public/Attachment/01004/f1782786084349.pdf#page=3','市府行事曆')+'<br>版本依出版社 115 學年度上學期查詢表整理，「未使用」是該表標示。週次以市府 115 上學期 8/31–1/20 的行事曆為基準；選看非本週不會更改本週設定。課名依學校原表節錄，個別日期、版本與實際授課可能有差異。'+extra+' 練習為自編延伸題。選校僅儲存在此瀏覽器；未儲存時請看選校下方的提示。'
}
// Re-evaluate on visible-page resume, history restoration, and even when left open at midnight.
let refreshTimer=null
function scheduleClock(){
 if(typeof window.setTimeout!=='function')return
 if(refreshTimer!==null)window.clearTimeout(refreshTimer)
 const now=Date.now(),midnight=(Math.floor((now+taipeiOffset)/day)+1)*day-taipeiOffset
 refreshTimer=window.setTimeout(refreshClock,Math.max(1,Math.min(60000,midnight-now)))
}
function refreshClock(){const changed=syncCampus();if(syncCurrent()||changed)render();window.refreshDaily4?.();scheduleClock()}
window.refreshSchoolWeek=refreshClock
document.addEventListener?.('visibilitychange',refreshClock)
window.addEventListener?.('focus',refreshClock)
window.addEventListener?.('pageshow',refreshClock)
window.addEventListener?.('storage',e=>{if(!e||e.key===null||e.key==='sprout4_kl4campus')refreshClock()})
campus.onchange=()=>{rememberCampus();syncCurrent(true);render();scheduleClock()}
$('campusSaveRetry4').onclick=rememberCampus
campusStatus()
week.onchange=()=>{render();scheduleClock()}
render();scheduleClock()
})()
