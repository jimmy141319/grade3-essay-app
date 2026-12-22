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
  document:{visibilityState:'visible',addEventListener:(name,fn)=>listen(documentEvents,name,fn),createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>storage.delete(k),getItem:k=>{access.push(['get',k]);if(opts.denyReadEvent&&k.startsWith('sprout4_log_event_v1.')||opts.denyReadLog&&k==='sprout4_log')throw Error('read denied');return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyAll||opts.denyCampus&&k==='sprout4_kl4campus'||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');if(isLogKey(k)&&opts.beforeLogSet)opts.beforeLogSet();storage.set(k,v);if(isLogKey(k)&&opts.afterLogSet)opts.afterLogSet(k)}},Audio:class{constructor(){this.paused=true;this.playCount=0;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;this.playCount++;return opts.mp3Reject?Promise.reject(Error('blocked')):Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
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

// Actual media element lifecycle is represented by separate start/end/error events;
// these are not emitted by play() Promise resolution.
const words=['apple','pear','banana','orange','peach','grape'],cn=['蘋果','梨子','香蕉','柳橙','桃子','一顆葡萄']
const create=(opts={})=>{const v=session(base,new Map(),.05,opts);v.open(1);return v}
const act=(v,a)=>v.click('[data-act="'+a+'"]',v.zone())
const choices=v=>v.zone().querySelectorAll('[data-fruit]')
const locked=v=>choices(v).every(b=>b.disabled)
const choose=(v,i)=>v.click('[data-fruit="'+i+'"]',v.zone())
const current=v=>v.audios.filter(a=>a.playCount).at(-1)
const play=v=>{act(v,'listen');const a=current(v);assert(a);return a}
const number=a=>Number(a.src.match(/(\d+)\.mp3$/)[1])
const complete=a=>{a.onplaying();a.onended()}
const readTarget=v=>{act(v,'show');let h=v.zone().querySelector('.hint').textContent;return words.findIndex(w=>h.includes(w))}
const next=v=>act(v,'next')
const ordering=v=>{
 for(let turn=0;turn<3;turn++){
  let text=v.zone().textContent;
  let idx=cn.findIndex((name,i)=>text.includes(i===5?'一顆葡萄':i===2?'一根香蕉':'一顆'+name))
  assert(idx>=0,'ordering target: '+text.slice(-400))
  for(const w of ["I'd","like",[0,3].includes(idx)?'an':'a',words[idx]+',','please.'])v.button('[data-word]',w,v.zone())
  next(v)
 }
}
const finish=v=>{act(v,'home');return logEntries(v.storage)[0]}
const expected=(r,s,ind,aid,skip)=>{assert.equal(r.stars,s);assert.deepEqual(r.listening,{total:6,independent:ind,assisted:aid,skipped:skip});assert.match(r.topic,/排句 3\/3/)}
let passed=0,failed=0;
async function run(name,fn){try{await fn();passed++;console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e.stack)}}
;(async()=>{
await run('six independent audio prompts: preplay locked, promise resolution not enough, complete unlock, correct MP3 mapping and 3 stars persisted',async()=>{
 const v=create(),ids=[]
 for(let n=0;n<6;n++){
  assert(locked(v));assert(!v.zone().querySelector('.hint'))
  let a=play(v);await Promise.resolve();assert(locked(v));a.onplaying();assert(locked(v));a.onended();assert(!locked(v));assert(!v.zone().querySelector('.hint'))
  let id=number(a);ids.push(id%6);assert.equal(id>=6,n>=3);assert(fs.existsSync(base+'/'+a.src))
  choose(v,id%6);assert.match(v.zone().textContent,/獨立聽力答對/);next(v)
 }
 assert.equal(new Set(ids).size,6);ordering(v);const r=finish(v);expected(r,3,6,0,0);
 v.click('#back4');assert.match(v.get('#badge').textContent,/⭐ 3/);let again=session(base,v.storage);assert.match(again.get('#badge').textContent,/⭐ 3/);
})
await run('no playback all six reading, ordering complete, zero listening stars',()=>{
 const v=create();for(let n=0;n<6;n++){let i=readTarget(v);assert(!locked(v));choose(v,i);next(v)}ordering(v);expected(finish(v),0,0,6,0);assert.equal(v.audios.filter(a=>a.playCount).length,0)
})
await run('MP3 rejection keeps choices locked and transcript hidden; all six skips and ordering yield 0',async()=>{
 const v=create({mp3Reject:true});for(let n=0;n<6;n++){play(v);await Promise.resolve();assert(locked(v));assert(!v.zone().querySelector('.hint'));assert.match(v.zone().textContent,/語音無法完整播放/);act(v,'skip');assert.match(v.zone().textContent,/正確答案/);next(v)}ordering(v);expected(finish(v),0,0,0,6);assert.match(v.get('#result4').textContent,/全部跳過，未完成任務/)
})
await run('rapid replay: old clip pause and old completion cannot unlock new same-src request',()=>{
 const v=create(),a=play(v),start=a.onplaying,end=a.onended,error=a.onerror;a.onplaying();const b=play(v);assert.notEqual(a,b);assert.equal(a.paused,true);assert.equal(a.src,b.src);start();end();error();assert(locked(v));b.onended();assert(locked(v));assert.match(v.zone().textContent,/語音無法完整播放/);const c=play(v);complete(c);assert(!locked(v))
})
await run('error then late completion and timeout cannot unlock; replay may recover',()=>{
 const v=create(),a=play(v),end=a.onended;a.onplaying();a.onerror();end();assert(locked(v));assert(a.paused);let b=play(v);v.tick('2026-12-22T00:00:16+08:00');assert(locked(v));assert(b.paused);assert.match(v.zone().textContent,/語音無法完整播放/);complete(play(v));assert(!locked(v))
})
await run('long sentence replay after correct then immediate next pauses old clip; next cue and home stop correctly',()=>{
 const v=create();for(let n=0;n<3;n++){let a=play(v);complete(a);choose(v,number(a)%6);next(v)}
 let a=play(v);assert(number(a)>=6);complete(a);choose(v,number(a)%6);let b=play(v),end=b.onended;b.onplaying();assert.equal(b.paused,false);next(v);assert(b.paused);end();assert(locked(v));let c=play(v);assert.notEqual(c.src,b.src);let late=c.onended;v.back();assert(c.paused);late();assert(!v.get('#hub').hidden)
})
await run('hint during playback pauses; hide or replay cannot rehabilitate aided score; wrong answer feedback and skips recorded',()=>{
 const v=create();let a=play(v);a.onplaying();let i=readTarget(v);assert(a.paused);act(v,'show');complete(play(v));choose(v,i);next(v)
 a=play(v);complete(a);let target=number(a)%6;let wrong=choices(v).find(b=>Number(b.dataset.fruit)!==target);wrong.click();assert(v.zone().querySelector('.hint'));choose(v,target);next(v)
 act(v,'skip');next(v);
 for(let n=3;n<6;n++){a=play(v);complete(a);choose(v,number(a)%6);next(v)}
 ordering(v);expected(finish(v),1,3,2,1)
})
await run('device TTS fallback separate from MP3, start alone locked; old callbacks ignored; full playback unlocks',()=>{
 const v=create({syncCancel:true});v.context.speakKid=undefined;act(v,'listen');let a=v.events.at(-1);assert(words.includes(a.text));a.onstart();assert(locked(v));act(v,'listen');let b=v.events.at(-1);a.onend();assert(locked(v));b.onstart();b.onend();assert(!locked(v));choose(v,words.indexOf(b.text));act(v,'listen');let c=v.events.at(-1);next(v);c.onstart();c.onend();assert(locked(v))
})
await run('no MP3 mapping / no speech supported: remains locked, explicit reading and skip still available',()=>{
 const v=create({noSpeech:true});v.context.speakKid=undefined;act(v,'listen');assert(locked(v));assert.match(v.zone().textContent,/語音無法完整播放/);assert(!v.zone().querySelector('.hint'));choose(v,readTarget(v));next(v);act(v,'skip');next(v);assert(locked(v))
})
await run('ordering example replay stops on next; no added listening credit',()=>{
 const v=create();for(let n=0;n<6;n++){act(v,'skip');next(v)}
 for(let n=0;n<3;n++){let t=v.zone().textContent;let i=cn.findIndex((name,j)=>t.includes(j===5?'一顆葡萄':j===2?'一根香蕉':'一顆'+name));for(const w of ["I'd","like",[0,3].includes(i)?'an':'a',words[i]+',','please.'])v.button('[data-word]',w,v.zone());let a=play(v);a.onplaying();next(v);assert(a.paused)}expected(finish(v),0,0,0,6)
})
await run('legacy speakKid caller still returns play Promise and home stops the shared clip',async()=>{
 const v=create();let result=v.context.speakKid('apple');assert.equal(typeof result.then,'function');await result;let a=current(v);assert(!a.paused);v.back();assert(a.paused)
})
console.log('RESULT',passed,'PASS',failed,'FAIL');if(failed)process.exitCode=1
})()
