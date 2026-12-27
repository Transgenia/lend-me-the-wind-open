// Original cut-paper jacaranda details shared by the prologue and the walkable world.
export function jacarandaPaper(c, tools={}) {
  const use=(name,...args)=>{if(typeof tools[name]==='function')return tools[name](...args)}
  const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2
  const wood='#533746',darkWood='#3b2c3b'
  const petals=['#63407e','#7a4b98','#915aaa','#ac6fbe','#ca87d3','#e1a0de']
  function blossom(x,y,k,t=0,phase=0,light=1){
    use('begin',x,y,k,.04*sin(t*.5+phase))
    const count=5+(phase%2)
    for(let j=0;j<count;j++){
      const a=j*TAU/count+t*.025+phase*.71
      const d=10+2*sin(j*2.2+phase)
      const col=petals[(j+phase)%petals.length]
      use('oval',col,d*cos(a),d*sin(a),5.8,3.15,a)
      if(light&&j%2===0)use('oval','#f3c4ecaf',(d+1.8)*cos(a),(d+1.8)*sin(a),2.2,.9,a)
    }
    use('oval',light?'#ffd38b':'#e0aa6b',0,0,2.8,2.4)
    use('end')
  }
  function tree(x,y,k,t=0,phase=0,wind=0){
    use('begin',x,y,k,.012*sin(t*.7+phase))
    // A low, soft shadow and splayed roots keep the trunk planted on the page.
    use('oval','#21192d42',0,3,70,11)
    use('cut','#503444',-13,4,-8,-19,-12,-44,-8,-70,-13,-94,-5,-112,3,-106,8,-78,4,-51,13,-22,18,3,8,4,4,-12,0,-31,-4,-9,-4,4)
    use('line','#795064',3,-6,-9,-21,-1,-34,0)
    use('line','#795064',2.2,6,-12,21,-2,38,1)
    // Main boughs bend out before they fork upward.
    const branch=[
      [-4,-32,-24,-47,-34,-69,-43,-78],[-23,-47,-17,-66,-22,-82],
      [1,-40,23,-53,35,-73,44,-80],[24,-54,20,-72,27,-91],
      [-5,-60,-8,-80,-5,-99,-13,-109],[4,-62,7,-83,3,-101,13,-112],
      [-2,-79,-24,-88,-31,-103],[5,-75,28,-84,37,-101]
    ]
    for(let j=0;j<branch.length;j++){
      const p=branch[j],s=j<4?3.15:2.25,sw=wind*sin(t*.65+phase+j)*1.5
      use('line',j%2?darkWood:wood,s,p[0],p[1],p[2]+sw*.35,p[3],p[4]+sw*.7,p[5],p[6]+sw,p[7])
    }
    // Loose sprays follow the branches. Open gaps leave the painted sky visible.
    const clusters=[[-43,-79,1],[-22,-86,0],[-5,-107,1],[14,-109,0],[35,-102,1],[45,-79,0],[-31,-60,1],[28,-70,0],[-7,-82,1],[9,-91,0]]
    for(let j=0;j<clusters.length;j++){
      const [cx,cy,bloom]=clusters[j],sway=wind*sin(t*.75+phase+j*.8)
      const bx=cx+sway*2.7,by=cy+sin(t*.37+j*1.9)*1.5
      // Fine twigs and lance-shaped leaves anchor the blossom groups to wood.
      use('line','#5f4252',1.15,cx*.34,cy*.3,bx-7,by+8,bx,by+2)
      if(j%3===0){
        use('cut','#567954',bx-1,by+5,bx-13,by-2,bx-4,by+8,bx+2,by+10)
        use('cut','#769361',bx+1,by+7,bx+13,by+1,bx+5,by+11,bx,by+12)
      }
      blossom(bx,by,1,t,phase+j,bloom)
      if(j%2===0)blossom(bx+11,by+8, .66,t,phase+j+9,1)
    }
    // A few falling petals drift past the outer branches, not across the centre path.
    for(let j=0;j<7;j++){
      const u=(t*.052+j*.167+phase*.11)%1
      const side=j%2?1:-1
      const px=side*(28+j*4)+wind*8*sin(t+j)
      const py=-65+u*70+4*sin(t*1.4+j*2)
      petalShape(px,py,.42+.11*(j%3),t*.55+j)
    }
    use('end')
  }
  function petalShape(x,y,k,angle=0,color='#c781ce'){
    use('begin',x,y,k,angle)
    use('cut',color,-8,0,-3,-4,1,-5,8,-2,4,3,-2,5)
    use('line','#f1c3e5',.75,-5,-.4,1,-2.4,6,-1)
    use('end')
  }
  function flowerBed(x,y,k,t=0,phase=0,wide=1){
    use('begin',x,y,k)
    use('oval','#29233a4d',0,4,87*wide,11)
    use('cut','#62424f',-80,2,-59,-5,48,-4,83,1,70,9,-68,10)
    use('cut','#315b4b',-73,-2,-49,-10,48,-9,74,-1,0,3)
    use('line','#d3987a',1.5,-77,4,72,5)
    for(let j=0;j<15;j++){
      const u=j/14,px=(u-.5)*136*wide,lean=sin(t*.8+j*1.7+phase)*2
      const h=17+8*((j*7)%4)/3
      use('line',j%3?'#3b714f':'#548055',1.7,px,1,px+lean*.4,-h*.55,px+lean,-h)
      // violet and lilac flowers alternate as small sprays rather than red dots
      for(let p=0;p<3;p++){
        const a=p*TAU/3+j*.41,cx=px+lean+cos(a)*4.7,cy=-h+sin(a)*2.8
        use('oval',petals[(j+p+phase)%petals.length],cx,cy,3.8,2.2,a)
        if((j+p)%3===0)use('oval','#f1c5e8',cx+1,cy-1,1.2,.8)
      }
      use('oval','#f1ca8f',px+lean,-h,2.1,1.7)
    }
    use('end')
  }
  function petalCurrent(x,y,range,k,t,wind=1,phase=0,density=1){
    const count=Math.max(1,Math.round(22*density))
    for(let j=0;j<count;j++){
      const q=(j/count+t*.045*wind+phase*.137)%1
      const sway=sin(t*.87+j*1.93+phase)*k*11
      const px=x+wind*q*range+sway
      const py=y+k*(34*q+7*sin(q*PI))+sin(t*1.1+j)*k*6
      const scale=k*(.55+.45*sin(q*PI))*(j%4===0?1.4:1)
      petalShape(px,py,scale,.33*sin(t+j*1.4),j%3?'#c985d0':'#e6a0dc')
    }
  }
  function reflection(x,y,k,t,wind=1,width=100){
    for(let j=0;j<12;j++){
      const u=j/11,yy=y+k*(u*52+4*sin(t*.55+j*.6))
      const drift=wind*sin(t*.4+j)*k*11
      const len=k*(8+17*(1-u))*(.72+.28*sin(t+j))
      use('line',j%3?'#c489d477':'#efb6df91',1.1+u*.6,x+drift-len,yy,x+drift+len*.45,yy+sin(t+j)*1.2,x+drift+len,yy)
      if(j%3===1)use('oval','#f5d4ed93',x+drift+len*.4,yy-2,2.1,1)
    }
  }
  return {tree,blossom,flowerBed,petal:petalShape,petalCurrent,reflection}
}
