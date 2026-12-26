const $=q=>document.querySelector(q)
const tones=['#90ffe0','#bc9dff','#ffb667']
const names=Object.assign({},...data.groups.map(g=>g.keys),data.extras)
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const body=$('#body'),modal=$('dialog')
let state=readState(data,location.hash),rows
const job=()=>data.jobs.find(j=>j[0]===state.job)
const current=()=>rows.find(p=>p.id===state.id)
function add(parent,tag,text='',cls=''){
  const node=document.createElement(tag)
  node.textContent=text
  node.className=cls
  parent.append(node)
  return node
}
function button(parent,text,fn,cls=''){
  const node=add(parent,'button',text,cls)
  node.onclick=fn
  return node
}
function source(parent,p,i,label){
  externalLink(parent,p.sources[i],label)
}
function externalLink(parent,url,label){
  const a=add(parent,'a',label+' ↗')
  a.href=url
  a.target='_blank'
  a.rel='noopener noreferrer'
}
function dialog(title){
  body.replaceChildren()
  add(body,'h3',title)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
function evidence(p,k){
  dialog(names[k])
  add(body,'h2',p.name)
  const proof=p.proof[k]
  if(proof){
    add(body,'p',proof[1])
    source(body,p,proof[0],'Read vendor documentation')
  }else add(body,'p','Unverified for this product. Ask the vendor for a demonstration on your plan before relying on this step.')
  add(body,'p','Reviewed '+data.reviewed+' · Documentation only. Test your own account, permissions and workload.')
}
function chooseJob(value){
  state=readState(data,'#job='+value+'&tab='+state.view)
  render()
}
function pick(id){
  if(state.other===id)state.other=state.id
  state.id=id
  render()
  if(innerWidth<=760)$('#card').scrollIntoView({block:'nearest'})
}
function edit(){
  dialog('What must your agent do?')
  add(body,'p','Choose any combination. A platform with fewer unverified requirements appears first.')
  const boxes=[]
  for(const g of [...data.groups,{label:'Specific needs',keys:data.extras}]){
    add(body,'h2',g.label)
    for(const [key,text] of Object.entries(g.keys)){
      const label=add(body,'label')
      const box=add(label,'input')
      box.type='checkbox';box.value=key;box.checked=state.needs.includes(key)
      label.append(text)
      boxes.push(box)
    }
  }
  button(body,'Apply requirements',()=>{
    state.needs=boxes.filter(b=>b.checked).map(b=>b.value)
    modal.close()
    render(true)
  },'bright')
}
function setup(){
  $('#stamp').textContent=data.platforms.length+' platforms · Vendor docs reviewed '+data.reviewed
  for(const j of data.jobs)add($('#job'),'option',j[1]).value=j[0]
  $('#job').onchange=e=>chooseJob(e.target.value)
  $('#edit').onclick=edit
  $('#reset').onclick=()=>chooseJob(state.job)
  data.groups.forEach((g,i)=>{
    const word=add($('.legend'),'span')
    word.style.setProperty('--tone',tones[i])
    add(word,'i')
    word.append(g.label)
    const wrap=add($('#weights'),'div')
    wrap.style.setProperty('--tone',tones[i])
    const label=add(wrap,'label',g.label,'spread')
    const slider=add(wrap,'input')
    slider.type='range';slider.min=0;slider.max=5
    label.htmlFor=slider.id='w'+i
    const output=add(label,'output')
    output.id='out'+i
    slider.oninput=()=>{state.weights[i]=Number(slider.value);render(true)}
  })
  for(const view of ['map','table'])$('#'+view).onclick=()=>{state.view=view;render()}
  $('#method').onclick=$('#about').onclick=method
  $('#test').onclick=trial
  $('#export').onclick=$('#download').onclick=()=>save('platforms.json',data)
  $('#copy').onclick=async()=>{
    const local=location.protocol==='file:'
    const url=local?location.hash:location.href
    try{
      await navigator.clipboard.writeText(url)
      $('#copy').textContent='Copied ✓'
      setTimeout(()=>$('#copy').textContent='Copy view ↗',1800)
    }catch{window.prompt('Copy this view',url)}
    if(location.protocol==='file:'){
      dialog('Local preview')
      add(body,'p','Append this fragment to another copy of the HTML file to restore the same view.')
      const input=add(body,'input')
      input.style.width='100%';input.value=location.hash;input.readOnly=true;input.select()
    }
  }
  window.onhashchange=()=>{state=readState(data,location.hash);render()}
}
function save(name,value){
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function render(best=false){
  rows=evaluate(data,state.needs,state.weights)
  if(best){state.id=rows[0].id;state.other=rows[1].id}
  history.replaceState(null,'',encodeState(state))
  $('#job').value=state.job
  $('.taskSelect span').textContent=job()[1]
  $('#description').textContent=job()[2]
  const chips=$('#chips')
  chips.replaceChildren()
  for(const k of state.needs){
    const tag=button(chips,names[k],()=>{state.needs=state.needs.filter(v=>v!==k);render(true)})
    tag.setAttribute('aria-label','Remove '+names[k])
    add(tag,'span','×')
  }
  if(!state.needs.length)button(chips,'+ Add requirements',edit)
  state.weights.forEach((n,i)=>{$('#w'+i).value=n;$('#out'+i).textContent=n})
  const grid=state.view==='table'
  $('#grid').hidden=grid===false
  $('#scene').hidden=$('#card').hidden=grid
  $('#map').setAttribute('aria-pressed',!grid)
  $('#table').setAttribute('aria-pressed',grid)
  if(grid){matrix();return}
  const total=state.needs.length,hit=rows.filter(p=>!p.gaps.length).length
  $('#summary').textContent=total?(hit?hit+' of '+rows.length+' with all '+total+' documented':'Closest match · '+(total-rows[0].gaps.length)+' of '+total):'Weighted coverage'
  const rank=$('#rank')
  rank.replaceChildren()
  rows.forEach((p,i)=>{
    const btn=button(rank,'',()=>pick(p.id))
    btn.setAttribute('aria-pressed',p.id===state.id)
    add(btn,'b',String(i+1).padStart(2,'0'))
    add(btn,'strong',p.name)
    if(total&&p.score!==null)add(btn,'small',p.score+'%')
    add(btn,'span',total?(total-p.gaps.length)+'/'+total:p.score===null?'—':p.score+'%',p.gaps.length?'dim':'')
  })
  card()
  paint()
}
function card(){
  const p=current(),wrap=$('#card')
  wrap.replaceChildren()
  const top=add(wrap,'div','','spread')
  add(top,'div',p.id==='teams'?'Publisher’s platform':'Selected platform','eyebrow')
  const score=button(top,p.score===null?'No weights':p.score+'% weighted',method,'sub')
  score.title='How priorities affect the ranking'
  add(wrap,'h3',p.name)
  add(wrap,'p',p.why)
  if(p.workflow?.job===state.job)button(wrap,'See a worked example →',()=>workflow(p),'example')
  add(wrap,'h2',state.needs.length?'Your requirements':'Category coverage')
  for(const k of state.needs){
    const ok=!!p.proof[k],b=button(wrap,'',()=>evidence(p,k),'check')
    add(b,'b',ok?'✓':'?',ok?'good':'gap')
    b.append(names[k])
    add(b,'span',ok?'Source ↗':'Check')
  }
  if(!state.needs.length)data.groups.forEach((g,i)=>add(wrap,'p',g.label+' · '+p.counts[i]+'/6'))
  const offer=add(wrap,'div','','offer')
  add(offer,'strong',p.plan);add(offer,'p',p.terms)
  button(offer,'Plan sources ↗',()=>sources(p),'sub')
  add(wrap,'p',p.caveat)
  button(wrap,'Compare side by side',pair,'bright')
  button(wrap,'Try this task ↗',trial,'outline')
}
function workflow(p){
  const w=p.workflow
  dialog(w.question)
  add(body,'div',p.name+' · Example only · Excluded from scoring','eyebrow')
  add(body,'p',w.value)
  for(const step of w.steps){
    add(body,'h2',step.title)
    add(body,'p',step.action)
  }
  add(body,'p',w.limits)
  add(body,'p','Reviewed '+w.reviewed+' · Vendor documentation and publisher UI review','sub')
  source(body,p,w.source,'Vendor features')
  externalLink(body,w.guide,'Workflow guide and limits')
}
function sources(p){
  dialog(p.name)
  add(body,'h2',p.plan)
  for(const t of [p.terms,p.caveat])add(body,'p',t)
  p.sources.forEach((url,i)=>source(add(body,'p'),p,i,new URL(url).hostname+' · '+decodeURIComponent(url.split('/').filter(Boolean).pop().split('?')[0]).replaceAll('-',' ')))
}
function matrix(){
  const wrap=$('.scroll')
  const offsets=[wrap.scrollLeft,wrap.scrollTop]
  wrap.replaceChildren()
  const table=add(wrap,'table'),head=add(add(table,'thead'),'tr')
  add(head,'th','Requirement')
  for(const p of rows)button(add(head,'th'),p.name,()=>{state.view='map';pick(p.id)})
  const tbody=add(table,'tbody')
  for(const label of ['Must-haves','Weighted','Access']){
    const tr=add(tbody,'tr')
    add(tr,'td',label)
    for(const p of rows){
      const cell=add(tr,'td')
      if(label==='Access')button(cell,p.plan,()=>sources(p),'sub')
      else cell.textContent=label==='Weighted'?(p.score===null?'—':p.score+'%'):state.needs.length?(state.needs.length-p.gaps.length)+'/'+state.needs.length:'—'
    }
  }
  for(const k of new Set([...state.needs,...Object.keys(names)])){
    const row=add(tbody,'tr')
    add(row,'td',names[k],state.needs.includes(k)?'good':'')
    for(const p of rows){
      const ok=p.proof[k]
      const b=button(add(row,'td'),ok?'✓':'—',()=>evidence(p,k),ok?'good':'sub')
      b.setAttribute('aria-label',[p.name,names[k],ok?'documented':'unverified'].join(' · '))
    }
  }
  wrap.scrollTo(...offsets)
}
function pair(){
  const a=current(),b=rows.find(p=>p.id===state.other)
  dialog(a.name+' vs.')
  const heading=add(body,'div','','compareChoice')
  heading.append(body.querySelector('h3'))
  const choice=add(heading,'select')
  choice.setAttribute('aria-label','Second platform')
  for(const p of rows.filter(p=>p!==a))add(choice,'option',p.name).value=p.id
  choice.value=b.id
  choice.onchange=()=>{state.other=choice.value;render();pair();$('#body select').focus()}
  costTable(a,b)
  const table=add(body,'table'),head=add(table,'tr')
  for(const t of ['Compare',a.name,b.name])add(head,'th',t)
  const line=(name,fn)=>{
    const tr=add(table,'tr')
    add(tr,'td',name)
    for(const p of [a,b])fn(add(tr,'td'),p)
  }
  line('Access',(td,p)=>{add(td,'strong',p.plan);add(td,'p',p.terms);button(td,'Sources ↗',()=>sources(p),'sub')})
  line('Check first',(td,p)=>td.textContent=p.caveat)
  line('Weighted',(td,p)=>td.textContent=p.score===null?'—':p.score+'%')
  for(const k of new Set([...state.needs,...Object.keys(names)])){
    line(names[k],(td,p)=>{
      if(!p.proof[k]){add(td,'span','Check with vendor','sub');return}
      const [i,why]=p.proof[k]
      source(td,p,i,why)
    })
  }
}
function method(){
  dialog('How to read the map')
  for(const text of [
    'Each numbered cluster is one platform in shortlist order. Each colored bar counts documented checks out of six. Use Evidence to see the individual checks and sources.',
    'Your selected must-haves count first. A question mark means the reviewed sources did not verify the feature. It can still exist. A check may depend on plan, region, account permissions or setup.',
    'Weighted coverage averages the three category fractions using your sliders, rounded to the nearest percent. Ties use alphabetical order. Zero weights disable this tie-break. Specific needs such as WhatsApp only affect the must-have count.',
    'Weights of 3, 2 and 5 give team operations half of the weighted percentage. These numbers measure documentation coverage. They cannot predict task success, speed or days without intervention.',
    'AI Agent Store maintains this comparison, sells AI Agent Teams and chose the initial team scenario. Other tasks can favor other platforms. Prices refer to example access paths. Confirm usage, overages and eligibility before choosing.',
    'Reviewed '+data.reviewed+'. Vendor documentation and field trials are separate. Submitted runs do not affect rank.']){
      add(body,'p',text)
    }
  button(body,'See all checks',()=>{modal.close();state.view='table';render()},'bright')
}
function trial(){
  const p=current(),j=job()
  dialog('Try it · '+p.name)
  add(body,'h2',j[1])
  add(body,'p',j[5])
  add(body,'p','Use a sandbox and synthetic data. Keep payments and external sending disabled. Repeat for three days with one input change. Log elapsed time, every intervention and actual usage charges. Stop on any unapproved action.')
  const runs=data.runs.filter(r=>r.platform===p.id&&r.job===state.job)
  add(body,'h2',runs.length+' submitted runs')
  for(const r of runs){
    const link=add(body,'a',r.date+' · '+r.outcome+' ↗')
    link.href=r.evidence
  }
  if(!runs.length)add(body,'p','No hands-on result has been submitted for this combination.')
  button(body,'Download trial worksheet ↓',()=>save(p.id+'-'+j[0]+'.json',{platform:p.id,job:j[0],instructions:j[5],requirements:state.needs,plan:'',region:'',date:'',days:[],outcome:'',evidence:''}),'bright')
}

function costTable(a,b){
  add(body,'h2','What would a month cost?')
  add(body,'p','Enter USD per subscription or seat, how many you need and total monthly extras such as AI overages. Include existing license costs only if relevant. Free entry assumes your tasks fit the allowance.')
  const grid=add(body,'div','','estimate')
  for(const p of [a,b]){
    const box=add(grid,'div')
    add(box,'strong',p.name)
    const fields=['Base USD','Subscriptions','Extras USD'].map((label,i)=>{
      const wrap=add(box,'label',label)
      const input=add(wrap,'input')
      input.type='number'; input.min=i===1?'1':'0';input.step=i===1?'1':'.01'
      input.placeholder='Enter cost'
      input.value=[p.exampleUsd??'',1,0][i]
      return input
    })
    const note=add(box,'p','','good')
    function update(){
      const cost=costEstimate(...fields.map(f=>f.value))
      note.textContent=cost?'$'+cost.month.toFixed(2)+'/mo · $'+cost.day.toFixed(2)+'/day':'Check all three inputs'
    }
    fields.forEach(f=>f.oninput=update)
    update()
  }
  add(body,'p','30-day estimate. Subscription count depends on your plan and workload. Pricing edits stay in this dialog. Changing platforms resets them.','sub')
}
