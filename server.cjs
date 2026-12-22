const http=require('node:http'), fs=require('node:fs'), proj=require('proj4')
if(fs.existsSync('.env')) process.loadEnvFile()
const key=process.env.OPINET_API_KEY
const katec=proj('EPSG:4326','+proj=tmerc +lat_0=38 +lon_0=128 +k=0.9999 +x_0=400000 +y_0=600000 +ellps=bessel +towgs84=-146.43,507.89,681.46,0,0,0,0 +units=m')
const files={'/':'public/index.html','/app.js':'public/app.js','/style.css':'public/style.css','/bean.svg':'public/bean.svg','/leaflet.js':'node_modules/leaflet/dist/leaflet.js','/leaflet.css':'node_modules/leaflet/dist/leaflet.css','/icons.js':'node_modules/lucide/dist/umd/lucide.min.js'}
const server=process.env.JELLY_HTTPS==='1'
 ? require('node:https').createServer({key:fs.readFileSync('.tls/server.key'),cert:fs.readFileSync('.tls/server.pem')})
 : http.createServer()
server.on('request',async(req,res)=>{
 const {pathname,searchParams:q}=new URL(req.url,'http://localhost')
 if(Object.hasOwn(files,pathname)){
 const file=files[pathname]
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'})[file.split('.').pop()]+'; charset=utf-8')
 return fs.createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res)
 }
 if(pathname==='/api/address'){
   res.setHeader('Content-Type','application/json')
   const id=q.get('id')
   if(!/^[A-Z]\d{7}$/.test(id)){res.writeHead(400);return res.end('{}')}
   try{
     const params=new URLSearchParams({id,certkey:key,out:'json'})
     const response=await fetch('https://www.opinet.co.kr/api/detailById.do?'+params,{signal:AbortSignal.timeout(8000)})
     const row=(await response.json()).RESULT.OIL[0]
     return res.end(JSON.stringify({address:row.NEW_ADR?.trim()||row.VAN_ADR?.trim()}))
   }catch{res.writeHead(502);return res.end('{}')}
 }
 if(pathname!='/api/stations'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','application/json')
 if(!key)return res.end('{"demo":true}')
 const lat=+q.get('lat'),lng=+q.get('lng'),radius=+q.get('radius')
 if(!(lat>=33&&lat<=39&&lng>=124&&lng<=132&&[1000,3000,5000].includes(radius))){res.writeHead(400);return res.end('{}')}
 try{
 const [x,y]=katec.forward([lng,lat])
 const query=new URLSearchParams({x,y,radius,certkey:key,prodcd:'B034',sort:1,out:'json'})
 const top=q.get('top')
 const params=top?new URLSearchParams({certkey:key,prodcd:'B034',out:'json',cnt:20}):query
 if(top && /^\d{2}$/.test(top))params.set('area',top)
 const response=await fetch('https://www.opinet.co.kr/api/'+(top?'lowTop10':'aroundAll')+'.do?'+params,{signal:AbortSignal.timeout(9000)})
 const rows=(await response.json()).RESULT.OIL
 const stations=rows.filter(r=>+r.PRICE>0&&+r.GIS_X_COOR&&+r.GIS_Y_COOR).map(r=>({
 address:r.NEW_ADR||r.VAN_ADR,id:r.UNI_ID,name:r.OS_NM,brand:r.POLL_DIV_CD||r.POLL_DIV_CO,price:+r.PRICE,distance:+r.DISTANCE,pos:katec.inverse([+r.GIS_X_COOR,+r.GIS_Y_COOR]).reverse()
 }))
 res.end(JSON.stringify({stations}))
 }catch{res.writeHead(502);res.end('{}')}
}).listen(process.env.PORT||4317,process.env.HOST||'127.0.0.1')
