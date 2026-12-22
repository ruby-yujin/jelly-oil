const http=require('node:http'), fs=require('node:fs')
if(fs.existsSync('.env')) process.loadEnvFile()
const handler=require('./lib/opinet.cjs')
const files={'/':'public/index.html','/app.js':'public/app.js','/style.css':'public/style.css','/bean.svg':'public/bean.svg','/leaflet.js':'node_modules/leaflet/dist/leaflet.js','/leaflet.css':'node_modules/leaflet/dist/leaflet.css','/icons.js':'node_modules/lucide/dist/umd/lucide.min.js'}
for(const file of ['manifest.webmanifest','jelly-oil.png',...[32,180,192,512,1024].map(size=>'icon-'+size+'.png')])files['/'+file]='public/'+file
const server=process.env.JELLY_HTTPS==='1'
 ? require('node:https').createServer({key:fs.readFileSync('.tls/server.key'),cert:fs.readFileSync('.tls/server.pem')})
 : http.createServer()
server.on('request',async(req,res)=>{
 const {pathname}=new URL(req.url,'http://localhost')
 if(Object.hasOwn(files,pathname)){
 const file=files[pathname]
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'})[file.split('.').pop()]+'; charset=utf-8')
 return fs.createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res)
 }
 return handler(req,res)
}).listen(process.env.PORT||4317,process.env.HOST||'127.0.0.1')
