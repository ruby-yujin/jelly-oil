const fs=require('node:fs')
for(const file of ['leaflet.js','leaflet.css','images']){
  fs.cpSync('node_modules/leaflet/dist/'+file,'public/'+file,{recursive:true})
}
fs.copyFileSync('node_modules/lucide/dist/umd/lucide.min.js','public/icons.js')
