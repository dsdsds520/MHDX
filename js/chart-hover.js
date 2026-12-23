'use strict'
// Chart coordinates stay local to each SVG group, including adaptive and enlarged views.
function installChartHover(root){
 const charts=[],rings=[]
 const num=(e,k)=>Number(e.getAttribute(k))
 const coords=e=>{
 const m=/translate\(([-.\d]+)[ ,]+([-.\d]+)/.exec(e.getAttribute('transform')||'')
 return {x:m?+m[1]:num(e,'x'),y:m?+m[2]:num(e,'y'),text:e.textContent,node:e}
 }
 const numeric=t=>/^[\d,]+(?:\.\d+)?$/.test(t.text)
 const time=t=>/^\d\d[:/]\d\d$/.test(t.text)
 const palette=['#72e6ff','#70edbf','#91beff','#ffce85']
 const number=v=>Math.round(v).toLocaleString('en-US')
 const nearest=(items,x)=>items.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a)
 const direct=(group,tag)=>[...group.children].filter(e=>e.localName===tag)
 function register(g,columns,base,top,hide=[]){
 if(!columns.length)return
 const xs=columns.map(c=>c.x)
 const pad=columns.length>1?Math.min(40,(xs[1]-xs[0])/2):27
 charts.push({g,columns,base,top,left:xs[0]-pad,right:xs.at(-1)+pad,
 bottom:Math.max(base+12,...columns.map(c=>(c.label?.y||0)+6)),hide})
 }
 // Only the raw series is missing from the exported SVG. Read its cubic endpoints
 // and use the same units as the visible scale or the corresponding detail chart.
 function lines(g,name,labels){
 const unique=new Map()
 for(const path of direct(g,'path')){
 const d=path.getAttribute('d')||''
 if(path.getAttribute('fill')!=='none'||d.split(' C').length<4)continue
 const points=d.slice(1).split(' C').map(p=>{
 const [x,y]=p.trim().split(/\s+/).slice(-2).map(Number)
 return {x,y}
 })
 if(points.every(p=>Number.isFinite(p.x+p.y)))unique.set(d,points)
 }
 const curves=[...unique.values()]
 const flow=['流量趋势','端口流量趋势','核心网络流量'].includes(name)
 const split=name==='分区能耗'
 const quality=name==='链路质量'
 const baseline=flow?154:quality?165:split?161:0
 if(name==='流量趋势'){
 const axis=direct(g,'g').find(el=>el.hasAttribute('data-flow-axis'))
 if(axis)labels=labels.concat(direct(axis,'text').map(coords))
 }
 const ticks=labels.filter(time)
 if(!curves.length&&!split)return
 const count=split?ticks.length:curves[0].length
 if(!count||(!ticks.length&&name!=='访客入校统计'))return
 const dots=direct(g,'circle')
 if(split){
 for(let i=0;i<dots.length;i+=count)curves.push(dots.slice(i,i+count).map(dot=>({x:num(dot,'cx'),y:num(dot,'cy'),color:dot.getAttribute('stroke')})))
 }
 const base=baseline||({'分时车流':count===6&&ticks[0].x===40?150:ticks[0].y-29,'分时人流趋势':172,'访客入校统计':122,'本月碳排趋势':139,'今日分时告警':ticks[0].y===163?136:ticks[0].y-27,'本月每日告警':ticks[0].y-27}[name]||ticks[0].y-27)
 const hide=[]
 const current=direct(g,'path').filter(p=>/^M[\d.]+ [\d.]+L[\d.]+ [\d.]+$/.test(p.getAttribute('d')))
 for(const p of current){
 const [x,y,x2,y2]=p.getAttribute('d').match(/[\d.]+/g).map(Number)
 if(x===x2&&y2-y>9&&Math.abs(y2-base)<4)hide.push(p)
 }
 if(['分时人流趋势','分时车流'].includes(name)){
 hide.push(...direct(g,'path').filter(p=>p.getAttribute('d')?.includes('L129 53H141')))
 hide.push(...labels.filter(t=>t.x===147&&numeric(t)).map(t=>t.node))
 }
 if(!flow&&!split&&!quality){
 hide.push(...direct(g,'ellipse').filter(e=>num(e,'cy')>35&&num(e,'rx')>=18))
 hide.push(...dots.filter(e=>num(e,'r')>=7))
 }
 const columns=curves[0].map(({x},i)=>{
 const label=ticks.find(t=>Math.abs(t.x-x)<3)
 const pts=curves.map((curve,j)=>{
 const p=curve[i]
 if(!p)return
 let value,color=p.color||palette[j]
 const linked=labels.find(t=>numeric(t)&&Math.abs(t.x-x)<2&&
 (name==='每日进出校趋势'&&j?t.y>p.y&&t.y-p.y<30:t.y<p.y&&p.y-t.y<=18))
 if(flow){
 color=j?'#5adfff':'#67f8c4'
 const max=Number(labels.find(t=>numeric(t)&&t.x===32&&t.y<80)?.text)
 value=y=>((154-y)*max/86).toFixed(2)
 }else if(split)value=number((161-p.y)*(count===6?24:6))
 else if(quality){
 color=j?'#91beff':'#5adfff'
 value=j?((126-p.y)/120+.3).toFixed(2)+'%':((58-p.y)/2.25+16).toFixed(0)+' ms'
 }else if(name==='分时车流'||name==='分时人流趋势'){
 color=j?'#72e6ff':'#91beff'
 value=number((base-p.y)*(name==='分时人流趋势'?1184/103:base===150?1/.73:128/(base- (base===190?68:69))))
 }else if(name==='访客入校统计')value=number((170.8-p.y)/1.48)
 else if(name==='本月碳排趋势')value=(18+(139-p.y)/12.5).toFixed(1)
 else if(name==='今日分时告警'&&!linked)value=number((base-p.y)/20)
 else if(linked)value=linked.text
 if(value==null)return
 if(linked&&!quality)hide.push(linked.node)
 const dot=dots.find(e=>Math.abs(num(e,'cx')-x)<.1&&Math.abs(num(e,'cy')-p.y)<.1)
 if(!flow&&dot?.getAttribute('stroke')?.startsWith('#'))color=dot.getAttribute('stroke')
 return {x,y:p.y,color,value,dot:flow&&name==='流量趋势'?dot:null}
 }).filter(Boolean)
 return {x,label,pts}
 }).filter(c=>c.pts.length)
 register(g,columns,base,flow?62:split?78:36,hide)
 }
 function bars(g,labels){
 const bars=direct(g,'rect').filter(r=>num(r,'width')>=9&&num(r,'height')>0&&num(r,'y')>30&&
 (/^url\(#(meter[ag]|outBar|gas|pipeBar|pipePeak|aquaBar|blueBar)\)$/.test(r.getAttribute('fill'))||
 (g.dataset.plot==='管顶埋深分布'&&r.getAttribute('fill')==='#ffc075')))
 if(!bars.length)return
 const grouped=new Map()
 let base=0
 for(const bar of bars){
 const x=num(bar,'x')+num(bar,'width')/2,y=num(bar,'y'),h=num(bar,'height')
 const digits=labels.find(t=>numeric(t)&&Math.abs(t.x-x)<6&&t.y<=y+1&&t.y>y-24)
 const below=labels.filter(t=>t.y>y+h+5&&t.y<=y+h+37&&!numeric(t))
 if(!below.length)continue
 const label=nearest(below,x)
 const value=digits?.text||({'烟感':216,'温感':94,'消防栓':78,'手报':52,'校区':74,'周界':38,'楼宇':108,'地下停车场':36})[label.text]
 if(value==null)continue
 const fill=bar.getAttribute('fill')
 const color=/meterg|pipePeak/.test(fill)?palette[1]:/outBar|blueBar/.test(fill)?palette[2]:/gas|ffc075/.test(fill)?palette[3]:palette[0]
 // 导出的峰值数字和顶部辉光仅用作数据来源，移入时再绘制。
 if(digits)digits.node.style.visibility='hidden'
 for(const light of direct(g,'ellipse')){
 if(Math.abs(num(light,'cx')-x)<1&&Math.abs(num(light,'cy')-y)<2)light.style.visibility='hidden'
 }
 bar.setAttribute('aria-label',label.text+' '+value)
 bar.style.opacity='.78'
 if(!grouped.has(label))grouped.set(label,{x:label.x,label,pts:[]})
 grouped.get(label).pts.push({x,y,color,value,bar})
 base=Math.max(base,y+h)
 }
 if(!grouped.size)return
 const columns=[...grouped.values()]
 const top=Math.min(...columns.flatMap(c=>c.pts.map(p=>p.y)))
 register(g,columns,base,Math.max(34,top-28))
 }
 function horizontal(g,labels){
 const rows=new Map()
 for(const bar of direct(g,'rect')){
 const w=num(bar,'width'),h=num(bar,'height'),x=num(bar,'x'),y=num(bar,'y')+h/2
 if(w<3||h<6||h>13||y<35||!bar.getAttribute('fill')?.startsWith('url('))continue
 const texts=labels.filter(t=>Math.abs(t.y-y-6)<6)
 const label=texts.find(t=>!numeric(t)&&!t.text.endsWith('%'))
 if(!label)continue
 const left=label.x>x+w
 const color=left?palette[0]:palette[2]
 if(!rows.has(label))rows.set(label,{x:label.x,label,pts:[],texts})
 const row=rows.get(label)
 row.pts.push({bar,x:left?x:x+w,y,color})
 }
 for(const row of rows.values()){
 const right=Math.max(...row.texts.map(t=>t.x),...row.pts.map(p=>p.x))
 charts.push({g,columns:[row],base:row.pts[0].y,top:row.pts[0].y-12,bottom:row.pts[0].y+12,
 left:0,right:right+32,hide:[],horizontal:true})
 }
 }
 if(root.dataset.zone){
 const labels=direct(root,'text').map(coords).filter(time)
 const sets=direct(root,'polyline').map(line=>line.getAttribute('points').split(' ').map(pair=>{
 const [x,y]=pair.split(',').map(Number)
 return {x,y,color:line.getAttribute('stroke'),value:number((181-y)*Number(root.dataset.zone)/151)}
 }))
 register(root,labels.map((label,i)=>({label,x:label.x,pts:sets.map(set=>set[i])})),181,29)
 }
 for(const g of root.querySelectorAll('g')){
 const children=[...g.children]
 if(!children.some(n=>n.localName==='text'))continue
 const title=children.find(n=>n.id?.endsWith('分组'))
 const labels=direct(g,'text').map(coords)
 if(title)g.dataset.plot=title.querySelector('text')?.textContent||''
 if(!g.dataset.plot&&direct(g,'circle').length>=12&&labels.some(time))g.dataset.plot='分区能耗'
 if(g.dataset.plot&&g.dataset.plot!=='今日告警趋势')lines(g,g.dataset.plot,labels)
 bars(g,labels)
 if(/TOP|区域管线长度|区域进出对比|重点区域人员出入/.test(g.dataset.plot))horizontal(g,labels)
 }
 // Match each ring to its own legend, even when the SVG has nested groups.
 const keys={
 '进校人员构成':['本科生','研究生','专科生','教师','其他人员'],
 '本月设备用电构成':['空调','照明','电梯','消防','其他'],
 '本月碳排构成':['范围一','范围二','范围三'],
 '网络设备构成':['无线 AP','交换机','路由器'],
 '摄像头类型':['枪机','球机','云台'],
 '车辆类型':['本市车辆','外市车辆'],
 '车辆类型统计':['本市车辆','外市车辆'],
 '管井类型构成':['阀门井','检查井','电缆井','通信井','检修井','待核'],
 '管线材质构成':['钢筋混凝土','PVC','PE','钢管','待核']
 }
 for(const g of root.querySelectorAll('g')){
 const keysForChart=keys[g.dataset.plot]
 if(!keysForChart)continue
 const arcs=[...g.querySelectorAll('path')].filter(p=>p.getAttribute('d')?.includes(' A')&&num(p,'stroke-width')>=7&&p.getAttribute('stroke-linecap')==='butt')
 if(arcs.length!==keysForChart.length)continue
 const texts=[...g.querySelectorAll('text')]
 arcs.forEach((arc,i)=>{
 const label=texts.findLast(t=>t.textContent===keysForChart[i])
 if(!label)return
 const pos=coords(label)
 const row=g.dataset.plot==='车辆类型统计'?texts.slice(texts.indexOf(label),texts.indexOf(label)+4):
 direct(label.parentElement,'text').filter(t=>Math.abs(coords(t).y-pos.y)<8&&coords(t).x>=pos.x)
 rings.push({arc,row})
 })
 }
 if(!charts.length&&!rings.length)return
 let active,overlay,restore=[]
 function reset(){
 overlay?.remove()
 for(const undo of restore)undo()
 active=overlay=null
 restore=[]
 }
 function accent(node,prop,value){
 if(!node)return
 const prior=node.style[prop]
 node.style[prop]=value
 restore.push(()=>node.style[prop]=prior)
 }
 function paint(chart,col){
 reset()
 active=col
 overlay=make('g',{'pointer-events':'none','data-hover-guide':'1'})
 chart.g.append(overlay)
 chart.hide.forEach(node=>accent(node,'visibility','hidden'))
 accent(col.label?.node,'fill','#fff')
 if(chart.horizontal){
 for(const t of col.texts)accent(t.node,'filter','brightness(1.35) drop-shadow(0 0 3px #69dfff88)')
 for(const p of col.pts){
 accent(p.bar,'filter','brightness(1.3)')
 const h=num(p.bar,'height')
 overlay.append(make('rect',{x:p.x-1.5,y:p.y-h/2-1,width:3,height:h+2,fill:'#efffff'}))
 }
 if(chart.g.dataset.plot==='区域进出对比'&&col.texts.length===1){
 const row=dorms.find(r=>r[0]===col.label.text)
 if(row)for(let i=0;i<2;i++){
 const text=make('text',{x:i?460:34,y:col.label.y,'font-size':16,'font-weight':700,'text-anchor':'end',fill:i?palette[2]:palette[0]})
 text.textContent=row[i+1]
 overlay.append(text)
 }
 }
 return
 }
 if(col.pts[0].bar){
 const paired=col.pts.length>1
 for(const [i,p] of col.pts.entries()){
 accent(p.bar,'opacity','1')
 accent(p.bar,'filter','brightness(1.25)')
 const width=num(p.bar,'width')
 const shine=make('ellipse',{cx:p.x,cy:p.y,rx:width*1.45,ry:5,fill:'url(#spark)',opacity:.9})
 const cap=make('rect',{x:p.x-width/2,y:p.y-1,width,height:2,fill:'#f2ffff'})
 const value=make('text',{x:p.x+(paired?(i?5:-5):0),y:p.y-10,
 'font-size':paired?16:23,'font-weight':700,'text-anchor':'middle',
 'font-family':'DIN Alternate, Arial Narrow, Arial, sans-serif',
 fill:paired?p.color:'#f5fcff',stroke:'#082138','stroke-width':2,'paint-order':'stroke'})
 const scale=col.label.node.getAttribute('transform')?.match(/scale\(1 ([\d.]+)\)/)
 if(!paired&&scale)value.setAttribute('transform','translate('+p.x+' '+(p.y-10)+') scale(.94 '+scale[1]+') translate('+(-p.x)+' '+(10-p.y)+')')
 value.textContent=p.value
 overlay.append(shine,cap,value)
 }
 return
 }
 const pts=col.pts.map(p=>({...p,y:p.dot?num(p.dot,'cy'):p.y}))
 const multi=pts.length>1
 const crowded=pts.length>2
 const minY=Math.min(...pts.map(p=>p.y))
 overlay.append(make('path',{d:'M'+col.x+' '+minY+'V'+chart.base,stroke:'#80e7ff','stroke-width':1,opacity:.65}))
 for(const [i,p] of pts.entries()){
 const glow=make('g',{transform:'translate('+p.x+' '+p.y+')'})
 for(const [r,fill,stroke,opacity] of [[15,p.color,'none',.14],[9,'none',p.color,.75],[5,'#0a405c',p.color,1],[2.7,'white','none',1]])
 glow.append(make('circle',{r,fill,stroke,opacity,'stroke-width':1.2}))
 overlay.append(glow)
 const close=multi&&Math.abs(pts[0].y-pts[1].y)<32
 const dx=crowded?(i%2?18:-18):close?(i?25:-25):0
 const y=crowded?minY-15-18*Math.floor(i/2):close?minY-15:p.y-14
 const label=make('text',{x:p.x+dx,y,'font-size':crowded?14:multi?17:21,'font-weight':700,'text-anchor':'middle',
 fill:multi?p.color:'#f5fcff',stroke:'#082138','stroke-width':3,'paint-order':'stroke','font-family':'DIN Alternate, Arial Narrow, Arial, sans-serif'})
 label.textContent=typeof p.value==='function'?p.value(p.y):p.value
 overlay.append(label)
 }
 }
 root.addEventListener('pointermove',e=>{
 const point=new DOMPoint(e.clientX,e.clientY)
 for(const ring of rings){
 const {arc,row}=ring
 const box=arc.getBoundingClientRect()
 if(!box.width||point.x<box.left-10||point.x>box.right+10||point.y<box.top-10||point.y>box.bottom+10)continue
 if(!arc.isPointInStroke(point.matrixTransform(arc.getScreenCTM().inverse())))continue
 if(active===ring)return
 reset()
 active=ring
 const color=arc.getAttribute('stroke')
 accent(arc,'filter','brightness(1.4) drop-shadow(0 0 4px #65dfff)')
 accent(arc,'strokeWidth',String(num(arc,'stroke-width')+3))
 for(const t of row){
 accent(t,'fill',color.startsWith('#')?color:'#72e6ff')
 accent(t,'filter','brightness(1.25)')
 }
 return
 }
 for(const chart of charts){
 const matrix=chart.g.getScreenCTM()
 if(!matrix||!chart.g.getClientRects().length||chart.g.closest('[data-utility]')?.style.display==='none')continue
 const {x,y}=point.matrixTransform(matrix.inverse())
 if(!(x>=chart.left&&x<=chart.right&&y>=chart.top&&y<=chart.bottom))continue
 const col=nearest(chart.columns,x)
 if(col!==active)paint(chart,col)
 return
 }
 if(active)reset()
 })
 for(const event of ['pointerleave','pointerdown','pointercancel'])root.addEventListener(event,reset)
 root.addEventListener('trafficrefresh',()=>{
 if(active?.pts.some(p=>p.dot))paint(charts.find(c=>c.columns.includes(active)),active)
 })
}
