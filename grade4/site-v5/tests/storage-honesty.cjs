/* P1-07/S09: storage-denial honesty and retry. Simulated DOM/storage, not a browser/device. */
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
 const events=[],access=[],audios=[],timers=new Map(),windowEvents=new Map(),documentEvents=new Map();let nextTimer=1;let clock=Date.parse(opts.date||'2026-12-22T00:00:00+08:00');class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}}
 const listen=(map,name,fn)=>{if(!map.has(name))map.set(name,[]);map.get(name).push(fn)}
 const emit=(map,name,extra)=>{for(const fn of map.get(name)||[])fn({type:name,...extra})}
 const context=vm.createContext({
  setTimeout:(fn,ms)=>{const id=nextTimer++;timers.set(id,{fn,due:clock+ms});return id},
  clearTimeout:id=>timers.delete(id),
  addEventListener:(name,fn)=>listen(windowEvents,name,fn),
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>storage.delete(k),getItem:k=>{access.push(['get',k]);if(opts.denyReadEvent&&k.startsWith('sprout4_log_event_v1.')||opts.denyReadLog&&k==='sprout4_log')throw Error('read denied');return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyAll||opts.denyCampus&&k==='sprout4_kl4campus'||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');if(isLogKey(k)&&opts.beforeLogSet)opts.beforeLogSet();storage.set(k,v);if(isLogKey(k)&&opts.afterLogSet)opts.afterLogSet(k)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
 if(!opts.noCrypto)context.crypto=require('node:crypto').webcrypto;context.window=context;context.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 let active=null;
 context.speechSynthesis={cancel(){const old=active;active=null;if(opts.syncCancel&&old)old.onerror?.({error:'canceled'})},getVoices(){return[]},speak(u){if(opts.speakThrows)throw Error('unavailable');events.push(u);active=u}};
 if(opts.noSpeech){delete context.speechSynthesis;delete context.SpeechSynthesisUtterance}
 vm.runInContext('Math.random=()=>'+random,context)
 for(const name of ['phrases.js','g4science.js','g4english.js','g4units.js','g4engunits.js','g4math.js','g4more.js','plus.js','app.js',...(fs.existsSync(dir+'/keelu.js')?['keelu.js','school.js','agenda.js']:[])])vm.runInContext(fs.readFileSync(dir+'/'+name,'utf8'),context,{filename:name})
 const get=s=>doc.querySelector(s),zone=()=>get('#zone'),click=(s,scope=doc)=>{const e=scope.querySelector(s);assert(e,'missing '+s);e.click();return e},button=(s,name,scope=doc)=>{const btn=scope.querySelectorAll(s).find(x=>x.textContent.trim()===name);assert(btn,'missing '+name);btn.click();return btn}
 return {doc,storage,events,access,audios,get,zone,click,button,context,
  setTime:t=>{clock=Date.parse(t)},
  tick:t=>{clock=Date.parse(t);const due=[...timers].filter(([,x])=>x.due<=clock);for(const [id,x] of due){if(timers.delete(id))x.fn()}},
  due:()=>[...timers.values()].map(x=>x.due),
  resume:(type='visibilitychange',extra={})=>{emit(type==='visibilitychange'?documentEvents:windowEvents,type,extra)},
 set:(id,v)=>{let e=get('#'+id);e.value=String(v);e.onchange?.()},open:(id)=>click('[data-m="'+id+'"]',get('#hub')),back:()=>click('#home')};
}


const before='2026-12-27T15:59:59.999Z',after='2026-12-27T16:00:00.000Z';
const logKey='sprout4_log',schoolKey='sprout4_kl4campus';
const build=(store=new Map(),options={})=>{options.date??=before;return session(base,store,.05,options)};
const list=logEntries
const choose=(v,a)=>v.button('#choices4 button',a,v.zone()),next=v=>v.click('#step4');
const natural=v=>{v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));for(const a of ['橡皮筋振動','琴弦的聲音停了','空氣傳遞振動']){choose(v,a);next(v)}};
const math=v=>{v.button('button','數學加練 ›',v.get('#lessonsNow'));for(const a of ['11/8','1 又 3/8','5/8']){choose(v,a);next(v)}};
const back=v=>v.click('#back4'),count=(v,n)=>assert.match(v.get('#report').textContent,new RegExp('今天完成 '+n+' 次任務'))
const logWrites=v=>v.access.filter(a=>a[0]==='set'&&isLogKey(a[1]))
const school=v=>v.get('#campus').value,query=n=>'?school='+encodeURIComponent(n)
let pass=0,fail=0;
function test(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;console.error('FAIL',name,e.message);process.exitCode=1}}
test('P1-07 denied activity save: result has earned stars but saved score stays zero; retry once and reopen',()=>{
 const store=new Map(),opts={denyLog:true},v=build(store,opts);natural(v);assert.equal(list(store).length,0);assert.match(v.get('#score').textContent,/⭐ 0/);assert.match(v.get('#resultSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);assert.match(v.get('#resultSaveText4').textContent,/重開可能遺失/);
 v.click('#resultSaveRetry4');assert.equal(list(store).length,0);assert.match(v.get('#resultSaveText4').textContent,/尚未儲存/);
 opts.denyLog=false;v.click('#resultSaveRetry4');assert.equal(list(store).length,1);assert.equal(list(store)[0].stars,3);assert.match(v.get('#resultSaveText4').textContent,/已儲存/);assert(v.get('#resultSaveRetry4').hidden);assert.match(v.get('#score').textContent,/⭐ 3/);
 const writes=logWrites(v).length;v.get('#resultSaveRetry4').onclick();assert.equal(logWrites(v).length,writes);assert.equal(list(store).length,1);back(v);count(v,1);assert(v.get('#homeSave4').hidden);const b=build(store);count(b,1);assert.match(b.get('#badge').textContent,/⭐ 3/)
});
test('two failed saves with existing log preserve old bytes, pending remains visible on home, retry saved original two dates',()=>{
 const old={id:2,topic:'舊自然',stars:1,day:'2026/12/26'},store=new Map([[logKey,JSON.stringify([old])]]),opts={denyLog:true},v=build(store,opts);
 natural(v);back(v);count(v,0);assert.match(v.get('#badge').textContent,/⭐ 1/);assert.match(v.get('#homeSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);
 v.tick(after);v.set('weekday',17);math(v);back(v);count(v,0);assert.match(v.get('#homeSaveText4').textContent,/2 次任務、6 顆星尚未儲存/);assert.deepEqual(list(store),[old]);
 opts.denyLog=false;v.click('#homeSaveRetry4');assert.deepEqual(list(store).map(r=>r.day),['2026/12/26','2026/12/27','2026/12/28']);assert.deepEqual(list(store)[0],old);count(v,1);assert.match(v.get('#badge').textContent,/⭐ 7/);assert(v.get('#homeSave4').hidden);assert.equal(v.due().length,1)
});
test('pending retry reads fresh log and preserves a completed task from another already-open page (sequential, not atomic)',()=>{
 const store=new Map(),opts={denyLog:true},a=build(store,opts),b=build(store);
 natural(a);back(a);math(b);back(b);assert.equal(list(store).length,1);assert.equal(list(store)[0].id,4);
 opts.denyLog=false;a.click('#homeSaveRetry4');assert.deepEqual(list(store).map(r=>r.id).sort(),[2,4]);count(a,2);assert.match(a.get('#badge').textContent,/⭐ 6/);const c=build(store);count(c,2)
});
test('two already-open pages success in sequence preserves both records',()=>{
 const store=new Map(),a=build(store),b=build(store);natural(a);back(a);math(b);back(b);assert.deepEqual(list(store).map(r=>r.id).sort(),[2,4]);count(b,2);assert.match(b.get('#badge').textContent,/⭐ 6/)
});
test('failed log read is not empty: prior bytes unchanged and no write; retry after recovery',()=>{
 const old={id:2,topic:'舊題',stars:3,day:'2026/12/26'},store=new Map([[logKey,JSON.stringify([old])]]),opts={denyReadLog:true},v=build(store,opts);
 assert.match(v.get('#badge').textContent,/紀錄待讀取/);assert.match(v.get('#homeSaveText4').textContent,/無法讀取/);natural(v);assert.deepEqual(list(store),[old]);assert.equal(logWrites(v).length,0);assert.match(v.get('#resultSaveText4').textContent,/無法讀取.*尚未儲存/);
 opts.denyReadLog=false;v.click('#resultSaveRetry4');assert.equal(list(store).length,2);assert.deepEqual(list(store)[0],old);assert.match(v.get('#score').textContent,/⭐ 6/)
});
test('malformed original data remains untouched even after retry',()=>{
 for(const raw of ['broken JSON','{}','[null]']){
  const store=new Map([[logKey,raw]]),v=build(store);natural(v);v.click('#resultSaveRetry4');assert.equal(store.get(logKey),raw);assert.equal(logWrites(v).length,0);assert.match(v.get('#resultSaveText4').textContent,/未覆寫原資料/)
 }
});
test('zero star all-skip listening still has a pending activity and can be retried without fake completion',()=>{
 const store=new Map(),opts={denyLog:true,noSpeech:true},v=build(store,opts);v.button('button','玩具聽力 ›',v.get('#lessonsNow'));for(let i=0;i<3;i++){v.click('#skip4');next(v)}
 assert.match(v.get('#result4').textContent,/全部跳過，未完成/);assert.match(v.get('#resultSaveText4').textContent,/1 次任務、0 顆星尚未儲存/);opts.denyLog=false;v.click('#resultSaveRetry4');assert.deepEqual(list(store)[0].listening,{total:3,independent:0,assisted:0,skipped:3});back(v);count(v,0);assert.match(v.get('#report').textContent,/全跳過 1 次/);assert.match(v.get('#badge').textContent,/⭐ 0/)
});
test('P1-S09 denied school save warns on same page, preserves old value; retry same page then reopen new week',()=>{
 const store=new Map([[schoolKey,JSON.stringify('隆聖國小')]]),opts={denyCampus:true,query:query('隆盛')},v=build(store,opts);
 v.set('weekday',4);v.set('campus','八堵國小');assert.equal(school(v),'八堵國小');assert.equal(v.get('#weekday').value,'17');assert.equal(JSON.parse(store.get(schoolKey)),'隆聖國小');assert.match(v.get('#campusSaveText4').textContent,/尚未儲存.*八堵國小.*重開可能恢復/);assert(!v.get('#campusSaveRetry4').hidden);assert.equal(v.get('#lessonsNow').querySelectorAll('button').length,0);
 const old=build(store,{date:after});assert.equal(school(old),'隆聖國小');opts.denyCampus=false;v.click('#campusSaveRetry4');assert.equal(JSON.parse(store.get(schoolKey)),'八堵國小');assert.match(v.get('#campusSaveText4').textContent,/已在此瀏覽器記住 八堵國小/);assert(v.get('#campusSaveRetry4').hidden);
 const b=build(store,{date:after,query:query('隆盛')});assert.equal(school(b),'八堵國小');assert.equal(b.get('#weekday').value,'18');assert.equal(b.get('#lessonsNow').querySelectorAll('button').length,0)
});
test('first-open unsaved default, explicit retry stores latest choice after two denied selections, no previous school bleed',()=>{
 const store=new Map(),opts={denyCampus:true,query:query('隆盛')},v=build(store,opts);assert(!store.has(schoolKey));assert.match(v.get('#campusSaveText4').textContent,/尚未確認儲存/);assert(!v.get('#campusSaveRetry4').hidden);
 v.click('#campusSaveRetry4');assert.match(v.get('#campusSaveText4').textContent,/尚未儲存/);v.set('campus','八堵國小');v.set('campus','八斗國小');assert.match(v.get('#campusSaveText4').textContent,/八斗國小/);assert(!store.has(schoolKey));
 opts.denyCampus=false;v.click('#campusSaveRetry4');assert.equal(JSON.parse(store.get(schoolKey)),'八斗國小');const b=build(store,{query:query('隆盛')});assert.equal(school(b),'八斗國小')
});
test('P1-08: simultaneous interleaving preserves both independently saved records',()=>{
 const store=new Map(),opts={},a=build(store,opts),b=build(store);
 opts.beforeLogSet=()=>{delete opts.beforeLogSet;math(b);assert.deepEqual(list(store).map(r=>r.id),[4])}
 natural(a);assert.deepEqual(list(store).map(r=>r.id).sort(),[2,4]);
 assert.match(a.get('#resultSaveText4').textContent,/已儲存/);assert.match(b.get('#resultSaveText4').textContent,/已儲存/);assert.equal([...store.keys()].filter(k=>k.startsWith('sprout4_log_event_v1.')).length,2);assert(!store.has(logKey));const c=build(store);count(c,2);assert.match(c.get('#badge').textContent,/⭐ 6/)
});
test('same instant and identical task payload in two tabs is two unique attempts; legacy bytes untouched',()=>{
 const old='[ { "id":2,"topic":"舊題","stars":1,"day":"2026/12/26" } ]',store=new Map([[logKey,old]]),a=build(store),b=build(store);
 natural(a);natural(b);const entries=[...store].filter(([k])=>k.startsWith('sprout4_log_event_v1.'));assert.equal(entries.length,2);assert.equal(entries[0][1],entries[1][1]);assert.equal(store.get(logKey),old);const c=build(store);count(c,2);assert.match(c.get('#badge').textContent,/⭐ 7/);
 assert.equal(logWrites(a).filter(x=>x[1]===logKey).length,0);assert.equal(logWrites(b).filter(x=>x[1]===logKey).length,0)
});
test('write succeeds but readback fails; same event reconciled without duplicate on retry',()=>{
 const store=new Map(),opts={},v=build(store,opts);opts.afterLogSet=()=>{opts.denyReadEvent=true;delete opts.afterLogSet};natural(v);
 assert.equal(list(store).length,1);assert.match(v.get('#resultSaveText4').textContent,/尚未儲存/);assert.match(v.get('#score').textContent,/紀錄待讀取/);
 opts.denyReadEvent=false;const n=logWrites(v).length;v.click('#resultSaveRetry4');assert.equal(logWrites(v).length,n);assert.equal(list(store).length,1);assert.match(v.get('#resultSaveText4').textContent,/已儲存/);back(v);count(v,1)
});
test('partial multi-pending flush keeps only unsuccessful second pending and original order',()=>{
 const store=new Map(),opts={denyLog:true},v=build(store,opts);natural(v);back(v);math(v);back(v);
 opts.denyLog=false;let attempts=0;opts.beforeLogSet=()=>{if(++attempts===2)throw Error('second write fails')};v.click('#homeSaveRetry4');assert.equal(list(store).length,1);count(v,1);assert.match(v.get('#homeSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);
 delete opts.beforeLogSet;v.click('#homeSaveRetry4');assert.deepEqual(list(store).map(x=>x.id),[2,4]);count(v,2);assert.match(v.get('#badge').textContent,/⭐ 6/)
});
test('no Web Crypto: pending honest, recover after capability returns',()=>{
 const store=new Map(),opts={noCrypto:true},v=build(store,opts);natural(v);assert.equal(list(store).length,0);assert.match(v.get('#resultSaveText4').textContent,/尚未儲存/);
 v.context.crypto=require('node:crypto').webcrypto;v.click('#resultSaveRetry4');assert.equal(list(store).length,1);assert.match(v.get('#resultSaveText4').textContent,/已儲存/)
});
test('malformed independent event fails read without touching any existing bytes',()=>{
 const key='sprout4_log_event_v1.bad',store=new Map([[key,'bad JSON']]),v=build(store);natural(v);assert.match(v.get('#resultSaveText4').textContent,/未覆寫原資料/);assert.equal(store.get(key),'bad JSON');assert.equal(logWrites(v).length,0)
});
test('S10: open home refreshes on focus/visibility/pageshow/storage or opening report, preserves old date and total',()=>{
 for(const type of ['focus','visibilitychange','pageshow','storage','report']){
  const store=new Map(),a=build(store),b=build(store);natural(b);const key=[...store.keys()].find(k=>k.startsWith('sprout4_log_event_v1.'));count(a,0);
  if(type==='report')a.click('#badge');else a.resume(type,{key});count(a,1);assert.match(a.get('#badge').textContent,/⭐ 3/);
  a.setTime(after);a.resume('focus');count(a,0);assert.match(a.get('#badge').textContent,/⭐ 3/);assert.equal(list(store)[0].day,'2026/12/27')
 }
});
test('S10: a refresh during open challenge does not replace current question or answer state',()=>{
 const store=new Map(),a=build(store),b=build(store);a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'橡皮筋振動');next(a);
 const screen=a.zone().textContent,root=a.zone().children[0];math(b);const key=[...store.keys()].find(k=>k.startsWith('sprout4_log_event_v1.'));a.resume('storage',{key});a.resume('focus');assert.equal(a.zone().children[0],root);assert.equal(a.zone().textContent,screen);assert.equal(a.get('#shell').hidden,false);
 for(const answer of ['琴弦的聲音停了','空氣傳遞振動']){choose(a,answer);next(a)}back(a);count(a,2);assert.match(a.get('#badge').textContent,/⭐ 6/)
});
test('S11: other tab switch refreshes remembered school, resets selected week, and removes stale tasks',()=>{
 for(const type of ['focus','visibilitychange','pageshow','storage']){
  const store=new Map([[schoolKey,JSON.stringify('隆聖國小')]]),a=build(store),b=build(store);a.set('weekday',5);b.set('campus','八堵國小');
  a.resume(type,{key:schoolKey});assert.equal(school(a),'八堵國小');assert.equal(a.get('#weekday').value,'17');assert.match(a.get('#campusSaveText4').textContent,/已在此瀏覽器記住 八堵國小/);assert.equal(a.get('#lessonsNow').querySelectorAll('button').length,0)
 }
});
test('S11: stale card click before storage event refreshes school instead of opening previous school lesson',()=>{
 const store=new Map([[schoolKey,JSON.stringify('隆聖國小')]]),a=build(store),b=build(store);const stale=a.get('#lessonsNow').querySelectorAll('button')[0];assert(stale);b.set('campus','八堵國小');stale.onclick();
 assert.equal(school(a),'八堵國小');assert.equal(a.get('#hub').hidden,false);assert.equal(a.get('#lessonsNow').querySelectorAll('button').length,0)
});
test('S11: locally failed explicit school choice remains visible when another tab saves a different school',()=>{
 const store=new Map([[schoolKey,JSON.stringify('隆聖國小')]]),opts={denyCampus:true},a=build(store,opts),b=build(store);a.set('campus','八斗國小');b.set('campus','八堵國小');a.resume('storage',{key:schoolKey});
 assert.equal(school(a),'八斗國小');assert.match(a.get('#campusSaveText4').textContent,/尚未儲存.*八斗國小.*目前已存學校：八堵國小/);opts.denyCampus=false;a.click('#campusSaveRetry4');assert.equal(JSON.parse(store.get(schoolKey)),'八斗國小');assert.match(a.get('#campusSaveText4').textContent,/已在此瀏覽器記住 八斗國小/);b.resume('focus');assert.equal(school(b),'八斗國小')
});
console.log('TOTAL',pass,'PASS',fail,'FAIL')
