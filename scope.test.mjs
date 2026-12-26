import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readState,encodeState,evaluate,costEstimate} from './src/model.mjs'
const data=JSON.parse(readFileSync('docs/platforms.json','utf8'))
const keys=Object.assign({},...data.groups.map(g=>g.keys),data.extras)
const slugs=list=>{
  assert.equal(new Set(list).size,list.length)
  list.forEach(k=>assert.match(k,/^[a-z][a-z0-9-]*$/))
}
const https=url=>{
  const u=new URL(url)
  assert.equal(u.protocol,'https:')
  assert(!u.username&&!u.password)
}
test('every check has a platform-specific citation and note',()=>{
  slugs(data.platforms.map(p=>p.id))
  assert.equal(data.groups.length,3)
  for(const g of data.groups)assert.equal(Object.keys(g.keys).length,6)
  slugs([...data.groups.flatMap(g=>Object.keys(g.keys)),...Object.keys(data.extras)])
  for(const p of data.platforms){
    assert(p.name&&p.why&&p.caveat&&p.terms&&p.plan)
    assert(p.exampleUsd===null||Number.isFinite(p.exampleUsd)&&p.exampleUsd>=0)
    p.sources.forEach(https)
    for(const [k,[i,reason]] of Object.entries(p.proof)){
      assert(Object.hasOwn(keys,k)&&Number.isInteger(i)&&reason.trim().length>12)
      https(p.sources[i])
    }
  }
})
test('worked examples have sources and cannot change coverage or rank',()=>{
  const without=structuredClone(data)
  for(const p of without.platforms)delete p.workflow
  for(const p of data.platforms){
    const w=p.workflow
    if(!w)continue
    assert(data.jobs.some(j=>j[0]===w.job))
    assert(w.question&&w.value&&w.limits&&w.steps.length)
    for(const step of w.steps)assert(step.title&&step.action)
    assert.match(w.reviewed,/^\d{4}-\d{2}-\d{2}$/)
    assert(Number.isInteger(w.source))
    https(p.sources[w.source])
    https(w.guide)
  }
  for(const job of data.jobs){
    const rank=d=>evaluate(d,job[3].split(' '),job[4]).map(({id,counts,gaps,score})=>({id,counts,gaps,score}))
    assert.deepEqual(rank(data),rank(without))
  }
})
test('every task can be restored without changing requirements',()=>{
  slugs(data.jobs.map(j=>j[0]))
  for(const j of data.jobs){
    const s=readState(data,'#job='+j[0])
    assert.equal(s.needs.join(' '),j[3])
    assert.deepEqual(readState(data,encodeState(s)),s)
    assert(j[5].length>40)
  }
})
test('must-haves outrank sliders and unknowns stay explicit',()=>{
  for(const k of Object.keys(keys)){
    const ranked=evaluate(data,[k],[5,1,1])
    assert.equal(ranked[0].gaps.length,0,k)
    for(const p of ranked)assert.deepEqual(p.gaps,p.proof[k]?[]:[k])
  }
})
test('the category formula uses equal checks and handles disabled weights',()=>{
  for(const p of evaluate(data,[],[0,2,0]))assert.equal(p.score,Math.round(p.counts[1]*100/6))
  for(const p of evaluate(data,[],[0,0,0]))assert.equal(p.score,null)
  const shuffled={...data,platforms:[...data.platforms].reverse()}
  assert.deepEqual(evaluate(data,[],[3,3,3]),evaluate(shuffled,[],[3,3,3]))
})
test('invalid URL selections cannot inject evidence or unknown platforms',()=>{
  const s=readState(data,'#job=no&need=web,web,__proto__,script&w=998&pick=no&vs=no&tab=no')
  assert.deepEqual(s.needs,['web'])
  assert.deepEqual(s.weights,data.jobs[0][4])
  assert.notEqual(s.id,s.other)
  assert.equal(s.view,'map')
})
test('cost model counts subscriptions, keeps unknowns separate from free and adds extras once',()=>{
  assert.deepEqual(costEstimate('20',2,5),{month:45,day:1.5})
  assert.deepEqual(costEstimate(0,1,0),{month:0,day:0})
  for(const args of [[null,1,0],['',1,0],[1,0,0],[1,1.5,0],[1,1,-1]])assert.equal(costEstimate(...args),null)
})
test('field trials require three logged days and public evidence',()=>{
  for(const r of data.runs){
    assert(data.platforms.some(p=>p.id===r.platform))
    assert(data.jobs.some(j=>j[0]===r.job))
    assert(r.plan&&r.region&&r.days.length===3&&r.instructions)
    assert.match(r.date,/^\d{4}-\d{2}-\d{2}$/)
    assert(['completed','blocked','stopped'].includes(r.outcome))
    https(r.evidence)
    for(const day of r.days){
      assert(day.result&&day.change&&Number.isFinite(day.minutes)&&day.minutes>=0)
      assert(Array.isArray(day.interventions))
      assert(day.extraUsd===null||Number.isFinite(day.extraUsd)&&day.extraUsd>=0)
    }
  }
})
test('standalone page embeds the current dataset and omits remote scripts',()=>{
  const html=readFileSync('docs/index.html','utf8')
  assert(html.includes(JSON.stringify(data).replaceAll('<','\\u003c')))
  assert(!/<script[^>]+ src=|<link /i.test(html))
})

test('comparison has the same title on GitHub, on the page and in link previews',()=>{
  const html=readFileSync('docs/index.html','utf8')
  const readme=readFileSync('README.md','utf8')
  const name='AI Agent Platform Comparison'
  assert.equal(readme.split('\n')[0],'# '+name)
  assert(html.includes('<title>'+name+'</title>'))
  assert(html.includes('<h1>'+name+'</h1>'))
  assert(html.includes('property="og:title" content="'+name+'"'))
  assert(readme.includes('https://aiagentstore.github.io/ai-agent-platform-comparison/'))
})
