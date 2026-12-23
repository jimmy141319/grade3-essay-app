/* Release identity is visible in the parent area and available to same-origin QA. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dist=process.argv[2]||path.join(__dirname,'../dist')
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8')
const app=fs.readFileSync(path.join(dist,'app.js'),'utf8')
const marker='sprout4-candidate-20261223-a'

assert.match(html,/id="buildInfo4"/,'parent area must expose the candidate identity')
assert.match(app,new RegExp("const candidate4='"+marker+"'"),'app must own one stable candidate marker')
assert.match(app,/window\.sproutCandidate4=candidate4/,'QA must be able to read the same marker at runtime')
assert.match(app,/buildInfo4'\)\.textContent='候選識別：'\+candidate4/,'visible text must use the runtime marker')
console.log('PASS candidate fingerprint visible and runtime-readable:',marker)
