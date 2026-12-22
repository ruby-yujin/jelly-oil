const $=id=>document.getElementById(id), icons=()=>lucide.createIcons()
const brands={SKE:'SK에너지',GSC:'GS칼텍스',SOL:'S-OIL',HDO:'HD현대오일뱅크',ETC:'자가상표',RTE:'자영알뜰',NHO:'농협알뜰',RTX:'고속도로알뜰'}
for(const [k,v] of Object.entries(brands)) $('brand').add(new Option(v,k))
const areas='전국 서울 경기 강원 충북 충남 전북 전남 경북 경남 부산 제주 - - 대구 인천 광주 대전 울산 세종 전남광주'.split(' ')
const home=[37.55377,127.08049],map=L.map('map',{zoomControl:false,attributionControl:false})
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map)
L.control.attribution({prefix:false}).addTo(map)
const layer=L.layerGroup().addTo(map),dialog=document.querySelector('dialog')
let center=home,topCode='',rows=[],only=false,seq=0
const saved=new Set(JSON.parse(localStorage.jellyOil||'[]'))
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const money=s=>s.price.toLocaleString('ko-KR')
const distance=s=>s.distance<1000?Math.round(s.distance)+'m':(s.distance/1000).toFixed(1)+'km'
function show(html){
 $('content').innerHTML=html
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
async function details(s){
 map.panTo(s.pos)
 show('<h2>'+escapeText(s.name)+'</h2><div class="address"><span id="stationAddress">주소 조회 중…</span><button id="copyAddress" disabled aria-label="주소 복사" title="주소 복사"><i data-lucide="copy"></i></button></div><div id="copyToast" role="status"></div><p>'+escapeText(brands[s.brand]||'기타')+(Number.isFinite(s.distance)?' · '+distance(s):'')+'</p><b>고급휘발유 '+money(s)+'원/L</b><div class="routes"><a id="naverRoute">네이버 길찾기</a><a id="tmapRoute">티맵 길찾기</a></div>')
 const [lat,lng]=s.pos
 const name=encodeURIComponent(s.name)
 $('naverRoute').href=`nmap://route/car?dlat=${lat}&dlng=${lng}&dname=${name}&appname=${encodeURIComponent(location.origin)}`
 $('tmapRoute').href=`tmap://route?goalname=${name}&goalx=${lng}&goaly=${lat}`

 const address=$('stationAddress'), copy=$('copyAddress'), toast=$('copyToast')
 lucide.createIcons({root:copy})
 let hideTimer
 function notifyCopy(message){
   clearTimeout(hideTimer)
   toast.textContent=message
   toast.classList.add('visible')
   hideTimer=setTimeout(()=>toast.classList.remove('visible'),1800)
 }
 if(!s.address){
   try{
     const response=await fetch('/api/address?id='+encodeURIComponent(s.id))
     s.address=(await response.json()).address
   }catch{}
 }
 if(!s.address){
   address.textContent='주소를 불러올 수 없습니다.'
   copy.remove()
   return
 }
 s.address=s.address.trim()
 const suffix=s.address.match(/\S{1,10}$/u)?.[0] || ''
 address.textContent=s.address.slice(0,s.address.length-suffix.length)
 const end=document.createElement('span')
 end.className='addressEnd'
 end.append(suffix,copy)
 address.append(end)
 copy.disabled=false
 copy.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(s.address)
     notifyCopy('복사되었습니다')
   }catch{
     window.getSelection().selectAllChildren(address)
     notifyCopy('선택된 주소를 직접 복사해 주세요')
   }
 }
}
function showSkeleton(){
 const list=$('list')
 if(list.getAttribute('aria-busy')==='true')return
 list.setAttribute('aria-busy','true')
 list.innerHTML='<div class="skeletons" aria-hidden="true">'+
   '<div class="row skeleton"><i></i><div class="info"><i></i><i></i></div><i></i><i></i></div>'.repeat(12)+'</div>'
 list.scrollTop=0
}
function draw(){
 if($('list').getAttribute('aria-busy')==='true')return
 const items=rows.filter(s=>(!only||saved.has(s.id))&&(!$('brand').value||s.brand===$('brand').value)&&s.name.toLowerCase().includes($('query').value.trim().toLowerCase())).sort((a,b)=>$('sort').selectedIndex?a.distance-b.distance:a.price-b.price)
 const low=Math.min(...items.map(s=>s.price))
 $('count').textContent=items.length
 $('list').replaceChildren()
 layer.clearLayers()
 if(!topCode)L.marker(center,{icon:L.divIcon({className:'dot',iconSize:[19,19]})}).addTo(layer)
 if(!items.length)$('list').innerHTML='<p>'+(only?'현재 검색 결과에 즐겨찾기한 주유소가 없습니다.':'조건에 맞는 주유소가 없습니다.')+'</p>'
 for(const s of items){
 const best=s.price===low, row=document.createElement('div')
 row.className='row'+(best?' best':'')
 row.tabIndex=0
 const logo={GSC:'GS',SKE:'SK',SOL:'S-OIL',HDO:'HD'}[s.brand]||'Oil'
 row.innerHTML='<div class="logo '+(Object.hasOwn(brands,s.brand)?s.brand:'')+'">'+logo+'</div><div class="info"><b>'+escapeText(s.name)+'</b><div class="meta">'+escapeText(topCode?s.address:distance(s)+' · '+(brands[s.brand]||'기타'))+'</div></div><div class="cost"><strong>'+money(s)+'</strong>원'+(best?'<small>최저가</small>':'')+'</div><button aria-label="즐겨찾기 전환" class="heart '+(saved.has(s.id)?'saved':'')+'"><i data-lucide="heart"></i></button>'
 row.onclick=()=>details(s)
 row.onkeydown=e=>{if(e.key==='Enter'&&e.target===row)details(s)}
 row.querySelector('button').onclick=e=>{
 e.stopPropagation()
 if(saved.has(s.id))saved.delete(s.id);else saved.add(s.id)
 localStorage.jellyOil=JSON.stringify([...saved])
 if(only)draw();else e.currentTarget.classList.toggle('saved')
 }
 $('list').append(row)
 const marker=L.marker(s.pos,{title:s.name,zIndexOffset:best?1000:0,icon:L.divIcon({className:'pin'+(best?' hot':''),html:money(s),iconSize:[72,34],iconAnchor:[36,40]})}).addTo(layer).on('click',()=>details(s))
 row.onmouseenter=()=>marker.getElement()?.classList.add('hot')
 row.onmouseleave=()=>{if(!best)marker.getElement()?.classList.remove('hot')}
 }
 icons()
}
async function load(){
 if(!map.getZoom())return
 const n=++seq
 rows=[]
 layer.clearLayers()
 $('count').textContent=''
 showSkeleton()
 $('status').textContent='조회 중…'
 const radius=$('radius').value
 if(!topCode)map.setView(center,({1000:15,3000:14,5000:13})[radius])
 try{
 const res=await fetch('/api/stations?'+new URLSearchParams({lat:center[0],lng:center[1],radius,top:topCode}))
 const data=await res.json()
 if(n!==seq)return
 if(!data.stations)throw Error()
 $('list').removeAttribute('aria-busy')
 rows=data.stations
 if(topCode&&rows.length)map.fitBounds(rows.map(s=>s.pos),{padding:[50,65],maxZoom:15})
 $('status').textContent='원/L · '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})+' 조회'
 draw()
 }catch{
 if(n!==seq)return
 $('list').removeAttribute('aria-busy')
 $('status').textContent='조회 실패'
 $('list').innerHTML='<p>오피넷 가격을 불러오지 못했습니다. 서버 인증키와 연결을 확인하고 새로고침해 주세요.</p>'
 }
}
function change(pos,name,code=''){
 dialog.close()
 center=pos
 if(!map.getZoom()){
   map.setView(center,14)
   for(const id of ['redo','plus','minus'])$(id).disabled=false
 }
 topCode=code
 $('place').textContent=name
 $('sort').selectedIndex=0
 $('order').textContent='가격순'
 $('sort').parentElement.style.display=code?'none':'flex'
 $('radius').parentElement.style.display=code?'none':'flex'
 $('query').value=$('brand').value=''
 $('brandText').textContent='전체 브랜드'
 load()
}
$('area').onclick=()=>{
 show('<h2>검색 위치</h2><button id="near">현재 위치에서 찾기</button><button id="home">서울 광진구 능동</button><h3>지역별 최저가 TOP 20</h3><div class="areas">'+areas.map((v,i)=>v==='-'?'':'<button data-index="'+i+'">'+v+'</button>').join('')+'</div>')
 $('near').onclick=()=>locate()
 $('home').onclick=()=>change(home,'서울 광진구 능동')
 document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>change(center,b.textContent+' TOP 20',+b.dataset.index?b.dataset.index.padStart(2,'0'):'all'))
}
let locationRequest=0
function locate(initial=false){
 dialog.close()
 const request=++locationRequest
 const previousSearch=seq
 const current=()=>request===locationRequest && previousSearch===seq
 function fallback(){
   if(!current())return
   if(initial || !map.getZoom()){
     change(home,'서울 광진구 능동')
     const notice=document.createElement('div')
     notice.className='locationNotice'
     notice.setAttribute('role','status')
     notice.textContent='현재 위치를 확인할 수 없어 능동을 표시합니다.'
     document.querySelector('article').append(notice)
     setTimeout(()=>notice.remove(),4000)
   }else show('<p>위치를 확인하지 못했습니다. 위치 권한을 허용하거나 지도를 이동해 재검색하세요.</p>')
 }
 if(!navigator.geolocation)return fallback()
 navigator.geolocation.getCurrentPosition(({coords:{latitude,longitude}})=>{
   if(!current())return
   if(latitude<33||latitude>39||longitude<124||longitude>132)return fallback()
   change([latitude,longitude],'현재 위치')
 },fallback,{enableHighAccuracy:true,timeout:10000,maximumAge:0})
}
$('gps').onclick=()=>locate()
$('redo').onclick=()=>{const p=map.getCenter();change([p.lat,p.lng],'지도 중심')}
$('plus').onclick=()=>map.zoomIn()
$('minus').onclick=()=>map.zoomOut()
$('favorites').onclick=()=>{only=!only;$('favorites').classList.toggle('active',only);draw()}
$('query').oninput=draw
$('refresh').onclick=load
for(const [id,target] of [['radius','range'],['brand','brandText'],['sort','order']])
 $(id).onchange=e=>{$(target).textContent=e.target.selectedOptions[0].text;id==='radius'?load():draw()}
icons()
for(const id of ['redo','plus','minus'])$(id).disabled=true
$('status').textContent='현재 위치 확인 중…'
showSkeleton()
locate(true)
