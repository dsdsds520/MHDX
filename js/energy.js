function energy(){
 const D=energyData,m=D.模块数据,e=D.交互数据,q=$,heat=heatmap,alarms=m.能耗告警设备.demo.records
 function calendarHover(){
 const title=el('#能耗日历分组')||el('#年度能耗日历分组')
 if(!title)return
 const cells=[...title.parentElement.querySelectorAll('rect')].filter(r=>
  +r.getAttribute('y')>40&&+r.getAttribute('width')<20&&+r.getAttribute('height')>14)
 if(cells.length!==heat.days.length)return
 const hint=q('#hint'),grid=new Map()
 const cx=r=>+r.getAttribute('x')+Number(r.getAttribute('width'))/2
 const cy=r=>+r.getAttribute('y')+Number(r.getAttribute('height'))/2
 const dx=cx(cells[7])-cx(cells[0]),dy=cy(cells[1])-cy(cells[0])
 const x0=cx(cells[0]),y0=cy(cells[0])-heat.days[0].row*dy
 heat.days.forEach((day,i)=>grid.set(day.col*7+day.row,{day,cell:cells[i]}))
 let active
 function clear(){
 if(!active)return
 active.classList.remove('heat-hover')
 active=null
 hint.textContent=''
 }
 // 首页有整块透明点击区，按日历的本地坐标查找日期，保留点击放大。
 svg.addEventListener('pointermove',event=>{
 const matrix=cells[0].getScreenCTM()
 if(!matrix)return clear()
 const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
 const row=Math.round((p.y-y0)/dy),col=Math.round((p.x-x0)/dx)
 const entry=row>=0&&row<7&&grid.get(col*7+row)
 if(!entry)return clear()
 const {cell,day}=entry
 if(active===cell)return
 clear()
 active=cell
 cell.classList.add('heat-hover')
 hint.textContent=day.date+'　星期'+heat.weekday[day.row]+' · '+(day.level===6?'未统计':'能耗'+heat.levels[day.level])
 const r=cell.getBoundingClientRect()
 hint.style.left=Math.max(8,Math.min(r.left+r.width/2-hint.offsetWidth/2,innerWidth-hint.offsetWidth-8))+'px'
 hint.style.top=(r.top>hint.offsetHeight+16?r.top-hint.offsetHeight-10:r.bottom+10)+'px'
 })
 for(const event of ['pointerleave','pointerdown','pointercancel'])svg.addEventListener(event,clear)
 }
 calendarHover()
 function swap(which,z){
 for(const g of els('[data-utility]'))if(!which||Number(g.dataset.utility)===which)g.style.display=+g.dataset.mode===z?'inline':'none'
 }
function openHeat(){
 const {days,levels,months,weekday}=heat,palette=heat.variants.B
 let svg='<svg viewBox="0 0 1140 228" fill="#cce1ee" text-anchor="middle" font-size="15">'
 months.forEach((m,i)=>{
  const subset=days.filter(d=>d.m===i)
  svg+='<text y="21" x="'+(47+(subset[0].col+subset.at(-1).col)*10.25)+'">'+m+'</text>'
 })
 weekday.forEach((d,i)=>svg+='<text x="13" y="'+(54+i*26)+'">'+d+'</text>')
 days.forEach(({date,row,col,level})=>svg+='<rect data-iso="'+date+'" x="'+(37+20.5*col)+'" y="'+(36+26*row)+'" width="17.75" height="23" rx="1.8" fill="'+palette[level]+'"/>')
 const legend=palette.map((c,i)=>'<span style="--tone:'+c+'">'+levels[i]+'</span>').join('')
 show('年度能耗日历','<div class="bands">'+legend+'</div>'+svg+'</svg><p id="reading" aria-live="polite">选择色块查看日期与能耗等级</p><p>当天尚未结束，和未来日期一同标为未统计。</p>')
 const lookup=new Map(days.map(v=>[v.date,v]))
 const trigger=e=>{
  const v=lookup.get(e.target.dataset.iso)
  if(!v)return
  q('article .chosen')?.classList.remove('chosen')
  e.target.classList.add('chosen')
  const day=+v.date.slice(-2),tens=['','十','二十','三十']
  q('#reading').textContent=months[v.m]+tens[Math.floor(day/10)]+Array.from(' 一二三四五六七八九')[day%10].trim()+'日　星期'+weekday[v.row]+'　·　'+(v.level===6?'未统计':'能耗'+levels[v.level])
 }
 const grid=q('article svg')
 grid.onpointerover=grid.onclick=trigger
}
function action(id){
 if(id==='calendar')return openHeat()
 if(id.startsWith('tab')){return swap(+id[3],+id[4])}
 if(id==='home')return go('11')
 if(id==='report')return show('校园碳排放报告',table(['统计周期','碳排放量','减排量','绿地固碳量'],e.报告记录.map(r=>[r.location,r.total,r.reduced,r.sinks]))+'<p>核算边界　'+e.报告核算边界+'<br>12 月数据统计至 12 月 4 日 12:30，11 月为整月数据。</p>')
 if(id==='records'||id.startsWith('alert')){
 const rows=id==='records'?alarms:[alarms[+id.slice(-1)]]
 return show('今日能耗告警',table(['时间','设备','位置','级别','类型','描述'],rows.map(a=>[a.时间,a.设备名称.replace(' ','<br>'),e.表计点位.find(x=>a.设备名称.includes(x.id)).location,a.级别,a.告警类型,a.描述]))+'<p></p>')
 }
 if(id.startsWith('meter')){
 const type=['电表','水表','天然气表'][+id.at(-1)]
 return show(type+'点位',table(['编号','表计','位置','表计读数'],e.表计点位.filter(x=>x.category===type).map(x=>[x.id,x.name,x.location,x.reading]))+'<p></p>')
 }
 if(id==='station')return show('智慧能源站',e.能源站设备与告警.demo.scenePoints.map(x=>'<h3>'+x.name+'　'+x.id+'</h3>'+table(['位置','状态',...x.readings.map(r=>r[0])],[[x.location,x.category,...x.readings.map(r=>r[1])]])+(x.alarm?'<p>历史告警　'+x.date+'　'+x.alarm+'</p>':'')).join(''))
 if(id==='project')return show('零碳项目','<p>等待接入学校的项目台账与评价标准。</p>'+table(['项目数据','当前状态'],[['评价依据与阶段','待确认'],['节能措施与关联能耗','待接入'],['项目减排量与碳抵消量','待接入'],['达标差距与改进路径','待评价']]))
 if(id==='rank0')return show('本月排放源排行',table(['排名','排放源'],D.展示数据.排放源前三.map((x,i)=>[i+1,x.名称]))+'<p>排放源占比待碳平台提供。</p>')
 const el=id.endsWith('1'),typ=el?'用电':'用水'
 const trend=m[el?'分区用电变化趋势分析':'分区用水趋势分析'].demo,arr=Object.entries({[trend.seriesTitle]:trend.series,...trend.companion})
 let svg='<svg viewBox="0 0 660 226" font-size="13" fill="#bcdbeb">',max=el?1800:450,X=i=>52+572*i/(trend.series.length-1),Y=v=>181-151*v/max
 for(let i=0;i<4;i++){const v=i*max/3;svg+='<path stroke="#8fbed144" d="M51 '+Y(v)+'H625"/><text x="42" text-anchor="end" y="'+(Y(v)+4)+'">'+v+'</text>'}
 trend.seriesLabels.forEach((x,i)=>svg+='<text text-anchor="middle" x="'+X(i)+'" y="205">'+x+'</text>')
 arr.forEach(([k,v],i)=>{const color=['#72e6ff','#91acff','#ffbc7a','#72edbf'][i];svg+='<text x="'+(52+i*145)+'" y="16" fill="'+color+'">● '+k+'</text><polyline stroke="'+color+'" stroke-width="2.6" fill="none" points="'+v.map((n,j)=>X(j)+','+Y(n)).join(' ')+'"/>'})
 show('分区'+typ+'趋势　'+(el?'kWh':'t'),svg+'</svg>'+table(['分区',...trend.seriesLabels],arr.map(([k,v])=>[k,...v]))+'<h3>本月分区'+typ+' TOP3</h3>'+table(['排名','分区',typ+'量'],D.展示数据.本月分区前三[typ].map(([name,v],j)=>[j+1,name,v.toLocaleString('en-US')+(el?' kWh':' t')])))
 const plot=article.querySelector('svg')
 plot.dataset.zone=max
 installChartHover(plot)
}
 const labels={calendar:'展开年度能耗日历',tab10:'用电全校按日',tab11:'用电分区分时',tab20:'用水全校按日',tab21:'用水分区按日',zone1:'分区用电明细',zone2:'分区用水明细',rank0:'排放源排行',rank1:'分区用电排行',rank2:'分区用水排行',records:'全部记录',alert0:'第一条告警',alert1:'第二条告警',report:'碳排报告'}
 for(let g of els('[data-key]'))bind(g,()=>action(g.dataset.key),labels[g.dataset.key])
 if(page==='11'){
 menu(Object.fromEntries(['电表可视','水表可视','气表可视','智慧能源站','零碳项目'].map((x,i)=>[x,()=>action(['meter0','meter1','meter2','station','project'][i])])))
 hit(3008,486,506,211,openHeat,'能耗日历')
 }
}
