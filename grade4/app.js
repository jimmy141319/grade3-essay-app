const $4=k=>document.getElementById(k), read=(k,d)=>{try{return JSON.parse(localStorage.getItem('sprout4_'+k))??d}catch{return d}},save=(k,x)=>{try{localStorage.setItem('sprout4_'+k,JSON.stringify(x))}catch{}}
const fruit4=['apple','pear','banana','orange','peach','grape'],audio4=new Audio(),key4=s=>s.toLowerCase().replace(/[^a-z]/g,'')
const sounds4=[...fruit4,...fruit4.map(s=>"I'd like "+('ao'.includes(s[0])?'an ':'a ')+s+', please.'),...phrases].map(key4)
window.speakKid=s=>{const j=sounds4.indexOf(key4(s));if(j<0||j>=12)return false;audio4.pause();audio4.src="kids/"+j+".mp3";return audio4.play()}
const subjects=['小兔實驗室','野餐小餐車','自然單元','英文單元','數學','國語','社會','作文','健體','藝術','綜合','台語']
const pics=['🧮','📖','🏡','✍️','⚽','🎨','🧩','💬']
const stamp=()=>new Date().toLocaleDateString('zh-TW'),records=read('log',[]),total=()=>records.reduce((a,c)=>a+c.stars,0)
const sticker=i=>'<svg viewBox="0 0 130 106" aria-hidden="true"><g stroke="#293a50" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+(i?'<path fill="#fd6053" d="M63 32C-6 0 15 107 57 95Q65 90 76 95C112 100 137 3 63 32Z"/><path d="M64 32q4-23-18-25" fill="none"/><path d="M65 22Q75-4 102 9Q84 31 65 22" fill="#89d485"/>':'<g fill="white"><ellipse cx="43" cy="35" rx="13" ry="31" transform="rotate(-15 43 35)"/><ellipse cx="85" cy="35" rx="13" ry="31" transform="rotate(12 85 35)"/><ellipse cx="65" cy="66" rx="48" ry="34"/></g><path stroke="#ffacb8" stroke-width="7" d="M39 17l5 14m44-14-4 14"/>')+'<path d="M46 57v6m36-6v6m-25 9q7 9 14 0" fill="none"/><path d="M34 70h6m49 0h6" stroke="#ffacb8" stroke-width="6"/></g></svg>'
function home4(){
 audio4.pause();window.speechSynthesis?.cancel();$4('zone').replaceChildren();$4('shell').hidden=true;$4('hub').hidden=false
 let played=records.filter(a=>a.day===stamp()),next=[0,1,2,3].find(i=>!records.some(a=>a.id===i))??(records.at(-1)?.id===2?3:2)
 if(played.length>=2){$4('call').textContent='任務完成，休息一下！';$4('lead').textContent='跟家人分享今天的新發現。';$4('daily').textContent='查看星星';$4('daily').onclick=report4}
 else{$4('call').textContent=['鑰匙掉到草地了！','小動物來點餐囉！','出發！自然探險','用英文交朋友'][next];$4('lead').textContent=['小狐狸和小兔需要一塊磁鐵。','聽聽牠想吃哪一種水果。','挑一個你最好奇的問題。','來聽一句生活裡會用到的英文。'][next];$4('daily').textContent='開始任務　▶';$4('daily').onclick=()=>open4(next)}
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
 audio4.pause();records.push({id,topic,stars,day:stamp()});save('log',records);$4('score').textContent='⭐ '+total()
 $4('zone').innerHTML='<div class="end4"><div style="font-size:42px">'+'⭐'.repeat(stars)+'</div><h1>探險成功！</h1><p>今天學到什麼？試著用自己的話說給家人聽。</p><button class="pill4" id="back4">回探險地圖</button><button class="pill4" id="again4">再挑戰一次</button></div>'
 $4('back4').onclick=home4;$4('again4').onclick=()=>open4(id);scrollTo(0,0)}
 const fn=[window.startScience,window.startEnglish,window.startUnits,window.startEngUnits,window.startMath][id]||(id===7?essay4:window.startMore)
 fn(root,finish,subjects[id])}
function countNoPunct(text) {
  const m = text.match(/[\u4e00-\u9fffA-Za-z0-9]/g);
  return m ? m.length : 0;
}
function essay4(root,finish){
 root.innerHTML='<h2>📝 小作家的一天</h2><label>今天想寫什麼？<select id="essayTopic" class="pill4"><option>一場意外的發現</option><option>如果我是小小發明家</option><option>謝謝你幫了我</option></select></label><div id="prompts"></div><p id="chars"></p><button class="pill4" id="ok4">完成小短文</button><p>草稿只保存在這台裝置，請別寫住址或電話。</p>'
 let sel=$4('essayTopic')
 function load(){let k='essay'+sel.selectedIndex;let parts=read(k,['','','']);$4('prompts').innerHTML=['開頭｜在哪裡？發生了什麼？','經過｜遇到什麼問題？你怎麼做？','結尾｜結果呢？你有什麼感覺？'].map(t=>'<label><p>'+t+'</p><textarea rows="3"></textarea></label>').join('');let boxes=[...root.querySelectorAll('textarea')];function count(){let n=parts.map(countNoPunct);$4('chars').textContent='已寫 '+n.reduce((a,b)=>a+b,0)+' 字，三段各寫 5 字以上就能完成。';$4('ok4').disabled=n.some(x=>x<5)}
 boxes.forEach((t,i)=>{t.value=parts[i];t.oninput=()=>{parts[i]=t.value;save(k,parts);count()}});count()}
 sel.onchange=load;load();$4('ok4').onclick=()=>finish(3)
}
home4()
