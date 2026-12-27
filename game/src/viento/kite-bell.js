import {T,group,shape,box,blob,stone,link,tri,stroke,halo,disc,flat,ring,arch,house,fiesta,lantern,kite,fix,wood,clay,honey,ivory,jade,petal,sun,gold,ice,rose,sin,cos,PI,tau} from './craft.js'

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
function bronzeBell(parent){
  const profile=[[0,0],[.11,-.03],[.15,-.14],[.256,-.19],[.293,-.35],[.314,-.58],[.408,-.71],[.408,-.76],[.344,-.73],[.237,-.4],[0,-.39]]
  shape(parent,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20),0xde872c)
  for(const [y,r] of [[-.23,.268],[-.55,.31],[-.694,.397]])flat(parent,honey,0,y,0,r,.021,20)
  blob(parent,wood,0,-.81,0,.09,.1,.09)
  return parent
}

function birdGeometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
    -.17,0,0,-.055,.078,0,0,.012,.024,
    0,.012,.024,.055,.078,0,.17,0,0,
    -.052,.005,.01,0,-.075,.025,.052,.005,.01
  ],3))
  g.setIndex([0,1,2,3,4,5,6,7,8]);g.computeVertexNormals();return g
}
function birdFlock(parent,count,compact=false){
  const material=new T.MeshStandardMaterial({color:0xffe0a0,emissive:0xef9d50,emissiveIntensity:.23,roughness:.72,side:T.DoubleSide})
  const flock=new T.InstancedMesh(birdGeometry(),material,count)
  flock.name='BandadaBronce';flock.frustumCulled=false;flock.visible=false;parent.add(flock)
  const dummy=new T.Object3D()
  return {flock,update(s,t,progress,starts,ends){
    flock.visible=progress>0||!!s.done
    if(!flock.visible)return
    for(let j=0;j<count;j++){
      const a=progress,from=starts[j],to=ends[j]
      const flutter=.045*sin(t*7+j*2.7)*(a>.12?1:0)
      dummy.position.set(from[0]+(to[0]-from[0])*a+flutter,
        from[1]+(to[1]-from[1])*a+.13*sin(t*2.3+j*1.8)*a,
        from[2]+(to[2]-from[2])*a)
      dummy.rotation.set(.14*sin(t*4+j),Math.atan2(to[0]-from[0],to[2]-from[2]),flutter*2)
      const scale=(compact?.84:1.25)*(1+.08*sin(t*5+j))
      dummy.scale.setScalar(scale);dummy.updateMatrix();flock.setMatrixAt(j,dummy.matrix)
    }
    flock.instanceMatrix.needsUpdate=true
  }}
}
function progressOf(s,t,remember){
  if(!s.done){remember.start=null;return 0}
  if(remember.start===null)remember.start=t
  const linger=Number.isFinite(s.linger)?Math.max(0,s.linger):0
  const impulse=Math.max(0,1-clamp(s.hit||0))
  return smooth((t-remember.start+impulse*.65+linger*.4)/1.45)
}

function kiteTown(parent,compact=false){
  const town=group(parent,0,0,-3.25)
  const wall=compact?0xd59d68:0xe6af70
  const width=compact?.8:1.03
  for(const [x,z,w,h,c] of [
    [-2.58,-.28,width,1.27,wall],[-1.34,.03,width*.82,1.04,0x27918e],
    [1.32,.04,width*.82,1.04,0x2c8d88],[2.58,-.26,width,1.27,0xd77c59]
  ])fix(house(town,x,.04,z,w,h,c,x<0?.06:-.06))
  fix(arch(town,0,.09,0,5.38,2.94,ivory))
  for(const x of [-2.82,2.82]){
    const light=group(town);lantern(light,x,.19,.02,compact?.72:.87);fix(light)
    box(town,wood,x,.55,.11,.38,.52,.38)
  }
  const bunting=group(town);fiesta(bunting,[-2.7,3.13,.08],[2.7,3.13,.08],.16,compact?9:15);fix(bunting)
  // Small wind vanes on the roof keep the town lively between sails.
  const vanes=[]
  for(const [x,z,c] of [[-2.58,-.28,clay],[2.58,-.26,jade]]){
    const v=group(town,x,1.64,z)
    link(v,wood,[0,0,0],[0,.43,0],.025,.018)
    tri(v,c,0,.44,.01,-.31,.23,.01,0,.22,.035)
    tri(v,honey,0,.44,.01,.31,.23,.01,0,.22,.035)
    vanes.push(v)
  }
  return vanes
}

function squareKites(parent,update,compact){
  kiteTown(parent,compact)
  const mast=group(parent,0,0,-3.66)
  box(mast,wood,0,1.08,0,.27,2.16,.3)
  box(mast,honey,0,2.12,.02,.7,.12,.37)
  for(const x of [-.42,.42])link(mast,wood,[x,2.06,0],[0,2.42,0],.035)
  fix(mast)
  const colors=[clay,jade,petal,0xf2a34d,0x66afa2,0xe77165,0xa58bdc]
  const count=compact?5:7
  const fliers=[],starts=[],ends=[]
  for(let j=0;j<count;j++){
    const side=j-(count-1)/2
    const color=colors[j%colors.length]
    const {g,tail}=kite(parent,side*.48,2.36,-3.05,.46+(j%3)*.045,color)
    g.visible=false;fliers.push({g,tail,side})
    starts.push([side*.55,2.35,-3.04])
    ends.push([side*.79,4.28+1.02*(1-Math.abs(side)/((count-1)/2||1)),-3.22])
  }
  const threads=stroke(parent,honey,Array.from({length:25},(_,j)=>{
    const x=-2.7+j*5.4/24;return [x,3.18+.18*cos(x*1.3),-3.25]
  }),.014)
  threads.visible=false
  const haloRing=ring(parent,0xffd786,0,4.06,-3.28,1.55,.018,compact?28:44)
  haloRing.visible=false
  const icon=group(parent,0,4.08,-3.29)
  tri(icon,clay,0,.31,0,-.25,0,0,0,-.28,.03)
  tri(icon,ivory,0,.31,0,.25,0,0,0,-.28,.03)
  tri(icon,honey,-.25,0,0,0,-.28,.03,0,0,0)
  tri(icon,jade,.25,0,0,0,-.28,.03,0,0,0)
  link(icon,wood,[0,.31,.01],[0,-.3,.01],.018)
  fix(icon);icon.visible=false
  const state={start:null}
  update.push((s,t)=>{
    const p=progressOf(s,t,state)
    const active=p>0||!!s.done
    threads.visible=active;haloRing.visible=active;icon.visible=active
    if(active){
      haloRing.scale.setScalar(1+.035*sin(t*2.1));icon.rotation.y=.13*sin(t*1.35)
    }
    for(let j=0;j<fliers.length;j++){
      const {g,tail,side}=fliers[j],a=p
      g.visible=active
      g.position.set(starts[j][0]+(ends[j][0]-starts[j][0])*a,
        starts[j][1]+(ends[j][1]-starts[j][1])*a+.075*sin(t*3+j)*a,
        starts[j][2]+(ends[j][2]-starts[j][2])*a)
      g.rotation.set(0,.16*sin(t*1.2+j),side*.13*sin(t*2.2+j)*(1-a)+.12*a)
      tail.rotation.z=.13*sin(t*3+j)
    }
  })
}

function stainedWindow(parent,x,y,z,scale=1){
  const g=group(parent,x,y,z);g.scale.setScalar(scale)
  box(g,wood,0,0,0,.92,1.32,.11)
  arch(g,0,-.03,.064,.82,1.18,0xf1cf91)
  // Six saturated panes remain readable behind the copper tracery.
  const cols=[0x309a9c,0xc65366,0xf0a84b,0x6757a0,0x2d8b74,0xec7863]
  for(let j=0;j<6;j++){
    const a=j*PI/3
    const x0=.305*cos(a),y0=.305*sin(a)+.05
    const x1=.305*cos(a+PI/3),y1=.305*sin(a+PI/3)+.05
    tri(g,cols[j],0,.05,.072,x0,y0,.072,x1,y1,.072)
  }
  ring(g,honey,0,.05,.087,.34,.026,compactSegments(scale))
  for(let j=0;j<6;j++){
    const a=j*PI/3
    link(g,wood,[0,.05,.1],[.34*cos(a),.05+.34*sin(a),.1],.018)
  }
  disc(g,honey,0,.05,.112,.047,.032,.047,8)
  fix(g);return g
}
function compactSegments(scale){return scale<.8?20:32}
function bellTrellis(parent,compact){
  const tower=group(parent,0,0,-3.5)
  house(tower,0,.04,-.1,3.56,2.33,0x2b8885)
  // Tall three-arch belfry above the puzzle bells.
  for(const x of [-1.34,0,1.34]){
    box(tower,0x67434a,x,3.49,0,.27,2.02,.47)
    box(tower,0xe4b778,x,2.58,.25,.82,.13,.12)
    arch(tower,x,3.06,.26,1.02,1.73,0xe6c391)
    const b=group(tower,x,4.12,.34);b.scale.setScalar(compact?.54:.69);bronzeBell(b)
    box(tower,0x49313f,x,4.55,.22,1.1,.18,.53)
  }
  for(const x of [-2.02,2.02]){
    box(tower,0x9d604e,x,2.0,.05,.34,4.03,.6)
    for(const y of [1.05,2.13,3.2])box(tower,0xe2b77d,x,y,.37,.51,.2,.07)
    roofCap(tower,x,4.19,.04,.55,0xd65343)
  }
  roofCap(tower,0,5.19,.04,2.08,0xc94739)
  stainedWindow(tower,0,2.25,.353,compact?.92:1.1)
  for(const side of [-1,1]){
    link(tower,wood,[side*2.5,.07,-.2],[side*2.5,4.15,-.2],.045)
    lantern(tower,side*2.5,.13,.05,compact?.76:.97)
  }
  const bunting=group(tower);fiesta(bunting,[-2.15,4.73,.34],[2.15,4.73,.34],.12,compact?9:13);fix(bunting)
  fix(tower)
  return tower
}
function roofCap(parent,x,y,z,size,color){
  const g=group(parent,x,y,z)
  box(g,wood,0,.19,0,size,.37,size*.92)
  box(g,color,0,.43,0,size*1.18,.11,size)
  for(let j=0;j<Math.max(3,Math.round(size*4));j++){
    const a=(j/(Math.max(3,Math.round(size*4)))-.5)*size
    link(g,0x9d472f,[a,.5,-size*.49],[a,.5,size*.49],.021,.021,5)
  }
  return fix(g)
}
function squareBells(parent,update,compact){
  const tower=bellTrellis(parent,compact)
  const count=compact?11:17,flock=birdFlock(parent,count,compact)
  const canopy=halo(parent,0xffc576,5.2,0,4.2,-3.18,.21)
  canopy.visible=false
  const flight=stroke(parent,0xffd18b,Array.from({length:33},(_,j)=>{
    const x=-3.35+j*6.7/32,u=j/32
    return [x,5.02+1.02*sin(PI*u),-2.38]
  }),compact?.01:.017)
  flight.visible=false
  const starts=[],ends=[]
  for(let j=0;j<count;j++){
    const a=j*2.399
    starts.push([1.36*cos(a),3.1+.14*(j%4),-2.56+.24*sin(a)])
    const u=j/Math.max(1,count-1),x=-3.0+6*u
    ends.push([x*1.08,4.98+1.12*sin(PI*u),-2.32+.12*cos(a)])
  }
  const state={start:null}
  update.push((s,t)=>{
    const p=progressOf(s,t,state)
    flock.update(s,t,p,starts,ends)
    flight.visible=p>.06
    canopy.visible=p>.03
    if(canopy.visible)canopy.material.opacity=.21+.25*sin(t*3.7)*p
  })
}

export function kiteBellSquare(parent,i,update,compact=false){
  if(i===0)squareKites(parent,update,compact)
  else if(i===1)squareBells(parent,update,compact)
}

function streetKiteShop(globe,point,i,animate,compact){
  const p=point(globe,i,-3.25,-1.28),houseGroup=group(p)
  fix(house(houseGroup,0,.02,0,1.34,1.36,0xd8a468,.08))
  const awning=box(houseGroup,clay,0,1.06,.42,1.46,.21,.68)
  for(let k=0;k<6;k++)box(houseGroup,k%2?honey:ivory,-.59+k*.235,1.07,.77,.08,.18,.014)
  // A spool wheel and a bright diamond mark the kite-maker's door.
  const wheel=ring(houseGroup,wood,-.47,.67,.48,.19,.035,compact?14:22)
  link(houseGroup,honey,[-.47,.47,.48],[-.47,.87,.48],.024)
  const display=group(houseGroup,.25,1.66,.46)
  for(let k=0;k<3;k++){
    const {g,tail}=kite(display,(k-1)*.49,.19+.12*(k%2),.04,compact?.28:.36,[clay,jade,petal][k])
    const bob=(r,t)=>{g.rotation.z=.07*sin(1.7*t+k);tail.rotation.z=.17*sin(3*t+k)}
    animate.push(bob)
  }
  lantern(houseGroup,.51,.04,.42,.65)
  animate.push((r,t)=>{wheel.rotation.z=.35*sin(t*.8);awning.position.y=1.06+.018*sin(t*1.2)})
  if(!compact){
    const flags=point(globe,i,3.2,-1.44)
    fiesta(flags,[-2.1,1.72,.12],[2.1,1.72,.12],.24,12)
    fix(flags)
  }
}
function streetBellHouse(globe,point,i,animate,compact){
  const p=point(globe,i,3.22,-1.3),village=group(p)
  fix(house(village,0,.03,0,1.82,1.55,0x318c88))
  for(const side of [-1,1]){
    const x=side*.62
    stainedWindow(village,x,1.05,.73,compact?.51:.62)
    const clapper=group(village,x,.79,.81);clapper.scale.setScalar(compact?.38:.48);bronzeBell(clapper);fix(clapper)
    link(village,wood,[x,.78,.81],[x,1.51,.81],.025)
    animate.push((r,t)=>{clapper.rotation.z=(r.near?.id==='plaza'?0:.02*sin(t*1.1+side))})
  }
  roofCap(village,0,1.59,.04,2.0,0xc64f3e)
  const panes=[]
  for(const side of [-1,1]){
    const win=stainedWindow(village,side*1.25,.72,.48,compact?.36:.42)
    win.rotation.y=side*.18;panes.push(win)
    lantern(village,side*1.54,.05,.39,.68)
  }
  const birds=birdFlock(globe,compact?8:13,compact),start=[],end=[]
  for(let j=0;j<(compact?8:13);j++){
    const a=j*2.4
    start.push([1.7*cos(a),1.55+.2*(j%3),-4.1+.4*sin(a)])
    const u=j/Math.max(1,(compact?8:13)-1)
    end.push([-2.6+5.2*u,2.4+1.4*sin(PI*u),-4.4+.14*cos(a)])
  }
  animate.push((r,t)=>{
    const p=r.cleared?1:0
    birds.update(r,t,p,start,end)
    if(r.cleared)panes.forEach((w,k)=>{w.scale.setScalar((compact?.36:.42)*(1+.045*sin(t*3+k)))})
  })
}
function interiorKiteHall(hall,point,inside,compact){
  const wall=point(hall,0,0,-3.628,true),display=group(wall,0,1.83,-.08)
  box(display,0x724b53,0,0,0,4.8,2.42,.18)
  box(display,0x173f4a,0,0,.1,4.47,2.12,.065)
  for(let k=0;k<5;k++){
    const x=(k-2)*.78
    ring(display,k%2?jade:honey,x,0,.15,.18,.027,compact?12:20)
    const {g,tail}=kite(display,x,-.04,.19,compact?.28:.36,[clay,jade,petal,gold,rose][k])
    const line=link(display,ivory,[x,-.25,.19],[x-.03,-.79,.19],.008)
    inside.push((r,t)=>{g.rotation.z=.07*sin(t*1.4+k);tail.rotation.z=.1*sin(t*2+k);line.scale.y=.97+.03*sin(t+k)})
  }
  const spools=group(wall,-3.65,1.14,-.02)
  for(let j=0;j<3;j++){
    const x=j*.36
    ring(spools,wood,x,0,0,.13,.034,compact?10:16)
    link(spools,honey,x===0?[x,0,-.03]:[x,-.15,-.03],[x,.18,-.03],.018)
  }
  fix(spools)
}
function interiorBellHall(hall,point,inside,compact){
  const wall=point(hall,1,0,-3.729,true),panel=group(wall,0,1.815,.05)
  box(panel,0x64454f,0,0,0,4.65,2.55,.22)
  stainedWindow(panel,0,0,.14,compact?1.42:1.68)
  const chimes=[]
  for(let j=0;j<5;j++){
    const x=(j-2)*.6,b=group(panel,x,1.05,.25);b.scale.setScalar(compact?.26:.32);bronzeBell(b);fix(b);chimes.push(b)
    link(panel,wood,[x,1.36,.24],[x,1.97,.24],.016)
  }
  for(let j=0;j<4;j++){
    const pane=box(panel,[0x429a95,0xd45c6b,0xf0a64b,0x6f60a2][j],(j-1.5)*.85,-.73,.14,.54,.42,.05)
    pane.material.emissive=new T.Color([0x25645b,0x71343c,0x785220,0x39325f][j]);pane.material.emissiveIntensity=.11
  }
  inside.push((r,t)=>chimes.forEach((b,j)=>{b.rotation.z=(r.ring||0)*.18*sin(5*t+j)+.014*sin(t*1.25+j)}))
}

export function kiteBellWalk(globe,hall,i,point,animate,inside,compact=false){
  if(i===0)interiorKiteHall(hall,point,inside,compact)
  else if(i===1)interiorBellHall(hall,point,inside,compact)
  if(i===0)streetKiteShop(globe,point,i,animate,compact)
  else if(i===1)streetBellHouse(globe,point,i,animate,compact)
}
