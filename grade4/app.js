const $4=k=>document.getElementById(k), read=(k,d)=>{try{return JSON.parse(localStorage.getItem('sprout4_'+k))??d}catch{return d}},save=(k,x)=>{try{localStorage.setItem('sprout4_'+k,JSON.stringify(x))}catch{}}
const fruit4=['apple','pear','banana','orange','peach','grape'],audio4=new Audio(),key4=s=>s.toLowerCase().replace(/[^a-z]/g,'')
const sounds4=[...fruit4,...fruit4.map(s=>"I'd like "+('ao'.includes(s[0])?'an ':'a ')+s+', please.'),...phrases].map(key4)
window.speakKid=s=>{const j=sounds4.indexOf(key4(s));if(j<0||j>=12)return false;audio4.pause();audio4.src="kids/"+j+".mp3";return audio4.play()}
const subjects=['小兔實驗室','野餐小餐車','自然單元','英文單元','數學','國語','社會','作文','健體','藝術','綜合','台語',...mysteries.map(x=>x[0]+'進階')]
const pics=['🧮','📖','🏡','✍️','⚽','🎨','🧩','💬']
const stamp=()=>new Date().toLocaleDateString('zh-TW'),records=read('log',[]),total=()=>records.reduce((a,c)=>a+c.stars,0)
const sticker=i=>'<svg viewBox="0 0 130 106" aria-hidden="true"><g stroke="#293a50" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+(i?'<path fill="#fd6053" d="M63 32C-6 0 15 107 57 95Q65 90 76 95C112 100 137 3 63 32Z"/><path d="M64 32q4-23-18-25" fill="none"/><path d="M65 22Q75-4 102 9Q84 31 65 22" fill="#89d485"/>':'<g fill="white"><ellipse cx="43" cy="35" rx="13" ry="31" transform="rotate(-15 43 35)"/><ellipse cx="85" cy="35" rx="13" ry="31" transform="rotate(12 85 35)"/><ellipse cx="65" cy="66" rx="48" ry="34"/></g><path stroke="#ffacb8" stroke-width="7" d="M39 17l5 14m44-14-4 14"/>')+'<path d="M46 57v6m36-6v6m-25 9q7 9 14 0" fill="none"/><path d="M34 70h6m49 0h6" stroke="#ffacb8" stroke-width="6"/></g></svg>'
function home4(){
 audio4.pause();window.speechSynthesis?.cancel();$4('zone').replaceChildren();$4('shell').hidden=true;$4('hub').hidden=false
 let played=records.filter(a=>a.day===stamp()),next=[0,1,2,3].find(i=>!records.some(a=>a.id===i))??(records.at(-1)?.id===2?3:2)
 if(played.length>=2){$4('call').textContent='任務完成，休息一下！';$4('lead').textContent='跟家人分享今天的新發現。';$4('daily').textContent='查看星星';$4('daily').onclick=report4}
 else{$4('call').textContent=['鑰匙掉到草地了！','小動物來點餐囉！','出發！自然探險','用英文交朋友'][next];$4('lead').textContent=['小狐狸和小兔需要一塊磁鐵。','聽聽牠想吃哪一種水果。','挑一個你最好奇的問題。','來聽一句生活裡會用到的英文。'][next];$4('daily').textContent='開始任務　▶';$4('daily').onclick=()=>open4(next)}
 $4('quick4').innerHTML=mysteries.map(([sub,pic,name],i)=>'<button data-m="'+(12+i)+'">'+pic+' '+sub+'<small>'+(records.some(r=>r.id===12+i)?'★ ':'')+name+'</small></button>').join('')
 $4('quests').innerHTML=[['自然實驗','磁鐵、溶解與光影','#bcf0d8','小兔實驗室'],['英文小鎮','聽懂點餐，自己開口說','#ffdbb1','野餐小餐車']].map(([title,desc,color,label],i)=>'<div class="quest4" style="background:'+color+'">'+sticker(i)+'<h3>'+title+'</h3><p>'+desc+'</p><button data-m="'+i+'">'+label+'</button><button data-m="'+(i+2)+'">'+(i?'8':'10')+' 個單元 ›</button></div>').join('')
 $4('others').innerHTML=pics.map((p,i)=>'<button data-m="'+(i+4)+'"><span>'+p+'</span>'+subjects[i+4]+(records.some(a=>a.id===i+4)?'<small>★ 探險過</small>':'')+'</button>').join('')
 $4('badge').textContent='⭐ '+total()+'　我的紀錄';$4('report').style.whiteSpace='pre-line';$4('report').textContent='今天完成 '+played.length+' 次任務。最近 12 次紀錄'+records.slice(-12).reverse().map(x=>'\n'+x.day+'　'+subjects[x.id]+(x.topic?' · '+x.topic:'')+'　'+'★'.repeat(x.stars)).join('');scrollTo(0,0)
}
function report4(){$4('homeInfo').open=true;$4('homeInfo').scrollIntoView()}
$4('home').onclick=home4;$4('badge').onclick=report4
$4('hub').addEventListener('click',e=>{let b=e.target.closest('[data-m]');if(b)open4(+b.dataset.m)})
function open4(id){
 $4('hub').hidden=true;$4('shell').hidden=false;$4('where').textContent=subjects[id];$4('score').textContent='⭐ '+total()
 let root=document.createElement('div');$4('zone').replaceChildren(root);scrollTo(0,0)
 function finish(stars,topic=''){
 if(!root.isConnected)return
 window.speechSynthesis?.cancel();audio4.pause();records.push({id,topic,stars,day:stamp()});save('log',records);$4('score').textContent='⭐ '+total()
 $4('zone').innerHTML='<div class="end4"><div style="font-size:42px">'+'⭐'.repeat(stars)+'</div><h1>探險成功！</h1><p>今天學到什麼？試著用自己的話說給家人聽。</p><button class="pill4" id="back4">回探險地圖</button><button class="pill4" id="again4">再挑戰一次</button></div>'
 $4('back4').onclick=home4;$4('again4').onclick=()=>open4(id);scrollTo(0,0)}
 if(id>=12)return challenge4(root,finish,mysteries[id-12][0])
 const fn=[window.startScience,window.startEnglish,window.startUnits,window.startEngUnits,window.startMath][id]||(id===7?essay4:window.startMore)
 fn(root,finish,subjects[id])}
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
