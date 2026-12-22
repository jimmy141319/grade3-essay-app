/* P1-02: dynamic math original wrong question persistence. Simulated DOM/storage, not a browser/device. */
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
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){if(opts.denyMathReadList)throw Error("read denied");return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>{access.push(["remove",k]);if(opts.denyMathRemove&&k.startsWith("g4Math.wrong.v1."))throw Error("remove denied");storage.delete(k)},getItem:k=>{access.push(['get',k]);if(opts.denyMathRead&&k.startsWith('g4Math.wrong.v1.')||opts.denyReadEvent&&k.startsWith('sprout4_log_event_v1.')||opts.denyReadLog&&k==='sprout4_log')throw Error('read denied');return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyMathWrite&&k.startsWith('g4Math.wrong.v1.')||opts.denyAll||opts.denyCampus&&k==='sprout4_kl4campus'||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');if(isLogKey(k)&&opts.beforeLogSet)opts.beforeLogSet();storage.set(k,v);if(isLogKey(k)&&opts.afterLogSet)opts.afterLogSet(k)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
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


let pass=0,fail=0;
function test(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;console.error('FAIL',name,e.message);process.exitCode=1}}
const prefix='g4Math.wrong.v1.',key=prefix+'fractions.0.2';
const entries=v=>[...v.storage].filter(([k])=>k.startsWith(prefix));
const launch=(s=new Map(),r=.05,o={})=>session(base,s,r,o);
const start=(v,u)=>{v.open(4);v.click('[data-math-unit="'+u+'"]',v.zone())};
const choose=(v,a)=>v.button('.answer button',String(a),v.zone()),next=v=>v.click('.go',v.zone());
const review=v=>v.click('[data-review]',v.zone()),menu=v=>v.click('.back',v.zone());
const options=v=>v.zone().querySelectorAll('.answer button').map(x=>x.textContent);
const snapshot=v=>({options:options(v),id:v.zone().querySelector('[data-question-id]').dataset.questionId,text:v.zone().querySelector('[data-question-id]').textContent,svg:v.zone().querySelector('.math4').innerHTML.match(/<svg style="display:block[\s\S]*?<\/svg>/)?.[0]});
const wrong=v=>choose(v,'5/6'),correct=v=>choose(v,'2/6');
test('P1-02 exact original prompt, ID, diagram and ordered choices across reload; assisted correct retains, independent correct removes, no reward',()=>{
 const s=new Map(),a=launch(s);start(a,'fractions');const original=snapshot(a);assert(original.svg);wrong(a);
 assert.equal(entries(a).length,1);const raw=s.get(key);assert(raw);const rec=JSON.parse(raw);assert.deepEqual(rec.params,[2]);assert.deepEqual(rec.order.slice().sort(),[0,1,2]);assert.deepEqual(rec.order.map(i=>['2/6','5/6','6/2'][i]),original.options);
 correct(a);assert.equal(s.get(key),raw);a.back();const b=launch(s,.95);b.open(4);assert.match(b.zone().textContent,/錯題複習（1）/);review(b);assert.deepEqual(snapshot(b),original);
 wrong(b);correct(b);next(b);assert.equal(s.get(key),raw);review(b);correct(b);next(b);
 assert.equal(entries(b).length,0);assert(b.zone().querySelector('[data-review]').disabled);assert.equal(logEntries(s).length,0);
});
test('immediate exit after first wrong retains exact question before task finish',()=>{
 const s=new Map(),a=launch(s);start(a,'fractions');const original=snapshot(a);wrong(a);a.back();const b=launch(s,.95);b.open(4);review(b);assert.deepEqual(snapshot(b),original);assert.equal(logEntries(s).length,0)
});
test('two pages with distinct generated IDs preserve distinct records and remove only independently corrected ID',()=>{
 const s=new Map(),a=launch(s),b=launch(s,.95);start(a,'fractions');start(b,'fractions');wrong(a);choose(b,'3/6');
 const second=prefix+'fractions.0.4',raw=s.get(second);assert(raw);assert.deepEqual(entries(a).map(([k])=>k).sort(),[key,second]);const c=launch(s,.6);c.open(4);review(c);correct(c);next(c);choose(c,'3/6');choose(c,'4/6');next(c);assert.deepEqual(entries(c),[[second,raw]]);assert.equal(logEntries(s).length,0)
});
test('legacy orderless valid candidate record readable, same numeric question, not overwritten by reviewing',()=>{
 const raw=JSON.stringify({unitId:'fractions',step:0,params:[2]}),s=new Map([[key,raw]]),v=launch(s,.95);v.open(4);review(v);assert.equal(snapshot(v).id,'fractions.0.2');assert.deepEqual(options(v).sort(),['2/6','5/6','6/2']);wrong(v);correct(v);assert.equal(s.get(key),raw)
});
test('invalid records including unsafe markup, mismatched key, parameter bounds/count and bad order retained without rendering',()=>{
 const raw=JSON.stringify({unitId:'fractions',step:0,params:[2],order:[0,0,1]});
 const garbage=[[key,raw],[prefix+'fractions.0.8',JSON.stringify({unitId:'fractions',step:0,params:[8]})],[prefix+'<img>',JSON.stringify({unitId:'<img>',step:0,params:[]})],[prefix+'fractions.0.3',JSON.stringify({unitId:'fractions',step:0,params:[2]})],[prefix+'fractions.0.2.3',JSON.stringify({unitId:'fractions',step:0,params:[2,3]})],[prefix+'bad','{broken'],['unrelated','keep']];
 const s=new Map(garbage),v=launch(s);v.open(4);assert(v.zone().querySelector('[data-review]').disabled);assert.match(v.zone().textContent,/6 筆錯題資料無法辨識/);assert(!v.zone().querySelector('img'));assert.deepEqual(garbage.map(([k])=>[k,s.get(k)]),garbage);v.click('[data-math-unit="fractions"]',v.zone());wrong(v);correct(v);assert.match(v.zone().textContent,/錯題紀錄未儲存/);assert.equal(s.get(key),raw);assert(!v.access.some(a=>['set','remove'].includes(a[0])&&a[1].startsWith(prefix)));
});
test('read denied: no false review count and no data change',()=>{
 const raw=JSON.stringify({unitId:'fractions',step:0,params:[2]}),s=new Map([[key,raw]]),o={denyMathRead:true},v=launch(s,.05,o);v.open(4);assert.match(v.zone().textContent,/無法讀取本機錯題/);assert(v.zone().querySelector('[data-review]').disabled);assert.equal(s.get(key),raw)
});
test('failed write followed by home navigation warns and retries without giving stars',()=>{
 const s=new Map(),o={denyMathWrite:true},v=launch(s,.05,o);start(v,'fractions');wrong(v);assert.match(v.zone().textContent,/錯題紀錄未儲存/);assert.equal(entries(v).length,0);v.back();assert.match(v.doc.textContent,/錯題紀錄未儲存/);o.denyMathWrite=false;v.click('#homeSaveRetry4');assert.equal(entries(v).length,1);assert.doesNotMatch(v.doc.textContent,/錯題紀錄未儲存/);assert.equal(logEntries(s).length,0)
});
test('failed wrong write and completed regular task: separate honest result, retry does not duplicate event',()=>{
 const s=new Map(),o={denyMathWrite:true},v=launch(s,.05,o);start(v,'fractions');wrong(v);correct(v);next(v);choose(v,'2/7');next(v);choose(v,'2/8');next(v);assert.match(v.zone().textContent,/數學錯題紀錄未儲存/);assert.match(v.zone().textContent,/星星與任務紀錄已儲存/);assert.equal(logEntries(s).length,1);assert.equal(logEntries(s)[0].stars,3);assert.equal(entries(v).length,0);o.denyMathWrite=false;v.click('#resultSaveRetry4');assert.equal(entries(v).length,1);assert.equal(logEntries(s).length,1);assert.doesNotMatch(v.zone().textContent,/錯題紀錄未儲存/)
});
test('failed removal remains explicitly pending, retry deletes only wrong key, no reward',()=>{
 const s=new Map([[key,JSON.stringify({unitId:'fractions',step:0,params:[2],order:[0,1,2]})]]),o={denyMathRemove:true},v=launch(s,.95,o);v.open(4);review(v);correct(v);assert.match(v.zone().textContent,/錯題移除尚未確認/);next(v);assert.match(v.zone().textContent,/錯題複習（1）/);assert(s.has(key));o.denyMathRemove=false;v.click('[data-math-retry]',v.zone());assert(!s.has(key));assert.doesNotMatch(v.zone().textContent,/錯題移除尚未確認/);assert.equal(logEntries(s).length,0)
});
test('transient wrong write retries on assisted correct and clears pending warning',()=>{
 const s=new Map(),o={denyMathWrite:true},v=launch(s,.05,o);start(v,'fractions');wrong(v);assert.match(v.zone().textContent,/錯題紀錄未儲存/);o.denyMathWrite=false;correct(v);assert.equal(entries(v).length,1);assert.doesNotMatch(v.zone().textContent,/錯題紀錄未儲存/)
});
for(const [r,cases] of [[.05,[['place-value',[20103,20103,20103]],['multiply-divide',[39,3,39]],['angles',['30°','90°','110°']],['fractions',['2/6','2/7','2/8']],['operations',[14,22,14]],['decimals',['1.34','1.34','1.34']],['perimeter-area',[18,20,24]],['equivalent-fractions',['2/6','2/8','2/10']]]],[.95,[['place-value',[80903,80903,80903]],['multiply-divide',[216,8,216]],['angles',['70°','90°','160°']],['fractions',['4/6','5/7','6/8']],['operations',[50,110,50]],['decimals',['2.65','2.65','2.65']],['perimeter-area',[24,22,32]],['equivalent-fractions',['4/6','6/8','8/10']]]]])test('8 units × 3 independently computed answers, original reward count, seed '+r,()=>{
 const v=launch(new Map(),r);for(const [unit,answers] of cases){start(v,unit);for(const a of answers){choose(v,a);assert.match(v.zone().textContent,/找到了/);next(v)}v.click('#back4')}
 const events=logEntries(v.storage);assert.equal(events.length,8);assert(events.every(e=>e.stars===3&&e.topic));assert.equal(entries(v).length,0);assert.match(v.get('#badge').textContent,/⭐ 24/)
});
console.log('Math wrong-review:',pass+' PASS / '+fail+' FAIL (VM DOM/storage, 48 normal answers)');
