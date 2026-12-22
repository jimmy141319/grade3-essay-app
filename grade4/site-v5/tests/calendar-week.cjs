/* Calendar regression: DOM/storage/speech, browser-style events and timeout substitutes, not real browser/device. */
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
const termStartBefore='2026-08-30T15:59:59.999Z',termStart='2026-08-30T16:00:00.000Z'
const endBefore='2027-01-20T15:59:59.999Z',endAfter='2027-01-20T16:00:00.000Z'
const snap=v=>({school:v.get('#campus').value,week:v.get('#weekday').value,line:v.get('#weekline').textContent,labels:v.get('#weekday').querySelectorAll('option').map(x=>x.textContent),cards:v.get('#lessonsNow').children.map(x=>x.textContent),subjects:v.get('#allKL').children.map(x=>x.children.map(y=>y.textContent))})
const build=(date=before,store=new Map(),opts={})=>session(base,store,.05,{date,...opts})
const current=(v,w,range)=>{const x=snap(v);assert.equal(x.week,String(w));assert.match(x.line,/^本週/);assert(x.line.includes(range));assert.equal(x.labels.filter(x=>x.includes('本週')).length,1);assert(x.labels[w-1].includes('本週'));return x}
const manual=(v,w)=>{const x=snap(v);assert.equal(x.week,String(w));assert.match(x.line,new RegExp('選看第 '+w+' 週（非本週）'));return x}
const unavailable=(v,msg)=>{const x=snap(v);assert.equal(x.week,'0');assert(x.line.includes(msg));assert.equal(x.labels.length,22);assert.equal(x.labels.filter(x=>x.includes('· 本週')).length,0);assert.equal(v.get('#lessonsNow').querySelectorAll('button').length,0);assert(x.subjects.every(a=>a[1]&&a[2]==='非本學期當週'));return x}
let pass=0,fail=0;
function run(name,fn){try{fn();pass++;console.log('PASS',name)}catch(e){fail++;process.exitCode=1;console.error('FAIL',name,e.stack)}}
run('fresh load at exact Taiwan week rollover; one current option, 21 weeks, changed city dates',()=>{
 const a=build(before),b=build(after);const x=current(a,17,'12/21 – 12/27'),y=current(b,18,'12/28 – 1/3');assert.equal(x.labels.length,21);assert.equal(y.labels.length,21);assert(x.subjects[2][2]&&y.subjects[2][2]);assert.equal(x.school,'隆聖國小');assert.equal(y.school,x.school);assert.notEqual(x.line,y.line);
});
run('open page auto timer at exact midnight, stale week and tag removed',()=>{
 const v=build(before);assert.deepEqual(v.due(),[Date.parse(after)]);current(v,17,'12/21 – 12/27');v.tick(after);current(v,18,'12/28 – 1/3');assert.equal(v.due().length,1);assert(v.due()[0]>Date.parse(after));assert(!snap(v).labels[16].includes('本週'));
});
run('background suspension: visibility, focus and bfcache pageshow each re-evaluate',()=>{
 for(const type of ['visibilitychange','focus','pageshow']){const v=build(before);v.set('weekday',4);manual(v,4);v.setTime(after);v.resume(type);current(v,18,'12/28 – 1/3');assert.equal(v.due().length,1);assert(v.due()[0]>Date.parse(after))}
});
run('explicit non-current week stays while same week, resets on school switch to current',()=>{
 const v=build(after);v.set('weekday',4);manual(v,4);v.tick('2026-12-28T01:00:00Z');manual(v,4);v.resume('focus');manual(v,4);
 v.set('campus','成功國小');current(v,18,'12/28 – 1/3');assert.equal(snap(v).school,'成功國小');assert.equal(JSON.parse(v.storage.get('sprout4_kl4campus')),'成功國小');
 v.set('weekday',7);manual(v,7);const w=build(after,v.storage);current(w,18,'12/28 – 1/3');assert.equal(snap(w).school,'成功國小');assert(![...v.storage.keys()].some(k=>/weekday|week/i.test(k)));
});
run('unknown school/row does not inherit old lesson; aliases and school persistence preserved',()=>{
 const v=build(before,new Map(),{query:'?school='+encodeURIComponent('隆盛')});assert.equal(snap(v).school,'隆聖國小');v.set('weekday',4);v.setTime(after);v.set('campus','八堵國小');const x=current(v,18,'12/28 – 1/3');assert.match(x.line,/本週課次待核對/);assert(x.subjects.every(a=>a[2]==='週進度待確認'));assert.equal(v.get('#lessonsNow').querySelectorAll('button').length,0);
 const w=build(after,v.storage);current(w,18,'12/28 – 1/3');assert.equal(snap(w).school,'八堵國小');w.set('campus','八斗國小');current(w,18,'12/28 – 1/3');assert.equal(snap(w).school,'八斗國小');assert.notDeepEqual(snap(w).subjects,x.subjects);
});
run('last day Jan20 included; Jan21 midnight auto non-term, no old tasks or false current label',()=>{
 const v=build(endBefore);current(v,21,'1/18 – 1/20');assert.deepEqual(v.due(),[Date.parse(endAfter)]);v.tick(endAfter);unavailable(v,'115 上學期課表已結束');unavailable(build(endAfter),'115 上學期課表已結束');unavailable(build('2027-03-01T00:00:00+08:00'),'115 上學期課表已結束');
});
run('outside term explicit old week possible, labeled not current, switch or reload returns non-term',()=>{
 const v=build(endAfter);unavailable(v,'115 上學期課表已結束');v.set('weekday',17);const x=manual(v,17);assert.match(x.line,/115 上學期課表已結束/);assert(x.cards.some(c=>/玩具聽力/.test(c)));v.set('campus','成功國小');unavailable(v,'115 上學期課表已結束');v.set('weekday',21);manual(v,21);unavailable(build(endAfter,v.storage),'115 上學期課表已結束');
});
run('before start no automatic week; Taipei Aug31 midnight first week',()=>{
 const v=build(termStartBefore);unavailable(v,'115 上學期尚未開始');assert.deepEqual(v.due(),[Date.parse(termStart)]);v.tick(termStart);current(v,1,'8/31 – 9/6');assert.equal(snap(v).labels.length,21);
});
run('stale week task button clicked after date changes but before timer: refresh and no wrong lesson entry',()=>{
 const v=build(before);const old=v.get('#lessonsNow').querySelectorAll('button').find(x=>x.textContent==='玩具聽力 ›');assert(old);v.setTime(after);old.click();current(v,18,'12/28 – 1/3');assert.equal(v.get('#shell').hidden,true);assert.equal(v.get('#hub').hidden,false);assert.equal(v.get('#zone').children.length,0);
});
run('do not interrupt task across boundary; going home refresh even before timer',()=>{
 const v=build(before);v.button('button','玩具聽力 ›',v.get('#lessonsNow'));assert.equal(v.get('#shell').hidden,false);v.setTime(after);v.back();current(v,18,'12/28 – 1/3');assert.equal(v.get('#hub').hidden,false);
 const w=build(before);w.button('button','玩具聽力 ›',w.get('#lessonsNow'));w.tick(after);current(w,18,'12/28 – 1/3');assert.equal(w.get('#shell').hidden,false);assert.match(w.zone().textContent,/玩具店找線索/);w.back();current(w,18,'12/28 – 1/3');
});
run('different school source dates shown clearly; missing following week no last-week fallback',()=>{
 const v=build(before);v.set('campus','尚仁國小');const x=current(v,17,'12/21 – 12/27');assert.match(x.line,/市府週區間/);assert.match(x.line,/原表日期為 12\/22–26/);v.tick(after);const y=current(v,18,'12/28 – 1/3');assert.match(y.line,/本週課次待核對/);assert(!y.line.includes('原表日期'));assert.equal(v.get('#lessonsNow').querySelectorAll('button').length,0);
});
run('old practice routes remain valid: week 17 science, mathematics, English and explicit historical selection',()=>{
 const v=build(before);v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));for(const ans of ['橡皮筋振動','琴弦的聲音停了','空氣傳遞振動']){v.button('#choices4 button',ans,v.zone());v.click('#step4')}
 v.click('#back4');v.button('button','數學加練 ›',v.get('#lessonsNow'));for(const ans of ['11/8','1 又 3/8','5/8']){v.button('#choices4 button',ans,v.zone());v.click('#step4')}
 v.click('#back4');v.button('button','玩具聽力 ›',v.get('#lessonsNow'));assert(v.get('#choices4').children.every(b=>b.disabled));assert(!v.zone().textContent.includes('I want the blue robot'));assert.equal(logEntries(v.storage).reduce((a,b)=>a+b.stars,0),6);
 const w=build(after);w.set('weekday',17);manual(w,17);w.button('button','玩具聽力 ›',w.get('#lessonsNow'));assert(w.get('#choices4').children.every(b=>b.disabled));assert(!w.zone().textContent.includes('I want the blue robot'));
});
console.log('TOTAL',pass,'PASS',fail,'FAIL')
