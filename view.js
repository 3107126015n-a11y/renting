let tilted=false,frame,worker,revision=0,paintFrame
const surface=document.createElement('canvas')
surface.style='position:absolute;inset:0;pointer-events:none;z-index:410'
m.getPane('mapPane').append(surface)
function layout(){
 if(frame)return
 frame=requestAnimationFrame(()=>{
 frame=0
 const taken=[]
 const marks=[...document.querySelectorAll('.leaflet-marker-icon .pin')].sort((a,b)=>rank(b)-rank(a))
 function rank(t){return t.classList.contains('active')?3:t.classList.contains('school')?2:1}
 // Batch DOM writes and reads to avoid a forced layout per marker.
 for(const t of marks)t.classList.remove('dot')
 const rects=marks.map(t=>t.getBoundingClientRect())
 marks.forEach((t,i)=>{
 const r=rects[i]
 if(rank(t)==1&&taken.some(b=>b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+3&&b.bottom>r.top-3))t.classList.add('dot')
 else taken.push(r)
 t.parentElement.style.zIndex=t.classList.contains('dot')?'10':String(rank(t)*1000)
 })
 })
}

function cancelPaint(){
 revision++
 cancelAnimationFrame(paintFrame)
 worker?.postMessage({id:revision,cancel:true})
}
function paint(){
 if(!tilted)return
 cancelPaint()
 paintFrame=requestAnimationFrame(()=>{
  const {x:w,y:h}=m.getSize(),z=m.getZoom(),s=2**(z-18)
  const origin=m.getPixelOrigin().add(m.containerPointToLayerPoint([0,0]))
  const job={id:revision,w,h,z,d:Math.min(devicePixelRatio,2),
   dx:8186*4096*s-origin.x,dy:5446*4096*s-origin.y}
  if(worker)worker.postMessage(job)
  else paintLocally(job)
 })
}
function display({id,bitmap,error}){
 if(id!==revision||!tilted){bitmap?.close();return}
 if(error){
  tilt(false)
  alert('建筑数据加载失败，已返回平面地图。')
  return
 }
 const size=m.getSize()
 L.DomUtil.setPosition(surface,m.containerPointToLayerPoint([0,0]))
 surface.width=bitmap.width;surface.height=bitmap.height
 surface.style.width=size.x+'px';surface.style.height=size.y+'px'
 surface.getContext('2d').drawImage(bitmap,0,0)
 bitmap.close?.()
 surface.style.opacity=1
 $('notice').innerHTML='<a href="https://openfreemap.org/" target="_blank">OpenFreeMap</a> · © OpenMapTiles · 楼高为示意，放大查看建筑'
}
async function paintLocally(job){
 const canvas=document.createElement('canvas')
 try{
  await renderBuildings(canvas,job,()=>job.id===revision)
  display({id:job.id,bitmap:canvas})
 }catch{display({id:job.id,error:true})}
}
function startWorker(){
 if(worker||!window.Worker||!window.OffscreenCanvas)return
 try{
  worker=new Worker('buildings.js')
  worker.onmessage=event=>display(event.data)
  worker.onerror=()=>{
   worker.terminate()
   worker=null
   paint()
  }
 }catch{worker=null}
}
function tilt(value){
 cancelPaint()
 surface.style.opacity=0
 tilted=value
 const ctr=m.getCenter()
 $('map').classList.toggle('tilt',value)
 $('flat').classList.toggle('chosen',!value);$('angled').classList.toggle('chosen',value)
 $('notice').hidden=!value;surface.hidden=!value
 m.invalidateSize({pan:false});m.setView(ctr,value?Math.max(m.getZoom(),17):m.getZoom(),{animate:false})
 if(value){
  startWorker()
  $('notice').textContent='正在载入建筑轮廓…'
  paint()
 }
 layout()
}
// Panning translates every label equally. Only zoom or marker changes affect collisions.
m.on('zoomend resize',layout)
m.on('layeradd',event=>{if(event.layer instanceof L.Marker)layout()})
m.on('movestart',()=>{
 if(tilted)cancelPaint()
})
m.on('zoomstart',()=>{surface.style.opacity=0})
m.on('moveend resize',paint)
if(location.hash==='#tilt'){m.stop();m.setView(ioe,17,{animate:false});tilt(true)}
layout()
