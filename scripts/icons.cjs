const fs=require('node:fs')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 const images=await page.evaluate(async src=>{
   const logo=new Image()
   logo.src=src
   await logo.decode()
   return [32,180,192,512,1024].map(size=>{
     const canvas=document.createElement('canvas')
     canvas.width=canvas.height=size
     const c=canvas.getContext('2d')
     c.scale(size/512,size/512)
     const bg=c.createLinearGradient(50,0,420,512)
     bg.addColorStop(0,'#fffaf2');bg.addColorStop(1,'#ffdfcf')
     c.fillStyle=bg
     c.fillRect(0,0,512,512)
     c.shadowColor='#c02d4040';c.shadowBlur=size*.045;c.shadowOffsetY=size*.036
     c.drawImage(logo,26,23,460,460)
     return [size,canvas.toDataURL().split(',')[1]]
   })
 },'data:image/svg+xml;base64,'+fs.readFileSync('public/bean.svg').toString('base64'))
 for(const [size,data] of images)fs.writeFileSync('public/icon-'+size+'.png',Buffer.from(data,'base64'))
 }finally{await browser.close()}
})()
