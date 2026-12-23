let tilted=false,blocks,frame
const surface=document.createElement('canvas')
surface.style='position:absolute;inset:0;pointer-events:none;z-index:410'
m.getPane('mapPane').append(surface)
function layout(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
 const taken=[]
 const marks=[...document.querySelectorAll('.leaflet-marker-icon .pin')].sort((a,b)=>rank(b)-rank(a))
 function rank(t){return t.classList.contains('active')?3:t.classList.contains('school')?2:1}
 for(const t of marks){
 t.classList.remove('dot')
 let r=t.getBoundingClientRect()
 if(rank(t)==1&&taken.some(b=>b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+3&&b.bottom>r.top-3))t.classList.add('dot')
 else taken.push(r)
 t.parentElement.style.zIndex=t.classList.contains('dot')?'10':String(rank(t)*1000)
 }
 if(tilted&&blocks)paint()
 })
}
function paint(){
 L.DomUtil.setPosition(surface,m.containerPointToLayerPoint([0,0]));let size=m.getSize(),w=size.x,h=size.y,d=Math.min(devicePixelRatio,2)
 surface.width=w*d;surface.height=h*d
 surface.style.width=w+'px';surface.style.height=h+'px'
 let ctx=surface.getContext('2d'),z=m.getZoom(),s=2**(z-18),o=m.project(m.getCenter(),z)
 ctx.scale(d,d)
 const dx=w/2-o.x+8186*4096*s,dy=h/2-o.y+5446*4096*s
 if(z<15)return
 for(const [height,pts] of blocks){
 let X=pts[0][0]*s+dx,Y=pts[0][1]*s+dy
 if(X< -300||Y< -300||X>w+300||Y>h+450)continue
 const lift=Math.min(110,height*s*1.8)
 const path=new Path2D()
 path.moveTo(X,Y-lift)
 for(let j=1;j<pts.length;j++){
 let x=pts[j][0]*s+dx,y=pts[j][1]*s+dy
 ctx.fillStyle=(x-X)*(y-Y)>0?'#a8b2b3':'#849697'
 ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x,y);ctx.lineTo(x,y-lift);ctx.lineTo(X,Y-lift);ctx.fill()
 path.lineTo(x,y-lift);X=x;Y=y
 }
 ctx.fillStyle='#fbfaf3';ctx.fill(path);ctx.lineWidth=.65;ctx.strokeStyle='#a4b0ae';ctx.stroke(path)
 }
}
async function tilt(value){
 tilted=value
 const ctr=m.getCenter()
 $('map').classList.toggle('tilt',value)
 $('flat').classList.toggle('chosen',!value);$('angled').classList.toggle('chosen',value)
 $('notice').hidden=!value;surface.hidden=!value
 m.invalidateSize({pan:false});m.setView(ctr,value?Math.max(m.getZoom(),17):m.getZoom(),{animate:false})
 if(value&&!blocks){
 $('notice').textContent='正在载入建筑轮廓…'
 try{blocks=await (await fetch('./blocks.json')).json()
 $('notice').innerHTML='<a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · © OpenMapTiles · 楼高为示意，放大查看建筑'
 }catch{tilt(false);alert('建筑数据加载失败，已返回平面地图。')}
 }
 layout()
}
m.on('moveend zoomend resize layeradd',layout)
m.on('movestart',()=>surface.style.opacity=0)
m.on('moveend',()=>surface.style.opacity=1)
if(location.hash==='#tilt'){m.stop();m.setView(ioe,17,{animate:false});tilt(true)}
layout()
