'use strict'

// 以详情页分时统计生成模拟流水。开场已有178辆车，按入场顺序匹配出场。
function vehicleLedger(){
 const gates=['南门','东门','西门','北门']
 const events=[],queue=[]
 function car(id){
  const local=(id*137%508)<389
  const prefix=local?'津':['京','冀','鲁'][id%3]
  return {plate:prefix+'ABCEFH'[id%6]+'·'+(10000+id*7919%90000),region:local?'本市':'外市',
   type:id%4?'长期车':'临时车',key:'V'+String(id+1).padStart(4,'0')}
 }
 for(let i=508;i<686;i++)queue.push({...car(i),arrival:(i-508)*180-43200,entrance:gates[i%4]})
 const totals=[[40,101,128,93,88,58],[28,64,75,80,71,56]]
 let id=0
 for(const [direction,hours] of totals.entries()){
  hours.forEach((count,h)=>{
   for(let i=0;i<count;i++){
    const seconds=(7+h)*3600+Math.floor((i+.5)*(h===5?1800:3600)/count)
    const gate=gates[(i*3+h+direction)%4]
    const trip=direction?queue.shift():{...car(id++),arrival:seconds,entrance:gate}
    if(direction)Object.assign(trip,{departure:seconds,exit:gate})
    else queue.push(trip)
    events.push({trip,seconds,gate,dir:direction?'出场':'进场'})
   }
  })
 }
 return events.sort((a,b)=>b.seconds-a.seconds)
}
function vehicleTime(seconds){
 const t=seconds<0?seconds+86400:seconds
 return (seconds<0?'2026-12-03':'2026-12-04')+'T'+[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(two).join(':')
}
function mountVehicles(){
 menu({'通行记录':()=>vehicleToggle(),'位置查询':()=>locate()})
 const locationTrigger=el('#场景功能 [aria-label="位置查询"]')
 const ledger=vehicleLedger()
 const trigger=el('#场景功能 [aria-label="通行记录"]')
 let host
 function close(){
  if(!host)return false
  host.remove();host=null
  trigger.setAttribute('aria-pressed','false')
  locationTrigger.setAttribute('aria-pressed','false')
  return true
 }
 const buildings=mountOverview(inside=>{if(inside)close()})
 function locate(plate=''){
  const open=locationTrigger.getAttribute('aria-pressed')==='true'
  close()
  if(open)return
  buildings.reset(true)
  locationTrigger.setAttribute('aria-pressed','true')
  host=document.createElement('div')
  host.className='sec-host parking-host'+(original?'':' regular')
  screenNode.append(host)
  parkingLookup(host,ledger,close,vehicleToggle,plate)
 }
 function vehicleToggle(plate=''){
  const open=trigger.getAttribute('aria-pressed')==='true'
  close()
  if(open)return
  buildings.reset(true)
  trigger.setAttribute('aria-pressed','true')
  host=document.createElement('div')
  host.className='sec-host'+(original?'':' regular')
  host.innerHTML=`<section class="sec-info people-panel ov-panel vehicle-panel" data-action="1">
  <header><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 11l2-6h14l2 6v8h-3v-2H6v2H3zM3 11h18M6 14h3m6 0h3"/></svg>车辆通行记录<small>演示数据</small><button class="ov-close" aria-label="关闭车辆通行记录">×</button></header>
  <div class="passages"><form>
  <input name="plate" placeholder="输入车牌号" aria-label="车牌号" autocomplete="off">
  <select name="gate" aria-label="通行位置">${opt(['全部出入口','南门','东门','西门','北门'])}</select>
  <select name="kind" aria-label="车辆类型">${opt(['全部车辆','本市','外市','长期车','临时车'])}</select>
  <select name="dir" aria-label="通行方向">${opt(['全部方向','进场','出场'])}</select>
  <div class="pass-range"><input type="hidden" name="from" value="2026-12-04T07:00"><button type="button" class="pass-date" aria-haspopup="dialog">开始时间<span></span></button>
  <input type="hidden" name="until" value="2026-12-04T12:30"><button type="button" class="pass-date" aria-haspopup="dialog">结束时间<span></span></button></div>
  <div class="vehicle-actions"><button type="submit">查询</button><button type="reset">重置</button></div></form>
  <section></section></div></section>`
  screenNode.append(host)
  host.querySelector('.ov-close').onclick=close
  const form=host.querySelector('form'),f=form.elements,body=host.querySelector('.passages section')
  setupPassDates(form)
  const data=ledger
  f.plate.value=plate
  const size=original&&screenNode.clientHeight<460?4:7
  let pageIndex=0,rows=[]
  function search(){
   const q=f.plate.value.toUpperCase().replace(/[·\s-]/g,'')
   const start=f.from.value,end=f.until.value
   if(start&&end&&start>end){
    body.innerHTML='<p role="alert">开始时间不能晚于结束时间</p>'
    return
   }
   rows=data.filter(({trip,seconds,gate,dir})=>{
    const stamp=vehicleTime(seconds).slice(0,16)
    return (!q||trip.plate.replace('·','').includes(q))&&(!start||stamp>=start)&&(!end||stamp<=end)&&
     (!f.gate.selectedIndex||gate===f.gate.value)&&(!f.dir.selectedIndex||dir===f.dir.value)&&
     (!f.kind.selectedIndex||[trip.region,trip.type].includes(f.kind.value))
   })
   pageIndex=0;list()
  }
  function list(){
   const incoming=rows.filter(r=>r.dir==='进场').length
   const max=Math.ceil(rows.length/size)
   const visible=rows.slice(pageIndex*size,(pageIndex+1)*size)
   body.innerHTML=`<div class="pass-summary">共 ${rows.length} 条<b>进场 ${incoming}</b><b>出场 ${rows.length-incoming}</b></div>
   <div class="pass-line pass-head"><span>车牌号</span><span>车辆类型</span><span>通行时间</span><span>通行位置</span><span>出入</span><span></span></div>`+
   (visible.map(({trip,seconds,gate,dir})=>`<button class="pass-line vehicle-row"><span>${trip.plate}</span><span>${trip.region} · ${trip.type}</span><span>${vehicleTime(seconds).slice(5).replace('T',' ')}</span><span>${gate}</span><b class="${dir==='进场'?'in':'out'}">${dir}</b><span>详情 ›</span></button>`).join('')||'<p>暂无匹配记录，请调整车牌号或筛选范围。</p>')+
   (max?`<footer><button ${pageIndex?'':'disabled'}>上一页</button>${pageIndex+1} / ${max}<button ${pageIndex+1<max?'':'disabled'}>下一页</button></footer>`:'')
   body.querySelectorAll('.vehicle-row').forEach((b,i)=>b.onclick=()=>detailView(visible[i]))
   body.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{pageIndex+=i?1:-1;list()})
  }
  function detailView({trip:t,dir,gate,seconds}){
   const mins=Math.floor(((t.departure??45000)-t.arrival)/60)
   body.innerHTML=`<div class="pass-summary"><button>‹ 返回列表</button><b>${t.plate}</b>${t.departure?'已离场':'在场中'}</div>`+pairs([
    ['通行记录',t.key+' · '+dir+' · '+gate],['通行时间',vehicleTime(seconds).replace('T',' ')],
    ['车辆类型',t.region+'车辆 · '+t.type],['进场',t.entrance+' · '+vehicleTime(t.arrival).replace('T',' ')],
    ['出场',t.exit?t.exit+' · '+vehicleTime(t.departure).replace('T',' '):'尚未出场'],
    [t.exit?'停留时长':'截至 12:30 已停留',Math.floor(mins/60)+' 小时 '+mins%60+' 分钟']])
   body.querySelector('button').onclick=list
   if(!t.departure){
    const find=document.createElement('button')
    find.textContent='定位车位 ›'
    find.onclick=()=>locate(t.plate)
    body.firstChild.append(find)
   }
  }
  form.onsubmit=e=>{e.preventDefault();search()}
  form.onchange=search
  form.oninput=e=>{if(e.target===f.plate&&!e.isComposing)search()}
  form.onreset=()=>queueMicrotask(search)
  search()
 }
 return ()=>close()||buildings.back()
}

// 仅为尚未离场的车辆分配唯一车位，分区容量与首页一致。
function parkingZones(ledger){
 const parked=ledger.filter(e=>!e.trip.departure).map(e=>e.trip)
 let next=0
 return [['地下 001–100',1,100,73],['地下 101–200',101,100,64],
  ['地下 201–317',201,117,91],['地上停车位',1,163,84]].map(([name,start,total,used],zone)=>{
  const slots=Array.from({length:total},(_,i)=>{
   const code=(zone===3?'G':'B')+String(start+i).padStart(3,'0')
   const trip=(i*37)%total<used?parked[next++]:null
   return {zone,code,trip}
  })
  return {name,slots,used}
 })
}
function parkingLookup(host,ledger,close,records,plate){
 const zones=parkingZones(ledger),slots=zones.flatMap(z=>z.slots)
 const gone=ledger.filter(e=>e.dir==='出场').map(e=>({trip:e.trip}))
 host.innerHTML=`<section class="ov-panel sec-info park-card" data-action="1">
 <header><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><span class="park-title">车辆位置查询</span><small>演示数据</small><button class="ov-close" aria-label="关闭位置查询">×</button></header>
 <div class="passages"><form><input name="keyword" aria-label="车牌号或车位号" placeholder="车牌号 / 车位号" autocomplete="off"><button>查询</button><button type="reset">重置</button></form>
 <div class="park-result" aria-live="polite"></div></div></section>`
 host.querySelector('.ov-close').onclick=close
 const form=host.querySelector('form'),input=form.elements.keyword,result=host.querySelector('.park-result')
 const normalize=v=>v.toUpperCase().replace(/[·\s-]/g,'')
 function display(slot){
  const t=slot.trip
  if(!t){
   result.innerHTML='<div class="park-id">'+slot.code+'<b>空闲</b></div>'+pairs([['区域名称',zones[slot.zone].name],['车位状态','暂无车辆停放']])
   return
  }
  const mins=Math.floor(((t.departure??45000)-t.arrival)/60)
  result.innerHTML=`<div class="park-profile"><div class="park-id"><small>车牌号码</small>${t.plate}<b>${slot.code?'在场 · '+slot.code:'已离场'}</b></div>
  <div class="park-picture"><svg viewBox="1919 166 194 108" preserveAspectRatio="xMidYMid slice"><image href="assets/vehicle-reference.png" width="2496" height="540"/></svg><small>车辆示意图</small></div></div>`+
  pairs([['车位号',slot.code||'已释放'],['区域名称',slot.code?zones[slot.zone].name:'无当前车位'],['车辆类型',t.region+' · '+t.type],
   ['进场时间',vehicleTime(t.arrival).replace('T',' ')],['进场位置',t.entrance],
   ...(t.exit?[['出场时间',vehicleTime(t.departure).replace('T',' ')],['出场位置',t.exit]]:[]),
   ['停留时长',mins<1?'不足 1 分钟':Math.floor(mins/60)+' 小时 '+mins%60+' 分钟']])+
   '<button class="park-history">查看车辆通行记录 ›</button>'
  result.querySelector('button').onclick=()=>records(t.plate)
 }
 const title=host.querySelector('.park-title')
 const back=document.createElement('button')
 back.textContent='‹ 返回列表'
 back.hidden=true
 form.after(back)
 const parked=slots.filter(s=>s.trip)
 let matches,page
 function detail(slot){
  if(slot.code)host.prepend(parkingScene(slot,slots))
  title.textContent=slot.trip?'车辆详情':'车位详情'
  form.hidden=true
  back.hidden=false
  display(slot)
  form.parentElement.scrollTop=0
 }
 function list(){
  host.querySelector('.parking-scene')?.remove()
  title.textContent='车辆位置查询'
  form.hidden=false
  back.hidden=true
  form.parentElement.scrollTop=0
  if(!matches.length){
   result.innerHTML='<p>没有匹配的车辆或车位，请核对车牌或车位号。</p>'
   return
  }
  const pages=Math.ceil(matches.length/6)
  result.innerHTML='<div class="park-columns"><span>车牌号码</span><span>停车区域</span><span>车位号</span></div>'
  for(const slot of matches.slice(page*6,page*6+6)){
   const row=document.createElement('button')
   row.className='park-columns park-row'
   row.innerHTML='<strong>'+(slot.trip?.plate||'空闲')+'</strong><span>'+(slot.code?zones[slot.zone].name:'已离场')+'</span><b>'+(slot.code||'—')+'</b><span>›</span>'
   row.onclick=()=>detail(slot)
   result.append(row)
  }
  result.insertAdjacentHTML('beforeend','<footer><span>'+ (matches===parked?'在场 ':'共 ')+matches.length+' 条</span><button>上一页</button>'+(page+1)+' / '+pages+'<button>下一页</button></footer>')
  const [prev,next]=result.querySelectorAll('footer button')
  prev.disabled=page===0
  next.disabled=page===pages-1
  prev.onclick=()=>{page--;list()}
  next.onclick=()=>{page++;list()}
 }
 back.onclick=list
 function search(){
  const q=normalize(input.value)
  const exact=slots.find(s=>s.code===q)
  matches=!q?parked:exact?[exact]:parked.concat(gone).filter(s=>normalize(s.trip.plate).includes(q))
  page=0
  list()
 }
 form.onsubmit=e=>{e.preventDefault();search()}
 form.onreset=()=>queueMicrotask(search)
 input.value=plate
 search()
 if(plate&&matches.length===1)detail(matches[0])
}
function parkingScene(slot,slots){
 const outside=slot.zone===3
 const lot=slots.filter(s=>(s.zone===3)===outside)
 const index=lot.indexOf(slot),aisle=Math.floor(index/40),reverse=index%40>=20
 const column=i=>i%40<20?i%20:19-i%20
 const target=column(index)
 const frame=document.createElement('div')
 frame.className='sec-frame parking-scene'
 frame.setAttribute('role','img')
 frame.setAttribute('aria-label',(outside?'地上停车场':'地下停车场')+' · '+slot.code)
 const colors=['#b3c4d2','#526a88','#e5edf1','#994745','#819ba3','#384859']
 const bays=lot.slice(aisle*40,aisle*40+40).map((s,n)=>{
  const x=(column(n)-target)*98*(reverse?-1:1)
  const far=(n>=20)===reverse
  const active=s===slot
  return `<g transform="translate(${x} ${far?116:650}) rotate(${far?0:180})">
   <rect x="-49" width="98" height="194" fill="${active?'#07799a':outside?'#43535b':'#32475a'}" stroke="#dbe9eb" stroke-width="2"/>
   <path d="M-32 22h64" stroke="#101f2a" stroke-width="9" stroke-dasharray="26 12"/>
   <path d="M-32 22h64" stroke="#ffcc57" stroke-width="6" stroke-dasharray="10 28"/>
   ${s.trip?'<use href="#parkAuto" color="'+(active?'#f3fbff':colors[Number(s.trip.key.slice(1))%colors.length])+'"/>':''}
   ${active?'<rect x="-47" y="2" width="94" height="190" fill="#56eaff18" stroke="#73fbff" stroke-width="5" style="filter:drop-shadow(0 0 8px #23deff)"/>':''}
   <text transform="${far?'':'rotate(180 0 212)'}" y="220" fill="${active?'#83ffff':'#d5e1ec'}" font-size="22" font-weight="bold">${s.code}</text>
   ${column(n)%4===0?'<use href="#parkPost" x="'+(reverse?49:-49)+'"/>':''}
  </g>`
 }).join('')
 frame.innerHTML=`<svg width="100%" height="100%" viewBox="-300 0 600 560" style="overflow:visible" text-anchor="middle">
 <defs>
  <linearGradient id="parkPaint"><stop stop-color="#091822" stop-opacity=".65"/><stop offset=".15" stop-color="#fff" stop-opacity=".23"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".87" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#001023" stop-opacity=".7"/></linearGradient>
  <pattern id="parkRoad" width="196" height="160" patternUnits="userSpaceOnUse"><rect width="196" height="160" fill="${outside?'#4e5c60':'#223344'}"/><path d="M196 0H0V160" fill="none" stroke="#ffffff12"/></pattern>
  <g id="parkAuto">
   <rect x="-31" y="34" width="73" height="150" rx="19" fill="#051324" opacity=".65"/>
   <rect x="-35" y="28" width="70" height="149" rx="16" fill="currentColor"/>
   <rect x="-35" y="28" width="70" height="149" rx="16" fill="url(#parkPaint)"/>
   <path fill="#13273a" d="M-28 46Q0 40 28 46L23 65H-23ZM-29 136L-23 108H23L29 136Q0 145-29 136M-31 56l5 14v36l-5 19M31 56l-5 14v36l5 19"/>
   <path stroke="#7fa4be" d="M-25 132L-20 112H18" fill="none"/>
   <path stroke="#ff655c" stroke-width="5" d="M-29 35h14M15 35h14"/><path stroke="#edfaff" stroke-width="5" d="M-30 166l15 5M30 166l-15 5"/>
  </g>
  <g id="parkPost">${outside?'<circle r="38" fill="#213831"/><circle r="31" fill="#527954"/>':'<rect x="-14" y="-22" width="28" height="44" fill="#c0cbd1" stroke="#142332" stroke-width="5"/><path stroke="#fbc251" stroke-width="7" d="M-15 24H15"/>'}</g>
 </defs>
 <rect x="-2000" width="4000" height="800" fill="url(#parkRoad)"/>
 <g transform="translate(${original?140:48} 0)">
 <path d="M-1900 383H1900" stroke="#ede3be" stroke-width="3" stroke-dasharray="42 32"/>
 ${bays}
 <foreignObject x="-200" y="0" width="400" height="150">
  <div xmlns="http://www.w3.org/1999/xhtml" class="park-marker sec-block" aria-pressed="true">
   <div class="sec-tag"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h8a6 6 0 0 1 0 12H9v6H5zm4 4v4h4a2 2 0 0 0 0-4z" fill-rule="evenodd"/></svg><span>${slot.trip?.plate||'空闲'}</span><b>${slot.code}</b></div>
   <i class="sec-watch-anchor"></i>
  </div>
 </foreignObject>
 </g></svg>`
 return frame
}
