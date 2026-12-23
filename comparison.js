// Include every saved listing, even when it is outside the current filters.
function compareSaved(){
 const listings=fav.map(id=>data[id])
 const body=$('compareBody')
 if(!listings.length){
  body.textContent='打开房源详情，点击「♡ 收藏」后即可在这里对比。'
  $('comparison').showModal()
  return
 }
 listings.forEach(scoreListing)
 const lowest=Math.min(...listings.map(a=>a.p))
 const nearest=Math.min(...listings.map(a=>a.d))
 const highest=Math.max(...listings.map(a=>a.score))
 const rows=[
  ['月租',a=>'£'+a.p.toLocaleString('en-GB'),a=>a.p===lowest],
  ['周租约',a=>'£'+weeklyRent(a)],
  ['年租金',a=>'£'+(a.p*12).toLocaleString('en-GB')],
  ['每月差价',a=>a.p===lowest?'最低':'+£'+(a.p-lowest)],
  ['距 IOE',a=>a.d+' m',a=>a.d===nearest],
  ['偏好评分',a=>a.score+' 分',a=>a.score===highest],
  ['学生公寓',a=>isStudentHome(a)?'是（手动标记）':'待核实'],
  ['户型',a=>a.b?'一室一厅':'Studio'],
  ['片区',region],
  ['主窗',a=>a.q?'朝内院':'待核实'],
  ['账单',a=>({100:'含主要水电暖',85:'含暖气和水或热水',70:'含水和热水'})[a.f]||'待核实'],
  ['挂牌说明',a=>a.n],
  ['来源',a=>`<a href="${a.url}" target="_blank" rel="noopener">${a.s} ↗</a>`]
 ]
 body.innerHTML=`<p>全部 ${listings.length} 条收藏 · 不受筛选影响 · 距离为直线估算</p>
 <p class="muted">${listings.length===1?'再收藏一套房源即可比较差价。':'绿色标出最低月租、最近距离和最高评分。可横向滚动查看。'}</p>
 <div class="table-scroll" tabindex="0" role="region" aria-label="收藏房源对比表">
 <table><thead><tr><th scope="col">房源</th>${listings.map(a=>`<th scope="col">${a.name}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([label,value,best])=>`<tr><th scope="row">${label}</th>${listings.map(a=>
  `<td${listings.length>1&&best?.(a)?' class="best"':''}>${value(a)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 $('comparison').showModal()
}
