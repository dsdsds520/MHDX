const scene=(()=>{
 const meta=networkData, target=hit
 let alpha=65,branch=0,closed=false,query='',asset,localUrl
 function choose(key){go(key==='home'?key:key==='pipe'?'pipevideo0':'wellphoto0')}
 function setMedia(k,i){go(asset+k+i)}
const visible=new Set(['0-0','0-1','0-2'])
const maps=[['pipe','给水管段','DEMO-P01-01'],['well','给水阀门井','DEMO-P01-W01']]
function installTree(){
 const txt=els('text'),hint=txt.find(e=>e.textContent.startsWith('搜索图层'))
 const rootLabel=txt.find(e=>e.textContent==='校园管网')
 const collapse=txt.find(e=>e.textContent==='收起图层')
 const count=txt.find(e=>e.textContent==='9 类')
 const sliderText=txt.find(e=>e.textContent==='65%')
 const wrap=el('#branches')
 const rows=els('[data-row]'),kids=els('[data-child]')
 const selectBoxes=rows.map(e=>e.querySelector('g[transform^="translate(78 "]'))
 const checkShape=selectBoxes[0].cloneNode(true),clearShape=selectBoxes[1].cloneNode(true)
 const pipeHit=target(1606,345,227,42,()=>choose('pipe'),'点选给水管段')
 const wellHit=target(1836,334,47,49,()=>choose('well'),'点选阀门井')
 for(const a of els('[data-pick]')){a.style.cursor='pointer';a.style.pointerEvents="bounding-box";a.onclick=()=>choose(a.dataset.pick)}
 target(453,87,117,45,()=>{closed=!closed;refresh()},'收起或展开图层')
 target(40,195,525,41,()=>{closed=!closed;refresh()},'校园管网')
 const input=document.createElementNS('http://www.w3.org/2000/svg','foreignObject')
 input.setAttribute('x',86);input.setAttribute('y',142);input.setAttribute('width',467);input.setAttribute('height',43)
 const field=document.createElement('input')
 field.type='search';field.setAttribute('aria-label','搜索图层名称或资产编号');field.style='background:transparent;border:none;outline:none;color:#e6f6ff;font:17px system-ui;width:100%;height:100%;padding:6px;color-scheme:dark'
 input.append(field);svg.append(input)
 field.value=query;field.oninput=()=>{query=field.value;closed=false;refresh()}
 field.onkeydown=e=>{if(e.key==='Escape'){query='';field.value='';refresh();field.blur();e.stopPropagation()}}
 const slide=target(160,666,346,49,()=>{},'场景透明度')
 slide.style.cursor='ew-resize';slide.style.touchAction='none'
 const applyAlpha=()=>{
 const v=sliderText;v.textContent=alpha+'%'
 v.previousElementSibling.setAttribute('cx',133+313*alpha/100)
 v.previousElementSibling.previousElementSibling.setAttribute('width',313*alpha/100)
 el('#campus').setAttribute('opacity',Math.min(1,(100-alpha)*.01314))
 }
 const set=e=>{let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform((svg.treePanel||svg).getScreenCTM().inverse());alpha=Math.max(0,Math.min(100,Math.round((pt.x-173)/313*100)));applyAlpha()}
 slide.onpointerdown=e=>{slide.setPointerCapture(e.pointerId);set(e)}
 slide.onpointermove=e=>{if(slide.hasPointerCapture(e.pointerId))set(e)}
 applyAlpha()
 function check(g,x,on,mixed){
 const mark=g.querySelector('g[transform^="translate('+x+' "]')
 mark.replaceChildren(...[...(on?checkShape:clearShape).cloneNode(true).children])
 if(mixed)mark.lastElementChild.setAttribute('d','M-5 0H5')
 }
 function refresh(){
 els('[data-temp]').forEach(a=>a.remove())
 const hit=(...args)=>{const h=target(...args);if(svg.treePanel)svg.treePanel.append(h);h.dataset.temp='y'}
 const q=query.toUpperCase().trim()
 hint.style.display=q?'none':''
 collapse.textContent=closed?'展开图层':'收起图层'
 collapse.nextElementSibling.firstElementChild.setAttribute('transform',closed?'rotate(180)':'rotate(0)')
 rootLabel.parentNode.firstElementChild.firstElementChild.setAttribute('transform',closed?'rotate(-90)':'rotate(0)')
 let filtered=meta.names.map((a,i)=>i).filter(i=>!q||[meta.names[i],...meta.parts[i]].some(n=>n.includes(q)))
 let results=q?maps.filter(r=>r.join(' ').toUpperCase().includes(q)):[]
 if(results.length&&!closed)filtered=[]
 count.textContent=results.length?results.length+' 项':filtered.length+' 类'
 let y=254
 rows.concat(kids).forEach(a=>a.style.display='none')
 if(!closed)for(let i of filtered){
 const r=rows[i],ids=meta.parts[i].map((a,j)=>i+'-'+j),on=ids.filter(a=>visible.has(a)).length
 r.style.display='inline';r.setAttribute('transform','translate(0 '+(y-93)+')')
 check(r,78,on>0,on>0&&on<ids.length)
 let arrow=r.querySelector('g[transform^="translate(43 "]').firstElementChild
 arrow.setAttribute('d',i===branch?'M-5-2L0 3L5-2':'M-2-5L3 0L-2 5')
 r.querySelector('text').setAttribute('fill',on?'#60e4ff':'#d4e4ed')
 const strip=r.querySelector('rect[fill="url(#treeShade)"]');if(strip)strip.style.display=branch===i?'':'none'
 hit(61,y-17,40,34,()=>{branch=branch===i?-1:i;refresh()},'展开'+meta.names[i])
 hit(102,y-17,461,34,()=>{for(const id of ids)on===ids.length?visible.delete(id):visible.add(id);refresh()},meta.names[i])
 y+=35.25
 if(i===branch)for(let id of ids){
 const child=el('[data-child="'+id+'"]')
 child.style.display='inline';child.setAttribute('transform','translate(0 '+(y-93)+')')
 check(child,112,visible.has(id),false)
 hit(132,y-17,420,34,()=>{visible.has(id)?visible.delete(id):visible.add(id);refresh()},meta.parts[i][Number(id.split('-')[1])])
 y+=35.25
 }
 }
 if(!closed&&q&&(!filtered.length||results.length)){
 for(let [id,name,code] of (results.length?results:[['','未找到相关图层或资产','']])){
 const a=hint.cloneNode()
 a.setAttribute('transform','translate(66 '+(y-93+6)+')');a.removeAttribute('style');a.setAttribute('fill','#93e8ff');a.dataset.temp='y';a.textContent=name+'   '+code
 wrap.append(a)
 if(id)hit(85,y-18,462,36,()=>{query='';choose(id)},code)
 y+=41
 }
 }
 for(const g of els('[data-net]'))g.style.display=visible.has(g.dataset.net)?'inline':'none'
 for(const [j,key] of ['pipe','well'].entries())for(const obj of [el('[data-pick="'+key+'"]'),j?wellHit:pipeHit])obj.style.display=visible.has('0-'+j)?'inline':'none'
 }
 refresh()
}
 return ()=>{
 if(page==='home'){installTree();return}
 const [,k,tab,num]=page.match(/^(pipe|well)(photo|video)(\d)$/),photo=tab==='photo'
 asset=k
 target(414,91,154,53,()=>choose('home'),'重新点选')
 for(let j=0;j<2;j++)target(2820+j*164,90,164,45,()=>setMedia(j?'photo':'video',0),j?'现场照片':'实时视频')
 for(let j=0;j<(photo?3:2);j++)target(2490+j*342,611,322,92,()=>setMedia(tab,j),(photo?'照片':'机位')+(j+1))
 function enlarge(){
 const media=el('svg[x="0"][y="55"]').cloneNode(true)
 media.removeAttribute('width');media.removeAttribute('height');media.removeAttribute('x');media.removeAttribute('y')
 const ref=media.querySelector('use')
 if(ref)ref.replaceWith(el(ref.getAttribute('href')).cloneNode(true))
 const illustration=media.querySelector('image[href="assets/well-inspection.png"]')
 show((k==='well'?'阀门井 W01':'给水管段 P01-01')+' · '+(illustration?['井内全景','管线接口'][num]+'（AI 示意图）':photo?'现场照片':'实时视频'),'<div class="monitor">'+media.outerHTML+'</div>',true)
 }
 target(3455,86,53,52,enlarge,'放大现场画面')
 target(2490,154,1006,388,enlarge,'查看大图')
 if(k==='pipe'){
 target(1410,410,94,95,()=>choose('well'),'关联阀门井 W01')
 target(1102,295,220,47,()=>choose('well'),'查看关联管井')
 target(34,514,540,59,()=>choose('well'),'定位管井')
 }else target(34,514,540,59,()=>choose('pipe'),'定位管段')
 if(!photo)return
 target(3290,89,142,47,()=>$('#local').click(),'上传照片')
 $('#local').onchange=e=>{
 const f=e.target.files[0]; if(!f||!['image/png','image/jpeg','image/webp'].includes(f.type))return
 if(localUrl)URL.revokeObjectURL(localUrl)
 localUrl=URL.createObjectURL(f)
 const v=el('svg[x="0"][y="55"]')
 v.setAttribute('viewBox','0 0 1006 388')
 v.innerHTML='<rect width="1006" height="388" fill="#06182a"/><image width="1006" height="388" href="'+localUrl+'"/>'
 for(let t of els('text')){
 if(/^(给水阀门井|给水管段) · /.test(t.textContent))t.textContent=(asset==='well'?'给水阀门井':'给水管段')+' · 本地照片'
 if(t.textContent.startsWith('拍摄于')||t.textContent==='AI 示意图 · 非实拍')t.textContent='本地预览'
 }
 $('#local').value=''
 }
 }
})()
