/* P1-06: Site v5 classroom listening and stable review. Simulated DOM/storage, not a browser/device. */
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
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){if(opts.denyMathReadList)throw Error("read denied");return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>{access.push(["remove",k]);if(opts.denyMathRemove&&k.startsWith("g4Math.wrong.v1."))throw Error("remove denied");storage.delete(k)},getItem:k=>{access.push(['get',k]);if(opts.denyNotebookRead&&k.startsWith('g4English.notebook.v1.')||opts.denyMathRead&&k.startsWith('g4Math.wrong.v1.')||opts.denyReadEvent&&k.startsWith('sprout4_log_event_v1.')||opts.denyReadLog&&k==='sprout4_log')throw Error('read denied');return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyMathWrite&&k.startsWith('g4Math.wrong.v1.')||opts.denyAll||opts.denyCampus&&k==='sprout4_kl4campus'||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k.startsWith('g4English.notebook.v1.'))throw Error('denied');if(isLogKey(k)&&opts.beforeLogSet)opts.beforeLogSet();storage.set(k,v);if(k.startsWith('g4English.notebook.v1.')&&opts.afterNotebookSet)opts.afterNotebookSet(k);if(isLogKey(k)&&opts.afterLogSet)opts.afterLogSet(k)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
 if(!opts.noCrypto)context.crypto=require('node:crypto').webcrypto;context.window=context;context.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 let active=null;
 context.speechSynthesis={cancel(){const old=active;active=null;if(opts.syncCancel&&old)old.onerror?.({error:'canceled'})},getVoices(){return[]},speak(u){if(opts.speakThrows)throw Error('unavailable');events.push(u);active=u}};
 if(opts.noSpeech){delete context.speechSynthesis;delete context.SpeechSynthesisUtterance}
 vm.runInContext('Math.random=()=>'+random,context)
 for(const name of ['phrases.js','g4science.js','g4english.js','g4units.js','g4engunits.js','g4math.js','g4more.js','plus.js','app.js',...(fs.existsSync(dir+'/keelu.js')?['keelu.js','school.js','agenda.js']:[])])vm.runInContext(fs.readFileSync(dir+'/'+name,'utf8'),context,{filename:name})
 const get=s=>doc.querySelector(s),zone=()=>get('#zone'),click=(s,scope=doc)=>{const e=scope.querySelector(s);assert(e,'missing '+s);e.click();return e},button=(s,name,scope=doc)=>{const btn=scope.querySelectorAll(s).find(x=>x.textContent.trim()===name);assert(btn,'missing '+name);btn.click();return btn}
 return {doc,storage,events,access,audios,active:()=>active,get,zone,click,button,context,
  setTime:t=>{clock=Date.parse(t)},
  tick:t=>{clock=Date.parse(t);const due=[...timers].filter(([,x])=>x.due<=clock);for(const [id,x] of due){if(timers.delete(id))x.fn()}},
  due:()=>[...timers.values()].map(x=>x.due),
  resume:(type='visibilitychange',extra={})=>{emit(type==='visibilitychange'?documentEvents:windowEvents,type,extra)},
 set:(id,v)=>{let e=get('#'+id);e.value=String(v);e.onchange?.()},open:(id)=>click('[data-m="'+id+'"]',get('#hub')),back:()=>click('#home')};
}

let pass=0,fail=0;
function test(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;console.error('FAIL',name,e.stack);process.exitCode=1}}
const old='g4English.notebook.v1.lastResult',prefix='g4English.notebook.v1.result.',openId='en-listen-open-notebook',closeId='en-listen-close-notebook';
const launch=(s=new Map(),o={})=>session(base,s,.05,o),entry=v=>v.click('[data-notebook-entry]'),act=(v,x)=>v.click('[data-note-act="'+x+'"]',v.zone()),pic=(v,n)=>v.click('[data-note-pic="'+n+'"]',v.zone()),latest=v=>v.events.at(-1),locked=v=>assert(v.zone().querySelectorAll('[data-note-pic]').every(b=>b.disabled)),answer=(v,n)=>{act(v,'listen');latest(v).onstart();latest(v).onend();pic(v,n);act(v,'next')},finish=v=>act(v,'finish'),records=v=>logEntries(v.storage),noCue=v=>assert.doesNotMatch(v.zone().textContent,/Open your notebook|Close your notebook/);
test('candidate opens first-screen notebook, old restaurant and eight-unit map retained',()=>{
 const raw=fs.readFileSync(base+'/index.html','utf8');assert(raw.includes('data-notebook-entry'));assert(raw.indexOf('data-notebook-entry')<raw.indexOf('<section id="kl">'));
 const v=launch();entry(v);assert.match(v.zone().textContent,/教室小幫手/);locked(v);noCue(v);v.back();v.open(1);assert.match(v.get('#where').textContent,/野餐小餐車/);v.back();v.open(3);assert.equal(v.zone().querySelectorAll('[data-unit]').length,8);
});
test('start then end required; the exact Open and Close prompts, picture transfer, explanations and two-star event',()=>{
 const v=launch();entry(v);locked(v);noCue(v);act(v,'listen');let u=latest(v);assert.equal(u.text,'Open your notebook.');assert.equal(u.lang,'en-US');u.onstart();locked(v);noCue(v);u.onend();noCue(v);pic(v,0);assert.match(v.zone().textContent,/Open your notebook.*打開你的筆記本/);assert.equal(records(v).length,0);act(v,'next');locked(v);noCue(v);act(v,'listen');u=latest(v);assert.equal(u.text,'Close your notebook.');u.onstart();u.onend();pic(v,1);assert.match(v.zone().textContent,/Close your notebook.*合上你的筆記本/);act(v,'next');assert.equal(records(v).length,0);finish(v);assert.equal(records(v).length,1);const r=records(v)[0];assert.equal(r.id,3);assert.equal(r.stars,2);assert.equal(r.mission,'classroom-notebook-v1');assert.deepEqual(r.listening,{total:2,independent:2,assisted:0,skipped:0});assert.match(v.zone().textContent,/學習紀錄已儲存/);assert(v.audios.every(x=>x.paused));const b=launch(v.storage);assert.match(b.get('#report').textContent,/今天完成 1 次任務/);
});
test('end without start, error, timeout, stale replay callbacks never unlock; current complete replay unlocks',()=>{
 const v=launch(new Map(),{syncCancel:true});entry(v);act(v,'listen');let u=latest(v);u.onend();locked(v);assert.match(v.zone().textContent,/播放未確認完整/);act(v,'listen');u=latest(v);u.onstart();act(v,'listen');let u2=latest(v);u.onend();u.onerror();locked(v);u2.onstart();u2.onerror();locked(v);act(v,'listen');u=latest(v);v.tick('2026-12-22T00:00:16+08:00');locked(v);u.onstart();u.onend();locked(v);act(v,'listen');u=latest(v);u.onstart();u.onend();assert(v.zone().querySelectorAll('[data-note-pic]').every(b=>!b.disabled));
});
test('wrong explanation needs correction, assisted no star, stable exact wrong survives reload and review clears without extra event',()=>{
 const v=launch();entry(v);act(v,'listen');latest(v).onstart();latest(v).onend();pic(v,1);assert.match(v.zone().textContent,/正確的是綠框圖片/);assert.equal(v.storage.get(prefix+openId),'"wrong"');assert(!v.zone().querySelector('[data-note-act="next"]'));pic(v,0);act(v,'next');answer(v,1);finish(v);assert.deepEqual(records(v)[0].listening,{total:2,independent:1,assisted:1,skipped:0});assert.equal(records(v)[0].stars,1);
 const b=launch(v.storage);entry(b);assert.match(b.zone().textContent,/已確認本機錯題：1 題/);act(b,'review');assert.match(b.zone().textContent,/錯題複習 · 1 \/ 1/);answer(b,0);assert.match(b.zone().textContent,/複習不另計星星/);finish(b);assert.equal(records(b).length,1);assert.equal(b.storage.get(prefix+openId),'"correct"');
});
test('no speech / synchronous throw: reading zero independent, skip incomplete; all skips known wrong preserved',()=>{
 for(const opts of [{noSpeech:true},{speakThrows:true}]){const s=new Map([[old,JSON.stringify({[openId]:'wrong'})]]),v=launch(s,opts);entry(v);act(v,'listen');locked(v);assert.match(v.zone().textContent,/播放未確認完整/);act(v,'read');assert.match(v.zone().textContent,/Open your notebook/);pic(v,0);act(v,'next');act(v,'skip');act(v,'next');finish(v);assert.deepEqual(records(v)[0].listening,{total:2,independent:0,assisted:1,skipped:1});assert.equal(records(v)[0].stars,0);assert.match(v.zone().textContent,/本次未完成任務/);assert.equal(s.get(old),JSON.stringify({[openId]:'wrong'}));assert.equal(s.has(prefix+openId),false)}
 const v=launch(new Map(),{noSpeech:true});entry(v);act(v,'skip');act(v,'next');act(v,'skip');act(v,'next');finish(v);v.click('#back4');assert.match(v.get('#report').textContent,/今天完成 0 次任務。未完成 1 次（全跳過 1 次）/);
});
test('exit while loading cancels utterance and timer; stale end does not unlock new session or create event',()=>{
 const v=launch(new Map(),{syncCancel:true});entry(v);act(v,'listen');const u=latest(v);u.onstart();assert.equal(v.active(),u);v.back();assert.equal(v.active(),null);assert(!v.due().includes(Date.parse('2026-12-22T00:00:15+08:00')));entry(v);u.onend();u.onerror();locked(v);assert.equal(records(v).length,0);
});
test('denied wrong write explicit pending, retry confirms, denied read not fake zero and no overwrite invalid data',()=>{
 const o={denyNotebook:true},v=launch(new Map(),o);entry(v);act(v,'listen');latest(v).onstart();latest(v).onend();pic(v,1);assert.match(v.zone().textContent,/尚未確認儲存/);assert(!v.storage.has(prefix+openId));o.denyNotebook=false;act(v,'retry');assert.equal(v.storage.get(prefix+openId),'"wrong"');v.back();assert.equal(records(v).length,0);
 const b=launch(v.storage,{denyNotebookRead:true});entry(b);assert.match(b.zone().textContent,/本機錯題數待確認/);assert(!b.zone().querySelector('[data-note-act="review"]'));
 const s=new Map([[prefix+openId,'{bad'],[old,'{bad']]),c=launch(s);entry(c);answer(c,0);assert.equal(s.get(prefix+openId),'{bad');assert.equal(s.get(old),'{bad');assert.match(c.zone().textContent,/待確認/);
});
test('wrong status and event write failures separate; retry from result exactly once',()=>{
 const o={denyNotebook:true,denyLog:true},v=launch(new Map(),o);entry(v);act(v,'listen');latest(v).onstart();latest(v).onend();pic(v,1);pic(v,0);act(v,'next');answer(v,1);finish(v);assert.match(v.zone().textContent,/次任務.*尚未儲存/);assert.match(v.zone().textContent,/教室指令.*尚未確認儲存/);o.denyNotebook=false;o.denyLog=false;v.click('#resultSaveRetry4');assert.equal(records(v).length,1);assert.match(v.zone().textContent,/學習紀錄已儲存/);assert.equal(v.storage.get(prefix+openId),'"wrong"');
});
test('exact two-question schema discriminator mandatory; malformed count, identity, stars, mission rejected on load',()=>{
 const r={id:3,topic:'test',stars:2,day:'2026/12/22',mission:'classroom-notebook-v1',listening:{total:2,independent:2,assisted:0,skipped:0}};
 for(const x of [{...r,mission:undefined},{...r,id:1},{...r,stars:3},{...r,mission:'unknown'},{...r,listening:undefined},{...r,listening:{...r.listening,total:3}}]){const raw=JSON.stringify([x]),s=new Map([['sprout4_log',raw]]),v=launch(s);assert.match(v.get('#report').textContent,/無法完整讀取/);assert.equal(s.get('sprout4_log'),raw)}
 const v=launch(new Map([['sprout4_log',JSON.stringify([r])]]));assert.match(v.get('#report').textContent,/今天完成 1 次任務/);
});
test('alternate picture order and different stable IDs across independent tabs; legacy bytes and no duplicate finish',()=>{
 const raw=JSON.stringify({[closeId]:'wrong'}),s=new Map([[old,raw]]);
 const a=session(base,s,.95),b=launch(s);entry(a);entry(b);
 assert.equal(a.zone().querySelectorAll('[data-note-pic]')[0].dataset.notePic,'1');
 act(a,'listen');latest(a).onstart();latest(a).onend();pic(a,1);assert.equal(s.get(prefix+openId),'"wrong"');
 answer(b,0);answer(b,1);assert.equal(s.get(prefix+closeId),'"correct"');assert.equal(s.get(prefix+openId),'"correct"');
 const end=b.zone().querySelector('[data-note-act="finish"]');end.click();end.click();assert.equal(records(b).length,1);assert.equal(s.get(old),raw);
 pic(a,0);act(a,'next');act(a,'skip');act(a,'next');finish(a);assert.equal(records(a).length,2);assert.equal(s.get(prefix+closeId),'"correct"');
});
// P2-14: delayed retries must not replace another tab's confirmed same-ID result.
const listenPick=(v,n)=>{act(v,'listen');latest(v).onstart();latest(v).onend();pic(v,n)}
const resultKey=prefix+openId, rawWrong='"wrong"', rawCorrect='"correct"';
const writes=(v,key)=>v.access.filter(([action,k])=>action==='set'&&k===key).length;
test('P2-14 A pending wrong, B confirms correct, home retry cannot overwrite and explains conflict',()=>{
 const legacy=JSON.stringify({[closeId]:'wrong'}),s=new Map([[old,legacy]]),o={denyNotebook:true},a=launch(s,o),b=launch(s);entry(a);entry(b);listenPick(a,1);assert(!s.has(resultKey));answer(b,0);assert.equal(s.get(resultKey),rawCorrect);
 a.back();o.denyNotebook=false;const n=writes(a,resultKey);a.click('#homeSaveRetry4');assert.equal(s.get(resultKey),rawCorrect);assert.equal(writes(a,resultKey),n);assert.match(a.get('#homeSaveText4').textContent,/衝突/);assert.equal(s.get(old),legacy);
 entry(a);assert.match(a.zone().textContent,/衝突/);listenPick(a,1);assert.equal(s.get(resultKey),rawWrong);assert.doesNotMatch(a.zone().textContent,/衝突|尚未確認儲存/);
});
test('P2-14 A pending correct, B confirms wrong; in-task retry protects B then fresh independent answer resolves',()=>{
 const s=new Map(),o={denyNotebook:true},a=launch(s,o),b=launch(s);entry(a);entry(b);listenPick(a,0);listenPick(b,1);assert.equal(s.get(resultKey),rawWrong);
 o.denyNotebook=false;const n=writes(a,resultKey);act(a,'retry');assert.equal(s.get(resultKey),rawWrong);assert.equal(writes(a,resultKey),n);assert.match(a.zone().textContent,/衝突/);
 a.back();entry(a);listenPick(a,0);assert.equal(s.get(resultKey),rawCorrect);assert.doesNotMatch(a.zone().textContent,/衝突|尚未確認儲存/);
});
test('P2-14 same-value intervening confirmation (ABA) is also protected, even if initial base matches',()=>{
 const s=new Map([[resultKey,rawCorrect]]),o={denyNotebook:true},a=launch(s,o),b=launch(s);entry(a);entry(b);listenPick(a,1);answer(b,0);o.denyNotebook=false;
 const n=writes(a,resultKey);act(a,'retry');assert.equal(s.get(resultKey),rawCorrect);assert.equal(writes(a,resultKey),n);assert.match(a.zone().textContent,/衝突/);
 // Conservative even without proof of newer write: a user can resolve by replaying instead of silently replacing the confirmed value.
 a.back();entry(a);listenPick(a,1);assert.equal(s.get(resultKey),rawWrong);
});
test('P2-14 delayed equal status becomes confirmed without a duplicate write',()=>{
 const s=new Map(),o={denyNotebook:true},a=launch(s,o),b=launch(s);entry(a);entry(b);listenPick(a,1);listenPick(b,1);o.denyNotebook=false;
 const n=writes(a,resultKey);act(a,'retry');assert.equal(s.get(resultKey),rawWrong);assert.equal(writes(a,resultKey),n);assert.doesNotMatch(a.zone().textContent,/衝突|尚未確認儲存/);
});
test('P2-14 denied initial read never blindly overwrites later confirmed opposite, independent ID can still save',()=>{
 const s=new Map(),o={denyNotebookRead:true},a=launch(s,o),b=launch(s);entry(a);entry(b);listenPick(a,1);assert(!s.has(resultKey));answer(b,0);
 o.denyNotebookRead=false;act(a,'retry');assert.equal(s.get(resultKey),rawCorrect);assert.match(a.zone().textContent,/衝突/);pic(a,0);act(a,'next');answer(a,1);assert.equal(s.get(prefix+closeId),rawCorrect);assert.equal(s.get(resultKey),rawCorrect);assert.match(a.zone().textContent,/衝突/);
 finish(a);a.click('#resultSaveRetry4');assert.equal(s.get(resultKey),rawCorrect);
});
test('P2-14 a conflict remains pending if the conflicting key disappears; explicit new response may save',()=>{
 const s=new Map([[resultKey,rawCorrect]]),o={denyNotebook:true},a=launch(s,o);entry(a);listenPick(a,1);o.denyNotebook=false;act(a,'retry');assert.match(a.zone().textContent,/衝突/);
 // Synthetic external removal: never revive the previously conflicted attempt automatically.
 s.delete(resultKey);act(a,'retry');assert(!s.has(resultKey));assert.match(a.zone().textContent,/衝突/);
 a.back();entry(a);listenPick(a,1);assert.equal(s.get(resultKey),rawWrong);assert.doesNotMatch(a.zone().textContent,/衝突|尚未確認儲存/);
});
test('P2-14 write succeeds but readback temporarily denied; equal confirmed status clears without another write',()=>{
 const s=new Map(),o={afterNotebookSet:()=>{o.denyNotebookRead=true}},a=launch(s,o);entry(a);listenPick(a,1);assert.equal(s.get(resultKey),rawWrong);assert.match(a.zone().textContent,/尚未確認儲存/);
 o.denyNotebookRead=false;const n=writes(a,resultKey);act(a,'retry');assert.equal(writes(a,resultKey),n);assert.doesNotMatch(a.zone().textContent,/衝突|尚未確認儲存/);
});
test('P2-14 observed earlier confirmed key removed before retry is not revived automatically',()=>{
 const s=new Map([[resultKey,rawCorrect]]),o={denyNotebook:true},a=launch(s,o);entry(a);listenPick(a,1);s.delete(resultKey);o.denyNotebook=false;act(a,'retry');assert(!s.has(resultKey));assert.match(a.zone().textContent,/衝突/);
});
console.log('Notebook:',pass+' PASS / '+fail+' FAIL (VM DOM/storage/speech, not hardware)');
