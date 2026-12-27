import {forwardKnee} from './stance.js'
import {idlePose} from './idle-poses.js'

const {sin,cos,min,max}=Math
const clamp=x=>max(0,min(1,x))
const mix=(a,b,u)=>a+(b-a)*u
const cream='#fff4cb',gold='#ffc765',rust='#c85239',ink='#281f37',wood='#653044'

// Shared across the courtyard and every port. Time comes from each scene,
// including its own pause, steady setting and cinematic cues.
export function paperChild(c,{begin,end,line,oval,cut,fan},time){
  return function child(x,y,k,nico=false,dir=1,walk=0,reach=null,rise=0,pose=null){
    const t=time()
    begin(x,y,k)
    c.scale(dir,1)
    const suit=nico?'#da4b2b':'#096172',skin='#dd8656',hair='#321d2b'
    const bend=clamp(pose?.duck||0)
    const seat=clamp(pose?.seated||0)
    const motion=idlePose(pose?.idle,nico?'nico':'lia',seat,!!pose?.fan,pose?.still?null:pose?.deck)
    const hipX=-7*bend*(1-seat)+59*(motion?.shift||0)
    const hipY=mix(29+rise-11*bend-sin(t*3+(nico?1:0))+.9*Math.abs(walk),8,seat)-57*(motion?.sink||0)
    const leap=pose?.leap
    const torsoAngle=.35*bend+(pose?.lean||0)+.057*seat-(motion?.tilt||0)
    let touch=null
    if((!leap||leap.lift<.08)&&seat<1)oval('#160d295c',0,1,25*(1-seat),5*(1-seat))
    for(const side of [-1,1]){
      const front=leap?.leg===side
      const step=side>0?motion?.near:motion?.far
      const sway=seat*sin(t*(nico?1.57:1.29)+side*(nico?1.21:.54))
      let foot=mix(side*(6+walk*(7-4*bend))+(leap?(front?6:-10)*leap.crest-3*leap.stretch:0),
        13+side*3,seat)+.61*sway+56*(step?.[0]||0)+22*(step?.[3]||0)
      let lift=mix(min(0,side*walk*(6-3*bend))-(leap?(front?11:6)*leap.crest+(front?1:5)*leap.stretch:0),
        20-side,seat)-.47*sway-55*(step?.[1]||0)
      const contact=pose?.pierFeet?.[side<0?0:1]
      if(contact){foot=contact[0];lift=contact[1]}
      const hip={x:hipX+side*(5-3*seat),y:hipY,z:0},ankle={x:foot,y:6-lift+rise*.65*(1-seat),z:0}
      // A sideways swing adds screen distance to the profile. Ease the
      // foot back inside the physical reach before solving the knee.
      if(motion?.weight){
        const dx=ankle.x-hip.x,dy=ankle.y-hip.y,d=Math.hypot(dx,dy)
        if(d>23.6){
          const reach=24.75-1.15*Math.exp((23.6-d)/1.15)
          const pull=(1-Math.max(0,1-1.5*motion.weight)**2)*(d-reach)/d
          ankle.x-=dx*pull;foot=ankle.x
          ankle.y-=dy*pull;lift+=dy*pull
        }
      }
      const knee=forwardKnee(hip,ankle,0,bend,{},12.8,12.1)
      if(side<0&&motion?.contact){
        // Convert the moving leg contact into the torso's drawing frame.
        const [part,dx,dy]=motion.contact
        const joint=part==='knee'?knee:ankle
        const px=joint.x+56*dx-hipX,py=hipY-joint.y-55*dy
        touch=[px*cos(torsoAngle)+py*sin(torsoAngle),py*cos(torsoAngle)-px*sin(torsoAngle)-29]
      }
      line('#173649',10,hip.x,-hip.y,knee.x,-knee.y,ankle.x,-ankle.y)
      const pivot=foot+8-8*seat-4*min(1,5*Math.abs(step?.[2]||0))
      begin(pivot,lift,1,rise*.068+(leap?.crest||0)*(front?-.08:.49)+.136*seat-.042*sway-(step?.[2]||0))
      c.translate(-pivot,-lift)
      oval(wood,foot+2,-4+lift,8,4)
      line('#b35d47',1.8,foot-4,-1+lift,foot+8,-1+lift);end()
    }
    const stone=motion?.rock
    if(stone?.[3]){
      begin(5+stone[0]*68,-stone[1]*68,stone[3],-stone[2])
      cut('#9c6c58',-4,1,-2,-2,2,-2,4,1,2,2,-3,2)
      line('#ffd19d',1,-2,-1,1,-1);end()
    }
    c.translate(hipX,-hipY)
    c.rotate(torsoAngle)
    c.translate(0,29)
    const raised=pose?.catching||0
    const left=motion?.left,right=motion?.right,paper=motion?.paper
    const turn=paper?.turn||0
    const headAngle=-.22*bend-(pose?.glance||0)-(motion?.nod||0)+.57*(motion?.roll||0)
    const headX=5*(motion?.twist||0)
    // The paper cast has slightly taller heads and shorter legs than the
    // sculpted cast. Map hands through the shoulder, not the canvas origin.
    const handY=y=>y>.778?-49-(y-.778)*85:-29-(y-.47)*65
    let fingerX=mix(mix(11-walk*11+12*(leap?.swing||0),31,raised),15,seat)
    let fingerY=mix(-29-49*raised-18*(leap?.swing||0),-35,seat)
    let elbowX=11+11*raised,elbowY=-39-17*raised
    if(left){
      const amount=left[3]
      const x=touch?.[0]??paper?.left?.[0]??71*left[0]-16*(left[2]+.13)
      const y=touch?.[1]??paper?.left?.[1]??handY(left[1])
      const angle=motion.face?headAngle:0
      fingerX=mix(fingerX,x*cos(angle)-(y+76)*sin(angle)+(motion.face?headX:0),amount)
      fingerY=mix(fingerY,x*sin(angle)+(y+76)*cos(angle)-76,amount)
      const outward=x<0?-1:1
      elbowX=mix(elbowX,(fingerX+6)*.5+outward*max(-9,min(14,-49-fingerY)),amount)
      elbowY=mix(elbowY,(fingerY-49)*.5+6,amount)
    }
    line(suit,10,6,-49,elbowX,elbowY,fingerX,fingerY)
    oval(skin,fingerX,fingerY,5)
    cut(suit,-11,-57,12,-57,18,-23,-19,-23)
    cut(nico?'#ff8e46':gold,-9,-56,8,-57,12,-31,-6,-33)
    cut('#923a36',-9,-56,-5,-42,-28,-46+sin(t*5)*3)
    c.save()
    c.translate(headX,-76)
    c.rotate(headAngle)
    c.translate(0,76)
    oval(hair,-2,-76,25,26)
    if(!nico){
      oval(hair,-23,-87,12)
      for(let i=0;i<4;i++)oval(hair,-23-3*sin(t*3+i/2),-74+i*10,8-i,8)
      oval(rust,-26,-42,7,3)
    }
    oval(skin,3,-73,21,19)
    oval('#f7ae68',16-9*turn,-72,8,13)
    oval(skin,-15-3*turn,-71,6)
    // A little warm cheek light softens the cut-paper face without hiding its expression.
    oval('#ef987164',-5,-66,5.5,3)
    oval('#ffe0a537',5,-82,12,7,-.24)
    oval(hair,1,-91,24,10,-.26)
    oval(hair,-11,-85,8,15,.66)
    if(nico)oval(hair,12,-98,13,4,-.7)
    oval('#c55246',3-12*turn,-66,5,3)
    const blink=sin(t*2.1+(nico?1:0))>.99?1:motion?.close||0
    const glance=mix(4*(motion?.yaw||0),-4,turn)
    oval(ink,10+glance,-73,2.7,4-3.4*blink)
    if(blink<.6)oval(cream,11+glance,-74,1)
    if(turn){
      oval(ink,-6,-73,2.7*turn,(4-3.4*blink)*turn)
      if(blink<.6)oval(cream,-5,-74,turn)
    }
    if(motion?.mouth)oval(wood,16,-63,3.1,1.2+4*motion.mouth)
    else if(pose?.talk)oval(wood,16,-63,3.1,1.2+pose.talk*(1.21+.95*sin(t*19)))
    else line(wood,1.5,13-16*turn,-64,16-16*turn,-63,19-16*turn,-65)
    c.restore()
    function foreground(){
      if(!left)return
      // The free hand can cover the mouth or catch the petal in front
      // of the fan. Crossfade as it passes in front of the shoulder.
      c.save();c.globalAlpha*=left[3]
      line(suit,9,6,-49,elbowX,elbowY)
      line(skin,7,elbowX,elbowY,fingerX,fingerY)
      if(paper?.point)line('#ffb66d',3,fingerX,fingerY,fingerX+paper.point[0],fingerY+paper.point[1])
      oval('#ffb66d',fingerX,fingerY,5.3,4.9,-left[4]);c.restore()
    }
    if(!pose?.fan)foreground()
    let [hx,hy]=reach||[-9+10*walk,-31]
    if(seat){
      hx=mix(hx,reach?max(9,hx):12,seat)
      hy=mix(hy,min(-34,hy),seat)
    }
    if(right){
      const holdFan=!!pose?.fan,project=holdFan?null:paper?.right
      const x=(holdFan?83:71)*right[0]+13*(right[2]-.13)
      const y=handY(right[1])
      hx=mix(hx,project?project[0]:holdFan?max(21,x):x,right[3])
      hy=mix(hy,project?project[1]:holdFan?max(-43,y):y,right[3])
    }
    const ry=right?mix(-37,(hy-49)*.5+8,right[3]):-37
    const rx=(hx-10)*.5-(right&&paper?.right&&!pose?.fan?9*right[3]:0)
    line(suit,11,-9,-49,rx,ry,hx,hy)
    line(nico?'#ffbd7549':'#b7e7d64d',1.6,-5,-52,2+rx*(right?.[3]||0),ry-3,hx-2,hy-2)
    if(nico&&pose?.fan)fan(hx,hy,pose.size||.61,(pose.tilt??(.99+.12*sin(t*2.25)))-(motion?.fan||0)+.15*(right?.[3]||0))
    oval('#ffb66d',hx,hy,6)
    oval('#ffe2ad73',hx-1,hy-1,2.2,1.4)
    if(pose?.fan)foreground()
    const petal=motion?.petal
    if(petal?.[3]){
      begin(petal[0]*71,handY(petal[1]),petal[3],-petal[2])
      oval('#ee85ac',0,0,5,2.3,-.13);line('#ffdc83',1.1,-4,0,1,0);end()
    }
    const gnat=motion?.gnat
    if(gnat?.[3]){
      begin(19+74*(gnat[0]-.213),-43-75*(gnat[1]-.637),gnat[3])
      oval(cream,-1.2,-1.7,1,2.3,-.41-.47*gnat[4])
      oval(cream,.9,-1.8,.8,1.9,.5+.42*gnat[4])
      oval('#3e2842',0,0,2,.9,.34);end()
    }
    if(motion?.mote?.[3])oval('#ffefb6',paper.mote[0],paper.mote[1],1.61*motion.mote[3])
    end()
  }
}
