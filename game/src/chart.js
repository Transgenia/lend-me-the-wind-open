// A single printing plate for both theatres. Paper coordinates are millimetres,
// measured down from a line 13 mm above the tip of the sail.
let plate
const chart=new URL('./oficios/mapa.webp',import.meta.url)
const fibre=new URL('./oficios/papel.webp',import.meta.url)

export function printingPlate(){
  if(plate||typeof Image==='undefined')return plate
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const c=canvas.getContext('2d')
  c.scale(canvas.width/280,canvas.height/140)
  c.translate(140,0)
  c.fillStyle='#fff';c.fillRect(-140,0,280,140)
  const load=src=>new Promise(resolve=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=()=>resolve(null)
    img.src=src
  })
  const ready=Promise.all([load(chart),load(fibre)]).then(([map,paper])=>{
    if(paper){
      c.globalAlpha=.52
      c.drawImage(paper,-140,0,140,140);c.drawImage(paper,0,0,140,140)
    }
    if(map){
      // The river continues over the chine. The compass lies on the port sail.
      c.globalAlpha=1
      c.drawImage(map,-140,14,212,157)
      c.drawImage(map,72,14,212,157)
      c.globalCompositeOperation='multiply'
      c.globalAlpha=.72
      c.drawImage(map,-140,14,212,157)
      c.drawImage(map,72,14,212,157)
    }
    c.globalAlpha=1
    c.globalCompositeOperation='source-over'
    // Registration marks and stitched route stay legible at small scales.
    const star=(x,y,r)=>{
      c.save();c.translate(x,y)
      for(let j=0;j<8;j++){
        c.rotate(Math.PI/4)
        c.fillStyle=j%2?'#bd6837':'#964534'
        c.beginPath();c.moveTo(-1.65,0);c.lineTo(0,j%2?r:r*.55);c.lineTo(1.65,0);c.fill()
      }
      c.fillStyle='#fff6c7';c.beginPath();c.arc(0,0,r*.18,0,2*Math.PI);c.fill()
      c.restore()
    }
    c.lineWidth=1.55;c.lineCap='round';c.strokeStyle='#a64933cc';c.setLineDash([3,4])
    c.beginPath();c.moveTo(-139,111);c.bezierCurveTo(-62,162,-33,96,8,122)
    c.bezierCurveTo(44,147,93,95,137,112);c.stroke()
    star(43,122,8);star(-28,66,5);star(17,75,4)
    c.setLineDash([])
  })
  plate={canvas,ready}
  return plate
}

export function printFolds(c){
  const print=printingPlate()
  if(!print)return
  c.save()
  c.beginPath()
  c.moveTo(-59,-35);c.lineTo(-21,-29);c.lineTo(1,-54);c.lineTo(21,-29)
  c.lineTo(62,-35);c.lineTo(33,0);c.lineTo(-29,0);c.closePath()
  c.clip()
  c.globalCompositeOperation='multiply'
  c.drawImage(print.canvas,-59,-60,121,60)
  c.restore()
}
