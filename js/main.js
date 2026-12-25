'use strict'
const $=s=>document.querySelector(s), screenNode=$('#screen'), stage=$('#window'),modal=$('#modal'), article=$('article'),ns='http://www.w3.org/2000/svg'
const names=['综合态势','综合安防','人员管理','车辆管理','建筑设备管理','零碳校园','ICT通信管理','管网管理']
const two=x=>String(x).padStart(2,'0')
let svg,el,els,roots,page,mod,detail,original=true,scale=1,canvas=[3536,728],navStack=[],timer,toolsTimer
const make=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(let [a,v] of Object.entries(attrs))e.setAttribute(a,String(v));return e}
function bind(g,fn,label){
 if(!g)return
 g.setAttribute('tabindex','0');g.setAttribute('role','button')
 if(label)g.setAttribute('aria-label',label)
 g.dataset.action='1'
 g.onclick=e=>{e.stopPropagation();fn(e)}
 g.onkeydown=e=>{if(e.target===g&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();fn(e)}}
 return g
}
function hit(x,y,w,h,fn,title){
 let a=make('rect',{x,y,width:w,height:h,fill:'transparent',rx:3,'data-hot':title})
 bind(a,fn,title);svg.append(a);return a
}
function msg(str){clearTimeout(timer);$('#notice').textContent=str;timer=setTimeout(()=>$('#notice').textContent='',1900)}
function show(title,html,large=false){
 modal.className=large?'large':''
 $('h2').textContent=title;article.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function table(cols,rows){
 return '<div class="scroll"><table><thead><tr>'+cols.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const pairs=rows=>'<dl>'+rows.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>'
const opt=(a)=>a.map(x=>'<option>'+x+'</option>').join('')
function current(){const k=location.hash.slice(1);return Object.hasOwn(pages,k)?k:'01'}
function go(id){
 modal.close()
 if(!Object.hasOwn(pages,id))return
 if(current()!==id){navStack.push(current());history.pushState(null,'','#'+id)}
 render()
}
function back(){
 if(modal.open)return modal.close()
 if(overviewBack?.())return
 if(securityBack?.())return
 if(scale!==1)return zoom(1)
 if(navStack.length)history.back()
 else if(page!==two(mod*2+1))go(two(mod*2+1))
 else if(mod)go('01')
}
function paintNav(){
 for(let [i,name] of names.entries()){
 const g=el('#顶部导航 [id="'+name+'"]')
 g.append(make('rect',{x:-114,y:-32,width:228,height:62,fill:'transparent'}))
 bind(g,()=>go(two(i*2+1)),name)
 }
 bind(el('#顶部导航 image'),()=>go('01'),'综合态势首页')
 const next=detail?mod*2+1:mod*2+2
 const btn=detail?els('text').find(t=>t.textContent==='返回首页')?.parentElement:el('#数据详情')
 if(btn){btn.append(make('rect',{x:detail?-16:-20,y:-31,width:detail?175:183,height:60,fill:'transparent'}));bind(btn,()=>go(two(next)),detail?'返回首页':'数据详情')}
}
function menu(mapping){
 for(const g of els('#场景功能 g[id]')){
 const label=g.id.replace('按钮',''),a=mapping[label]
 if(!g.querySelector('text'))continue
 g.append(make('rect',{x:-69,y:-45,width:138,height:122,fill:'transparent'}))
 bind(g,a||(()=>msg(label+'功能暂未开放')),label)
 }
}
function render(){
 clearInterval(linkTrafficTimer)
 cancelAnimationFrame(flowFrame)
 modal.close();$('#notice').textContent='';$('#hint').textContent=''
 const previous=page,offset=stage.scrollTop
 page=current();mod=page==='more'||/^t\d$/.test(page)?6:/^\d\d$/.test(page)?Math.floor((+page-1)/2):7
 detail=page==='more'||/^\d\d$/.test(page)&&+page%2===0
 const title=detail?'数据详情':page.startsWith('t')?'网络拓扑':['pit','xray'].includes(page)?'刨坑分析':mod===7&&page!=='15'?'实景对照':'首页'
 document.title=names[mod]+' · '+title+' | 中国民航大学智慧运营中心'
 screenNode.innerHTML=pages[page]
 svg=screenNode.firstElementChild;el=s=>svg.querySelector(s);els=s=>[...svg.querySelectorAll(s)];roots=[...svg.children]
 svg.setAttribute('aria-label',names[mod]+title)
 const brand=el('#顶部导航 text[transform="translate(90 53) scale(1 1)"]')
 if(brand)brand.setAttribute('dy','-5.5')
 paintNav()
 if(mod===5)energy()
 else if(mod===6)ict()
 else if(mod===7)pipes()
 else panels()
 canvas=original?[3536,728]:arrange()
 svg.setAttribute('viewBox','0 0 '+canvas.join(' '))
 $('#format').setAttribute('aria-pressed',original)
 $('#adaptive').setAttribute('aria-pressed',!original)
 const keep=['14|more','pit|xray','pipe|well','t'].some(group=>{
 const family=new RegExp('^('+group+')')
 return family.test(page)&&family.test(previous)
 })
 scale=1;resizeCanvas();stage.scrollTo(0,keep?offset:0)
 if(detail)enableCharts()
 installChartHover(svg)
 overviewBack=null
 securityBack=null
 if(page==='03'||page==='05')securityBack=mountSecurity(page==='05')
 else if(page==='07')overviewBack=mountVehicles()
 else if(!detail&&!page.startsWith('t'))overviewBack=mountOverview().back
}
function resizeCanvas(){
 const [w,h]=canvas
 const factor=original?Math.min(stage.clientWidth/w,stage.clientHeight/h):Math.max(stage.clientWidth,1000)/w
 screenNode.style.width=(w*factor*scale)+'px';screenNode.style.height=(h*factor*scale)+'px'
 $('#tools').classList.toggle('in-margin',original && stage.clientHeight-h*factor*scale>=120 && innerWidth>=380)
 $('#fit').textContent=Math.round(scale*100)+'%'
}
function reveal(){clearTimeout(toolsTimer);$('#tools').classList.add('visible');toolsTimer=setTimeout(()=>$('#tools').classList.remove('visible'),1850)}
function zoom(v,x=innerWidth/2,y=innerHeight/2){
 let r=svg.getBoundingClientRect(),dx=(x-r.x)/r.width,dy=(y-r.y)/r.height
 scale=Math.max(1,Math.min(5,v));resizeCanvas()
 let b=svg.getBoundingClientRect()
 stage.scrollBy(b.x+b.width*dx-x,b.y+b.height*dy-y);reveal()
}
function start(){
 $('#close').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)modal.close()}}
 $('#back').onclick=back
 const switchFormat=useOriginal=>{
 if(original!==useOriginal){original=useOriginal;render()}
 else zoom(1)
 reveal()
 }
 $('#format').onclick=()=>switchFormat(true)
 $('#adaptive').onclick=()=>switchFormat(false)
 $('#minus').onclick=()=>zoom(scale/1.3);$('#plus').onclick=()=>zoom(scale*1.3);$('#fit').onclick=()=>zoom(1)
 $('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('请使用浏览器的全屏功能')}}
 document.onfullscreenchange=()=>$('#expand').textContent=document.fullscreenElement?'退出全屏':'全屏'
 window.onpopstate=()=>{navStack.pop();render()}
 window.onresize=resizeCanvas
 document.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return
 if(/^[1-8]$/.test(e.key))go(two(2*+e.key-1))
 if(e.key==='Escape')back()
 if(e.key.toLowerCase()==='w'&&!e.repeat)switchFormat(!original)
 if(e.key==='0')zoom(1)
 if(['+','=','-'].includes(e.key))zoom(e.key==='-'?scale/1.3:scale*1.3)
 if(e.key==='f')$('#expand').click()
 })
 stage.addEventListener('dblclick',e=>{
  if(e.target.closest('.ov-levels'))return
  if(page==='03'&&screenNode.querySelector('.sec-host:not([hidden]) .sec-camera-focus,.sec-in-building')){
   e.preventDefault()
   if(e.target.closest('button,input,[data-action],[role=button],.sec-info'))return
   securityBack({toDistribution:true})
   if(scale!==1)zoom(1)
   return
  }
  if(!e.target.closest('[data-action],input'))zoom(scale>1?1:2.2,e.clientX,e.clientY)
 })
 stage.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.007),e.clientX,e.clientY)}},{passive:false})
 let drag
 stage.onpointerdown=e=>{if(e.pointerType==='mouse'&&scale>1&&!e.target.closest('[data-action],input,[data-route],[role=button]')){
 drag=[e.clientX,e.clientY,stage.scrollLeft,stage.scrollTop];stage.setPointerCapture(e.pointerId)}}
 stage.onpointermove=e=>{if(drag){stage.scrollLeft=drag[2]+drag[0]-e.clientX;stage.scrollTop=drag[3]+drag[1]-e.clientY}}
 stage.onlostpointercapture=()=>drag=null
 document.addEventListener('pointermove',e=>{if(e.clientY>innerHeight-21&&Math.abs(e.clientX-innerWidth/2)<190)reveal()})
 render()
}
