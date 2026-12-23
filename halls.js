const HALL_MODE = -2
const hallFeePage = 'https://www.ucl.ac.uk/study/accommodation/fees-guidance-and-payment/fees-and-contract-dates-2026-27'
const directPage = 'https://uk.urbanest.com/locations/kings-cross/'
const hallPage = h=>'https://www.ucl.ac.uk/study/'+h.slug
const roomTypes = {studio:'独立厨卫',flat:'一居室 · 独立厨卫',single:'共用厨房和卫浴',ensuite:'独卫共厨',twin:'双人共用厨卫'}
const money = value=>'£'+value.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})
const thumbnail = (h,rooms)=>rooms.find(r=>r.img===h.cover)||rooms.find(r=>!r.caption)||rooms[0]
const roomKey = (h,r)=>[h.slug,r.direct?'direct':'ucl',r.name].join('/')
const accessible = r=>r.name.startsWith('Accessible')
const isWharf = h=>h.slug==='urbanest-canary-wharf'
const external = (href,label)=>`<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`
const commute = h=>`${h.travel}约 ${h.minutes} 分钟`
const travelLink = h=>`https://www.google.com/maps/dir/?api=1&origin=${h.pos}&destination=20+Bedford+Way+London&travelmode=${h.via?'transit':'walking'}`
let hallSelection=null, hallResults=[], savedRooms=new Set()
try {
 const keys=JSON.parse(localStorage.ioeRoomKeys||'[]')
 if(Array.isArray(keys))savedRooms=new Set(keys)
} catch {}

function hallSources(){
 modal(`<h2>研究生公寓</h2><p>${external(hallFeePage,'UCL 2026/27 费用表')} 列出可供床位与每周租金。历史供应量不能说明实际入住率或当前余房。2027/28 新生价格待确认。</p>
 <p>King’s Cross 的校方简介称独卫房 386 个，分项费用表为 352 个普通独卫和 31 个无障碍独卫。此处采用费用表。另列 ${external(directPage,'urbanest 直订')} 起价，名额可能重叠。</p>
 <p>公寓坐标由 UCL 宿舍页面提供。照片来自 UCL、伦敦大学及 urbanest，详情中标明参考图和来源。</p>
 <p>通勤按 ${external('https://tfl.gov.uk/plan-a-journey/','TfL Journey Planner')} 规划，目的地为 IOE 主楼 20 Bedford Way，按 2027 年 1 月 12 日周二上午 9 点前到达查询。列出一条步行或公共交通方案，包含步行和换乘。实际用时随时刻、路况而变。</p>
 <p>${external('https://www.ucl.ac.uk/study/accommodation/how-apply-accommodation/how-apply-postgraduates','研究生申请说明')}</p>`)
}

function matchingHalls(){
 const type=$('hallType').value, max=$('hallMax').value
 const onlySaved=$('hallSaved').getAttribute('aria-pressed')==='true'
 const q=norm($('hallQ').value).replaceAll(' ','')
 return halls.flatMap(h=>{
  const rooms=h.rooms.filter(r=>{
   if(onlySaved&&!savedRooms.has(roomKey(h,r)))return false
   if(max!==''&&r.price>Number(max))return false
   if(type==='private'?!['studio','flat'].includes(r.type):type&&type!==r.type)return false
   const terms=[h.name,h.address,h.alias,h.operator,r.name,roomTypes[r.type],accessible(r)?'无障碍':'',r.direct?'直订':'UCL'].join(' ')
   return norm(terms).replaceAll(' ','').includes(q)
  })
  if(!rooms.length)return []
  const cheapest=rooms.reduce((best,r)=>r.price<best.price?r:best)
  return [{h,rooms,cheapest}]
 }).sort((a,b)=>$('hallOrder').value==='price'?a.cheapest.price-b.cheapest.price:a.h.minutes-b.h.minutes)
}

function renderHalls(){
 hallResults=matchingHalls()
 const selected=hallResults.find(item=>item.h===hallSelection)
 if(!selected)hallSelection=null
 $('hallSaved').textContent='♡ 收藏 ('+savedRooms.size+')'
 $('count').textContent=selected?'公寓详情':hallResults.length+' 家公寓'
 $('sub').textContent=selected?'':hallResults.reduce((n,item)=>n+item.rooms.length,0)+' 条房型报价 · 到 IOE 含步行及换乘'
 $('list').innerHTML=selected?hallDetail(selected):hallResults.map(({h,rooms,cheapest})=>`
  <button class="hallCard" onclick="openHall(${halls.indexOf(h)})">
   <picture><img src="hall-images/${thumbnail(h,rooms).img}.webp" loading="lazy" alt=""></picture>
   <span><small>${h.operator} · ${rooms.length} 条报价</small>
   <strong>${h.name}</strong>
   <span class="hallFare">${money(cheapest.price)}<small> / 周起${cheapest.type==='twin'?' · 双人间':accessible(cheapest)?' · 无障碍':''}</small></span>
   <span class="journey">${commute(h)}</span>
   ${isWharf(h)?'<small>新生名额待确认</small>':''}</span>
  </button>`).join('')||'<p>没有符合条件的房型。</p><button onclick="$(\'hallFilters\').reset()">清除筛选</button>'
 document.querySelector('aside').scrollTop=0
 pins.clearLayers()
 const focus=selected?[ioe,selected.h.pos]:[ioe,...hallResults.map(item=>item.h.pos)]
 m.fitBounds(focus,{animate:false,maxZoom:16,padding:[Math.min(75,m.getSize().x/4),Math.min(76,m.getSize().y/4)]})
 hallMarkers()
}

function hallDetail({h,rooms}){
 const sections=[false,true].map(direct=>{
  const group=rooms.filter(r=>!!r.direct===direct).sort((a,b)=>a.price-b.price)
  if(!group.length)return ''
  return `<h3>${direct?'公寓直订 · 起价':'UCL 渠道 · '+h.weeks+' 周'} <small>${group.length} 种</small></h3>`+
   group.map(r=>`<button class="hallCard roomCard" onclick="openRoom(${h.rooms.indexOf(r)})">
    <picture><img alt="" loading="lazy" src="hall-images/${r.img}.webp"></picture>
    <span><strong>${r.name}${savedRooms.has(roomKey(h,r))?' ♥':''}</strong>
    <small>${roomTypes[r.type]}${accessible(r)?' · 无障碍需评估':''}</small>
    <span class="hallFare">${money(r.price)}<small> / 周${direct?'起':''}</small></span>
    ${r.caption?'<small>图为'+r.caption+'</small>':''}</span></button>`).join('')
 }).join('')
 return `<button class="hallBack" onclick="openHall(-1)">← 返回公寓列表</button>
  <h2>${h.name}</h2><small>${h.address}</small>
  <div class="hallRoute"><b>到 IOE · ${commute(h)}</b>
  ${h.via?'<p>'+h.via+'</p>':''}
  ${h.via&&h.walk?'步行约 '+h.walk+' 分钟 · ':''}${external(travelLink(h),'查路线')}</div>
  ${isWharf(h)?'<p class="hallWarning">返校研究生可选。新生床位未单列，请向 UCL 确认申请资格。</p>':''}
  ${sections}<p>${external(hallPage(h),'查看学校介绍与申请要求')}</p>`
}

function openHall(index){
 hallSelection=halls[index]||null
 renderHalls()
 if(innerWidth<=800)document.querySelector('aside').scrollIntoView({block:'start'})
}

function openRoom(index){
 const h=hallSelection,r=h.rooms[index], saved=savedRooms.has(roomKey(h,r))
 const beds=typeof r.beds==='number'?r.beds+' 个床位':'床位未分列'
 const prev=typeof r.prevPrice==='number'?`2025/26 · ${money(r.prevPrice)}/周 · ${r.prevBeds} 个床位`:''
 modal(`<small>${h.name} / ${r.direct?'公寓直订':'UCL 渠道'}</small><h2>${r.name}</h2>
  <button id="photoOpen" aria-label="放大房型照片" aria-haspopup="dialog">
   <img class="roomPhoto" src="hall-images/${r.img}.webp" alt="${r.caption||r.name}">
   <span>⤢ 放大</span>
  </button>
  <small>${r.caption||'房型参考图'} · ${external(r.source||(r.img==='luxe'?directPage:hallPage(h)),'图片来源')}</small>
  <p class="hallFare">${money(r.price)} / 周${r.direct?'起':` · ${h.weeks} 周 ${money(h.weeks*r.price)}`}</p>
  <p>${roomTypes[r.type]} · 到 IOE ${commute(h)} · ${external(travelLink(h),'路线')}</p>
  <p>2026/27 · ${r.direct?'直订租期待核实':beds}。2027 秋季价格及余房待确认。<br>${prev}</p>
  ${r.note?'<p>'+r.note+'</p>':''}
  ${accessible(r)?'<p class="hallWarning">无障碍房型须按个人需求申请并接受评估。</p>':''}
  ${isWharf(h)?'<p class="hallWarning">新生资格请先向 UCL 确认。</p>':''}
  <button id="roomSave">${saved?'♥ 取消收藏':'♡ 收藏房型'}</button>　${external(r.direct?directPage:hallPage(h),'查看官网')}`)
 $('box').scrollTop=0
 $('photoOpen').onclick=()=>{
  const photo=$('photoView').querySelector('img')
  const thumb=$('photoOpen').querySelector('img')
  photo.style.aspectRatio=thumb.naturalWidth+'/'+thumb.naturalHeight
  photo.onerror=()=>{photo.onerror=null;photo.src=thumb.src}
  photo.src='hall-images/large/'+r.img+'.webp'
  photo.alt=h.name+' · '+(r.caption||r.name)
  $('photoView').showModal()
 }
 $('roomSave').onclick=()=>{
  const key=roomKey(h,r)
  if(saved)savedRooms.delete(key)
  else savedRooms.add(key)
  try{localStorage.ioeRoomKeys=JSON.stringify([...savedRooms])}catch{alert('仅本次浏览可保存收藏。')}
  $('box').close()
  const panel=document.querySelector('aside'),scroll=panel.scrollTop
  renderHalls()
  if(hallSelection)panel.scrollTop=scroll
 }
}

// Group nearby buildings at overview zooms. Room prices never create extra pins.
function hallMarkers(){
 if(mode!==HALL_MODE)return
 pins.clearLayers()
 function marker(pos,text,title,cls,click){
  const icon=L.divIcon({className:'hallIcon',iconSize:[0,0],html:`<span class="hallPin ${cls}">${text}</span>`})
  const pin=L.marker(pos,{icon,title,riseOnHover:true,zIndexOffset:cls==='focused'?1500:0}).addTo(pins).on('click',click)
  pin.getElement().setAttribute('aria-label',title)
 }
 marker(ioe,'IOE','IOE · 20 Bedford Way','campus',()=>m.setView(ioe,16))
 if(hallSelection){
  // Keep only the destination and this building in the drill-down view.
  const {h,cheapest}=hallResults.find(item=>item.h===hallSelection)
  marker(h.pos,money(cheapest.price)+'起',h.name+' · '+commute(h),'focused',()=>openHall(halls.indexOf(h)))
  return
 }
 const groups=[]
 for(const item of hallResults){
  const point=m.latLngToLayerPoint(item.h.pos)
  const group=groups.find(g=>Math.abs(g.point.x-point.x)<78&&Math.abs(g.point.y-point.y)<43)
  if(group)group.items.push(item)
  else groups.push({point,items:[item]})
 }
 for(const {items} of groups){
  const {h,cheapest}=items[0]
  if(items.length>1){
   const bounds=L.latLngBounds(items.map(i=>i.h.pos))
   marker(bounds.getCenter(),items.length+' 家公寓',items.map(i=>i.h.name).join('、'),'group',()=>m.fitBounds(bounds,{padding:[65,70],maxZoom:17,animate:false}))
  } else {
   marker(h.pos,money(cheapest.price)+'起',h.name+' · '+commute(h),'',()=>openHall(halls.indexOf(h)))
  }
 }
}
m.on('zoomend',hallMarkers)
$('hallFilters').oninput=()=>{hallSelection=null;renderHalls()}
$('hallFilters').onreset=()=>{
 $('hallSaved').setAttribute('aria-pressed','false')
 hallSelection=null
 queueMicrotask(()=>{if(mode===HALL_MODE)renderHalls()})
}
$('hallSaved').onclick=()=>{
 const b=$('hallSaved')
 b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
 hallSelection=null
 renderHalls()
}
