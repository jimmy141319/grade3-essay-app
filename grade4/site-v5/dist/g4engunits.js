const engUnitsBuild4='sprout4-20261222-asset-guard3'
window.sproutEngUnitsBuild4=engUnitsBuild4
function engUnitsGuard4(root,back){
 if(typeof window.showAssetGuard4==='function')return window.showAssetGuard4(root)
 root.innerHTML='<div class="end4"><div style="font-size:42px">🔄</div><h1>版本更新中</h1><p role="status">請先回探險地圖；為保護尚未確認的學習紀錄，這裡不直接重新整理。</p><button class="pill4" data-build-back>回探險地圖</button></div>'
 root.querySelector('[data-build-back]').onclick=()=>{if(typeof back==='function')return back();document.getElementById('home')?.click()}
}
window.startEngUnits = function(root,finish,subject,lesson) {
if(window.sproutAppBuild4!==engUnitsBuild4)return engUnitsGuard4(root)
const units=[
 [
  "☀️",
  "氣象主播",
  "How's the weather?",
  "天氣怎麼樣？",
  "聽聽天氣預報，選對出門裝備。",
  "It's 加上天氣的形容詞，就能說出今天的天氣。",
  [
   "It's rainy.",
   "下雨了",
   "☔",
   "帶雨傘"
  ],
  [
   "It's sunny.",
   "晴天",
   "🕶️",
   "戴太陽眼鏡"
  ],
  [
   "It's windy.",
   "刮風了",
   "🪁",
   "放風箏"
  ]
 ],
 [
  "🥤",
  "補給小隊",
  "How do you feel?",
  "你覺得怎麼樣？",
  "森林健走後，幫夥伴找需要的東西。",
  "I'm 是 I am 的縮寫，後面可以接感受。",
  [
   "I'm thirsty.",
   "我口渴了",
   "💧",
   "喝水"
  ],
  [
   "I'm hungry.",
   "我肚子餓了",
   "🍙",
   "吃飯糰"
  ],
  [
   "I'm tired.",
   "我累了",
   "🪑",
   "坐下休息"
  ]
 ],
 [
  "🛍️",
  "小小採購員",
  "What are these?",
  "這些是什麼？",
  "聽聽老闆介紹，認出眼前的物品。",
  "these 表示這些。回答好幾樣東西時，用 They are，縮寫為 They're。",
  [
   "They're apples.",
   "是蘋果",
   "🍎🍎",
   "蘋果"
  ],
  [
   "They're oranges.",
   "是柳橙",
   "🍊🍊",
   "柳橙"
  ],
  [
   "They're bananas.",
   "是香蕉",
   "🍌🍌",
   "香蕉"
  ]
 ],
 [
  "🍽️",
  "快樂餐廳",
  "What do you want?",
  "你想要什麼？",
  "客人在點餐！把餐盤送到正確的桌上。",
  "I want some 後面接想要的食物，some 表示一些。",
  [
   "I want some rice.",
   "我想吃些飯",
   "🍚",
   "米飯"
  ],
  [
   "I want some pizza.",
   "我想吃些披薩",
   "🍕",
   "披薩"
  ],
  [
   "I want some soup.",
   "我想喝些湯",
   "🍲",
   "湯"
  ]
 ],
 [
  "⏰",
  "時鐘修理站",
  "What time is it?",
  "現在幾點？",
  "小鎮的時鐘停了！選出正確的鐘面。",
  "整點用數字加 o'clock。仔細看看短針指到哪個數字。",
  [
   "It's seven o'clock.",
   "現在七點",
   "🕖",
   "七點"
  ],
  [
   "It's nine o'clock.",
   "現在九點",
   "🕘",
   "九點"
  ],
  [
   "It's six o'clock.",
   "現在六點",
   "🕕",
   "六點"
  ]
 ],
 [
  "🎤",
  "社團發表會",
  "What are you doing?",
  "你正在做什麼？",
  "找出正在表演的小夥伴。",
  "說正在做的動作，用 I'm 加上動詞的 ing 形式。",
  [
   "I'm singing.",
   "我正在唱歌",
   "🎤",
   "唱歌"
  ],
  [
   "I'm reading.",
   "我正在閱讀",
   "📖",
   "閱讀"
  ],
  [
   "I'm dancing.",
   "我正在跳舞",
   "💃",
   "跳舞"
  ]
 ],
 [
  "🏠",
  "捉迷藏",
  "Where are you?",
  "你在哪裡？",
  "小夥伴躲到哪裡去了？",
  "說自己在某個房間裡，可以用 I'm in the 加上房間名稱。",
  [
   "I'm in the kitchen.",
   "我在廚房",
   "🍳",
   "廚房"
  ],
  [
   "I'm in the bedroom.",
   "我在臥室",
   "🛏️",
   "臥室"
  ],
  [
   "I'm in the bathroom.",
   "我在浴室",
   "🛁",
   "浴室"
  ]
 ],
 [
  "🎩",
  "失物偵探",
  "Where's my hat?",
  "我的帽子在哪裡？",
  "跟著線索，找到帽子和箱子的位置關係。",
  "on 在表面上，in 在裡面，under 在下面。",
  [
   "It's on the box.",
   "在箱子上面",
   "on",
   "上面"
  ],
  [
   "It's in the box.",
   "在箱子裡面",
   "in",
   "裡面"
  ],
  [
   "It's under the box.",
   "在箱子下面",
   "under",
   "下面"
  ]
 ]
]
const app=document.createElement('div');app.className='eunit';root.replaceChildren(app)
const style='<style>.eunit{color:#203a5a;background:#f1f8ff;border-radius:26px;padding:clamp(10px,2vw,23px);font:600 clamp(15px,2vw,18px)/1.5 system-ui,sans-serif;max-width:900px;text-align:center;margin:auto}.eunit *{box-sizing:border-box}.eunit button{appearance:none;cursor:pointer;touch-action:manipulation;min-height:48px;padding:11px 15px;font:inherit;background:white;border:2px solid #c8dcf1;box-shadow:0 3px #c8dcf1;border-radius:16px;color:#203a5a}.eunit button:active{transform:translateY(2px);box-shadow:none}.eunit button:focus-visible{outline:4px solid #edac41}.eunit button:disabled{cursor:default}.eunit .row{display:flex;align-items:center;justify-content:center;gap:9px;flex-wrap:wrap;margin:12px 0}.eunit .tile{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,44%),1fr));gap:12px}.eunit .tile button{padding:12px 4px}.eunit .tile button span{display:block;font-size:2em}.eunit .tile small{display:block;font-size:13px;color:#4c648b}.eunit .top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px}.eunit .tile button.yes,.eunit button.yes{background:#126659;border-color:#126659;color:#fff;box-shadow:0 3px #154d48}.eunit .no{border-color:#f49a5d;background:#fff3dd}.eunit .bubble{background:#fff3d5;padding:12px;border-radius:16px;margin:12px 0;color:#744316}.eunit .bubble strong{font-size:1.22em;display:block}.eunit .card{font-size:1.25em;background:white;border-radius:17px;padding:13px;margin:14px 0;color:#23576a}.eunit .choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:14px 0}.eunit .choices button{padding:9px 2px}.eunit .choices span{display:block;font-size:clamp(24px,4.5vw,39px)}.eunit svg{width:100%;max-width:108px;display:block;margin:auto}.eunit .note{color:#2c5872;margin:12px 0;font-size:.94em}.eunit .label{margin:12px 0 8px;text-align:left;color:#3b658b}.eunit a{color:inherit}.eunit .empty{border-bottom:3px dashed #8eabc5;padding:0 18px}.eunit .letter{font-size:1.18em}.eunit details{font-size:.82em;margin-top:15px}</style>'
const key='g4English.v1.stars';let stats={}
try{stats=JSON.parse(localStorage.getItem(key))||{}}catch{}
let u,idx,step,seq,opts,bank,correct,show,feedback,miss,picked,active,playing=0
const shuffle=l=>{let a=[...l];for(let k=a.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function menu(){
 app.innerHTML=style+'<div class="top"><b>英語環遊島 · 翰林主題</b><span>已完成 '+units.filter((_,i)=>stats[i]).length+' / 8</span></div><div class="note">挑一站出發，聽一聽、排句子，再換你說。</div>'+[0,1].map(t=>'<div class="label">四年級'+(t?'下':'上')+'學期</div><div class="tile">'+units.slice(t*4,t*4+4).map((unit,j)=>'<button data-unit="'+(t*4+j)+'"><span>'+unit[0]+'</span>'+unit[1]+'<small>'+(stats[t*4+j]?'⭐ 已完成':'進入任務')+'</small></button>').join('')+'</div>').join('')+'<details><summary>主題參考</summary>參照彰化縣陝西國小 115 學年度 Here We Go 3、4 公開教學計畫，自編題目。<br><a target="_blank" rel="noopener" href="https://www.curriculum.chc.edu.tw/years/115/public-attachments/92675#page=1">四上課程</a>　<a target="_blank" rel="noopener" href="https://www.curriculum.chc.edu.tw/years/115/public-attachments/92675#page=66">四下課程</a></details>'
}
function cancel(){playing++;if(active&&window.speechSynthesis)window.speechSynthesis.cancel();active=null}
function speak(text){
 cancel();let k=playing
 const fail=()=>{if(k!==playing||!app.isConnected)return;show=true;render();app.querySelector('.note').textContent='暫時無聲，先看英文提示，一樣可以完成任務。'}
 try{
 if(typeof window.speakKid==='function'){let p=window.speakKid(text);if(p!==false){if(p&&p.catch)p.catch(fail);return}}
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail()
 let a=active=new SpeechSynthesisUtterance(text);a.lang='en-US';a.rate=.88;a.onerror=fail;a.onend=()=>{if(playing===k)active=null};window.speechSynthesis.speak(a)
 }catch{fail()}
}
function start(n){idx=n;u=units[n];seq=shuffle([6,7,8]);step=0;next()}
function next(){
 correct=false;show=false;feedback='';miss=-1;picked=[];opts=shuffle([6,7,8])
 bank=shuffle(u[seq[0]][0].split(' '));render()
}
function picture(i){
 if(idx!==7)return '<span>'+u[i][2]+'</span>'
 const hat=y=>'<g transform="translate(55,'+y+')"><path d="M-17 0L-14 -22H14L17 0" fill="#7252ac" stroke="#453873" stroke-width="2"/><path d="M-15 -6H15" stroke="#ffcc52" stroke-width="6"/><ellipse rx="26" ry="5" fill="#553788"/></g>'
 const rect=(i===6?38:i===7?26:8)
 return '<svg aria-hidden="true" viewBox="0 0 110 92"><rect x="20" y="'+rect+'" width="70" height="45" rx="5" fill="#e6a456" stroke="#956136" stroke-width="3"/>'+(i===7?'<rect x="24" y="30" width="62" height="37" rx="4" fill="#fff2d6"/>':'<rect x="48" y="'+rect+'" width="14" height="22" fill="#fff3c9"/>')+hat([36,58,82][i-6])+'</svg>'
}
function render(){
 let head='<div class="top"><button data-do="menu">← 翰林主題地圖</button><b>'+u[0]+' '+u[1]+'</b><span>'+(step+1)+' / 5</span></div>'
 let target=u[seq[step%3]]
 let q=step<3?u[4]:step===3?'換你當造句高手！依照中文點字卡。':'聽完問句，先大聲說出英文回答。'
 let buttons='<div class="row"><button data-do="question">▶ 聽問句</button><button class="yes" data-do="answer">▶ '+(step===4?'聽示範':'聽回答')+'</button><button data-do="hint">'+(show?'收起提示':'看英文提示')+'</button></div>'
 let body=''
 if(step<3)body='<div class="choices">'+opts.map(i=>'<button data-opt="'+i+'" '+(correct?'disabled':'')+' class="'+(correct&&i===seq[step]?'yes':miss===i?'no':'')+'">'+picture(i)+u[i][3]+'</button>').join('')+'</div>'
 else if(step===3)body='<b>'+target[1]+'</b><div class="card">'+(picked.join(' ')||'從第一個字開始')+(correct?'':' <span class="empty"></span>')+'</div><div class="row">'+bank.map((w,j)=>'<button data-pick="'+j+'" style="'+(picked.includes(w)?'visibility:hidden':'')+'" '+(correct||picked.includes(w)?'disabled':'')+'>'+w+'</button>').join('')+'</div>'
 else body='<div class="card">'+picture(seq[1])+' '+target[1]+'</div>'+(correct?'':'<button data-do="said">我試著說了，對照答案</button>')
 app.innerHTML=style+head+'<div class="bubble"><strong>'+u[2]+'</strong>'+u[3]+'<br>'+q+'</div>'+buttons+((show||correct)?'<div class="letter">'+target[0]+'</div>':'')+body+'<div class="note" role="status">'+(feedback||(step<3?'沒聲音？點「看英文提示」，照樣能玩。':step===3?'排錯也沒關係，已經排好的字會留下來。':'自己練習，不錄音，也不評分。'))+'</div>'+(correct?'<button class="yes" data-do="next">'+(step===4?'領取三顆星':'下一題 →')+'</button>':'')
}
function win(){correct=true;feedback=step===4?'跟著示範再說一次吧！ '+u[5]:step===3?'排對了！ '+u[5]:'答對了！ '+u[seq[step]][1]+'。'+u[5]}
function end(){
 stats[idx]=3;try{localStorage.setItem(key,JSON.stringify(stats))}catch{}
 app.innerHTML=style+'<div class="card">⭐⭐⭐<br>'+u[1]+' 完成！</div><p>'+u[2]+'</p>'+seq.map(i=>'<div>'+u[i][0]+'　'+u[i][1]+'</div>').join('')+'<div class="row"><button data-do="menu">換主題</button><button class="yes" data-do="home">帶著三顆星回大廳</button></div>'
}
app.onclick=e=>{
 const b=e.target.closest('button');if(!b||!app.contains(b)||b.disabled)return
 const d=b.dataset;cancel()
 if('unit'in d){start(+d.unit);return}
 if(d.do==='menu'){menu();return}
 if(d.do==='home'){app.onclick=null;finish(3,units[idx][1]);return}
 if(d.do==='question'){speak(u[2]);return}
 if(d.do==='answer'){speak(u[seq[step%3]][0]);return}
 if(d.do==='next'&&correct){step++;if(step===5)end();else next();return}
 if(d.do==='hint')show=!show
 else if(d.do==='said')win()
 else if('opt'in d&&!correct){
 let i=+d.opt
 if(i===seq[step])win()
 else{miss=i;show=true;feedback='你選的是「'+u[i][3]+'」，它的說法是 '+u[i][0]+' 比較一下上方這句，再選一次。'}
 }else if('pick'in d&&!correct){
 let list=u[seq[0]][0].split(' '),expected=list[picked.length],w=bank[+d.pick]
 if(w===expected){picked.push(w);feedback='對了！繼續接下一個字。';if(picked.length===list.length)win()}
 else feedback=u[5]+' 下一個字試試 '+expected
 }
 render()
}
if(Number.isInteger(lesson)){start(lesson)}else menu()
}

// P1-06: two classroom listening instructions, separate from recorded restaurant audio.
;(()=>{
 const items=[
  {id:'en-listen-open-notebook',text:'Open your notebook.',cn:'打開你的筆記本。',pic:0,tip:'Open 是「打開」，notebook 是「筆記本」。'},
  {id:'en-listen-close-notebook',text:'Close your notebook.',cn:'合上你的筆記本。',pic:1,tip:'Close 是「合上」，和 open 的動作相反。'}
 ]
 const legacyKey='g4English.notebook.v1.lastResult',prefix='g4English.notebook.v1.result.',pending=new Map()
 const valid=s=>s==='correct'||s==='wrong'
 function readWrong(){
  const values={};let unread=false
  try{
   const raw=localStorage.getItem(legacyKey),last=raw===null?{}:JSON.parse(raw)
   if(!last||typeof last!=='object'||Array.isArray(last))unread=true
   else for(const {id} of items){if(last[id]==='wrong'||last[id]==='correct')values[id]=last[id];else if(last[id]!==undefined&&last[id]!=='skipped')unread=true}
  }catch{unread=true}
  for(const {id} of items){
   try{const raw=localStorage.getItem(prefix+id);if(raw!==null){const value=JSON.parse(raw);if(!valid(value))unread=true;else values[id]=value}}catch{unread=true}
  }
  return {unread,ids:items.map((x,i)=>values[x.id]==='wrong'?i:-1).filter(i=>i>=0)}
 }
 // P2-14: a deferred attempt has no reliable order relative to other tabs.
 // Keep the existing per-ID scalar format; only a fresh answer may replace a
 // differing confirmed result. Equal results need no write. A conflict remains
 // pending until confirmed by an equal result or superseded by a fresh answer.
 function saveOne(id,entry,fresh=false){
  try{
   const key=prefix+id,raw=localStorage.getItem(key),current=raw===null?null:JSON.parse(raw)
   if(raw!==null&&!valid(current))return
   if(current===entry.status){pending.delete(id);return}
   if(fresh)entry.hadConfirmed=raw!==null
   if(!fresh&&(entry.conflict||raw!==null||entry.hadConfirmed)){
    entry.conflict=true;return
   }
   const value=JSON.stringify(entry.status)
   localStorage.setItem(key,value)
   if(localStorage.getItem(key)===value)pending.delete(id)
  }catch{}
 }
 function retry(){for(const [id,entry] of pending)saveOne(id,entry)}
 function record(item,status){
  const entry={status,hadConfirmed:false,conflict:false}
  pending.set(item.id,entry);saveOne(item.id,entry,true)
 }
 window.retryNotebookWrong4=retry
 window.notebookWrongNotice4=()=>{
  const {unread}=readWrong(),conflicts=[...pending.values()].filter(entry=>entry.conflict).length
  return (unread?' 教室指令錯題紀錄待確認，未覆寫異常資料。':'')+(pending.size?' 教室指令有 '+pending.size+' 題錯題狀態尚未確認儲存，重開可能遺失。':'')+(conflicts?' 其中 '+conflicts+' 題與已確認狀態有衝突；重試不覆寫，請重新完成教室短任務確認。':'')
 }
 window.startNotebook=function(root,finish,back){
 if(window.sproutAppBuild4!==engUnitsBuild4)return engUnitsGuard4(root,back)
 const box=document.createElement('section');box.className='notebook4';root.replaceChildren(box)
 const css=`<style>
 .notebook4{max-width:760px;margin:auto;background:#f4f8ff;border:2px solid #cad9ee;border-radius:25px;padding:clamp(12px,3vw,24px);color:#23415e;font:600 clamp(16px,2vw,19px)/1.55 system-ui;text-align:center}
 .notebook4 h2,.notebook4 p{margin:11px 0}.notebook4 .row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px}.notebook4 button{min-height:50px;font:inherit;border:2px solid #bfd1e6;border-radius:18px;padding:11px 15px;background:white;color:#23415e;touch-action:manipulation;cursor:pointer}.notebook4 button:disabled{opacity:.65;cursor:default}.notebook4 button:focus-visible{outline:3px solid #c77e0a;outline-offset:3px}.notebook4 .listen,.notebook4 .next{background:#176f67;color:white;border-color:#176f67}.notebook4 .pictures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.notebook4 .pictures button{min-width:0;min-height:100px;padding:8px}.notebook4 svg{display:block;width:100%;height:auto;max-width:190px;margin:auto}.notebook4 .right{border-color:#248867;background:#c9f1e0;opacity:1!important}.notebook4 .wrong{border-color:#c46e29;background:#fff1d2;opacity:1!important}.notebook4 .status{min-height:30px;color:#315875}.notebook4 .explain{padding:14px;border-radius:18px;background:#fff3cf}.notebook4 .explain strong{font-size:1.18em}.notebook4 .progress{font-size:.85em;color:#3e5975}
 </style>`
 const image=k=>'<svg viewBox="0 0 160 112" aria-hidden="true"><rect x="4" y="4" width="152" height="104" rx="15" fill="#e5effd"/><g stroke="#244764" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+(k===0?
 '<path d="M15 20Q45 11 80 28Q115 11 145 20V92Q114 83 80 99Q46 83 15 92Z" fill="#7194d3"/><path d="M20 17Q46 10 80 25Q114 10 140 17V85Q114 75 80 92Q46 75 20 85Z" fill="#fffdf4"/><path d="M80 25V92M32 37L65 40M32 49L65 52M32 61L65 64M95 40L128 37M95 52L128 49M95 64L128 61" fill="none" stroke="#92a9c8"/>':
 '<rect x="42" y="16" width="86" height="82" rx="7" fill="#94b3ea"/><rect x="36" y="12" width="86" height="82" rx="7" fill="#f6ad72"/><path d="M47 14V92M52 25H107M52 32H107" fill="none" stroke="#9b5a39"/><rect x="64" y="43" width="41" height="24" rx="4" fill="#fff9e6"/>')+'</g></svg>'
 let plan=[0,1],step=0,review=false,phase='idle',selected=-1,outcome='',assistance=false,reveal=false,generation=0,timer=null,utterance=null,started=false,ended=false,closed=false
 let independent=0,assisted=0,skipped=0,order=[]
 function setOrder(){order=Math.random()<.5?[0,1]:[1,0]}
 function cancel(){
  ++generation;clearTimeout(timer);timer=null;const u=utterance;utterance=null
  if(u)window.speechSynthesis?.cancel()
  window.stopKid?.()
 }
 function dispose(){closed=true;cancel();if(window.stopNotebook4===dispose)window.stopNotebook4=null}
 window.stopNotebook4=dispose
 function say(){
  if(ended||closed||outcome||reveal)return
  cancel();phase='loading';started=false;draw()
  const token=generation,item=items[plan[step]]
  const live=()=>!closed&&token===generation&&box.isConnected&&phase==='loading'
  const fail=()=>{if(!live())return;cancel();phase='failed';draw()}
  try{
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail()
   const u=utterance=new window.SpeechSynthesisUtterance(item.text);u.lang='en-US';u.rate=.88
   u.onstart=()=>{if(live())started=true}
   u.onend=()=>{if(!live())return;if(!started)return fail();clearTimeout(timer);timer=null;utterance=null;phase='ready';draw()}
   u.onerror=fail;timer=setTimeout(fail,15000);window.speechSynthesis.speak(u)
  }catch{fail()}
 }
 function submit(choice){
  if(closed||ended||outcome||(choice!==-1&&!['ready','reading','correction'].includes(phase)))return
  cancel();const item=items[plan[step]];selected=choice
  if(choice===-1){outcome='skipped';skipped++}
  else if(choice!==item.pic){record(item,'wrong');assistance=true;reveal=true;phase='correction';draw();return}
  else{outcome='correct';if(assistance){assisted++}else{independent++;record(item,'correct')}}
  draw()
 }
 function resetQuestion(){phase='idle';selected=-1;outcome='';assistance=false;reveal=false;setOrder()}
 function restartWrong(){
  const wrong=readWrong();if(wrong.unread||!wrong.ids.length)return
  cancel();plan=wrong.ids;review=true;step=independent=assisted=skipped=0;ended=false;resetQuestion();draw()
 }
 const result=()=> '獨立答對 '+independent+'/'+plan.length+'；閱讀或提示完成 '+assisted+'；跳過 '+skipped
 function draw(){
  if(closed)return
  const wrong=readWrong(),notice=window.notebookWrongNotice4()
  const previous='<p class="progress" role="status">'+(wrong.unread?'本機錯題數待確認':'已確認本機錯題：'+wrong.ids.length+' 題')+notice+'</p>'+(notice?'<button type="button" data-note-act="retry">重試儲存／讀取</button>':'')
  if(ended){
   box.innerHTML=css+'<h2>教室指令本輪結果</h2><p>'+result()+'</p><p>'+(review?'複習不另計星星或每日任務。':'獨立答對才計星星；有跳過不算完成本輪。')+'</p>'+previous+'<button type="button" class="next" data-note-act="finish">'+(review?'回大廳':'記錄本輪成果')+'</button>'
   return
  }
  const item=items[plan[step]],status=outcome?'已結束這題':phase==='loading'?'正在播放，聽完再選。':phase==='ready'?'播放已完成；確實聽到才選圖，沒聲可閱讀或跳過。':phase==='failed'?'播放未確認完整。可重試、閱讀或不計分跳過。':phase==='reading'?'閱讀後選圖，不計獨立聽力星星。':phase==='correction'?'再想想！依照提示選正確的圖片。':'先按播放，聽聽老師的指令。'
  box.innerHTML=css+'<h2>📓 教室小幫手</h2><p class="progress">'+(review?'錯題複習':'短任務')+' · '+(step+1)+' / '+plan.length+'　|　通用小四英語練習</p><p>聽老師說的英文，選擇符合指令的圖片。</p>'+
   (!outcome&&!reveal?'<button type="button" class="listen" data-note-act="listen">▶ '+(phase==='loading'?'重新播放':'播放教室指令')+'</button>':'')+
   '<p class="status" role="status">'+status+'</p><div class="pictures">'+order.map(k=>'<button type="button" data-note-pic="'+k+'" aria-label="'+(k===0?'打開的筆記本':'合上的筆記本')+'" '+(outcome||!['ready','reading','correction'].includes(phase)?'disabled':'')+' class="'+((outcome&&outcome!=='skipped'||phase==='correction')&&k===item.pic?'right':phase==='correction'&&selected===k?'wrong':'')+'">'+image(k)+'</button>').join('')+'</div>'+
   (outcome||reveal?'<div class="explain" aria-live="polite"><p>'+(outcome==='correct'?'答對了！':outcome==='skipped'?'這題跳過，不計聽力分。':phase==='correction'?'正確的是綠框圖片。':'閱讀提示')+'</p><strong lang="en">'+item.text+'</strong><p>'+item.cn+'</p><p>'+item.tip+'</p></div>':'')+
   (outcome?'<button type="button" class="next" data-note-act="next">'+(step+1===plan.length?'查看本輪成果':'換一個指令 →')+'</button>':'<div class="row">'+(!reveal?'<button type="button" data-note-act="read">沒聽清楚，改閱讀</button>':'')+'<button type="button" data-note-act="skip">不計分跳過</button>'+(!review&&step===0&&phase==='idle'&&!wrong.unread&&wrong.ids.length?'<button type="button" data-note-act="review">複習錯題</button>':'')+'</div>')+previous
 }
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||!box.contains(b)||closed)return
  const d=b.dataset
  if('notePic'in d)return submit(+d.notePic)
  if(d.noteAct==='listen')return say()
  if(d.noteAct==='read'&&!outcome&&!reveal){cancel();assistance=true;reveal=true;phase='reading';draw();return}
  if(d.noteAct==='skip')return submit(-1)
  if(d.noteAct==='review'&&step===0&&phase==='idle')return restartWrong()
  if(d.noteAct==='retry'){retry();draw();return}
  if(d.noteAct==='next'&&outcome&&!ended){cancel();if(++step===plan.length)ended=true;else resetQuestion();draw();return}
  if(d.noteAct==='finish'&&ended){dispose();if(review)back();else finish(independent,'教室指令（'+result()+'）',{listening:{total:2,independent,assisted,skipped}})}
 }
 resetQuestion();draw()
 }
})()
