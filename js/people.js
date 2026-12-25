'use strict'
// 演示记录按二期详情页的分时流量与区域总量生成，不含真实人员信息。
function makePassages(){
 const rows=[]
 const names=['陈星','林悦','程远','苏晴','何川','周桐','徐宁','沈嘉','李晨','顾清','刘洋','吴思','许文','赵安','王楠','张明']
 const types=['本科生','研究生','专科生','教师','其他人员']
 function add(place,dir,seconds,id,role,blocked=false){
  rows.push({place,dir,seconds,id:'P'+String(10000+id),name:names[id%names.length],role,blocked,
   time:[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(two).join(':')})
 }
 let serial=0
 ;[[726,1184,856,492,618,442],[326,482,561,604,610,643]].forEach((counts,d)=>{
  counts.forEach((count,h)=>{
   for(let i=0;i<count;i++){
    const id=serial++*173%4318
    const role=id>=4261?'访客':types[[2894,3367,3635,4151,4318].findIndex(limit=>id<limit)]
    add(i%5===0?'西门':i%5===1?'北门':d?'南门出口':'南门入口',d?'出':'入',(7+h)*3600+Math.floor(i*(h===5?1800:3600)/count),id,role)
   }
  })
 })
 for(const [place,enter,leave] of [['图书馆',486,415],...dorms]){
  for(const [dir,count] of [['入',enter],['出',leave]]){
   for(let i=0;i<count;i++){
    const id=57+serial++*137%2837
    add(place,dir,25200+Math.floor(i*19800/count),id,'本科生')
   }
  }
 }
 ;['南门入口','西门','北门'].forEach((p,i)=>add(p,'入',44520-i*3810,5001+i,'外来人员',true))
 return rows.sort((a,b)=>b.seconds-a.seconds)
}
let passageData
function peopleRecords(root,initial=''){
 const data=passageData??=makePassages()
 root.className='passages'
 const places=['南门入口','南门出口','西门','北门','图书馆',...dorms.map(r=>r[0])]
 root.innerHTML=`<nav aria-label="通行记录分类"><button>通行明细</button><button>黑名单拦截</button><button>区域通行</button><button>出入口监控</button></nav>
 <form>
 <input name="query" placeholder="姓名 / 人员编号" aria-label="姓名或人员编号">
 <select name="place" aria-label="通行位置">${opt(['全部位置',...places])}</select>
 <select name="scope" aria-label="统计范围">${opt(['全部范围','校门合计','重点区域','访客入校'])}</select>
 <select name="direction" aria-label="通行方向">${opt(['全部方向','入','出'])}</select>
 <div class="pass-range">
 <input type="hidden" name="from" value="2026-12-04T07:00"><button type="button" class="pass-date" aria-haspopup="dialog">开始时间<span></span></button>
 <input type="hidden" name="until" value="2026-12-04T12:30"><button type="button" class="pass-date" aria-haspopup="dialog">结束时间<span></span></button>
 </div>
 <button type="reset">重置</button></form>
 <section></section>`
 const form=root.querySelector('form'),f=form.elements,body=root.querySelector('section')
 setupPassDates(form)
 const tabs=[...root.querySelectorAll('nav button')]
 const size=root.closest('.people-panel')&&original&&screenNode.clientHeight<450?3:6
 const icons=[
  'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  'M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 11h8',
  'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',
  'M4 5h10q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM16 10l6-4v12l-6-4'
 ]
 tabs.forEach((button,i)=>button.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'))
 let tab=0,current=0
 if(initial)f.place.value=initial
 function switchTab(i){
  tab=i;current=0
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  form.hidden=i>1
  if(i<2)form.reset()
  render()
 }
 tabs.forEach((b,i)=>b.onclick=()=>switchTab(i))
 function render(){
  if(tab===2){
   body.innerHTML='<div class="pass-summary">今日重点区域 <b>进入 2,133</b><b>离开 1,708</b>在场 3,580 人</div>'+[['图书馆',486,415],...dorms].map(([name,a,b],i)=>`<button class="pass-dorm"><span>${name}</span><strong>${a}</strong><i style="--share:${100*a/(a+b)}%"></i><strong>${b}</strong>在场 ${[826,493,428,391,558,406,478][i]} 人 ›</button>`).join('')
   body.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{switchTab(0);f.place.value=b.firstChild.textContent;render()})
   return
  }
  if(tab===3){
   const source=new DOMParser().parseFromString(pages['06'],'image/svg+xml')
   const feeds=[...source.querySelectorAll('svg[width="414"]')]
   body.innerHTML='<div class="pass-summary">出入口监控 · 静态演示 <span>点击画面放大</span></div><div class="pass-feeds"></div>'
   feeds.forEach((feed,i)=>{
    const b=document.createElement('button')
    const use=feed.querySelector('use')
    if(use){
     const campus=source.querySelector('#campusView').cloneNode(true)
     campus.removeAttribute('id')
     use.replaceWith(campus)
    }
    feed.removeAttribute('width');feed.removeAttribute('height')
    b.append(document.importNode(feed,true),'监控 '+two(i+1))
    b.onclick=()=>b.classList.toggle('expanded')
    body.lastChild.append(b)
   })
   return
  }
  const q=f.query.value.trim().toUpperCase()
  const start=f.from.value,until=f.until.value
  if(start&&until&&start>until){
   body.innerHTML='<p role="alert">开始时间不能晚于结束时间</p>'
   return
  }
  const rows=data.filter(r=>r.blocked===!!tab&&(!q||(r.name+r.id).includes(q))&&
   (!f.place.selectedIndex||f.place.value===r.place)&&(!f.scope.selectedIndex||f.scope.value==='访客入校'&&r.role==='访客'&&r.dir==='入'||f.scope.value==='校门合计'&&places.indexOf(r.place)<4||f.scope.value==='重点区域'&&places.indexOf(r.place)>=4)&&(!f.direction.selectedIndex||f.direction.value===r.dir)&&
   (!start||'2026-12-04T'+r.time>=start)&&(!until||'2026-12-04T'+r.time<=until+':59'))
  const enter=rows.filter(r=>r.dir==='入').length
  const end=Math.max(1,Math.ceil(rows.length/size))
  body.innerHTML=`<div class="pass-summary">共 ${rows.length.toLocaleString()} 条 <b>${tab?'已拦截':'进入'} ${enter}</b>${tab?'':'<b>离开 '+(rows.length-enter)+'</b>'}</div>
   <div class="pass-line pass-head"><span>姓名 / 编号</span><span>身份</span><span>时间</span><span>通行位置</span><span>${tab?'结果':'出入'}</span></div>`+
   (rows.slice(current*size,current*size+size).map(r=>`<div class="pass-line"><span>${r.name} <small>${r.id}</small></span><span>${r.role}</span><span>${r.time}</span><span>${r.place}</span><b class="${r.blocked?'blocked':r.dir==='入'?'in':'out'}">${r.blocked?'拦截':r.dir}</b></div>`).join('')||'<p>暂无匹配记录，请调整筛选条件</p>')+
   `<footer><button ${current?'':'disabled'}>上一页</button>${current+1} / ${end}<button ${current+1<end?'':'disabled'}>下一页</button></footer>`
  body.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{current+=i?1:-1;render()})
 }
 form.oninput=form.onchange=form.onsubmit=e=>{if(e.type==='submit')e.preventDefault();current=0;render()}
 form.onreset=()=>queueMicrotask(()=>{current=0;render()})
 tabs[0].setAttribute('aria-pressed','true')
 render()
}


function setupPassDates(form){
 const popup=document.createElement('div')
 popup.popover='auto'
 popup.className='pass-picker'
 popup.setAttribute('role','dialog')
 popup.dataset.action='1'
 form.append(popup)
 const fields=[...form.querySelectorAll('.pass-date')]
 const defaults=fields.map(b=>b.previousElementSibling.value)
 function sync(b){
  b.querySelector('span').textContent=b.previousElementSibling.value.replace('T',' ').replaceAll('-','/')||'请选择'
 }
 form.addEventListener('reset',()=>fields.forEach((b,i)=>{
  b.previousElementSibling.value=defaults[i]
  sync(b)
 }))
 popup.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')popup.hidePopover()}
 fields.forEach((b,index)=>{
  sync(b)
  b.onclick=()=>{
   const input=b.previousElementSibling
   const value=input.value||defaults[index]
   let [year,month,day,hour,minute]=value.split(/[-T:]/).map(Number)
   const caption=index?'结束时间':'开始时间'
   popup.setAttribute('aria-label',caption)
   popup.innerHTML=`<div class="pp-top"><strong>${caption}</strong><output></output></div>
   <div class="pp-body"><div><div class="pp-month"><button type="button" aria-label="上个月">‹</button><b></b><button type="button" aria-label="下个月">›</button></div>
   <div class="pp-days"></div></div><div class="pp-time"></div></div>
   <div class="pp-actions"><button type="button">清空</button><button type="button">取消</button><button type="button">确定</button></div>`
   const days=popup.querySelector('.pp-days')
   function stamp(){return String(year).padStart(4,'0')+'-'+two(month)+'-'+two(day)+'T'+two(hour)+':'+two(minute)}
   function update(){popup.querySelector('output').textContent=stamp().replace('T','  ')}
   function draw(){
    popup.querySelector('.pp-month b').textContent=year+' 年 '+two(month)+' 月'
    const first=(new Date(year,month-1,1).getDay()+6)%7
    const last=new Date(year,month,0).getDate()
    day=Math.min(day,last)
    days.innerHTML=[...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('')
    for(let n=1;n<=last;n++){
     const cell=document.createElement('button')
     cell.type='button'
     cell.textContent=n
     if(n===1)cell.style.gridColumnStart=first+1
     cell.setAttribute('aria-pressed',n===day)
     cell.onclick=()=>{day=n;days.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');cell.setAttribute('aria-pressed','true');update()}
     days.append(cell)
    }
    update()
   }
   popup.querySelectorAll('.pp-month button').forEach((btn,i)=>btn.onclick=()=>{
    const date=new Date(year,month-1+(i?1:-1),1)
    if(date.getFullYear()<100||date.getFullYear()>9999)return
    month=date.getMonth()+1;year=date.getFullYear();draw()
   })
   draw()
   for(const [title,count] of [['时',24],['分',60]]){
    const col=document.createElement('div')
    col.innerHTML='<span>'+title+'</span><div></div>'
    const list=col.lastChild
    for(let i=0;i<count;i++){
     const option=document.createElement('button')
     option.type='button';option.textContent=two(i)
     option.setAttribute('aria-label',i+title)
     option.setAttribute('aria-pressed',i===(count===24?hour:minute))
     option.onclick=()=>{
      list.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false')
      option.setAttribute('aria-pressed','true')
      if(count===24)hour=i;else minute=i
      update()
     }
     list.append(option)
    }
    popup.querySelector('.pp-time').append(col)
   }
   popup.querySelectorAll('.pp-actions button').forEach((btn,i)=>btn.onclick=()=>{
    if(i!==1){input.value=i===0?'':stamp();sync(b);input.dispatchEvent(new Event('change',{bubbles:true}))}
    popup.hidePopover();b.focus({preventScroll:true})
   })
   popup.style.fontSize=Math.min(18,Math.max(12,parseFloat(getComputedStyle(b).fontSize)))+'px'
   popup.showPopover()
   const box=b.getBoundingClientRect()
   const panel=form.closest('.passages').getBoundingClientRect()

   const beside=box.bottom+popup.offsetHeight+12>innerHeight&&panel.right+popup.offsetWidth+32<innerWidth
   const x=beside?panel.right+24:Math.min(box.left,innerWidth-popup.offsetWidth-8)
   popup.style.left=Math.max(8,x)+'px'
   popup.style.top=Math.max(6,Math.min(beside?panel.top:box.bottom+6,innerHeight-popup.offsetHeight-6))+'px'
   for(const opt of popup.querySelectorAll('.pp-time [aria-pressed=true]'))opt.parentElement.scrollTop=opt.offsetTop-2*opt.offsetHeight
   popup.querySelector('.pp-days [aria-pressed=true]').focus({preventScroll:true})
  }
 })
}

