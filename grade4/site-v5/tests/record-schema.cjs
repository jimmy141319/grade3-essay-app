/* P1-09: malformed learning records, legal historical records, and recovery. Simulated DOM/storage, not a browser/device. */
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
const day='2026/12/27',eventKey='sprout4_log_event_v1.synthetic',oldKey='sprout4_log_event_v1.valid';
const record=(extra={})=>({id:1,topic:'合成測試',stars:0,day,...extra});
const outcomes=(total,independent,assisted,skipped)=>({total,independent,assisted,skipped});
const variants=['legacy','event'];
function storageFor(rows,variant){
 return new Map(variant==='legacy'?[[logKey,' '+JSON.stringify(rows)+' ']]:rows.map((r,i)=>[eventKey+i,' '+JSON.stringify(r)+' ']));
}
const bytes=s=>[...s].filter(([k])=>isLogKey(k));
function expectHealthy(v,n,stars){count(v,n);assert.match(v.get('#badge').textContent,new RegExp('⭐ '+stars+'　'));assert(v.get('#homeSave4').hidden)}
function expectUnread(v,n=0){count(v,n);assert.match(v.get('#badge').textContent,/紀錄待讀取/);assert.match(v.get('#homeSaveText4').textContent,/未覆寫原資料/);assert.match(v.get('#report').textContent,/無法完整讀取/);assert.equal(v.get('#hub').hidden,false)}
function rejected(row,variant,tryTask=false){
 const store=storageFor([row],variant),original=bytes(store),v=build(store);
 expectUnread(v);assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
 if(tryTask){
  natural(v);assert.match(v.get('#resultSaveText4').textContent,/未覆寫原資料.*尚未儲存/);
  v.click('#resultSaveRetry4');assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
  back(v);expectUnread(v);assert.match(v.get('#homeSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);
 }
}
for(const variant of variants){
 test(variant+' historical valid zero to three stars for every subject, no listening required',()=>{
  const n=vm.runInContext('subjects.length',build().context);
  const rows=Array.from({length:n},(_,id)=>[0,1,2,3].map(stars=>({id,stars,day}))).flat();
  const store=storageFor(rows,variant),original=bytes(store),v=build(store);
  expectHealthy(v,n*4,n*6);assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
 });
 test(variant+' all legal restaurant/weekly outcome combinations including zero stars',()=>{
  const rows=[];
  for(const [id,total] of [[1,6],[3,3]])for(let i=0;i<=total;i++)for(let a=0;a<=total-i;a++)
   rows.push(record({id,stars:id===1?Math.floor(i/2):i,listening:outcomes(total,i,a,total-i-a)}));
  const store=storageFor(rows,variant),original=bytes(store),v=build(store);
  const complete=rows.filter(r=>r.listening.skipped===0).length;
  expectHealthy(v,complete,rows.reduce((sum,r)=>sum+r.stars,0));
  assert.match(v.get('#report').textContent,new RegExp('未完成 '+(rows.length-complete)+' 次（全跳過 2 次）'));
  assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
 });
 test(variant+' QA oversized stars: home stays usable, pending task preserved and no overwrite',()=>rejected(record({stars:2147483647}),variant,true));
 test(variant+' QA negative listening total and independent not counted, no overwrite',()=>rejected(record({listening:outcomes(-1,-1,0,0)}),variant,true));
 test(variant+' P2-13 exact marked circuit completion and unmarked historical credit both remain valid',()=>{
  const old=record({id:2,topic:'好玩的電路',stars:3}),marked={...old,circuitMission:'penguin-switch-v1'};
  const store=storageFor([old,marked],variant),original=bytes(store),v=build(store);
  expectHealthy(v,2,6);assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
 });
 test(variant+' P2-13 rejects invalid marker, subject, topic, stars or combination with listening/mission',()=>{
  const marked=record({id:2,topic:'好玩的電路',stars:3,circuitMission:'penguin-switch-v1'});
  for(const delta of [{circuitMission:null},{circuitMission:'penguin-switch-v2'},{circuitMission:{}},{id:0},{topic:'電路挑戰'},{stars:2},{listening:outcomes(3,3,0,0)},{mission:'classroom-notebook-v1'}])rejected({...marked,...delta},variant);
 });
 test(variant+' rejects illegal stars and malformed topic object',()=>{
  for(const stars of [-1,4,1.5,'3',null,Number.MAX_SAFE_INTEGER])rejected(record({stars}),variant);
  rejected(record({topic:{toString:null}}),variant);
 });
 test(variant+' accepts real calendar dates and rejects malformed or impossible dates without rewriting them',()=>{
  const valid=[record({id:0,stars:1,day:'2024/2/29'}),record({id:2,stars:1,day:'2026/12/27'})];
  const store=storageFor(valid,variant),original=bytes(store),v=build(store);
  expectHealthy(v,1,2);assert.deepEqual(bytes(store),original);assert.equal(logWrites(v).length,0);
  for(const day of ['2026/2/29','2026/2/30','2026/0/1','2026/13/1','2026/4/31','2026/02/3','2026/2/03','2026-2-3','2026/2/3x',''])rejected(record({day}),variant);
 });
 test(variant+' rejects invalid listening presence, integer counts, sums, task totals and star mismatch',()=>{
  for(const listening of [null,false,[],{},outcomes(0,0,0,0),outcomes(6,-1,7,0),outcomes(6,1.5,4.5,0),outcomes(6,'0',6,0),outcomes(6,0,0,5),outcomes(6,0,7,0),outcomes(7,0,7,0),outcomes(3,0,3,0),outcomes(6,null,6,0)])rejected(record({listening}),variant);
  rejected(record({id:3,listening:outcomes(6,0,6,0)}),variant);
  rejected(record({id:2,listening:outcomes(3,0,3,0)}),variant);
  rejected(record({stars:3,listening:outcomes(6,0,6,0)}),variant);
  rejected(record({id:3,stars:1,listening:outcomes(3,0,3,0)}),variant);
 });
}
test('new learning date stays canonical when locale formatting is padded',()=>{
 const v=build();
 vm.runInContext("Date.prototype.toLocaleDateString=()=> '2026/12/07'",v.context);
 natural(v);
 assert.equal(list(v.storage).length,1);
 assert.equal(list(v.storage)[0].day,'2026/12/27');
 assert.equal(logWrites(v).length,1);
 assert.doesNotMatch(v.get('#resultSaveText4').textContent,/尚未儲存|無法讀取/);
});
test('pending record whose exact bytes disagree is not rewritten or persisted',()=>{
 const v=build(),beforeWrites=logWrites(v).length;
 vm.runInContext("pending4.push({record:{id:0,topic:'合成位元組不符',stars:3,day:'2026/12/27'},value:JSON.stringify({id:0,topic:'合成位元組不符',stars:3,day:'2026/12/07'}),at:Date.now(),seq:++eventSequence4,key:null});flushLog4();saveStatus4('home')",v.context);
 assert.equal(logWrites(v).length,beforeWrites);
 assert.equal(list(v.storage).length,0);
 assert.match(v.get('#homeSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);
 assert.equal(v.get('#homeSaveRetry4').hidden,false);
});
test('formatter recovery saves queued tasks with each original Taipei completion day',()=>{
 const v=build();
 vm.runInContext("dayFormatter4.formatToParts=()=>{throw Error('synthetic formatter failure')}",v.context);
 natural(v);
 assert.equal(logWrites(v).length,0);assert.equal(list(v.storage).length,0);
 assert.match(v.get('#resultSaveText4').textContent,/1 次任務、3 顆星尚未儲存/);
 back(v);assert.equal(logWrites(v).length,0);
 v.button('button','數學加練 ›',v.get('#lessonsNow'));
 for(const a of ['11/8','1 又 3/8']){choose(v,a);next(v)}
 v.setTime(after);
 vm.runInContext("delete dayFormatter4.formatToParts",v.context);
 assert.equal(vm.runInContext("stamp(Date.parse('2026-12-27T15:59:59.999Z'))",v.context),'2026/12/27');
 choose(v,'5/8');next(v);
 const rows=list(v.storage).sort((a,b)=>a.id-b.id);
 assert.equal(logWrites(v).length,2);assert.equal(rows.length,2);
 assert.deepEqual(rows.map(r=>[r.id,r.day]),[[2,'2026/12/27'],[4,'2026/12/28']]);
 assert.doesNotMatch(v.get('#resultSaveText4').textContent,/尚未儲存|無法讀取/);
 assert.equal(vm.runInContext('pending4.length',v.context),0);
});
test('malformed event with valid legacy data fails closed, both pages retain last known records and recover independently',()=>{
 const historical=record({id:0,stars:2}),raw=' '+JSON.stringify([historical])+' ',store=new Map([[logKey,raw]]);
 const a=build(store),b=build(store);expectHealthy(a,1,2);expectHealthy(b,1,2);
 const invalid=JSON.stringify(record({listening:outcomes(-1,-1,0,0)}));store.set(eventKey,invalid);
 a.resume('storage',{key:eventKey});b.resume('focus');expectUnread(a,1);expectUnread(b,1);
 const c=build(store);expectUnread(c,0);
 natural(a);back(a);math(b);back(b);
 a.click('#homeSaveRetry4');b.click('#homeSaveRetry4');expectUnread(a,1);expectUnread(b,1);
 assert.equal(logWrites(a).length,0);assert.equal(logWrites(b).length,0);assert.deepEqual(bytes(store),[[logKey,raw],[eventKey,invalid]]);
 // Test-only removal of injected corrupt event; no production repair or deletion.
 store.delete(eventKey);
 a.click('#homeSaveRetry4');b.click('#homeSaveRetry4');a.resume('focus');
 expectHealthy(a,3,8);expectHealthy(b,3,8);assert.equal(store.get(logKey),raw);
 assert.equal(bytes(store).length,3);assert.deepEqual(list(store).map(r=>r.id).sort(),[0,2,4]);
 expectHealthy(build(store),3,8);
});
test('malformed legacy plus valid event: initial view is honest, neither raw record overwritten',()=>{
 const raw=' '+JSON.stringify([record({stars:2147483647})])+' ',valid=JSON.stringify(record({id:0,stars:2}));
 const store=new Map([[logKey,raw],[oldKey,valid]]),v=build(store);expectUnread(v);
 natural(v);v.click('#resultSaveRetry4');assert.deepEqual(bytes(store),[[logKey,raw],[oldKey,valid]]);assert.equal(logWrites(v).length,0);
 // Only test fixture provides a corrected original record.
 store.set(logKey,JSON.stringify([record({id:0,stars:1})]));v.click('#resultSaveRetry4');back(v);
 expectHealthy(v,3,6);assert.equal(store.get(oldKey),valid);assert.equal(bytes(store).length,3);
});
test('other-subject best score accepts only integers 1 to 3, keeps malformed raw values and never blanks the menu',()=>{
 const key='sprout_more_國語0';
 for(const raw of ['999999999','-1','2.5','not-a-number']){
  const store=new Map([[key,raw]]),v=build(store);
  v.open(5);
  assert.match(v.zone().textContent,/國語小偵探/);
  assert.match(v.zone().textContent,/等雨的傘/);
  assert.doesNotMatch(v.zone().textContent,/最佳紀錄/);
  assert.equal(store.get(key),raw);
 }
 const store=new Map([[key,'3']]),v=build(store);v.open(5);
 assert.match(v.zone().textContent,/最佳紀錄 ★★★/);
 assert.equal(store.get(key),'3');
});
console.log('TOTAL',pass,'PASS',fail,'FAIL');
