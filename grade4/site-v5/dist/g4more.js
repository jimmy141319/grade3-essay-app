window.startMore=function(root,finish,subject){
const books={
國語:[
['上','等雨的傘','☂️','放學時，校門口的雨傘像一朵朵花。小雨握緊新傘，卻遲遲不肯走。直到沒帶傘的阿嘉從教室跑出來，她才把傘往旁邊挪了挪。',[
'小雨等在校門口，最可能是為了什麼？|和阿嘉一起撐傘|怕弄濕新傘|等雨停才走|阿嘉出來後，她挪動了傘，剛好能多遮一個人。',
'哪句話把傘比成了別的東西？|雨傘像一朵朵花|小雨握緊新傘|阿嘉從教室跑出來|撐開的傘形狀像花朵，「像」把兩樣事物連了起來。',
'「遲遲不肯走」的「遲遲」是什麼意思？|過了好一會兒|馬上|每天|「直到」阿嘉來了她才動，表示已經等了一段時間。']],
['上','幫故事剪接','📷','我蹲在水窪前，看見一座倒過來的鐘樓。忽然，一滴水跳了進去，把鐘樓切成一圈圈波紋。我趕緊按下快門。',[
'「倒過來的鐘樓」在哪裡？|水窪的倒影裡|相機背後|地底下|從「蹲在水窪前」可以推想眼前的鐘樓是水中的影像。',
'哪個詞能換掉「忽然」，又保留原意？|突然|果然|時常|突然發生的事情，事前沒有預料到。',
'哪個標題最能讓讀者猜到故事主角？|水窪裡的鐘樓|消失的相機|鐘樓上的時鐘|標題抓住水窪、鐘樓兩個重要線索，也留下一點驚喜。']],
['下','小島來信','💌','阿晴，你送來的種子發芽了！雖然海風把葉子吹得東倒西歪，小苗還是努力站直。明年春天，換我寄種子給你。　小樂留',[
'這封信是誰寫給誰的？|小樂寫給阿晴|阿晴寫給小樂|小苗寫給海風|開頭是收信人的稱呼，結尾是寫信人的署名。',
'哪個句子也有「雖然……還是……」的轉折？|雖然下雨，我們還是出發了|因為下雨，所以帶傘|一邊下雨，一邊吹風|本來以為會因為下雨而取消，結果照常出發。',
'哪一件事在寫信當時還沒發生？|小樂寄種子給阿晴|種子發芽|海風吹動葉子|找到「明年春天」，就知道這是未來的計畫。']],
['下','圖書館小記者','📚','午休借書紀錄：週一 12 本，週二 18 本，週三 15 本。小記者說：「我覺得週二的新書展示最有趣！」',[
'哪一句可以直接從紀錄查出？|三天中週二借書最多|全校都喜歡新書|週五沒有人借書|18 比 12 和 15 多，但紀錄沒有提到週五。',
'哪一段是小記者的看法？|新書展示最有趣|週一借出十二本|週三借出十五本|別人可能有不同感受，「最有趣」是一種評價。',
'想知道同學借書的原因，要再做什麼？|訪問借書的同學|數一數窗戶|只把紀錄抄一次|數量告訴我們借了多少，訪問才能了解借書動機。']]],
社會:[
['上','找出集合點','🧭','上方是北方。方形代表學校，圓形代表公園，三角形代表車站。','map'],
['上','山海小鎮','⛰️','海邊有港口，山坡種茶，平地有市集。新公車把三個地方連起來了。',[
'想看漁船卸貨，要在哪裡下車？|港口|茶園|山頂|漁船靠岸卸貨需要可以停船的港口。',
'新公車可能讓哪件事更方便？|茶農到市集賣茶|讓山坡變平地|改變海水的味道|交通可以連結人和商品，讓產地與市場更接近。',
'有長輩反映在公車站久站很累，哪項改善最直接？|增設候車座椅|把站牌漆成藍色|增加市集攤位|先找出長輩久站的困難，再規劃能坐下休息的設施。']],
['下','老街時光機','🏠','奶奶拿出老照片。照片裡的米店現在是書店，屋頂的花紋和門牌卻一模一樣。',[
'哪項線索支持兩張照片拍的是同一棟房子？|門牌和屋頂花紋相同|招牌換了|照片的顏色不同|相同的位置標記和建築特色，可以幫忙比對地點。',
'這段故事呈現什麼改變？|房子的用途變了|街道已經消失|整棟房子倒了|從賣米變成賣書，是店家經營內容的變化。',
'要確認米店哪一年改成書店，最好怎麼做？|找舊報紙並訪問店主比對|只看招牌顏色|猜奶奶當時幾歲|從不同來源查證時間，能減少只靠記憶造成的誤差。']],
['下','漁港的一天','🐟','天剛亮，漁船靠岸。魚貨裝進冰箱車，送到城市。週末遊客會來逛魚市，港邊也多了垃圾。',[
'冰箱車對運送魚貨有什麼幫助？|讓魚貨運到較遠的地方仍能保鮮|讓海裡的魚變多|讓漁船不用靠岸|冷藏運輸幫助漁獲從產地送到其他城市。',
'遊客增加，最可能讓哪種需求提高？|當地導覽|山坡採茶|地下採礦|導覽可以向遊客介紹漁港，帶動服務工作。',
'想知道減少垃圾的活動有沒有效，應比較什麼？|活動前後相近人潮下的垃圾量|兩艘船的顏色|魚市的招牌數|在人潮相近時比較垃圾量，比較容易看出改善情況。']]],
健體:[
['上','餐盒調查員','🍱','今天的餐盒有糙米飯、蒸蛋、炒青菜。隔壁攤位還賣包裝食品。',[
'哪一樣是全穀雜糧類？|糙米飯|蒸蛋|青菜|糙米是穀物，飯是全穀雜糧類食物。',
'蒸蛋屬於哪一類？|豆魚蛋肉類|乳品類|水果類|蛋是豆魚蛋肉類的一員。',
'想知道餅乾可以保存到哪一天，要看哪裡？|有效日期|條碼粗細|圖案大小|找出有效日期，還要看清楚保存條件。']],
['下','球場合作賽','⚽','橘隊帶球，藍隊防守。小蓮面前有人擋住，左邊隊友正好空著。',[
'小蓮想讓球繼續前進，可以怎麼做？|傳給空檔的隊友|伸手推人|抱住球跑|把球傳到空檔，能讓同隊有更多進攻機會。',
'球傳出後，小蓮可以怎麼幫忙？|跑到空檔準備再接球|堵住隊友|拉住對手|傳球後移動，才能再接應隊友。',
'隊友接球失誤時，說哪句話最能鼓勵合作？|再試一次，我傳近一點|你不准再踢|都怪你|提出下次能怎麼配合，讓隊友有機會改進。']]],
藝術:[
['上','點點畫廊','🎨','●　　　●　　　●　　｜　　●●●●●●●●●',[
'左右兩組，哪一邊的點比較密？|右邊|左邊|一樣密|右邊點與點的距離比較近。',
'同樣大小的黑點畫在白紙上，要讓陰影更深可以怎麼畫？|把點畫密一點|讓點隔得更遠|只留下白紙|黑點越密，遠看白色空隙就越少。',
'想在很多小黑點裡畫一個搶眼的主角，哪個做法最明顯？|加一個大紅點|加一個一樣的小黑點|擦掉全部的點|主角和背景的顏色、大小有差別，會形成對比。']],
['下','節拍遊樂園','🥁','每格一拍，● 拍手，○ 休息。第一小節 ● ○ ● ●　第二小節 ● ○ ● ●',[
'一個小節裡要拍幾次手？|三次|兩次|四次|四拍裡第二拍休息，所以手只拍三次。',
'整段共有幾拍？|八拍|六拍|四拍|休息也佔一拍，每小節四拍，兩小節共八拍。',
'怎樣用同一個節奏演出「腳步越走越遠」？|慢慢變小聲|越來越大聲|把每拍都改成休息|音量逐漸減弱，能表現聲音遠去的感覺。']]],
綜合:[
['上','心情探測器','🌦️','小米準備了很久，報告時卻忘記最後一段。她低下頭，心想「我下次一定也會忘記」。',[
'哪一句是在描述已經發生的事？|小米忘記了最後一段|下次一定會忘記|大家都覺得她很差|已發生的事能被確認，對未來的猜測還沒有發生。',
'哪個方法可以提醒她最後一段要講什麼？|準備關鍵詞小卡|把講稿收起來不看|換一雙鞋子|關鍵詞小卡像路標，能提醒自己接下來的內容。',
'練過一次後，怎麼知道方法有沒有用？|試講一次並記錄卡住的地方|只看卡片顏色|問同學喜不喜歡鞋子|檢查練習結果，才能決定下一次怎麼調整。']],
['下','合作小隊','🤝','園遊會要畫海報、整理桌椅和介紹作品。小鈴喜歡畫畫，小安想練習說話。',[
'如何分工比較能發揮大家的長處？|先問意願再一起分配|只讓一個人做完|先搶喜歡的工作|讓每個人表達想法，才能兼顧能力和學習目標。',
'兩人想法不同，第一步可以怎麼做？|輪流說出理由|一直打斷對方|把材料藏起來|先了解彼此的理由，再找能合作的辦法。',
'活動結束後，怎麼幫下一組辦得更好？|記錄有效做法和困難|只留下組名|把紀錄丟掉|留下具體經驗，下一組就能參考。']]],
台語:[
['上','水果攤尋寶','🍍','阿媽的清單寫著「鳳梨、弓蕉、檨仔」。請幫她對照華語的水果名稱。',[
'「弓蕉」是哪一種水果？|香蕉|蘋果|芭樂|台語「弓蕉」就是華語的香蕉。',
'「檨仔」是哪一種水果？|芒果|鳳梨|西瓜|華語說芒果，台語常說「檨仔」。',
'攤販說「一斤偌濟錢？」是在問什麼？|一斤多少錢|一斤有多重|幾點開門|「偌濟」表示多少，後面接「錢」就是問價錢。']],
['下','出門看天氣','🌧️','阿公講：「外口咧落雨，出門愛紮雨傘。」',[
'「外口」指哪裡？|外面|嘴巴|房間裡|這句話是在說屋子外面的天氣。',
'「落雨」指什麼？|下雨|天晴|起霧|台語說「落雨」，華語說「下雨」。',
'「愛紮雨傘」是在提醒你做什麼？|要帶雨傘|要買雨傘|要洗雨傘|「紮」在這裡是隨身帶著的意思。']]]
}
books.社會[0][4]=['從學校走到公園，要往哪一方？|東方|西方|北方|上北下南，左西右東。公園在學校右邊。','車站在公園的哪一方？|南方|北方|東方|三角形在圓形正下方，地圖下方是南。','怎麼知道三角形表示車站？|查看圖例|只看距離|只看顏色|圖例說明符號的意思，這張圖用三角形代表車站。']
const units=books[subject],shell=document.createElement('div')
shell.className='more4'
root.replaceChildren(shell)
const style=`<style>.more4{font:17px/1.65 system-ui;color:#243455;max-width:850px;margin:auto;text-align:left}.more4 *{box-sizing:border-box}.more4 button{display:block;font:inherit;font-weight:750;cursor:pointer;min-height:53px;padding:11px 16px;border:2px solid #dce8ef;border-radius:19px;background:white;color:#25345a;text-align:left;width:100%;box-shadow:0 3px #dae5ec}.more4 button:active{transform:translateY(2px)}.more4 .mgrid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}.more4 .mscene{display:flex;align-items:center;background:#e4f5ff;border-radius:26px;padding:12px;gap:14px;margin-bottom:14px}.more4 .mscene svg{width:clamp(70px,20%,135px);flex-shrink:0}.more4 h2{font-size:clamp(19px,3vw,26px);margin:12px 0}.more4 .mnav{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}.more4 .mnav button{width:auto;font-size:15px;min-height:44px;padding:5px 12px}.more4 small{font-size:14px;color:#536484}.more4 .mnext{background:#244892;color:white;margin-top:12px;text-align:center}.more4 .mfeedback{background:#fff3c9;padding:12px;border-radius:16px;margin-top:14px}.more4 .mfeedback:empty{display:none}.more4 .mstory{padding:16px;background:white;border-radius:20px;border-left:6px solid #fcbf4e;white-space:pre-wrap}.more4 .mcorrect{background:#d7f9e1;border-color:#2f9974}.more4 .mwrong{background:#fff2cc;border-color:#ecb45c}.more4 .mmap{display:block;margin:auto;width:100%;max-width:270px}.more4 button:disabled{opacity:1;cursor:default}</style>`
const mascot=`<svg viewBox="0 0 140 110" aria-hidden="true"><ellipse cx="66" cy="99" rx="49" ry="7" fill="#b4dce7"/><g stroke="#26385a" stroke-width="4" stroke-linejoin="round"><path fill="#ffbf69" d="M20 49L17 9L51 25Q65 20 79 25L110 8L109 44C144 113 0 115 20 49Z"/><path fill="#fff6d9" d="M23 56Q62 39 109 54Q114 93 65 91Q22 88 23 56" stroke="none"/><path d="M54 63q6 11 12 0q6 11 12 0" fill="none"/><circle cx="44" cy="53" r="3"/><circle cx="86" cy="53" r="3"/><path fill="#4bc4a8" d="M29 84L65 93L99 83L90 101H40Z"/></g><text x="92" y="86" font-size="40">🔍</text></svg>`
const map=`<svg class="mmap" role="img" aria-label="地圖上北，方形在左上，圓形在右上，三角形在右下" viewBox="0 0 250 130"><rect width="250" height="130" rx="14" fill="#e8f7dd"/><path d="M40 37H162V105" stroke="#fff" stroke-width="14" fill="none"/><rect x="23" y="21" width="32" height="32" fill="#536acc"/><circle cx="162" cy="37" r="17" fill="#10976c"/><path fill="#d7653d" d="M162 84L181 117H143Z"/><text x="212" y="24" font-size="17">北</text><path d="M220 67V34M211 43L220 34L229 43" fill="none" stroke="#26385a" stroke-width="3"/></svg>`
let u,i,stars,retried
const saved=k=>{try{
 const n=Number(localStorage.getItem('sprout_more_'+subject+k))
 return Number.isInteger(n)&&n>=1&&n<=3?n:0
}catch{return 0}}
function menu(){
 shell.innerHTML=style+'<div class="mscene">'+mascot+'<div><h2>'+subject+'小偵探</h2>我是橘仔！選個任務，陪我找出三個線索。</div></div>'+['上','下'].map(t=>'<h2>四年級'+t+'學期</h2><div class="mgrid">'+units.map(([term,title,icon],k)=>term===t?'<button data-m="'+k+'"><span style="font-size:32px">'+icon+'</span>　'+title+'<br><small>'+(saved(k)?'最佳紀錄 '+'★'.repeat(saved(k)):'3 個線索　›')+'</small></button>':'').join('')+'</div>').join('')
 shell.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{u=+b.dataset.m;i=stars=0;play()})
}
function play(){
 retried=false
 let [term,title,icon,story,qs]=units[u], [q,answer,b,c,why]=qs[i].split('|')
 let options=[answer,b,c]
 for(let j=2;j>0;j--){let k=Math.floor(Math.random()*(j+1));[options[k],options[j]]=[options[j],options[k]]}
 shell.innerHTML=style+'<div class="mnav"><button>‹ 選任務</button><b>'+subject+'　'+(i+1)+' / 3</b></div><div class="mstory"><b>'+icon+' '+title+'</b><br>'+story+(qs===books.社會[0][4]?map:'')+'</div><h2>'+q+'</h2><div class="mgrid">'+options.map(x=>'<button>'+x+'</button>').join('')+'</div><div role="status" class="mfeedback"></div>'
 shell.querySelector('button').onclick=menu
 let feedback=shell.querySelector('.mfeedback'),bs=shell.querySelectorAll('.mgrid button')
 bs.forEach(btn=>btn.onclick=()=>{
 btn.disabled=true
 if(btn.textContent!==answer){btn.className='mwrong';retried=true;feedback.textContent='再試一次！橘仔找到的提示 → '+why;return}
 bs.forEach(o=>o.disabled=true)
 btn.className='mcorrect'
 stars+=retried?0:1
 const score=Math.max(1,stars)
 if(i===2){try{localStorage.setItem('sprout_more_'+subject+u,Math.max(score,saved(u)))}catch{}}
 feedback.style.background='#dcf8e8'
 feedback.innerHTML='<b>'+(retried?'這次找到了！':'答對了！')+'</b> '+why+'<button class="mnext">'+(i===2?'完成任務　'+'★'.repeat(score)+'　回大廳':'下一個線索 →')+'</button>'
 feedback.querySelector('button').onclick=()=>{if(++i===3)finish(score);else play()}
 if(feedback.getBoundingClientRect().bottom>window.innerHeight)feedback.scrollIntoView({block:'nearest'})
 })
}
menu()
}
