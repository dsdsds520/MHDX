const security=[
 ['12/04','08:24','紧急','烟感告警','教学楼 · 一层','待处理'],
 ['12/04','08:13','严重','入侵告警','北侧周界','待处理'],
 ['12/03','16:42','普通','手报告警','图书馆 · 一层','已处理'],
 ['12/03','14:07','提醒','温感告警','实验楼 · 一层','已处理']]
const dorms=[[327,248],[288,231],[243,175],[309,270],[218,164],[262,205]].map(([a,b],i)=>[(i+1)+'号宿舍楼',a,b])
const traffic=[['10:16','超时停车','地面停车区','DEMO-V02'],['09:42','识别未匹配','东门','DEMO-V01']]
const environment=[['DEMO-02','图书馆 · B 点位','CO 偏高','53 ppm','50 ppm','09:18'],['DEMO-01','图书馆 · A 点位','CO₂ 偏高','1120 ppm','1000 ppm','09:15']]
const devices=[['11:14','新风机组','风压偏低','普通','处理中'],['09:46','风机盘管','反馈异常','提醒','已处理']]
function grid(title,cols,data,filters=[],initialRow){
 show(title,'<div class="row">'+filters.map(i=>'<select aria-label="'+cols[i]+'">'+opt(['全部'+cols[i],...new Set(data.map(r=>r[i]))])+'</select>').join('')+'</div><div id="list"></div>',true)
 function update(){
 const rows=data.filter(row=>[...article.querySelectorAll('select')].every((s,i)=>!s.selectedIndex||s.value===row[filters[i]]))
 $('#list').innerHTML=rows.length?table(cols,rows):'<p>没有符合筛选条件的记录</p>'
 }
 if(initialRow)article.querySelectorAll('select').forEach((select,i)=>select.value=initialRow[filters[i]])
 article.querySelector('.row').onchange=update;update()
}
function alertList(){grid('告警列表',['日期','时间','级别','告警类型','告警地点','状态'],security,[0,3,2,5])}
function access(index){show('宿舍楼人员通行记录 · 演示数据','<div class="people-detail"></div>',true);peopleRecords(article.firstChild,dorms[index][0])}
function events(){grid('异常车辆与异常停车',['发生时间','异常类型','出入口或停车区','关联记录'],traffic,[1,2])}
function env(){grid('室内环境告警',['设备 ID','位置','类型','实测值','参考值','时间'],environment,[1,2])}
function monitor(index=0){
 const cams=els('svg').filter(s=>s.getAttribute('width')==='414'||s.getAttribute('width')==='331')
 if(!cams.length)return
 const media=cams[index].cloneNode(true)
 const ref=media.querySelector('use')
 if(ref)ref.replaceWith(el('#campusView').cloneNode(true))
 media.removeAttribute('width');media.removeAttribute('height')
 show('出入口监控 · '+two(index+1),'<div class="monitor">'+media.outerHTML+'</div><div class="row">'+cams.map((a,i)=>'<button aria-pressed="'+(i===index)+'">监控 '+two(i+1)+'</button>').join('')+'</div>',true)
 article.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>monitor(i))
}
function jumpMonitor(){go('06');monitor()}
function alarmTrendHover(){
 const chart=el('#趋势'),cursor=el('#趋势指示')
 const points=[...chart.querySelectorAll('circle[r="2.95"]')].map(dot=>{
 const x=+dot.getAttribute('cx'),y=+dot.getAttribute('cy')
 return {x,y,label:dot.previousElementSibling,count:Math.round((130-y)*8/70)}
 })
 let active
 function hide(){
 if(!active)return
 active.label.removeAttribute('style')
 active=null
 cursor.setAttribute('visibility','hidden')
 }
 // 曲线和时间标签上方有两个不同的点击区域，统一在 SVG 上处理悬停。
 svg.addEventListener('pointermove',e=>{
 const matrix=chart.getScreenCTM()
 const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
 if(x<0||x>470||y<32||y>166)return hide()
 const point=points[Math.round((x-30)/82)]
 if(active===point)return
 hide()
 active=point
 point.label.style.fill='#f6fcff'
 // 复用原图的光圈和数字，将竖线底端保持在横轴上。
 cursor.setAttribute('transform','translate('+(point.x-194)+' '+(point.y-60)+')')
 cursor.querySelector('path').setAttribute('d','M194 60V'+(190-point.y))
 cursor.querySelector('text').textContent=point.count
 cursor.setAttribute('visibility','visible')
 })
 svg.addEventListener('pointerleave',hide)
 svg.addEventListener('pointerdown',hide)
}
function panels(){
 if(page==='03')alarmTrendHover()
 if(!detail){
 const actions={'摄像头':jumpMonitor,'视频墙':jumpMonitor,'闸机可视':jumpMonitor,'通行记录':events,'环境监测':()=>go('10'),'环境告警':env,'消防设施':()=>go('04'),'紧急报警':alertList}
 if(!['01','03','05','07'].includes(page))menu(actions)
 const maps={
 '01':[[0,85,530,204,'06','人员出入统计'],[0,289,530,188,'12','能源详情'],[0,477,530,230,'04','设备统计'],[3000,89,536,205,'08','车位详情'],[3000,304,536,172,'08','车辆通行'],[3000,476,536,216,'08','分时车流']],
 '03':[[0,463,538,255,alertList,'告警摘录'],[0,85,538,373,'04','告警详情'],[3000,85,530,610,'04','安防设备详情']],
 '05':[[0,85,530,610,'06','进校人员详情'],[3000,85,530,610,'06','访客与重点区域']],
 '07':[[0,85,530,205,'08','车位详情'],[0,290,530,190,events,'异常记录'],[0,480,530,223,'08','停车场分区'],[3000,85,530,608,'08','车流分析']],
 '09':[[0,85,530,615,'10','设备运行详情'],[3000,85,530,615,'10','设备告警详情']]}
 for(let [x,y,w,h,action,label]of maps[page]||[]){
 const area=hit(x,y,w,h,typeof action==='function'?action:()=>go(action),label)
 // 首页的透明跳转区域覆盖了两个数字，按实际显示位置分别高亮。
 if(x===0 && y===85 && el('#人员出入 .pass-count')){
 const counts=els('#人员出入 .pass-count')
 area.onpointermove=e=>{
 for(const count of counts){
 const r=count.getBoundingClientRect()
 count.classList.toggle('highlight',e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom)
 }
 }
 area.onpointerleave=()=>counts.forEach(count=>count.classList.remove('highlight'))
 }
 }
 if(page==='01')hit(3370,297,138,51,()=>{go('08');monitor()},'查看出入口监控')
 return
 }
 if(page==='02')for(let j=0;j<2;j++)hit(2660+j*415,532,391,164,()=>monitor(j),'监控 '+two(j+1))
 if(page==='04'){
 hit(304,482,540,48,alertList,'筛选告警')
 security.forEach((row,j)=>hit(47,562+37.5*j,785,37,()=>show(row[3],pairs(['日期','时间','级别','告警类型','告警地点','处理状态'].map((n,i)=>[n,row[i]]))),'查看'+row[3]))
 }
 if(['06','08'].includes(page)){
 for(let j=0;j<4;j++)hit(1266+(j%2)*511,294+Math.floor(j/2)*206,490,193,()=>monitor(j),'监控 '+two(j+1))
 hit(2130,239,150,44,()=>monitor(),'选择监控区域')
 if(page==='06')dorms.forEach((r,j)=>hit(2960,550+26.43*j,535,26.43,()=>access(j),r[0]+'通行记录'))
 else{
 hit(595,480,590,234,events,'全部异常记录')
 hit(3256,479,230,50,()=>grid('今日分时车流',['时间','进场','出场'],[40,101,128,93,88,58].map((a,i)=>[two(i+7)+':00',a,[28,64,75,80,71,56][i]])),'查看分时车流')
 }
 }
 if(page==='10'){
 hit(2450,240,152,46,()=>{go('12');el('[data-key=records]').onclick(new Event("click"))},'能耗告警')
 hit(2605,240,252,46,()=>grid('今日设备告警摘录',['时间','设备','告警类型','级别','状态'],devices,[3,4]),'筛选设备告警')
 hit(2039,328,804,136,()=>grid('今日设备告警摘录',['时间','设备','告警类型','级别','状态'],devices,[3,4]),'设备告警详情')
 hit(2039,477,804,231,env,'筛选室内环境告警')
 }
}
function alarm(i){
 const [time,level,title,object,id,duration,status,scope,k,msg,handling,ref]=alarms[i]
 show(title,pairs([['告警对象',object+'　'+id],['级别',level],['处理状态',status],['影响范围',scope],['持续时长',duration],['接收时间',time],['通知记录',msg||'—'],['处理记录',handling||'—']])+(k?'<button id="node">定位拓扑　›</button>':''))
 if(k)$('#node').onclick=()=>go('t'+k)
}
let linkTrafficTimer
function linkTrend(index){
 const title=el('#下行流量趋势分组')
 if(!title)return
 const chart=title.parentElement
 title.querySelector('text').textContent='流量趋势'
 const end=[...chart.querySelectorAll('text')].find(t=>t.textContent==='12:30')
 const ceiling=index<2?2100:600
 // 原图的六个点按链路总量读取，再按演示比例拆分。
 const samples=[...chart.querySelectorAll('circle')].slice(0,6).map(dot=>
 Math.round((137-Number(dot.getAttribute('cy')))*ceiling/89))
 while(end.nextElementSibling)end.nextElementSibling.remove()
 const shares=[.36,.44,.32,.41,.34]
 const up=shares.map((f,i)=>Math.round(samples[i]*f))
 const down=up.map((v,i)=>samples[i]-v)
 // 为独立图例行留出空间，保留各链路自己的刻度。
 const axes=make('g',{transform:'translate(0 17)','data-flow-axis':'1'})
 const unit=title.nextElementSibling
 // 与核心网络流量图统一四条网格线的间距，保留时间标签基线。
 let tick=0
 while(unit.nextElementSibling){
 const item=unit.nextElementSibling
 if(tick<4){
 const y=137-tick*86/3
 if(item.localName==='text')item.setAttribute('transform','translate(32 '+(y+5)+') scale(0.94 1)')
 if(item.localName==='path'){
 item.setAttribute('d','M44 '+y+'h399')
 tick++
 }
 }
 axes.append(item)
 }
 chart.append(axes)
 const fills=make('g')
 chart.append(fills)
 function series(inbound,values){
 const color=inbound?'#67f8c4':'#5adfff',x=inbound?191:335
 const legend=make('text',{x:x+29,y:52,fill:color,'font-size':14.5})
 legend.textContent=inbound?'下行':'上行'
 const reading=make('text',{x:x+70,y:53,fill:color,'font-family':'DIN Alternate, Arial Narrow, Arial','font-size':19,'font-weight':700})
 const area=make('path',{fill:inbound?'url(#greenArea)':'url(#flowArea)'})
 fills.append(area)
 const line=make('path',{fill:'none',stroke:color,'stroke-width':2.4,'stroke-dasharray':inbound?'none':'6 4'})
 chart.append(make('path',{d:'M'+x+' 47h21',stroke:color,'stroke-width':2.2,'stroke-dasharray':inbound?'none':'5 3'}),legend,reading,line)
 const dots=samples.map((_,i)=>{
 const dot=make('circle',{cx:46+i*78.8,r:3.2,fill:'#081d31',stroke:color,'stroke-width':1.8})
 chart.append(dot)
 return dot
 })
 const tip=make('g')
 tip.append(make('circle',{r:21,fill:inbound?'url(#greenflash)':'url(#azure)',opacity:.52}),
 make('circle',{r:6.5,fill:'none',stroke:color,opacity:.91}),make('circle',{r:3,fill:'#f6fcff'}))
 chart.append(tip)
 return latest=>{
 values[5]=latest
 reading.textContent=(latest/1000).toFixed(2)
 const ys=values.map(v=>154-v*86/ceiling)
 let d='M46 '+ys[0]
 ys.forEach((y,i)=>{
 const x=46+i*78.8
 dots[i].setAttribute('cy',y)
 if(i)d+=' C'+(x-52)+' '+ys[i-1]+' '+(x-26)+' '+y+' '+x+' '+y
 })
 area.setAttribute('d',d+' V154 H46Z')
 line.setAttribute('d',d)
 tip.setAttribute('transform','translate(440 '+ys[5]+')')
 }
 }
 const updateDown=series(true,down)
 const updateUp=series(false,up)
 return (a,b)=>{updateUp(a);updateDown(b);svg.dispatchEvent(new Event('trafficrefresh'))}
}
let flowFrame
function animateLinkTraffic(totals){
 const tracks=[]
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(const index of totals.keys()){
 const side=index%2?1:-1
 const lower=index>=2
 const source=lower?(index<4?1218:2318):1768
 const span=lower?275:550
 const top=lower?397:223,bottom=lower?470:303
 const period=lower?154:267
 const route=el('[data-route="node'+(index+1)+'"]')
 const layer=route?.previousElementSibling
 if(!layer?.querySelector('ellipse'))continue
 // 复用原有光点图层，保持自适应布局的图层顺序和链路点击区域。
 layer.replaceChildren()
 layer.removeAttribute('transform')
 layer.setAttribute('pointer-events','none')
 const left=Math.min(source,source+side*span)-16
 const w=span+32,h=bottom-top+32
 const box=make('foreignObject',{x:left,y:top-16,width:w,height:h,'pointer-events':'none'})
 const canvas=document.createElement('canvas')
 canvas.width=w*2
 canvas.height=h*2
 canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none'
 const ctx=canvas.getContext('2d')
 ctx.setTransform(2,0,0,2,0,0)
 box.append(canvas)
 layer.append(box)
 const lanes=[]
 tracks.push({ctx,w,h,lanes})
 for(const up of [true,false]){
 const color=up?'#5adfff':'#67f8c4'
 const y=(lower?415:239)+(up?-4:4)
 const x=source+side*(span+(up?4:-4))
 const start=source+side*4
 const path=up
 ? `M${x} ${bottom} V${y+14} Q${x} ${y} ${x-side*14} ${y} H${start+side*14} Q${start} ${y} ${start} ${top}`
 : `M${start} ${top} Q${start} ${y} ${start+side*14} ${y} H${x-side*14} Q${x} ${y} ${x} ${y+14} V${bottom}`
 // 只在进入拓扑时采样曲线路径，逐帧绘制时无需再查询 SVG。
 const guide=make('path',{d:path})
 const length=guide.getTotalLength()
 const points=[]
 const labelX=source+side*(span/2+(lower?(original?42:28):0))
 const half=original?78:78*1.56
 for(let i=0;i<=Math.ceil(length);i++){
 const p=guide.getPointAtLength(Math.min(i,length))
 const gap=Math.max(Math.abs(p.x-labelX)-half,Math.abs(p.y-(lower?415:239))-16)
 points.push({x:p.x-left,y:p.y-top+16,a:Math.min(1,Math.max(0,gap/13),i/15,Math.max(0,length-i)/15)})
 }
 const speed=(76+totals[index]*.022)*(up ? .91 : 1)
 lanes.push({points,length,period,speed,color,phase:index*39+(up?period*.46:0)})
 }
 // 双向流光替代原来固定朝下的箭头。
 for(let g=layer.previousElementSibling;g?.localName==='g'&&g.querySelector('path[d="M-5-4L0 2L5-4"]');g=g.previousElementSibling){
 g.setAttribute('visibility','hidden')
 }
 }

 function draw(time){
 for(const {ctx,w,h,lanes} of tracks){
 ctx.clearRect(0,0,w,h)
 ctx.lineCap='round'
 for(const {points,length,period,speed,color,phase} of lanes){
 const position=(time*.001*speed+phase)%period
 for(let head=position;head<length+52;head+=period){
 // 相邻采样点间插值，低速运动也保留亚像素精度。
 const n=Math.floor(head),f=head-n
 ctx.strokeStyle=color
 ctx.beginPath()
 let last
 for(let j=52;j>=0;j-=2){
 const p=points[n-j],q=points[n-j+1]
 if(!p||!q)continue
 const x=p.x+(q.x-p.x)*f,y=p.y+(q.y-p.y)*f
 const strength=1-j/52
 if(last){
 ctx.beginPath()
 ctx.moveTo(last.x,last.y)
 ctx.lineTo(x,y)
 ctx.globalAlpha=p.a*strength*strength*.85
 ctx.lineWidth=.6+strength*1.9
 ctx.stroke()
 }
 last={x,y}
 }
 if(!last||head>=length)continue
 const {x,y}=last
 ctx.globalAlpha=points[n].a
 const before=points[Math.max(0,n-1)],after=points[n+1]
 const angle=Math.atan2(after.y-before.y,after.x-before.x)
 ctx.save()
 ctx.translate(x,y)
 ctx.rotate(angle)
 ctx.scale(1.4,.6)
 const glow=ctx.createRadialGradient(0,0,0,0,0,7)
 glow.addColorStop(0,color)
 glow.addColorStop(.35,color+'66')
 glow.addColorStop(1,color+'00')
 ctx.fillStyle=glow
 ctx.fillRect(-7,-7,14,14)
 ctx.restore()
 ctx.fillStyle='#efffff'
 ctx.beginPath()
 ctx.ellipse(x,y,3.6,1.15,angle,0,Math.PI*2)
 ctx.fill()
 }
 }
 }
 flowFrame=requestAnimationFrame(draw)
 }
 flowFrame=requestAnimationFrame(draw)
}
function showLinkTraffic(){
 const selected=Number(page.slice(1))-1
 const updateTrend=linkTrend(selected)
 // 离线演示没有分方向采样。以链路当前总流量为上限，模拟上下行流量。
 const totals=[540,1680,310,260,460,280]
 animateLinkTraffic(totals)
 const labels=[]
 for(const group of els('g[data-hit]')){
 const name=group.querySelector('text')?.textContent
 if(!/^LINK-0[1-6]$/.test(name))continue
 const index=Number(name.slice(-1))-1
 // 下层链路向各自的接入端移动，窄屏将流量放在链路下方。
 const lower=index>=2
 if(lower){
 const offset=(index%2?1:-1)*(original?42:28)
 group.setAttribute('transform','translate('+offset+' 0)')
 }
 const trafficRow=make('g')
 if(lower&&!original)trafficRow.setAttribute('transform','translate(0 89)')
 group.append(trafficRow)
 const style={'font-family':'Arial, Microsoft YaHei, sans-serif',stroke:'#0a2137',
 'stroke-width':3,'paint-order':'stroke'}
 const unit=make('text',{...style,x:0,y:-51,'text-anchor':'middle','font-size':14,fill:'#b7cdda'})
 unit.textContent='模拟流量 · Mb/s'
 trafficRow.append(unit)
 function direction(x,color,up){
 const arrow=make('path',{d:'M0 7V-7M-5 -2L0 -7L5 -2',fill:'none',stroke:color,
 'stroke-width':2.4,'stroke-linecap':'round','stroke-linejoin':'round',
 transform:'translate('+x+' -34) scale(1 '+(up?1:-1)+')'})
 const value=make('text',{...style,x:x+12,y:-27,'font-size':19,'font-weight':700,fill:color})
 trafficRow.append(arrow,value)
 return value
 }
 labels.push({up:direction(-66,'#5adfff',true),down:direction(10,'#67f8c4',false),index})
 }
 function refresh(){
 const tick=Math.floor(Date.now()/3000)
 for(const {up,down,index} of labels){
 const rate=Math.round(totals[index]*(.42+.08*Math.sin(tick*.7+index*2)))
 up.textContent=rate
 down.textContent=totals[index]-rate
 if(index===selected)updateTrend?.(rate,totals[index]-rate)
 }
 }
 refresh()
 linkTrafficTimer=setInterval(refresh,3000)
}
function ict(){
 const topology=page.startsWith('t')
 if(topology)showLinkTraffic()
 if(!detail){
 menu({'网络拓扑':()=>go('t2'),'三维校园':()=>go('13'),'综合管理':()=>go('14')})
 for(const g of els('[data-hit],[data-route]')){
 let id=(g.dataset.hit||g.dataset.route).slice(-1)
 bind(g,()=>go('t'+id),(g.dataset.route?'查看网络路径 ':'查看网络节点 ')+id)
 }
 if(!topology){
 ;[2,5,3].forEach((k,i)=>hit(3024,540+i*52,467,49,()=>go('t'+k),'查看链路 '+k))
 hit(33,535,478,73,()=>alarm(1),'汇聚节点 B 告警')
 hit(33,610,478,78,()=>alarm(5),'图书馆接入告警')
 }else hit(3024,558,485,142,()=>go('14'),'查看告警记录')
 }else{
 const next=page==='more'
 rowBoxes[+next].forEach((box,j)=>hit(2740,245+box.top*1.18,767,box.height*1.18-2,()=>alarm(next?j+4:j),'告警记录 '+(j+1)))
 hit(next?3329:3455,669,57,55,()=>go(next?'14':'more'),next?'上一页':'下一页')
 ;[2,5,3,6,1].forEach((n,i)=>hit(30,543+i*35,565,34,()=>go('t'+n),'定位链路 '+n))
 hit(672,245,646,455,()=>go('t2'),'查看 LINK-02')
 }
}

// Enlarge a chart using the original SVG contents and the active tab state.
function enableCharts(){
 const indices={
 '02':[22,26,30,34], '04':[22,26,30,34,38], '06':[22,26,34,38],
 '08':[22,26,34,38], '10':[19,23,27,35], '12':[37,38,39,40,41,42,43],
 '14':[52,62,63,67,68], '16':[60,61,62,63,66,67]
 }
 for(let i of indices[page==='more'?'14':page]||[]){
 const g=roots[i],name=g.querySelector('text')?.textContent
 if(!name)continue
 const lights=[...g.querySelectorAll('ellipse[fill="url(#titleLight)"]')]
 lights.forEach(e=>e.style.display='none')
 const {x,y,width,height}=g.getBBox()
 lights.forEach(e=>e.style.display='')
 g.prepend(make('rect',{x,y,width,height,fill:'transparent'}))
 const expand=()=>{
 const copy=g.cloneNode(true)
 copy.removeAttribute('transform')
 const frame=make('svg',{'class':'expanded',xmlns:ns})
 frame.append(copy)
 for(let e of [copy,...copy.querySelectorAll('[id],[data-action],[role]')]){
 for(let a of ['id','tabindex','role','data-action','data-key','aria-label'])e.removeAttribute(a)
 e.style.cursor='default'
 }
 for(let e of frame.querySelectorAll('ellipse[fill="url(#titleLight)"]'))e.remove()
 show('图表查看',frame.outerHTML,true)
 const v=article.querySelector('svg'),r=v.getBBox()
 v.setAttribute('viewBox',[r.x-12,r.y-12,r.width+24,r.height+24].join(' '))
 installChartHover(v)
 }
 bind(g,expand,'放大查看'+name)
 g.classList.add('inspect')
 }
}
