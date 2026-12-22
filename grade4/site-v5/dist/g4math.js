(()=>{
const bird=`<svg viewBox="0 0 150 140" aria-hidden="true" width="105"><ellipse cx="76" cy="125" rx="51" ry="7" fill="#95c1b8"/><g stroke="#25385a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M42 110v13h14m31-13v13h16" stroke="#b76224" fill="none"/><path d="M29 56L28 18L56 32Q74 27 94 32L121 18L119 58Q138 119 77 120Q10 120 29 56" fill="#b491e9"/><ellipse cx="73" cy="91" rx="36" ry="27" fill="#fff6db" stroke="none"/><path d="M36 78Q13 79 17 103Q36 103 36 78M113 77Q124 55 144 60Q144 79 113 88" fill="#8064cd"/><circle cx="52" cy="60" r="23" fill="white"/><circle cx="98" cy="60" r="23" fill="white"/><path d="M67 75L75 84L83 75L75 71Z" fill="#ffb224"/><g fill="#25385a"><circle cx="55" cy="61" r="6"/><circle cx="101" cy="61" r="6"/></g><path d="M49 25Q75-9 103 23L97 33L41 36Z" fill="#ffce67"/><path d="M42 36L85 29Q89 18 98 22L113 31Z" fill="#f4a742"/><path d="M57 94l5 5 5-5m14 0 5 5 5-5" fill="none" stroke="#936abb"/></g></svg>`;
const int=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{for(let i=a.length-1;i;i--){const r=int(0,i);[a[i],a[r]]=[a[r],a[i]]}return a}
const grid=(w,h,c=w*h)=>`<svg style="display:block;margin:12px auto;max-height:115px;max-width:100%" viewBox="0 0 ${26*w} ${26*h}" width="${26*w}">${Array.from({length:w*h},(_,j)=>`<rect x="${26*(j%w)+1}" y="${26*Math.floor(j/w)+1}" width="24" height="24" rx="4" stroke="#2e6e75" fill="${j<c?'#ffcc5c':'#fff'}"/>`).join('')}</svg>`
const angle=d=>`<svg width="202" viewBox="0 0 200 112" style="display:block;margin:auto"><path d="M20 100A80 80 0 0 1 180 100" stroke="#75bdb3" stroke-width="3" fill="none"/><g transform="translate(100 100)">${Array.from({length:19},(_,i)=>`<path d="M71 0H80" stroke="#427a7e" transform="rotate(${-10*i})"/>`).join('')}<path d="M85 0H0L${85*Math.cos(d*Math.PI/180)} ${-85*Math.sin(d*Math.PI/180)}" fill="none" stroke="#db681e" stroke-width="5" stroke-linecap="round"/></g></svg>`
const math=[
['大數與位值','萬',(i,int)=>{let x=int(2,8),y=int(1,9),z=x*10000+y*100+3;return ['倉庫清單寫著 '+x+' 萬、'+y+' 百和 3 個一。合起來是多少？',z,[x*10000+y*1000+3,x*10000+y*10+3],'沒有千和十，就在千位和十位填 0。',x+' 萬是 '+x+'0000，'+y+' 百是 '+y+'00，合起來再加 3。']}],
['乘法與除法','×',(i,int)=>{let x=int(13,27),y=int(3,8),z=x*y;return i===1?['把 '+z+' 顆松果平均裝進 '+x+' 袋，每袋有幾顆？',y,[y+1,y-1],'想一想，幾乘以袋數會剛好等於總數？',z+' ÷ '+x+' ＝ '+y+'。用乘法驗算，'+x+' × '+y+' ＝ '+z+'。']:['每箱有 '+x+' 顆松果，'+y+' 箱共幾顆？',z,[z+10,x+y],'可以先把每箱的數量拆成整十和個位。',x+' × '+y+' ＝ '+Math.floor(x/10)*10*y+' ＋ '+(x%10)*y+' ＝ '+z+'。']}],
['角度小偵探','∠',(i,int)=>{let d=[int(3,7)*10,90,int(11,16)*10][i];return ['從右邊的橘線開始，數到另一條橘線。每格 10°，這個角有幾度？',d+'°',[(d+10)+'°',(d-20)+'°'],'第一條橘線是 0°，數兩條線中間有幾格。','共有 '+d/10+' 格，'+d/10+' × 10° ＝ '+d+'°，這是'+(d===90?'直':d<90?'銳':'鈍')+'角。',angle(d)]}],
['認識分數','⅓',(i,int)=>{let y=6+i,x=int(2,y-2);return ['蜂蜜糕平均切成 '+y+' 塊，黃色部分占整條的多少？',x+'/'+y,[(y+1-x===x?x+1:y+1-x)+'/'+y,y+'/'+x],'分母看總共分成幾等份，分子數黃色的份數。','每塊占 1/'+y+'，黃色有 '+x+' 塊，所以是 '+x+'/'+y+'。',grid(y,1,x)]}],
['整數四則','＋',(i,int)=>{let x=int(8,15),y=int(3,7),z=int(2,5);return i===1?['每袋有 '+x+' 顆紅莓和 '+y+' 顆藍莓，'+z+' 袋共有幾顆？', (x+y)*z,[x+y*z,x*z+y],'先把一袋的兩種莓果加起來。','（'+x+' ＋ '+y+'）× '+z+' ＝ '+(x+y)*z+'。']:['樹上原有 '+x+' 隻鳥，又飛來 '+y+' 群，每群 '+z+' 隻。現在共有幾隻？',x+y*z,[(x+y)*z,x+y+z],'先算新飛來的鳥，再加上原來的鳥。',x+' ＋ '+y+' × '+z+' ＝ '+x+' ＋ '+y*z+' ＝ '+(x+y*z)+'。']}],
['小數計算','0.1',(i,int)=>{let x=int(111,188),y=int(2,8)*10,z=x+y,f=n=>(n/100).toFixed(2);return ['小羽先走了 '+f(x)+' 公里，又走了 '+y/100+' 公里。共走幾公里？',f(z),[f(x+y/10),f(z+10)],'把小數點對齊，'+y/100+' 也可以寫成 '+f(y)+'。',f(x)+' ＋ '+f(y)+' ＝ '+f(z)+' 公里。']}],
['周長與面積','▦',(i,int)=>{let x=6+i,y=int(3,4),a=x*y,p=2*(x+y);return ['每小格邊長 1 公尺，'+(i===1?'沿花圃外圍走一圈是幾公尺？':'花圃面積有幾平方公尺？'),i===1?p:a,[x+y,(i===1?a:p)=== (i===1?p:a)?a+2:i===1?a:p],i===1?'四邊都要走到，長和寬各有兩條。':'先數每排幾格，再看有幾排。',i===1?'周長是（'+x+' ＋ '+y+'）× 2 ＝ '+p+' 公尺。':'面積是 '+x+' × '+y+' ＝ '+a+' 平方公尺。',grid(x,y)]}],
['等值分數','＝',(i,int)=>{let y=i+3,x=int(1,y-1);return ['每份蜂蜜糕再切成兩等份。'+x+'/'+y+' 和哪個分數一樣大？',x*2+'/'+y*2,[x+'/'+y*2,(2*x+1)+'/'+y*2],'每份切成兩份，總份數和黃色份數都會變成兩倍。','分子和分母都乘 2，黃色部分的大小不變。',grid(y,1,x).replace('width="'+26*y+'"','width="'+52*y+'"').replace('max-height:115px','height:26px;max-height:115px').replace('<svg','<svg preserveAspectRatio="none"')+grid(2*y,1,2*x)]}]
];
// Versioned semantic IDs and numeric generation parameters; never persist rendered markup.
const unitIds=['place-value','multiply-divide','angles','fractions','operations','decimals','perimeter-area','equivalent-fractions'];
const prefix='g4Math.wrong.v1.';
function generate(u,i,params=null){
 if(!math[u]||!Number.isInteger(i)||i<0||i>2||params!==null&&(!Array.isArray(params)||params.length>3))throw Error('invalid question');
 let cursor=0,values=[];
 const take=(a,b)=>{const n=params===null?int(a,b):params[cursor++];if(!Number.isInteger(n)||n<a||n>b)throw Error('invalid parameter');values.push(n);return n};
 const data=math[u][2](i,take);
 if(params!==null&&cursor!==params.length)throw Error('invalid parameter count');
 const id=unitIds[u]+'.'+i+'.'+values.join('.');
 return {id,u,i,params:values,data};
}
// Only numeric generator parameters and a permutation of the three choice indices
// are stored. Rebuild the original prompt, figure, answer and choices from v1.
function decodeWrong(key,raw){
 const record=JSON.parse(raw);
 if(!record||!Array.isArray(record.params))throw Error('invalid wrong record');
 const item=generate(unitIds.indexOf(record.unitId),record.step,record.params);
 if(key!==prefix+item.id)throw Error('wrong record ID mismatch');
 if(Object.prototype.hasOwnProperty.call(record,'order')){
  if(!Array.isArray(record.order)||record.order.length!==3||
     !record.order.every(n=>Number.isInteger(n)&&n>=0&&n<3)||new Set(record.order).size!==3)
   throw Error('invalid answer order');
  item.order=record.order.slice();
 }
 return item;
}
function readWrong(){
 try{
  const found=[],keys=new Set();let invalid=0;
  for(let j=0;j<localStorage.length;j++){
   const key=localStorage.key(j);
   if(key?.startsWith(prefix))keys.add(key);
  }
  for(const key of keys){
   const raw=localStorage.getItem(key);
   if(raw===null)continue;
   try{found.push(decodeWrong(key,raw))}catch{invalid++}
  }
  return {items:found.sort((a,b)=>a.id.localeCompare(b.id)),invalid,ok:true};
 }catch{return {items:[],invalid:0,ok:false}}
}
// A pending attempt survives navigation in this open page. There is no claim of
// persistence until readback succeeds, and no cross-question array overwrite.
const pending=new Map();
function persistWrong(item,keep){
 try{
  const key=prefix+item.id,raw=localStorage.getItem(key);
  if(raw!==null)decodeWrong(key,raw); // Do not overwrite/remove an unreadable existing record.
  if(keep){
   if(raw!==null)return true; // Keep the original recorded choice order.
   const value=JSON.stringify({unitId:unitIds[item.u],step:item.i,params:item.params,order:item.order});
   localStorage.setItem(key,value);
   return localStorage.getItem(key)===value;
  }
  if(raw!==null)localStorage.removeItem(key);
  return localStorage.getItem(key)===null;
 }catch{return false}
}
function updateWrong(item,keep){
 const ok=persistWrong(item,keep);
 if(ok)pending.delete(item.id);
 else pending.set(item.id,{item,keep});
 return ok;
}
function retryWrong(){
 for(const {item,keep} of [...pending.values()])updateWrong(item,keep);
}
function pendingNotice(){
 if(!pending.size)return '';
 const additions=[...pending.values()].filter(x=>x.keep).length,removals=pending.size-additions;
 return (additions?'有 '+additions+' 題數學錯題紀錄未儲存，重開可能無法複習。':'')+
        (removals?'有 '+removals+' 題已獨立答對，但錯題移除尚未確認，重開可能仍會出現。':'');
}
window.mathWrongNotice4=pendingNotice;
window.retryMathWrong4=retryWrong;

window.startMath=(root,finish)=>{
let unit,step,review=null,reviewStep=0;
root.innerHTML=`<style>.math4{max-width:760px;margin:auto;color:#233752;font:17px/1.55 system-ui,sans-serif;text-align:left;padding:12px}.math4 button{font:700 17px system-ui;cursor:pointer;border:2px solid #d3dced;background:white;border-radius:18px;color:#293a60;min-height:57px;padding:10px;box-shadow:0 3px #d3dced;touch-action:manipulation}.math4 button:active{transform:translateY(2px)}.math4 .top{display:flex;align-items:center;gap:12px;background:#dff7ed;padding:8px 12px;border-radius:24px}.math4 .top svg{flex-shrink:0;width:clamp(72px,17vw,110px)}.math4 strong{font-size:21px}.math4 .row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.math4 h3{margin:15px 0 8px;font-size:18px}.math4 .answer{display:flex;gap:9px}.math4 .answer button{flex:1;font-size:21px}.math4 .hint{padding:15px 10px;border-radius:14px;margin:15px 0;background:#fff3ce}.math4 .go{width:100%;background:#403b84;color:white;border-color:#403b84}.math4 .right{background:#b4f3d5;border-color:#318a72}.math4 .wrong{background:#ffeedb;border-color:#e4a549}.math4 .back{background:none;border:0;box-shadow:none;padding:5px}.math4 button:focus-visible{outline:3px solid #d97706}@media(max-width:450px){.math4 .row button{font-size:15px;padding:8px 2px}.math4{padding:5px}}</style><div class="math4"></div>`
const pane=root.querySelector('.math4'),top=(name,note)=>'<div class="top">'+bird+'<div><strong>'+name+'</strong><br>'+note+'</div></div>'
function menu(){
 review=null;
 const {items,ok,invalid}=readWrong();
 const notice=(!ok?'無法讀取本機錯題。':invalid?'有 '+invalid+' 筆錯題資料無法辨識，未改動原資料。':'錯題保存在這個瀏覽器。')+pendingNotice();
 pane.innerHTML=top('小羽的數學森林','選個任務，陪我找回 3 顆星星！')+'<p role="status">'+notice+'</p>'+(pending.size?'<button data-math-retry>重試儲存數學錯題</button>':'')+'<button class="go" data-review '+(!ok||!items.length?'disabled':'')+'>錯題複習'+(ok?'（'+items.length+'）':'')+'</button>'+[0,1].map(k=>'<h3>'+ (k?'森林市集':'樹屋基地')+'</h3><div class="row">'+math.slice(4*k,4*k+4).map((m,j)=>'<button data-math-unit="'+unitIds[4*k+j]+'"><span style="color:#7353ae">'+m[1]+'</span> '+m[0]+'</button>').join('')+'</div>').join('');
 const retry=pane.querySelector('[data-math-retry]');if(retry)retry.onclick=()=>{retryWrong();menu()};
 pane.querySelectorAll('[data-math-unit]').forEach(b=>b.onclick=()=>{unit=unitIds.indexOf(b.dataset.mathUnit);step=0;quiz()});
 pane.querySelector('[data-review]').onclick=()=>{
  const latest=readWrong();
  if(!latest.ok||!latest.items.length){menu();return}
  review=latest.items;reviewStep=0;quiz();
 };
}
function quiz(){
 const item=review?review[reviewStep]:generate(unit,step),[q,a,f,h,e,g='']=item.data,title=math[item.u][0];
 const choices=[a,...f];item.order=item.order||shuffle([0,1,2]);const opts=item.order.map(i=>choices[i]);
 let lock=false,helped=false;
 const heading=review?'錯題複習　'+(reviewStep+1)+' / '+review.length:title+'　'+(step+1)+' / 3';
 const label=review?title+' · 獨立答對才移除錯題，不另加星星':'⭐'.repeat(step)+'☆'.repeat(3-step);
 pane.innerHTML='<button class="back">‹ 換個任務</button>'+top(heading,label)+'<h3 data-question-id="'+item.id+'">'+q+'</h3>'+g+'<div class="answer">'+opts.map(x=>'<button>'+x+'</button>').join('')+'</div><div class="hint" role="status">慢慢想，答錯還能再試！</div><button class="go" hidden></button>';
 pane.querySelector('.back').onclick=menu;
 const note=pane.querySelector('.hint'),go=pane.querySelector('.go');
 const saveResult=keep=>updateWrong(item,keep);
 const warning=()=>pendingNotice()?' '+pendingNotice()+' 可回選單或大廳重試儲存。':'';
 pane.querySelectorAll('.answer button').forEach((b,i)=>b.onclick=()=>{
  if(lock)return;
  if(opts[i]!==a){helped=true;b.className='wrong';b.disabled=true;saveResult(true);note.textContent='小羽提示　'+h+warning();return}
  lock=true;b.className='right';
  if(helped)saveResult(true);
  else saveResult(false);
  note.textContent='⭐ 找到了！'+e+(helped?' 下次獨立答對再移除錯題。':'')+warning();
  go.hidden=false;
  go.textContent=review?(reviewStep===review.length-1?'完成複習':'下一個錯題 →'):(step===2?'完成任務，回大廳':'下一題 →');
  go.onclick=()=>{
   if(review){if(++reviewStep===review.length)menu();else quiz()}
   else if(++step===3)finish(3,title);
   else quiz();
  };
 });
}
menu()
}
})();
