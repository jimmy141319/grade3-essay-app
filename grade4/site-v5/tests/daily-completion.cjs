/* Daily completion/timezone regression, DOM/storage/speech/timer substitutes; not a browser or actual audio. */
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
 context.speechSynthesis={cancel(){},getVoices(){return[]},speak(u){events.push(u)}};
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

const before='2026-12-27T15:59:59.999Z',after='2026-12-27T16:00:00.000Z'
const create=(date=before,store=new Map(),opts={})=>session(base,store,.05,{date,...opts})
const log=v=>logEntries(v.storage)
const currentWeek=v=>v.get('#weekday').value
const text=v=>v.get('#report').textContent
const toy=v=>v.button('button','玩具聽力 ›',v.get('#lessonsNow'))
const answers=['藍色機器人','椅子下面','黃色風箏']
const next=v=>v.click('#step4')
const choose=(v,a)=>v.button('#choices4 button',a,v.zone())
const completeAudio=v=>{v.click('#say4');let u=v.events.at(-1);u.onstart();u.onend()}
const listen=(v,modes)=>{toy(v);modes.forEach((mode,i)=>{if(mode==='skip')v.click('#skip4');else{if(mode==='read')v.click('#read4');else completeAudio(v);if(mode==='wrong')choose(v,i===0?'紅色機器人':i===1?'桌上':'綠色風箏');choose(v,answers[i])}next(v)})}
const back=v=>v.click('#back4')
const natural=v=>{v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));for(const a of ['橡皮筋振動','琴弦的聲音停了','空氣傳遞振動']){choose(v,a);next(v)}}
const math=v=>{v.button('button','數學加練 ›',v.get('#lessonsNow'));for(const a of ['11/8','1 又 3/8','5/8']){choose(v,a);next(v)}}
const count=(v,n)=>assert.match(text(v),new RegExp('今天完成 '+n+' 次任務'))
const activeDaily=v=>{assert.match(v.get('#daily').textContent,/開始任務/);assert.doesNotMatch(v.get('#call').textContent,/休息/)}
const rest=v=>{assert.equal(v.get('#daily').textContent,'查看星星');assert.match(v.get('#call').textContent,/休息/)}
let pass=0,fail=0
function run(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;process.exitCode=1;console.error('FAIL',name,e.stack)}}
run('two all-skip attempts: count 0, all attempts preserved, no stars/rest, resume and reload',()=>{
 const v=create(before,new Map(),{noSpeech:true});
 for(let k=0;k<2;k++){listen(v,['skip','skip','skip']);assert.match(v.get('#result4').textContent,/全部跳過，未完成/);back(v)}
 assert.equal(log(v).length,2);for(const r of log(v)){assert.equal(r.stars,0);assert.deepEqual(r.listening,{total:3,independent:0,assisted:0,skipped:3})}
 count(v,0);assert.match(text(v),/未完成 2 次（全跳過 2 次）/);assert.equal((text(v).match(/【全跳過】/g)||[]).length,2);activeDaily(v);
 const b=create(before,v.storage,{noSpeech:true});count(b,0);activeDaily(b);toy(b);assert.equal(b.get('#shell').hidden,false)
});
run('mixed completed question, assisted answer, skip gives one star but incomplete task',()=>{
 const v=create();listen(v,['audio','wrong','skip']);assert.match(v.get('#result4').textContent,/尚有跳過.*未完成/);assert.equal(log(v)[0].stars,1);assert.deepEqual(log(v)[0].listening,{total:3,independent:1,assisted:1,skipped:1});back(v);count(v,0);assert.match(text(v),/未完成 1 次（全跳過 0 次）/);assert.match(text(v),/【未完成】/);assert.match(v.get('#badge').textContent,/⭐ 1/);activeDaily(v)
});
run('all three aided reading complete a practice without inventing listening stars',()=>{
 const v=create(before,new Map(),{noSpeech:true});listen(v,['read','read','read']);assert.match(v.get('#result4').textContent,/已完成本次練習/);assert.match(v.get('#result4').textContent,/閱讀或提示 3/);back(v);count(v,1);assert.equal(log(v)[0].stars,0);assert.deepEqual(log(v)[0].listening,{total:3,independent:0,assisted:3,skipped:0});activeDaily(v);
 natural(v);back(v);count(v,2);rest(v);assert.match(v.get('#badge').textContent,/⭐ 3/);const b=create(before,v.storage);count(b,2);rest(b)
});
run('independent fully answered listening scores 3, then one skipped task does not satisfy daily goal',()=>{
 const v=create();listen(v,['audio','audio','audio']);assert.equal(log(v)[0].stars,3);back(v);count(v,1);listen(v,['skip','skip','skip']);back(v);count(v,1);activeDaily(v);assert.match(text(v),/未完成 1 次/);
 math(v);back(v);count(v,2);rest(v);assert.match(v.get('#badge').textContent,/⭐ 6/)
});
run('same open page at exact Taipei midnight updates week AND today without losing old stars',()=>{
 const v=create();natural(v);back(v);math(v);back(v);count(v,2);rest(v);
 const old=JSON.stringify(log(v));assert(log(v).every(r=>r.day==='2026/12/27'));v.tick(after);assert.equal(currentWeek(v),'18');count(v,0);activeDaily(v);assert.match(v.get('#badge').textContent,/⭐ 6/);assert.equal(JSON.stringify(log(v)),old);assert.equal(v.due().length,1);
 const b=create(after,v.storage);count(b,0);activeDaily(b);assert.equal(JSON.stringify(log(b)),old);assert.match(b.get('#badge').textContent,/⭐ 6/)
});
run('same week but next civil day, visibility/focus/pageshow each refreshes daily, no duplicated clock',()=>{
 for(const event of ['visibilitychange','focus','pageshow']){
  const v=create('2026-12-21T15:59:59.999Z');natural(v);back(v);math(v);back(v);count(v,2);v.setTime('2026-12-21T16:00:00.000Z');v.resume(event);assert.equal(currentWeek(v),'17');count(v,0);activeDaily(v);assert.equal(v.due().length,1)
 }
});
run('before scheduled callback daily button and badge recalculate at changed Taipei date',()=>{
 const v=create();natural(v);back(v);math(v);back(v);rest(v);v.setTime(after);v.click('#badge');count(v,0);activeDaily(v);assert.equal(v.get('#homeInfo').open,true);
 const a=create();natural(a);back(a);math(a);back(a);rest(a);a.setTime(after);a.click('#daily');assert.equal(a.get('#hub').hidden,true);assert.equal(a.get('#shell').hidden,false)
});
run('in-progress task survives midnight timer; finish dated new day and no prior count leak',()=>{
 const v=create();natural(v);back(v);toy(v);completeAudio(v);choose(v,answers[0]);next(v);v.tick(after);assert.equal(v.get('#shell').hidden,false);assert.match(v.zone().textContent,/小龍把球/);completeAudio(v);choose(v,answers[1]);next(v);completeAudio(v);choose(v,answers[2]);next(v);back(v);
 assert.equal(currentWeek(v),'18');count(v,1);activeDaily(v);assert.deepEqual(log(v).map(r=>r.day),['2026/12/27','2026/12/28']);assert.match(v.get('#badge').textContent,/⭐ 6/)
});
run('legacy records retain date, stars and historical completion; no storage rewrite on clock refresh',()=>{
 const old=[{id:2,topic:'舊自然',stars:3,day:'2026/12/27'},{id:4,topic:'舊數學',stars:3,day:'2026/12/27'}],store=new Map([['sprout4_log',JSON.stringify(old)]]);
 const v=create(before,store);count(v,2);rest(v);assert.equal(store.get('sprout4_log'),JSON.stringify(old));v.tick(after);count(v,0);activeDaily(v);assert.equal(store.get('sprout4_log'),JSON.stringify(old));assert.match(v.get('#badge').textContent,/⭐ 6/);
 natural(v);back(v);assert.deepEqual(log(v).slice(0,2),old);assert.equal(log(v).at(-1).day,'2026/12/28');count(v,1)
});
console.log('TOTAL',pass,'PASS',fail,'FAIL')
