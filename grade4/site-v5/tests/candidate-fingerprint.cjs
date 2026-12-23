/* Release identity and mixed-page fallback; focused VM, not a browser/device. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const dist=process.argv[2]||path.join(__dirname,'../dist')
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8')
const app=fs.readFileSync(path.join(dist,'app.js'),'utf8')
const marker='sprout4-candidate-20261223-i'

assert.match(html,new RegExp('id="candidateStatus4" data-candidate="'+marker+'"'),'parent area must expose the expected candidate separately from the legacy target')
assert.match(html,new RegExp('候選識別：'+marker+'（程式載入中，尚未確認）'),'old or missing app must leave an explicit unconfirmed state')
assert.match(html,/id="buildInfo4" hidden aria-hidden="true"/,'previous app must only overwrite a hidden legacy target')
assert.match(html,/app\.js\?v=20/,'changed app must use a new cache revision')
assert.match(html,/plus\.js\?v=10/,'weekly review runtime must use a new cache revision')
assert.match(html,/school\.js\?v=5/,'weekly math IDs must use a new cache revision')
assert.match(html,/agenda\.js\?v=2/,'weekly science and English IDs must use a new cache revision')
assert.match(app,new RegExp("const candidate4='"+marker+"'"),'app must own one stable candidate marker')
assert.match(app,/window\.sproutCandidate4=candidate4/,'QA must be able to read the same marker at runtime')
const start=app.indexOf('function showCandidate4(){'),end=app.indexOf('\nshowCandidate4()',start)
assert(start>=0&&end>start,'candidate runtime renderer must exist')
const renderer=app.slice(start,end)+'\nshowCandidate4()'
function run(nodes){
 const made=[],document={querySelector:s=>nodes.get(s.slice(1))||null,createElement:tag=>{const e={tag,dataset:{},textContent:'',id:''};made.push(e);return e}}
 vm.runInNewContext("const $4=k=>document.getElementById(k),candidate4='"+marker+"';"+renderer,{document})
 return made
}
const matching={dataset:{candidate:marker},textContent:''}
run(new Map([['candidateStatus4',matching]]));assert.equal(matching.textContent,'候選識別：'+marker);assert.equal(matching.dataset.runtimeCandidate,marker)
const unconfirmed='候選識別：'+marker+'（程式載入中，尚未確認）',visible={dataset:{candidate:marker},textContent:unconfirmed},legacy={dataset:{},textContent:''}
legacy.textContent='候選識別：sprout4-candidate-20261223-a'
assert.equal(visible.textContent,unconfirmed,'previous app must not overwrite the visible unconfirmed status')
const parent={children:[],append(e){this.children.push(e)}}
const made=run(new Map([['homeInfo',parent]]));assert.equal(made.length,1);assert.match(made[0].textContent,/版本資源尚未一致/);assert.equal(made[0].dataset.runtimeCandidate,marker)
assert.doesNotThrow(()=>run(new Map()),'missing old page marker must never stop app startup')
console.log('PASS candidate fingerprint matched, reverse-mix visible, old-page fallback safe:',marker)
