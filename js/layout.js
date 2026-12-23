// The source coordinate system is 3536 by 728. Move native SVG elements with
// their input targets so every chart remains interactive at either aspect ratio.
function arrange(){
 const id=page==='more'?'14':page, isTopo=/^t\d$/.test(id)
 const W=2000,H=1125,T=144, kids=[...svg.children],moved=new Set()
 const plane=(nodes,x=0,y=0,sx=1,sy=sx)=>{
 const g=make('g',{transform:'translate('+x+' '+y+') scale('+sx+' '+sy+')'})
 svg.append(g);for(const n of nodes.filter(Boolean)){g.append(n);moved.add(n)}
 return g
 }
 const box=(x,y,w,h,fill,a=1)=>svg.append(make('rect',{x,y,width:w,height:h,fill,opacity:a,'pointer-events':'none'}))
 const hot=(a,b,c=72,d=728)=>kids.filter(n=>{if(moved.has(n)||!n.hasAttribute('data-hot'))return false
 let x=+n.getAttribute('x')+n.getAttribute('width')/2,y=+n.getAttribute('y')+n.getAttribute('height')/2
 return x>=a&&x<b&&y>=c&&y<d})
 const nav=el('#顶部导航'),action=detail?roots[6]:el('#数据详情'),bottom=el('#场景功能')
 const bg='#081e34'
 const remain=()=>kids.filter(e=>!moved.has(e)&&![nav,action,bottom].includes(e)&&!['defs','style'].includes(e.tagName))
 let totalH=H
 const seq=(a,b)=>roots.slice(a,b+1)
 if(detail){
 const start={ '10':19,'12':22,'14':52,'16':51 }[id]||22
 const first=7
 plane([...roots.slice(first,start),...hot(0,3536,72,221)],0,T-73*.625,W/3536,.625)
 const rows={
 '02':[[[22,0,708],[26,708,1410],[30,1410,1957]],[[34,1957,2616],[38,2616,3536]]],
 '04':[[[22,0,875],[26,875,1550]],[[30,1550,2234],[34,2234,2808],[38,2808,3536]]],
 '06':[[[22,0,559],[26,559,1227],[34,2309,2910]],[[30,1227,2309],[38,2910,3536]]],
 '08':[[[22,0,559],[26,559,1227],[34,2309,2905]],[[30,1227,2309],[38,2905,3536]]],
 '10':[[[19,0,718],[23,718,1358],[27,1358,1996]],[[31,1996,2890],[35,2890,3536]]],
 '14':[[[[52,53],0,632],[[57,58],632,1340],[[62,63],1340,2001]],[[[67,68],2001,2712],[72,2712,3536]]],
 '16':[[[[60,61],0,754],[[62,63],754,1390],[[66,67],2846,3536]],[[[64,65],1390,2846]]]
 }
 if(id==='12'){
 // Electricity and water share a row. Carbon always precedes both.
 const tiles=[[[37,540],[38,484],[42,540]],[[39,924],[40,924]],[[43,1059],[41,664]],[[44,1273],[45,664]]]
 const X=[0,540,1024,1948,2872,0,540,1599,2872]
 tiles.forEach((r,j)=>{
 let x=0,y=239+j*221,s=Math.min(W/r.reduce((a,b)=>a+b[1],0),.972),pad=(W-r.reduce((a,b)=>a+b[1]*s,0))/r.length
 for(let [i,w]of r){
 plane([roots[i]],x+pad/2-X[i-37]*s,y-(i<42?222:472)*.875,s,.875)
 x+=s*w+pad;box(x-1,y+12,1,198,'#305069')
 }
 box(0,y,W,1,'#34516a')
 })
 totalH=H
 }else{
 let y=238
 rows[id].forEach((r,j)=>{
 const rw=r.reduce((s,[i,a,b])=>s+b-a,0),sc=Math.min(W/rw,.985),gap=(W-rw*sc)/r.length
 let x=0
 const sy=.874
 for(const [v,a,b] of r){
 const list=(Array.isArray(v)?v:[v]).map(i=>roots[i])
 plane([...list,...hot(a,b,221)],x+gap/2-a*sc,y-221*sy,sc,sy)
 x+=gap+(b-a)*sc
 if(x<W-1)box(x,y+10,1,492*sy,'#305069')
 }
 box(0,y,W,1,'#375670');y+=507*sy
 })
 totalH=H
 }
 for(const e of remain())e.remove()
 svg.style.background='linear-gradient(#0e2b45,#07192d)'
 }else{
 const base=H-T
 const normal=['01','03','05','07','09','11','13','15'].includes(id)
 const grad='<defs><linearGradient id="edgeAdapt"><stop stop-color="#071b31" stop-opacity=".99"/><stop offset=".61" stop-color="#081e34" stop-opacity=".90"/><stop offset="1" stop-color="#092038" stop-opacity="0"/></linearGradient><linearGradient id="fadeBottom" x2="0" y2="1"><stop stop-color="#071d34" stop-opacity="0"/><stop offset="1" stop-color="#071d34" stop-opacity=".96"/></linearGradient></defs>'
 svg.insertAdjacentHTML('beforeend',grad)
 const edges=(l=696,r=696)=>{box(0,T,l,base,'url(#edgeAdapt)');box(-W,T,r,base,'url(#edgeAdapt)');svg.lastChild.setAttribute('transform','scale(-1 1)')}
 if(normal||isTopo||id==='pit'||id==='xray'){
 const pit=id==='pit'||id==='xray',off=id==='xray'?1:0
 const left=normal?({"01":[5],"03":[5],"05":[6],"07":[6],"09":[6,7],"11":[6,7,8],"13":[6,7,8],"15":[10,11]})[id].map(i=>roots[i]):isTopo?[roots[69]]:seq(49+off,51+off)
 const right=normal?({"01":[6],"03":[6],"05":[7],"07":[7],"09":[8,9,10],"11":[9,10,11],"13":[9,10,11],"15":[12,13,14]})[id].map(i=>roots[i]):isTopo?[roots[70]]:seq(52+off,54+off)
 const sL=(isTopo||pit) ? .96 : 1.115,sY=(isTopo||pit) ? 1.06 : 1.175,sideY=isTopo||pit?166:125
 if(isTopo){
 plane([roots[2],roots[3],roots[4]],-768,T)
 plane([roots[15]],-75,100,1)
 plane([roots[16]],-1450,100,1)
 plane(seq(20,68),W/2-1768*.475,232,.475,1.115)
 for(let i of [26,33,40,47,54,61,62,63,64,65,66,67,68]){
 const g=roots[i]
 g.setAttribute('transform',g.getAttribute('transform')+(i<62?' scale(1.56 .79)':' scale(1.98 .97)'))
 }
 box(501,T,1,base,'#31526a');box(1499,T,1,base,'#31526a')
 }else if(pit){
 plane(seq(1,40),W/2-1768*.765,T+80,.765,1.04)
 roots[40].setAttribute("transform","translate(2070 252) scale(1.1 .87)")
 edges(679,679)
 plane([roots[46]],-60,100)
 plane([roots[48+off],...hot(2640,2999)],-1495,100)
 if(off)plane([roots[48]],W/2-1768*.765,T+80,.765,1.04)
 }else{
 const map=id==='15',ictMap=id==='13'
 const img=roots[map?2:1]
 img.setAttribute('preserveAspectRatio','xMidYMid slice')
 if(map||ictMap){
 if(map)plane([img,roots[3],roots[5]],W/2-1768*.921,T,.921,1.35)
 else{
 plane([img],W/2-1768*1.35,T,1.35)
 // Map labels are raised above the edge shading below.
 }
 if(ictMap)for(let i=12;i<=18;i++){
 const e=roots[i],m=e.getAttribute('transform')
 if(m)e.setAttribute('transform',m+' scale(2.65 .63)')
 }
 }else plane([img],W/2-1768*1.45,T-52,1.45)
 box(0,T,W,base,'#061e33',.095);edges(805,805)
 }
 if(id==="13")plane(seq(12,18),W/2-1768*.31,T+21,.31,1.31)
 box(0,H-297,W,297,'url(#fadeBottom)')
 plane([...left,...hot(0,540)],0,sideY,sL,sY)
 plane([...right,...hot(2999,3536)],W-sL*3536,sideY,sL,sY)
 }else if(id==='home'){
 plane([roots[1]],0,T,1,1.5)
 plane([...seq(2,21),roots[29],roots[30],...hot(600,3536)],-467,T,1.025,1.36)
 edges(743,103);box(0,H-217,W,217,'url(#fadeBottom)')
 plane([roots[31]],-1510,97,.99)
 svg.treePanel=plane([roots[28],...hot(0,600),...kids.filter(e=>e.tagName==='foreignObject')],0,111,1.16,1.27)
 }else{
 // Keep the image and its annotations in a single coordinate system.
 const main=roots.indexOf(nav)
 plane([roots[1]],0,T,1,1.6)
 plane([...seq(2,9),...roots.slice(main+6,-2),...hot(615,2399)],-257,38,.85)
 box(0,530,W,115,'url(#fadeBottom)')
 box(0,627,W,800,bg)
 box(0,627,W,1,'#365d78')
 plane([...seq(main+2,main+4),...hot(0,615)],0,541,1.20)
 plane([roots[main+5],...hot(2400,3536)],-2219,541,1.19)
 box(710,652,1,740,'#305069')
 totalH=1420
 }
 if(bottom){
 const y=totalH>1200?516:H-104,sc=page==='03'?.86:1
 plane([bottom],(totalH>1200?1020:W/2)-1768*sc,y-632*sc,sc)
 }
 remain().forEach(n=>n.remove())
 }
 // Two navigation rows keep all eight sections legible on a normal monitor.
 box(0,0,W,T,'#081e34')
 box(0,T-1,W,1,'#39627f')
 const navChildren=[...nav.children]
 navChildren.filter(e=>names.includes(e.id)).forEach((e,i)=>e.setAttribute('transform','translate('+(125+250*i)+' 110)'))
 const info=nav.querySelector('#信息栏')
 info.setAttribute('transform','translate(1482 41)')
 plane([nav],0,0)
 plane([action],-1588,0)
 return [W,totalH]
}
