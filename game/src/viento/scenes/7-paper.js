const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const sideWindows=[-6.2,-4.9,-3.8,3.8,4.9,6.2]
const innerWindows=[-4.45,-3.62,3.62,4.45]
const col=(side,alpha)=>side<0?`rgba(141,235,235,${alpha})`:`rgba(255,204,137,${alpha})`

export function paper(c,r,t,{w,h,interior,orbit,point,still}){
  const d=r.quay?.d,mask=d?.lensMask||0,phase=d?.phase||''
  const active=phase==='lens',mapped=phase==='map'||phase==='reveal'
  const aim=Number.isFinite(d?.aim)?d.aim:0,goal=Number.isFinite(d?.goal)?d.goal:0
  const fit=1-clamp(Math.abs(aim-goal)/1.2)
  const cinematic=r.cinematic?.kind==='glass'?clamp(r.cinematic.u||0):0
  c.save();c.lineJoin='round';c.lineCap='round'
  const positions=interior?innerWindows:sideWindows
  for(let i=0;i<positions.length;i++){
    const x=positions[i],side=Math.sign(x),z=interior?-3.25:1.58+(i%2)*.12
    const bit=side<0?1:2,lit=!!(mask&bit),answer=active&&(d.lensSide<0?-1:1)===side
    const echo=mask&&!lit?.14*(.5+.5*Math.sin(t*1.07+i*.8)):0
    let open=lit?.85+.1*Math.sin(t*.95-i*.47):answer?.2+.58*fit+.18*(d.lock||0):echo
    if(mapped)open=1
    open=Math.max(open,cinematic*.98)
    const width=interior?.62:.73,height=interior?.96:1.17
    const bl=point(x-width*.5,z,0),br=point(x+width*.5,z,0)
    const tl=point(x-width*.5,z,height),tr=point(x+width*.5,z,height)
    const midX=(bl.x+br.x+tl.x+tr.x)*.25,midY=(bl.y+br.y+tl.y+tr.y)*.25
    const px=Math.abs(br.x-bl.x),py=((bl.y+br.y)-(tl.y+tr.y))*.5
    if(!Number.isFinite(midX+midY+px+py)||midX<-100||midX>w+100)continue
    const frame='#61434b',wood=side<0?'#416c7a':'#9a594d'
    c.fillStyle='#2a3041a6';c.beginPath();c.ellipse(midX,bl.y+3,px*.72,Math.max(2,py*.08),0,0,Math.PI*2);c.fill()
    // A recessed glass opening sits inside a hand-cut wooden casing.
    c.beginPath();c.moveTo(bl.x,bl.y);c.lineTo(br.x,br.y);c.lineTo(tr.x,tr.y);c.lineTo(tl.x,tl.y);c.closePath()
    c.fillStyle=frame;c.fill()
    const inset=px*.08
    c.beginPath();c.moveTo(bl.x+inset,bl.y-py*.05);c.lineTo(br.x-inset,br.y-py*.05);c.lineTo(tr.x-inset,tr.y+py*.05);c.lineTo(tl.x+inset,tl.y+py*.05);c.closePath()
    c.fillStyle=lit||open>.25?side<0?'#83d8dc':'#f5bc79':side<0?'#395969':'#65434a';c.fill()
    c.globalAlpha=.18+.55*open
    const sheenY=midY+Math.sin(t*.82+i*.61)*py*.13
    c.beginPath();c.moveTo(midX-px*.3,sheenY+py*.22);c.lineTo(midX-px*.12,sheenY-py*.2);c.lineTo(midX+px*.18,sheenY-py*.24);c.lineTo(midX+px*.33,sheenY+py*.22);c.closePath()
    c.fillStyle=side<0?'#c8ffff':'#fff0bf';c.fill();c.globalAlpha=1
    // The hinged shutters open away from a lit pane; their edges catch the answer.
    const reach=px*.37*open
    const leftShift=-reach,rightShift=reach
    poly(c,wood,[tl.x,tl.y,midX-inset+leftShift,tl.y+py*.05,midX-inset+leftShift,bl.y-py*.05,bl.x,bl.y])
    poly(c,wood,[midX+inset+rightShift,tr.y+py*.05,tr.x,tr.y,br.x,br.y,midX+inset+rightShift,br.y-py*.05])
    c.globalAlpha=.36+.55*open
    stroke(c,'#e8ca92',Math.max(1,px*.022),tl.x+inset,tl.y+py*.08,tr.x-inset,tr.y+py*.08)
    stroke(c,'#e8ca92',Math.max(1,px*.022),bl.x+inset,bl.y-py*.08,br.x-inset,br.y-py*.08)
    c.globalAlpha=1
    // A single thin reflection carries the first mirror's answer across the block.
    if(open>.03){
      const source=point(side<0?-3.28:3.28,.44,.84),toX=midX,toY=midY+py*.12
      c.globalAlpha=.07+.32*open
      stroke(c,col(side,1),Math.max(.8,px*.012),source.x,source.y,toX,toY)
      const u=(t*.22+i*.17)%1,lx=source.x+(toX-source.x)*u,ly=source.y+(toY-source.y)*u
      c.fillStyle=side<0?'#cbffff':'#ffebbd';c.beginPath();c.ellipse(lx,ly,Math.max(1,px*.025),Math.max(1,px*.018),0,0,Math.PI*2);c.fill()
      c.globalAlpha=1
    }
    if(interior&&mapped){
      // The room returns three small window-coloured marks along its sill.
      for(let j=-1;j<=1;j++){
        const xx=midX+j*px*.18,yy=bl.y-py*.11
        c.beginPath();c.moveTo(xx,yy-px*.045);c.lineTo(xx+px*.037,yy);c.lineTo(xx,yy+px*.045);c.lineTo(xx-px*.037,yy);c.closePath()
        c.fillStyle=j===0?'#fff0bc':side<0?'#a4f4ed':'#ffd08a';c.fill()
      }
    }
  }
  const found=r.found||0,effect=r.effect
  const event=(bit,zone)=>effect?.bit===bit&&effect.zone===zone?Math.exp(-Math.max(0,effect.age||0)*.92):0
  const dawnEvent=event(1,'globe'),watchEvent=event(2,'inside'),kitchenEvent=event(4,'globe')
  if(!interior&&(found&1)){
    const p=point(-4.14,-.81,.06),u=p.unit||24
    const y=p.y
    c.fillStyle='#37263b83';c.beginPath();c.ellipse(p.x,y+u*.1,u*.32,u*.11,0,0,Math.PI*2);c.fill()
    poly(c,'#704750',[p.x-u*.3,y,p.x-u*.27,y-u*.3,p.x,y-u*.43,p.x+u*.27,y-u*.3,p.x+u*.3,y,p.x+u*.22,y+u*.08,p.x-u*.22,y+u*.08])
    poly(c,'#d0a56f',[p.x-u*.25,y-u*.02,p.x-u*.22,y-u*.27,p.x,y-u*.36,p.x+u*.22,y-u*.27,p.x+u*.25,y-u*.02])
    c.fillStyle=`rgba(139,231,231,${.32+.44*dawnEvent})`
    c.beginPath();c.moveTo(p.x-u*.17,y-u*.04);c.lineTo(p.x-u*.14,y-u*.24);c.lineTo(p.x,y-u*.31);c.lineTo(p.x+u*.14,y-u*.24);c.lineTo(p.x+u*.17,y-u*.04);c.closePath();c.fill()
    const lift=dawnEvent*u*.16,shine=p.y-u*.21-lift
    poly(c,'#fff0bb',[p.x-u*.075,shine,p.x,shine-u*.13,p.x+u*.075,shine,p.x,shine+u*.12])
    c.globalAlpha=.28+.62*dawnEvent
    stroke(c,'#ffe2a1',Math.max(1,u*.024),p.x-u*.12,y-u*.31,p.x,y-u*.42,p.x+u*.12,y-u*.31)
    c.globalAlpha=1
    // A small amber fold appears in the nearest western answering pane.
    const win=point(-3.8,1.58,.72),dx=win.x-p.x,dy=win.y-p.y
    c.globalAlpha=.06+.22*dawnEvent
    stroke(c,'#ffd994',Math.max(.8,u*.01),p.x-u*.05,p.y-u*.34,p.x+dx*.48,p.y+dy*.48,win.x,win.y)
    c.globalAlpha=1
  }
  if(interior&&(found&2)){
    const clock=point(4.58,-3.52,2.18),node=point(3.28,-1.51,.06),u=clock.unit||24
    const radius=Math.max(7,u*.38),windup=watchEvent
    c.fillStyle='#57434c';c.beginPath();c.ellipse(clock.x,clock.y,radius*1.13,radius*1.16,0,0,Math.PI*2);c.fill()
    c.fillStyle='#f4cf8f';c.beginPath();c.ellipse(clock.x,clock.y,radius,radius,0,0,Math.PI*2);c.fill()
    c.fillStyle='#456071';c.beginPath();c.ellipse(clock.x,clock.y,radius*.82,radius*.82,0,0,Math.PI*2);c.fill()
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,x=clock.x+Math.cos(a)*radius*.67,y=clock.y+Math.sin(a)*radius*.67
      c.fillStyle='#ffe9b7';c.beginPath();c.ellipse(x,y,Math.max(1,radius*.045),Math.max(1,radius*.045),0,0,Math.PI*2);c.fill()
    }
    const minute=t*(found&2?1+.6*windup:.04)-Math.PI/2,hour=t*(found&2?.12:.006)-Math.PI/2
    stroke(c,'#fff1c2',Math.max(1,radius*.055),clock.x,clock.y,clock.x+Math.cos(minute)*radius*.62,clock.y+Math.sin(minute)*radius*.62)
    stroke(c,'#ffd782',Math.max(1.5,radius*.09),clock.x,clock.y,clock.x+Math.cos(hour)*radius*.38,clock.y+Math.sin(hour)*radius*.38)
    c.globalAlpha=.12+.52*windup
    stroke(c,'#ffdf9a',Math.max(1,u*.018),node.x,node.y,clock.x,clock.y)
    const f=(t*.27)%1,mx=node.x+(clock.x-node.x)*f,my=node.y+(clock.y-node.y)*f
    c.fillStyle='#fff0bb';c.beginPath();c.ellipse(mx,my,Math.max(1,u*.045),Math.max(1,u*.035),0,0,Math.PI*2);c.fill()
    c.globalAlpha=1
  }
  if(!interior&&(found&4)){
    const source=point(15.48,-2.55,1.35),dest=point(5.8,-2.23+.45*Math.sin(1.728),2.25),u=source.unit||24,now=kitchenEvent
    const sw=Math.max(9,u*.28),sh=Math.max(16,u*.63)
    c.fillStyle='#61434b';c.fillRect(source.x-sw*.58,source.y-sh,sw*1.16,sh)
    c.fillStyle=`rgba(255,207,138,${.29+.63*now})`;c.fillRect(source.x-sw*.42,source.y-sh*.88,sw*.84,sh*.76)
    c.fillStyle='#66464c';c.fillRect(source.x-1,source.y-sh*.9,2,sh*.8)
    stroke(c,'#f5d393',Math.max(1,u*.018),source.x-sw*.48,source.y-sh,source.x+sw*.48,source.y-sh)
    // A reflected line leaves the terrace window, then finds one pane in the distant home.
    const bendX=(source.x+dest.x)*.5,bendY=Math.min(source.y,dest.y)-u*(.72+.18*now)
    c.globalAlpha=.07+.26*now
    stroke(c,'#ffe5ad',Math.max(1,u*.025),source.x,source.y,bendX,bendY,dest.x,dest.y)
    const f=now>0?Math.min(.98,now*.95):.5,lightX=source.x+(bendX-source.x)*Math.min(1,f*2),lightY=source.y+(bendY-source.y)*Math.min(1,f*2)
    c.fillStyle='#fff3c4';c.beginPath();c.ellipse(lightX,lightY,Math.max(1,u*.07),Math.max(1,u*.045),0,0,Math.PI*2);c.fill()
    c.globalAlpha=1
    const frameU=Math.max(14,dest.unit||u*.8),hw=frameU*.28,hh=frameU*.45
    poly(c,'#69434b',[dest.x-hw*1.3,dest.y,dest.x-hw,dest.y-hh,dest.x,dest.y-hh*1.45,dest.x+hw,dest.y-hh,dest.x+hw*1.3,dest.y])
    poly(c,'#ffe2a0',[dest.x-hw,dest.y-hh*.08,dest.x-hw*.82,dest.y-hh,dest.x+hw*.82,dest.y-hh,dest.x+hw,dest.y-hh*.08])
    poly(c,`rgba(255,195,108,${.32+.56*now})`,[dest.x-hw*.72,dest.y-hh*.17,dest.x-hw*.58,dest.y-hh*.87,dest.x+hw*.58,dest.y-hh*.87,dest.x+hw*.72,dest.y-hh*.17])
    stroke(c,'#fff0be',Math.max(1,frameU*.025),dest.x,dest.y-hh*.82,dest.x,dest.y-hh*.18)
  }
  c.restore()
}

function stroke(c,color,width,...points){
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function poly(c,color,points){
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
