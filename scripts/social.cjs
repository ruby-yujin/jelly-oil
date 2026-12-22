const fs=require('node:fs')
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 const png=await page.evaluate(async src=>{
 const bean=new Image()
 bean.src=src
 await bean.decode()
 const canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=630
 const c=canvas.getContext('2d'), ink='#19243c',red='#fa3d50'
 c.fillStyle='#fff6ee';c.fillRect(0,0,1200,630)
 c.save();c.translate(940,300);c.rotate(-.38)
 for(let x=-5;x<5;x++)for(let y=-5;y<5;y++){
 c.fillStyle=(x*3+y)%5===0?'#d4ebda':'#f4e3d9'
 c.beginPath();c.roundRect(x*138,y*108,125,95,12);c.fill()
 }
 function line(d,color,width,dash=[]){
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.setLineDash(dash);c.stroke(new Path2D(d))
 }
 line('M-600 210 Q-180 140 80 260 T600 120','#c1e3fc',80)
 line('M-520 -340 L380 380 M-510 445 L340 -405','#fff9f2',32)
 c.restore()
 const wash=c.createLinearGradient(480,0,850,0)
 wash.addColorStop(0,'#fff6ee');wash.addColorStop(1,'#fff6ee00')
 c.fillStyle=wash;c.fillRect(0,0,1200,630)
 line('M694 548 Q840 558 799 486 T951 425',ink,8,[3,18])
 function disc(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 disc(694,548,19,'white');disc(694,548,12,ink)
 c.fillStyle='#712d392b';c.beginPath();c.ellipse(951,428,65,13,0,0,Math.PI*2);c.fill()
 c.save();c.translate(951,420);c.rotate(-.12)
 c.shadowColor='#9f203c47';c.shadowBlur=30;c.shadowOffsetY=18
 const shade=c.createLinearGradient(-120,-340,65,0)
 shade.addColorStop(0,'#ff8165');shade.addColorStop(.52,red);shade.addColorStop(1,'#d70e3c')
 c.fillStyle=shade;c.fill(new Path2D('M-12 -5 Q0 8 12 -5 C52 -50 145 -146 145 -212 A145 145 0 1 0 -145 -212 C-145 -146 -52 -50 -12 -5'))
 c.shadowColor='transparent';disc(0,-212,103,'#fffaf6');c.drawImage(bean,-77,-289,154,154);c.restore()
 function text(str,x,y,size,color,weight=800){
 c.font=weight+' '+size+'px "Apple SD Gothic Neo",Arial,sans-serif'
 c.letterSpacing=-size*.045+'px';c.fillStyle=color;c.fillText(str,x,y)
 }
 c.drawImage(bean,71,63,64,64);text('JellyOil',145,112,46,ink)
 text('내 주변',76,267,88,ink)
 text('고급휘발유',76,375,96,red)
 text('최저가 찾기',76,481,96,ink)
 text('오피넷 가격 정보로 지도에서 비교하세요',81,560,29,'#505c72',600)
 return canvas.toDataURL().split(',')[1]
 },'data:image/svg+xml;base64,'+fs.readFileSync('public/bean.svg').toString('base64'))
 fs.writeFileSync('public/jelly-oil.png',Buffer.from(png,'base64'))
 }finally{await browser.close()}
})()
