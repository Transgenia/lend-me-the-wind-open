import {departureArt} from './moving.js'
import {keepsakeRow} from './ink.js'
import {twoWindows} from './twowindows.js'
// A real pencil mark on the reverse of the map. Both editions use this paper insert.
export function coda(canvas){
  const ctx=canvas.getContext('2d')
  const ink='#26354b',red='#c64939',gold='#de812e',teal='#237976',cream='#fff4cb'
  const tau=Math.PI*2
  function path(points,color,width=0){
    ctx.beginPath()
    for(let j=0;j<points.length;j+=2)ctx[j?'lineTo':'moveTo'](points[j],points[j+1])
    if(width){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
    else{ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  }
  function line(col,w,...p){path(p,col,w)}
  function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
  function dwelling(x,y,shop){
    ctx.save();ctx.translate(x,y)
    path([-39,0,-39,-54,42,-54,42,0],shop?'#f1a55f':'#ffdf92')
    path([-52,-50,1,-85,52,-50],red)
    line(ink,2,-39,0,-39,-54,0,-79,42,-54,42,0)
    path([-12,0,-12,-30,12,-30,12,0],teal)
    for(const k of [-1,1]){
      path([k*19,-14,k*19,-34,k*33,-34,k*33,-14],ink)
      line(cream,2,k*26,-30,k*26,-17)
    }
    if(shop){
      for(let j=-4;j<=4;j++){ctx.fillStyle=j%2?cream:red;ctx.fillRect(j*10-4,-48,10,13);dot(j*10+1,-35,5,ctx.fillStyle)}
      line(ink,6,26,-75,26,-91)
    }else{
      line(ink,4,-51,0,-56,-44,-67,-63)
      for(let j=0;j<11;j++)dot(-56+Math.sin(j*2.4)*28,-64-Math.cos(j*2.4)*11,12,j%2?'#ab78c4':'#765192')
    }
    ctx.restore()
  }
  let grain
  function paint(mode,time,secret,lang,first,mask,route=[],knock=null,reel=null,tabby=false){
    if(canvas.width!==1240){canvas.width=1240;canvas.height=860}
    ctx.setTransform(2,0,0,2,0,0);ctx.lineCap='round';ctx.lineJoin='round'
    ctx.clearRect(0,0,620,430)
    if(mode==='promise'){departureArt(ctx,'steps',Math.min(1,time/8),first,route);return}
    if(mode==='moving'&&reel){
       departureArt(ctx,reel.ids[reel.line],Math.max(0,Math.min(.999,3*reel.u-reel.line)),first,route);return
    }
    if(mode==='end'){twoWindows(ctx,time,secret,first,mask,route,knock,tabby);return}
    const paper=ctx.createLinearGradient(0,0,600,340)
    for(const [at,c] of [[0,'#ffde9c'],[.321,cream],[.334,'#ecc68f'],[.4,cream],[.646,'#ffe6b0'],[.666,'#ffeec8'],[1,'#eebf78']])paper.addColorStop(at,c)
    path([9,25,203,6,406,24,610,8,606,401,405,423,204,402,12,424],paper)
    if(!grain){
      grain=document.createElement('canvas');grain.width=1240;grain.height=860
      const paper=grain.getContext('2d')
      paper.scale(2,2);paper.fillStyle='#9b552612'
      for(let j=0;j<3800;j++){
        paper.beginPath()
        paper.arc(16+(j*2.381389%1)*586+Math.sin(j*1.06)*5,32+((j*.73271)%1)*367,.76,0,tau)
        paper.fill()
      }
    }
    ctx.drawImage(grain,0,0,620,430)
    for(let j=0;j<4;j++){
      const p=[]
      for(let m=0;m<80;m++)p.push(22+7.42*m,304+j*10+9*Math.sin(m*.28+j*.74))
      path(p,j%2?'#23797663':'#1475782b',1.6)
    }
    for(let j=0;j<41;j++){
      const x=48+(j*.6381%1)*520,y=43+(j*.732%1)*138
      line('#be85537a',1.65,x-3,y,x+3,y);line('#be85537a',1.65,x,y-3,x,y+3)
    }
    // The same six stars that made Nico's boat on the last night in Tepic.
    const constellation=[[70,84],[98,106],[157,101],[178,72],[130,91],[119,43]]
    path(constellation.flat(),teal,1.5)
    for(const [x,y] of constellation)dot(x,y,3.43,teal)
    ctx.fillStyle=ink;ctx.font='italic 21px Georgia';ctx.textAlign='center'
    ctx.fillText(lang?'Here':'Aquí',108,284)
    ctx.fillText('Tepic',516,284)
    dwelling(108,253,false);dwelling(510,253,true)
    // A level landing for the stool, anchored to both doorsteps.
    const curve=u=>{
      const a=Math.min(1,u/.68),b=Math.max(0,(u-.892)/.108)
      return [149+323*u,246-76*Math.sin(a*Math.PI/2)-62*Math.sin(a*Math.PI)**2+76*b*b]
    }
    const completed=mode!=='bridge'
    const extent=completed?1:Math.min(1,time*.57)
    for(let j=0;j<58*extent;j++){
      const [x,y]=curve(j/58),[xx,yy]=curve((j+1)/58)
      path([x,y,xx,yy,xx,yy+10,x,y+10],j%2?gold:'#fac777')
      line(ink,1.41,x,y,xx,yy)
      if(j<39||j>51){
        if(j%5===0)line(ink,1.3,x,y,x,y-14)
        line(teal,1.3,x,y-14,xx,yy-14)
        if(j%10===0)dot(x,y-14,2.2,gold)
      }
    }
    const [x,y]=curve(.78)
    for(let j=0;j<3;j++){
      const a=time*.97+j*1.34
      const p=[]
      for(let k=0;k<21;k++)p.push(537-5*k+9*Math.sin(.47*k+a),156-2.91*k+3.6*Math.sin(.56*k+a))
      path(p,'#97522288',2.2)
    }
    if(!completed){dot(x,y-16,7+2*Math.sin(4*time),'#be4539a0')}
    else {
      const amount=Math.min(1,time*2.2)
      line(red,4,x-40,91,x+5*amount-40,mix(91,y-16,amount))
      if(amount===1)line(red,4,x-43,y-25,x-35,y-16,x-28,y-27)
      if(time>.78){
        for(const k of [-1,1])line(ink,3,x+12*k,y-14,x+14*k,y-2)
        line(red,6,x-18,y-15,x+18,y-15)
        if(!secret){line(ink,4,x-17,y-26,x+17,y-26);for(const k of [-1,1])line(ink,2,x+13*k,y-28,x+13*k,y-14)}
        else{line(ink,2,x+27,y,x+27,y-52,x+37,y-52);dot(x+37,y-47,6,gold)}
      }
    }
    const bx=242+97*Math.sin(time*.43),by=307+5*Math.cos(time)
    path([bx-28,by-17,bx,by-11,bx+28,by-17,bx+12,by,bx-13,by],red)
    path([bx-12,by-16,bx,by-34,bx+12,by-16],cream)
    path([bx,by-16,bx,by-34,bx+12,by-16],gold)
    keepsakeRow(ctx,route,first,155,369,396)
    for(let j=0;j<2;j++)line(ink,2,51,358+j*12,92+j*8,358+j*12)
  }
  function mix(a,b,u){return a+(b-a)*u}
  return paint
}
