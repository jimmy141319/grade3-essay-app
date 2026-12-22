/* S06/S08 regression: simulated DOM/storage/speech/events, adapted from prior dev calendar harness. Not real browser/device. */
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
 const emit=(map,name)=>{for(const fn of map.get(name)||[])fn({type:name})}
 const context=vm.createContext({
  setTimeout:(fn,ms)=>{const id=nextTimer++;timers.set(id,{fn,due:clock+ms});return id},
  clearTimeout:id=>timers.delete(id),
  addEventListener:(name,fn)=>listen(windowEvents,name,fn),
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>storage.delete(k),getItem:k=>{access.push(['get',k]);return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyAll||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');storage.set(k,v)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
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
  resume:(type='visibilitychange')=>{emit(type==='visibilitychange'?documentEvents:windowEvents,type)},
 set:(id,v)=>{let e=get('#'+id);e.value=String(v);e.onchange?.()},open:(id)=>click('[data-m="'+id+'"]',get('#hub')),back:()=>click('#home')};
}

const before='2026-12-27T15:59:59.999Z',after='2026-12-27T16:00:00.000Z',end='2027-01-20T16:00:00.000Z';
const build=(store=new Map(),query='',opts={})=>session(base,store,.05,{date:before,query,...opts});
function grammar(v){v.button('#booknav button','康軒 WW 3 英語');const e=v.get('#lessons').querySelectorAll('button')[2];assert.match(e.textContent,/文具與所有權/);e.click();return v}
const answer=(v,t)=>v.button('#choices4 button',t,v.zone()),next=v=>v.click('#step4'),msg=v=>v.get('#msg4').textContent,voice=v=>v.get('#voice4'),play=v=>{v.click('#say4');return v.events.at(-1)};
const school=v=>v.get('#campus').value,key='sprout4_kl4campus',query=n=>'?school='+encodeURIComponent(n);
let pass=0,fail=0;
function test(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;console.error('FAIL',name,e.message);process.exitCode=1}}
test('S06 old error on prior question does not overwrite next correct feedback',()=>{
 const v=grammar(build());const old=play(v);assert.equal(old.text,'Is this your ruler?');answer(v,'Yes, it is.');next(v);answer(v,'No, it isn’t.');const explanation=msg(v);assert.match(explanation,/答對了！不是自己的筆/);
 old.onerror({error:'canceled'});assert.equal(msg(v),explanation);assert(voice(v).hidden);
});
test('same question latest failure has separate status, does not erase correct or hint feedback',()=>{
 const v=grammar(build());let u=play(v);answer(v,'Yes, I am.');const hint=msg(v);assert.match(hint,/提醒/);u.onerror({error:'audio-busy'});assert.equal(msg(v),hint);assert.match(voice(v).textContent,/語音無法播放/);assert(!voice(v).hidden);
 u=play(v);assert(voice(v).hidden);answer(v,'Yes, it is.');const why=msg(v);u.onerror();assert.equal(msg(v),why);assert.match(voice(v).textContent,/語音無法播放/);
});
test('rapid replay synchronously cancels prior; delayed error and end ignored, valid current error once',()=>{
 const v=grammar(build(new Map(),'',{syncCancel:true}));const a=play(v),b=play(v);assert.notEqual(a,b);assert(voice(v).hidden);
 a.onerror({error:'canceled'});a.onend?.();assert(voice(v).hidden);b.onerror({error:'audio-busy'});assert(!voice(v).hidden);const status=voice(v).textContent;b.onend?.();assert.equal(voice(v).textContent,status);assert(!voice(v).hidden);
 const c=play(v);assert(voice(v).hidden);c.onend();c.onerror({error:'canceled'});assert(voice(v).hidden);assert.equal(msg(v),'');
});
test('missing engine and synchronous speak error leave functional grammar with separate fallback',()=>{
 for(const opts of [{noSpeech:true},{speakThrows:true}]){
  const v=grammar(build(new Map(),'',opts));v.click('#say4');assert.match(voice(v).textContent,/語音.*請閱讀/);assert(!voice(v).hidden);answer(v,'Yes, it is.');assert.match(msg(v),/答對了/);next(v);assert(voice(v).hidden);answer(v,'No, it isn’t.');next(v);assert(v.get('#say4').hidden);v.get('#say4').onclick();assert.equal(v.events.length,0);
 }
});
test('third grammar cue and voice withheld until correct; error after answer preserves explanation; exit/reenter safe',()=>{
 const v=grammar(build());answer(v,'Yes, it is.');next(v);answer(v,'No, it isn’t.');next(v);assert(v.get('#say4').hidden);v.get('#say4').onclick();assert.equal(v.events.length,0);answer(v,'Is this your eraser?');assert(!v.get('#say4').hidden);const old=play(v);assert.equal(old.text,'Is this your eraser?');const why=msg(v);old.onerror();assert.equal(msg(v),why);next(v);v.click('#back4');grammar(v);const fresh=msg(v);old.onerror();assert.equal(msg(v),fresh);assert(voice(v).hidden);
 const last=play(v);v.back();grammar(v);last.onerror();last.onend();assert(voice(v).hidden);assert.equal(msg(v),'');
});
test('URL school is first-open suggestion, recognizes alias, unknown and malformed stored data fall back without write',()=>{
 for(const [raw,q,expected] of [[undefined,'隆盛','隆聖國小'],[undefined,'八堵','八堵國小'],[undefined,'八斗國小','八斗國小'],['bad JSON','成功國小','成功國小'],[JSON.stringify('unknown'),'八堵','八堵國小'],[undefined,'未知','隆聖國小']]){
  const store=new Map();if(raw!==undefined)store.set(key,raw);const v=build(store,query(q));assert.equal(school(v),expected);assert.equal(store.get(key),raw);assert(!v.access.some(a=>a[0]==='set'&&a[1]===key));
 }
});
test('S08 valid parent choice wins same and changed URL, reload resets historical week and does not leak prior school lessons',()=>{
 const store=new Map(),v=build(store,query('隆盛'));assert.equal(school(v),'隆聖國小');v.set('weekday',4);v.set('campus','八堵國小');assert.equal(v.get('#weekday').value,'17');assert.equal(JSON.parse(store.get(key)),'八堵國小');
 const a=build(store,query('隆盛國小'));assert.equal(school(a),'八堵國小');assert.equal(a.get('#weekday').value,'17');assert.equal(a.get('#lessonsNow').querySelectorAll('button').length,0);assert.match(a.get('#weekline').textContent,/本週課次待核對/);
 const b=build(store,query('八斗'),{date:after});assert.equal(school(b),'八堵國小');assert.equal(b.get('#weekday').value,'18');assert.equal(b.get('#lessonsNow').querySelectorAll('button').length,0);assert.equal(JSON.parse(store.get(key)),'八堵國小');
});
test('explicit later selection still works; reload outside term, no timing or stored data rewrites',()=>{
 const store=new Map([[key,JSON.stringify('八堵國小')],['sprout4_log',JSON.stringify([{id:2,topic:'舊題',stars:3,day:'2026/12/27'}])]]);
 const oldLog=store.get('sprout4_log'),v=build(store,query('隆盛'),{date:after});assert.equal(school(v),'八堵國小');v.set('campus','八斗國小');assert.equal(JSON.parse(store.get(key)),'八斗國小');
 const w=build(store,query('隆盛'),{date:end});assert.equal(school(w),'八斗國小');assert.equal(w.get('#weekday').value,'0');assert.match(w.get('#weekline').textContent,/課表已結束/);assert.equal(w.get('#lessonsNow').querySelectorAll('button').length,0);assert.equal(store.get('sprout4_log'),oldLog);assert.equal(w.due().length,1);
});
console.log('TOTAL',pass,'PASS',fail,'FAIL');
