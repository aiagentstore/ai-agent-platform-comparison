// Orthographic projection. Each bar spans a third of a platform lane.
const plot=$('#plot')
let yaw=.37, pitch=.53, dragging
function paint(){
  const w=plot.clientWidth,h=plot.clientHeight
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
  const n=rows.length, middle=(n-1)/2
  const scale=Math.min((w-32)/(n*ca+1.94*Math.abs(sa)),(h-68)/(3.65*cp+(n*Math.abs(sa)+1.94*ca)*sp))
  const project=([x,y,z])=>[w/2+(x*ca+z*sa)*scale,h/2+12+((1.67-y)*cp+(z*ca-x*sa)*sp)*scale]
  const points=ps=>ps.map(v=>project(v).join(',')).join(' ')
  const line=(a,b,color='#9087ca47',width=1)=>'<polyline points="'+points([a,b])+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>'
  const face=(ps,color,opacity=1,stroke='#ffffff28')=>'<polygon points="'+points(ps)+'" fill="'+color+'" fill-opacity="'+opacity+'" stroke="'+stroke+'" stroke-width=".7"/>'
  const label=(x,y,t,c,s)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="620" text-anchor="middle" fill="'+c+'">'+escapeText(t)+'</text>'
  const edge=n/2,back=-.97,front=.97,side=sa>0?-edge:edge
  let out='<defs>'+tones.map((c,i)=>'<linearGradient id="glass'+i+'" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity=".16"/></linearGradient>').join('')+'</defs>'
  for(let i=0;i<130;i++){
    const x=(i*371.123%w),y=(i*i*29.31%h)
    out+='<circle cx="'+x+'" cy="'+y+'" r=".8" fill="#c6bdff" opacity="'+(.07+(i%5)*.035)+'"/>'
  }
  out+=face([[-edge,0,back],[edge,0,back],[edge,0,front],[-edge,0,front]],'#292645',.76)
  for(let i=0;i<=n;i++)out+=line([i-edge,0,front],[i-edge,0,back])+line([i-edge,0,back],[i-edge,3.54,back],'#9898ff16')
  for(let j=0;j<=6;j++){
    const y=j*.59
    out+=line([-edge,y,back],[edge,y,back],'#aea0ff2c')+line([side,y,front],[side,y,back],'#aea0ff26')
    const [x,t]=project([side,y,back])
    if(j%2===0)out+=label(x+(sa>0?-8:8),t+3,String(j),'#9f9cb9',10)
  }
  const bars=[]
  let marker=''
  rows.forEach((p,k)=>{
    const x=k-middle,active=p.id===state.id
    if(active)out+=face([[x-.5,0,back],[x+.5,0,back],[x+.5,0,front],[x-.5,0,front]],'#9d86ff',.26,'#d4caff')
    const [a,b]=project([x,0,1.15])
    out+='<g data-id="'+p.id+'"><circle cx="'+a+'" cy="'+(b+6)+'" r="10" fill="'+(active?'#e4dfff':'#282944')+'"/>'+label(a,b+10,String(k+1),active?'#18132e':'#d9d3ff',11)+'</g>'
    let top=h,at=0
    p.counts.forEach((count,j)=>{
      const z=(j-1)*.56,mid=x+(j-1)*.084*Math.sign(yaw||1),y=Math.max(.035,count*.59)
      const l=mid-.083,r=mid+.083,f=z+.148,b=z-.148,s=sa>0?l:r
      const color=tones[j]
      const [tx,ty]=project([mid,y,z])
      if(ty<top){top=ty;at=tx}
      const grad='url(#glass'+j+')'
      const title=p.name+' · '+data.groups[j].label+' · '+count+'/6'
      const content=face([[s,0,b],[s,0,f],[s,y,f],[s,y,b]],grad,.55,color+'55')+
        face([[l,0,f],[r,0,f],[r,y,f],[l,y,f]],grad,.92,color+'85')+
        face([[l,y,f],[r,y,f],[r,y,b],[l,y,b]],color,1,'#ffffff82')
      let ticks=''
      for(let m=1;m<count;m++)ticks+=line([l,m*.59,f],[r,m*.59,f],'#060b245c',1)
      bars.push({depth:z*ca-mid*sa,svg:'<g data-id="'+p.id+'" opacity="'+(active?1:.84)+'"><title>'+escapeText(title)+'</title>'+content+ticks+'</g>'})
    })
    if(active){
      const size=w<470?11:13,ww=p.name.length*size*.57+26
      const cx=Math.max(ww/2+3,Math.min(w-ww/2-3,at)),cy=Math.max(16,top-34)
      marker='<path d="M'+cx+' '+(cy+12)+' L'+at+' '+(top-5)+'" stroke="#ded6ff"/><rect x="'+(cx-ww/2)+'" y="'+(cy-14)+'" width="'+ww+'" height="27" rx="8" fill="#282445" stroke="#c7b5ff"/>'+label(cx,cy+4,p.name,'#ffffff',size)
    }
  })
  plot.innerHTML=out+bars.sort((a,b)=>a.depth-b.depth).map(o=>o.svg).join('')+marker
}
function rotate(a,b){
  yaw=Math.max(-.99,Math.min(.99,a))
  pitch=Math.max(.18,Math.min(1.09,b))
  paint()
}
plot.onpointerdown=e=>{
  dragging={x:e.clientX,y:e.clientY,a:yaw,b:pitch,id:e.target.closest('[data-id]')?.dataset.id}
  plot.setPointerCapture(e.pointerId)
}
plot.onpointermove=e=>{
  if(!dragging)return
  const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y
  if(Math.abs(dx)+Math.abs(dy)>4){dragging.id=null;rotate(dragging.a+dx*.008,dragging.b+dy*.007)}
}
plot.onpointerup=()=>{const id=dragging?.id;dragging=null;if(id)pick(id)}
plot.onpointercancel=()=>{dragging=null}
plot.onkeydown=e=>{
  const delta={ArrowRight:[.08,0],ArrowLeft:[-.08,0],ArrowDown:[0,.08],ArrowUp:[0,-.08]}[e.key]
  if(delta){e.preventDefault();rotate(yaw+delta[0],pitch+delta[1])}
}
$('#center').onclick=()=>rotate(.37,.53)
new ResizeObserver(()=>{if(plot.clientWidth)paint()}).observe(plot)
