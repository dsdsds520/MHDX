'use strict'
let overviewBack
function mountOverview(onBuildingChange){
 const wide=original,[w,h]=canvas,top=wide?74:144
 const sections=['智慧教室','宣传大屏','会议室管理','一卡通概览']
 const buildings=[
 ['公共教学楼',9,{'-1F':10,'1F':10,'2F':10,'3F':10,'4F':10},51,29],
 ['活动中心',56,{'1F':57,'2F':58,'3F':59},28,63],
 ['飞行教学楼',60,{'1F':61,'2F':62,'3F':63,'4F':64},79,39],
 ['体育馆',65,{'1F':66,'2F':67,'3F':68},18,43],
 ['图书馆',69,{'1F':70,'2F':71,'3F':72,'4F':73},74,69],
 ['实验楼',55,{'1F':61,'2F':62,'3F':63,'4F':64},34,32,true],
 ['飞行模拟仓',56,{'1F':57,'2F':58,'3F':59},null,null,true],
 ...Array.from({length:6},(_,i)=>['宿舍楼'+(i+1)+'#',74,{'1F':70,'2F':71,'3F':72,'4F':73},null,null,true]),
 ['食堂',65,{'1F':66,'2F':67,'3F':68},null,null,true]
 ]
 const courses=['民航概论','航空气象','飞行原理','高等数学','航空英语','交通运输','航空电子','机场运行','工程制图']
 const teachers=['李','王','赵','孙','张','陈','周','何','徐']
 const rows=Array.from({length:26},(_,i)=>[(i<14?'A':'B')+(1+i%4)+'0'+(1+Math.floor(i/4)%4),courses[i%9],teachers[i%9]+'老师'])
 const meetings=[
 ['A201',1,'项目协调会','10:00–11:30','行政楼二层','18 人','项目办'],
 ['B305',1,'教学工作例会','10:15–11:00','教学楼 B 座三层','24 人','教务处'],
 ['C101',0,'下一场 · 课程研讨','13:30–14:30','综合楼一层','12 人','教学中心'],
 ['C203',0,'暂无后续安排','—','综合楼二层','16 人','—'],
 ['A302',2,'投影设备检修','09:00–12:00','行政楼三层','20 人','运维中心']
 ]
 const displays=['南门迎宾屏','图书馆大厅','体育馆主屏','综合楼大厅','教学楼 A 区','教学楼 B 区','学生食堂','实验楼大厅','行政楼大厅']
 const titles=['智慧教室使用情况统计','宣传大屏使用情况统计','会议室管理','一卡通概览']
 const swipes=[
 ['10:21','A','1079'],['10:06','C','0127'],['09:45','A','0351'],['09:25','B','0862'],
 ['09:02','C','0638'],['08:42','A','0638'],['08:18','B','0351'],['08:05','A','1079']
 ]
 let picking=false,lastBuilding=-1
 let active=-1,site=-1,floor='',filter=-1,preview=-1,returnToMap=null
 const layer=make('foreignObject',{x:0,y:top,width:w,height:h-top,'pointer-events':'none'})
 const root=document.createElement('div')
 root.className='overview'+(wide?'':' regular')
 layer.append(root);const dock=el('#场景功能')
 const reference=wide?dock:dock?.parentNode
 svg.insertBefore(layer,reference?.parentNode===svg?reference:null)
 const overviewPage=page==='01'
 
 const buttons=els('#场景功能 g[id]').filter(g=>sections.includes(g.id.replace('按钮','')))
 function open(i){
 picking=false;active=i===active?-1:i;filter=-1;preview=-1;site=-1;floor='';draw()
 }
 if(overviewPage)menu(Object.fromEntries(sections.map((name,i)=>[name,()=>open(i)])))
 function btn(parent,text,fn,cls='',selected=false){
 const b=document.createElement('button')
 b.type='button';b.className=cls;b.onclick=fn
 if(parent.closest('.ov-levels')){
 const label=document.createElement('span')
 label.textContent=text
 b.append(label)
 }else b.textContent=text
 if(selected)b.setAttribute('aria-pressed','true')
 parent.append(b);return b
 }
 function close(parent,fn){
 const b=btn(parent,'×',fn,'ov-close');b.setAttribute('aria-label','关闭')
 }
 function backOne(){
 if(preview!==-1)preview=-1
 else if(active!==-1)active=-1
 else if(floor)floor=''
 else if(site!==-1){site=-1;picking=true}
 else if(picking)picking=false
 else return false
 draw();return true
 }
 // 导航独立于 SVG 画布，直接按浏览器像素排字。
 const navHost=document.createElement('div')
 navHost.className='ov-nav-host'+(wide?'':' regular')
 screenNode.append(navHost)
 function draw(){
 const focus=onBuildingChange?.(site>=0,buildings[site]?.[0],floor)
 navHost.replaceChildren()
 const rail=document.createElement('nav')
 rail.className='ov-levels'
 navHost.append(rail)
 root.replaceChildren()
 if(overviewPage)buttons.forEach(g=>g.setAttribute('aria-pressed',String(g.id.replace('按钮','')===sections[active])))
 if(site>=0){
 const [name,pic,levels]=buildings[site]
 if(focus){
  root.innerHTML='<div class="ov-photo" style="overflow:hidden"><img alt=""></div>'
  const image=root.querySelector('img')
  image.src=focus.url
  const zoom=wide?2.6:3
  const y=Math.max(50/zoom,Math.min(100-50/zoom,focus.y))
  const transform='translate('+(50-focus.x*zoom)+'%,'+(50-y*zoom)+'%) scale('+zoom+')'
  Object.assign(image.style,{width:'100%',height:'100%',transformOrigin:'0 0',transform})
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   image.animate([{transform:'none'},{transform}],{duration:650,easing:'cubic-bezier(.22,.68,.25,1)'})
  drawLevels(rail,site)
  return
 }
 const shot=levels[floor]||pic
 root.innerHTML='<div class="ov-photo" style="overflow:hidden"><div class="ov-floor-image" style="position:absolute;inset:0;background:inherit;background-image:url(assets/overview/'+two(shot)+'.png)"></div></div>'
 // 原图里已带文字的房间标记，点击区域按背景图实际缩放比例同步。
 const rooms={
 62:[[1146,342,'实验室']],
 63:[[1102,344,'大型会议室'],[1228,344,'303 教室'],[1299,344,'304 教室'],[1359,344,'305 教室'],[1619,344,'306 教室']],
 64:[[1152,352,'403 教室'],[1230,352,'404 教室'],[1311,352,'405 教室'],[1670,352,'406 教室']]
 }
 const k=wide?(h-top)*1.62/540:w*1.10/2496
 for(const [x,y,label] of (buildings[site][5]?[]:rooms[shot]||[])){
 const mark=btn(root,'',()=>show(label,pairs([['所在楼宇',name],['楼层',floor],['使用状态',label.includes('会议')?'空闲':'使用中'],['数据来源','演示数据']])),'ov-room')
 mark.setAttribute('aria-label',label)
 mark.title=label
 mark.style.left=(w/2+(x-1248)*k)+'px'
 mark.style.top=((h-top-540*k)*(wide?.45:.39)+y*k)+'px'
 mark.style.width=65*k+'px'
 }
 drawLevels(rail,site)
 return
 }
 function glyph(path){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
 }
 function drawLevels(rail,index){
 lastBuilding=index
 const [name,,levels]=buildings[index]
 rail.setAttribute('role','navigation')
 rail.setAttribute('aria-label',name+'楼层导航')
 rail.insertAdjacentHTML('afterbegin','<strong><span>'+name+'</span></strong>')
 const options=['',...Object.keys(levels).sort((a,b)=>parseInt(b,10)-parseInt(a,10))]
 options.forEach(f=>{
 const choice=btn(rail,f||'全楼',()=>{
 if(site===index&&f===floor)return
 site=index
 const old=options.indexOf(floor)
 const keyboard=rail.contains(document.activeElement)
 floor=f;draw()
 const next=navHost.querySelector('.ov-levels [aria-pressed=true]')
 const prev=navHost.querySelectorAll('.ov-levels button')[old]
 if(keyboard)next.focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const dx=prev.offsetLeft-next.offsetLeft,dy=prev.offsetTop-next.offsetTop
 next.firstElementChild.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.75,.22,1)'})
 }
 },'ov-floor',site===index&&f===floor)
 choice.insertAdjacentHTML('afterbegin','<i></i>')
 if(!f){
 choice.setAttribute('aria-label','查看全楼')
 choice.title=name+' · 全楼'
 }
 if(f)choice.title=name+' · '+f
 })
 btn(rail,'返回楼栋',()=>{
 if(returnToMap)return returnToMap()
 site=-1;floor='';picking=true;draw()
 },'ov-exit').insertAdjacentHTML('afterbegin',glyph('M10 6l-6 6 6 6M4 12h16'))
 }
 if(active<0&&overviewPage)buildings.forEach(([name,,,x,y],i)=>{
 if(x==null)return
 const b=btn(root,name,()=>{site=i;picking=false;draw()},'ov-hot')
 b.setAttribute('aria-label','查看'+name)
 const compactPoints=[[51,23],[38,65],[68,41],[31,36],[65,67],[39,24]]
 b.style.left=(wide?x:compactPoints[i][0])+'%';b.style.top=(wide?y:compactPoints[i][1])+'%'
 })

 rail.classList.add('ov-buildings')
 const toggle=btn(rail,picking?'选择楼栋':'楼栋',()=>{active=-1;preview=-1;picking=!picking;draw()},'ov-building-toggle')
 toggle.setAttribute('aria-expanded',String(picking))
 if(picking){
 const list=document.createElement('div')
 list.className='ov-building-list'
 rail.append(list)
 for(const i of [4,1,0,2,6,5,7,8,9,10,11,12,3,13]){
 const item=btn(list,buildings[i][0],()=>{picking=false;site=i;floor='';draw()})
 if(i===lastBuilding){item.classList.add('ov-recent');item.title='上次查看'}
 }
 const recent=list.querySelector('.ov-recent')
 if(recent)list.scrollTop=recent.offsetTop-(list.clientHeight-recent.offsetHeight)/2
 }
 if(active<0)return
 const aside=document.createElement('aside')
 if(active===1)aside.className='ov-display'
 root.append(aside)
 const icons=[
 'M3 4h18v13H3z M8 21h8 M12 17v4 M7 9h5 M7 12h9',
 'M2 4h20v14H2z M8 21h8 M10 8l5 3-5 3z',
 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M5 21a7 7 0 0 1 14 0 M18 5q6 4 0 8 M6 5q-6 4 0 8',
 'M2 5h20v14H2z M2 10h20 M6 15h4'
 ]
 aside.innerHTML='<header><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[active]+'"/></svg>'+titles[active]+'<small>演示数据</small></header>'
 close(aside.firstChild,backPanel)
 function backPanel(){active=-1;preview=-1;draw()}
 if(active===3){
 aside.classList.add('ov-swipes')
 const sites=[...new Set(swipes.map(r=>r[1]))].sort()
 const metrics=[['今日刷卡人次',swipes.length],['活跃卡数',new Set(swipes.map(r=>r[2])).size],['刷卡点位',sites.length]]
 aside.insertAdjacentHTML('beforeend',
 '<div class="sw-totals">'+metrics.map(([name,n])=>'<div>'+name+'<b>'+n+'</b></div>').join('')+'</div>'+
 '<div class="sw-analysis"><section><div class="ov-sub">分时刷卡</div><div class="sw-bars"></div></section>'+
 '<section><div class="ov-sub">点位分布</div><div class="sw-sites"></div></section></div>'+
 '<div class="ov-sub" aria-live="polite"></div><div class="sw-log"></div>')
 const bars=aside.querySelector('.sw-bars'),tabs=aside.querySelector('.sw-sites'),log=aside.querySelector('.sw-log')
 const hours=[...new Set(swipes.map(r=>r[0].slice(0,2)))].sort()
 const groups=['',...sites].map(site=>swipes.filter(r=>!site||r[1]===site))
 function update(index){
 const data=groups[index]
 Array.from(tabs.children).forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index))
 bars.innerHTML=hours.map(hour=>{
 const count=data.filter(r=>r[0].startsWith(hour)).length
 // 与重点设备分布共用画布中的蓝色渐变和顶部高光。
 const bar=count?`<svg width="15" height="100%" aria-hidden="true">
 <ellipse cx="7.5" rx="24" ry="5" fill="url(#azure)" opacity=".18"/>
 <rect width="15" height="100%" fill="url(#metera)" opacity=".74"/>
 <rect width="1" height="100%" fill="url(#metera)" opacity=".89"/>
 <rect x="11.5" width="3.5" height="100%" fill="#031631" opacity=".11"/>
 <rect y="-.8" width="15" height="1.6" fill="url(#topa)"/>
 <rect y="-.8" width="15" height=".6" fill="#eaffff" opacity=".84"/>
 </svg>`:''
 return '<div><b>'+count+'</b><i style="height:'+count*20+'px">'+bar+'</i>'+hour+':00</div>'
 }).join('')
 log.previousElementSibling.innerHTML='近期刷卡<small>共 '+data.length+' 条</small>'
 log.innerHTML='<div class="sw-head"><span>刷卡时间</span><span>刷卡点位</span><span>卡号后四位</span></div>'+
 data.map(([time,site,number])=>'<div data-site="'+site+'"><time>'+time+'</time><span>刷卡点 '+site+'</span><span>••'+number+'</span></div>').join('')
 log.scrollTop=0
 }
 groups.forEach((g,i)=>{
 const tab=btn(tabs,i?'刷卡点 '+sites[i-1]:'全部点位',()=>update(i))
 tab.dataset.site=sites[i-1]||''
 tab.style.setProperty('--ratio',100*g.length/swipes.length+'%')
 tab.insertAdjacentHTML('beforeend','<i></i><b>'+g.length+'</b>')
 })
 update(0)
 return
 }
 const labels=active===1?['开机中','关机中','故障中']:['空闲中','使用中','维护中']
 const meeting=active===2,display=active===1
 const records=meeting?meetings:rows
 const statusOf=(r,i)=>meeting?r[1]:i%3
 const counts=labels.map((_,i)=>records.filter((r,j)=>statusOf(r,j)===i).length)
 if(meeting){
 aside.classList.add('ov-meeting')
 aside.querySelector('header small').textContent='演示数据 · 10:30'
 }
 const stats=document.createElement('div');stats.className='ov-stats';aside.append(stats)
 const reset=btn(stats,'',()=>{filter=-1;preview=-1;draw()},'ov-ring')
 reset.innerHTML='<small>'+['教室','宣传大屏','会议室'][active]+'总数</small><strong>'+records.length+'</strong><span class="ov-track">'+counts.map(n=>'<i style="flex:'+n+'"></i>').join('')+'</span>'
 const parts=document.createElement('div');stats.append(parts)
 const list=document.createElement('div')
 function select(i){filter=filter===i?-1:i;preview=-1;draw()}
 labels.forEach((name,i)=>{
 const b=btn(parts,'',()=>select(i),'ov-stat',(filter<0&&active===0?1:filter)===i)
 b.innerHTML='<span>'+name+'</span><b>'+counts[i]+'</b><small>'+(counts[i]*100/records.length).toFixed(1)+'%</small>'
 })

 list.className='ov-items';aside.append(list)
 const group=filter<0&&active===0?1:filter

 const caption=display?'宣传大屏使用情况':meeting?(group<0?'全部会议室':labels[group]+'会议室'):labels[group]+'教室明细'
 list.innerHTML='<div class="ov-sub">'+caption+'<small>共 '+(group<0?records.length:counts[group])+(meeting?' 间':' 项')+'</small></div>'
 const head=display?['设备名称','设备状态']:meeting?['会议室','状态','会议 / 安排','时段','详情']:['教室地点','课程','任课教师','视频']
 const body=document.createElement('div');body.className='ov-scroll';list.append(body)
 const columns=display?'1fr 100px':meeting?'74px 72px 1fr 119px 84px':'1fr 1.2fr 1fr 56px'
 body.style.setProperty('--cols',columns)
 const heading=document.createElement('div')
 heading.className='ov-row ov-heading'
 heading.style.setProperty('--cols',columns)
 heading.innerHTML=head.map(n=>'<span>'+n+'</span>').join('')
 list.insertBefore(heading,body)
 records.forEach(([room,subject,teacher],i)=>{
 const status=statusOf(records[i],i)
 if(group>=0&&status!==group)return
 const r=display?[displays[i%9]+' · '+two(i+1),labels[status]]:meeting?[room,labels[status],teacher,meetings[i][3],'']:[room+' 教室',status===1?subject:'—',status===1?teacher:'—','▶']
 const b=document.createElement('div');b.className='ov-row'
 b.innerHTML=r.map((v,j)=>'<span class="'+((display||meeting)&&j===1?'s'+status:'')+'">'+v+'</span>').join('')
 if(meeting){
 const [,,,time,location,capacity,unit]=meetings[i]
 const link=btn(b.lastChild,'查看详情',()=>show('会议室 '+room+' · 演示数据',pairs([
 ['所在位置',location],['座位容量',capacity],['当前状态',labels[status]],['会议 / 安排',teacher],['时段',time],['负责部门',unit]
 ])),'ov-more')
 link.setAttribute('aria-label','查看 '+room+' 会议室详情')
 }else if(!display){
 const play=b.lastChild;play.textContent=''
 const p=btn(play,'▶',()=>{preview=i;video()},'ov-play')
 p.setAttribute('aria-label','查看'+room+'教室视频')
 }
 body.append(b)
 })
 function video(){
 root.querySelector('.ov-video')?.remove()
 if(preview<0)return
 const box=document.createElement('div');box.className='ov-video'
 box.innerHTML='<header>'+rows[preview][0]+' 教室</header><div>视频暂未接入</div>'
 close(box.firstChild,()=>{preview=-1;box.remove()});root.append(box)
 }
 video()
 }
 draw()
 return {back:backOne,refresh:draw,floors:name=>Object.keys(buildings.find(b=>b[0]===name)?.[2]||{}),focusBuilding(name,onExit){
 const index=buildings.findIndex(item=>item[0]===name)
 if(index<0)return
 site=index;picking=false;returnToMap=onExit
 floor=''
 navHost.hidden=false
 draw()
 },reset(visible){
  returnToMap=null
  site=-1;floor='';picking=false
  navHost.hidden=!visible
  draw()
 }}
}


