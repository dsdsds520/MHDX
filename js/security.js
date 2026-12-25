'use strict'
let securityBack
function mountSecurity(people=false){
 let mode='',selected=null,popup=null,large=null
 const host=document.createElement('div')
 host.className='sec-host'+(original?'':' regular')
 screenNode.append(host)
 const dock=el('#场景功能')
 const backdrop=el('image[width="3536"]')
 const campusPlane=backdrop.parentNode
 const baseTransform=campusPlane.getAttribute('transform')
 function fitBoundary(active){
  if(original)return
  campusPlane.setAttribute('transform',active?'translate(310 144) scale(.3902715 1.34)':baseTransform)
  backdrop.setAttribute('preserveAspectRatio',active?'xMidYMid meet':'xMidYMid slice')
 }
 const baseFilter=backdrop.style.filter
 const sceneFilter=original?'blur(6px) brightness(.88)':'blur(3px) brightness(.88)'
 const floorModes=['摄像头','消防设施','紧急报警','门禁','闸机可视']
 let focusedBuilding=false,insideBuilding=false,currentFloor=''
 // 楼内每层展示五个演示门禁。
 const gatePlaces=[0,2,4,5,6]
 const accessBuildings=[['体育馆',21,49],['活动中心',32,72],['图书馆',49,34],['实验楼',63,40],
  ['公共教学楼',72,58],['食堂',66,73],['飞行教学楼',80,40],['飞行模拟仓',37,31],
  ...Array.from({length:6},(_,i)=>['宿舍楼'+(i+1)+'#',28+i*8,19])]
 const campusGates=[['西门闸机',19,32],['北门闸机',58,29],['南门出口闸机',43,77],['南门入口闸机',57,77]]
 const gateSites=accessBuildings.filter(([name])=>name==='图书馆'||name.startsWith('宿舍楼'))
 function gatePlace(name){
  return name.replace(/^宿舍楼(\d+)#$/,'$1号宿舍楼')
 }
 const buildings=mountOverview((inBuilding,name,floor)=>{
  insideBuilding=inBuilding
  host.querySelector('.sec-camera-floor')?.remove()
  if(inBuilding)closeInfo()
  currentFloor=floor
  focusedBuilding=inBuilding&&floorModes.includes(mode)
  host.classList.toggle('sec-in-building',focusedBuilding)
  host.hidden=inBuilding&&!focusedBuilding
  if(focusedBuilding&&floor)floorDevices(name,floor)
  fitBoundary(!inBuilding&&(mode==='周界'||mode==='闸机可视'||mode==='门禁'||mode==='摄像头'&&!selected))
  if(inBuilding)backdrop.style.filter=baseFilter
  else if(host.querySelector('.sec-frame'))backdrop.style.filter=sceneFilter
  if(focusedBuilding&&!floor){
   const marker=host.querySelector('[data-building-name="'+name+'"]')
   if(marker){
    info(marker,name+' · '+mode)
    const total=Number(marker.dataset.count)
    // 演示状态互斥，三项合计与楼栋标记一致。
    const offline=Math.round(total*.05),fault=Math.round(total*.025)
    distributionChart(mode==='摄像头'||people?'台':'个',[
     ['正常',total-offline-fault,'#8ceace'],['离线',offline,'#ffd18c'],['故障',fault,'#ff907f']
    ])
   }
   const access=(mode==='门禁'||mode==='闸机可视')&&accessBuildings.find(([label])=>label===name)
   if(access)return {url:backdrop.href.baseVal,x:access[1],y:access[2]}
   const target=cameras.find(([label,,,count])=>count&&label===name)
    ||blocks.find(([label])=>label===name)
   if(target)return {url:backdrop.href.baseVal,x:target[1],y:target[2]}
  }
 })
 const names=['消防设施','紧急报警','周界','摄像头','视频墙','门禁']
 const blocks=[
  ['图书馆',49,20,1118,41],['实验楼',73,24,314,4],
  ['公共教学楼',84,48,542,5],['活动中心',21,65,232,2],['食堂',75,73,486,6]
 ]
 // 校园底图演示机位，末列为楼栋汇总数量。
 const cameras=[
  ['体育馆西',19,43],['体育馆入口',23,57],['网球场',27,30],['篮球场',26,47],
  ['运动场北',18,69],['运动场东',24,74],['湖畔西路',31,61],['湖心桥',39,50],
  ['活动中心',32,79,32],['活动中心东',38,78],['西桥北口',40,32],
  ['图书馆',49,34,173],['图书馆西门',44,45],['图书馆东门',55,46],
  ['中心广场',49,55],['南门西侧',44,70],['南门东侧',56,70],['东桥南口',60,57],
  ['实验楼',63,40,74],['实验楼北',67,27],['田径场',74,31],['东区北路',81,38],
  ['教学楼西',65,65],['教学楼入口',72,59],['教学楼东',81,56],['食堂入口',66,76],
  ['生活区西',72,84],['生活区东',81,79],['东区南路',76,69]
 ]
 // 按二期校园底图的道路标定围栏落点，基准画面 2496 × 540，上下留边各 13。
 const perimeter=[
  ['西北角',725,175],['西区北门',696,217],['体育场北',664,264],['体育场东',635,308],['体育场南',602,356],
  ['活动中心西',665,357],['活动中心东',789,366],['湖畔东路',970,366],['活动中心南',963,387],['南路西段',952,427],
  ['南门西路',1040,427],['南门西侧',1130,427],['南门入口',1190,427],['南门东侧',1332,427],['南门东路',1410,427],['食堂南路',1470,427],['东南角',1507,427],
  ['食堂东侧',1490,354],['食堂北侧',1465,271],['教学楼西',1455,247],['东桥北口',1424,125],
  ['实验楼西',1560,247],['实验楼中',1790,247],['实验楼东',1950,233],
  ['实验楼北',1665,193],['北路东段',1544,193],['东北角',1438,190],['北门东侧',1430,156],['北门入口',1350,125],
  ['图书馆东北',1260,125],['图书馆北',1168,125],['北岸西段',1106,125],['北门西侧',1050,125],
  ['图书馆西北',1038,163],['西桥北口',1027,199],['西桥南口',1018,233],['图书馆西',1007,272],
  ['图书馆南',1120,272],['广场北侧',1240,272],['图书馆东',1366,272]
 ]
 const routes=[[0,1,2,3,4],[5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],
  [23,22,21,19],[24,25,26,27,20,28,29,30,31,32,33,34,35,36,37,38,39,18]]
 const channels=['南门入口','南门出口','图书馆广场','公共教学楼','实验楼','活动中心','体育馆','食堂','湖畔步道','北侧周界','运动场','宿舍区']
 function button(parent,label,fn,cls){
  const b=document.createElement('button')
  b.className=cls;b.type='button';b.dataset.action='1'
  b.setAttribute('aria-label',label);b.title=label;b.onclick=fn
  parent.append(b);return b
 }
 function label(parent,tag,text){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
 }
 let motion=[]
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:600
 function focusPoint(source){
  const frame=source.parentNode
  const bounds=frame.getBoundingClientRect()
  const photo=frame.querySelector('img')||screenNode.querySelector('.ov-floor-image')||backdrop
  const rect=photo.getBoundingClientRect()
  const x=bounds.left+bounds.width*parseFloat(source.style.left)/100
  const y=bounds.top+bounds.height*parseFloat(source.style.top)/100
  const zoom=photo===backdrop?2.15:1.75
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
  const dx=clamp(bounds.left+bounds.width*.53-x, (rect.right-x)*(1-zoom),(rect.left-x)*(1-zoom))
  const dy=clamp(bounds.top+bounds.height*.5-y, (rect.bottom-y)*(1-zoom),(rect.top-y)*(1-zoom))
  const timing={duration,fill:'forwards',easing:'cubic-bezier(.22,.68,.25,1)'}
  for(const layer of [photo,frame.querySelector('.sec-boundary')]){
   if(!layer)continue
   const box=layer.getBoundingClientRect()
   const transformOrigin=(x-box.left)/box.width*100+'% '+(y-box.top)/box.height*100+'%'
   const transform='translate('+dx/box.width*100+'%,'+dy/box.height*100+'%) scale('+zoom+')'
   motion.push(layer.animate([{transform:'none',transformOrigin,transformBox:'fill-box'},{transform,transformOrigin,transformBox:'fill-box'}],timing))
  }
  frame.classList.add('sec-zoom')
  source.setAttribute('aria-pressed','true')
  for(const item of [source,source.nextElementSibling?.matches('.sec-watch-anchor')?source.nextElementSibling:null]){
   if(item)motion.push(item.animate([{left:item.style.left,top:item.style.top},{left:(x+dx-bounds.left)/bounds.width*100+'%',top:(y+dy-bounds.top)/bounds.height*100+'%'}],timing))
  }
  return motion[0]
 }
 function dismissInfo(){
  const panel=popup
  if(!panel||panel.dataset.closing)return
  const building=panel.source.matches('[data-building-name]')
  const finish=building?draw:closeInfo
  if(!duration)return finish()
  panel.dataset.closing='true'
  panel.style.pointerEvents='none'
  const fade=panel.animate([{opacity:1,scale:1},{opacity:0,scale:.86}],{
   duration:220,easing:'ease-in',fill:'forwards'
  })
  const south=panel.source.closest('.south-view')
  if(south){
   motion.push(south.animate([{opacity:1,scale:1},{opacity:0,scale:.84}],{duration:400,fill:'forwards',easing:'ease-in'}))
  }else if(building){
   const image=screenNode.querySelector('.ov-photo img')
   if(image)motion.push(image.animate([{transform:image.style.transform},{transform:'none'}],
    {duration:520,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}))
  }else{
   for(const animation of motion){
    animation.effect.updateTiming({easing:'cubic-bezier(.8,0,.6,1)',fill:'both'})
    animation.playbackRate=-duration/520
    animation.play()
   }
  }
  Promise.all([fade,...motion].map(a=>a.finished)).then(()=>{
   if(popup===panel&&host.isConnected)finish()
  },()=>{})
 }
 function closeInfo(keepSouth=false){
  const southView=host.querySelector('.south-view')
  if(southView&&!keepSouth){
   southView.remove()
   host.querySelector('.sec-campus')?.removeAttribute('hidden')
   backdrop.style.filter=baseFilter
  }
  motion.forEach(animation=>animation.cancel())
  motion=[]
  const frame=host.querySelector('.sec-zoom')
  frame?.querySelector('[aria-pressed=true]')?.removeAttribute('aria-pressed')
  frame?.classList.remove('sec-zoom')
  if(!popup)return
  popup.source?.removeAttribute('aria-pressed')
  popup.remove();popup=null
 }
 function info(source,title,rows){
  if(popup?.source===source){dismissInfo();return}
  closeInfo(!!source.closest('.south-view'))
  const alreadyFocused=!!source.closest('.sec-camera-focus,.south-view')
  const building=source.matches('[data-building-name]')
  if(!alreadyFocused&&!building)focusPoint(source)
  popup=document.createElement('section');popup.className='sec-info ov-panel';popup.source=source
  const delay=alreadyFocused?0:building&&duration?650:duration
  popup.style.animationDelay=delay+'ms'
  if(delay)popup.animate([{visibility:'hidden'},{visibility:'hidden'}],{duration:delay})
  source.setAttribute('aria-pressed','true')
  host.append(popup)
  const header=label(popup,'header','')
  header.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 21 6v6q0 6-9 10-9-4-9-10V6Z M8 12l3 3 5-6"/></svg>'
  label(header,'span',title)
  label(header,'small','演示数据')
  button(header,'关闭详情',dismissInfo,'ov-close').textContent='×'
  if(rows)popup.insertAdjacentHTML('beforeend',pairs(rows))
 }
 function distributionChart(unit,types){
  const total=types.reduce((sum,[,count])=>sum+count,0)
  const chart=label(popup,'div','')
  chart.className='sec-types'
  chart.innerHTML='<div class="sec-ring"><svg viewBox="0 0 100 100" aria-hidden="true"></svg><strong>'+total+'</strong><small>总数（'+unit+'）</small></div><div class="sec-legend"></div>'
  const svg=chart.querySelector('svg')
  let offset=0
  for(const [type,count,color] of types){
   const percent=total?count*100/total:0
   const arc=document.createElementNS(svg.namespaceURI,'circle')
   for(const [key,value] of Object.entries({cx:50,cy:50,r:41,pathLength:100,stroke:color,'stroke-dasharray':(percent===100?100:percent-Math.min(1,percent/4))+' 100','stroke-dashoffset':-offset}))arc.setAttribute(key,value)
   if(count)svg.append(arc)
   offset+=percent
   const row=label(chart.lastChild,'div',type)
   row.style.setProperty('--tone',color)
   label(row,'b',count+' '+unit)
   label(row,'small',percent.toFixed(1)+'%')
   row.onmouseenter=arc.onmouseenter=()=>{arc.classList.add('lit');row.classList.add('lit')}
   row.onmouseleave=arc.onmouseleave=()=>{arc.classList.remove('lit');row.classList.remove('lit')}
  }
 }
 function backScene({toDistribution=false}={}){
  if(large){
   const source=large.source
   large.remove();large=null
   source.setAttribute('aria-expanded','false')
   source.focus({preventScroll:true})
   return true
  }
  if(motion.length&&!popup){closeInfo();return true}
  if(popup&&!toDistribution){dismissInfo();return true}
  if(focusedBuilding){draw();return true}
  if(insideBuilding)return buildings.back()
  if(selected){selected=null;draw();return true}
  if(!mode)return buildings.back()
  mode='';draw();return true
 }
 function scene(id){
  backdrop.style.filter=sceneFilter
  const frame=document.createElement('div')
  frame.className='sec-frame'
  frame.dataset.shot=id
  const image=document.createElement('img')
  image.src='assets/security/'+id+'.png';image.alt='';image.draggable=false
  frame.append(image);host.append(frame)
  return frame
 }
 function point(frame,x,y,title,fn,cls='sec-target'){
  const b=button(frame,title,()=>fn(b),cls)
  b.style.left=x+'%';b.style.top=y+'%'
  return b
 }
 function buildingMarks(){
  const fire=mode==='消防设施'
  const area=document.createElement('div');area.className='sec-campus';host.append(area)
  area.dataset.kind=fire?'fire':'alarm'
  const symbol=fire?dock.querySelector('#消防设施 [fill*=keyInk]').parentNode.innerHTML:'<path d="M5 17v-5a7 7 0 0 1 14 0v5M3 20h18M12 2V1M4 5 2 3m18 2 2-2m-10 7v3m0 3v.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'
  blocks.forEach(([name,x,y,f,a])=>{
   const count=fire?f:a
   const b=point(area,x,y,name+' · '+mode+' '+count,()=>buildings.focusBuilding(name,draw),'sec-block')
   b.dataset.buildingName=name
   b.dataset.count=count
   const tag=label(b,'span','')
   tag.className='sec-tag'
   tag.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+(fire?'32 32':'24 24')+'">'+symbol+'</svg>'
   label(tag,'span',name);label(tag,'b',count.toLocaleString('en-US'))
   label(b,'i','').className='sec-pin'
  })
 }
 function still(index){
  const x=Math.round(index%3*1448/3)+4,y=Math.round(Math.floor(index/3)*1086/4)+4
  return '<svg class="sec-still" viewBox="'+x+' '+y+' 474 263" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="assets/security/wall-demo.png" width="1448" height="1086"/></svg>'
 }
 const gateStates=new Map()
 function gateInfo(source,name,place=name.slice(0,-2),direction){
  if(place.startsWith('南门')&&!source.closest('.south-view')){
   closeInfo()
   source.parentNode.hidden=true
   const view=scene('gate-clean')
   view.classList.add('south-view')
   view.style.setProperty('--gate-x',name.includes('入口')?'80.5%':'19.5%')
   source=point(view,50,53,name,b=>gateInfo(b,name),'sec-watch')
   decorateCamera(view,source,name,53,null,people?'闸机可视':'门禁')
  }
  info(source,name)
  if(!popup)return
  const entry=name.includes('入口')
  popup.classList.add('sec-gate')
  const stats=label(popup,'div','')
  stats.className='gate-stats'
  stats.innerHTML='<span>今日进人数<strong>4,318</strong></span><span>今日出人数<strong>3,226</strong></span>'
  const records=label(popup,'details','')
  label(records,'summary','人员通行记录')
  const recent=(passageData??=makePassages()).filter(r=>!r.blocked&&r.place===place&&(!direction||r.dir===direction))
  const incoming=recent.filter(r=>r.dir==='入').length
  stats.querySelectorAll('strong').forEach((n,i)=>n.textContent=(i?recent.length-incoming:incoming).toLocaleString())
  for(const record of recent.slice(0,3)){
   const row=label(records,'div',record.time)
   label(row,'span',record.dir==='入'?'进入':'离开')
   label(row,'span','验证通过')
  }
  button(records,'查看通行明细',()=>{
   if(!people){
    show(name+' · 通行明细（演示数据）','<div></div>',true)
    peopleRecords(article.firstChild,place)
    return
   }
   mode='通行记录';draw()
   const fields=host.querySelector('form').elements
   fields.place.value=place
   if(direction)fields.direction.value=direction
   fields.place.dispatchEvent(new Event('change',{bubbles:true}))
  },'gate-toggle').textContent='查看通行明细 ›'
  const control=label(popup,'div','通道远程控制（模拟）')
  control.className='gate-control'
  const toggle=button(control,'模拟通道远程控制',()=>setState(!gateStates.get(name)),'gate-toggle')
  function setState(on){
   gateStates.set(name,on)
   toggle.setAttribute('aria-checked',String(on))
   toggle.textContent=on?'开启':'关闭'
  }
  toggle.setAttribute('role','switch')
  setState(gateStates.get(name)??true)

  if(!place.startsWith('南门'))return
  const preview=label(popup,'div','')
  preview.className='gate-preview'
  preview.innerHTML=still(entry?0:1)
  label(preview,'small',name+' · 静态演示')
 }
 function wall(){
  for(const side of [0,1]){
   const grid=document.createElement('div')
   grid.className='sec-wall '+(side?'right':'left')
   const heading=label(grid,'header','视频监控')
   label(heading,'em','静态演示')
   label(heading,'small',side?'07 — 12':'01 — 06')
   host.append(grid)
   channels.slice(side*6,side*6+6).forEach((name,i)=>{
    const b=button(grid,name+' · 查看视频',()=>{
     const same=large?.source===b
     if(large)backScene()
     if(same)return
     large=document.createElement('section')
     large.className='ov-panel sec-preview'
     large.setAttribute('role','dialog')
     large.setAttribute('aria-label',name+'视频预览')
     large.source=b
     b.setAttribute('aria-expanded','true')
     host.append(large)
     const header=label(large,'header','')
     label(header,'b',two(side*6+i+1))
     header.append(name)
     const close=button(header,'关闭视频预览',backScene,'ov-close')
     close.textContent='×'
     const body=label(large,'div','')
     body.append(b.querySelector('.sec-still').cloneNode(true))
     label(body,'small','静态演示')
     close.focus({preventScroll:true})
    },'sec-feed')
    b.setAttribute('aria-haspopup','dialog')
    b.setAttribute('aria-expanded','false')
    const index=side*6+i
    b.innerHTML=still(index)
    const caption=label(b,'span','')
    label(caption,'b',two(side*6+i+1))
    caption.append(name)
    caption.insertAdjacentHTML('beforeend','<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4"/></svg>')
   })
  }
 }
 function decorateCamera(frame,marker,name,top,i,icon='摄像头'){
    marker.removeAttribute('title')
    if(i!=null){
    if([1,3,4,8,19,26,32,34].includes(i))marker.style.setProperty('--shift','-42%')
    if([0,2,7,18,27,33,35].includes(i))marker.style.setProperty('--shift','42%')
    if([11,15,28,30].includes(i))marker.style.setProperty('--stem','3em')
    if(!original){
     if([11,15].includes(i))marker.style.setProperty('--stem','5em')
     if([1,3,4,25,28,32].includes(i))marker.style.setProperty('--shift',i===4?'20%':'0%')
     if([6,10,12,14,16,20,22,25,28,30,37,39].includes(i))marker.style.setProperty('--stem','3em')
    }
    }
    marker.style.setProperty('--depth',1+Math.round(top*10))
    const anchor=label(frame,'i','')
    anchor.className='sec-watch-anchor'
    anchor.setAttribute('aria-hidden','true')
    anchor.style.left=marker.style.left
    anchor.style.top=marker.style.top
    anchor.style.setProperty('--stem',marker.style.getPropertyValue('--stem'))
    marker.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32"></svg>'
    if(people){
     marker.firstChild.innerHTML='<path fill="currentColor" d="M3 5h26v4H3zm4 6h5v14h3v3H4v-3h3zm13 0h5v14h3v3H17v-3h3zM13 14h6v3h-6z"/>'
     label(marker,'span',name)
     return
    }
    const shape=dock.querySelector('#'+icon+' [fill*=keyInk]')
    if(icon==='摄像头')marker.firstChild.append(shape.cloneNode(true))
    else{
     marker.firstChild.setAttribute('viewBox','-16 -16 32 32')
     const group=icon==='消防设施'?shape.parentNode.parentNode:shape.parentNode
     marker.firstChild.append(group.cloneNode(true))
    }
    label(marker,'span',name)
 }
 function floorDevices(name,floor){
  const frame=document.createElement('div')
  frame.className='sec-campus sec-perimeter sec-camera-floor'
  if(mode==='闸机可视'){
   host.append(frame)
   if(floor!=='1F'||!gateSites.some(([site])=>site===name)){
    const note=label(frame,'span','该楼层暂无闸机')
    note.style.cssText='position:absolute;left:50%;top:28%;translate:-50%;background:#132b40df;color:white;padding:.5em 1em;border-radius:.4em'
    return
   }
   for(const [dir,x] of [['入',39],['出',61]]){
    const place=gatePlace(name),title=dir+'口闸机'
    const pin=point(frame,x,54,title,b=>gateInfo(b,place+' · '+title,place,dir),'sec-watch')
    decorateCamera(frame,pin,title,54)
   }
   return
  }
  const level=floor.replace('-','B').replace('F','')
  const fireTypes=['消防栓','烟感','温感','烟感','消防栓','手报','烟感']
  const prefix={'消防设施':'XF','紧急报警':'BJ','门禁':'MJ','摄像头':'CAM'}[mode]
  const places=[
   ['西侧楼梯',29,47],['北廊西侧',37,34],['电梯厅',50,36],
   ['北廊东侧',62,34],['东侧楼梯',73,48],['西侧通道',29,69],['东侧通道',69,69]
  ]
  places.forEach(([place,x,y],i)=>{
   if(mode==='紧急报警'&&i!==2&&i!==5&&i!==6)return
   if(mode==='门禁'&&!gatePlaces.includes(i))return
   const left=original?x:45+(x-50)*.60
   const top=original?y:46+(y-46)*.49+(i===2?5:0)
   const type=mode==='消防设施'?fireTypes[i]:mode==='紧急报警'?'报警按钮':mode
   const title=floor+' '+(mode==='摄像头'?place:type)
   const marker=point(frame,left,top,title,b=>{
    const rows=[['所在楼层',name+' '+floor],['安装位置',place],['设备编号',prefix+'-'+level+two(i+1)],['设备状态','在线']]
    if(mode==='摄像头')rows.push(['视频预览','视频暂未接入'])
    if(mode==='门禁')rows.push(['门锁状态','已锁定'])
    if(mode==='紧急报警')rows.push(['报警状态','正常'])
    info(b,name+' · '+title,rows)
   },'sec-watch')
   decorateCamera(frame,marker,title,top,null,mode)
   marker.setAttribute('aria-label',title+' · '+place)
  })
  host.append(frame)
 }
 function draw(){
  closeInfo();host.replaceChildren();large=null
  buildings.reset(mode!=='视频墙')
  fitBoundary((mode==='周界'||mode==='闸机可视'||mode==='门禁'||mode==='摄像头'&&!selected))
  backdrop.style.filter=baseFilter
  for(const panel of els('#告警态势,#设备与处置'))panel.style.visibility=mode==='视频墙'?'hidden':''
  for(const g of dock.querySelectorAll('[aria-label]'))g.setAttribute('aria-pressed',String(g.getAttribute('aria-label')===mode))
  if(people){
   if(mode==='通行记录'){
    const panel=label(host,'section','')
    panel.className='sec-info ov-panel people-panel'
    panel.dataset.action='1'
    const header=label(panel,'header','人员通行记录')
    header.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 21H4V3h11l4 4v3M8 8h5M8 12h3"/><circle cx="17" cy="17" r="5"/><path d="M17 14v3l2 1"/></svg>')
    label(header,'small','演示数据')
    button(header,'关闭通行记录',()=>backScene(),'ov-close').textContent='×'
    peopleRecords(label(panel,'div',''))
   }
   if(mode==='闸机可视'){
    const gate=label(host,'div','')
    gate.className='sec-campus sec-perimeter'
    for(const [name,x,y] of [...campusGates,...gateSites]){
     const building=gateSites.some(([site])=>site===name)
     const title=building?gatePlace(name):name
     const marker=point(gate,x,y,building?title+' · 2 台闸机':name,b=>building?buildings.focusBuilding(name,draw):gateInfo(b,name),'sec-watch')
     decorateCamera(gate,marker,title,y)
     if(building){
      marker.dataset.buildingName=name
      marker.dataset.count=2
      label(marker,'b',2)
     }
     if(!original){
      if(x===19)marker.style.setProperty('--shift','45%')
      if(y===19&&x%16===12)marker.style.setProperty('--stem','4em')
     }
    }
   }
   return
  }
  if(!mode){scene(11);return}
  if(mode==='视频墙'){wall();return}
  if(mode==='消防设施'||mode==='紧急报警'){buildingMarks();return}
  if(mode==='门禁'){
   const gate=label(host,'div','')
   gate.className='sec-campus sec-perimeter sec-access'
   for(const [name,x,y] of campusGates){
    const marker=point(gate,x,y,name,b=>gateInfo(b,name),'sec-watch')
    decorateCamera(gate,marker,name,y,null,'门禁')
    if(!original&&x===19)marker.style.setProperty('--shift','45%')
   }
   for(const [name,x,y] of accessBuildings){
    const count=buildings.floors(name).length*gatePlaces.length
    const marker=point(gate,x,y,name+'门禁 '+count+' 个',()=>buildings.focusBuilding(name,draw),'sec-watch')
    decorateCamera(gate,marker,name,y,null,'门禁')
    if(!original){
     if(name.startsWith('宿舍楼')&&x%16===12)marker.style.setProperty('--stem','4em')
     if(x<=21)marker.style.setProperty('--shift','45%')
     if(x>=80)marker.style.setProperty('--shift','-45%')
    }
    if(count){
     marker.dataset.buildingName=name
     marker.dataset.count=count
     label(marker,'b',count)
    }
   }
   return
  }
  if(selected){
   const frame=scene(15)
   const showCamera=source=>info(source,selected,[['设备状态','在线'],['视频预览','视频暂未接入']])
   const b=point(frame,49.5,23,selected,showCamera,'sec-watch')
   frame.classList.add('sec-camera-focus')
   decorateCamera(frame,b,selected,23)
   showCamera(b)
   return
  }
  const border=mode==='周界',frame=document.createElement('div')
  frame.className='sec-campus sec-perimeter'
  if(border){
   const line=document.createElementNS('http://www.w3.org/2000/svg','svg')
   line.setAttribute('viewBox','0 0 100 100')
   line.setAttribute('preserveAspectRatio','none')
   line.setAttribute('aria-hidden','true')
   line.classList.add('sec-boundary')
   const coords=perimeter.map(([,x,y])=>[x/2496*100,(y-13)/514*100])
   line.innerHTML='<defs><linearGradient id="sec-fence" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#21efff" stop-opacity=".06"/><stop offset="1" stop-color="#21efff" stop-opacity=".4"/></linearGradient></defs>'
   for(const route of routes){
    route.slice(1).forEach((index,j)=>{
     const [x,y]=coords[route[j]],[u,v]=coords[index]
     const panel=document.createElementNS(line.namespaceURI,'polygon')
     panel.setAttribute('points',`${x},${y} ${u},${v} ${u},${v-5} ${x},${y-5}`)
     panel.setAttribute('fill','url(#sec-fence)')
     panel.setAttribute('stroke','none')
     line.append(panel)
    })
    const path=document.createElementNS(line.namespaceURI,'polyline')
    path.setAttribute('points',route.map(i=>coords[i].join(',')).join(' '))
    line.append(path)
   }
   frame.append(line)
   perimeter.forEach(([name],i)=>{
    const [left,top]=coords[i]
    const marker=point(frame,left,top,name,b=>{
     info(b,name+' · 周界监控',[['布防状态','已布防'],['设备状态','在线'],['监控画面','视频暂未接入']])
    },'sec-watch')
    decorateCamera(frame,marker,name,top,i)
   })
   host.append(frame)
   return
  }
  cameras.forEach(([name,x,y,count])=>{
   const marker=point(frame,x,y,count?name+'摄像头 '+count+' 台':name,b=>{
    if(count){
     buildings.focusBuilding(name,draw)
    }else{
     closeInfo()
     const zoom=focusPoint(b)
     zoom.onfinish=()=>{if(motion.includes(zoom)&&host.isConnected){selected=name;draw()}}
    }
   },'sec-watch')
   if(!original&&x>=81)marker.style.setProperty('--shift','-42%')
   if(!original&&x<=19)marker.style.setProperty('--shift','42%')
   decorateCamera(frame,marker,name,y)
   if(count){
    marker.dataset.buildingName=name
    marker.dataset.count=count
    label(marker,'b',count)
   }
  })
  host.append(frame)
 }
 menu(Object.fromEntries((people?['通行记录','闸机可视']:names).map(name=>[name,()=>{
  mode=mode===name?'':name;selected=null
  if(currentFloor&&floorModes.includes(mode)){
   for(const g of dock.querySelectorAll('[aria-label]'))g.setAttribute('aria-pressed',String(g.getAttribute('aria-label')===mode))
   buildings.refresh()
  }else draw()
 }])))
 draw()
 return backScene
}

