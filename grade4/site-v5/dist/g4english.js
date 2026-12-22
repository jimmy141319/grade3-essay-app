window.startEnglish = function(root, finish){
 const box=document.createElement('div');box.className="eng";root.replaceChildren(box)
 const fruit=[
 ['apple','蘋果','<path d="M49 28C19 8 4 43 22 75Q33 94 50 85Q68 94 80 72C95 40 77 12 49 28Z" fill="#ef5853"/><path d="M49 29Q49 14 40 10" stroke="#684231" stroke-width="5" fill="none"/><path d="M50 23Q52 4 74 9Q69 25 50 23Z" fill="#5dbe68"/>'],
 ['pear','梨子','<path d="M48 26Q49 15 56 9" fill="none" stroke="#7d5838" stroke-width="5"/><path d="M49 20Q27 23 27 7Q44 4 49 20Z" fill="#45a363"/><path d="M37 32Q39 20 50 21Q63 20 66 36C69 51 85 55 82 72C78 99 21 99 18 72C16 51 33 51 37 32Z" fill="#a0cf49"/>'],
 ['banana','香蕉','<path d="M60 16L72 13L76 27C94 63 53 98 15 74L11 67Q61 68 63 32Z" fill="#ffd34f" stroke="#e99a24" stroke-width="3"/><path d="M15 69Q74 81 72 31" fill="none" stroke="#efa82b" stroke-width="3"/><path d="M59 14L72 11M14 69L16 74" stroke="#67401d" stroke-width="6"/>'],
 ['orange','柳橙','<circle cx="50" cy="55" r="35" fill="#ffa22b"/><path d="M49 22Q31 24 26 8Q46 4 49 22M51 22Q53 4 75 9Q72 25 51 22" fill="#319d65"/><path d="M32 74h1M39 78h1M44 72h1" stroke-width="4" stroke="#df7116"/>'],
 ['peach','桃子','<path d="M50 29Q23 26 19 9Q45 4 50 29 M50 28Q58 1 81 15Q68 30 50 28" fill="#5fb575"/><path d="M50 29C27 9 1 40 21 66Q31 79 51 89Q82 72 85 52C90 25 65 16 50 29Z" fill="#ff998a"/><path d="M50 30Q64 51 51 82" stroke="#eb736c" fill="none" stroke-width="3"/>'],
 ['grape','一顆葡萄','<path d="M48 36Q53 14 45 7" fill="none" stroke="#6d5034" stroke-width="5"/><path d="M49 25Q52 2 80 9Q76 25 49 25Z" fill="#55b66e"/><ellipse cx="49" cy="56" rx="28" ry="32" fill="#9761ce"/>']
 ]
 const art=i=>'<svg aria-hidden="true" viewBox="0 0 100 100" stroke-linecap="round">'+fruit[i][2]+(i===2?'':'<path d="M32 48q0-5 5-8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6"/>')+'</svg>'
 const cat='<svg aria-hidden="true" viewBox="0 0 120 110"><path d="M19 47L16 13Q16 4 26 11L50 26H71L97 10Q105 5 104 16L101 47C132 111-12 111 19 47" fill="#ffba56" stroke="#553735" stroke-width="4"/><path d="M47 25L52 37M61 25V38M74 25L70 37" stroke="#e48036" stroke-width="6" stroke-linecap="round"/><ellipse cx="60" cy="72" rx="31" ry="18" fill="#fff1cc"/><g fill="#533337"><ellipse cx="42" cy="56" rx="4" ry="6"/><ellipse cx="78" cy="56" rx="4" ry="6"/><path d="M54 65Q60 60 66 65L60 70Z"/></g><path d="M50 73Q54 78 60 71Q66 78 70 73" fill="none" stroke="#533337" stroke-width="3" stroke-linecap="round"/><g fill="#f08064"><ellipse cx="28" cy="67" rx="8" ry="4"/><ellipse cx="92" cy="67" rx="8" ry="4"/></g><path d="M34 91L59 96L84 91L62 109Z" fill="#148f8d"/></svg>'
 const css='<style>.eng{max-width:800px;margin:auto;padding:clamp(10px,3vw,23px);border-radius:26px;color:#243d54;background:#fff9ec;font:600 clamp(15px,2vw,18px)/1.5 system-ui,sans-serif;text-align:center}.eng *{box-sizing:border-box}.eng button{appearance:none;font:inherit;cursor:pointer;touch-action:manipulation;border-radius:17px;padding:10px 15px;min-height:48px;border:2px solid #eadbc3;background:white;color:#26384e;box-shadow:0 3px #eadbc3}.eng button:enabled:active{transform:translateY(2px);box-shadow:none}.eng button:focus-visible{outline:4px solid #ec9848}.eng .sea{background:#126f69;color:white;border-color:#126f69;box-shadow:0 3px #07514c}.eng .row{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.eng .step{display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;color:#865229}.eng .story{display:flex;align-items:center;gap:8px;margin:12px 0;text-align:left;padding:8px 12px;border-radius:20px;background:#ffe6aa}.eng .story svg{flex:0 0 19%;max-width:100px}.eng .story p{margin:0;color:#654528}.eng .story strong{display:block;font-size:1.13em;color:#382d37}.eng .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,2vw,12px);margin:12px 0}.eng .cards button{padding:6px 1px;font-size:clamp(14px,2.2vw,19px)}.eng .cards svg{width:100%;height:clamp(68px,12vh,121px);display:block}.eng .cards .right{background:#e1f6dc;border-color:#47a569;box-shadow:0 3px #47a569}.eng .cards .wrong{border-color:#ec914f;background:#fff0df}.eng .hint{margin:12px 0 6px;font-size:1.15em;color:#164945}.eng .tray{padding:14px 8px;min-height:68px;margin:12px 0;border-radius:14px;border:2px dashed #88b8ac;color:#235954;background:#effaf3;font-size:1.15em}.eng .msg{min-height:32px;margin:12px auto;color:#79522c}.eng .msg.ok{color:#126f69}.eng .tools{margin:15px auto}.eng .mini{width:72px;display:inline-block;vertical-align:middle}.eng .mini svg{width:100%;display:block}.eng .end{padding:22px 6px}.eng .end>svg{max-width:148px}.eng button:disabled{cursor:default}.eng .muted{font-size:.9em;color:#536472}.eng .big{font-size:1.28em;margin:8px 0}.eng [hidden]{display:none!important}</style>'
 function mix(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a}
 let order=mix([0,1,2,3,4,5]);let plan=order.concat([order[0],order[3],order.find(i=>i===0||i===3)])
 if(new Set(plan.slice(6)).size<3)plan[8]=[0,3,1,2,4,5].find(i=>!plan.slice(6,8).includes(i))
 let turn=0,shown=false,ok=false,guess=-1,msg='',picked=[],bank,options,playing,serial=0,timer=null
 let audioState='idle',heard=false,assisted=false
 const result={total:6,independent:0,assisted:0,skipped:0};let ordered=0
 const stars=()=>Math.floor(result.independent/2)
 const summary=()=> '獨立聽力 '+result.independent+'/6，閱讀或提示 '+result.assisted+'，跳過 '+result.skipped+'；排句 '+ordered+'/3'
 const audioNote=()=>audioState==='failed'?'語音無法完整播放。請重試、改閱讀或不計分跳過。':audioState==='loading'?'正在播放，請聽完再選。':audioState==='ready'?'播放完畢；若沒有聽到聲音，請改閱讀或跳過。':''
 const canAnswer=()=>turn>=6||heard||assisted
 const $=q=>box.querySelector(q)
 const article=i=>(i===0||i===3)?'an':'a'
 function line(i){return "I'd like "+article(i)+" "+fruit[i][0]+", please."}
 function parts(i){return ["I'd","like",article(i),fruit[i][0]+",","please."]}
 function init(){
  shown=false;ok=false;guess=-1;msg='';picked=[];audioState='idle';heard=false;assisted=false
  let i=plan[turn]
  bank=mix(parts(i).concat(article(i)==='an'?'a':'an'))
  options=mix([i,...mix(order.filter(j=>i!==j)).slice(0,2)])
  draw()
 }
 function stop(){
  serial++;if(timer!==null){clearTimeout(timer);timer=null}
  window.stopKid?.()
  if(playing&&window.speechSynthesis)window.speechSynthesis.cancel()
  playing=null
 }
 function say(text){
  stop();const num=serial
  let started=false,terminal=false
  const active=()=>num===serial&&box.isConnected&&turn<9&&!terminal
  function status(value){if(!active())return;audioState=value;draw()}
  function finishPlayback(success){
   if(!active())return
   terminal=true
   // A failed replay cannot grant new scoring eligibility; a prior completed
   // playback remains a valid attempt. Reading/hints never reset on replay.
   if(success&&started&&!ok){heard=true;audioState='ready'}
   else if(success&&started)audioState='ready'
   else audioState='failed'
   stop();draw()
  }
  const callbacks={start(){if(active())started=true},end(){finishPlayback(true)},error(){finishPlayback(false)}}
  status('loading')
  if(typeof setTimeout==='function')timer=setTimeout(callbacks.error,15000)
  try {
   if(typeof window.speakKid==='function'){
    const p=window.speakKid(text,callbacks)
    if(p!==false){if(p&&typeof p.catch==='function')p.catch(callbacks.error);return}
   }
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return callbacks.error()
   const u=playing=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.9
   let voice=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')==='en-US')
   if(voice)u.voice=voice
   u.onstart=callbacks.start;u.onerror=callbacks.error;u.onend=callbacks.end
   speechSynthesis.speak(u)
  }catch(e){callbacks.error()}
 }
 function draw(){
  let i=plan[turn],lv=Math.floor(turn/3),f=fruit[i],target=lv?line(i):f[0],starCount=stars()
  let q=['聽一聽，幫我挑水果！','聽完整句，客人想要什麼？','換你點餐！照順序點英文。'][lv]
  let plot=['我是橘子店長。野餐車快開了，幫我把水果裝上車！','客人到了！聽聽大家在點什麼，送對才不會白跑。','忙完啦！來幫我點一份水果吧。'][lv]
  let choice=lv!==2?'<div class="cards">'+options.map(j=>'<button data-fruit="'+j+'" class="'+(ok&&i===j?'right':guess===j?'wrong':'')+'" '+(ok||!canAnswer()?'disabled':'')+'>'+art(j)+fruit[j][1]+(ok?'<br>'+fruit[j][0]:'')+'</button>').join('')+'</div>':
   '<div><span class="mini">'+art(i)+'</span>我想要'+(i===2?'一根香蕉':i===5?'一顆葡萄':'一顆'+f[1])+'，謝謝。</div>'+
   '<div class="tray">'+(picked.length?picked.join(' '):'點下面的字卡開始')+'</div><div class="row">'+bank.map((w,j)=>'<button data-word="'+j+'" '+(ok||picked.includes(w)?'disabled':'')+' style="'+(picked.includes(w)?'visibility:hidden':'')+'">'+w+'</button>').join('')+'</div>'
  box.innerHTML=css+'<div class="step"><span>野餐小餐車　'+['① 備料','② 送餐','③ 點餐'][lv]+'</span><span>'+(turn%3+1)+' / 3　⭐ '+starCount+'</span></div><div class="story">'+cat+'<p><strong>'+q+'</strong>'+plot+'</p></div><div class="row tools"><button class="sea" data-act="listen">▶ '+(lv===2?'聽示範':'聽英文')+'</button><button data-act="show">'+(shown?'收起提示':lv<2?'看英文（不計聽力）':'看英文提示')+'</button></div><div id="audioNote" class="muted" role="status">'+audioNote()+'</div>'+((shown||ok)?'<div class="hint" lang="en">'+target+'</div>':'')+choice+'<div role="status" class="msg '+(ok?'ok':'')+'">'+(msg||(lv===2?'先找「我想要」的兩個字。':'先聽完再選。聽不到可以改做閱讀或跳過，不計聽力星星。'))+'</div>'+(ok?'<button class="sea" data-act="next">'+(turn===8?'查看練習成果':turn%3===2?'下一關 →':'下一位 →')+'</button>':lv<2?'<button data-act="skip">不計分跳過聽力</button>':'')
 }
 function correct(){
  stop();audioState='idle';ok=true
  let i=plan[turn],lv=Math.floor(turn/3)
  if(lv===2)ordered++;else if(heard&&!assisted)result.independent++;else result.assisted++
  msg=lv===0?'答對啦！'+fruit[i][0]+' 就是'+fruit[i][1]+'。':lv===1?'送對啦！I’d like 是「我想要」，please 讓點餐更有禮貌。':'太棒了！'+(article(i)==='an'?'這個水果的英文以母音開頭，前面用 an。':'這個水果的英文以子音開頭，前面用 a。')
 }
 box.onclick=e=>{
  let b=e.target.closest('button');if(!b||b.disabled||!box.contains(b))return
  let action=b.dataset.act,i=plan[turn],lv=Math.floor(turn/3)
  if(action==='home'&&turn===9){stop();box.onclick=null;finish(stars(),summary(),{listening:{...result}});return}
  if(turn>=9)return
  if(action==='listen'){say(lv?line(i):fruit[i][0]);return}
  if(action==='show'){stop();audioState='idle';shown=!shown;if(shown&&lv<2&&!ok)assisted=true;draw();return}
  if(action==='skip'&&lv<2&&!ok){stop();audioState='idle';result.skipped++;ok=true;shown=true;msg='本題不計分。正確答案：'+fruit[i][1]+'；可以看英文學習，再繼續。';draw();return}
  if(action==='next'&&ok){
   stop()
   if(++turn<9)init()
   else box.innerHTML=css+'<div class="end">'+cat+'<div class="big">⭐ '+stars()+'<br>野餐車練習結束</div><p>'+summary()+'。</p><p>每兩題獨立聽力答對得一顆星；閱讀、跳過及排句另外記錄，不算聽力星星。</p><button class="sea" data-act="home">回大廳並儲存</button></div>'
   return
  }
  if(ok||!canAnswer())return
  if('fruit' in b.dataset){
   guess=+b.dataset.fruit
   if(guess===i)correct()
   else{stop();audioState='idle';assisted=true;shown=true;msg='這是 '+fruit[guess][0]+'。再找找 '+fruit[i][0]+'，它是'+['紅色的。','上窄下寬的。','彎彎的。','橘色的。','粉紅色的。','紫色的。'][i]}
  }else if('word' in b.dataset){
   let word=bank[+b.dataset.word],p=parts(i)
   if(word===p[picked.length]){picked.push(word);msg='很好！繼續排下去。';if(picked.length===p.length)correct()}
   else msg=['用 I’d 開頭，表示「我想」。','接著找 like，I’d like 表示「我想要」。','一個水果前面要放 '+article(i)+'，因為 '+fruit[i][0]+' 的開頭是'+(article(i)==='an'?'母音。':'子音。'),'現在放水果的英文名字。','最後用 please. 表示禮貌。'][picked.length]
  }if(ok&&lv<2)msg+=assisted?' 本題算閱讀或提示練習，不計聽力星星。':' 獨立聽力答對！';draw()
 }
 init()
}
