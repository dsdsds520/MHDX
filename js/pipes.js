const visibleNets=new Set([0])
let pipeJump=null,depth=1
function pipes(){
 menu({'刨坑分析':()=>go('pit'),'实景对照':()=>go('home')})
 if(page==='15')mapPage()
 else if(page==='16')ledgers()
 else if(['pit','xray'].includes(page))excavate()
 else scene()
}
function pipeCard(i,locate){
 const r=networkData.records[i],v=r.well
 show('管段信息 · '+r.id,pairs([['类别',r.name],['用途',r.use],['材质',r.material],['管径 / 断面',r.dn],['管顶埋深',r.dep],['管段长度',r.span+' m'],['安装位置',r.area+' · '+r.loc]])+'<h3>关联管井</h3>'+pairs([['井号',v.井号],['井盖编号',v.井盖编号],['井型',v.井型],['井深',v.井深],['结构',v.结构]])+'<div class="row"><button id="locate">三维定位</button>'+(i?'':'<button id="compare">实景对照</button>')+'</div>')
 $('#locate').onclick=()=>locate(i)
 if(!i)$('#compare').onclick=()=>go('pipevideo0')
}
function ledger(well,query=''){
 const rows=networkData.records
 const keys=well?['井型','结构','关联状态']:['类别','用途','材质']
 const info=r=>[r.area,...(well?[r.well.井型,r.well.结构.slice(0,2),'已关联']:[r.name,r.use,r.material])]
 const filters=['全校',...keys.map(t=>'全部'+t)].map((t,i)=>'<select aria-label="'+t+'">'+opt([t,...new Set(rows.map(r=>info(r)[i]))])+'</select>').join('')
 const title=well?'管井台账':'管线查询'
 show(title,'<div class="row">'+filters+'<input type="search" id="query" aria-label="搜索编号或位置" placeholder="搜索编号、名称或位置"></div><div id="results"></div>',true)
 const list=()=>{
 const term=$('#query').value.trim().toLowerCase()
 const data=rows.filter(r=>[r.id,r.name,r.use,r.dn,r.material,r.area,r.loc,...Object.values(r.well)].join(' ').toLowerCase().includes(term)&&[...article.querySelectorAll('select')].every((s,i)=>s.selectedIndex===0||s.value===info(r)[i]))
 $('#results').innerHTML=data.length?table(well?['井号','井型','结构','井深','关联管段','所属区域','操作']:['管段编号','类别','用途','材质','规格','所属区域','操作'],data.map(r=>[...(well?[r.well.井号,r.well.井型,r.well.结构,r.well.井深,r.id]:[r.id,r.name,r.use,r.material,r.dn]),r.area,'<button data-index="'+r.i+'">定位</button>'])):'<p>没有匹配的记录</p>'
 for(let b of article.querySelectorAll('[data-index]'))b.onclick=()=>locate(+b.dataset.index,well)
 }
 $('#query').value=query;article.querySelector('.row').oninput=list;list();$('#query').focus()
}
function locate(i,well=false,target=null){
 pipeJump={i,well,target}
 visibleNets.add(i)
 go('15')
}
function nearestPipe(paths,point){
 let best=Infinity,target
 for(const path of paths){
 const length=path.getTotalLength()
 const steps=Math.ceil(length/5)||1
 for(let j=0;j<=steps;j++){
 const {x,y}=path.getPointAtLength(length*j/steps)
 const distance=(x-point.x)**2+(y-point.y)**2
 if(distance<best){
 best=distance
 target={d:path.getAttribute('d'),x,y}
 }
 }
 }
 return target
}
function mapPage(){
 const rows=els('.layer'),nets=els('.network'),sel=el('#selection')
 const update=()=>rows.forEach((r,i)=>{let on=visibleNets.has(i);r.setAttribute('aria-checked',on);nets[i].style.display=on?'inline':'none'})
 function focus(target){
 sel.replaceChildren(make('path',{d:target.d,fill:'none',stroke:'#ffdc87','stroke-width':6,'stroke-linejoin':'round'}))
 }
 rows.forEach((r,i)=>{
 r.onclick=()=>{
 visibleNets.has(i)?visibleNets.delete(i):visibleNets.add(i)
 if(el('#pipe-location')?.dataset.layer===String(i))return render()
 update()
 if(!el('#pipe-location'))sel.replaceChildren()
 }
 r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();r.onclick()}}
 nets[i].onclick=e=>{
 const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(nets[i].getScreenCTM().inverse())
 const paths=[...nets[i].querySelectorAll('.hit')]
 const clicked=paths.find(p=>p.getAttribute('d')===e.target.getAttribute('d'))
 const target=nearestPipe(clicked?[clicked]:paths,point)
 if(!target)return
 focus(target)
 pipeCard(i,()=>locate(i,false,target))
 }
 })
 update();bind(el('[data-key=search]'),()=>ledger(false),'管线查询')
 if(!pipeJump)return
 const {i,well,target}=pipeJump
 pipeJump=null
 const net=nets[i],record=networkData.records[i]
 // 离线台账每类只有一条记录，没有单独的地理坐标。
 const path=net.querySelector('.hit')
 const point=target||path.getPointAtLength(path.getTotalLength()/2)
 const selected=target||{d:path.getAttribute('d'),x:point.x,y:point.y}
 focus(selected)
 const {x,y}=selected
 const k=Math.min(3.5,Math.max(2.4,1768/Math.max(x,1),1768/Math.max(3536-x,1)))
 const transform='translate(1768 350) scale('+k+') translate('+(-x)+' '+(-y)+')'
 // 图层遮罩固定在视窗上，只移动底图和管线内容。
 const content=make('g',{transform})
 const edge=el('#edge')
 edge.setAttribute('gradientUnits','userSpaceOnUse')
 edge.setAttribute('x2','3536')
 el('#m').setAttribute('maskUnits','userSpaceOnUse')
 content.append(...nets,sel)
 roots[5].append(content)
 roots[2].setAttribute('transform',transform)
 const pin=make('g',{id:'pipe-location','data-layer':i,transform:'translate(1768 350)','pointer-events':'none'})
 const label=make('text',{y:-44,'text-anchor':'middle','font-size':18,fill:'#efffff'})
 label.textContent=record.name+' · '+(well?record.well.井号:record.id)
 pin.append(make('circle',{r:19,fill:'#08213c88',stroke:'#ffdc87','stroke-width':3}),
 make('circle',{r:6,fill:'#fff',stroke:'#ffdc87','stroke-width':3}),
 make('rect',{x:-140,y:-71,width:280,height:39,rx:6,fill:'#081e34',stroke:'#ffdc87'}),label)
 roots[5].append(pin)
 const reset=make('g',{transform:'translate(1768 412)'})
 const text=make('text',{y:6,'text-anchor':'middle','font-size':18,fill:'#c5f5ff'})
 text.textContent='返回全图'
 reset.append(make('rect',{x:-62,y:-19,width:124,height:38,rx:6,fill:'#0b2943',stroke:'#63dfff'}),text)
 roots[5].append(reset)
 bind(reset,()=>render(),'返回全图')
}
function ledgers(){
 for(const well of [false,true]){
 const y=well?486:239
 hit(1428,y-6,1190,45,()=>ledger(well),well?'查询管井':'查询管线')
 let pos=0,rows=networkData.records,box=roots[well?65:64]
 const cells=[...box.querySelectorAll('text')],start=cells.findIndex(t=>t.textContent=== (well?rows[0].well.井号:rows[0].id))
 function turn(d){
 pos=Math.max(0,Math.min(2,pos+d))
 const idx=cells.findIndex(t=>t.textContent.includes(' / ')&&/^[123] \/ /.test(t.textContent))
 if(idx>=0)cells[idx].textContent=(pos+1)+' / '+Math.ceil(rows.length/3)
 let at=start
 for(const r of rows.slice(pos*3,pos*3+3)){
 const v=r.well
 const vals=well?[v.井号,v.井型,v.结构.slice(0,2),v.结构.split(' · ')[1]?.replace(' mm','').replace('内径 ','Φ')||'—',v.井深.split(' ')[0],v.井盖编号,r.id,r.area]:[r.id,r.name,r.use,r.material,r.dn.replace(" mm",""),r.span,r.dep.split(' ')[0],r.loc,r.area]
 for(const x of vals)cells[at++].textContent=x
 at++
 }
 }
 turn(0)
 hit(2630,y-5,54,44,()=>turn(-1),well?'管井上一页':'管线上一页')
 hit(2768,y-5,50,44,()=>turn(1),well?'管井下一页':'管线下一页')
 for(let j=0;j<3;j++){
 hit(1430,y+88+46*j,1235,46,()=>pipeCard(pos*3+j,locate),well?'查看管井'+(j+1):'查看管段'+(j+1))
 hit(2680,y+88+46*j,127,46,()=>locate(pos*3+j,well),well?'定位管井'+(j+1):'定位管线'+(j+1))
 }
 }
}
const pipeTops=[.70,.85,1.20,1.55]
function pitSection(){
 const base=roots[2],scene=make('g',{'pointer-events':'none'})
 base.replaceWith(scene)
 scene.append(base)
 roots[2]=scene
 // 以原图的四角为投影边界，局部坐标的 (0.345,1) 对应屏幕竖直方向。
 const defs=make('defs'),inside=make('g',{transform:'matrix(1 .20494 -.345 .9293 1341.28 149.18)','clip-path':'url(#pitOutline)'})
 scene.append(defs,inside)
 const clip=make('clipPath',{id:'pitOutline'})
 clip.append(make('rect',{width:924.52,height:205.8}))
 defs.append(clip)
 function gradient(id,colors,horizontal=false){
 const g=make('linearGradient',{id,x2:horizontal?1:0,y2:horizontal?0:1})
 colors.forEach((color,i)=>g.append(make('stop',{offset:i/(colors.length-1),'stop-color':color})))
 defs.append(g)
 return 'url(#'+id+')'
 }
 const wall=gradient('soilWall',['#31292a','#75503a','#976649','#67422f','#482c22'])
 const floor=gradient('soilFloor',['#38251e','#77513d','#956e55','#b38a6f','#815943'])
 const shade=gradient('earthShadow',['#221612','#986c4c','#553629'],true)
 const texture=make('pattern',{id:'grit',width:149,height:93,patternUnits:'userSpaceOnUse'})
 const noise=make('filter',{id:'soilNoise',x:0,y:0,width:1,height:1})
 noise.append(make('feTurbulence',{type:'fractalNoise',baseFrequency:'.28 .49',numOctaves:3,stitchTiles:'stitch'}),
 make('feColorMatrix',{type:'saturate',values:0}))
 defs.append(noise,texture)
 texture.append(make('rect',{width:149,height:93,filter:'url(#soilNoise)'}))
 if(page==='xray'){
 const outside=make('clipPath',{id:'outsidePit'})
 outside.append(make('path',{d:'M0 0H3536V728H0Z M1341 149L2266 339L2195 530L1270 340Z','clip-rule':'evenodd'}))
 defs.append(outside)
 roots[48].setAttribute('clip-path','url(#outsidePit)')
 }
 const lines=[
 ['M-12 0H980',18,'#57301c','#e5b078',false,1.55],
 ['M0 -25V230',11,'#074f64','#42edff',true,1.2],
 ['M-12 0H980',14,'#791c1b','#ff6451',false,.85],
 ['M0 -16L-54 228',8,'#14563a','#89e399',true,.7]]
 for(const [i,[,,dark,color,vertical]] of lines.entries())gradient('pipeSkin'+i,[dark,color,'#efffff',color,color,dark],vertical)
 return function draw(m){
 const h=76.48*m,dx=.345*h
 for(let j=6;j<=13;j++)roots[j].style.display=m>=pipeTops[j%4<2?1:0]||page==='xray'?'':'none'
 inside.replaceChildren()
 function shape(d,fill,opacity=1){
 inside.append(make('path',{d,fill,opacity}))
 }
 shape('M0 0H925V206H0Z',wall)
 shape('M0 0L'+dx+' '+h+'V206H0Z',shade)
 for(const y of [7,13,29,48,73,98,119]){
 if(y>=h)continue
 shape('M'+y*.345+' '+y+'h925v'+(y===7?6:2)+'h-925Z','#211814',.32)
 }
 shape('M0 0H925V7H0Z','#26272c')
 inside.append(make('rect',{x:dx,y:h,width:925,height:206,fill:floor}),
 make('rect',{width:925,height:206,fill:'url(#grit)',opacity:.46,style:'mix-blend-mode:overlay'}))
 inside.append(make('path',{d:'M'+dx+' 206V'+h+'H925',stroke:'#ffcf89','stroke-width':1.4,opacity:.72,fill:'none'}))
 for(const [i,[d,size,dark,color,vertical,top]] of lines.entries()){
 const x=[0,660,0,359][i],y=[119,91,148,53][i]
 if(m<top){
 if(page==='xray'){
 const ghost=make('g',{transform:'translate('+x+' '+y+')',opacity:.85})
 ghost.append(make('path',{d,fill:'none',stroke:color,'stroke-width':size*.7}),
 make('path',{d,fill:'none',stroke:'#f6fcff','stroke-width':1.6,'stroke-dasharray':'9 7'}))
 inside.append(ghost)
 }
 continue
 }
 const g=make('g',{transform:'translate('+x+' '+y+')'})
 inside.append(g)
 for(const offset of (i===3?[-10,0,10]:[0])){
 const tube=make('g',{transform:'translate('+offset+' 0)'})
 g.append(tube)
 const drop=Math.min(18,3+(m-top)*21)
 tube.append(make('path',{d:i===3?'M0 -16V228':d,fill:'none',stroke:'#1c100b',opacity:.48,'stroke-width':size+3,transform:'translate(0 '+drop+')'}))
 // 水平和竖直管线用有面积的截面承载高光渐变。
 if(i===3)tube.setAttribute('transform','translate('+offset+' 0) skewX(-12.5)')
 const rect=(pos,len,w,fill)=>make('rect',vertical?{x:-w/2,y:pos,width:w,height:len,fill}:{x:pos,y:-w/2,width:len,height:w,fill})
 tube.append(rect(-15,vertical?260:970,size,'url(#pipeSkin'+i+')'))
 for(const pos of (vertical?[35,103]:[81,586,865])){
 tube.append(rect(pos,8,size+3,'url(#pipeSkin'+i+')'),rect(pos,1.5,size+3,dark))
 }
 }
 }
 const bottom=321.5+h
 for(const j of [34,35])roots[j].setAttribute('d','M2182 321.5V'+bottom)
 roots[36].setAttribute('d','M-4 10L0 0L4 10ZM-4 '+(h-10)+'L0 '+h+'L4 '+(h-10)+'Z')
 for(const j of [37,38])roots[j].setAttribute('d',original?'M2182 '+bottom+'H2215L2392 322H2433':'M2182 '+bottom+'V292')
 roots[39].setAttribute('cy',bottom)
 }
}
function excavate(){
 const drawPit=pitSection()
 const off=page==='xray'?1:0
 if(off)roots[48].style.pointerEvents="none"
 const find=(i,t)=>[...roots[i+off].querySelectorAll('text')].find(a=>a.textContent===t)
 const val=find(49,'1.00'),amount=[...roots[51+off].querySelectorAll('text')].filter(t=>t.textContent==='19.66')[1]
 const stats=[...roots[52+off].querySelectorAll('text')].filter(t=>t.textContent==='2')
 const labels=[...roots[54+off].querySelectorAll('text')].filter(t=>['开挖范围内','坑底以下'].includes(t.textContent))
 const ruler=find(53,'拟开挖深度 1.00 m')
 const sceneVal=roots[40].querySelectorAll('text')[1]
 let input=depth
 function refresh(){
 drawPit(depth)
 val.textContent=depth.toFixed(2)
 amount.textContent=(8.4*2.34*depth).toFixed(2)
 if(sceneVal)sceneVal.textContent=depth.toFixed(2)
 let count=0
 labels.forEach((l,i)=>{let within=depth>=pipeTops[i];if(within)count++;l.textContent=within?'开挖范围内':'坑底以下';l.setAttribute('fill',within?'#ffbd6e':'#bfebff')})
 stats[0].textContent=count;stats[1].textContent=4-count
 ruler.textContent='拟开挖深度 '+depth.toFixed(2)+' m'
 let x=(depth-1)*176
 ruler.setAttribute("transform","translate("+(251+x)+" 202)")
 for(let a of [ruler.previousElementSibling,ruler.previousElementSibling.previousElementSibling])a.setAttribute('transform','translate('+x+' 0)')
 }
 refresh()
 hit(2733,91,223,57,()=>go(off?'pit':'xray'),'透视坑底管线')
 for(let i=0;i<2;i++)hit(i?452:210,218,53,52,()=>{input=Math.min(1.7,Math.max(.3,Math.round((input+(i?.1:-.1))*10)/10));val.textContent=input.toFixed(2);drawPit(input);sceneVal.textContent=input.toFixed(2)},i?'增加深度':'减少深度')
 hit(36,290,275,53,()=>{depth=input;refresh();msg('已更新开挖剖面、工程量和管线统计')},'开始分析')
 hit(320,290,185,53,()=>{depth=1;go('pit')},'重置')
 hit(278,99,234,41,()=>go('15'),'重新选区')
 for(let i=0;i<4;i++)hit(3027,565+i*37,464,37,()=>{
 const t=[...roots[54+off].querySelectorAll('text')].slice(-16+i*4,(-12+i*4)||undefined)
 show('涉及管线明细',pairs(['类别','管段编号','规格','空间关系'].map((name,j)=>[name,t[j].textContent]).concat([['管顶埋深',pipeTops[i].toFixed(2)+' m'],['拟开挖深度',depth.toFixed(2)+' m']])))
 },'管线明细'+(i+1))
}
