window.startScience = function(root,finish){
 const tasks=[
 {title:'找回便當盒鑰匙',type:'磁鐵',line:'小兔掉了鑰匙！哪一把能讓磁鐵吸起來？',opts:['木頭鑰匙','鐵鑰匙','塑膠鑰匙'],yes:1,action:'放下磁鐵',fails:['木頭不會被磁鐵吸住。','','塑膠不會被磁鐵吸住。'],why:'鐵鑰匙被吸起來了！磁鐵能吸引鐵，但有些金屬，例如鋁，就不會被一般磁鐵吸起來。',quiz:'換成哪個物品，也能用磁鐵吸起來？',qopts:['鋁箔紙','玻璃珠','鐵釘'],right:2,hint:'找找看，哪一件是鐵做的？',win:'鐵釘和鐵鑰匙都含有鐵。'},
 {title:'調一杯甜甜水',type:'溶解',line:'想讓水變甜，哪種材料加一小匙，攪一攪能溶在水裡？',opts:['砂糖','細沙','小石子'],yes:0,action:'倒入並攪拌',fails:['','細沙沉到杯底，沒有溶解。','小石子還在杯底，沒有溶解。'],why:'砂糖顆粒看不見了，糖仍然在水裡，水會變甜。這就是溶解。',quiz:'如果把杯裡的糖水平均分給兩隻小兔，哪一杯有糖？',qopts:['第一杯而已','兩杯都有','兩杯都沒有'],right:1,hint:'砂糖已經均勻地分散在整杯水裡了。',win:'每一杯糖水裡都有溶解的糖。'},
 {title:'幫小兔搭遮陽棚',type:'光與影',line:'陽光從正上方照下來。換哪一片屋頂，地上的影子最深？',opts:['透明玻璃','半透明紙','不透光木板'],yes:2,action:'裝屋頂看影子',fails:['透明玻璃讓大部分的光通過。','半透明紙還能透過一些光。',''],why:'木板擋住陽光，下面的地面較暗，就形成了深色的影子。',quiz:'如果把木板拿走，陽光照到原來的影子處，地面會怎樣？',qopts:['變亮','變暗','一樣暗'],right:0,hint:'拿走木板以後，還有東西擋住陽光嗎？',win:'光路上的木板移走，陽光又能直接照到地面。'}
 ]
 let index=0,guess=-1,state='guess',wrong=-1,tried=new Set()
 const wrap=document.createElement('div')
 wrap.className='sci'
 root.replaceChildren(wrap)
 const css=`<style>
 .sci{color:#183e48;max-width:850px;margin:auto;line-height:1.55;font-size:clamp(16px,2.1vw,20px);font-family:system-ui,"PingFang TC",sans-serif;letter-spacing:.01em}
 .sci *{box-sizing:border-box}
 .sci .lab{background:#fffefa;border:2px solid #daeae0;border-radius:25px;overflow:hidden;padding:clamp(10px,2vw,22px);box-shadow:0 6px 0 #123d3310}
 .sci .top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.86em;font-weight:800;color:#126750}
 .sci .top b{background:#fff0c9;padding:4px 12px;color:#864500;border-radius:40px}
 .sci h2{font:900 1.27em/1.4 system-ui;color:#143d48;margin:6px 0}
 .sci svg{display:block;width:100%;height:auto;border-radius:18px;max-height:255px;background:#ddf5fc}
 .sci p{margin:9px 0;font-weight:700}
 .sci .tip{padding:9px 13px;background:#fff2cf;border-radius:14px;font-size:.94em;font-weight:650}
 .sci .good{background:#dcf7e9;color:#135643}
 .sci .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .sci button{display:block;margin:0;text-align:center;width:100%;border:2px solid #c0dbd6;border-radius:15px;background:#f4fbf8;color:#16434a;min-height:53px;padding:10px 3px;font:800 .95em/1.45 system-ui;box-shadow:0 3px 0 #bedad8;cursor:pointer;touch-action:manipulation;white-space:normal}
 .sci button:active{transform:translateY(2px)}
 .sci button.mark{background:#ffde85;color:#613702;border-color:#dc9e29;box-shadow:0 3px 0 #dc9e29}
 .sci button.go{background:#146e61;color:white;border-color:#146e61;box-shadow:0 3px 0 #0c4942;margin:13px 0 4px;font-size:1em}
 .sci button:disabled{opacity:.58;cursor:default}
 .sci button.miss{border-color:#edb36b;background:#fff2d9}
 .sci .review{color:#326f67;font-size:.86em;text-align:center}
 @media(max-width:460px){.sci .grid{gap:5px}.sci button{font-size:.89em}.sci .lab{padding:10px}}
 @media(prefers-reduced-motion:no-preference){.sci .lift{animation:sciLift .75s ease-out both}.sci .drop{animation:sciDrop .65s ease-in both}.sci .swirl{animation:sciSwirl 1s ease-out both}.sci .shade{animation:sciShade .7s ease-out both}}
 @keyframes sciLift{from{transform:translateY(45px)}to{transform:translateY(0)}}
 @keyframes sciDrop{from{transform:translateY(-96px)}to{transform:translateY(0)}}
 @keyframes sciSwirl{from{opacity:1;transform:translateY(-55px)}to{opacity:0;transform:translateY(13px)}}
 @keyframes sciShade{from{opacity:0}to{opacity:1}}
 </style>`
 function picture(t,run){
 const g=guess,hit=run&&g===t.yes
 let obj=''
 if(index===0){
 obj=`<g stroke="#23394b" stroke-width="35" fill="none"><path d="M353 106 V69 A42 42 0 0 1 437 69 V106"/></g>
 <path d="M353 106 V69 A42 42 0 0 1 437 69 V106" fill="none" stroke="#ed5360" stroke-width="27"/>
 <path d="M353 84V105M437 84V105" stroke="#d7edf5" stroke-width="27"/>
 ${hit?'<path d="M321 125l-14 -9m16 29l-17 5m155-33l14-6" stroke="#ec922c" stroke-width="5" stroke-linecap="round"/>':''}
 <g class="${hit?'lift':''}"><g transform="translate(350,${hit?129:174})" stroke="#334455" stroke-width="5" stroke-linejoin="round" fill="${['#c0844f','#bac7d4','#ae7de6'][g]||'#fff9dc'}"><path fill-rule="evenodd" d="M20-8H111V13H97V3H83V15H69V8H20A22 22 0 1 1 20-8 M8 0A8 8 0 1 0 -8 0A8 8 0 1 0 8 0"/></g></g>`
 }else if(index===1){
 obj=`<ellipse cx="396" cy="193" rx="93" ry="12" fill="#215f69" opacity=".14"/>
 <path d="M320 46L334 174Q335 191 349 191H444Q458 191 459 174L472 46" stroke="#357491" stroke-width="6" fill="#f7ffff"/>
 <path d="M330 84Q365 76 398 84T463 84L453 174Q453 184 442 184H350Q340 184 340 174Z" fill="#75d8ec"/>
 <g stroke="#fff" stroke-width="4" fill="none"><path d="M347 97L351 150" stroke-linecap="round"/><circle cx="418" cy="115" r="6"/><circle cx="432" cy="98" r="3"/></g>
 <path d="M392 140L${run?454:425} 23" stroke="#637988" stroke-width="11" stroke-linecap="round"/>
 <ellipse cx="392" cy="144" rx="13" ry="19" fill="#637988"/>
 ${run?'<g class="'+(hit?'swirl':'drop')+'">'+Array.from({length:g===2?7:28},(_,i)=>`<circle cx="${352+(i*17)%87}" cy="${hit?97+i%5*11:174-(i%2)*6}" r="${[4,2.8,7][g]}" fill="${['white','#bb7e3c','#645970'][g]}"/>`).join('')+'</g>':''}
 ${hit?'<g class="shade" fill="#fff9ae"><path d="M491 66l6 15 14 5-14 6-6 16-6-16-14-6 14-5Z"/><circle cx="302" cy="106" r="7"/></g>':''}`
 }else{
 obj=`<g stroke="#ffc045" stroke-width="5" stroke-linecap="round">${[335,372,409,446,483].map(x=>`<path d="M${x} 33V85m-6-7 6 7 6-7"/>`).join('')}</g>
 <path d="M314 104V185M499 104V185" stroke="#986347" stroke-width="11"/>
 <path d="M299 104H514" stroke="#784d3c" stroke-width="6" stroke-linecap="round"/>
 ${run?`<g class="shade"><path d="M299 180H514L535 204H276Z" fill="#233a54" opacity="${[.05,.32,.78][g]}"/>
 <rect x="291" y="85" width="231" height="20" rx="4" fill="${['#e6ffff','#fff5cd','#aa6434'][g]}" fill-opacity="${[.48,.8,1][g]}" stroke="${['#5eacc9','#d8ac50','#734226'][g]}" stroke-width="4"/>
 ${g<2?[350,406,462].map(x=>`<path d="M${x} 114V170m-6-7 6 7 6-7" fill="none" opacity="${g?.5:1}" stroke="#ffbd42" stroke-width="5"/>`).join(''):''}</g>`:''}`
 }
 return `<svg viewBox="0 0 620 220" role="img" aria-label="${t.title}實驗圖">
 <rect width="620" height="220" fill="#d8f4fd"/><circle cx="557" cy="40" r="27" fill="#ffd163"/>
 <path d="M0 124Q62 34 207 129Q299 80 442 137Q561 52 620 99V220H0Z" fill="#afe0ba"/>
 <path d="M0 172Q133 135 337 160T620 142V220H0Z" fill="#83ca99"/>
 <path d="M10 52Q5 30 28 32Q45-4 66 33Q100 32 93 52Z M206 58Q202 43 218 43Q232 16 249 45Q270 42 270 58Z" fill="#fff"/>
 <ellipse cx="143" cy="201" rx="76" ry="10" fill="#478a7e" opacity=".32"/>
 <g stroke="#423c49" stroke-width="4" fill="#fff8ef">
 <path d="M113 140Q73 189 100 198H180Q207 190 166 140Z" fill="#ffbd42"/>
 <ellipse cx="110" cy="191" rx="19" ry="10"/><ellipse cx="169" cy="191" rx="19" ry="10"/>
 <ellipse cx="110" cy="59" rx="19" ry="46" transform="rotate(-13 110 59)"/>
 <ellipse cx="164" cy="57" rx="18" ry="47" transform="rotate(13 164 57)"/>
 <ellipse cx="110" cy="55" rx="8" ry="28" stroke="none" fill="#ffbcb3" transform="rotate(-13 110 55)"/>
 <ellipse cx="164" cy="53" rx="8" ry="28" stroke="none" fill="#ffbcb3" transform="rotate(13 164 53)"/>
 <rect x="73" y="67" width="138" height="91" rx="45"/>
 <circle cx="105" cy="126" r="9" fill="#ffbdb3" stroke="none"/><circle cx="186" cy="126" r="9" fill="#ffbdb3" stroke="none"/>
 ${hit?'<path d="M111 114q8-15 16 0m36 0q8-15 16 0" fill="none" stroke-linecap="round"/>':'<g fill="#423c49"><circle cx="119" cy="111" r="5"/><circle cx="171" cy="111" r="5"/></g>'}
 <path d="M136 125q4 9 9 0q6 9 10 0" stroke-linecap="round" fill="none"/>
 <ellipse cx="186" cy="165" rx="23" ry="11" transform="rotate(-22 186 165)"/>
 </g>${obj}</svg>`
 }
 function draw(){
 const t=tasks[index],run=state!=='guess',hit=run&&guess===t.yes,quiz=state==='quiz',won=state==='win'
 const opts=(quiz?t.qopts:t.opts).map((s,i)=>`<button type="button" data-pick="${i}" class="${quiz?(wrong===i?'miss':''):(guess===i?'mark':tried.has(i)?'miss':'')}" ${quiz?'':'aria-pressed="'+(guess===i)+'"'}>${s}</button>`).join('')
 wrap.innerHTML=css+`<section class="lab"><div class="top"><span>小兔野餐隊　${index+1} / 3</span><b>${'★'.repeat(index+(won?1:0))}${'☆'.repeat(3-index-(won?1:0))}　${t.type}</b></div>
 <h2>${t.title}</h2>${picture(t,run)}
 <div aria-live="polite">${run?`<p class="tip ${hit?'good':''}">${hit?t.why:t.fails[guess]+' 換一個再試試！'}</p>`:''}
 ${won?`<p>拿到一顆星！${t.win}</p>`:quiz?`<p>${t.quiz}</p>${wrong!==-1?'<p class="tip">'+t.hint+'</p>':''}`:!run?`<p>${t.line}</p>`:''}</div>
 ${!won&&(quiz||!run)?'<div class="grid">'+opts+'</div>':''}
 ${quiz?'':`<button class="go" type="button" data-go ${guess===-1?'disabled':''}>${won?(index<2?'下一個實驗 →':'集滿 3 顆星，回大廳'):hit?'換我當小科學家 →':run?'換材料再試一次':guess<0?'先選一個答案':t.action}</button>`}
 </section>`
 wrap.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.pick
 if(quiz){if(i===t.right)state='win';else wrong=i}else guess=i
 draw()
 })
 const go=wrap.querySelector('[data-go]')
 if(go)go.onclick=()=>{
 if(won){if(index===2){finish(3);return}index++;state='guess';tried.clear();guess=wrong=-1}
 else if(!run){tried.add(guess);state='result'}
 else if(hit)state='quiz'
 else{guess=-1;state='guess'}
 draw()
 }
 }
 draw()
}
