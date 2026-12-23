// Shared by the rendering worker and browsers without OffscreenCanvas.
let buildingRequest
async function loadBuildings(){
 const response=await fetch('./blocks.json')
 if(!response.ok)throw Error('Building data unavailable')
 return response.json()
}
async function renderBuildings(surface,{w,h,d,z,dx,dy},isCurrent){
 let buildingData
 if(z>=15){
  buildingRequest??=loadBuildings().catch(error=>{
   buildingRequest=null
   throw error
  })
  buildingData=await buildingRequest
 }
 if(!isCurrent())return
 surface.width=Math.round(w*d);surface.height=Math.round(h*d)
 const ctx=surface.getContext('2d'),s=2**(z-18)
 ctx.scale(d,d)
 if(z<15)return
 let deadline=performance.now()+8
 for(const [height,pts] of buildingData){
 let X=pts[0][0]*s+dx,Y=pts[0][1]*s+dy
 if(X< -300||Y< -300||X>w+300||Y>h+450)continue
 // Yield between batches so a newer viewport can cancel this render.
 if(performance.now()>deadline){
  await new Promise(resolve=>setTimeout(resolve,0))
  if(!isCurrent())return
  deadline=performance.now()+8
 }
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

if(typeof document==='undefined'){
 const canvas=new OffscreenCanvas(1,1)
 let latest
 self.onmessage=async ({data})=>{
  latest=data.id
  if(data.cancel)return
  const current=()=>data.id===latest
  try{
   await renderBuildings(canvas,data,current)
   if(current()){
    const bitmap=canvas.transferToImageBitmap()
    self.postMessage({id:data.id,bitmap},[bitmap])
   }
  }catch{
   if(current())self.postMessage({id:data.id,error:true})
  }
 }
}
