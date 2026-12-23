'use strict'
// 独立场景路由。记录依次为名称、位置、状态和各项业务字段。
const campusScenes=new Map()
function addScene(home,key,name,section,columns,rows,mode='map'){
 const id='scene-'+key
 campusScenes.set(id,{id,home,name,section,fields:columns.split('|'),rows,mode})
}
function buildScenes(){
 const add=addScene
 add('01','class','智慧教室','教学空间','当前课程|在座人数|座位容量|教学设备|下一时段',[
 ['阶梯教室 A101','教学楼 A','使用中','民航概论','86 人','120 人','投影、扩声正常','14:00 飞行原理'],
 ['多媒体教室 B202','教学楼 B','空闲','暂无课程','0 人','64 人','设备待机','14:00 高等数学'],
 ['智慧教室 C301','实验楼','使用中','航空电子技术','38 人','48 人','录播中','15:40 开放自习'],
 ['研讨室 D106','图书馆','空闲','开放自习','0 人','24 人','交互屏待机','16:00 专题讨论']])
 add('01','display','宣传大屏','终端列表','当前节目|播放时段|分辨率|下一节目',[
 ['校园迎宾屏','南门','播放中','欢迎来到中国民航大学','07:00 – 18:00','3840 × 1080','校园夜景'],
 ['学术信息屏','图书馆','播放中','航空科技创新讲堂','12:00 – 14:00','1920 × 1080','新书推荐'],
 ['体育场大屏','体育馆','待机','校园运动会','15:00 – 18:00','2560 × 1080','场地使用须知'],
 ['服务大厅屏','综合楼','播放中','校园服务指南','08:00 – 17:00','1920 × 1080','服务窗口安排']],'screen')
 add('01','meeting','会议室管理','会议空间','座位容量|会议设备|当前安排|下次预约',[
 ['第一会议室','行政楼','使用中','36 人','视频会议、投影','12:00 – 13:00 教学研讨','14:30 – 15:30'],
 ['学术报告厅','图书馆','空闲','180 人','录播、扩声','当前可用','15:00 – 17:00'],
 ['协作室 203','综合楼','空闲','16 人','交互屏、白板','当前可用','16:00 – 17:00'],
 ['研讨室 305','实验楼','维护中','12 人','投影检修','暂停使用','暂无预约']],'meeting')
 add('01','card','一卡通概览','消费与服务','今日笔数|交易金额|终端数|最近交易',[
 ['餐饮消费','学生食堂','正常','8,612','68,412.50 元','36 台','12:29'],
 ['校园商超','生活区','正常','1,358','16,839.20 元','8 台','12:28'],
 ['文印服务','图书馆','正常','312','482.00 元','4 台','12:22'],
 ['自助充值','综合楼','异常','186','15,200.00 元','3 台','12:25']])
 // 每类数量及故障数来自原型汇总，设备编号和安装位置为演示数据。
 const buildings=['教学楼 A','实验楼','体育馆','图书馆']
 const devices=[
 ['烟感','YG',216,6,'08:24'],['温感','WG',94,2,'09:10'],
 ['消防栓','XS',78,3,'10:00'],['消防手报','SB',52,1,'11:05']
 ].flatMap(([type,code,count,faults,time],group)=>Array.from({length:count},(_,i)=>{
 const serial=String(i+1).padStart(3,'0'),building=buildings[(i+group)%4]
 const floor=Math.floor(i/4)%3+1,point=two(Math.floor(i/12)+1)
 return [type+' '+code+'-'+serial,building+' · '+floor+'层 '+point+'号点位',i<faults?'需检修':'正常',code+'-'+serial,type,building,'12/04 '+time]
 }))
 add('03','fire','消防设施','消防设备','设备编号|设备类型|所在楼宇|最近巡检',devices)
 add('03','sos','紧急报警','报警记录','报警级别|发生时间|点位|处置记录',
 security.map(([d,t,level,type,loc,state],i)=>[type,loc,state,level,d+' '+t,'AL-'+two(i+1),state==='待处理'?'等待值班人员核查':'值班人员已核查']),'alarm')
 add('03','perimeter','周界','防区列表','防区长度|探测设备|最近事件|事件时间',[
 ['北侧周界','北门','待处理','630 m','红外对射','入侵告警','12/04 08:13'],
 ['东侧周界','东门','正常','485 m','电子围栏','巡检通过','12/04 09:00'],
 ['南侧周界','南门','正常','510 m','红外对射','巡检通过','12/04 09:20'],
 ['西侧周界','西门','正常','570 m','电子围栏','巡检通过','12/04 09:40']],'alarm')
 const cameras=['南门','北门','图书馆','教学楼 A'].map((loc,i)=>['监控 '+two(i+1),loc,'在线','CAM-'+two(i+1),i<2?'出入口':'公共区域','12/04 12:30'])
 add('03','camera','摄像头','监控点位','设备编号|覆盖范围|画面时间',cameras,'camera')
 add('03','wall','视频墙','监控通道','设备编号|覆盖范围|画面时间',cameras,'wall')
 add('03','doors','门禁','门禁点位','设备编号|今日通行|拒绝通行|最近刷卡',[
 ['主入口','图书馆','在线','AC-01','486 人次','2 次','12:28'],['东侧门','实验楼','在线','AC-02','175 人次','1 次','12:23'],
 ['一层大厅','行政楼','在线','AC-03','152 人次','0 次','12:17'],['公寓门厅','1号宿舍楼','在线','AC-04','327 人次','3 次','12:29']])
 add('05','people','通行记录','人员通行','进入人数|离开人数|统计日期',
 [['图书馆',486,415],...dorms].map(([loc,a,b])=>[loc,loc==='图书馆'?'教学区':'生活区','已统计',a,b,'12/04']),'table')
 add('05','gates','闸机可视','闸机点位','进校人数|出校人数|通道数量|最近通行',
 ['南门','北门','东门','西门'].map((loc,i)=>[loc+'闸机',loc,'在线',[1598,1190,864,666][i],[1196,894,651,485][i],['8 条','6 条','4 条','4 条'][i],'12:'+two(29-i)]),'gate')
 add('07','cars','通行记录','车辆通行','通行时间|车辆类型|识别方式|记录编号',
 ['南门','东门','北门','南门','西门','东门'].map((loc,i)=>['津 A·**'+(316+i*47),loc,i%2?'出场':'进场','12:'+two(29-i*3),i%3?'校内车辆':'访客车辆','车牌识别','CAR-'+two(i+1)]),'table')
 add('07','parking','位置查询','停车分区','总车位|已用|空闲|示例车位|示例车牌',
 ['地下 001–100','地下 101–200','地下 201–317','地上停车位'].map((n,i)=>[n,['行政楼','综合楼','图书馆','体育馆'][i],'有余位',[100,100,117,163][i],[73,64,91,84][i],[27,36,26,79][i],['B1-036','B1-142','B1-265','P-018'][i],'津 A·**'+(316+i*94)]),'parking')
 add('09','lift','电梯可视','电梯列表','当前楼层|运行方向|轿厢状态|维保日期',[
 ['客梯 01','行政楼','运行中','6 F','上行','关门','11/28'],['客梯 02','图书馆','待机','1 F','静止','开门','11/29'],
 ['客梯 03','教学楼 A','运行中','3 F','下行','关门','12/01'],['货梯 01','实验楼','维护中','1 F','静止','停用','12/03']])
 add('09','lights','灯杆可视','照明分区','灯杆总数|在线数量|当前策略|计划亮灯',[
 ['南门主路','南门','正常',28,28,'日间关闭','17:10'],['体育场环路','体育馆','正常',24,24,'日间关闭','17:15'],
 ['宿舍步道','生活区','需检修',26,24,'日间关闭','17:10'],['教学区环路','教学区','需检修',18,16,'日间关闭','17:15']])
 add('09','hvac','暖通可视','暖通设备','运行模式|送风温度|回风温度|当前功率',[
 ['空调机组 A','行政楼','运行中','供暖','29.4 °C','21.8 °C','18.6 kW'],['新风机组 A','图书馆','运行中','新风','22.5 °C','20.8 °C','7.5 kW'],
 ['风机盘管 A','实验楼','待检修','停机','—','—','0 kW'],['空调机组 B','教学楼 B','运行中','供暖','28.9 °C','21.2 °C','16.8 kW']])
 add('09','climate','环境监测','监测区域','CO₂ 浓度|温度|相对湿度|采集时间',
 ['图书馆','实验楼','公共教学楼','SNE'].map((n,i)=>[n,n,'在线',[688,724,646,612][i]+' ppm',[22.8,23.1,22.2,21.9][i]+' °C',[42,47,43,41][i]+'%','12:30']))
 add('09','env-alert','环境告警','环境事件','设备编号|实测值|参考值|发生时间',
 environment.map(([id,loc,type,v,limit,t])=>[type,loc,'待处理',id,v,limit,t]),'alarm')
 const data=energyData.交互数据
 for(const [key,type] of [['power','电表'],['water','水表'],['gas','气表']]){
 add('11',key,type+'可视',type+'点位','表计编号|表计读数|采集时间',data.表计点位.filter(x=>x.category===(key==='gas'?'天然气表':type)).map(x=>[x.name,x.location,'在线',x.id,x.reading,'12/04 12:30']))
 }
 add('11','station','智慧能源站','站内设备','设备编号|运行参数一|运行参数二|历史告警',
 data.能源站设备与告警.demo.scenePoints.map(x=>[x.name,x.location,x.category,x.id,...x.readings.map(a=>a.join('  ')),x.alarm?x.date+' '+x.alarm:'暂无记录']))
 add('11','carbon','零碳项目','项目清单','项目阶段|完成进度|建设内容|下一节点',[
 ['屋顶光伏','体育馆','实施中','组件安装','68%','利用屋顶建设分布式光伏','并网调试'],
 ['照明节能改造','教学区','已完成','运行评估','100%','更换 LED 灯具及智能开关','月度用电复核'],
 ['余热回收','能源站','筹备中','方案设计','25%','回收换热系统余热','方案评审']],'project')
 add('15','route','沿线漫游','管网线路','管段编号|材质|规格|埋深|长度',
 networkData.records.map(r=>[r.name+' · '+r.loc,r.area,'可漫游',r.id,r.material,r.dn,r.dep,r.span+' m']),'route')
}

buildScenes()
let routeFrame
function renderCampusScene(s){
 const [w,h,top]=original?[3536,728,74]:[2000,1125,144]
 const nav=el('#顶部导航'),action=el('#数据详情'),bottom=el('#场景功能')
 const paths=els('.network').map(n=>n.querySelector('.hit')?.getAttribute('d'))
 const body=make('foreignObject',{width:w,height:h-top,y:top})
 const root=document.createElement('div')
 root.className='campus-scene'+(original?'':' compact')
 body.append(root)
 svg.replaceChildren(...roots.filter(n=>n.localName==='defs'),body,make('rect',{width:w,height:top,fill:'#0c2036'}),nav)
 function place(n,x,y,k=1){
 const g=make('g',{transform:'translate('+x+' '+y+') scale('+k+')'})
 g.append(n);svg.append(g)
 }
 if(!original){
 ;[...nav.children].filter(e=>names.includes(e.id)).forEach((e,i)=>e.setAttribute('transform','translate('+(125+250*i)+' 110)'))
 nav.querySelector('#信息栏').setAttribute('transform','translate(1482 41)')
 }
 const k=!original&&page==='03'?.86:1
 place(action,original?0:-1588,0)
 place(bottom,w/2-1768*k,h-104-632*k,k)
 menu({'刨坑分析':()=>go('pit'),'实景对照':()=>go('home')})
 root.innerHTML='<aside><div class="cs-head"><button>‹ 返回</button><strong>'+s.name+'</strong><small>演示数据</small></div>'+
 '<div class="cs-tools"><input aria-label="搜索" placeholder="搜索名称或编号"><select aria-label="状态"></select></div><div class="cs-count"></div><div class="cs-list"></div></aside>'+
 '<section><div class="cs-view"></div></section><aside><div class="cs-head"><strong>对象详情</strong></div><div class="cs-info"></div></aside>'
 const q=a=>root.querySelector(a),list=q('.cs-list'),info=q('.cs-info'),view=q('.cs-view'),filter=q('select[aria-label=状态]')
 const symbol=make('svg',{viewBox:'-36 -36 72 72',class:'cs-symbol'})
 const icon=bottom.querySelector('.active-scene')
 if(icon)for(const part of icon.children){if(!['text','rect','defs'].includes(part.localName))symbol.append(part.cloneNode(true))}
 q('aside:last-child strong').textContent=s.name+'详情'
 q('button').onclick=()=>go(s.home)
 const labels=['名称','位置','状态',...s.fields]
 const fire=s.id==='scene-fire'
 const search=q('.cs-tools input')
 search.type='search'
 const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\s·‐‑–—_-]+/g,'')
 const searchable=s.rows.map(row=>normalize(row.join(' ')))
 let typeFilter,buildingFilter
 if(fire){
 const tools=q('.cs-tools')
 tools.classList.add('fire-tools')
 const bar=document.createElement('div'),submit=document.createElement('button')
 bar.className='fire-search'
 submit.textContent='搜索'
 submit.onclick=applyFilter
 search.placeholder='搜索设备名称、编号或楼宇'
 search.before(bar)
 bar.append(search,submit)
 function addFilter(label,column){
 const select=document.createElement('select')
 select.setAttribute('aria-label',label)
 select.innerHTML='<option value="">全部'+label+'</option>'+opt([...new Set(s.rows.map(row=>row[column]))])
 select.onchange=applyFilter
 tools.append(select)
 return select
 }
 typeFilter=addFilter('类型',4)
 tools.insertBefore(typeFilter,filter)
 buildingFilter=addFilter('楼宇',5)
 }
 let selected=null
 const grid=s.mode==='table'
 function options(){
 const old=filter.value
 filter.innerHTML='<option value="">全部状态</option>'+opt([...new Set(s.rows.map(r=>r[2]))])
 filter.value=old
 if(filter.selectedIndex<0)filter.selectedIndex=0
 }
 options()
 function pick(i){
 const first=selected===null
 if(selected===i)return
 selected=i;draw()
 const item=list.querySelector('.chosen')
 item?.scrollIntoView({block:'nearest'})
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const enter=(node,x,y,duration,delay=0)=>node?.animate([
 {opacity:0,transform:'translate('+x+'px,'+y+'px)'},
 {opacity:1,transform:'translate(0,0)'}
 ],{duration,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})
 enter(item,-10,0,240)
 if(first)enter(info.parentElement,32,0,320)
 else enter(info,0,9,220)
 enter(info.querySelector('.cs-focus'),0,12,300,70)
 enter(info.querySelector('dl'),0,10,310,115)
 const pin=view.querySelector('.cs-pin.chosen')
 if(pin){
 pin.querySelector('i').animate({scale:[.84,1.14,1]},{duration:340,easing:'ease-out'})
 pin.querySelector('ellipse').animate([
 {transform:'scale(.6)',opacity:1},
 {transform:'scale(1.85)',opacity:0}
 ],{duration:650,easing:'ease-out',iterations:2})
 }
 }
 function draw(){
 cancelAnimationFrame(routeFrame)
 const terms=search.value.trim().split(/\s+/).map(normalize).filter(Boolean)
 const ids=s.rows.map((_,i)=>i).filter(i=>(!typeFilter?.value||s.rows[i][4]===typeFilter.value)&&(!buildingFilter?.value||s.rows[i][5]===buildingFilter.value)&&(!filter.value||s.rows[i][2]===filter.value)&&terms.every(term=>searchable[i].includes(term)))
 if(!ids.includes(selected))selected=null
 const preview=selected??ids[0]
 info.parentElement.hidden=selected===null
 const r=s.rows[preview]
 q('.cs-count').textContent=s.section+'    '+(fire?ids.length+' 台':two(ids.length))
 list.replaceChildren();view.replaceChildren();info.replaceChildren()
 if(!r){list.textContent='没有匹配的记录，请检查关键词和筛选条件';return}
 function button(parent,label,fn,active=false){
 const b=document.createElement('button')
 b.innerHTML=label;b.onclick=fn;b.classList.toggle('chosen',active);parent.append(b);return b
 }
 ids.forEach(i=>{
 const [name,loc,status]=s.rows[i]
 button(list,'<i>'+two(i+1)+'</i><span>'+name+'<small>'+loc+'</small></span><em class="'+(/待处理|检修|维护|异常/.test(status)?'warn':'')+'">'+status+'</em>',()=>pick(i),selected===i)
 })
 if(selected!==null){
 info.innerHTML=sceneFocus(s,r)
 if(s.id==='scene-card'&&r[2]==='异常'){
 info.querySelector('.cs-identity').insertAdjacentHTML('afterend',
 '<div class="cs-incident"><b>异常详情 · 充值终端离线</b><em class="warn">待处理</em>'+
 '<p>12/04 12:26　综合楼一层 · CZ-02</p>'+
 '<p>该终端暂停充值，其余 2 台可正常使用。</p></div>')
 }
 if(icon)info.querySelector('.cs-identity').prepend(symbol.cloneNode(true))
 if(s.mode==='alarm'&&r[2]==='待处理')button(info,'模拟处理',()=>{
 r[2]='已处理';if(s.id==='scene-sos')r[6]='本次演示已核查'
 options();draw();msg('已在本次演示中处理')
 })
 if(s.mode==='meeting'&&r[2]!=='维护中'){
 const booked=r.length>labels.length
 button(info,booked?'取消预约 · 明日 09:00':'模拟预约 · 明日 09:00',()=>{
 if(booked)r.pop();else r.push('明日 09:00')
 draw()
 })
 }
 if(s.mode==='route')button(info,'三维定位',()=>locate(selected))
 }
 view.className='cs-view '+(grid?'grid':s.mode)
 if(grid){
 view.innerHTML='<div class="cs-grid-head">'+s.section+'<small>共 '+ids.length+' 项</small></div>'+table(labels,ids.map(i=>s.rows[i].slice(0,labels.length)))
 view.querySelectorAll('tbody tr').forEach((tr,j)=>{
 tr.classList.toggle('chosen',ids[j]===selected)

 })
 const row=view.querySelector('.chosen')
 if(row)view.querySelector('.scroll').scrollTop=Math.max(0,row.offsetTop-view.clientHeight/2)
 }else if(s.mode==='route')routePreview(view,paths[preview])
 else if(['camera','wall','gate'].includes(s.mode)){
 const tmp=document.createElement('div');tmp.innerHTML=pages['06']
 const cams=tmp.querySelectorAll('svg[width="414"]')
 for(const i of s.mode==='wall'?ids:[preview]){
 const cam=cams[i].cloneNode(true)
 cam.querySelectorAll('use').forEach(u=>u.replaceWith(tmp.querySelector('#campusView').cloneNode(true)))
 const b=button(view,'<span>'+s.rows[i][1]+' · 静态预览</span>',()=>i===selected?show(s.rows[i][1],cam.outerHTML):pick(i),i===selected)
 cam.style.cssText='width:100%;height:100%;display:block'
 b.prepend(cam)
 }
 }else if(s.mode==='screen'){
 view.innerHTML=flightPoster(r,preview)
 }else{
 const spots=[[51,67],[21,39],[79,39],[50,27],[22,65],[73,76],[85,53],[15,32],[40,82],[62,42]]
 const markers=fire?[...buildingFilter.options].slice(1).map((option,index)=>{
 const members=ids.filter(i=>s.rows[i][5]===option.value)
 return {members,index,building:option.value}
 }).filter(group=>group.members.length):ids.map(i=>({members:[i],index:i}))
 markers.forEach(({members,index,building})=>{
 const i=members.includes(selected)?selected:members[0]
 const [x,y]=spots[index%spots.length]
 const cluster=members.length>1&&selected!==i
 const label=cluster?building+' · '+members.length+' 台':s.rows[i][0]
 const choose=()=>{
 if(!cluster)return pick(i)
 buildingFilter.value=building
 selected=null
 buildingFilter.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const [name,location,status]=s.rows[i]
 const pin=button(view,'<i>'+two(cluster?index+1:i+1)+'</i><span>'+label+'</span>'+
 '<svg viewBox="0 0 68 48" aria-hidden="true"><ellipse cx="34" cy="37" rx="28" ry="9" opacity=".48"/><ellipse cx="34" cy="37" rx="18" ry="5.5" fill="currentColor" fill-opacity=".28"/><path d="M34 0V37"/><path fill="currentColor" d="M29 0h10l-5 5Z"/><circle cx="34" cy="37" r="3.6" fill="white"/></svg>',choose,i===selected)
 pin.classList.add('cs-pin')
 if(!cluster&&(status==='异常'||(fire&&status==='需检修')))pin.classList.add('cs-fault')
 for(const member of members){
 const item=list.children[ids.indexOf(member)]
 item.onpointerenter=()=>pin.classList.add('cs-linked')
 item.onpointerleave=()=>pin.classList.remove('cs-linked')
 if(!cluster&&member===i){
 pin.onpointerenter=()=>item.classList.add('cs-linked')
 pin.onpointerleave=()=>item.classList.remove('cs-linked')
 }
 }
 pin.setAttribute('aria-pressed',i===selected)
 pin.setAttribute('aria-label',cluster?'筛选'+label:[name,location,status].join('，'))
 pin.style.cssText='left:'+x+'%;top:'+y+'%'
 })
 }
 }
 function applyFilter(){
 list.scrollTop=0
 draw()
 }
 filter.onchange=applyFilter
 search.oninput=e=>{if(!e.isComposing)applyFilter()}
 search.oncompositionend=applyFilter
 search.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();applyFilter()}
 }
 if(fire)for(const select of [typeFilter,filter,buildingFilter]){
 const box=document.createElement('div')
 box.className='fire-picker'
 const trigger=document.createElement('button'),panel=document.createElement('div')
 select.before(box)
 box.append(trigger,panel,select)
 select.hidden=true
 function open(active){
 panel.hidden=!active
 trigger.setAttribute('aria-expanded',active)
 }
 function sync(){
 trigger.textContent=select.selectedOptions[0].text
 trigger.setAttribute('aria-label',select.getAttribute('aria-label')+'，'+trigger.textContent)
 trigger.classList.toggle('filtered',!!select.value)
 Array.from(panel.children).forEach((button,i)=>button.setAttribute('aria-pressed',i===select.selectedIndex))
 }
 for(const option of select.options){
 const choice=document.createElement('button')
 choice.textContent=option.text
 choice.onclick=()=>{
 select.value=option.value
 open(false)
 trigger.focus({preventScroll:true})
 select.dispatchEvent(new Event('change',{bubbles:true}))
 }
 panel.append(choice)
 }
 trigger.onclick=()=>open(panel.hidden)
 box.onkeydown=e=>{
 if(e.key==='Escape'){e.stopPropagation();open(false);trigger.focus()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
 e.preventDefault()
 const items=Array.from(panel.children),i=items.indexOf(e.target)
 open(true)
 items[i<0?select.selectedIndex:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 }
 }
 box.onfocusout=e=>{if(!box.contains(e.relatedTarget))open(false)}
 root.addEventListener('pointerdown',e=>{if(!box.contains(e.target))open(false)})
 select.addEventListener('change',sync)
 open(false);sync()
 }
 draw()
 return [w,h]
}
function routePreview(view,d){
 view.innerHTML='<svg><path stroke="#24516a" fill="none" stroke-width="12"/><path stroke="#64eaff" stroke-width="4" fill="none"/><circle r="9" fill="#fff" stroke="#67ebc9" stroke-width="5"/></svg><div><button>开始漫游</button><input type="range" aria-label="漫游进度" min="0" max="1000" value="0"><output></output></div>'
 const path=view.querySelector('path'),range=view.querySelector('input'),btn=view.querySelector('button')
 view.querySelectorAll('path').forEach(p=>p.setAttribute('d',d))
 const {x,y,width,height}=path.getBBox()
 view.querySelector('svg').setAttribute('viewBox',[x-24,y-24,width+48,height+48].join(' '))
 let last,playing=false
 function move(){
 const p=path.getPointAtLength(path.getTotalLength()*range.value/1000)
 view.querySelector('circle').setAttribute('transform','translate('+p.x+' '+p.y+')')
 view.querySelector('output').textContent=Math.round(range.value/10)+'%'
 }
 function frame(t){
 range.value=+range.value+(t-last)/12;last=t;move()
 if(+range.value>=1000){playing=false;btn.textContent='重新漫游'}
 else routeFrame=requestAnimationFrame(frame)
 }
 range.oninput=move;move()
 btn.onclick=()=>{
 playing=!playing;btn.textContent=playing?'暂停漫游':'继续漫游'
 cancelAnimationFrame(routeFrame)
 if(playing){if(+range.value===1000)range.value=0;last=performance.now();routeFrame=requestAnimationFrame(frame)}
 }
}


function sceneFocus(s,r){
 const number=x=>parseFloat(String(x).replaceAll(',',''))
 const ratios={
 'scene-class':[4,5,'上座率'],'scene-parking':[4,3,'使用率'],
 'scene-lights':[4,3,'在线率'],'scene-carbon':[4,null,'项目进度']
 }
 const ratio=ratios[s.id]
 const focus=['scene-power','scene-water','scene-gas','scene-env-alert'].includes(s.id)?4:3
 let graphic=''
 if(ratio){
 const [a,b,label]=ratio
 const percent=Math.round(number(r[a])/(b?number(r[b]):100)*100)
 graphic='<div class="cs-dial" style="--value:'+percent+'%"><b>'+percent+'<small>%</small></b>'+label+'</div>'
 }
 const details=s.fields.flatMap((f,i)=>i+3===focus?[]:[[f,r[i+3]]])
 return '<div class="cs-identity"><div><h3>'+r[0]+'</h3><small>'+r[1]+'</small></div><em class="'+(/待处理|检修|维护|异常/.test(r[2])?'warn':'')+'">'+r[2]+'</em></div>'+
 '<div class="cs-focus">'+graphic+'<div><small>'+s.fields[focus-3]+'</small><b>'+r[focus]+'</b></div></div>'+pairs(details)
}

function flightPoster(row,index){
 const [name,location,status,title,slot,resolution,next]=row
 const edition=['WELCOME TO CAUC','AVIATION LECTURE','CAMPUS SPORTS','CAMPUS SERVICES'][index]
 const colors=[['#082653','#095da8','#61dbff'],['#101d4a','#343d9d','#83aeff'],['#05324b','#037886','#75ead4'],['#102754','#1d5687','#7ad8ed']][index]
 const [deep,mid,light]=colors
 return `<div class="flight-poster" style="--sky:${light};--deep:${deep};--mid:${mid}">
 <svg class="flight-art" viewBox="0 0 1600 420" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="jet-metal" x2="0" y2="1"><stop stop-color="#b1d2ed"/><stop offset=".35" stop-color="white"/><stop offset=".67" stop-color="#f4fbff"/><stop offset="1" stop-color="#77aaca"/></linearGradient>
 <linearGradient id="jet-wing" x2="1" y2=".4"><stop stop-color="#6da5cb"/><stop offset=".6" stop-color="#deefff"/><stop offset="1" stop-color="white"/></linearGradient>
 <linearGradient id="jet-trail"><stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>
 <pattern id="sky-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="white" opacity=".25"/></pattern>
 <g id="jet-half">
 <path fill="url(#jet-wing)" d="M-65 -11L-111 -142L-114 -157L-99 -153L26 -45L61 -11Z"/>
 <path fill="#2461a0" d="M-111 -142L-114 -157L-99 -153L-91 -146Z"/>
 <path fill="#658eaf" d="M-61 -15L-96 -120L-53 -30L5 -16Z"/>
 <rect x="-32" y="-73" width="49" height="22" rx="8" fill="url(#jet-metal)"/>
 <path stroke="#175980" stroke-width="4" d="M12 -71V-53"/>
 <path fill="url(#jet-wing)" d="M-155 -4L-178 -53L-165 -52L-108 -6Z"/>
 </g>
 </defs>
 <rect width="1600" height="420" fill="url(#sky-dots)"/>
 <g transform="translate(1230 201)" fill="none" stroke="white">
 <circle r="185" opacity=".38"/><circle r="200" stroke-dasharray="1 11" stroke-width="6" opacity=".48"/>
 <circle r="272" opacity=".22"/><circle r="352" opacity=".14"/>
 <circle cx="185" r="4" fill="white"/><circle cy="-185" r="4" fill="white"/>
 </g>
 <path d="M300 425Q980 457 1620 10" fill="none" stroke="white" opacity=".52" stroke-dasharray="6 10"/>
 <path d="M430 440Q822 397 1210 205M420 458Q842 420 1225 224" fill="none" stroke="url(#jet-trail)" stroke-width="5"/>
 <path d="M580 458Q974 419 1510 51Q1090 410 660 458" fill="white" opacity=".13"/>
 <g transform="translate(1230 201) rotate(-26)" class="jet-body">
 <use href="#jet-half"/><use href="#jet-half" transform="scale(1 -1)"/>
 <path fill="url(#jet-metal)" d="M-177 0Q-130 -16 -60 -17H112Q148 -16 162 0Q148 16 112 17H-60Q-130 16 -177 0Z"/>
 <path fill="#164477" d="M131 -11Q151 0 131 11L139 10Q154 0 139 -10Z"/>
 <path fill="#1763a6" d="M-185 0L-118 -5L-87 0L-118 5Z"/>
 <path stroke="#578bad" stroke-width="2" stroke-dasharray="3 5" d="M-81 -13H114M-81 13H114"/>
 </g></svg>
 <div class="flight-copy"><div class="flight-brand">中国民航大学<span>CIVIL AVIATION UNIVERSITY OF CHINA</span></div>
 <div><small>${edition}</small><strong>${title}</strong></div>
 <div class="flight-next">下一节目 <b>${next}</b></div></div>
 <div class="flight-strip"><b>${name}</b><span>${location}</span><em class="${status==='待机'?'warn':''}">${status}</em><time>${slot}</time><span>${resolution}</span></div>
 </div>`
}
