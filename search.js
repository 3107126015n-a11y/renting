const aliases=['布鲁姆斯伯里 布卢姆斯伯里','菲茨罗维亚 菲茨罗伊','国王十字 国王十字站','霍尔本']
const areas=['Bloomsbury','Fitzrovia','Kings-Cross','Holborn']
const norm=t=>String(t).normalize('NFKC').toLowerCase().replace(/[’'‘]/g,'').replace(/[-.,·/]/g,' ').replace(/\bst\b/g,'street').replace(/\brd\b/g,'road').replace(/\bsq\b/g,'square').replace(/\bpl\b/g,'place').replace(/\bgdns\b/g,'gardens').replace(/\s+/g,' ').trim()
function region(a){return regions[a.id-15]||([7,11,14].includes(a.id)?'Holborn':'Bloomsbury')}
function nearWord(a,b){
 if(a.length<5||!/^([a-z]+)$/.test(a)||Math.abs(a.length-b.length)>1)return false
 if(a.length>b.length)[a,b]=[b,a]
 let i=0;while(i<a.length&&a[i]==b[i])i++
 if(a.length!==b.length)return a.slice(i)==b.slice(i+1)
 return a.slice(i+1)==b.slice(i+1)||(a[i]==b[i+1]&&a[i+1]==b[i]&&a.slice(i+2)==b.slice(i+2))
}
function matchText(q,title,extra){
 const t=norm(title),s=t+' '+norm(extra)
 let rank=0
 for(const term of norm(q).split(' ').filter(Boolean)){
 if(t.split(' ').includes(term))rank+=8
 else if(t.includes(term))rank+=5
 else if(s.includes(term))rank+=2
 else if(t.split(' ').some(word=>nearWord(term,word)))rank+=1
 else return -1
 }
 return rank
}
function weeklyRent(a){return Math.round(a.p*12/52)}
function cost(a){return $('period').value==='week'?weeklyRent(a):a.p}
function results(){
 const term=$('keyword').value, low=+$('low').value,high=$('high').value===''?Infinity:+$('high').value
 const ref=+$('centerAt').value
 const origin=ref<0?ioe:places[ref][1]
 return data.filter(a=>{
 const area=region(a)
 a.from=dist(origin,[a.y,a.x])
 const words=[isStudentHome(a)?'学生公寓 student accommodation PBSA':'',area,aliases[areas.indexOf(area)],a.s,a.n,a.b?'一居 一室一厅 一房 1bed':'studio 开间 单间',a.q?'内院 安静':'',a.f>50?'部分包费':'',a.f==100?'包账单':'',a.name.includes('Russell')?'罗素':'',a.name.includes('Cartwright')?'卡特赖特':'',a.name.includes('Paramount')?'派拉蒙':''].join(' ')
 a.relevance=matchText(term,a.name,words)
 return a.relevance>=0&&(!$('area').value||$('area').value==area)&&cost(a)>=low&&cost(a)<=high&&(!$('rangeM').value||a.from<=+$('rangeM').value)&&($('kind').value==2||a.b==$('kind').value)&&(!$('quiet').classList.contains('on')||a.q)&&(!$('saved').classList.contains('on')||fav.includes(a.id))
 })
}
function initSearch(){
 $('centerAt').innerHTML='<option value="-1">IOE 学院</option>'+places.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')
 $('keyword').oninput=$('high').oninput=$('low').oninput=()=>{refresh()}
 $('period').onchange=()=>{const weekly=$('period').value==='week'
 for(const k of ['low','high'])if($(k).value!=='')$(k).value=Math.round($(k).value*(weekly?12/52:52/12))
 refresh()}
 $('rangeM').onchange=refresh
 $('centerAt').onchange=()=>{$('sort').selectedIndex=2;refresh()}
 $('placeQ').oninput=()=>{$('sheet').hidden=true;exploreReset()}
 $('layers').insertAdjacentElement('afterend',$('placeBar'))
}
function exploreReset(){pins.clearLayers();explore()}
function around(i){
 $('centerAt').value=i;$('rangeM').value='800';$('sort').selectedIndex=2;switchTo(-1)
}
function resetSearch(){
 for(const id of ['keyword','low','high','placeQ'])$(id).value=''
 document.querySelectorAll('select').forEach(x=>x.selectedIndex=0)
 for(let i of ['saved','quiet'])$(i).classList.remove('on')
 switchTo(-1)
}
function emptyState(){
 let invalid=+ $('low').value<0||+$('high').value<0||($('high').value!==''&&+$('low').value>+$('high').value)
 return '<p>'+(invalid?'请检查租金上下限。':$('saved').classList.contains('on')?'当前条件下没有收藏房源。':'没有同时符合全部条件的挂牌。')+'</p><button onclick="resetSearch()">清除筛选，查看全部</button>'
}
function rentLabel(a,primary=true){
 const weekly=($('period').value==='week')===primary
 const amount=weekly?weeklyRent(a):a.p
 return '£'+amount.toLocaleString('en-GB')+(weekly?' / 周':' / 月')
}
