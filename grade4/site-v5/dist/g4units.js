window.sproutUnitsBuild4='sprout4-20261222-asset-guard3'
window.startUnits=function(root,finish,subject,lesson){
if(window.sproutAppBuild4!==window.sproutUnitsBuild4){
 if(typeof window.showAssetGuard4==='function')return window.showAssetGuard4(root)
 root.innerHTML='<div class="end4"><div style="font-size:42px">🔄</div><h1>版本更新中</h1><p role="status">請先回探險地圖；為保護尚未確認的學習紀錄，這裡不直接重新整理。</p><button class="pill4" data-build-back>回探險地圖</button></div>'
 root.querySelector('[data-build-back]').onclick=()=>document.getElementById('home')?.click()
 return
}
const list=[
['地表的靜與動','<path d="M6 57L29 13L42 31L51 21L68 57Z" fill="#7bc08a"/><path d="M20 30L29 13L41 29L31 26L27 32Z" fill="white"/>',
['用相同的篩網篩過乾土，哪一種最可能留在篩網上？','比網孔小的細沙','比網孔大的礫石','比網孔小的粉末',1,'比較顆粒和網孔的大小。小顆粒能通過網孔，大顆粒會留下。'],
['小溪把上游的砂石帶到下游。這段移動叫什麼？','搬運','堆積','凝結',0,'水流把砂石帶著走叫搬運。水流變慢，砂石沉下來才是堆積。'],
['兩個坡度相同的土坡，要比較有草和沒草時泥土流失多少，怎麼澆水才公平？','只澆有草的坡','沒草的坡多澆一倍','同樣的水量和速度',2,'只改變有沒有草，其他條件保持相同，才能看出草對土壤的保護作用。']],
['水生生物與環境','<path d="M51 36L65 21V51Z" fill="#fa8757"/><ellipse cx="30" cy="36" rx="23" ry="16" fill="#ffd16b"/><circle cx="19" cy="33" r="2"/><path d="M34 30L27 36L34 42" fill="#ff8668"/>',
['睡蓮的根長在池底的泥裡，葉片浮在水面。它屬於哪一類？','漂浮性植物','沉水性植物','浮葉性植物',2,'睡蓮的根固定在泥裡，葉片浮在水面。漂浮性植物則可以整株隨水移動。'],
['金魚嘴巴一開一合，水流過哪個部位時可以取得氧氣？','鰓','尾鰭','魚鱗',0,'水裡溶有氧氣。水流過鰓時，魚能從水中取得氧氣。尾鰭主要幫助游動。'],
['想觀察池塘裡的小動物，又不打擾牠們，可以怎麼做？','把水草連根拔起','在岸邊安靜觀察並畫圖','放入外來種小魚',1,'水草是許多動物的藏身處。保留原來的棲地，才能看見牠們平常的活動。']],
['有趣的聲光現象','<path d="M10 28H22L39 15V57L22 44H10Z" fill="#fead60"/><path d="M47 25Q58 36 47 47 M54 17Q73 36 54 55" fill="none"/>',
['撥動拉緊的橡皮筋後聽到聲音，立刻用手指按住它，聲音很快消失。為什麼？','手指擋住耳朵','橡皮筋停止振動','光線變弱',1,'橡皮筋振動時會發聲。按住它，振動很快停止，聲音也跟著消失。'],
['三片不透明紙板各有一個小洞，怎樣排能讓手電筒的直射光通過？','三個洞和光束對成一直線','把中間的洞向左移開','用紙遮住第一個洞',0,'光在均勻的空氣中沿直線前進。小洞對準，直射光才有路可走。'],
['從轉角的凸面鏡看到另一邊的車子，是利用光的什麼特性？','發聲','蒸發','反射',2,'車子反射的光遇到鏡面，再反射進入眼睛，就能看見轉角另一邊的景象。']],
['好玩的電路','<path d="M26 48C26 42 15 41 15 27A21 21 0 1 1 57 27C57 41 46 42 46 48Z" fill="#ffd760"/><path d="M26 48H46V58H26Z" fill="white"/><path d="M32 64H40M33 48L28 30L36 35L44 30L39 48" fill="none"/>',
['模擬電路裡，電池和小燈泡都正常，開關卻斷開了。怎樣讓燈泡亮？','把開關接通','剪斷導線','移走電池',0,'接通開關，電池、導線和燈泡形成完整的通路，才有電流通過燈泡。'],
['模擬電路有一道缺口。哪樣材料接上去最容易導電？','乾橡皮擦','塑膠尺','銅片',2,'銅是容易導電的金屬，常被用來做電線裡的芯。外面的塑膠則不容易導電。'],
['兩顆小燈泡串聯，電流只有一條路。拿掉一顆，另一顆會怎樣？','更亮','熄滅','一樣亮',1,'串聯只有一條路。拿掉一顆造成斷路，電流也無法通過另一顆燈泡。']],
['白天和夜晚的天空','<circle cx="36" cy="36" r="26" fill="#fff6d8"/><path d="M36 10A26 26 0 0 1 36 62Q57 36 36 10Z" fill="#7084bf"/><circle cx="24" cy="30" r="5" fill="#ffd58b"/>',
['同一根直立的竿子，哪個時候的影子最短？','太陽剛升起','太陽位置最高時','太陽快下山時',1,'太陽在天空中的位置愈高，光線愈接近直直照下來，竿子的影子就愈短。'],
['上午，太陽在東方，操場旗竿的影子大致朝哪裡？','東方','正上方','西方',2,'旗竿擋住了來自東方的光，影子會出現在相反的西方。'],
['想知道月亮亮面形狀如何改變，哪種紀錄更有幫助？','連續一個月記錄日期和月相','同一分鐘拍十張照片','只記錄今天氣溫',0,'月相會隨日期變化。連續記下不同日子的月相，才能找出約一個月的循環。']],
['水的移動','<path d="M36 7C30 19 14 34 14 44A22 22 0 0 0 58 44C58 34 42 19 36 7Z" fill="#75cdef"/><path d="M23 42Q21 50 30 54" stroke="white" fill="none"/>',
['紙巾下端泡進色水，上端也慢慢染色，這是什麼現象？','光的反射','虹吸現象','毛細現象',2,'紙巾纖維間有許多細小空隙，水能沿著這些空隙往上移動。'],
['兩個上方開口的寬杯底部相通，倒進清水並靜置後，水面怎樣？','兩邊一樣高','寬的杯子一定較高','窄的杯子一定較高',0,'同一種水在底部相通的容器中流動，兩邊都接觸大氣，靜止時水面會一樣高。'],
['魚缸上方跨了一條裝滿水的軟管，一端在水中，另一端朝空桶。要靠虹吸排水，出口放哪裡？','比魚缸水面高','比魚缸水面低','和魚缸水面一樣高',1,'管內的水要連續，入口要浸在水中。出口低於魚缸水面，水才能持續流出。']],
['昆蟲大解密','<path d="M28 30L10 20M28 40H7M28 48L10 59M44 30L62 20M44 40H65M44 48L62 59" fill="none"/><circle cx="36" cy="20" r="11" fill="#304056"/><ellipse cx="36" cy="41" rx="21" ry="22" fill="#ff7962"/><path d="M36 20V62"/><circle cx="25" cy="34" r="3"/><circle cx="47" cy="44" r="3"/>',
['小瓢蟲是昆蟲。牠的六隻腳長在哪一部分？','胸部','腹部','頭部',0,'昆蟲成蟲的身體分成頭、胸、腹三部分。三對腳都長在胸部。'],
['紋白蝶的幼蟲長大後，變成成蟲以前會先變成什麼？','卵','蛹','若蟲',1,'紋白蝶經歷卵、幼蟲、蛹、成蟲四個階段，屬於完全變態的昆蟲。'],
['蜜蜂在花朵間採蜜，身上沾到花粉。牠可能幫植物做什麼？','吸收土壤裡的水','擋住所有陽光','傳播花粉',2,'花粉可能隨蜜蜂到另一朵同種植物的花上，幫忙授粉。']],
['自然資源與利用','<path d="M16 56Q2 18 60 10Q68 64 16 56Z" fill="#9ddd66"/><path d="M9 63L48 24M26 46L26 30M36 36H49" fill="none"/>',
['太陽能板發電，主要把哪種能量轉成電能？','聲音的能量','光能','水流的能量',1,'陽光照在太陽能板上，光能可以轉換成電能。日照強弱會影響發電量。'],
['哪一種能源在我們生活的時間尺度內，可以持續由自然補充？','石油','煤炭','風能',2,'風吹動風機就能發電。煤炭和石油的形成需要很長的時間，用完很難立即補充。'],
['午餐攤位想從源頭減少一次性餐具，哪個做法合適？','自備可清洗的餐盒和餐具','每天多拿一副免洗筷','把免洗餐盒壓扁再丟',0,'重複使用可以減少用掉的餐具數量。壓扁只改變體積，垃圾仍然存在。']],
['生活中的力','<path d="M8 21H39V10L65 36L39 62V51H8Z" fill="#e4adfa"/><path d="M14 31H32M14 41H32"/>',
['踢向球門的球被守門員拍向旁邊。力改變了球的什麼？','顏色','材質','運動方向',2,'球原本朝球門前進，受到手的作用力後轉向。力還可能改變物體的速度或形狀。'],
['相同的彈簧在彈性限度內，哪次受到的拉力較大？','伸長四公分','伸長一公分','伸長兩公分',0,'原長相同的同一條彈簧，在彈性限度內伸長量愈大，表示受到的拉力愈大。'],
['把浮在水面的球往水裡壓，手感到球往上頂。水給球的向上作用力叫什麼？','磁力','浮力','重力',1,'水會對球產生向上的浮力。放手後，球往上移動，直到再次浮在水面。']],
['天氣與水的變化','<circle cx="48" cy="22" r="15" fill="#ffcf50"/><path d="M17 48A11 11 0 0 1 18 26A16 16 0 0 1 49 32A8 8 0 0 1 52 48Z" fill="white"/><path d="M20 55L16 62M36 55L32 62M52 55L48 62" stroke="#328cf3"/>',
['冰飲杯外壁出現小水珠，水原本在哪裡？','空氣中','塑膠杯裡面滲出來','杯子自己製造水',0,'空氣中的水蒸氣遇到冰冷的杯壁，冷卻後凝結成小水珠。'],
['清晨走在霧裡，眼前白白的一片，主要是什麼？','看得見的水蒸氣','懸浮在空氣中的小水滴','很多大雨滴',1,'水蒸氣看不見。空氣中的水蒸氣冷卻凝結，在近地面形成許多小水滴，就可能出現霧。'],
['同一地點，週一雨量 5 毫米，週二 17 毫米，週三 9 毫米。哪天雨量最多？','週一','週三','週二',2,'比較相同單位的雨量紀錄，17 最大。雨量表示累積的水深，不能只靠下雨多久判斷。']]
]
const box=document.createElement('section');box.className='unit4';root.replaceChildren(box)
let marks={},i=0,q=0
let circuitPrediction=-1,switchClosed=false,seenClosed=false,experimentDone=false,material=-1
try{marks=JSON.parse(localStorage.getItem("units4marks")||'{}')||{}}catch{}
const style=`<style>.unit4{max-width:860px;margin:auto;color:#163944;font:600 clamp(16px,2vw,20px)/1.55 system-ui}.unit4 .map{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.unit4 button{display:flex;align-items:center;justify-content:start;text-align:left;width:100%;gap:10px;padding:12px;min-height:54px;color:#174451;background:white;font:inherit;border-radius:18px;border:2px solid #c6ddd9;box-shadow:0 4px 0 #d4e6df;cursor:pointer}.unit4 svg{width:clamp(42px,7vw,70px);flex-shrink:0;background:#e4f5fc;border-radius:16px}.unit4 h2,.unit4 h3,.unit4 p{margin:12px 0}.unit4 small{font-size:.82em;color:#3b7068;display:block}.unit4 .go{color:white;background:#126957;justify-content:center;margin-top:16px}.unit4 .mini{display:inline-flex;width:auto;padding:4px 14px;min-height:44px;font-size:.88em}.unit4 .answers button{margin:9px 0}.unit4 button.ok{background:#c5f6df;border-color:#38926b}.unit4 button.no{background:#ffedd2}.unit4 .why{padding:10px 15px;border-radius:17px;background:#fff2cf}.unit4 h3{display:flex;gap:12px;align-items:center}.unit4 .answers button:disabled{opacity:1}@media(max-width:500px){.unit4 .map button{display:block;padding:10px;font-size:15px}}</style>`
const art=k=>'<svg viewBox="0 0 72 72" aria-hidden="true"><g stroke="#264354" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+list[k][1]+'</g></svg>'
function menu(){
const circuitProgress=window.circuitProgress4?.()
const historicCircuit=marks[3]===1||circuitProgress?.historical
const circuitLabel=circuitProgress?.complete?'★ 已完成互動':!circuitProgress?(historicCircuit?'舊練習有紀錄・互動紀錄待確認':'紀錄待確認'):(historicCircuit?'舊練習有紀錄・新互動待完成':'開始探險')
const label=k=>k===3?circuitLabel:(marks[k]?'★ 已完成':'開始探險')
box.innerHTML=style+'<h2>自然探險地圖</h2><small>通用小四自然練習，每關 3 題；不代表校方本週精確配套。</small>'+['主題探索一','主題探索二','生活加練'].map((title,j)=>'<h3>'+title+'</h3><div class="map">'+list.slice(j*4,j*4+4).map((v,s)=>{const k=j*4+s;return '<button type="button" data-k="'+k+'">'+art(k)+'<span>'+v[0]+'<small>'+label(k)+(k===3?' · 動手模擬開關':'')+'</small></span></button>'}).join('')+'</div>').join('')
box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>enter(+b.dataset.k))
}
function enter(k){i=k;q=0;circuitPrediction=-1;switchClosed=false;seenClosed=false;experimentDone=false;material=-1;draw();box.scrollIntoView({block:'start'})}
const circuitStyle=`<style>
.unit4 .circuit4{background:#fffefa;border:2px solid #c6ddd9;border-radius:22px;padding:clamp(10px,3vw,18px)}
.unit4 .circuit4 svg{display:block;width:100%;height:auto;max-height:230px;margin:12px 0;border-radius:16px;font-size:15px}
.unit4 .circuit4 .controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(140px,100%),1fr));gap:9px}
.unit4 .circuit4 .controls button{justify-content:center;text-align:center;min-height:54px}
.unit4 .circuit4 .status4{background:#e5f6ed;padding:10px;border-radius:14px;color:#174451}
.unit4 .circuit4 button[aria-pressed="true"]{background:#c5f6df;border-color:#38926b}
.unit4 .circuit4 button:focus-visible{outline:3px solid #dc9e29;outline-offset:2px}
@media(max-width:420px){.unit4 .circuit4{padding:10px}.unit4 .circuit4 .controls button{font-size:16px;padding:9px}}
</style>`
function circuitDiagram(transfer=false,pending=false){
 const lit=transfer?material===2:switchClosed
 const line=lit?'#14705c':'#405566',bulb=lit?'#ffe073':'#e8edf0'
 const status=pending?'開關斷開；燈泡結果待觀察':transfer?(material<0?'下方導線有缺口，燈泡不亮':list[3][3][material+1]+'已接入，燈泡'+(lit?'亮了':'不亮')):(switchClosed?'開關接通，燈泡亮了':'開關斷開，燈泡不亮')
 // The battery and lamp are in series: upper or lower gap breaks the only path.
 const upper=transfer?'<path d="M184 38H254"/>':'<path d="M184 38L'+(switchClosed?'254 38':'246 13')+'"/>'
 const lower=transfer?(material<0?'':'<rect x="182" y="154" width="74" height="20" rx="5" fill="'+(['#eee4de','#a6b9dc','#e6a95f'][material])+'" stroke="#405566" stroke-width="2"/>'):'<path d="M184 164H254"/>'
 return '<svg viewBox="0 0 440 210" role="img" aria-label="'+status+'" data-circuit-state="'+(pending?'predict':lit?'lit':'dark')+'"><rect width="440" height="210" rx="16" fill="#e4f5fc"/>'+
 '<g fill="none" stroke="'+line+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M78 78V38H184M254 38H358V78M358 122V164H254M184 164H78V102"/>'+upper+lower+
 '<path d="M57 78H99M65 102H91" stroke="#405566" stroke-width="5"/>'+
 '<circle cx="358" cy="100" r="22" fill="'+bulb+'" stroke="#405566"/>'+(pending?'':'<path d="M358 78V87L347 96L369 103L358 112V122" stroke="'+(lit?'#b77408':'#667381')+'" stroke-width="3"/>')+'</g>'+(pending?'<text x="358" y="108" fill="#405566" text-anchor="middle" font-size="23" font-weight="700">?</text>':'')+
 '<g fill="#405566"><circle cx="184" cy="38" r="6"/><circle cx="254" cy="38" r="6"/>'+(transfer?'<circle cx="184" cy="164" r="6"/><circle cx="254" cy="164" r="6"/>':'')+'</g>'+
 (lit?'<g stroke="#edab22" stroke-width="4" stroke-linecap="round"><path d="M358 61V49M358 139V151M319 100H307M397 100H409M331 73L322 64M385 73L394 64M331 127L322 136M385 127L394 136"/></g>':'')+
 '<g fill="#263c4d" font-weight="700" text-anchor="middle"><text x="43" y="83">＋</text><text x="43" y="107">－</text><text x="78" y="194">電池</text><text x="358" y="194">燈泡</text>'+
 (transfer?'<text x="219" y="24">開關已接通</text><text x="219" y="198">'+(material<0?'新缺口':list[3][3][material+1])+'</text>':'<text x="219" y="73">開關 '+(switchClosed?'接通':'斷開')+'</text>')+
 '</g></svg>'
}
function circuitExperiment(){
 const pending=circuitPrediction<0
 const message=pending?'先猜一猜，再操作看看。這是畫面模擬，不需要真的接電線。':switchClosed?'燈泡亮了！電池的兩個端點、導線、開關與燈泡連成完整通路，電流才能通過燈泡。':seenClosed?'開關斷開後，通路有缺口，燈泡熄滅了。接通又會亮。':(circuitPrediction===0?'你猜會亮，但觀察結果是：':'你猜不會亮，觀察結果是：')+'開關斷開時燈泡不亮。試著接通開關。'
 box.innerHTML=style+circuitStyle+'<button class="mini" type="button">← 單元地圖</button><section class="circuit4"><h2>🐧 幫企鵝點亮手電筒</h2><small>畫面內電路模擬・1 / 3</small><p>'+(pending?'開關斷開時，你猜燈泡會亮嗎？':'點一下開關，觀察燈泡的變化。')+'</p>'+circuitDiagram(false,pending)+'<p class="status4" role="status">'+message+'</p>'+
 (pending?'<div class="controls"><button type="button" data-predict="0">會亮</button><button type="button" data-predict="1">不會亮</button></div>':'<button type="button" data-switch aria-pressed="'+switchClosed+'">'+(switchClosed?'斷開開關':'接通開關')+'</button>'+(seenClosed?'<button type="button" class="go" data-understand>理解了，來挑戰第一題 →</button>':''))+'</section>'
 box.querySelector('.mini').onclick=menu
 box.querySelectorAll('[data-predict]').forEach(b=>b.onclick=()=>{circuitPrediction=+b.dataset.predict;circuitExperiment()})
 const toggle=box.querySelector('[data-switch]')
 if(toggle)toggle.onclick=()=>{switchClosed=!switchClosed;if(switchClosed)seenClosed=true;circuitExperiment()}
 const proceed=box.querySelector('[data-understand]')
 if(proceed)proceed.onclick=()=>{if(!seenClosed)return;experimentDone=true;draw()}
}
function circuitTransfer(){
 const item=list[3][3],hit=material===item[4]
 const outcomes=['橡皮擦不容易導電，通路仍不完整，燈泡不亮。','塑膠尺不容易導電，通路仍不完整，燈泡不亮。','銅片讓電路形成完整的導電通路，燈泡亮了！'+item[5]]
 box.innerHTML=style+circuitStyle+'<button class="mini" type="button">← 單元地圖</button><section class="circuit4"><h2>🐧 換一個缺口試試</h2><small>畫面內電路模擬・2 / 3</small><p>'+item[0]+' 開關已接通，這次缺口在下方。選一種材料試接。</p>'+circuitDiagram(true)+'<p class="status4" role="status">'+(material<0?'缺口還沒接上，燈泡不亮。':outcomes[material])+'</p><div class="controls">'+item.slice(1,4).map((x,k)=>'<button type="button" data-material="'+k+'" aria-pressed="'+(material===k)+'">'+x+'</button>').join('')+'</div>'+(hit?'<button type="button" class="go" data-transfer-next>答對了！下一題 →</button>':'')+'</section>'
 box.querySelector('.mini').onclick=menu
 box.querySelectorAll('[data-material]').forEach(b=>b.onclick=()=>{material=+b.dataset.material;circuitTransfer()})
 const go=box.querySelector('[data-transfer-next]')
 if(go)go.onclick=()=>{if(material!==item[4])return;q=2;draw()}
}
function draw(){
if(i===3&&q===0&&!experimentDone){circuitExperiment();return}
if(i===3&&q===1){circuitTransfer();return}
const a=list[i],item=a[2+q]
box.innerHTML=style+'<button class="mini" type="button">← 單元地圖</button><h3>'+art(i)+a[0]+'　'+(q+1)+' / 3</h3><p>'+item[0]+'</p><div class="answers">'+item.slice(1,4).map(x=>'<button type="button">'+x+'</button>').join('')+'</div><div class="feed" aria-live="polite"></div>'
box.querySelector('.mini').onclick=menu
const feed=box.querySelector('.feed'),bs=box.querySelectorAll('.answers button')
let answered=false,advanced=false
bs.forEach((b,k)=>b.onclick=()=>{
if(answered)return
if(k!==item[4]){b.className='no';b.disabled=true;feed.innerHTML='<p class="why">再想一下！'+item[5]+' 換一個答案試試。</p>';return}
answered=true;bs.forEach(s=>s.disabled=true);b.className='ok'
if(q===2&&i!==3){marks[i]=1;try{localStorage.setItem('units4marks',JSON.stringify(marks))}catch{}}
feed.innerHTML='<p class="why">'+(q===2&&i!==3?'★★★ 這關完成！':'答對了！')+' '+item[5]+'</p><button type="button" class="go">'+(q===2?(i===3?'完成任務並儲存':'領取三顆星，回大廳'):'下一題 →')+'</button>'
feed.querySelector('button').onclick=()=>{if(advanced)return;advanced=true;if(q===2)return finish(3,list[i][0],i===3?{circuitMission:'penguin-switch-v1'}:undefined);q++;draw()}
})
}
if(Number.isInteger(lesson)&&lesson>=0&&lesson<list.length)enter(lesson);else menu()
}
