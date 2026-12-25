export function evaluate(data, needs, weights) {
  const scale=weights.reduce((sum,n)=>sum+n,0)
  return data.platforms.map(p=>{
    const counts=data.groups.map(group=>Object.keys(group.keys).filter(key=>p.proof[key]).length)
    const points=counts.reduce((sum,n,i)=>sum+n*weights[i]/Object.keys(data.groups[i].keys).length,0)
    const gaps=needs.filter(key=>!p.proof[key])
    return {...p,counts,gaps,score:scale?Math.round(points*100/scale):null}
  }).sort((a,b)=>a.gaps.length-b.gaps.length || b.score-a.score || a.name.localeCompare(b.name,'en'))
}
export function readState(data,hash) {
  const q=new URLSearchParams(hash.replace(/^#/,''))
  const job=data.jobs.find(j=>j[0]===q.get('job'))||data.jobs[0]
  const allowed=Object.assign({},...data.groups.map(g=>g.keys),data.extras)
  const needs=[...new Set((q.get('need')??job[3]).split(/[, ]/).filter(k=>Object.hasOwn(allowed,k)))]
  const weights=/^[0-5]{3}$/.test(q.get('w'))?[...q.get('w')].map(Number):[...job[4]]
  const rows=evaluate(data,needs,weights)
  const id=rows.find(p=>p.id===q.get('pick'))?.id??rows[0].id
  const other=rows.find(p=>p.id!==id&&p.id===q.get('vs'))?.id??rows.find(p=>p.id!==id).id
  return {job:job[0],needs,weights,id,other,view:q.get('tab')==='table'?'table':'map'}
}
export function encodeState(s) {
  return '#'+new URLSearchParams({job:s.job,need:s.needs.join(','),w:s.weights.join(''),pick:s.id,vs:s.other,tab:s.view})
}

export function costEstimate(rate,units,extra){
  if([rate,units,extra].some(x=>x==null||String(x).trim()===''||!Number.isFinite(Number(x))||Number(x)<0))return null
  if(!Number.isSafeInteger(Number(units))||Number(units)<1)return null
  const month=Number(rate)*Number(units)+Number(extra)
  return Number.isFinite(month)?{month,day:month/30}:null
}
