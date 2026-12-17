/* Run from any directory: node grade4/regression.test.cjs
 * Dependency-free VM + DOM/storage/speech doubles. Does not verify browser layout or audible speech.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname,'index.html'),'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const OLD='grade4-study-v01', NEW='grade4-study-v02';
const storage = (data={}) => new Map(Object.entries(data).map(([k,v]) => [k,JSON.stringify(v)]));
const legacy = {attempts:3,correct:1,wrong:{'數學-3':true,'英語-1':true,'數學-99':true,'未知-0':true,'數學-2':false},drafts:{'一次難忘的經驗':'測試草稿'}};
class Element {
  constructor(){
    this.children=[];this.style={};this.dataset={};this.textContent='';
    this.value='';this.disabled=false;this.hidden=false;this.onclick=null;
    this.classes=new Set();
    this.classList={
      add:(c)=>this.classes.add(c),
      toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)
    };
  }
  append(el){this.children.push(el)}
  replaceChildren(){this.children=[]}
  click(){if(!this.disabled&&!this.hidden&&this.onclick)this.onclick()}
}
function app(store=storage(), code=script, audio=true, denyStorage=false, audioHooks={}){
  const elements={};
  for(const m of html.matchAll(/\bid="([^"]+)"/g))elements[m[1]]=new Element();
  elements.prompt.value='一次難忘的經驗';
  const get=id=>{assert.ok(elements[id],'DOM id: '+id);return elements[id]};
  const log=[],cancel=[],utterances=[];
  const speech={
    cancel:()=>{cancel.push(true);audioHooks.cancel?.(utterances)},
    speak:u=>{log.push([u.text,u.lang,u.rate]);utterances.push(u);audioHooks.speak?.(u,utterances)}
  };
  const ctx=vm.createContext({
    document:{getElementById:get,createElement:()=>new Element(),querySelectorAll:()=>get('subjects').children},
    localStorage:{
      getItem:key=>{if(denyStorage)throw new Error('Blocked');return store.get(key)??null},
      setItem:(key,val)=>{if(denyStorage)throw new Error('Blocked');store.set(key,val)}
    },
    window:audio?{speechSynthesis:speech}:{},
    SpeechSynthesisUtterance:class{constructor(t){this.text=t}},
  });
  vm.runInContext('Math.random=()=>0.999999;',ctx); // deterministic question/option order
  vm.runInContext(code,ctx);
  return {ctx,get,log,cancel,store,utterances,
    select:s=>get('subjects').children.find(b=>b.dataset.subject===s).click(),
    seek:question=>{for(let i=0;i<50;i++){
      if(get('question').textContent===question)return;
      const option=get('options').children[0];
      assert.ok(option,'question not found: '+question);
      option.click();get('next').click();
    }assert.fail('question not found: '+question)},
    answer:text=>{const b=get('options').children.find(e=>e.textContent===text);assert.ok(b,'option: '+text);b.click()},
    saved:()=>JSON.parse(store.get(NEW)),
    inspect:expr=>JSON.parse(vm.runInContext('JSON.stringify('+expr+')',ctx))
  };
}
function test(name,fn){fn();console.log('PASS '+name)}
const expected={
 'en-time-0730':'It is seven thirty.','en-present-reads':'reads','en-under-table':'Under the table.',
 'en-listen-library':'圖書館','en-how-many':'I have three pencils.','en-rain-umbrella':'An umbrella.',
 'en-be-am':'am','en-listen-wednesday':'星期三',
 'math-place-thousands':'6','math-multiply-327-24':'7,848','math-divide-945-7':'135',
 'math-add-fractions-eighths':'5/8','math-add-decimals':'3.75','math-rectangle-area':'60 平方公分',
 'math-straight-angle':'180°','math-elapsed-time':'1 小時 25 分','math-km-m':'3250','math-candy-groups':'9',
 'math-add-fractions-fifths':'4/5','math-add-fractions-sevenths':'5/7',
 'science-light-variable':'照到的光量','science-condensation':'凝結','science-magnet-iron':'鐵釘',
 'science-sound-vibration':'物體振動','science-shadow':'影子','science-leaf-observation':'畫出葉脈並寫下觀察',
 'science-insect-legs':'6','science-sugar-dissolve':'糖仍在水中',
 'zh-sportsmanship':'有風度','zh-simile':'譬喻','zh-cause-effect':'所以','zh-dedication':'專心一致',
 'zh-lend-book':'我','zh-sequence':'事情的先後順序',
 'social-map-legend':'符號代表的事物','social-heritage':'了解歷史並愛護古蹟','social-fishing':'漁業與水產加工',
 'social-discussion':'聽取不同意見再討論','social-consumption':'理性消費',
 'art-orange':'橙色','art-beat':'規律的時間脈動','art-performance':'表情、動作與聲音',
 'life-plan':'列清單並安排時間','life-teamwork':'輪流說明再找共同方案','life-responsibility':'承認並想辦法修正',
 'health-warmup':'讓身體逐漸準備好','health-handwash':'用肥皂洗手','health-fairplay':'尊重裁判並冷靜溝通'
};
test('48 stable unique IDs, each keyed answer, 4 unique options and nonempty explanation',()=>{
  const a=app(), bank=a.inspect('BANK'), seen=new Set();
  for(const [subject,{q}] of Object.entries(bank)){
    a.select(subject);
    for(const [id,question,correct,...rest] of q){
      assert.match(id,/^[a-z0-9-]+$/);assert.ok(!seen.has(id),id);seen.add(id);
      assert.equal(correct,expected[id],id);
      assert.equal(new Set([correct,...rest.slice(0,3)]).size,4,id);
      assert.ok(rest[3],id+' explanation');
      assert.equal(a.get('question').textContent,question);
      assert.equal(a.get('options').children.length,4);
      a.answer(expected[id]);assert.match(a.get('feedback').textContent,/^答對了！/);
      assert.ok(a.get('feedback').textContent.includes(rest[3]));
      a.get('next').click();
    }
    if(q.length)assert.equal(a.get('question').textContent,'本輪練習完成！');
    else assert.equal(a.get('next').disabled,true);
  }
  assert.deepEqual([...seen].sort(),Object.keys(expected).sort());
  assert.equal(a.saved().attempts,48);assert.equal(a.saved().correct,48);
  assert.equal(a.get('accuracy').textContent,'100%');
});
test('wrong-answer review persists after reload, insertion and order reversal; success removes only same ID',()=>{
  const a=app();a.select('數學');a.seek('3/8 + 2/8 = ?');a.answer('5/16');
  assert.equal(a.saved().wrong['math-add-fractions-eighths'],true);
  // Deliberately mutate order and insert new question ahead of the old index,
  // with unique ID, without touching the frozen V0.1 map.
  const reordered=script.replace('const knownIds=',`BANK['數學'].q.unshift(['math-new-test','1 + 1 = ?','2','3','4','5','1+1=2']);BANK['數學'].q.reverse();const knownIds=`);
  const b=app(a.store,reordered);b.select('數學');b.get('review').click();
  assert.equal(b.get('question').textContent,'3/8 + 2/8 = ?');
  assert.equal(b.get('position').textContent,'第 1 / 1 題');
  b.answer('5/8');assert.deepEqual(b.saved().wrong,{});assert.equal(b.get('mistakes').textContent,0);
  const c=app(a.store,reordered);c.select('數學');c.get('review').click();
  assert.match(c.get('question').textContent,/沒有待複習/);
});
test('known V0.1 legacy indices migrate once against frozen mapping; unknowns ignored and original preserved',()=>{
  const st=storage({[OLD]:legacy});
  const reordered=script.replace('const knownIds=',`BANK['數學'].q.unshift(['math-new-test','1 + 1 = ?','2','3','4','5','1+1=2']);BANK['數學'].q.reverse();const knownIds=`);
  const a=app(st,reordered);
  assert.deepEqual(a.saved(),{attempts:3,correct:1,wrong:{'math-add-fractions-eighths':true,'en-present-reads':true},drafts:legacy.drafts});
  assert.deepEqual(JSON.parse(st.get(OLD)),legacy);
  a.select('數學');a.get('review').click();
  assert.equal(a.get('question').textContent,'3/8 + 2/8 = ?');
  a.answer('5/8');
  const b=app(st,reordered);assert.deepEqual(b.saved().wrong,{'en-present-reads':true});
  assert.equal(b.saved().attempts,4);assert.equal(b.saved().correct,2);
  b.get('essayMode').click();assert.equal(b.get('writing').value,'測試草稿');
});
test('both grammar answers cannot play before answering; post-answer speech works for right and wrong',()=>{
  const a=app();
  a.seek('She ___ a book every day.');
  assert.equal(a.get('listen').hidden,true);assert.equal(a.get('listen').onclick,null);
  const n=a.log.length;a.get('listen').click();assert.equal(a.log.length,n);
  a.answer('read');assert.equal(a.log.length,n);
  assert.equal(a.get('listen').hidden,false);assert.match(a.get('listen').textContent,/正確句子/);
  a.get('listen').click();assert.deepEqual(a.log.at(-1),['She reads a book every day.','en-US',.83]);
  assert.match(a.get('feedback').textContent,/再複習一下/);
  a.get('next').click();assert.ok(a.cancel.length);
  a.seek('I ___ hungry.');
  assert.equal(a.get('listen').hidden,true);assert.equal(a.get('listen').onclick,null);
  a.answer('am');assert.deepEqual(a.log.at(-1),['I am hungry.','en-US',.83]);assert.equal(a.get('listen').hidden,false);
  a.get('listen').click();assert.equal(a.log.at(-1)[0],'I am hungry.');
});
test('library and Wednesday remain genuine pre-answer listening; switching question clears stale handler',()=>{
  const a=app();a.seek('聽英文，選出中文意思。');
  assert.equal(a.get('listen').hidden,false);a.get('listen').click();assert.equal(a.log.at(-1)[0],'library');
  a.answer('醫院');assert.match(a.get('feedback').textContent,/library 是圖書館/);
  a.get('next').click();a.seek('聽英文，選中文。');
  a.get('listen').click();assert.equal(a.log.at(-1)[0],'Wednesday');
  a.select('數學');assert.equal(a.get('listen').hidden,true);assert.equal(a.get('listen').onclick,null);
  assert.equal(a.get('audioStatus').textContent,'');
});
test('unavailable speech leaves the correct written explanation intact; no exception',()=>{
  const a=app(storage(),script,false);a.seek('She ___ a book every day.');a.answer('reads');
  assert.match(a.get('audioStatus').textContent,/沒有支援/);assert.match(a.get('feedback').textContent,/第三人稱/);
});
test('repeated click cannot double count, wrong review separates subjects, progress and draft persist',()=>{
  const a=app();a.select('數學');a.answer('3');a.answer('3');
  assert.equal(a.saved().attempts,1);assert.equal(a.get('mistakes').textContent,1);
  a.select('英語');a.get('review').click();assert.match(a.get('question').textContent,/沒有待複習/);
  a.select('數學');a.get('review').click();assert.equal(a.get('question').textContent,'36,405 的千位數字是？');
  a.get('essayMode').click();a.get('writing').value='測試，文字。';a.get('writing').oninput();
  assert.match(a.get('count').textContent,/4$/);a.get('saveWriting').click();
  const b=app(a.store);b.get('essayMode').click();assert.equal(b.get('writing').value,'測試，文字。');
  assert.equal(b.saved().attempts,1);
});
test('storage denial does not prevent answering',()=>{
  const a=app(storage(),script,true,true);a.answer('It is seven thirty.');
  assert.match(a.get('feedback').textContent,/答對了/);assert.equal(a.get('attempts').textContent,1);
});
function submitFraction(a,n,d){
  a.get('fractionNumerator').value=String(n);a.get('fractionDenominator').value=String(d);
  assert.equal(typeof a.get('fractionForm').onsubmit,'function');
  let prevented=false;
  a.get('fractionForm').onsubmit({preventDefault(){prevented=true}});
  assert.equal(prevented,true);
}
test('fraction unit shows a distinct teaching example before numeric practice without logging an attempt',()=>{
  const a=app();a.select('數學');
  assert.equal(a.get('unitNav').hidden,false);a.get('fractionUnit').click();
  assert.equal(a.get('fractionLesson').hidden,false);assert.equal(a.get('exercise').hidden,true);
  assert.equal(a.get('fractionForm').hidden,true);assert.equal(a.get('attempts').textContent,0);
  assert.match(html,/示範：2\/6 \+ 3\/6 = \?/);
  assert.match(html,/= 5\/6/);
  a.get('beginFraction').click();
  assert.equal(a.get('fractionLesson').hidden,true);assert.equal(a.get('exercise').hidden,false);
  assert.equal(a.get('fractionForm').hidden,false);assert.equal(a.get('options').children.length,0);
  assert.equal(a.get('question').textContent,'3/8 + 2/8 = ?');assert.equal(a.get('position').textContent,'第 1 / 3 題');
  assert.equal(a.get('attempts').textContent,0);assert.equal(a.get('next').disabled,true);
});
test('numeric input validates without counting invalid values, explains wrong denominator and prevents duplicate submissions',()=>{
  const a=app();a.select('數學');a.get('fractionUnit').click();a.get('beginFraction').click();
  for(const [n,d] of [['',8],['a',8],[5,0],['2.5',8],[-5,8]]){
    submitFraction(a,n,d);assert.match(a.get('feedback').textContent,/尚未計入答題次數/);
    assert.equal(a.get('next').disabled,true);assert.equal(a.get('attempts').textContent,0);
  }
  submitFraction(a,5,16);
  assert.match(a.get('feedback').textContent,/分母不能相加/);
  assert.match(a.get('feedback').textContent,/答案是 5\/8/);
  assert.equal(a.saved().attempts,1);assert.equal(a.saved().correct,0);
  assert.equal(a.saved().wrong['math-add-fractions-eighths'],true);
  assert.equal(a.get('fractionNumerator').disabled,true);assert.equal(a.get('fractionSubmit').disabled,true);
  submitFraction(a,5,8);assert.equal(a.saved().attempts,1);
  a.get('next').click();
  assert.equal(a.get('question').textContent,'1/5 + 3/5 = ?');
  assert.equal(a.get('fractionNumerator').value,'');assert.equal(a.get('fractionSubmit').disabled,false);
  submitFraction(a,3,5);assert.match(a.get('feedback').textContent,/分母正確，再檢查分子/);
  assert.match(a.get('feedback').textContent,/答案是 4\/5/);
  a.get('next').click();assert.equal(a.get('question').textContent,'2/7 + 3/7 = ?');
  submitFraction(a,5,7);assert.match(a.get('feedback').textContent,/答對了！/);
  assert.equal(a.saved().correct,1);a.get('next').click();
  assert.equal(a.get('question').textContent,'本輪練習完成！');assert.equal(a.get('progress').style.width,'100%');
  assert.equal(a.get('fractionForm').hidden,true);
});
test('fraction wrong review persists through reload; only the unit wrong IDs are removed and other math mistakes survive',()=>{
  const a=app();a.select('數學');a.answer('3'); // unrelated math miss
  a.get('fractionUnit').click();a.get('beginFraction').click();submitFraction(a,5,16);
  const b=app(a.store);b.select('數學');b.get('fractionUnit').click();b.get('review').click();
  assert.equal(b.get('position').textContent,'第 1 / 1 題');assert.match(b.get('topic').textContent,/分數加法 · 錯題/);
  assert.equal(b.get('question').textContent,'3/8 + 2/8 = ?');submitFraction(b,5,8);
  assert.deepEqual(b.saved().wrong,{'math-place-thousands':true});b.get('next').click();
  b.get('review').click();assert.equal(b.get('question').textContent,'這個單元沒有待複習錯題。');
  assert.equal(b.get('fractionForm').hidden,true);assert.equal(b.get('next').disabled,true);
  b.get('normal').click();assert.equal(b.get('fractionForm').hidden,true);b.get('review').click();
  assert.equal(b.get('question').textContent,'36,405 的千位數字是？');
});
test('fraction lesson navigation keeps mixed practice, essay, and English controls independent',()=>{
  const a=app();a.select('數學');a.get('fractionUnit').click();a.get('beginFraction').click();submitFraction(a,5,8);
  const attempts=a.saved().attempts;a.get('fractionUnit').click();
  assert.equal(a.get('fractionLesson').hidden,false);assert.equal(a.saved().attempts,attempts);
  a.get('essayMode').click();assert.equal(a.get('fractionLesson').hidden,true);assert.equal(a.get('unitNav').hidden,true);assert.equal(a.get('fractionForm').hidden,true);
  a.select('英語');assert.equal(a.get('unitNav').hidden,true);assert.equal(a.get('fractionLesson').hidden,true);
  assert.equal(a.get('review').textContent,'錯題複習');assert.equal(a.get('options').children.length,4);
  a.select('數學');assert.equal(a.get('unitNav').hidden,false);assert.equal(a.get('fractionForm').hidden,true);
});
test('fraction unit metadata matches keyed answers and leaves original V0.1 mapping frozen',()=>{
  const a=app(),tasks=a.inspect('FRACTION_TASKS'),math=a.inspect("BANK['數學'].q");
  assert.equal(Object.keys(tasks).length,3);
  for(const [id,{left,right,denominator}] of Object.entries(tasks)){
    const row=math.find(r=>r[0]===id);assert.ok(row);
    assert.equal(row[1],left+'/'+denominator+' + '+right+'/'+denominator+' = ?');
    assert.equal(row[2],(left+right)+'/'+denominator);
  }
  const legacy=a.inspect("LEGACY_V01_IDS['數學']");assert.equal(legacy.length,10);assert.deepEqual(legacy,math.slice(0,10).map(q=>q[0]));
});
test('genuine listening permits an unscored skip when speech is absent; ordinary reading and grammar cannot skip',()=>{
  const a=app(storage(),script,false);
  assert.equal(a.get('skipListening').hidden,true);
  a.seek('She ___ a book every day.');assert.equal(a.get('listen').hidden,true);
  assert.equal(a.get('skipListening').hidden,true);assert.equal(a.get('skipListening').onclick,null);
  a.seek('聽英文，選出中文意思。');
  const stateBefore=JSON.stringify(a.saved()),attempts=a.get('attempts').textContent;
  const accuracy=a.get('accuracy').textContent,mistakes=a.get('mistakes').textContent;
  assert.equal(a.get('skipListening').hidden,false);
  a.get('listen').click();assert.match(a.get('audioStatus').textContent,/沒有支援.*重試或跳過/);
  assert.match(a.get('listen').textContent,/重試/);
  a.get('listen').click();assert.match(a.get('audioStatus').textContent,/沒有支援/);
  const skip=a.get('skipListening').onclick;a.get('skipListening').click();skip();
  assert.match(a.get('feedback').textContent,/已跳過本題.*不計入/);
  assert.equal(a.get('skipSummary').textContent,'本輪已跳過 1 題（不計分）');
  assert.equal(a.get('next').disabled,false);assert.equal(a.get('skipListening').hidden,true);
  assert.equal(a.get('skipListening').onclick,null);assert.equal(a.get('listen').hidden,true);
  assert.ok(a.get('options').children.every(x=>x.disabled&&!x.classes.has('good')&&!x.classes.has('bad')));
  a.answer('圖書館');assert.equal(JSON.stringify(a.saved()),stateBefore);
  assert.equal(a.get('attempts').textContent,attempts);assert.equal(a.get('accuracy').textContent,accuracy);assert.equal(a.get('mistakes').textContent,mistakes);
  a.get('next').click();assert.equal(a.get('question').textContent,'How many pencils do you have?');
  assert.equal(a.get('skipListening').hidden,true);assert.equal(a.get('skipSummary').hidden,false);
  a.select('數學');assert.equal(a.get('skipSummary').hidden,true);assert.equal(a.get('skipListening').hidden,true);
});
test('async listening failure signals retry, stale/canceled callbacks cannot overwrite a new utterance or the next question',()=>{
  const a=app(storage(),script,true,false,{cancel:us=>us.at(-1)?.onerror?.({error:'canceled'})});
  a.seek('聽英文，選出中文意思。');a.get('listen').click();
  const failed=a.utterances.at(-1);assert.equal(failed.text,'library');
  failed.onerror({error:'voice-unavailable'});
  assert.match(a.get('audioStatus').textContent,/語音播放失敗.*重試或跳過/);
  assert.match(a.get('listen').textContent,/重試/);
  failed.onend();assert.match(a.get('audioStatus').textContent,/語音播放失敗/);
  a.get('listen').click();const retry=a.utterances.at(-1);assert.notEqual(retry,failed);
  assert.equal(retry.text,'library');assert.match(a.get('audioStatus').textContent,/正在嘗試播放/);
  failed.onerror({error:'canceled'});assert.match(a.get('audioStatus').textContent,/正在嘗試播放/);
  retry.onstart();assert.match(a.get('audioStatus').textContent,/播放中/);
  retry.onend();assert.match(a.get('audioStatus').textContent,/播放完畢/);
  a.answer('醫院');assert.match(a.get('feedback').textContent,/library 是圖書館/);
  assert.equal(a.get('skipListening').hidden,true);
  retry.onerror({error:'late'});assert.equal(a.get('audioStatus').textContent,'');
  a.get('next').click();failed.onerror({error:'late'});assert.equal(a.get('audioStatus').textContent,'');
  assert.equal(a.saved().wrong['en-listen-library'],true);
});
test('synchronous speak and cancel errors do not cause blank page; retry or skip remain available',()=>{
  let failure=true;
  const a=app(storage(),script,true,false,{cancel:()=>{throw Error('cancel unavailable')},speak:u=>{if(failure&&u.text==='Wednesday')throw Error('speak unavailable')}});
  a.seek('聽英文，選中文。');a.get('listen').click();assert.match(a.get('audioStatus').textContent,/語音播放失敗/);
  assert.equal(a.get('skipListening').hidden,false);
  failure=false;a.get('listen').click();const u=a.utterances.at(-1);assert.equal(u.text,'Wednesday');
  u.onstart();u.onend();assert.match(a.get('audioStatus').textContent,/播放完畢/);
  const before=JSON.stringify(a.saved());a.get('skipListening').click();a.get('next').click();
  assert.equal(JSON.stringify(a.saved()),before);assert.equal(a.get('question').textContent,'本輪練習完成！');
  assert.equal(a.get('progress').style.width,'100%');assert.match(a.get('skipSummary').textContent,/跳過 1 題/);
  a.get('next').click();assert.equal(a.get('skipSummary').hidden,true);
});
test('skip in wrong-answer review preserves original wrong ID and persisted counters; later correct response clears it',()=>{
  const st=storage({[NEW]:{attempts:7,correct:4,wrong:{'en-listen-library':true,'math-add-fractions-eighths':true},drafts:{}}});
  const a=app(st);a.get('review').click();assert.equal(a.get('question').textContent,'聽英文，選出中文意思。');
  const before=JSON.stringify(a.saved());a.get('listen').click(); // no start/end callback delivered
  assert.match(a.get('audioStatus').textContent,/正在嘗試播放/);
  const pending=a.utterances.at(-1);a.get('skipListening').click();pending.onerror({error:'late'});
  assert.equal(a.get('audioStatus').textContent,'');a.get('next').click();
  assert.equal(a.get('question').textContent,'本輪練習完成！');assert.equal(JSON.stringify(a.saved()),before);
  const b=app(st);b.get('review').click();assert.equal(b.get('question').textContent,'聽英文，選出中文意思。');
  b.get('listen').click();b.answer('圖書館');assert.deepEqual(b.saved().wrong,{'math-add-fractions-eighths':true});
  assert.equal(b.saved().attempts,8);assert.equal(b.saved().correct,5);
});
test('only audio-only IDs skip; error after switching subjects or essay never leaks into non-listening panels',()=>{
  const a=app();a.seek('聽英文，選出中文意思。');
  assert.deepEqual(a.inspect('Array.from(LISTENING_ONLY)'),['en-listen-library','en-listen-wednesday']);
  a.get('listen').click();const pending=a.utterances.at(-1);a.select('自然科學');
  pending.onerror({error:'late'});assert.equal(a.get('audioStatus').textContent,'');assert.equal(a.get('skipListening').hidden,true);
  a.select('英語');a.seek('聽英文，選中文。');a.get('listen').click();const later=a.utterances.at(-1);
  a.get('essayMode').click();later.onerror({error:'late'});assert.equal(a.get('skipListening').hidden,true);assert.equal(a.get('audioStatus').textContent,'');
  a.select('英語');a.seek('I ___ hungry.');assert.equal(a.get('listen').hidden,true);assert.equal(a.get('skipListening').hidden,true);
  a.answer('is');assert.equal(a.get('listen').hidden,false);assert.equal(a.get('skipListening').hidden,true);
  a.get('listen').click();a.utterances.at(-1).onerror({error:'voice-unavailable'});
  assert.match(a.get('audioStatus').textContent,/語音播放失敗/);assert.ok(!a.get('audioStatus').textContent.includes('跳過'));
  assert.match(a.get('feedback').textContent,/I 搭配 am/);
});
test('two consecutive unscored listening skips: no stats are created, no answer reveals, and each needs a separate Next',()=>{
  const onlyListening=script.replace('const knownIds=',"BANK['英語'].q=BANK['英語'].q.filter(row=>LISTENING_ONLY.has(row[0])); const knownIds=");
  const a=app(storage(),onlyListening,false);assert.equal(a.get('question').textContent,'聽英文，選出中文意思。');
  const firstSkip=a.get('skipListening').onclick;a.get('skipListening').click();firstSkip();
  assert.equal(a.get('question').textContent,'聽英文，選出中文意思。');assert.equal(a.get('skipSummary').textContent,'本輪已跳過 1 題（不計分）');
  assert.ok(!a.get('feedback').textContent.includes('圖書館'));
  a.get('next').click();assert.equal(a.get('question').textContent,'聽英文，選中文。');assert.equal(a.get('skipListening').hidden,false);
  a.get('skipListening').click();assert.ok(!a.get('feedback').textContent.includes('星期三'));
  a.get('next').click();assert.match(a.get('question').textContent,/本輪練習完成/);
  assert.equal(a.get('skipSummary').textContent,'本輪已跳過 2 題（不計分）');
  assert.equal(a.get('attempts').textContent,0);assert.equal(a.get('accuracy').textContent,'—');assert.equal(a.get('mistakes').textContent,0);
  assert.equal(a.store.has(NEW),false);
});
console.log('19 regression groups passed (VM/mock only; not browser rendering).');
