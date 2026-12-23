/* Development regression harness adapted from independent QA. DOM/storage/speech substitutes, not a browser. */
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
 const events=[],access=[],audios=[];let clock=Date.parse(opts.date||'2026-12-22T00:00:00+08:00');class Clock extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}}
 const context=vm.createContext({document:{createElement:t=>new E(t),getElementById:id=>{const e=doc.querySelector('#'+id);assert(e,'missing #'+id);return e}},localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i]??null,removeItem:k=>storage.delete(k),getItem:k=>{access.push(['get',k]);return storage.get(k)??null},setItem:(k,v)=>{access.push(['set',k,v]);if(opts.denyAll||opts.denyLog&&isLogKey(k)||opts.denyNotebook&&k==='g4English.notebook.v1.lastResult')throw Error('denied');storage.set(k,v)}},Audio:class{constructor(){this.paused=true;audios.push(this)}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Date:Clock,URLSearchParams,location:{search:opts.query||''},scrollTo(){},console});
 if(!opts.noCrypto)context.crypto=require('node:crypto').webcrypto;context.window=context;context.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 context.speechSynthesis={cancel(){},getVoices(){return[]},speak(u){events.push(u)}};
 if(opts.noSpeech){delete context.speechSynthesis;delete context.SpeechSynthesisUtterance}
 vm.runInContext('Math.random=()=>'+random,context)
 for(const name of ['phrases.js','g4science.js','g4english.js','g4units.js','g4engunits.js','g4math.js','g4more.js','plus.js','app.js',...(fs.existsSync(dir+'/keelu.js')?['keelu.js','school.js','agenda.js']:[])])vm.runInContext(fs.readFileSync(dir+'/'+name,'utf8'),context,{filename:name})
 const get=s=>doc.querySelector(s),zone=()=>get('#zone'),click=(s,scope=doc)=>{const e=scope.querySelector(s);assert(e,'missing '+s);e.click();return e},button=(s,name,scope=doc)=>{const btn=scope.querySelectorAll(s).find(x=>x.textContent.trim()===name);assert(btn,'missing '+name);btn.click();return btn}
 return {doc,storage,events,access,audios,get,zone,click,button,context,setTime:t=>{clock=Date.parse(t)},set:(id,v)=>{let e=get('#'+id);e.value=String(v);e.onchange?.()},open:(id)=>click('[data-m="'+id+'"]',get('#hub')),back:()=>click('#home')};
}

const start='2026-12-27T15:59:00Z';
const answers=['藍色機器人','椅子下面','黃色風箏'];
const spoken=['I want the blue robot, not the red one.','My doll is in the box. My ball is under the chair.','I have a green kite. Can I borrow your yellow kite?'];
function toy(options={},storage=new Map()){
 const v=session(base,storage,.05,{date:start,...options});
 v.button('button','玩具聽力 ›',v.get('#lessonsNow'));return v
}
const locked=v=>v.get('#choices4').children.every(b=>b.disabled)
const choose=(v,name)=>v.button('#choices4 button',name,v.zone())
const log=v=>logEntries(v.storage)[0]
const audioComplete=(v,i)=>{
 v.click('#say4');const u=v.events.at(-1);
 assert.equal(u.text,spoken[i]);assert.equal(u.lang,'en-US');assert(locked(v));
 u.onstart();assert(locked(v));u.onend();assert(!locked(v));return u
};
let passed=0;function run(name,fn){try{fn();passed++;console.log('PASS',name)}catch(e){console.error('FAIL',name,e.stack);process.exitCode=1}}
run('pre-play answer and hint locked; transcript absent including initial markup; each completed audio unlocks; all three answers checked',()=>{
 const v=toy();
 for(let i=0;i<3;i++){
  assert(locked(v));assert(v.get('#tip4').disabled);assert(!v.zone().textContent.includes(spoken[i]));assert(!v.zone().querySelector('.case4').innerHTML.includes(spoken[i]));
  const u=audioComplete(v,i);assert(!v.zone().textContent.includes(spoken[i]));
  choose(v,answers[i]);assert(v.get('#cue4').textContent.includes(spoken[i]));assert.match(v.get('#msg4').textContent,/獨立聽力答對/);assert(locked(v));v.click('#step4');u.onerror();
 }
 assert.equal(log(v).stars,3);assert.match(v.zone().textContent,/獨立聽力 3\/3/);assert.match(v.zone().textContent,/聽力練習結束/);
 v.click('#back4');assert.match(v.get('#badge').textContent,/⭐ 3/);
 const b=session(base,v.storage,.05,{date:start});assert.match(b.get('#badge').textContent,/⭐ 3/);
});
run('missing speech: cannot select, no transcript until reading or skip, mixed reading/skip yields zero',()=>{
 const v=toy({noSpeech:true});v.click('#say4');assert(locked(v));assert.match(v.get('#msg4').textContent,/語音無法播放/);assert(!v.zone().textContent.includes(spoken[0]));
 v.click('#read4');assert(!locked(v));choose(v,answers[0]);assert.match(v.get('#msg4').textContent,/不計聽力/);v.click('#step4');
 v.click('#skip4');assert.match(v.get('#msg4').textContent,/正確答案：椅子下面/);v.click('#step4');v.click('#skip4');v.click('#step4');
 assert.equal(v.events.length,0);assert.equal(log(v).stars,0);assert.match(v.zone().textContent,/獨立聽力 0\/3，閱讀或提示 1，跳過 2/);
});
run('rapid replay: stale callbacks cannot unlock; onend without start fails; error then late end remains locked; retry works',()=>{
 const v=toy();v.click('#say4');let old=v.events.at(-1);old.onstart();
 v.click('#say4');let latest=v.events.at(-1);old.onend();old.onerror();assert(locked(v));latest.onend();assert(locked(v));assert.match(v.get('#msg4').textContent,/語音無法播放/);
 v.click('#say4');latest=v.events.at(-1);latest.onstart();latest.onerror();latest.onend();assert(locked(v));
 audioComplete(v,0);choose(v,answers[0]);v.click('#step4');assert(locked(v));assert(!v.zone().textContent.includes(spoken[1]));
});
run('hints and wrong attempts never earn independent star; read then replay also uncredited',()=>{
 const v=toy();audioComplete(v,0);v.click('#tip4');choose(v,answers[0]);v.click('#step4');
 audioComplete(v,1);choose(v,'桌上');assert.match(v.get('#msg4').textContent,/再試一次/);choose(v,answers[1]);v.click('#step4');
 v.click('#read4');audioComplete(v,2);choose(v,answers[2]);v.click('#step4');
 assert.equal(log(v).stars,0);assert.match(v.zone().textContent,/閱讀或提示 3/);
});
run('mixed independent answer + wrong then correct + skip produces exactly one star',()=>{
 const v=toy();audioComplete(v,0);choose(v,answers[0]);v.click('#step4');
 audioComplete(v,1);choose(v,'盒子裡');choose(v,answers[1]);v.click('#step4');v.click('#skip4');v.click('#step4');
 assert.equal(log(v).stars,1);assert.match(v.zone().textContent,/獨立聽力 1\/3，閱讀或提示 1，跳過 1/);
});
run('return home during playback, late callbacks cannot modify new task; again starts fresh',()=>{
 const v=toy();v.click('#say4');let prior=v.events.at(-1);prior.onstart();v.back();
 v.button('button','玩具聽力 ›',v.get('#lessonsNow'));prior.onend();prior.onerror();assert(locked(v));assert(logEntries(v.storage).length===0);
 for(let i=0;i<3;i++){v.click('#skip4');v.click('#step4')}
 assert.equal(log(v).stars,0);v.click('#again4');assert(locked(v));assert(!v.zone().textContent.includes(spoken[0]));
});
run('grammar prompts remain readable, third exact answer not in cue/audio until correct; correct feedback verified',()=>{
 const v=session(base,new Map(),.05,{date:start});v.button('#booknav button','康軒 WW 3 英語');const entry=v.get('#lessons').querySelectorAll('button')[2];assert.match(entry.textContent,/文具與所有權/);entry.click();
 assert.match(v.zone().querySelector('.cue').textContent,/Is this your ruler/);choose(v,'Yes, it is.');v.click('#step4');choose(v,'No, it isn’t.');v.click('#step4');
 assert(v.get('#say4').hidden);assert(!v.zone().querySelector('.cue').textContent.includes('Is this your eraser?'));v.get('#say4').onclick();assert.equal(v.events.length,0);
 choose(v,'Is that my book?');assert(v.get('#say4').hidden);choose(v,'Is this your eraser?');assert.equal(v.get('#say4').hidden,false);
 v.click('#say4');assert.equal(v.events.at(-1).text,'Is this your eraser?');v.click('#step4');assert.equal(log(v).stars,3);
});
run('school choice persistence, natural and math weekly tasks keep existing flow and correct answers',()=>{
 const storage=new Map(),v=session(base,storage,.05,{date:start});v.set('campus','八堵國小');assert.equal(v.get('#lessonsNow').querySelectorAll('button').length,0);
 const a=session(base,storage,.05,{date:start});assert.equal(a.get('#campus').value,'八堵國小');a.set('campus','隆聖國小');
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));for(const ans of ['橡皮筋振動','琴弦的聲音停了','空氣傳遞振動']){choose(a,ans);a.click('#step4')}
 a.click('#back4');a.button('button','數學加練 ›',a.get('#lessonsNow'));for(const ans of ['11/8','1 又 3/8','5/8']){choose(a,ans);a.click('#step4')}
 assert.equal(logEntries(storage).reduce((n,r)=>n+r.stars,0),6);
});
const weeklyPrefix='g4Weekly.wrong.v1.'
const weeklyKeys=s=>[...s.keys()].filter(k=>k.startsWith(weeklyPrefix))
run('weekly natural wrong answer survives immediate reload; one-question review independently removes it without stars',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start});a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'顏色改變')
 const key=weeklyPrefix+'weekly-science-sound-source';assert.deepEqual(JSON.parse(storage.get(key)),{id:'weekly-science-sound-source'});assert.equal(logEntries(storage).length,0)
 const b=session(base,storage,.95,{date:start});b.button('button','聲音挑戰 ›',b.get('#lessonsNow'));assert.match(b.zone().textContent,/錯題複習（1）/);b.click('#weeklyReview4');assert.match(b.zone().textContent,/聲音是怎麼產生的/);choose(b,'橡皮筋振動');b.click('#step4')
 assert(!storage.has(key));assert.equal(weeklyKeys(storage).length,0);assert.equal(logEntries(storage).length,0);assert.match(b.zone().textContent,/全部獨立答對/)
});
run('weekly math stable ID returns the same fraction question after a new question is inserted before it',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start});a.button('button','數學加練 ›',a.get('#lessonsNow'));choose(a,'8/11')
 const key=weeklyPrefix+'weekly-math-fractions-improper';assert(storage.has(key));assert.equal(logEntries(storage).length,0)
 const b=session(base,storage,.95,{date:start});vm.runInContext("mathUnitsKL[8][4].unshift(['插入控制題',['A','B','C'],0,'提示','解析','',{id:'qa-insert-control'}])",b.context);b.button('button','數學加練 ›',b.get('#lessonsNow'));b.click('#weeklyReview4')
 assert.match(b.zone().textContent,/吃了幾張餅/);assert.doesNotMatch(b.zone().textContent,/插入控制題/);choose(b,'11/8');b.click('#step4');assert(!storage.has(key));assert.equal(logEntries(storage).length,0)
});
run('weekly listening wrong answer survives reload; review still requires completed audio and gives no duplicate star',()=>{
 const storage=new Map(),a=toy({},storage);audioComplete(a,0);choose(a,'紅色機器人');const key=weeklyPrefix+'weekly-english-toys-blue-robot';assert(storage.has(key));a.back()
 const b=toy({},storage);b.click('#weeklyReview4');assert(locked(b));audioComplete(b,0);choose(b,'藍色機器人');b.click('#step4');assert(!storage.has(key));assert.equal(logEntries(storage).length,0);assert.match(b.zone().textContent,/全部獨立答對/)
});
run('wrong or hinted answer during weekly review stays in review and never creates task log',()=>{
 const key=weeklyPrefix+'weekly-math-fractions-improper',storage=new Map([[key,JSON.stringify({id:'weekly-math-fractions-improper'})]]),v=session(base,storage,.05,{date:start});v.button('button','數學加練 ›',v.get('#lessonsNow'));v.click('#weeklyReview4');choose(v,'8/11');choose(v,'11/8');v.click('#step4')
 assert(storage.has(key));assert.equal(logEntries(storage).length,0);assert.match(v.zone().textContent,/還有 1 題/)
});
run('failed weekly wrong write is visible and retryable from existing home save control',()=>{
 const storage=new Map(),options={denyAll:true,date:start},v=session(base,storage,.05,options);v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));choose(v,'顏色改變');assert.match(v.zone().textContent,/當週錯題尚未儲存/);v.back();assert.match(v.doc.textContent,/當週錯題尚未儲存/);options.denyAll=false;v.click('#homeSaveRetry4');assert.equal(weeklyKeys(storage).length,1);assert.doesNotMatch(v.doc.textContent,/當週錯題尚未儲存/);assert.equal(logEntries(storage).length,0)
});
run('independent correct answer cancels a failed pending wrong write before retry for natural, math and listening',()=>{
 const cases=[
  ['聲音挑戰 ›','顏色改變','橡皮筋振動',false,'weekly-science-sound-source'],
  ['數學加練 ›','8/11','11/8',false,'weekly-math-fractions-improper'],
  ['玩具聽力 ›','紅色機器人','藍色機器人',true,'weekly-english-toys-blue-robot']
 ]
 for(const [entry,wrong,right,listening,id] of cases){
  const storage=new Map(),options={denyAll:true,date:start},v=session(base,storage,.05,options)
  v.button('button',entry,v.get('#lessonsNow'));if(listening)audioComplete(v,0);choose(v,wrong);assert.match(v.zone().textContent,/當週錯題尚未儲存/);assert(!storage.has(weeklyPrefix+id));v.back()
  options.denyAll=false;v.button('button',entry,v.get('#lessonsNow'));if(listening)audioComplete(v,0);choose(v,right);assert.doesNotMatch(v.zone().textContent,/當週錯題尚未儲存/);assert.match(v.zone().textContent,/錯題移除尚未確認/);v.back()
  v.click('#homeSaveRetry4');assert(!storage.has(weeklyPrefix+id));assert.equal(weeklyKeys(storage).length,0);assert.doesNotMatch(v.doc.textContent,/當週錯題尚未儲存|錯題移除尚未確認/)
 }
});
run('successful weekly write with one failed readback is removed after later independent correct without touching newer cross-tab wrongs',()=>{
 const cases=[
  ['聲音挑戰 ›','顏色改變','橡皮筋振動',false,'weekly-science-sound-source'],
  ['數學加練 ›','8/11','11/8',false,'weekly-math-fractions-improper'],
  ['玩具聽力 ›','紅色機器人','藍色機器人',true,'weekly-english-toys-blue-robot']
 ]
 for(const [entry,wrong,right,listening,id] of cases){
  const storage=new Map(),v=session(base,storage,.05,{date:start}),ls=v.context.localStorage,set=ls.setItem,get=ls.getItem,key=weeklyPrefix+id;let failRead=false
  ls.setItem=(k,val)=>{set(k,val);if(k===key)failRead=true};ls.getItem=k=>{if(k===key&&failRead){failRead=false;throw Error('readback refused')}return get(k)}
  v.button('button',entry,v.get('#lessonsNow'));if(listening)audioComplete(v,0);choose(v,wrong);assert(storage.has(key));assert.match(v.zone().textContent,/尚未儲存/);v.back()
  ls.setItem=set;ls.getItem=get;v.button('button',entry,v.get('#lessonsNow'));if(listening)audioComplete(v,0);choose(v,right);v.back();v.click('#homeSaveRetry4');assert(!storage.has(key));assert.equal(weeklyKeys(storage).length,0)
 }
});
run('temporary owner read failure remains retryable and removes only the original wrong answer',()=>{
 const storage=new Map(),v=session(base,storage,.05,{date:start}),ls=v.context.localStorage,set=ls.setItem,get=ls.getItem
 const id='weekly-science-sound-source',key=weeklyPrefix+id,owner='g4Weekly.pending-owner.v1.'+id
 let failRead=false
 ls.setItem=(k,val)=>{set(k,val);if(k===key)failRead=true}
 ls.getItem=k=>{if(k===key&&failRead){failRead=false;throw Error('wrong readback refused')}return get(k)}
 v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));choose(v,'顏色改變');v.back();ls.setItem=set;ls.getItem=get
 v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));let failOwner=true
 ls.getItem=k=>{if(k===owner&&failOwner){failOwner=false;throw Error('owner read refused')}return get(k)}
 choose(v,'橡皮筋振動');v.back();ls.getItem=get;v.click('#homeSaveRetry4')
 assert(!storage.has(key));assert.equal(weeklyKeys(storage).length,0);assert.doesNotMatch(v.doc.textContent,/錯題移除尚未確認/)
});
run('failed newer owner marker keeps the newer cross-tab wrong answer and warns that save is pending',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start}),als=a.context.localStorage,setA=als.setItem,getA=als.getItem
 const id='weekly-science-sound-source',key=weeklyPrefix+id,owner='g4Weekly.pending-owner.v1.'+id
 let failRead=false
 als.setItem=(k,val)=>{setA(k,val);if(k===key)failRead=true}
 als.getItem=k=>{if(k===key&&failRead){failRead=false;throw Error('wrong readback refused')}return getA(k)}
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'顏色改變');a.back();als.setItem=setA;als.getItem=getA
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'橡皮筋振動');a.back()
 const b=session(base,storage,.05,{date:start}),bls=b.context.localStorage,setB=bls.setItem
 bls.setItem=(k,val)=>{if(k===owner)throw Error('owner write refused');return setB(k,val)}
 b.button('button','聲音挑戰 ›',b.get('#lessonsNow'));choose(b,'顏色改變')
 assert.match(b.get('#msg4').textContent,/尚未儲存/);b.back();bls.setItem=setB;a.click('#homeSaveRetry4')
 assert.equal(storage.get(key),JSON.stringify({id}));const reopened=session(base,storage,.05,{date:start});reopened.button('button','聲音挑戰 ›',reopened.get('#lessonsNow'));assert.match(reopened.get('#weeklyReview4').textContent,/1/)
});
run('confirmed wrong keeps a persistent revision while preserving exact main record bytes',()=>{
 const storage=new Map(),v=session(base,storage,.05,{date:start}),id='weekly-science-sound-source',key=weeklyPrefix+id,revision='g4Weekly.pending-revision.v1.'+id
 v.button('button','聲音挑戰 ›',v.get('#lessonsNow'));choose(v,'顏色改變');assert.equal(storage.get(key),JSON.stringify({id}));assert.equal(typeof storage.get(revision),'string');assert(!storage.has('g4Weekly.pending-owner.v1.'+id))
});
run('ordinary failed removal never deletes a later confirmed wrong from another page',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start}),als=a.context.localStorage,remove=als.removeItem,id='weekly-science-sound-source',key=weeklyPrefix+id,revision='g4Weekly.pending-revision.v1.'+id
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'顏色改變');a.back();const oldRevision=storage.get(revision)
 als.removeItem=k=>{if(k===key)throw Error('one main remove denied');return remove(k)}
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'橡皮筋振動');a.back();assert.match(a.get('#homeSaveText4').textContent,/移除尚未確認/);als.removeItem=remove
 const b=session(base,storage,.05,{date:start});b.button('button','聲音挑戰 ›',b.get('#lessonsNow'));choose(b,'顏色改變');b.back();assert.notEqual(storage.get(revision),oldRevision)
 a.click('#homeSaveRetry4');assert.equal(storage.get(key),JSON.stringify({id}));const reopened=session(base,storage,.05,{date:start});reopened.button('button','聲音挑戰 ›',reopened.get('#lessonsNow'));assert.match(reopened.get('#weeklyReview4').textContent,/1/)
});
run('fresh review captures the latest cross-tab revision and removes it after one independent answer',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start}),b=session(base,storage,.05,{date:start}),id='weekly-science-sound-source',key=weeklyPrefix+id,revision='g4Weekly.pending-revision.v1.'+id
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'顏色改變');a.back();const oldRevision=storage.get(revision)
 b.button('button','聲音挑戰 ›',b.get('#lessonsNow'));choose(b,'顏色改變');b.back();assert.notEqual(storage.get(revision),oldRevision)
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));a.click('#weeklyReview4');choose(a,'橡皮筋振動');a.click('#step4')
 assert(!storage.has(key));assert(!storage.has(revision));assert.match(a.zone().textContent,/全部獨立答對/);assert.equal(logEntries(storage).length,0)
});
run('newer cross-tab wrong after review starts survives the older review answer',()=>{
 const storage=new Map(),a=session(base,storage,.05,{date:start}),b=session(base,storage,.05,{date:start}),id='weekly-science-sound-source',key=weeklyPrefix+id,revision='g4Weekly.pending-revision.v1.'+id
 a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));choose(a,'顏色改變');a.back();a.button('button','聲音挑戰 ›',a.get('#lessonsNow'));a.click('#weeklyReview4');const seenRevision=storage.get(revision)
 b.button('button','聲音挑戰 ›',b.get('#lessonsNow'));choose(b,'顏色改變');b.back();const newerRevision=storage.get(revision);assert.notEqual(newerRevision,seenRevision)
 choose(a,'橡皮筋振動');a.click('#step4');assert.equal(storage.get(key),JSON.stringify({id}));assert.equal(storage.get(revision),newerRevision);assert.match(a.zone().textContent,/還有 1 題/);assert.equal(logEntries(storage).length,0)
});
run('new explicit review discards an older failed set after another page confirmed the same wrong',()=>{
 const cases=[
  ['聲音挑戰 ›','顏色改變','橡皮筋振動',false,'weekly-science-sound-source'],
  ['數學加練 ›','8/11','11/8',false,'weekly-math-fractions-improper'],
  ['玩具聽力 ›','紅色機器人','藍色機器人',true,'weekly-english-toys-blue-robot']
 ]
 for(const [entry,wrong,right,listening,id] of cases){
  const storage=new Map(),a=session(base,storage,.05,{date:start}),b=session(base,storage,.05,{date:start}),als=a.context.localStorage,set=als.setItem,key=weeklyPrefix+id,revision='g4Weekly.pending-revision.v1.'+id
  als.setItem=(k,v)=>{if(k===key)throw Error('one page main write refused');return set(k,v)}
  a.button('button',entry,a.get('#lessonsNow'));if(listening)audioComplete(a,0);choose(a,wrong);assert.match(a.get('#msg4').textContent,/尚未儲存/);a.back();als.setItem=set
  b.button('button',entry,b.get('#lessonsNow'));if(listening)audioComplete(b,0);choose(b,wrong);b.back();const confirmedRevision=storage.get(revision);assert.equal(storage.get(key),JSON.stringify({id}))
  a.button('button',entry,a.get('#lessonsNow'));a.click('#weeklyReview4');if(listening)audioComplete(a,0);choose(a,right);a.click('#step4')
  assert(!storage.has(key));assert(!storage.has(revision));assert.notEqual(confirmedRevision,undefined);assert.match(a.zone().textContent,/全部獨立答對/);assert.doesNotMatch(a.zone().textContent,/移除尚未確認/);assert.equal(logEntries(storage).length,0)
 }
});
console.log('TOTAL',passed,'/ 22');
