/* P1-05 and P2-13: Site v5 circuit short mission and confirmed task credit. Simulated DOM/storage, not a browser/device. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const isLogKey=k=>k==='sprout4_log'||k.startsWith('sprout4_log_event_v1.');
const logEntries=s=>JSON.parse(s.get('sprout4_log')||'[]').concat([...s.keys()].filter(k=>k.startsWith('sprout4_log_event_v1.')).sort().map(k=>JSON.parse(s.get(k))));
const base=process.argv[2]||require('node:path').join(__dirname,'../dist');
function attrs(s){let out={};for(const x of s.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))out[x[1]]=x[2]??x[3]??x[4]??'';return out}
class E{
 constructor(tag='root',a={},parent=null){this.tag=tag;this.a=a;this.parent=parent;this.children=[];this._text='';this._html='';this.style={};this.value=a.value??'';this.className=a.class||'';this.disabled='disabled'in a;this.hidden='hidden'in a;this.dataset=Object.fromEntries(Object.entries(a).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v]));}
 set textContent(t){this._text=String(t);this.children=[];this._html=''}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set innerHTML(html){this._html=html;this._text='';this.replaceChildren();let stack=[this];html=html.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'');
  for(const m of html.matchAll(/<[^>]*>|[^<]+/g)){const tok=m[0],p=stack.at(-1);if(tok.startsWith('</')){const name=tok.slice(2,-1).trim();for(let n=stack.length-1;n>0;n--)if(stack[n].tag===name){stack.length=n;break;}}else if(tok.startsWith('<')){const o=tok.match(/^<([\w-]+)([\s\S]*?)\/? >$/)||tok.match(/^<([\w-]+)([\s\S]*?)\/?>(?=$)/);if(!o)continue;const el=new E(o[1],attrs(o[2]),p);p.children.push(el);if(!tok.endsWith('/>')&&!['meta','link','br','input','img','hr','path','circle','rect','ellipse','line','polygon','polyline'].includes(el.tag))stack.push(el);}else p._text+=tok}
 }
 get innerHTML(){return this._html}
 replaceChildren(...nodes){for(const c of this.children)c.parent=null;this.children=nodes;for(const c of nodes)c.parent=this}
 contains(e){return e===this||this.children.some(c=>c.contains(e))}
 get isConnected(){let n=this;while(n.parent)n=n.parent;return n.tag==='document'}
 matches(s){if(s.startsWith('.'))return this.className.split(/\s+/).includes(s.slice(1));if(s.startsWith('#'))return this.a.id===s.slice(1);if(s.startsWith('[')){let m=s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);return m&&m[1]in this.a&&(m[2]===undefined||this.a[m[1]]===m[2])}return this.tag===s}
 querySelectorAll(sel){const parts=sel.split(' '),all=[];function visit(p){for(const c of p.children){all.push(c);visit(c)}}visit(this);
  return all.filter(el=>{if(!el.matches(parts.at(-1)))return false;let cur=el.parent;for(let i=parts.length-2;i>=0;i--){while(cur&&cur!==this&&!cur.matches(parts[i]))cur=cur.parent;if(!cur||cur===this)return false;cur=cur.parent}return true})}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 closest(s){for(let x=this;x;x=x.parent)if(x.matches(s))return x;return null}
 append(...nodes){for(const c of nodes){c.parent=this;this.children.push(c)}}
 setAttribute(k,v){this.a[k]=String(v)}
 scrollIntoView(){}addEventListener(t,fn){this['on'+t]=fn}
 click(){assert(!this.disabled&&!this.hidden,'not actionable: '+this.textContent);for(let e=this;e;e=e.parent)if(e.onclick)e.onclick({target:this})}
}
function session(dir,storage=new Map(),random=.05,opts={}){
 const doc=new E('document');doc.innerHTML=fs.readFileSync(dir+'/index.html','utf8')
 const events=[],access=[],audios=[],timers=new Map(),windowEvents=new Map(),documentEvents=new Map();let nextTimer=1,reloads=0;let clock=Date.parse(opts.date||'2026-12-22T00:00:00+08:00');class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}}
 const listen=(map,name,fn)=>{if(!map.has(name))map.set(name,[]);map.get(name).push(fn)}
 const emit=(map,name,extra)=>{for(const fn of map.get(name)||[])fn({type:name,...extra})}
 const context=vm.createContext({
  setTimeout:(fn,ms)=>{const id=nextTimer++;timers.set(id,{fn,due:clock+ms});return id},
  clearTimeout:id=>timers.delete(id),
  addEventListener:(name,fn)=>listen(windowEvents,name,fn),
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){if(opts.denyMathReadList)throw Error("read denied");return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>{access.push(["remove",k]);if(opts.denyMathRemove&&k.startsWith("g4Math.wrong.v1."))throw Error("remove denied");storage.delete(k)},getItem:k=>{access.push(['get',k]);if(opts.denyMathRead&&k.startsWith('g4Math.wrong.v1.')||opts.denyReadEvent&&k.startsWith('sprout4_log_event_v1.')||opts.denyReadLog&&k==='sprout4_log')throw Error('read denied');return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyMathWrite&&k.startsWith('g4Math.wrong.v1.')||opts.denyAll||opts.denyCampus&&k==='sprout4_kl4campus'||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');if(isLogKey(k)&&opts.beforeLogSet)opts.beforeLogSet();storage.set(k,v);if(isLogKey(k)&&opts.afterLogSet)opts.afterLogSet(k)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||'',reload:()=>reloads++},scrollTo(){},console});
 if(!opts.noCrypto)context.crypto=require('node:crypto').webcrypto;context.window=context;context.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 let active=null;
 context.speechSynthesis={cancel(){const old=active;active=null;if(opts.syncCancel&&old)old.onerror?.({error:'canceled'})},getVoices(){return[]},speak(u){if(opts.speakThrows)throw Error('unavailable');events.push(u);active=u}};
 if(opts.noSpeech){delete context.speechSynthesis;delete context.SpeechSynthesisUtterance}
 vm.runInContext('Math.random=()=>'+random,context)
 for(const name of ['phrases.js','g4science.js','g4english.js','g4units.js','g4engunits.js','g4math.js','g4more.js','plus.js','app.js',...(fs.existsSync(dir+'/keelu.js')?['keelu.js','school.js','agenda.js']:[])]){if(opts.skipScripts?.includes(name))continue;const source=opts.scriptDirs?.[name]||dir;vm.runInContext(fs.readFileSync(source+'/'+name,'utf8'),context,{filename:name})}
 const get=s=>doc.querySelector(s),zone=()=>get('#zone'),click=(s,scope=doc)=>{const e=scope.querySelector(s);assert(e,'missing '+s);e.click();return e},button=(s,name,scope=doc)=>{const btn=scope.querySelectorAll(s).find(x=>x.textContent.trim()===name);assert(btn,'missing '+name);btn.click();return btn}
 return {doc,storage,events,access,audios,get,zone,click,button,context,reloads:()=>reloads,
  setTime:t=>{clock=Date.parse(t)},
  tick:t=>{clock=Date.parse(t);const due=[...timers].filter(([,x])=>x.due<=clock);for(const [id,x] of due){if(timers.delete(id))x.fn()}},
  due:()=>[...timers.values()].map(x=>x.due),
  resume:(type='visibilitychange',extra={})=>{emit(type==='visibilitychange'?documentEvents:windowEvents,type,extra)},
 set:(id,v)=>{let e=get('#'+id);e.value=String(v);e.onchange?.()},open:(id)=>click('[data-m="'+id+'"]',get('#hub')),back:()=>click('#home')};
}


let pass=0,fail=0;
function test(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;console.error('FAIL',name,e.message);process.exitCode=1}}
const launch=(s=new Map(),opts={})=>session(base,s,.05,opts);
const direct=v=>v.click('[data-circuit-entry]'),map=v=>v.open(2),unit=(v,n)=>v.click('[data-k="'+n+'"]',v.zone());
const by=(v,s)=>v.click(s,v.zone()),pick=(v,a)=>v.button('.answers button',a,v.zone()),next=v=>by(v,'.go');
const state=(v,s)=>assert.equal(v.zone().querySelector('[data-circuit-state]').a['data-circuit-state'],s);
const body=v=>v.zone().querySelector('.unit4').innerHTML;
const has=(v,s)=>!!v.zone().querySelector(s);
const saved=v=>logEntries(v.storage),oldMarks=v=>v.storage.get('units4marks');
const circuitLabel=v=>v.zone().querySelector('[data-k="3"]').textContent;
const marker='penguin-switch-v1';
const assertDone=v=>{assert.match(circuitLabel(v),/已完成互動/);assert.doesNotMatch(circuitLabel(v),/待完成|待確認/)};
const assertHistorical=v=>{assert.match(circuitLabel(v),/舊練習有紀錄.*新互動待完成/);assert.doesNotMatch(circuitLabel(v),/已完成互動/)};
const historical={id:2,topic:'好玩的電路',stars:3,day:'2026/12/22'};

function first(v,prediction){
 state(v,'predict');assert.match(body(v),/結果待觀察/);assert.match(body(v),/>\?<\/text>/);assert(!has(v,'[data-switch]'));assert(!has(v,'[data-understand]'));
 by(v,'[data-predict="'+prediction+'"]');state(v,'dark');assert.match(body(v),/M184 38L246 13/);assert.match(v.zone().textContent,prediction===0?/你猜會亮，但觀察結果是/ : /你猜不會亮，觀察結果是/);assert(!has(v,'[data-understand]'));
 by(v,'[data-switch]');state(v,'lit');assert.match(body(v),/M184 38L254 38/);assert.match(body(v),/M358 61V49/);assert.match(body(v),/#ffe073/);assert.match(v.zone().textContent,/電池的兩個端點.*完整通路/);assert(has(v,'[data-understand]'));
}
function transfer(v){by(v,'[data-understand]');pick(v,'把開關接通');next(v);state(v,'dark');assert.match(v.zone().textContent,/新缺口|缺口還沒接上/);assert(!has(v,'[data-transfer-next]'))}
function last(v){by(v,'[data-material="2"]');state(v,'lit');by(v,'[data-transfer-next]');assert.match(v.zone().textContent,/兩顆小燈泡串聯/);pick(v,'熄滅');assert.match(v.zone().textContent,/串聯只有一條路/)}
function complete(v){direct(v);first(v,1);transfer(v);last(v);next(v)}
test('short links before school area in actual HTML; circuit opens prediction directly, English opens notebook and existing restaurant without changing categories',()=>{
 const raw=fs.readFileSync(base+'/index.html','utf8');assert(raw.indexOf('data-circuit-entry')<raw.indexOf('<section id="kl">'));assert(raw.indexOf('data-notebook-entry')<raw.indexOf('<section id="kl">'));assert.match(raw,/short4 button.*min-height:48px/);
 const v=launch();direct(v);state(v,'predict');v.back();v.click('[data-notebook-entry]');assert.match(v.zone().textContent,/教室小幫手/);v.back();v.open(1);assert.match(v.get('#where').textContent,/野餐小餐車/);assert(!v.get('#shell').hidden);v.back();map(v);assert.equal(v.zone().querySelectorAll('[data-k]').length,10);assert.match(v.zone().textContent,/通用小四自然練習/);assert.doesNotMatch(v.zone().textContent,/依康軒版/);
});
test('both predictions and repeated switch open/closed, actual path and bulb feedback, no early progress',()=>{
 for(const p of [0,1]){const v=launch();direct(v);first(v,p);for(let j=0;j<3;j++){by(v,'[data-switch]');state(v,'dark');assert.match(v.zone().textContent,/燈泡熄滅/);assert.doesNotMatch(body(v),/M358 61V49/);by(v,'[data-switch]');state(v,'lit');assert.match(body(v),/M358 61V49/)}assert.equal(saved(v).length,0);assert(!oldMarks(v))}
});
test('wrong first choice, lower-gap material comparison and series explanation; correct alone does not credit until finish; one confirmed event, no legacy mutation',()=>{
 const s=new Map([['units4marks','{"0":1}']]),v=launch(s);direct(v);first(v,0);by(v,'[data-understand]');pick(v,'剪斷導線');assert.match(v.zone().textContent,/再想一下.*完整的通路/);pick(v,'把開關接通');next(v);state(v,'dark');
 assert.match(body(v),/M184 38H254/);assert(!has(v,'[data-transfer-next]'));
 for(const material of [0,1]){by(v,'[data-material="'+material+'"]');state(v,'dark');assert.match(v.zone().textContent,/不容易導電/);assert(!has(v,'[data-transfer-next]'))}
 by(v,'[data-material="2"]');state(v,'lit');assert.match(v.zone().textContent,/銅片讓電路形成完整的導電通路/);assert.match(body(v),/x="182" y="154"/);assert(has(v,'[data-transfer-next]'));by(v,'[data-material="1"]');state(v,'dark');assert(!has(v,'[data-transfer-next]'));by(v,'[data-material="2"]');by(v,'[data-transfer-next]');pick(v,'一樣亮');assert.match(v.zone().textContent,/再想一下.*斷路/);pick(v,'熄滅');
 assert.equal(saved(v).length,0);assert.equal(oldMarks(v),'{"0":1}');const end=v.zone().querySelector('.go');end.click();end.onclick();assert.equal(saved(v).length,1);assert.equal(saved(v)[0].id,2);assert.equal(saved(v)[0].topic,'好玩的電路');assert.equal(saved(v)[0].stars,3);assert.equal(saved(v)[0].circuitMission,marker);assert.equal(saved(v)[0].mission,undefined);assert.equal(oldMarks(v),'{"0":1}');assert.match(v.zone().textContent,/學習紀錄已儲存/);v.click('#back4');
 const r=launch(s);map(r);assertDone(r);assert.match(r.zone().querySelector('[data-k="0"]').textContent,/已完成/);unit(r,3);state(r,'predict');
});
test('exit after closing switch, during transfer, or after final answer without explicit finish does not mark or award; reopening resets',()=>{
 for(const stage of [0,1,2]){const v=launch();direct(v);first(v,1);if(stage>=1)transfer(v);if(stage===2)last(v);v.back();assert.equal(saved(v).length,0);assert(!oldMarks(v));direct(v);state(v,'predict');assert(!has(v,'[data-understand]'))}
});
test('navigate to unit map and retry direct unit from that map; original circuit completion starts fresh',()=>{
 const v=launch(new Map([['units4marks','{"3":1}']]));map(v);assertHistorical(v);unit(v,3);first(v,0);by(v,'.mini');assert.match(v.zone().textContent,/自然探險地圖/);unit(v,3);state(v,'predict');assert.equal(oldMarks(v),'{"3":1}');assert.equal(saved(v).length,0)
});
test('denied task event not marked complete; confirmed retry exactly once, no secondary mark overwrite',()=>{
 const s=new Map([['units4marks','{"0":1}']]),o={denyLog:true},v=launch(s,o);complete(v);assert.equal(saved(v).length,0);assert.match(v.zone().textContent,/尚未儲存/);assert.equal(oldMarks(v),'{"0":1}');v.click('#back4');map(v);assert.doesNotMatch(v.zone().querySelector('[data-k="3"]').textContent,/已完成/);v.back();o.denyLog=false;v.click('#homeSaveRetry4');assert.equal(saved(v).length,1);assert.equal(oldMarks(v),'{"0":1}');map(v);assertDone(v);const b=launch(s);map(b);assertDone(b);assert.equal(saved(b).length,1)
});
test('existing valid historical marks stay intact; unreadable event log does not invent circuit completion',()=>{
 const s=new Map([['units4marks','{"0":1}'],['sprout4_log','{bad']]),v=launch(s);map(v);assert.match(v.zone().querySelector('[data-k="3"]').textContent,/紀錄待確認/);assert.match(v.zone().querySelector('[data-k="0"]').textContent,/已完成/);assert.equal(s.get('sprout4_log'),'{bad');assert.equal(oldMarks(v),'{"0":1}')
});
test('other nine units, all 27 original answers, topic/3-star credit and legacy marks unchanged; generic menu',()=>{
 const s=new Map([['units4marks','{"3":1}']]),v=launch(s);
 const keys={0:[1,0,2],1:[2,0,1],2:[1,0,2],4:[1,2,0],5:[2,0,1],6:[0,1,2],7:[1,2,0],8:[2,0,1],9:[0,1,2]};
 for(const [id,answers] of Object.entries(keys)){map(v);unit(v,id);for(const k of answers){v.zone().querySelectorAll('.answers button')[k].click();assert.match(v.zone().textContent,/答對了|這關完成/);next(v)}v.click('#back4')}
 assert.equal(saved(v).length,9);assert(saved(v).every(r=>r.id===2&&r.stars===3&&r.topic));assert.equal(Object.keys(JSON.parse(oldMarks(v))).length,10);assert.equal(JSON.parse(oldMarks(v))[3],1)
});
test('numeric weekly lesson route still opens correct specific unit, generic weekly electrical challenge unchanged',()=>{
 const v=launch(new Map(),{date:'2026-12-27T15:59:00Z'});v.set('campus','正濱國小');v.button('button','電路挑戰 ›',v.get('#lessonsNow'));assert.match(v.zone().textContent,/電池與燈泡/);
 for(const a of ['形成完整通路','熄滅','另一顆仍能亮']){v.button('#choices4 button',a,v.zone());assert.match(v.get('#msg4').textContent,/答對了/);v.click('#step4')}
 assert.equal(saved(v).length,1);v.click('#back4');v.context.open4(2,4);assert.match(v.zone().textContent,/白天和夜晚的天空/);assert(!has(v,'[data-circuit-state]'));
});
test('P2-13 historical marks and old unversioned exact-topic legacy/event records never imply new circuit completion, preserve old bytes and stars',()=>{
 const raw=' '+JSON.stringify([historical])+' ',event='sprout4_log_event_v1.old',eventRaw=' '+JSON.stringify(historical)+' ';
 for(const [entries,oldStars] of [[[['units4marks','{"3":1}']],0],[[['sprout4_log',raw]],3],[[[event,eventRaw]],3],[[['units4marks','{"3":1}'],['sprout4_log',raw],[event,eventRaw]],6]]){
  const s=new Map(entries),v=launch(s);map(v);assertHistorical(v);assert.match(v.get('#score').textContent,new RegExp('⭐ '+oldStars+'$'));assert.deepEqual([...s].filter(([k])=>isLogKey(k)||k==='units4marks'),entries);
  unit(v,3);first(v,1);v.back();map(v);assertHistorical(v);assert.deepEqual([...s].filter(([k])=>isLogKey(k)||k==='units4marks'),entries);
  unit(v,3);first(v,1);transfer(v);last(v);next(v);assert.equal(saved(v).filter(r=>r.circuitMission===marker).length,1);
  v.click('#back4');assert.match(v.get('#badge').textContent,new RegExp('⭐ '+(oldStars+3)+'　'));map(v);assertDone(v);
  for(const [k,value] of entries)assert.equal(s.get(k),value);const r=launch(s);map(r);assertDone(r);assert.equal(saved(r).length,oldStars/3+1);
 }
});
test('P2-13 historic mark plus unreadable log reports uncertain rather than new completion; no data overwritten',()=>{
 const s=new Map([['units4marks','{"3":1}'],['sprout4_log','{bad']]),v=launch(s);map(v);
 assert.match(circuitLabel(v),/舊練習有紀錄.*互動紀錄待確認/);assert.doesNotMatch(circuitLabel(v),/已完成/);assert.equal(oldMarks(v),'{"3":1}');assert.equal(s.get('sprout4_log'),'{bad');
});
test('P2-13 legacy mark and historic earned credit persist on failed save, retry only once confirms interactive marker',()=>{
 const raw=' '+JSON.stringify([historical])+' ',s=new Map([['units4marks','{"3":1}'],['sprout4_log',raw]]),o={denyLog:true},v=launch(s,o);
 complete(v);assert.match(v.zone().textContent,/尚未儲存/);v.click('#back4');map(v);assertHistorical(v);assert.equal(saved(v).length,1);
 v.back();o.denyLog=false;v.click('#homeSaveRetry4');map(v);assertDone(v);assert.equal(saved(v).length,2);assert.equal(saved(v).at(-1).circuitMission,marker);
 assert.equal(s.get('sprout4_log'),raw);assert.equal(oldMarks(v),'{"3":1}');v.back();assert(v.get('#homeSaveRetry4').hidden);assert.equal(saved(v).length,2);
});
test('P2-13 numeric route, confirmed marker and unchanged generic challenge',()=>{
 const v=launch();v.context.open4(2,3);first(v,1);transfer(v);last(v);next(v);assert.equal(saved(v)[0].circuitMission,marker);v.click('#back4');map(v);assertDone(v);
});
if(process.argv[3])test('P2-13 new circuit event alone is accepted by exact previous candidate, no increased quarantine risk',()=>{
 const s=new Map([['sprout4_log',JSON.stringify([historical])]]),v=launch(s);complete(v);assert.equal(saved(v).at(-1).circuitMission,marker);
 const original=[...s],previous=session(process.argv[3],s);assert.match(previous.get('#badge').textContent,/⭐ 6　/);assert(previous.get('#homeSave4').hidden);assert.deepEqual([...s],original);
});
if(process.argv[4])test('P1 release guard: new app with previous natural module stops before the circuit and preserves records',()=>{
 const s=new Map([['units4marks','{"3":1}']]),v=session(base,s,.05,{scriptDirs:{'g4units.js':process.argv[4]}}),original=[...s];
 direct(v);assert.match(v.zone().textContent,/版本更新中.*沒有待存紀錄.*重新整理/);assert(!has(v,'[data-circuit-state]'));assert.deepEqual([...s],original);
 v.click('[data-build-refresh]',v.zone());assert.equal(v.reloads(),1);
});
if(process.argv[4])test('P1 release guard: previous app with new natural module stops before storage or mission work',()=>{
 const s=new Map([['units4marks','{"3":1}']]),v=session(process.argv[4],s,.05,{scriptDirs:{'g4units.js':base}}),original=[...s];
 direct(v);assert.match(v.zone().textContent,/版本更新中.*重新整理頁面.*尚未寫入學習紀錄/);assert(!has(v,'[data-circuit-state]'));assert.deepEqual([...s],original);
 v.click('[data-build-refresh]',v.zone());assert.equal(v.reloads(),1);
});
if(process.argv[4])test('P1 release guard: mixed natural module does not block English notebook, restaurant, or math',()=>{
 const v=session(base,new Map(),.05,{scriptDirs:{'g4units.js':process.argv[4]}});
 v.click('[data-notebook-entry]');assert.match(v.zone().textContent,/教室小幫手/);v.back();v.open(1);assert.match(v.get('#where').textContent,/野餐小餐車/);v.back();v.open(4);assert.match(v.zone().textContent,/數學森林/);
});
if(process.argv[5])test('P1 English release guard: new app with old English module shows recoverable update state instead of throwing or leaving an empty zone',()=>{
 const s=new Map([['sprout4_log','[]']]),v=session(base,s,.05,{scriptDirs:{'g4engunits.js':process.argv[5]}}),original=[...s];
 v.click('[data-notebook-entry]');assert.match(v.zone().textContent,/版本更新中.*沒有待存紀錄.*重新整理/);assert(v.zone().textContent.trim().length>20);assert.deepEqual([...s],original);
 v.click('[data-build-refresh]',v.zone());assert.equal(v.reloads(),1);v.back();assert.equal(v.get('#hub').hidden,false);
});
if(process.argv[5])test('P1-R01 pending mission blocks mixed-asset reload until confirmed save succeeds',()=>{
 const s=new Map(),o={denyLog:true,scriptDirs:{'g4engunits.js':process.argv[5]}},v=launch(s,o);complete(v);assert.match(v.zone().textContent,/尚未儲存/);v.click('#back4');v.click('[data-notebook-entry]');
 assert.match(v.zone().textContent,/尚未確認儲存.*不可重新整理/);assert(v.zone().querySelector('[data-build-save]'));assert(!v.zone().querySelector('[data-build-refresh]'));v.click('[data-build-save]',v.zone());assert(!v.zone().querySelector('[data-build-refresh]'));assert.equal(v.reloads(),0);
 o.denyLog=false;v.click('[data-build-save]',v.zone());assert(v.zone().querySelector('[data-build-refresh]'));assert.equal(logEntries(s).length,1);assert.equal(logEntries(s)[0].circuitMission,marker);v.click('[data-build-refresh]',v.zone());assert.equal(v.reloads(),1);
});
if(process.argv[5])test('P1-R03 normal English map with old or missing module uses recoverable guard, not fallback or blank page',()=>{
 for(const opts of [{scriptDirs:{'g4engunits.js':process.argv[5]}},{skipScripts:['g4engunits.js']}]){const v=launch(new Map(),opts);v.open(3);assert.match(v.zone().textContent,/版本更新中/);assert(v.zone().querySelector('[data-build-back]'));assert(v.zone().textContent.trim().length>20);v.click('[data-build-back]',v.zone());assert.equal(v.get('#hub').hidden,false)}
});
if(process.argv[4])test('P1-R03 new English module self-guards direct notebook when an exact previous app calls it',()=>{
 const v=session(process.argv[4],new Map(),.05,{scriptDirs:{'g4engunits.js':base}});v.click('[data-notebook-entry]');assert.match(v.zone().textContent,/版本更新中.*不直接重新整理/);assert(!v.zone().querySelector('[data-note-act="listen"]'));assert(!v.zone().querySelector('[data-build-refresh]'));v.click('[data-build-back]',v.zone());assert.equal(v.get('#hub').hidden,false);
});
test('P1 release guard: matching app and natural module publish the same marker and versioned asset pair',()=>{
 const v=launch(),raw=fs.readFileSync(base+'/index.html','utf8');assert.equal(v.context.sproutAppBuild4,v.context.sproutUnitsBuild4);assert.equal(v.context.sproutAppBuild4,v.context.sproutEngUnitsBuild4);assert.match(v.context.sproutAppBuild4,/^sprout4-/);assert.match(raw,/g4units\.js\?v=7/);assert.match(raw,/g4engunits\.js\?v=7/);assert.match(raw,/plus\.js\?v=11/);assert.match(raw,/app\.js\?v=21/);direct(v);state(v,'predict');
});
console.log('Circuit mission:',pass+' PASS / '+fail+' FAIL (VM DOM/storage, not device/browser)');
