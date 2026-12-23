const mysteries=[
['自然','🔦','影子怪獸','小兔要演皮影戲，想讓同一隻紙偶變得更大。',[
['固定手電筒和白牆。紙偶在中間，要往哪裡移？',['往手電筒移','往白牆移','只把房間的燈關掉'],0,'想像光束從一個小點向外散開。','靠近小光源的紙偶能擋住更大範圍的光，所以牆上的影子比較大。'],
['想知道影子變大是不是因為距離，哪兩次可以公平比較？',['甲和丙','甲和乙','乙和丙'],1,'找出紙偶大小相同的兩次。','甲、乙用同一隻紙偶，只改變燈到紙偶的距離。丙連紙偶大小都換了。','燈和牆固定。甲用 5 公分紙偶，離燈 20 公分。乙用 5 公分紙偶，離燈 40 公分。丙用 8 公分紙偶，離燈 40 公分。'],
['紙偶不動，手電筒往左移，牆上的影子會往哪邊移？',['左邊','留在原地','右邊'],2,'用手指從左邊的燈經過紙偶，繼續往前畫。','光沿直線前進。從左照過來，紙偶後方被遮住的區域會偏右。']]],
['英文','🎧','消失的背包','兩位同學在找背包。先聽完，再找線索。',[
['Mia 在找哪一個背包？',['紅色','藍色','黃色'],1,'注意 Mine is 後面的顏色。','Mine is blue. 表示「我的是藍色的」。紅色是同學先猜的。'],
['背包最後在哪裡找到？',['桌上','椅子下面','門邊的椅子上'],2,'聽到 No 時，先別急著選。','最後一句說 on the chair by the door，指門邊那張椅子上。'],
['如果你是 Mia，要請同學把背包遞給你，哪一句最合適？',['Can you pass it to me, please?','Can I sit here?','Is this your chair?'],0,'pass it to me 是把東西遞給我。','Can you pass it to me, please? 在這裡的 it 是指背包。試著自己說一次。']]],
['數學','🎟️','園遊會小店長','小狐用 350 元買了 4 盒果凍，每盒 6 顆，每盒 48 元。每顆賣 12 元。',[
['付完 4 盒的錢，還剩多少元？',['158 元','192 元','302 元'],0,'先算四盒的成本，再從 350 元扣掉。','48 × 4 ＝ 192 元，350 − 192 ＝ 158 元。'],
['如果留下 3 顆當獎品，其他全賣完，能收到多少元？',['288 元','252 元','216 元'],1,'先把盒數換成顆數，再扣掉獎品。','4 × 6 ＝ 24 顆。剩下 21 顆可賣，21 × 12 ＝ 252 元。'],
['從原來的 350 元算起，送出 3 顆、其餘賣完，最後比原來多多少錢？',['252 元','410 元','60 元'],2,'收到的錢要先扣掉買果凍的成本。','收入 252 元減去成本 192 元，才是多出的 60 元。410 元是最後手上的全部現金。']]],
['國語','✉️','沒寫名字的信','下課時，小晴把傘靠在門邊。放學鐘響了，雨聲蓋過了腳步聲。她走到門口，傘不見了，只剩一張紙條：「先借我十分鐘，別走！」窗外，一把熟悉的黃傘慢慢向校門移去，傘下露出一大一小兩雙鞋。',[
['哪個細節最能支持「有人用傘送另一個人」的推測？',['雨聲很大','一大一小兩雙鞋','下課時傘在門邊'],1,'哪個細節讓你知道傘下可能有兩個人？','兩雙鞋暗示兩個人同行，但還不知道他們是誰。'],
['單靠這段故事，哪件事還不能確定？',['紙條上要她等十分鐘','外面正在下雨','借傘的人是她哥哥'],2,'回去找找看，紙條有署名嗎？','文章沒有寫出借傘人的身分。合理的猜測也需要證據。'],
['哪個續寫最能呼應「先借我十分鐘」？',['不久，黃傘又朝教室走來。','第二天，晴空萬里。','她打開書包拿出數學課本。'],0,'哪個結尾接回紙條上的約定？','黃傘在短時間內回來，讓前面的約定有了回應。你會讓誰從傘下探出頭呢？']]]
]
const lines4=['Mia, is this red backpack yours?','No, mine is blue.','Is it under the chair?','No. Oh, there it is! It’s on the chair by the door.']
const weeklyWrongPrefix4='g4Weekly.wrong.v1.',weeklyOwnerPrefix4='g4Weekly.pending-owner.v1.',weeklyRevisionPrefix4='g4Weekly.pending-revision.v1.',weeklyWrongPending4=new Map(),weeklyWrongSeen4=new Map()
let weeklyOwnerSeq4=0
let weeklyWrongReadError4=false
function weeklyId4(book,item){
 const direct=item?.[6]?.id,scope=book?.[5]?.id,prompt=item?.[0]
 if(typeof direct==='string'&&/^[a-z0-9][a-z0-9-]{2,79}$/.test(direct))return direct
 if(typeof scope!=='string'||!/^[a-z0-9][a-z0-9-]{2,63}$/.test(scope)||typeof prompt!=='string')return ''
 let hash=2166136261
 for(const ch of prompt){hash^=ch.codePointAt(0);hash=Math.imul(hash,16777619)}
 return scope+'-'+(hash>>>0).toString(36)
}
const weeklyKey4=id=>weeklyWrongPrefix4+id
const weeklyOwnerKey4=id=>weeklyOwnerPrefix4+id
const weeklyRevisionKey4=id=>weeklyRevisionPrefix4+id
function weeklyToken4(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+(++weeklyOwnerSeq4).toString(36)+'-'+Math.random().toString(36).slice(2)}
function weeklyMarkRevision4(op){
 try{localStorage.setItem(weeklyRevisionKey4(op.id),op.token);return localStorage.getItem(weeklyRevisionKey4(op.id))===op.token}catch{return false}
}
function weeklyMarkOwner4(op){
 try{localStorage.setItem(weeklyOwnerKey4(op.id),op.owner);return localStorage.getItem(weeklyOwnerKey4(op.id))===op.owner}catch{return false}
}
function weeklyOwns4(op){
 try{return localStorage.getItem(weeklyOwnerKey4(op.id))===op.owner?1:0}catch{return -1}
}
function weeklyOwnsRevision4(op){
 try{return localStorage.getItem(weeklyRevisionKey4(op.id))===op.token?1:0}catch{return -1}
}
function weeklyClearOwner4(op){
 try{const key=weeklyOwnerKey4(op.id);if(localStorage.getItem(key)===op.owner)localStorage.removeItem(key)}catch{}
}
function weeklyClearRevision4(op){
 try{const key=weeklyRevisionKey4(op.id);if(localStorage.getItem(key)===op.token)localStorage.removeItem(key)}catch{}
}
function weeklyStored4(book,item,refresh=false){
 const id=weeklyId4(book,item);if(!id)return false
 try{const raw=localStorage.getItem(weeklyKey4(id));if(raw===null){weeklyWrongSeen4.delete(id);return false}const rec=JSON.parse(raw);if(rec?.id!==id){weeklyWrongReadError4=true;return false}if(refresh||!weeklyWrongSeen4.has(id))weeklyWrongSeen4.set(id,localStorage.getItem(weeklyRevisionKey4(id)));return true}catch{weeklyWrongReadError4=true;return false}
}
function weeklyRemember4(book,item){
 const id=weeklyId4(book,item);if(!id)return true
 const token=weeklyToken4(),op={type:'set',id,token,value:JSON.stringify({id}),owner:JSON.stringify({id,token}),wrote:false};weeklyWrongPending4.set(id,op)
 if(!weeklyMarkRevision4(op)||!weeklyMarkOwner4(op))return false
 try{const key=weeklyKey4(id),old=localStorage.getItem(key);if(old!==null){const rec=JSON.parse(old);if(rec?.id!==id){weeklyClearOwner4(op);weeklyClearRevision4(op);return false}}else{localStorage.setItem(key,op.value);op.wrote=true}if(localStorage.getItem(key)!==op.value)return false;op.wrote=true;weeklyWrongSeen4.set(id,op.token);weeklyClearOwner4(op);weeklyWrongPending4.delete(id);return true}catch{return false}
}
function weeklyRemove4(book,item){
 const id=weeklyId4(book,item);if(!id)return true
 const revision=weeklyWrongSeen4.has(id)?weeklyWrongSeen4.get(id):undefined,op={type:'remove',id,revision};weeklyWrongPending4.set(id,op)
 try{const key=weeklyKey4(id),raw=localStorage.getItem(key);if(raw!==null&&JSON.parse(raw)?.id!==id)return false;const current=localStorage.getItem(weeklyRevisionKey4(id));if(revision===undefined||current!==revision){weeklyWrongSeen4.set(id,current);weeklyWrongPending4.delete(id);return true}localStorage.removeItem(key);if(localStorage.getItem(key)!==null)return false;if(revision!==null)weeklyClearRevision4({id,token:revision});weeklyWrongSeen4.delete(id);weeklyWrongPending4.delete(id);return true}catch{return false}
}
function weeklyResolveCorrect4(book,item){
 const id=weeklyId4(book,item);if(!id)return true
 const pending=weeklyWrongPending4.get(id)
 if(pending?.type==='set'){weeklyWrongPending4.set(id,{...pending,type:'owned-remove'});return true}
 return weeklyStored4(book,item)?weeklyRemove4(book,item):true
}
function retryWeeklyWrong4(){
 for(const op of [...weeklyWrongPending4.values()])try{
  const key=weeklyKey4(op.id),old=localStorage.getItem(key)
  if(op.type==='set'){
   if(old!==null&&JSON.parse(old)?.id!==op.id)continue
   if(!weeklyMarkRevision4(op)||!weeklyMarkOwner4(op))continue
   if(old===null){localStorage.setItem(key,op.value);op.wrote=true}
   if(localStorage.getItem(key)===op.value){op.wrote=true;weeklyWrongSeen4.set(op.id,op.token);weeklyClearOwner4(op);weeklyWrongPending4.delete(op.id)}
  }else if(op.type==='cancel'){
   if(old===null)weeklyWrongPending4.delete(op.id)
  }else if(op.type==='owned-remove'){
   if(old===null){weeklyClearOwner4(op);weeklyClearRevision4(op);weeklyWrongSeen4.delete(op.id);weeklyWrongPending4.delete(op.id);continue}
   if(JSON.parse(old)?.id!==op.id)continue
   const revision=weeklyOwnsRevision4(op)
   if(revision<0)continue
   if(revision===0){weeklyClearOwner4(op);try{weeklyWrongSeen4.set(op.id,localStorage.getItem(weeklyRevisionKey4(op.id)))}catch{}weeklyWrongPending4.delete(op.id);continue}
   const owner=weeklyOwns4(op)
   if(owner<0)continue
   if(owner===0&&!weeklyMarkOwner4(op))continue
   if(weeklyOwnsRevision4(op)!==1||weeklyOwns4(op)!==1)continue
   localStorage.removeItem(key);if(localStorage.getItem(key)===null){weeklyClearOwner4(op);weeklyClearRevision4(op);weeklyWrongSeen4.delete(op.id);weeklyWrongPending4.delete(op.id)}
  }else{
   if(old!==null&&JSON.parse(old)?.id!==op.id)continue
   const current=localStorage.getItem(weeklyRevisionKey4(op.id))
   if(op.revision===undefined||current!==op.revision){weeklyWrongSeen4.set(op.id,current);weeklyWrongPending4.delete(op.id);continue}
   localStorage.removeItem(key);if(localStorage.getItem(key)===null){if(op.revision!==null)weeklyClearRevision4({id:op.id,token:op.revision});weeklyWrongSeen4.delete(op.id);weeklyWrongPending4.delete(op.id)}
  }
 }catch{}
 return weeklyWrongPending4.size===0
}
function weeklyWrongNotice4(){
 let add=0,remove=0;for(const op of weeklyWrongPending4.values())op.type==='set'?add++:remove++
 return (weeklyWrongReadError4?'有當週錯題資料無法辨識，未改動原資料。':'')+(add?'有 '+add+' 題當週錯題尚未儲存，重開可能無法複習。':'')+(remove?'有 '+remove+' 題已獨立答對，但錯題移除尚未確認。':'')
}
const weeklyWrongItems4=book=>book?.[4]?.filter(item=>weeklyStored4(book,item))||[]
function weeklyReviewStored4(book,item){
 const id=weeklyId4(book,item);if(!id||!weeklyStored4(book,item,true))return false
 const pending=weeklyWrongPending4.get(id)
 if(pending?.type==='set')try{
  const current=localStorage.getItem(weeklyRevisionKey4(id))
  if(current!==pending.token){weeklyClearOwner4(pending);weeklyWrongPending4.delete(id)}
 }catch{}
 return true
}
const weeklyReviewItems4=book=>book?.[4]?.filter(item=>weeklyReviewStored4(book,item))||[]
function weeklyReviewEnd4(root,book,restart){
 const remain=weeklyWrongItems4(book).length
 root.innerHTML='<div class="end4"><div style="font-size:42px">🧠</div><h1>錯題複習完成</h1><p role="status">'+(remain?'還有 '+remain+' 題需要再獨立答對。':'這組錯題已全部獨立答對。')+weeklyWrongNotice4()+'</p><button class="pill4" data-weekly-restart>回到完整任務</button></div>'
 root.querySelector('[data-weekly-restart]').onclick=restart;scrollTo(0,0)
}
window.retryWeeklyWrong4=retryWeeklyWrong4
window.weeklyWrongNotice4=weeklyWrongNotice4
// A weekly listening task is distinct from a reading/grammar exercise.
function weeklyListening4(root,finish,book){
 const speech=window.speechSynthesis
 let step=0,earned=0,assisted=0,skipped=0,seq=0,review=false,reviewQs=[]
 root.className='case4'
 function stop(){seq++;speech?.cancel()}
 function render(){
  stop()
  const qs=review?reviewQs:book[4],item=qs[step]
  const [q,opts,ans,hint,why,ctx]=item
  const current=step
  let ready=false,helped=false,done=false,started=false,reading=false,playing=false
  const rejected=new Set()
  const wrongs=review?[]:weeklyWrongItems4(book)
  root.innerHTML='<article><small>'+(review?'錯題聽力':'聽力任務')+'　'+(step+1)+' / '+qs.length+'</small><h2>'+book[1]+' '+book[2]+'</h2>'+(wrongs.length?'<button id="weeklyReview4">錯題複習（'+wrongs.length+'）</button>':'')+'<div class="cue" id="cue4">先聽完，再選答案。沒有聽到聲音，可以改做閱讀或跳過（不計聽力星星）。</div><div id="tools4"><button id="say4">▶ 播放英文</button><button id="read4">看文字（不計聽力）</button><button id="skip4">跳過（不計分）</button></div><h3>'+q+'</h3><div id="choices4"></div><p id="msg4" role="status"></p><button id="tip4" disabled>🔍 找線索（不計聽力星星）</button><button id="step4" hidden>'+(step===qs.length-1?(review?'完成錯題複習':'看本次結果'):'下一個線索 →')+'</button></article>'
  const cue=$4('cue4'),msg=$4('msg4'),say=$4('say4'),readText=$4('read4'),skip=$4('skip4'),tip=$4('tip4'),next=$4('step4'),choices=$4('choices4'),reviewButton=root.querySelector('#weeklyReview4')
  if(reviewButton)reviewButton.onclick=()=>{reviewQs=weeklyReviewItems4(book);if(!reviewQs.length)return;review=true;step=earned=assisted=skipped=0;render()}
  const active=()=>root.isConnected&&step===current&&!done
  const buttons=[]
  function unlock(){
   for(const [b,i] of buttons)b.disabled=done||playing||(!ready&&!reading)||rejected.has(i)
   tip.disabled=done||playing||(!ready&&!reading)
  }
  function finishQuestion(isSkip){
   if(!active())return
   done=true;stop();unlock()
   say.hidden=readText.hidden=skip.hidden=tip.hidden=true
   cue.textContent=ctx
   if(isSkip){skipped++;msg.textContent='已跳過（不計分）。正確答案：'+opts[ans]+'。'+why}
   else if(helped){assisted++;msg.textContent='練習答對了！本題使用閱讀或提示，不計聽力星星。'+why}
   else{earned++;weeklyResolveCorrect4(book,item);msg.textContent='獨立聽力答對了！'+why}
   msg.textContent+=weeklyWrongNotice4()
   next.hidden=false;next.scrollIntoView({block:'nearest'})
  }
  const order=opts.map((_,i)=>i)
  for(let j=order.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[k],order[j]]=[order[j],order[k]]}
  for(const i of order){
   const b=document.createElement('button');b.textContent=opts[i];choices.append(b);buttons.push([b,i])
   b.onclick=()=>{
    if(!active()||playing||(!ready&&!reading)||rejected.has(i))return
    if(i!==ans){helped=true;rejected.add(i);weeklyRemember4(book,item);b.style.background='#ffded2';unlock();msg.textContent='再試一次。'+hint+weeklyWrongNotice4();return}
    b.style.background='#bcebc8';finishQuestion(false)
   }
  }
  unlock()
  say.onclick=()=>{
   if(!active())return
   stop();ready=false;started=false;playing=true;unlock()
   const token=seq
   const valid=()=>active()&&token===seq
   function fail(){
    if(!valid())return
    // Invalidate callbacks even if the voice engine sends an end after error.
    seq++;ready=false;started=false;playing=false;unlock();say.textContent='▶ 重試播放'
    msg.textContent='語音無法播放。可以重試、改做閱讀或跳過，不會計入聽力成績。'
   }
   if(!speech||!window.SpeechSynthesisUtterance){fail();return}
   say.textContent='▶ 重新播放';msg.textContent='播放中，請先聽完。'
   try{
    const u=new window.SpeechSynthesisUtterance(ctx);u.lang='en-US';u.rate=.87
    u.onstart=()=>{if(valid())started=true}
    u.onend=()=>{
     if(!valid())return
     if(!started){fail();return}
     seq++;ready=true;playing=false;unlock();say.textContent='▶ 再聽一次';msg.textContent=reading?'閱讀練習（不計聽力星星）。':'播放結束。聽得到才作答；若沒有聲音，請改做閱讀或跳過。'
    }
    u.onerror=fail
    speech.speak(u)
   }catch{fail()}
  }
  readText.onclick=()=>{
   if(!active())return
   stop();ready=false;playing=false;reading=true;helped=true;cue.textContent=ctx
   readText.disabled=true;say.textContent='▶ 播放英文';msg.textContent='閱讀練習（不計聽力星星）。';unlock()
  }
  skip.onclick=()=>finishQuestion(true)
  tip.onclick=()=>{if(!active()||playing||(!ready&&!reading))return;helped=true;msg.textContent='小狐狸提醒你　'+hint+'（不計聽力星星）'}
  next.onclick=()=>{
   if(!root.isConnected||step!==current||!done)return
   if(++step===qs.length){stop();if(review)return weeklyReviewEnd4(root,book,()=>{review=false;reviewQs=[];step=earned=assisted=skipped=0;render()});finish(earned,book[2]+'（獨立聽力 '+earned+'/'+qs.length+'，閱讀或提示 '+assisted+'，跳過 '+skipped+'）',{listening:{total:qs.length,independent:earned,assisted,skipped}});return}
   render()
  }
  scrollTo(0,0)
 }
 render()
}
function challenge4(root,finish,sub,book){
 const c=book||mysteries.find(x=>x[0]===sub),en=sub==='英文'||sub==='英文單元',s=window.speechSynthesis
 if(book&&en&&book[5]?.mode==='listening')return weeklyListening4(root,finish,book)
 let step=0,miss=[],support=[],seq=0,review=false,reviewQs=[]
 root.className='case4'
 function stop(){seq++;s?.cancel()}
 function render(){
 stop();const qs=review?reviewQs:c[4],item=qs[step];let [q,opts,ans,hint,why,ctx,meta]=item
 const revealAfter=book&&en&&meta?.revealAfter
 const wrongs=review?[]:weeklyWrongItems4(book)
 root.innerHTML='<article><small>'+(review?'錯題複習':'進階挑戰')+'　'+(step+1)+' / '+qs.length+'</small><h2>'+c[1]+' '+c[2]+'</h2>'+(wrongs.length?'<button id="weeklyReview4">錯題複習（'+wrongs.length+'）</button>':'')+'<div class="cue">'+(revealAfter?'先選出正確問句。':ctx||c[3])+'</div><div id="tools4"></div><h3>'+q+'</h3><div id="choices4"></div><p id="msg4" role="status"></p><button id="tip4">🔍 找線索</button><button id="step4" hidden>'+(step===qs.length-1?(review?'完成錯題複習':'領取探險星星'):'下一個線索 →')+'</button></article>'
 const reviewButton=root.querySelector('#weeklyReview4')
 if(reviewButton)reviewButton.onclick=()=>{reviewQs=weeklyReviewItems4(book);if(!reviewQs.length)return;review=true;step=0;miss=[];support=[];render()}
 if(book&&en){
 $4('tools4').innerHTML='<button id="say4"'+(revealAfter?' hidden':'')+'>▶ 聽英文</button><p id="voice4" role="status" hidden></p>'
 const say=$4('say4'),voice=$4('voice4'),next=$4('step4')
 say.onclick=()=>{
  if(!root.isConnected||!say.isConnected||(revealAfter&&next.hidden))return
  stop();const token=seq
  voice.hidden=true;voice.textContent=''
  const active=()=>token===seq&&root.isConnected&&voice.isConnected
  // Grammar narration has its own status; it must never replace answer feedback.
  const fail=(message)=>{if(active()){seq++;voice.textContent=message;voice.hidden=false}}
  if(!s||!window.SpeechSynthesisUtterance){fail('裝置無語音，請閱讀上面的英文。');return}
  try{
   const u=new SpeechSynthesisUtterance(ctx);u.lang='en-US';u.rate=.87
   u.onerror=()=>fail('語音無法播放，請閱讀問句。')
   u.onend=()=>{if(active())seq++}
   s.speak(u)
  }catch{fail('語音無法播放，請閱讀問句。')}
 }
 }else if(en){
 $4('tools4').innerHTML='<button id="listen4">▶ 聽完整對話</button><button id="show4">看英文對話</button><div id="dialog4" hidden>'+lines4.map((t,i)=>'<p>'+(i%2?'Mia':'Sam')+'　'+t+'</p>').join('')+'</div>'
 const reveal=()=>{$4('dialog4').hidden=false;$4('show4').textContent='收起對話'}
 $4('show4').onclick=()=>{if($4('dialog4').hidden)reveal();else{$4('dialog4').hidden=true;$4('show4').textContent='看英文對話'}}
 $4('listen4').onclick=()=>{stop();let k=seq
 if(!s||!window.SpeechSynthesisUtterance){reveal();return}
 const vs=s.getVoices().filter(x=>/^en[-_]/i.test(x.lang))
 function play(i){if(k!==seq||!root.isConnected)return
 if(i===4){$4('listen4').textContent='▶ 再聽一次';return}
 let u=new SpeechSynthesisUtterance(lines4[i]);u.lang='en-US';if(vs.length)u.voice=vs[i%Math.min(2,vs.length)];u.rate=.91;u.pitch=i%2?1.08:.95
 $4('listen4').textContent='播放中 '+(i+1)+' / 4';u.onend=()=>play(i+1);u.onerror=()=>{if(k===seq&&root.isConnected){reveal();$4('listen4').textContent='▶ 重聽'}};s.speak(u)}
 play(0)}
 }
 if(!book&&sub==='自然'&&step===0){
 $4('tools4').innerHTML='<svg viewBox="0 0 340 112" width="100%" style="max-height:160px"><path id="cone" fill="#ffe8ab"/><path d="M311 2v108" stroke="#294358" stroke-width="5"/><circle cx="28" cy="56" r="9" fill="#ff9e29"/><rect id="doll" width="10" y="46" height="20" rx="3" fill="#128574"/><rect id="shade" x="299" width="10" rx="4" fill="#3c485b"/></svg><label>拖動紙偶試試看　<input aria-label="紙偶離燈的距離" type="range" id="move4" min="60" max="254" value="140"></label>'
 let move=$4('move4');move.oninput=()=>{let d=+move.value,h=2830/d;$4('doll').setAttribute('x',23+d);$4('shade').setAttribute('y',56-h);$4('shade').setAttribute('height',2*h);$4('cone').setAttribute('d','M28 56 L311 '+(56-h)+' V'+(56+h)+'Z')};move.oninput()}
 const give=()=>{support[step]=true;$4('msg4').textContent='小狐狸提醒你　'+hint+weeklyWrongNotice4()}
 $4('tip4').onclick=give
 const order=[0,1,2];for(let j=2;j;j--){let k=Math.floor(Math.random()*(j+1));[order[k],order[j]]=[order[j],order[k]]}
 for(let i of order){let b=document.createElement('button');b.textContent=opts[i];$4('choices4').append(b)
 b.onclick=()=>{if(i!==ans){miss[step]=true;weeklyRemember4(book,item);b.disabled=true;b.style.background='#ffded2';give();return}
 if(!miss[step]&&!support[step])weeklyResolveCorrect4(book,item)
 Array.from($4('choices4').children).forEach(t=>t.disabled=true);b.style.background='#bcebc8';$4('tip4').hidden=true;$4('msg4').textContent='答對了！'+why+weeklyWrongNotice4();$4('step4').hidden=false;if(revealAfter){root.querySelector('.cue').textContent=ctx;$4('say4').hidden=false}$4('step4').scrollIntoView({block:'nearest'})}}
 $4('step4').onclick=()=>{stop();if(++step===qs.length){if(review)return weeklyReviewEnd4(root,book,()=>{review=false;reviewQs=[];step=0;miss=[];support=[];render()});const first=qs.length-miss.filter(Boolean).length;finish(3,c[2]+'（首次答對 '+first+'/'+qs.length+'，使用提示 '+support.filter(Boolean).length+' 題）');return}render()};scrollTo(0,0)
 }
 render()
}
