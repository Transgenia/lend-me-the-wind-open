import {drawFind} from './collection.js'
import {firstBreeze} from './first-breeze.js'
import {paperSteps} from './pier-paper.js'
// Hand-cut paper renderer for the walkable side of the map.
// The player stays near the lower centre while each small paper world turns around them.
import {terrain} from './reel.js'
import {paperHelm} from './helm-frame.js'
import {paintTabby} from './tabby-paper.js'
import {paperNeighbour} from './residents-paper.js'
import {paperSkySignature} from './pencilled-sky.js'
import {leapPose} from '../stance.js'
import {heldByScene} from './keepsake-actions.js'
import {places} from './places-paper.js'
import {roomPaint} from './rooms.js'
import {paperStreets} from './paper-streets.js'
import {channel,halfStream,scoutPoint} from './roam.js'
import {tepicPaper} from './horizon-paper.js'
import {paperWeather,paperGround} from './idle-planets-paper.js'
import {jacarandaPaper} from './jacaranda-paper.js'
import {landingScene,pierStair} from './mooring.js'
import {paperRoll,paperSeat} from './seats.js'
export function paperWalk(c, tools = {}) {
  const PI = Math.PI, TAU = PI * 2
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const mix = (a, b, u) => a + (b - a) * u
  const sin = Math.sin, cos = Math.cos
  const call = (name, ...args) => {
    if (typeof tools[name] === 'function') return tools[name](...args)
  }
  const grove=jacarandaPaper(c,tools)
  const ink = '#281f37', deep = '#172442', cream = '#fff4cb', gold = '#ffc765'
  const rust = '#c85239', wood = '#653044', turquoise = '#128a8a', mint = '#93f6df'
  const planet = [
    {sky:['#08173e','#49478e','#fa8b66','#ffce7d'],land:'#765071',edge:'#d1744b',water:'#315b70',flower:'#e999cf'},
    {sky:['#0a163e','#215399','#cd669d','#ffc897'],land:'#69466c',edge:'#ca684b',water:'#247483',flower:'#ec9ac4'},
    {sky:['#051e40','#067189','#74dfc7','#ffdc92'],land:'#276975',edge:'#db9c5f',water:'#36c8c1',flower:'#a7edd0'},
    {sky:['#170f3a','#793964','#e76a64','#ffcd7d'],land:'#72446b',edge:'#d7794d',water:'#364e70',flower:'#e7a0cd'},
    {sky:['#24124f','#8356aa','#ff9699','#fff2ac'],land:'#5e4473',edge:'#8e62a0',water:'#326479',flower:'#e39be9'},
    {sky:['#2e1646','#a54161','#ff8b4c','#ffdf8a'],land:'#6d3d59',edge:'#c75a45',water:'#38526a',flower:'#e7a2d2'},
    {sky:['#153b6a','#5e92ab','#ffbf82','#fff5ce'],land:'#604046',edge:'#b4664c',water:'#315c6e',flower:'#e7a2d2'},
    {sky:['#102646','#245574','#83bcc4','#f4d5a0'],land:'#315367',edge:'#c18b62',water:'#3c91a0',flower:'#e7a8d6'},
    {sky:['#291c43','#63446d','#dc8e69','#ffe0a0'],land:'#665066',edge:'#c17c52',water:'#3a7180',flower:'#c785d0'}
  ]
  const worlds = [
    {name:'Amanecer', hills:['#34345c','#45406b','#605077'], props:'kites'},
    {name:'Tepic', hills:['#303a67','#4c4a74','#6d5574'], props:'bells'},
    {name:'Cisterns', hills:['#1b5267','#266777','#477c7b'], props:'water'},
    {name:'Memories', hills:['#3b3157','#584064','#77506c'], props:'boxes'},
    {name:'Jacarandas', hills:['#453663','#59416e','#79557b'], props:'garden'},
    {name:'Six O’Clock', hills:['#4a3158','#71415d','#92536b'], props:'lamp'},
    {name:'Our Doorstep', hills:['#33435e','#4f5971','#76596e'], props:'home'},
    {name:'Windows', hills:['#34475f','#486276','#76908b'], props:'lighthouse'},
    {name:'Rooftops', hills:['#46334d','#654253','#92604e'], props:'windmill'}
  ]
  let W = 0, H = 0, sceneT = 0

  function path(points) {
    c.beginPath(); c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.closePath()
  }
  function poly(color, points, stroke = null, sw = 1) {
    path(points); c.fillStyle = color; c.fill()
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = sw; c.stroke() }
  }
  function ellipse(color, x, y, rx, ry, angle = 0) {
    c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), angle, 0, TAU)
    c.fillStyle = color; c.fill()
  }
  function stroke(color, size, ...points) {
    c.beginPath(); c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.strokeStyle = color; c.lineWidth = size; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke()
  }
  function radial(x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color); g.addColorStop(1, color.replace(/([\da-f]{2})$/i, '00'))
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  function star(x, y, r, color = cream, points = 4) {
    c.beginPath()
    for (let i = 0; i < points * 2; i++) {
      const a = -PI / 2 + PI * i / points, rr = i % 2 ? r * .22 : r
      const px = x + cos(a) * rr, py = y + sin(a) * rr
      if (!i) c.moveTo(px, py); else c.lineTo(px, py)
    }
    c.closePath(); c.fillStyle = color; c.fill()
  }
  function ring(x, y, rx, ry, color, width = 2) {
    c.beginPath(); c.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, TAU)
    c.strokeStyle = color; c.lineWidth = width; c.stroke()
  }
  function hash(n) { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
  function drawSky(i, horizon, t) {
    const p = planet[i]
    const sky = c.createLinearGradient(0, 0, 0, horizon + 12)
    p.sky.forEach((v, n) => sky.addColorStop(n / 3, v))
    c.fillStyle = sky; c.fillRect(0, 0, W, H)
    // Soft watercolor haze and a small paper moon, kept below the top HUD.
    const sx = W * (.73 + .025 * sin(t * .08 + i)), sy = Math.max(142, H * .245)
    radial(sx, sy, Math.min(W, H) * .24, i === 2 ? '#7fe8d84c' : '#ffc56d59')
    ellipse('#ffe9b0', sx, sy, Math.min(W, H) * .032, Math.min(W, H) * .032)
    ellipse('#fff9dc', sx - 4, sy - 4, Math.min(W, H) * .024, Math.min(W, H) * .024)
    for (let n = 0; n < 92; n++) {
      const x = hash(n + i * 100) * W
      const y = 112 + hash(n * 3 + 29 + i * 71) * Math.max(30, horizon - 126)
      const tw = .55 + .45 * sin(t * (n % 3 ? .8 : 1.7) + n)
      if (n % 7 === 0) star(x, y, 2.4 * tw, n % 2 ? '#fff1c9' : '#c4e6ed', 4)
      else ellipse('#fff0d5b8', x, y, .7 + tw * .65, .8 + tw)
    }
    // Slow drifting scraps of cloud.
    for (let n = 0; n < 7; n++) {
      const x = ((n * .181 + t * .003 * (n % 2 ? 1 : -1) + 1.2) % 1.22 - .1) * W
      const y = H * (.39 + .04 * sin(n * 2.1))
      ellipse('#fff0d31b', x, y, 38 + n % 3 * 11, 8)
      ellipse('#fff2de29', x + 18, y - 4, 19, 7)
    }
  }
  function drawOuterWorld(r,t,pose){
    if(!pose?.landing||pose.outer<=.001)return
    c.save();c.globalAlpha=clamp(pose.outer,0,1)
    const radius=Math.min(W,H)*(.17+.86*(1-pose.outer)),x=W*.5+sin(t*.15+r.i)*W*.025,y=H*.48
    radial(x,y,radius*1.33,r.i===2?'#72e7d47a':'#ffb46a66')
    ellipse('#101735',x,y,radius*1.04,radius*.93)
    ellipse(planet[r.i].land,x,y,radius*.93,radius*.83)
    c.save();c.beginPath();c.ellipse(x,y,radius*.93,radius*.83,0,0,TAU);c.clip()
    ellipse(planet[r.i].edge,x-radius*.29,y-radius*.24,radius*.48,radius*.22,-.5)
    ellipse(planet[r.i].water,x+radius*.2,y+radius*.29,radius*.52,radius*.18,.24)
    for(let j=0;j<12;j++){
      const a=j*TAU/12+t*.013,px=x+cos(a)*radius*.57,py=y+sin(a)*radius*.45
      ellipse(planet[r.i].flower,px,py,radius*.08,radius*.035,a)
    }
    c.restore();ring(x,y,radius*.97,radius*.87,'#ffe8ae9c',Math.max(1,radius*.012))
    for(let j=0;j<7;j++)star(x+cos(j*TAU/7+t*.012)*radius*1.2,y+sin(j*TAU/7+t*.012)*radius*.99,2.4,'#fff1c9')
    c.restore()
  }
  function wrapX(x, center) {
    const circumference = TAU * 6
    let d = (x - center + circumference * .5) % circumference
    if (d < 0) d += circumference
    return d - circumference * .5
  }
  function project(r, wx, wz, wy = 0, interior = false, orbit = 0) {
    let dx = wx - r.x, dz = wz - r.z
    let drop=0
    if (!interior) {
      const arc = wrapX(wx, r.x)/6
      dx = 6 * sin(arc)
      // The globe curves down away from our feet. Do not subtract the curvature
      // from depth: that made streets rise at the edges like a bowl.
      drop = 6 * (1-cos(arc)) * (r.view===2?.205:.514)
    }
    // `paper.js` passes turn + .89 in the globe tangent lens. Navigation adds
    // another .29 there (its 1.18-radian tangent offset); the positive angle
    // is the camera basis paired with navigation.toLocal() for both zones.
    const a = orbit + (r.view === 3 ? .29 : 0)
    const side = dx * cos(a) - dz * sin(a)
    const depth = dx * sin(a) + dz * cos(a)
    const unit = clamp((interior?Math.min(W/10.8,H/9.7):Math.min(W/9.37,H/8.78))*[1,1.32,.75,1][r.view||0] / (1 - depth * .032), 16, 135)
    const floorH = interior ? .76 - .2 * wz : (typeof tools.floor === 'function' ? tools.floor(r.i, wx, wz) : 0)
    const groundY = H * (interior?.657:.604) + unit*(drop+depth*clamp((interior?.53:.419)+.39*(r.pitch||0),.243,.74)) - (floorH-r.y) * unit * .68
    return {x:W * .5 + side * unit, y:groundY - (wy || 0) * unit, scale:unit / 78, depth, unit, groundY}
  }
  function floorPoint(i, r, x, z, interior, orbit, lift = .018) {
    const wx = x
    const wz = interior ? z : z
    const p = project(r, wx, wz, lift, interior, orbit)
    return [p.x,p.y]
  }
  function drawRibbon(i, r, samples, width, color, orbit, interior = false, edge = '#70414b') {
    if (samples.length < 2) return
    const left=[],right=[]
    for (let j=0;j<samples.length;j++) {
      const [x,z]=samples[j], before=samples[Math.max(0,j-1)], after=samples[Math.min(samples.length-1,j+1)]
      const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz)||1
      const nx=-dz/length*width*.5,nz=dx/length*width*.5
      left.push(...floorPoint(i,r,x+nx,z+nz,interior,orbit,.028))
      right.push(...floorPoint(i,r,x-nx,z-nz,interior,orbit,.028))
    }
    const reversePairs=coords=>{
      const out=[]
      for(let j=coords.length-2;j>=0;j-=2)out.push(coords[j],coords[j+1])
      return out
    }
    const outline=[...left,...reversePairs(right)]
    poly(edge,outline)
    c.save(); c.globalAlpha=.91
    // draw the inner ribbon slightly inset from its hand-cut dark paper edge
    const l2=[],r2=[]
    for(let j=0;j<samples.length;j++) {
      const [x,z]=samples[j],before=samples[Math.max(0,j-1)],after=samples[Math.min(samples.length-1,j+1)]
      const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz)||1
      const nx=-dz/length*width*.41,nz=dx/length*width*.41
      l2.push(...floorPoint(i,r,x+nx,z+nz,interior,orbit,.034));r2.push(...floorPoint(i,r,x-nx,z-nz,interior,orbit,.034))
    }
    poly(color,[...l2,...reversePairs(r2)]); c.restore()
    // Short cross stitches keep the road visibly made from paper, not a UI line.
    for(let j=1;j<samples.length-1;j+=3) {
      const [x,z]=samples[j],before=samples[j-1],after=samples[j+1]
      const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz)||1
      const nx=-dz/length*width*.32,nz=dx/length*width*.32
      const a=floorPoint(i,r,x+nx,z+nz,interior,orbit,.042),b=floorPoint(i,r,x-nx,z-nz,interior,orbit,.042)
      stroke('#ffe2a68a',1.2,a[0],a[1],b[0],b[1])
    }
  }
  function streamBed(r,t,orbit){
    const pos=(x,v)=>floorPoint(4,r,x,channel(x)+v*halfStream(x),false,orbit,.049)
    const lower=[],upper=[],shimmer=[],highlight=[]
    for(let n=0;n<=110;n++){
      const x=r.x+(n-55)*.152
      lower.push(...pos(x,-1));upper.unshift(...pos(x,1))
      shimmer.push(...pos(x,.53+.148*sin(x*3-t*1.32)))
      highlight.push(...pos(x,-.71+.09*cos(x*6-t*1.23)))
    }
    const water=c.createLinearGradient(0,H*.45,0,H*.87)
    water.addColorStop(0,'#367b83');water.addColorStop(.42,'#235c70');water.addColorStop(1,'#183c57')
    poly(water,lower.concat(upper),'#e7ba83',2.1)
    // Long reflected bands break gently along the current's curve.
    stroke('#76c5c0a0',2.3,...shimmer);stroke('#e2d1a49a',1.5,...highlight)
    for(let n=0;n<8;n++){
      const x=r.x+(n-3.5)*1.23,phase=n*1.8+t*.34
      const [px,py]=pos(x,.05+.25*sin(phase))
      stroke(n%2?'#b5e0d97e':'#f1c99a95',1.15,px-7-2*n,py,px+8+2*n,py+sin(phase)*1.3)
      if(n%2===0){
        grove.reflection(px,py+.2,1.05,t,1,32)
        ellipse('#f4c6e378',px+sin(t+n)*5,py+6,2.6,1.15,.4*sin(t+n))
      }
    }
    for(let n=0;n<64;n++){
      const x=(n-32)*.263+(t*.277)%.263+Math.floor(r.x/.263)*.263
      const phase=n-Math.floor(t*.277/.263)+Math.floor(r.x/.263)
      const [px,py]=pos(x,.75*sin(2.47*phase+.46*t))
      grove.petal(px,py,phase%4===0?1.34:.86,.64*sin(t+phase),phase%2?'#c782ce':'#f0b5df')
      if(n%6===0)stroke('#b878c56b',.9,px-3,py+3,px+5,py+4)
    }
    if(Math.abs(channel(r.x)-r.z)<.43&&r.air<.1){
      const [x,y]=pos(r.x,(r.z-channel(r.x))/halfStream(r.x))
      ring(x,y,10+6*sin(t*3),4.8+3*sin(t*3),'#fdffbcbd',1.22)
    }
  }
  const tileSets=[
    [['#e19661','#e7a06a','#d98958','#e9a36b'],['#a4514b','#ae5c4a','#b86853','#974948']],
    [['#c47560','#b9695a','#c77b65','#cb8168'],['#734757','#91505c','#81475a','#8a4b58']],
    [['#49888b','#559899','#4b9493','#40908b'],['#265965','#377782','#376c79','#2a6773']],
    [['#bc7763','#b67362','#cd8567','#cc8068'],['#7e4a55','#90545a','#92545a','#7b4b52']],
    [['#c37b75','#bf8076','#cd8c81','#b97878'],['#765075','#825c7e','#78516d','#916382']],
    [['#d58055','#d57b56','#c46a4f','#d37655'],['#83494e','#935053','#8a5049','#8c4d49']],null,
    [['#497692','#4d7b91','#426e84','#538191'],['#314964','#325472','#294963','#2f5067']],
    [['#c46e50','#ca7553','#c46a4e','#cf7c59'],['#8e4543','#a94b43','#a44c44','#ab4d47']]
  ]
  function ground(i, r, horizon, orbit) {
    if (r.zone === 'inside') return roomGround(i,r,horizon,orbit)
    const p=planet[i], stepX=TAU*6/52, stepZ=.55,cells=[]
    // Stone aqueduct below the walking surface. Use the same curved projection
    // as the street, including the rear camera.
    const near=cos(orbit+(r.view===3?.29:0))>0?5:-5
    const dusk=c.createLinearGradient(0,H*.54,0,H*.96)
    dusk.addColorStop(0,i===7||i===2?'#224058':'#723c47')
    dusk.addColorStop(.8,'#221e35');dusk.addColorStop(1,'#171a32')
    const mass=[],bottom=[]
    for(let j=-26;j<=26;j++){
      const p=project(r,r.x+j*.355,near,0,false,orbit)
      mass.push(p.x,p.y-2)
      bottom.unshift(p.x,p.y+p.unit*4.1)
    }
    poly(dusk,[...mass,...bottom])
    for(let n=-7;n<=7;n++){
      const x=(Math.round(r.x/1.71)+n)*1.71
      if(Math.abs(x-r.x)>8.84)continue
      const a=project(r,x,near,0,false,orbit)
      c.save();c.translate(a.x,a.y);c.scale(a.unit,a.unit)
      c.rotate(.53*sin((x-r.x)/6))
      c.fillStyle='#100f24aa';c.strokeStyle='#ffa56359';c.lineWidth=.036
      c.beginPath();c.moveTo(-.59,3.71);c.lineTo(-.59,1.02);c.arc(0,1.02,.59,PI,TAU);c.lineTo(.59,3.71);c.fill();c.stroke()
      if(n%2===0)radial(0,.92,.357,i===7||i===2?'#82efea8c':'#ffb05681')
      c.restore()
    }
    // Tessellate the actual walk surface. Every building, node and player foot
    // uses this same projection, so nothing can drift above a painted mountain.
    for(let x=-9.26;x<9.15;x+=stepX) for(let z=-5;z<5;z+=stepZ) {
      const wx=Math.round((r.x+x)/stepX)*stepX, x2=wx+stepX-r.x, z2=Math.min(5,z+stepZ)
      const pts=[...floorPoint(i,r,wx,z,false,orbit,.006),...floorPoint(i,r,r.x+x2,z,false,orbit,.006),
        ...floorPoint(i,r,r.x+x2,z2,false,orbit,.006),...floorPoint(i,r,wx,z2,false,orbit,.006)]
      const centerLon=wrapX(wx+stepX*.5,0), centerZ=z+stepZ*.5
      const plaza=Math.hypot(centerLon,centerZ)<3.42
      const lane=Math.abs(centerZ+2.48-.28*sin(wx*.31+i*.4))<.83
      const homeWalk=Math.abs(centerLon)<.68 && centerZ>-2.9 && centerZ<.25
      const tile=(Math.floor((centerLon+18.85)*1.7)+Math.floor((centerZ+5)*2)+i*3)%4
      const palette=tileSets[i][plaza||lane||homeWalk?0:1]
      let depth=0
      for(let n=1;n<8;n+=2) depth+=pts[n]
      cells.push({depth:depth/4,pts,color:palette[(tile+4)%4],plaza,lane,homeWalk,x:wx,z:centerZ})
    }
    cells.sort((a,b)=>a.depth-b.depth)
    for(const cell of cells) {
      poly(cell.color,cell.pts)
      const [x0,y0,x1,y1,x2,y2,x3,y3]=cell.pts
      const seam=cell.plaza?'#fff1bd32':cell.lane||cell.homeWalk?'#ffda9038':'#41263e68'
      stroke(seam,cell.plaza?1.3:.8,x0,y0,x1,y1,x2,y2,x3,y3,x0,y0)
      if(cell.plaza && (Math.floor(cell.x*1.25)+Math.floor(cell.z*1.6))%3===0) {
        const mx=(x0+x1+x2+x3)*.25,my=(y0+y1+y2+y3)*.25
        poly('#f3d09691',[mx,my-3,mx+4,my,mx,my+3,mx-4,my])
      } else if(i===4 && (Math.floor(cell.x*2)+Math.floor(cell.z*2))%5===0) {
        const mx=(x0+x1+x2+x3)*.25,my=(y0+y1+y2+y3)*.25
        poly('#e9a7d5a1',[mx-3,my,mx,my-2,mx+4,my,mx,my+2])
      } else if(i===2 && cell.z>-.5 && (Math.floor(cell.x*2)%3===0)) {
        const mx=(x0+x1+x2+x3)*.25,my=(y0+y1+y2+y3)*.25
        stroke('#91e4d6a8',1.1,mx-3,my,mx,my-1,mx+3,my)
      }
    }
    // A continuous shop street follows the globe, joining the storefronts and the plaza.
    const main=[]
    for(let k=-18;k<=18;k++) {
      const x=r.x+k*.53,z=-2.48+.28*sin(x*.31+i*.4)
      main.push([x,z])
    }
    drawRibbon(i,r,main,1.18,i===7?'#4a8799':i===2?'#6faaa5':'#bc7154',orbit,false,i===7?'#ecc27b':'#844850')
    // The broad walk from each plaza to the shops is a real branch of that street.
    const plazaX=r.x+wrapX(0,r.x)
    if(Math.abs(wrapX(plazaX,r.x))<8.9) {
      const branch=[]
      for(let k=0;k<=18;k++) branch.push([plazaX,-2.58+k*.16])
      drawRibbon(i,r,branch,1.53,i===7?'#508897':i===2?'#69a79a':'#bd7351',orbit,false,i===7?'#a7ded4':'#854a46')
    }
    // Cut-stone curb at the turning of the plaza and scattered story-specific craft.
    for(let j=0;j<34;j++) {
      const a=j*TAU/34,lon=3.48*cos(a),z=3.48*sin(a)
      if(Math.abs(wrapX(lon,r.x))>8.45)continue
      const [x,y]=floorPoint(i,r,lon,z,false,orbit,.04)
      ellipse(j%2?'#edbd7f':'#a8634d',x,y,3.2,1.8,a)
    }
  }
  function roomGround(i, r, horizon, orbit) {
    const tones=roomPaint[i].css
    const p=planet[i], point=(x,z,y=0)=>project(r,x,z,y,true,orbit)
    const quad=(color,coords,edge='#5c3644',width=2)=>{
      const pts=[]
      for(const [x,z,y] of coords){const q=point(x,z,y);pts.push(q.x,q.y)}
      poly(color,pts,edge,width)
      return pts
    }
    // Back and side walls meet the same rising floor mesh used by the walker.
    quad(tones[7],[[-5.6,-3.8,0],[5.6,-3.8,0],[5.6,-3.8,3.25],[-5.6,-3.8,3.25]])
    quad('#edbd7a',[[-5.6,-3.8,0],[-5.6,3.8,0],[-5.6,3.8,3.25],[-5.6,-3.8,3.25]],'#70414b',2.4)
    quad('#c77c5b',[[5.6,-3.8,0],[5.6,3.8,0],[5.6,3.8,3.25],[5.6,-3.8,3.25]],'#70414b',2.4)
    // Back-wall plaster panels, timber posts and top beam.
    for(const x of [-5.25,-3.6,3.6,5.25]) {
      const a=point(x,-3.79,.04),b=point(x,-3.79,3.21)
      stroke(x===-5.25||x===5.25?'#713e45':'#b46b4f',x===-5.25||x===5.25?6:3,a.x,a.y,b.x,b.y)
    }
    const beamA=point(-5.45,-3.79,3.12),beamB=point(5.45,-3.79,3.12)
    stroke('#78444a',8,beamA.x,beamA.y,beamB.x,beamB.y)
    stroke('#f4c982',2,beamA.x,beamA.y-2,beamB.x,beamB.y-2)
    // A framed opening looks onto the chapter's folded-paper landscape.
    const frame=quad('#653b4a',[[-2.1,-3.73,.72],[2.1,-3.73,.72],[2.1,-3.73,2.82],[-2.1,-3.73,2.82]],'#613847',5)
    const glass=quad('#203757',[[-1.88,-3.70,.86],[1.88,-3.70,.86],[1.88,-3.70,2.69],[-1.88,-3.70,2.69]],'#f1c17d',3)
    const win=glass, windY=(glass[1]+glass[3]+glass[5]+glass[7])*.25
    const windX=(glass[0]+glass[2]+glass[4]+glass[6])*.25
    const view=c.createLinearGradient(0,windY-90,0,windY+90)
    view.addColorStop(0,p.sky[0]); view.addColorStop(.55,p.sky[2]); view.addColorStop(1,p.sky[3])
    poly(view,win)
    const left=point(-1.88,-3.68,.86),right=point(1.88,-3.68,.86),top=point(1.88,-3.68,2.69),topL=point(-1.88,-3.68,2.69)
    const groundY=point(0,-3.68,1.2)
    poly(p.land,[left.x,groundY.y,right.x,groundY.y,right.x,top.y,topL.x,top.y])
    for(let n=0;n<9;n++) {
      const x=left.x+hash(n+i*19)*(right.x-left.x),y=topL.y+hash(n+41)*Math.max(4,groundY.y-topL.y)
      star(x,y,1.25,'#fff1c8',4)
    }
    const verticalA=point(0,-3.66,.86),verticalB=point(0,-3.66,2.69),horizA=point(-1.88,-3.66,1.78),horizB=point(1.88,-3.66,1.78)
    stroke('#633b49',4,verticalA.x,verticalA.y,verticalB.x,verticalB.y)
    stroke('#633b49',4,horizA.x,horizA.y,horizB.x,horizB.y)
    // Sloped plank floor, projected point by point onto y = .76 - .2 z.
    const boards=[]
    for(let x=-5.6;x<5.6;x+=.8)for(let z=-3.8;z<3.8;z+=.72) {
      const x2=Math.min(5.6,x+.8),z2=Math.min(3.8,z+.72)
      const a=point(x,z,.012),b=point(x2,z,.012),d=point(x,z2,.012),e=point(x2,z2,.012)
      const depth=(a.depth+b.depth+d.depth+e.depth)*.25
      const n=(Math.round((x+5.6)*2)+Math.round((z+3.8)*2)+i*3)%4
      const plank=tones[n%2]
      boards.push({depth,pts:[a.x,a.y,b.x,b.y,e.x,e.y,d.x,d.y],plank,x,z})
    }
    boards.sort((a,b)=>a.depth-b.depth)
    for(const board of boards) {
      poly(board.plank,board.pts)
      const [x0,y0,x1,y1,x2,y2,x3,y3]=board.pts
      stroke('#7041478c',.8,x0,y0,x1,y1,x2,y2,x3,y3,x0,y0)
      const grain=hash(Math.round(board.x*5+board.z*7+i*97))
      if(grain>.63)stroke('#eab67a92',.8,(x0+x3)*.5,(y0+y3)*.5,(x1+x2)*.5,(y1+y2)*.5)
    }
    // A small woven runner marks the same quiet area as in the model.
    const cloth=(x,z,a,b,ink)=>quad(ink,[[x,z,.016],[a,z,.016],[a,b,.016],[x,b,.016]],null,0)
    cloth(-1.56,-1.56,1.56,1.56,tones[4])
    for(let j=0;j<7;j++){
       const z=(j-3)*.422
       if(j%2)cloth(-1.52,z-.21,1.52,z+.21,tones[5])
       if(j>0&&j<6)for(const [a,b] of [[j-3,0],[0,j-3]]){
         const x=a*.46,d=b*.46
         quad(tones[6],[[x-.071,d,.018],[x,d-.101,.018],[x+.071,d,.018],[x,d+.101,.018]],null,0)
       }
    }
    for(const s of [-1,1]){
      cloth(-1.39,1.37*s,1.39,1.4*s,tones[6]);cloth(s*1.37,-1.39,s*1.4,1.39,tones[6])
    }
    // Floor edge bindings follow the full room perimeter, not the viewport.
    const corners=[point(-5.6,-3.8,.08),point(5.6,-3.8,.08),point(5.6,3.8,.08),point(-5.6,3.8,.08)]
    stroke('#5b3543',4,corners[0].x,corners[0].y,corners[1].x,corners[1].y,corners[2].x,corners[2].y,corners[3].x,corners[3].y,corners[0].x,corners[0].y)
  }
  function sprite(name, r, x, z, y, scale, interior, orbit, draw) {
    const p = project(r, x, z, y, interior, orbit)
    if (p.x < -160 || p.x > W + 160 || p.y < 70 || p.y > H - 70) return
    c.save(); c.translate(p.x, p.y); c.scale(scale * p.scale, scale * p.scale)
    draw(p); c.restore()
  }
  function propHouse(x, y, k, lit = true, wall = '#cd7555', neighbor = false) {
    call('house', x, y, k, lit, wall, neighbor)
  }
  const skyline=paperStreets(c,{poly,stroke,ellipse,radial,ring,call})
  function drawWorldProps(i, r, t, interior, orbit) {
    const items = []
    const add = (depth, paint) => items.push([depth, paint])
    if (interior) {
      // Room details are fixed to the interior walls; objects on the sloped floor use projection.
      const back = (x, z, y, size, fn) => {
        const p = project(r, x, z, y, true, orbit)
        add(p.depth - 30, () => { c.save(); c.translate(p.x, p.y); c.scale(size * p.scale, size * p.scale); fn(p); c.restore() })
      }
      const floorObj = (x, z, y, size, fn) => {
        const p = project(r, x, z, y, true, orbit)
        add(p.depth, () => { c.save(); c.translate(p.x, p.y); c.scale(size * p.scale, size * p.scale); fn(p); c.restore() })
      }
      const wallRect = (x,z,y,w,h,color,edge='#75434a') => {
        const a=project(r,x-w*.5,z,y,true,orbit),b=project(r,x+w*.5,z,y,true,orbit)
        const d=project(r,x+w*.5,z,y+h,true,orbit),e=project(r,x-w*.5,z,y+h,true,orbit)
        poly(color,[a.x,a.y,b.x,b.y,d.x,d.y,e.x,e.y],edge,2)
      }
      const crate = (x,z,kind=0) => floorObj(x,z,0,.72,()=>{
        poly('#79413e',[-42,-52,36,-55,42,-4,-37,0])
        poly(['#b97945','#d59a5c','#a75b45'][kind%3],[-36,-49,31,-50,34,-10,-31,-8])
        poly('#edc480',[-5,-49,2,-50,5,-9,-3,-9])
        stroke('#684047',3,-40,-12,37,-14)
      })
      const table = (x,z,cloth='#d68c4f') => floorObj(x,z,0,.9,()=>{
        poly('#6c3b3d',[-68,-67,66,-67,74,-5,-77,-4])
        poly(cloth,[-72,-72,60,-72,68,-57,-64,-56])
        for(const leg of [-1,1])poly('#704047',[leg*52,-10,leg*43,-10,leg*39,41,leg*48,42])
        stroke('#f0c080',2,-63,-52,63,-52)
      })
      // A lintel, paper shade and distinct keepsakes make each room recognizable.
      back(-4.55,-3.68,2.15,.64,()=>{ call('lamp',0,0,1.08) })
      back(4.45,-3.68,2.2,.62,()=>{ call('clock',0,0,1) })
      if (i === 0) {
        // Guava Shop: a working counter, striped canvas, full produce crates,
        // wrapped string and a display kite set on the same walls/floor as Lía.
        wallRect(0,-3.68,2.48,5.4,.55,'#3a7180','#693c49')
        for(let j=-4;j<=4;j++) wallRect(j*.59,-3.66,2.51,.1,.5,j%2?'#f4d395':'#e37e48','#a65b4b')
        back(-2.6,-3.64,1.35,.72,()=>{ call('cometa',0,0,.94,.09,'#ec7543') })
        table(0,-1.45,'#c47747')
        crate(-3.9,-.55,0); crate(-2.4,-.35,1); crate(3.75,-.48,2)
        for(let j=0;j<10;j++) {
          const x=-3.7+(j%5)*.34,z=-.54+Math.floor(j/5)*.18
          floorObj(x,z,.34,.26,()=>{
            ellipse(['#9c4d3e','#cc6942','#d88d4f','#b55a44'][j%4],0,-2,15,12,.3*sin(j))
            stroke('#e3b16b',1,-8,-7,7,-8)
          })
        }
        back(3.2,-3.66,1.12,.52,()=>{ call('jar',0,0,.78) })
      } else if (i === 1) {
        wallRect(0,-3.68,2.78,6.9,.16,'#815047','#633c48')
        for(let j=-2;j<=2;j++) back(j*1.16,-3.64,1.82,.62,()=>{call('bell',0,0,.88,.03*sin(t+j),j===0,.2)})
        floorObj(-3.1,-1.6,0,.8,()=>call('rope',-58,-34,56,-34,17,10))
        floorObj(2.9,-1.55,0,.8,()=>call('rope',-58,-34,56,-34,17,10))
        table(0,-.9,'#d59a5c')
      } else if (i === 2) {
        wallRect(0,-3.68,2.66,7,.2,'#367e7c','#64404a')
        for(let j=0;j<4;j++) back(-3.65+j*2.42,-3.64,1.78,.62,()=>call('jar',0,0,.9+.06*(j%2)))
        table(0,-1.05,'#2a7776')
        floorObj(0,-1.0,.48,.72,()=>call('boat',0,0,.86))
        for(const x of [-4.1,4.05]) floorObj(x,-.1,0,.72,()=>call('jar',0,0,1.18))
        floorObj(2.7,1.3,0,.72,()=>call('flowers',0,0,1.05))
      } else if (i === 3) {
        wallRect(0,-3.68,2.76,6.9,.18,'#b45c41','#633d46')
        back(0,-3.64,1.95,.76,()=>call('clock',0,0,1.25))
        wallRect(-3.4,-3.65,1.7,1.6,1.5,'#d9a46a')
        wallRect(3.4,-3.65,1.7,1.6,1.5,'#d9a46a')
        table(-.2,-1.25,'#d3a66f')
        floorObj(-4.05,-.6,0,.68,()=>{call('box','#b3733f',-35,-39,70,60);call('box','#f1c27f',-5,-39,12,60)})
        floorObj(-2.7,-.15,0,.64,()=>{call('box','#ce8d50',-35,-39,70,60);call('box','#f1c27f',-5,-39,12,60)})
        floorObj(3.55,-1.05,0,.74,()=>call('clock',0,0,.92))
      } else if (i === 4) {
        wallRect(0,-3.68,2.72,7,.17,'#875b87','#5a3b52')
        back(0,-3.64,1.5,.9,()=>grove.tree(0,0,.96,t,3,.3))
        for(const x of [-4.2,-2.3,2.3,4.2]) {
          floorObj(x,-.15,0,.78,()=>grove.flowerBed(0,0,1.05,t,Math.round(Math.abs(x)*3),.85))
          floorObj(x,1.35,0,.58,()=>call('jar',0,0,.9))
        }
        table(0,-1.15,'#8f5680')
      } else if(i===7) {
        wallRect(0,-3.68,2.75,6.8,.2,'#6a9a9a','#385465')
        wallRect(0,-3.64,1.28,3.1,1.55,'#b3d3c9','#54716d')
        wallRect(0,-3.6,1.41,2.7,1.26,'#5593a1','#e4c784')
        back(0,-3.55,1.96,.7,()=>{
          poly('#4d6268',[-29,51,-20,-40,20,-40,29,51])
          poly('#d8b27a',[-22,31,-16,-30,16,-30,22,31])
          poly('#a95b4b',[-23,-31,0,-54,23,-31])
          poly('#ffe09a',[-13,-22,13,-22,13,-7,-13,-7])
          stroke('#385768',2,0,-24,0,1)
          ellipse('#fff5ba',0,-18,3.2,3.2)
          radial(0,-19,39,'#fff0a761')
          for(let side of [-1,1])stroke('#fff2c777',1,-16*side,-18,-45*side,-30,-63*side,-42)
          poly('#395c69',[-35,51,35,51,41,57,-42,57])
        })
        back(-3.7,-3.64,1.35,.67,()=>call('bell',0,0,.78,.03*sin(t),false,.2))
        back(3.7,-3.64,1.35,.67,()=>call('jar',0,0,.92))
        wallRect(-4.1,-3.62,.64,.72,.52,'#e8c185')
        wallRect(4.1,-3.62,.64,.72,.52,'#e8c185')
        table(0,-.92,'#4d8991')
        for(const x of [-3.8,3.8])floorObj(x,1.15,0,.76,()=>call('lamp',0,0,1.15))
        floorObj(0,1.9,0,.54,()=>call('jar',0,0,.88))
      } else if(i===8) {
        wallRect(0,-3.68,2.78,7,.2,'#8b604e','#574154')
        back(0,-3.64,2.35,1.1,()=>call('cometa',0,0,.72,.08,'#d57c48'))
        back(-4.2,-3.64,1.55,.53,()=>call('clock',0,0,.8))
        back(4.15,-3.64,1.2,.57,()=>call('fan',0,0,.7,.16))
        // Rafters, a rope line, folded laundry and a low bread table define the attic.
        for(const x of [-4.5,-2.25,0,2.25,4.5])wallRect(x,-3.61,2.2,.11,1.05,'#a36a4f')
        floorObj(0,-1.15,0,.85,()=>{
          poly('#744348',[-61,-49,62,-49,68,-7,-65,-7])
          poly('#c9824d',[-59,-60,59,-60,63,-48,-62,-48])
          for(let j=0;j<5;j++)stroke(j%2?'#f0c981':'#7ea0a1',2,-48+j*24,-55,-44+j*24,-49,-48+j*24,-42)
          for(const x of [-44,44])poly('#67404a',[x-5,-9,x+5,-9,x+9,23,x-6,23])
        })
        floorObj(3.65,.65,0,.65,()=>call('jar',0,0,.9))
        floorObj(-3.6,1.1,0,.66,()=>call('lamp',0,0,1.03))
      } else {
        wallRect(0,-3.68,2.75,7,.18,'#8d4a4b','#5a3645')
        back(-3.9,-3.64,2.03,.74,()=>call('lamp',0,0,1.38))
        back(4.05,-3.64,2.22,.6,()=>call('clock',0,0,1.02))
        // Bed frame and quilt occupy the back corner with the floor ramp beneath it.
        floorObj(-2.5,-1.45,0,1.05,()=>{
          poly('#67404b',[-98,-47,96,-47,103,-8,-90,-8]);
          poly('#d88a53',[-88,-80,88,-80,94,-39,-92,-39]);
          poly('#edbd79',[-75,-72,6,-72,10,-43,-78,-43]);
          poly('#643d4b',[8,-70,80,-68,82,-42,10,-42]);
          for(let j=0;j<5;j++)stroke('#f4d295',1.3,-62+j*29,-38,-48+j*28,-12)
          for(const x of [-78,78])poly('#70424a',[x-5,-9,x+5,-9,x+9,24,x-7,24])
        })
        floorObj(3,-1.1,0,.66,()=>call('lamp',0,0,1.05))
        floorObj(3.2,.55,0,.64,()=>call('clock',0,0,.9))
        floorObj(0,1.4,0,.72,()=>{call('box','#b3733f',-36,-29,72,53);call('box','#f1c27f',-4,-28,11,52)})
      }
    } else {
      const put = (x, z, h, size, paint) => {
        if(Math.abs(wrapX(x,r.x))>7.89)return
        const p = project(r, x, z, h, false, orbit)
        const veil=p.depth>-.11&&Math.abs(p.x-W*.5)<p.unit*1.24&&size>.48
        if (p.x < -160 || p.x > W+160 || p.y < 48 || p.y > H+26) return
        add(p.depth, () => {
          c.save(); c.translate(p.x,p.y); c.scale(size*p.scale,size*p.scale)
          ellipse('#281d3457',0,5,48,9)
          if(veil)c.globalAlpha*=.154
          paint(p); c.restore()
        })
      }
      const cx = 0, spread = Array.from({length:15},(_,j)=>(j-7)*Math.PI*12/15)
      // The island keeps a curving ring of lived-in places around its plaza.
      for (let j=0;j<spread.length;j++) {
        const xx = cx + spread[j], zz = -3.25 + .24 * cos(j*1.8)
        if ((i===0 || i===5 || i===7 || i===8 || (i!==2 && (j<2 || j>4)))) {
          const wall = i===7?['#397b89','#5b9397','#d49a67','#42717d','#c0745c'][j%5]:
            i===8?['#c9794d','#a95a4b','#e0aa6c','#527a82','#d28a55'][j%5]:
            ['#df8952','#bd6253','#d6a36c','#30948b','#c45d8a'][j%5]
          const neighbour=(i===7||i===8)&&[5,6,8].includes(j)
          put(xx,zz,0, .77 + .12*cos(j*2), () => {
             propHouse(0,0,1.08,true,wall,!neighbour&&j%3===0)
             if(neighbour){
                c.save();c.translate(0,-21);c.scale(1.12,1.12)
                paperNeighbour(c,r,t,j===6?2:j===8?0:1,xx)
                c.restore()
             }
          })
        }
        if (i !== 4 && j%3 === 1) put(xx + 1.5, -2.4, 0, .9, () => call('jacaranda',0,0,1.2 + .2*(j%2)))
      }
      if(i===4){
        // Alternating young and mature trees make a wraparound avenue while the plaza center stays open.
        const circumference=TAU*6
        for(let j=0;j<12;j++){
          const x=j*circumference/12,z=j%2?-3.56:-2.92,size=[.78,.95,1.08][j%3]
          put(x,z,0,.82,()=>{
            grove.tree(0,0,size,t,j,.55)
            grove.petalCurrent(-32,-96,65,.45,t,j%2?-.8:.8,j,.58)
          })
        }
      }
      for (let j=-4;j<=4;j++) {
        const xx = cx + j*1.7, zz = 2.7 + .12*sin(j)
        if(i===4)put(xx,zz,0,.34,()=>grove.flowerBed(0,0,.92,t,j,.75))
        else put(xx,zz,0,.5,()=>call('flowers',0,0,.85 + .08*(j%2)))
      }
      // A neighbouring paper world hangs off the globe's curved edge.
      put(cx-15.2,-5.1,.2,.58,()=>call('isle',0,0,.48,i===2))
      put(cx+15.1,-4.4,.2,.54,()=>call('isle',0,0,.44,i===2))
      if (i===0) {
        put(cx-4,1.5,.05,.84,()=>call('boat',0,0,1.2,-.06))
        put(cx+4,-.5,.1,.75,()=>call('cometa',0,-35,.82,.15,'#ed6f46'))
        put(cx+7,1.2,.15,.55,()=>call('fan',0,-30,.78,.14))
      } else if (i===1) {
        for(let j=-1;j<=1;j++) put(cx+j*2.3,-.5,.2,.68,()=>call('bell',0,0,.83,.04*sin(t+j),j===0,.066+.044*sin(t+j)))
        put(cx-5,1,.05,.6,()=>call('flowers',0,-8,.61))
      } else if (i===2) {
        for(let j=-1;j<=1;j++) put(cx+j*2.15,-.7,.05,.9,()=>{
          c.fillStyle='#5c3945'; c.fillRect(-45,-72,90,72)
          c.fillStyle='#193d55'; c.fillRect(-37,-65,74,60)
          c.fillStyle='#c48753'; c.fillRect(-41,-8,82,8)
          c.fillStyle='#1d9da0'; c.fillRect(-35,-34+8*sin(t+j),70,29)
          stroke('#b0eee0',2,-34,-35+8*sin(t+j),0,-32+8*sin(t+j),34,-35+8*sin(t+j))
        })
        put(cx+4,1,.1,.72,()=>call('jar',0,0,1))
      } else if (i===3) {
        for(let j=-2;j<=2;j++) put(cx+j*2.25,-.6,.1,.7,()=>{
          const colors=['#c17a4a','#d99f60','#a9544c']
          poly(colors[(j+3)%3],[-34,-62,33,-68,42,-7,-27,-3])
          poly('#f0c989',[-5,-61,3,-61,5,-7,-4,-7])
          stroke('#80423c',2,-32,-9,39,-10)
        })
        put(cx+5,1,.15,.62,()=>call('clock',0,0,1.1))
      } else if (i===4) {
        // Keep the square's sightline open; mature trees stay on the garden edge.
        for(let j=0;j<9;j++){
          const px=cx-7+j*1.7, pz=-.2+1.7*sin(j*1.7)
          put(px,pz,.25+hash(j)*1.1,.28+hash(j+5)*.14,()=>grove.petal(0,0,1.12+.18*(j%2),t*.48+j,j%3?'#d995d8':'#f0b8e4'))
        }
      } else if(i===5) {
        put(cx,0,.1,.9,()=>call('lamp',0,0,1.9))
        for(let j=-2;j<=2;j++) put(cx+j*2.3,1.4,.1,.68,()=>{
          c.fillStyle='#865048'; c.fillRect(-28,-24,56,28)
          c.fillStyle='#e5b270'; c.fillRect(-31,-31,62,9)
          c.fillStyle='#684052'; c.fillRect(-22,-39,44,12)
        })
        put(cx-5,-1,.05,.7,()=>call('clock',0,0,1))
      } else if(i===7) {
        // The lighthouse joins a long street of mirrored balconies.
        for(const lon of [-1.87,10.55,-13.53])put(cx+lon,-2.784,.1,1.166,()=>{
          poly('#35545f',[-25,0,-18,-109,18,-109,25,0])
          poly('#cf9661',[-19,-42,-14,-100,14,-100,19,-42])
          poly('#d95743',[-24,-106,0,-133,24,-106])
          c.fillStyle='#f6dfa5';c.fillRect(-16,-38,32,38)
          for(let j=0;j<4;j++){
            c.fillStyle=j%2?'#306a79':'#f4d188';c.fillRect(-13+j*8,-87,5,28)
          }
          call('glow',0,-119,65,'#fff1b481')
          for(let j=-1;j<=1;j++)stroke('#fff1c9',1.6,0,-119,j*55,-130+j*5)
          poly('#82504a',[-31,0,31,0,37,8,-37,8])
        })
        for(let j=-2;j<=2;j++)put(cx+j*3.4,-.7,.1,.56,()=>{
          poly('#36596a',[-38,-65,35,-65,39,-8,-37,-8])
          poly(j%2?'#e7c18a':'#f1dcad',[-31,-57,30,-57,32,-29,-31,-29])
          stroke('#78464b',2,-38,-8,40,-8)
          for(let x=-25;x<=25;x+=10){stroke('#92704f',1.2,x,-54,x,-31);stroke('#e7c99b',.8,x-3,-52,x-3,-33)}
          for(let k=0;k<3;k++)ellipse(k%2?'#e4a2d5':'#8fc8c2',-24+k*20,-18,3,2)
        })
        for(let j=-2;j<=2;j++)put(cx+j*4.2,1.9,.02,.36,()=>{
          c.save();c.rotate(-.08+j*.04)
          poly(j%2?'#f0d18f':'#a9d2cd',[-34,-32,31,-32,27,-3,-28,-3])
          stroke('#fff2ca',1.4,-30,-29,28,-29)
          c.restore()
        })
      } else if(i===8) {
        const {spin}=firstBreeze(r.quay)
        // Roof gardens, little mills, laundry and a warm bakery window.
        for(const x of [-6.8,-3.4,3.4,6.8])put(cx+x,-3.25,.15,.56+(Math.abs(x)%2)*.08,()=>{
          propHouse(-6,0,1.18,true,'#c7774e',true)
          const phase=x*.17
          stroke('#62404a',2,12,-88,12,-125)
          for(let j=0;j<4;j++){
            const a=j*PI/2+spin*.25+phase
            const xx=12+cos(a)*37,yy=-125+sin(a)*37
            poly(j%2?'#f3cf8c':'#e48a52',[12,-125,xx-5,yy-10,xx+17*cos(a+.36),yy+14*sin(a+.36)])
          }
          ellipse('#76424a',12,-125,5,5)
        })
        // Roof tiles join each bakery and attic across the back edge.
        for(let j=-3;j<=3;j++)put(cx+j*3,-3.44,.02,.42,()=>{
          for(let k=-3;k<=3;k++){
            const x=k*10,y=k%2*6
            stroke((j+k)%2?'#a95646':'#ec9c60',2,x,y,x+7,y-8,x+14,y)
          }
        })
        // The washing line hangs between neighboring roofs, high above the walking path.
        put(cx,-2.15,.08,.8,()=>{
          stroke('#5c4148',2,-125,-95,125,-103)
          for(let j=0;j<5;j++){
            const x=-96+j*48,drop=39+(j%2)*10
            stroke('#653d48',1.5,x,-98,x,-98+drop)
            poly(j%2?'#6fa2a7':'#e5b679',[x-17,-98+drop,x+17,-98+drop-2,x+14,-98+drop+27,x-14,-98+drop+28])
            stroke('#f6dba1',1.4,x-13,-97+drop,x+11,-99+drop)
          }
        })
        // A ground-level bread basket marks the bakery without adding a new interaction.
        put(cx+1.7,.65,.08,.52,()=>{
          poly('#8b4d43',[-43,-28,41,-28,48,0,-48,0])
          poly('#d39a58',[-37,-28,36,-28,38,-12,-38,-12])
          for(let j=-2;j<=2;j++){
            const x=j*13
            c.beginPath();c.ellipse(x,-26,10,7,0,PI,TAU);c.fillStyle='#d7a066';c.fill()
            stroke('#f7db9b',1,x-5,-27,x+3,-30)
          }
          stroke('#f3d199',2,-37,-8,36,-8)
        })
      }
      const span=(x,xx,z,draw)=>{
        if(Math.abs(wrapX(x,r.x))>7.56||Math.abs(wrapX(xx,r.x))>7.56)return
        const a=project(r,x,z,0,false,orbit),b=project(r,xx,z,0,false,orbit)
        if(Math.abs(b.x-a.x)<4||a.depth>1.6&&b.depth>1.6)return
        add(Math.min(a.depth,b.depth),()=>{
           c.save()
           // Join adjacent piers at their exact projected feet on the globe.
           c.transform((b.x-a.x)/100,(b.y-a.y)/100,0,(a.unit+b.unit)/100,(a.x+b.x)*.5,(a.y+b.y)*.5)
           draw();c.restore()
        })
      }
      skyline(i,put,t,span,r)
      // Lanterns and tiny wayfinding flags repeat the theatrical chapter-I skyline.
      for (let j=-2;j<=2;j++) {
        const xx=cx+j*4.2, zz=-1.1 + .35*(j%2)
        put(xx,zz,.4,.5,()=>call('lamp',0,0,1.12))
      }
    }
    items.sort((a,b)=>a[0]-b[0])
    for (const item of items) item[1]()
  }
  function drawGroundTexture(i, r, interior, orbit) {
    // Floor detail is already attached to the projected tiles in ground().
    // Keeping this hook makes the frame order clear without adding screen-space flecks.
  }
  function drawNode(node, r, t, interior, orbit) {
    if(node.bit&&(r.found&node.bit))return
    if(!interior&&Math.abs(wrapX(node.x,r.x))>8.45)return
    const p=project(r,node.x,node.z,0,interior,orbit)
    if(p.x<12||p.x>W-12||p.y<61||p.y>H-45)return
    if(node.kind==='cat'){
      const met=!!r.tabbyMet,age=r.tabbyAt==null?-1:r.age-r.tabbyAt
      paintTabby(c,p.x+.29*p.unit,p.y,p.scale*.93,{age,t,met,still:!!r.quay?.still,near:r.near===node})
      return
    }
    if(node.kind==='puzzle'&&Math.abs(p.x-W*.5)<.643*p.unit&&p.depth<-.6){p.y-=.365*p.unit}
    const size=clamp(p.scale*41,15,34), active=r.focus===node.id || r.focus===node
    const pulse=1+.08*sin(t*2.4 + (node.bit||0))
    c.save(); c.translate(p.x,p.y); c.scale(pulse,pulse)
    // The marker's ring lies on the ground. Its paper icon rises from that same point.
    c.beginPath(); c.ellipse(0,0,size*1.18,size*.48,0,0,TAU)
    c.fillStyle='#281f3738'; c.fill(); c.strokeStyle=active?cream:'#e4b671'; c.lineWidth=active?2.5:1.5; c.stroke()
    for(let j=0;j<5;j++) {
      const a=j*TAU/5
      ellipse('#f4d293',cos(a)*size*.98,sin(a)*size*.4,1.7,1.7)
    }
    c.save(); c.translate(0,-size*.66)
    radial(0,0,size*1.9,active?'#ffe77d80':'#ffc86542')
    const color=node.bit&&(node.bit&r.found)?'#93f6df':active?'#fff0ad':'#ffcf73'
    if(node.kind==='bird'){
      call('flowers',0,size*.6,.66)
      if(!r.guide)call('bird',0,-size*.5,.57,1)
    }else if(node.kind==='side'){
      const done=!!(r.tokens&(1<<node.slot))
      for(let k of [-1,1])poly(done?mint:'#ec649c',[k*size*.75,0,k*size*1.04,size*.67,k*size*.635,size*.5,0,0])
      drawFindIcon(node.icon,size*.87,done?mint:cream)
    }else if(node.kind==='door'||node.kind==='exit'||node.kind==='return') {
      poly('#694151',[ -size*.34,size*.15,-size*.31,-size*.43,0,-size*.68,size*.32,-size*.43,size*.35,size*.15 ])
      poly('#f3bd74',[-size*.23,size*.12,-size*.22,-size*.39,0,-size*.56,size*.22,-size*.39,size*.24,size*.12])
      ellipse(color,size*.12,-size*.18,Math.max(1.7,size*.055),Math.max(1.7,size*.055))
    } else if(node.kind==='find') {
      if(!heldByScene(r.i,node.bit)){
        if(!drawFind(c,r.i,node.bit,size,color))drawFindIcon(node.icon||'',size,color)
      }
      else poly(cream,[0,-size*.49,size*.16,-size*.27,0,0,-size*.16,-size*.27])
    } else if(node.kind==='puzzle') {
      c.beginPath(); c.arc(0,-size*.12,size*.31,PI,TAU); c.lineTo(size*.43,size*.2); c.quadraticCurveTo(0,size*.41,-size*.43,size*.2); c.closePath()
      c.fillStyle='#dc8a3d'; c.fill(); c.strokeStyle=color; c.lineWidth=1.5;c.stroke()
      drawFindIcon(node.icon||'',size*.55,color)
    } else {
      drawFindIcon(node.icon||'fan',size,color)
    }
    c.restore(); c.restore()
  }
  function drawFindIcon(icon,size,color) {
    const s=size, lineW=Math.max(1.5,s*.075)
    if(icon==='kite') {
      poly(color,[0,-s*.48,s*.35,-s*.08,0,s*.43,-s*.35,-s*.08],ink,1.1)
      stroke(cream,1.1,0,-s*.48,0,s*.43)
      stroke('#f6dfab',1.7,0,s*.4,s*.12,s*.6,-s*.02,s*.78,s*.16,s*.96)
      for(const [x,y] of [[s*.08,s*.61],[-s*.01,s*.8]])poly('#e87448',[x,y,x+s*.1,y-s*.025,x+s*.13,y+s*.045])
    } else if(icon==='fan') {
      for(let j=-3;j<=3;j++) {
        const a=j*.19
        poly(j%2?'#e87740':color,[0,s*.2,s*.47*sin(a),-s*.46*cos(a),s*.47*sin(a+.19),-s*.46*cos(a+.19)])
        stroke(ink,.85,0,s*.2,s*.47*sin(a),-s*.46*cos(a))
      }
      ellipse('#fff0c7',0,s*.2,s*.07,s*.07)
    } else if(icon==='feather') {
      c.save(); c.rotate(-.4)
      poly(color,[-s*.06,s*.49,-s*.16,s*.12,-s*.12,-s*.28,s*.12,-s*.5,s*.1,-s*.13,s*.02,s*.3])
      stroke(ink,lineW*.65,s*.07,-s*.42,-s*.08,s*.4)
      for(let j=0;j<5;j++){const y=-s*.31+j*s*.13;stroke(ink,1,s*.04,y,-s*.17,y-s*.07)}
      c.restore()
    } else if(icon==='bell') {
      c.beginPath(); c.moveTo(-s*.3,s*.2); c.quadraticCurveTo(-s*.27,-s*.35,0,-s*.35); c.quadraticCurveTo(s*.27,-s*.35,s*.3,s*.2); c.lineTo(s*.4,s*.28); c.quadraticCurveTo(0,s*.4,-s*.4,s*.28); c.closePath()
      c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=1.3;c.stroke()
      ellipse(cream,0,-s*.43,s*.07,s*.07);ellipse(ink,0,s*.31,s*.06,s*.05)
    } else if(icon==='key') {
      ring(-s*.2,-s*.15,s*.18,s*.18,color,lineW)
      stroke(color,lineW,s*.0,-s*.15,s*.43,-s*.15,s*.43,s*.03,s*.31,s*.03,s*.31,s*.12)
      ellipse(cream,-s*.2,-s*.15,s*.055,s*.055)
    } else if(icon==='bird') {
      ellipse(color,0,s*.05,s*.29,s*.2,-.2)
      poly('#f1a344',[s*.18,-s*.02,s*.48,-s*.08,s*.22,s*.08])
      poly('#e6c174',[-s*.08,s*.02,-s*.21,-s*.21,s*.12,-s*.12,s*.13,s*.13])
      ellipse(ink,s*.16,-s*.06,s*.035,s*.035)
    } else if(icon==='jar'||icon==='cup') {
      poly('#ba7252',[-s*.24,-s*.24,s*.24,-s*.24,s*.3,s*.33,-s*.3,s*.33])
      poly(color,[-s*.2,-s*.17,s*.2,-s*.17,s*.25,s*.26,-s*.25,s*.26])
      ring(0,-s*.24,s*.24,s*.075,cream,1.4)
      stroke('#bbf1dc',2,-s*.15,0,-s*.02,-s*.03,s*.13,0)
      if(icon==='cup') { ring(s*.31,-s*.01,s*.14,s*.17,color,2.2); stroke(cream,1,-s*.16,-s*.22,s*.16,-s*.22) }
    } else if(icon==='sun') {
      for(let j=0;j<8;j++){const a=j*TAU/8;stroke(color,lineW*.7,cos(a)*s*.27,sin(a)*s*.27,cos(a)*s*.45,sin(a)*s*.45)}
      ellipse('#fff0a8',0,0,s*.28,s*.28);ellipse('#e59447',0,0,s*.17,s*.17)
    } else if(icon==='clock'||icon==='reel') {
      ellipse('#a6554c',0,0,s*.4,s*.4);ellipse('#fff0c4',0,0,s*.32,s*.32)
      for(let j=0;j<8;j++)ellipse(ink,cos(j*TAU/8)*s*.25,sin(j*TAU/8)*s*.25,s*.025,s*.025)
      stroke(ink,lineW*.9,0,0,0,-s*.2);stroke(rust,lineW*.85,0,0,s*.18,s*.12)
      if(icon==='reel') for(const x of [-1,1])ellipse(color,x*s*.55,-s*.32,s*.12,s*.12)
    } else if(icon==='photo') {
      poly('#56394c',[-s*.43,-s*.3,s*.43,-s*.3,s*.43,s*.31,-s*.43,s*.31])
      poly('#f0d498',[-s*.35,-s*.23,s*.35,-s*.23,s*.35,s*.23,-s*.35,s*.23])
      poly('#688087',[-s*.32,s*.11,-s*.12,-s*.03,s*.01,s*.1,s*.14,-s*.1,s*.32,s*.13,s*.32,s*.22,-s*.32,s*.22])
      ellipse('#f4c879',s*.2,-s*.12,s*.05,s*.05)
    } else if(icon==='seed') {
      c.save();c.rotate(-.5)
      poly('#427957',[-s*.05,s*.39,-s*.2,s*.05,-s*.12,-s*.23,s*.1,-s*.4,s*.18,-s*.12,s*.04,s*.2])
      stroke('#d3df92',1.2,0,s*.3,s*.06,-s*.3)
      c.restore()
    } else if(icon==='loaf') {
      c.beginPath();c.moveTo(-s*.39,s*.2);c.quadraticCurveTo(-s*.5,-s*.1,-s*.29,-s*.3);c.quadraticCurveTo(0,-s*.53,s*.3,-s*.28);c.quadraticCurveTo(s*.51,-s*.05,s*.38,s*.2);c.quadraticCurveTo(0,s*.42,-s*.39,s*.2);c.closePath()
      c.fillStyle='#ce8650';c.fill();c.strokeStyle='#70414b';c.lineWidth=1.2;c.stroke()
      for(let j=-1;j<=1;j++)stroke('#f7d69a',1.3,j*s*.18,-s*.27,j*s*.11,-s*.07)
    } else if(icon==='stool') {
      poly('#ed8d3d',[-s*.43,-s*.18,s*.43,-s*.18,s*.39,s*.01,-s*.39,s*.01])
      for(const x of [-1,1])stroke('#75434a',lineW,x*s*.27,0,x*s*.23,s*.42)
      stroke('#75434a',lineW,-s*.13,s*.36,s*.13,s*.36)
    } else if(icon==='boat') {
      poly('#ce7042',[-s*.48,-s*.06,s*.45,-s*.06,s*.29,s*.24,-s*.3,s*.24])
      poly('#fff0c4',[-s*.07,-s*.42,-s*.07,-s*.08,s*.22,-s*.08])
      stroke('#79424b',1.5,-s*.07,-s*.45,-s*.07,s*.14)
      ellipse('#f1bd73',s*.06,s*.11,s*.055,s*.045)
    } else {
      star(0,0,s*.38,color,5)
    }
  }
  function drawTrial(r,t,interior,orbit){
    const trial=r.trial
    if(!trial)return
    const progress=clamp(Number.isFinite(trial.approach)?trial.approach:0,0,1),clearance=clamp(Number.isFinite(trial.clearance)?trial.clearance:0,0,1)
    const passed=!!trial.passed,move=trial.move==='duck'?'duck':'jump',slot=trial.slot===1?1:0
    const f=project(r,r.x,r.z,0,interior,orbit),unit=Number.isFinite(f.unit)?f.unit:78
    const scale=clamp(unit/48,.85,1.9)
    const baseY=Number.isFinite(f.groundY)?clamp(f.groundY,H*.48,H*.83):H*.66
    const dir=cos(r.heading+orbit+(r.view===3?.29:0))<-.08?-1:1
    const size=r.lead==='nico'?.47:.59
    let x=W*.5+W*.31*(1-progress)+scale*dir*size*31
    if(passed&&move==='duck')x-=W*.31*clearance
    const alpha=passed?1-clearance:1
    if(alpha<=.015)return
    const lift=passed&&move==='jump'?mix(.61,r.air,clamp(clearance*4,0,1)):.61
    const y=baseY-scale*(move==='jump'?78*size+lift*47:61)

    const colors=move==='jump'?['#ffcd79','#8de8da','#f4a6d7','#fff2bb','#c7b1f0','#f7a75f','#8de8da','#f3d18a','#ffb983']:
      ['#f58b52','#e9b36e','#62d8c4','#df8daf','#ba88d4','#ffbd63','#75cad4','#f4d591','#fd9a66']
    c.save();c.globalAlpha*=alpha
    if(move==='jump'){
      const span=scale*53
      // A hand-high crossing cord with a world-specific paper marker.
      stroke('#74404b',Math.max(1.8,scale*2.1),x-span,y+scale*10,x-span*.48,y-scale*2,x+span*.48,y+scale*2,x+span,y-scale*9)
      stroke('#ffe4a0',Math.max(2.3,scale*3.1),x-span,y+scale*8,x-span*.48,y-scale*4,x+span*.48,y,x+span,y-scale*11)
      if(r.i===0){
        poly(colors[slot],[x-scale*12,y-scale*2,x,y-scale*19,x+scale*12,y-scale*2,x,y+scale*11],wood,1.2)
        stroke(cream,1.1,x,y-scale*19,x,y+scale*20)
      }else if(r.i===1){
        for(let j=-1;j<=1;j++){
          const bx=x+j*scale*15
          c.beginPath();c.arc(bx,y+scale*2,scale*7,0,TAU);c.fillStyle=colors[slot];c.fill()
          stroke(wood,1.2,bx-scale*5,y+scale*4,bx+scale*5,y+scale*4)
        }
      }else if(r.i===2){
        for(let j=-1;j<=1;j++){
          const bx=x+j*scale*12
          c.beginPath();c.moveTo(bx,y-scale*13);c.quadraticCurveTo(bx+scale*9,y,bx,y+scale*10);c.quadraticCurveTo(bx-scale*8,y,bx,y-scale*13)
          c.fillStyle=colors[slot];c.fill();ellipse('#eaffdb',bx-scale*2,y-scale*4,scale*1.7,scale*2.5)
        }
      }else if(r.i===3){
        poly('#e9c27f',[x-scale*17,y-scale*11,x,y-scale*17,x+scale*16,y-scale*8,x+scale*3,y+scale*7],wood,1)
        stroke('#fff0cb',1.2,x-scale*9,y-scale*7,x+scale*4,y-scale*6)
      }else if(r.i===4){
        for(let j=0;j<5;j++){
          const a=j*TAU/5,px=x+cos(a)*scale*10,py=y+sin(a)*scale*7
          ellipse(j%2?'#e9a2dc':'#c294df',px,py,scale*5,scale*3,a)
        }
        ellipse('#ffe29a',x,y,scale*3.1,scale*3.1)
      }else if(r.i===5||r.i===7){
        stroke('#75504c',scale*2,x,y-scale*23,x,y-scale*10)
        ellipse(colors[slot],x,y,scale*11,scale*11);ellipse('#fff3c1',x,y,scale*5,scale*5)
      }else if(r.i===6){
        stroke('#fff0c6',scale*3,x-scale*15,y-scale*5,x+scale*15,y-scale*5)
        for(let j=0;j<4;j++)stroke(colors[slot],1.5,x-scale*13+j*scale*8,y-scale*8,x-scale*11+j*scale*8,y+scale*6)
      }else{
        stroke('#70434b',scale*2,x-scale*18,y-scale*7,x+scale*18,y-scale*7)
        for(let j=-1;j<=1;j++)poly(colors[slot],[x+j*scale*12,y-scale*6,x+j*scale*12+scale*8,y-scale*6,x+j*scale*5,y+scale*7])
      }
      radial(Number.isFinite(x)?x:W*.5,Number.isFinite(y)?y:H*.6,Number.isFinite(scale*30)?Math.max(1,scale*30):30,colors[slot]+'66')
    }else{
      const span=scale*78,top=y-scale*6
      stroke('#70434b',Math.max(1.8,scale*2),x-span,top,x+span,top+sin(t*1.4)*scale*2)
      for(let j=0;j<7;j++){
        const px=x-span+j*span/3,py=top+sin(t*1.4+j*.27)*scale*2
        const w=scale*(6+(j+slot)%3),h=scale*(9+((j*3+slot)%4))
        poly(colors[slot],[px-w,py,px+w,py,px+w*.72,py+h,px-w*.74,py+h*1.08],wood,.7)
        if(r.i===1){ellipse('#f5cd75',px,py+h*.56,w*.34,w*.31);stroke(wood,.8,px-w*.2,py+h*.52,px+w*.2,py+h*.52)}
        else if(r.i===4){ellipse('#fff0be',px,py+h*.52,w*.22,w*.22)}
        else if(r.i===8)stroke('#f3dfae',.8,px-w*.35,py+h*.23,px+w*.35,py+h*.23)
      }
      for(let j=0;j<5;j++)ellipse(r.i===4?'#eb9cd6':'#f7ce83',x+sin(t+j*1.4)*span*.5,y+scale*(13+j*3),scale*1.8,scale*2.5,t+j)
    }
    c.restore()
  }
  function drawPlayer(r, t, interior, orbit) {
    const f=project(r,r.x,r.z,0,interior,orbit)
    const groundY=f.groundY
    const scale=clamp(f.unit/48,.85,1.9)
    const y=clamp(groundY,H*.48,H*.83) - (r.air||0)*(r.trial?47*scale:35)
    const walking=clamp(Math.hypot(r.moveX||0,r.moveZ||0),0,1)*sin(r.stride||0)
    const dir=cos(r.heading+orbit+(r.view===3?.29:0))<-.08?-1:1
    const activeNico=r.lead==='nico'||r.lead!=='lia'&&[0,2,4].includes(r.i)
    const activeX=W*.5, followerX=W*.5+46*scale*(dir>0?-1:1)
    const alone=r.i===8&&!r.cleared,aboard=!!r.sailing
    const carrying=r.quay?.active&&r.quay.d.phase==='carry'
    if(!aboard)ellipse('#1a173248',W*.5,groundY+5,52*scale,11*scale)
    const angle=.025*sin(t*1.8)-(r.moveX||0)*.025
    if(aboard)call('boat',W*.5,y+18*scale,scale*.92,angle,!!r.patched)
    const player=(nico,first)=>{
      const center=first?activeX:followerX
      const k=scale*(nico?.47:.59)
      const leap=aboard?null:leapPose(r,first,nico)
      const stride=aboard?0:walking*(first?1:.91)*(leap?1-leap.crest:1)
      const catching=r.trial?.move==='jump'&&first?clamp((r.air-.023)/.43,0,1):0
      const reach=nico?[22+stride*4,-36+2*sin(t*1.67)]:carrying?[28,-48]:[9+stride*11,-29+sin(t*1.57)*2]
      const seat=aboard?paperSeat(nico,scale*.92,paperRoll(t,angle)):null
      const x=aboard?W*.5+seat.x:center
      const feetY=y+((r.air||0)-(leap?.lift??r.air??0))*(r.trial?47*scale:35)
      if(leap){reach[0]-=11*leap.swing;reach[1]-=16*leap.swing}
      call('child',x,aboard?y+18*scale+seat.y:feetY-(first?0:5*scale),k,nico,aboard?(nico?-1:1):dir,stride,reach,0,{
        seated:aboard?1:0,idle:r.idle,fan:nico,duck:Math.max(r.duck,leap?.bend||0),catching,leap,lean:leap?.crest*.108||0,
        tilt:leap?1.08-.57*leap.swing:undefined})
    }
    if(!alone)player(!activeNico,false)
    player(!alone&&activeNico,true)
    if(carrying){
      const hx=activeX+16*scale*dir,hy=y-28*scale
      for(let j=0;j<4;j++){
        const f=(j+1)/5,px=hx+dir*f*W*.13,py=hy-14*sin(sceneT*4+j*1.8)-f*19
        stroke('#dcfbdbb8',1.8,px-dir*12,py+6,px,py,px+dir*10,py-4)
        ellipse(j%2?'#fff1b8':'#9de7d3',px,py,2.4,2.4)
      }
    }
    // The feet stay on the hand-drawn ramp; a little paper shadow follows a jump.
    if((r.air||0)>.04) {
      c.save(); c.globalAlpha=.3; c.translate(W*.5,groundY+4)
      c.scale(1,.27); ellipse('#201b35',0,0,35*scale,15*scale); c.restore()
    }
  }
  function drawMooring(r,t,orbit,pose){
    if(!pose)return
    const ship=pose.ship,match=pose.handoff||0,frame=paperHelm(W,H,t)
    const ground=project(r,r.x,r.z,0,false,orbit)
    const feet=clamp(ground.groundY,H*.48,H*.83)
    const base=clamp(ground.unit/48,.85,1.9)
    const stairs=pose.pier?paperSteps(project(r,r.x+pierStair.x,r.z+pierStair.z,0,false,orbit),base*.47,W):null
    stairs?.steps(c)
    const bx=mix(W*.5+ship.x*W*.075,W*.5-sin(frame.angle)*frame.offset,match)
    const by=mix(H*((pose.pier?.692:.786)-clamp(ship.y*.076,0,.22)),frame.y+cos(frame.angle)*frame.offset,match)
    const size=mix(clamp(Math.min(W,H)*(pose.pier?.00253:.00158),.55,2.14)*ship.scale,frame.size,match)
    const angle=mix(.025*sin(t*1.7)-(ship.roll||0),frame.angle,match)
    if(ship.visible&&size>.001){
      c.save();c.globalAlpha*=clamp(ship.scale,0,1)
      call('boat',bx,by,size,angle,!!r.patched);c.restore()
    }
    const dir=cos(r.heading+orbit+(r.view===3?.29:0))<-.08?-1:1
    for(const [name,person,nico] of [['lia',pose.lia,false],['nico',pose.nico,true]]){
      if(!person?.shown)continue
      const seat=person.seated,fold=paperSeat(nico,size,paperRoll(t,angle))
      const p=project(r,r.x+person.x,r.z+person.z,0,false,orbit)
      const primary=(r.lead==='nico')===nico
      const end=pose.landing?1:0
      const px=end?W*.5-(primary?0:46*base*dir):p.x
      const py=end?feet-(primary?0:5*base):p.groundY
      const factor=nico?.47:.59
      const k=mix(mix(base*factor,size*factor*.86,seat),frame.person*(nico?.88:1.03),match)
      const entry=person.entry,step=entry&&stairs?.project(entry)
      const x=step?step.x:mix(px,bx+fold.x,seat)
      const y=step?step.y:mix(py,by+fold.y,seat)-sin(PI*seat)*base*23
      const direction=end&&seat<.18?dir:cos(person.angle||0)>=0?1:-1
      const hand=nico?person.left:person.right
      const reach=hand?[hand[0]*67+2,-hand[1]*68]:nico?[22,-36]:[10,-28]
      if(step){
        const raised=entry.reach
        reach[0]=mix(reach[0],16,raised)
        reach[1]=mix(reach[1],-92,raised)
        c.save();stairs.behind(c)
      }
      call('child',x,y,k,nico,direction,person.walk||0,reach,0,{
        seated:person.sit,pierFeet:step?.feet,fan:nico,duck:(person.bend||r.duck)+.144*Math.abs(entry?.walk||0),
        glance:person.glance,talk:person.talk,lean:-(person.lean||0),
        size:mix(.61,.52,match),tilt:mix(1.01+(person.fanTurn||0)-.84*(entry?.reach||0),.98+sin(t*2.25)*.12,match)})
      if(step)c.restore()
    }
    stairs?.cheek(c)
    if(pose.mirrors){
      for(let j=0;j<3;j++){
        const x=W*(.23+j*.27),y=H*(.52+.03*sin(t+j*2))
        radial(x,y,Math.min(W,H)*.11,'#f8e2a74e')
        ring(x,y,Math.min(W,H)*(.026+.006*sin(t*2+j)),Math.min(W,H)*.014,'#fff2b5',2)
        star(x,y,Math.min(W,H)*.016,'#fff4c9',5)
      }
    }
    if(pose.depart){
      const x=bx,y=by
      c.save();c.globalAlpha=clamp(pose.pull,0,1)*.72*(1-match)
      for(let j=0;j<3;j++){
        const xx=W*(.28+j*.22),yy=H*.53
        stroke('#ffe9a4',2.2,xx,yy,x,y-18);star(xx,yy,Math.max(3,Math.min(W,H)*.013),'#fff1bd',5)
      }
      c.restore()
    }
  }
  function drawInteriorDetails(i,r,t,orbit) {
    // Wall grain and the world-specific hanging object share the room's coordinates.
    const beam=[]
    for(let x=-5.1;x<=5.1;x+=1.7) {
      const a=project(r,x,-3.72,3.03,true,orbit),b=project(r,x,3.72,3.03,true,orbit)
      beam.push(a,b)
      stroke('#74414a',2,a.x,a.y,b.x,b.y)
    }
    const backPoint=(x,y)=>project(r,x,-3.64,y,true,orbit)
    const plaque=backPoint(3.0,1.42)
    c.save(); c.translate(plaque.x,plaque.y); c.scale(plaque.scale*.72,plaque.scale*.72)
    poly('#65404b',[-47,-51,48,-51,48,52,-47,52])
    poly(i===2?'#83b49e':i===4?'#765286':'#e7bd81',[-41,-45,42,-45,42,46,-41,46])
    if(i===0) {
      // Guava bough and three fruit on a shop sign.
      stroke('#286447',4,-31,28,-9,8,14,14,30,-19)
      for(const [x,y] of [[-20,9],[4,22],[20,-6]]) {
        ellipse('#d16d49',x,y,10,9); ellipse('#f3c57e',x-2,y-3,4,3)
        stroke('#286447',1.5,x,y-9,x+2,y-13)
      }
      stroke('#286447',2,-27,-11,-14,-17,-4,-11,7,-17,17,-10)
    } else if(i===1) {
      call('bell',0,11,.44,.02*sin(t),true,.12)
      for(let j=-1;j<=1;j++) stroke('#76504a',1.8,j*18,-44,j*18,-27)
    } else if(i===2) {
      for(let j=-2;j<=2;j++) stroke(j===0?'#279f9a':'#9b6548',2,j*12,31,j*12,-31)
      stroke('#279f9a',3,-31,18,-16,10,1,15,16,2,33,7)
    } else if(i===3) {
      poly('#fff0c8',[-34,-29,34,-29,34,28,-34,28])
      poly('#738189',[-27,18,-15,-1,-5,9,9,-14,27,10,27,20,-27,20])
      ellipse('#cc8054',17,-17,4,4)
    } else if(i===4) {
      for(let j=0;j<8;j++) {
        const a=j*TAU/8+t*.03
        ellipse(j%2?'#a478c4':'#e59ed2',cos(a)*19,sin(a)*17,7,3,a)
      }
      ellipse('#ffd98f',0,0,5,5)
    } else if(i===7) {
      poly('#3b5965',[-15,36,-11,-35,11,-35,15,36])
      poly('#e5c58d',[-18,-35,0,-52,18,-35])
      poly('#d18a55',[-10,-10,-7,-30,7,-30,10,-10])
      ellipse('#fff4b0',0,-21,4.2,3.4)
      c.save();c.globalAlpha=.48
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(0,-21,24+j*18,9+j*7,-.12,0,PI*.72)
        c.strokeStyle='#fff0bc';c.lineWidth=1.5-j*.25;c.stroke()
      }
      c.restore()
    } else if(i===8) {
      stroke('#70434b',5,0,27,0,-22)
      for(let j=0;j<4;j++){
        const a=j*PI/2+t*.03
        stroke(j%2?'#e58c50':'#f3c57f',4,0,-22,cos(a)*33,-22+sin(a)*33)
        poly('#f5d7a2',[cos(a)*33,-22+sin(a)*33,cos(a+1.18)*12-5,-22+sin(a+1.18)*12,cos(a+2.35)*6,-22+sin(a+2.35)*6])
      }
      stroke('#70434b',2,-40,14,39,14)
      for(let j=0;j<3;j++){
        const x=-26+j*25
        poly(j%2?'#e8986a':'#8cb6bb',[x,-20,x+15,-18,x+13,4,x,2])
      }
    } else {
      ellipse('#fff0b1',0,0,17,17); ellipse('#7a4c59',7,-6,15,17)
      for(let j=0;j<7;j++) star(cos(j*TAU/7)*30,sin(j*TAU/7)*30,2.2,'#fff1bf')
    }
    c.restore()
  }

  // Keep animated people, landmarks, foil and insects live. The printed town
  // can be reused for a few frames while the observer is standing still.
  const plate=document.createElement('canvas')
  const brush=plate.getContext('2d',{alpha:false})
  let cached='',stamp=-1
  function renderWalk(r, t, width, height, orbit = 0,still=false) {
    W = Math.max(1,width); H = Math.max(1,height); sceneT = t || 0
    const i = clamp(Math.floor(r.i||0),0,8), interior = r.zone === 'inside'
    const horizon = Math.max(125,H*.51), p=planet[i]
    c.save(); c.clearRect(0,0,W,H); c.lineCap='round'; c.lineJoin='round'
    const moving=!interior&&!still&&r.idle
    const stable=!moving&&!(i===8&&r.quay?.glow>2)&&!r.sailing&&!r.cinematic&&!r.quay?.active&&Math.abs(r.vx)+Math.abs(r.vz)<.002
    const key=[W,H,i,r.zone,r.view,r.tracing||0,Number(r.x||0).toFixed(2),Number(r.z||0).toFixed(2),Number(orbit||0).toFixed(3),r.quay?.d?.windMask||0,r.quay?.d?.lensMask||0,r.quay?.d?.phase||'',r.quay?.d?.reveal||0,r.lead||'',Math.round((r.duck||0)*10),c.canvas.width,c.canvas.height].join('/')
    if(stable&&cached===key&&sceneT>=stamp&&sceneT-stamp<.11){
      c.drawImage(plate,0,0,W,H)
    }else{
      drawSky(i,horizon,sceneT)
      const landing=landingScene(r,still)
      if(!interior){
        c.save()
        if(terrain[i]!=='water')c.globalAlpha*=1-(landing?.handoff||0)
        tepicPaper(c,W,H,sceneT,{horizon:.484,planets:[],extend:true,shift:.64*sin(r.x/6)})
        c.restore()
      }
      paperSkySignature(c,r,W,H,sceneT)
      drawOuterWorld(r,sceneT,landing)
      if(moving){c.save();paperGround(c,moving,i,W,H)}
      c.save();if(landing?.landing)c.globalAlpha*=1-clamp(landing.outer,0,1)
      if (interior) {
        roomGround(i,r,horizon,orbit)
        drawInteriorDetails(i,r,sceneT,orbit)
        drawWorldProps(i,r,sceneT,true,orbit)
      } else {
        ground(i,r,horizon,orbit)
        drawGroundTexture(i,r,false,orbit)
        if(i===4)streamBed(r,sceneT,orbit)
        drawWorldProps(i,r,sceneT,false,orbit)
      }
      c.restore()
      if(stable){
        if(plate.width!==c.canvas.width||plate.height!==c.canvas.height){
          plate.width=c.canvas.width;plate.height=c.canvas.height
        }
        brush.drawImage(c.canvas,0,0)
        cached=key;stamp=sceneT
      }else cached=''
    }
    // Small flying life moves on its own track, with depth under the navigation layer.
    paperWeather(c,r.idle,i,W,H,interior)
    if(i===4){
      for(let n=0;n<17;n++){
        const wind=1+.25*sin(sceneT*.31+r.x*.2),u=(n*.173+sceneT*.012*wind+1.2)%1
        const x=W*(.1+u*.8)+W*.018*sin(sceneT*.55+n*2.1)
        const y=H*(.255+(n%5)*.047)+H*.019*sin(sceneT*.53+n*1.8)
        const s=.24+.1*(n%3)
        grove.petal(x,y,s,sceneT*.65+n*.8,n%4===0?'#f5d2eb':n%2?'#d58bd5':'#ae76c9')
        if(n%4===1)stroke('#f0bfe365',1,x-s*9,y+6,x+s*13,y+4)
      }
    }else for(let n=0;n<4;n++) {
      const x=W*(.16 + ((n*.217 + sceneT*.013*(n%2?1:-1) + 1)% .7))
      const y=H*(.34+.12*sin(n*2.1+sceneT*.48)), s=.21+.035*(n%3)
      c.save(); c.translate(x,y); c.scale(s,s); c.rotate(.08*sin(sceneT+n))
      {
        poly('#ae6b51',[-26,4,-8,-4,12,-1,30,-9,19,8,0,11]);
        poly('#eab36a',[-4,0,2,-12,9,0,4,7]);
      }
      c.restore()
    }
    const pose=landingScene(r,still)
    if(!pose?.landing||pose.outer<.96){
      c.save()
      if(pose)c.globalAlpha*=1-pose.outer
      places[r.i]?.(c,r,sceneT,{w:W,h:H,interior,orbit,still,point:(x,z,y=0)=>project(r,x,z,y,interior,orbit)})
      c.restore()
    }
    if (Array.isArray(r.nodes)&&!pose) {
      for (const node of r.nodes) drawNode(node,r,sceneT,interior,orbit)
    }
    if(!pose&&r.trial)drawTrial(r,sceneT,interior,orbit)
    if(pose)drawMooring(r,sceneT,orbit,pose)
    else drawPlayer(r,sceneT,interior,orbit)
    if(r.guide&&!r.sailing){
      const pos=scoutPoint(r,sceneT),q=project(r,r.x+pos.x,r.z+pos.z,pos.h,interior,orbit)
      call('bird',clamp(q.x,W*.14,W*.86),clamp(q.y,H*.27,H*.69),clamp(q.scale*.59,.346,.905),pos.dir)
    }
    if(moving)c.restore()
    // Foreground paper flecks and a thin vignette emphasize the little theatre stage.
    for(let n=0;n<24;n++) {
      const side=n%2?1:-1, x=W*(.5+side*(.36+hash(n+8)*.14)), y=H*(.87+hash(n+44)*.1)
      ellipse(n%3?'#ffdc9b87':'#b85d4d96',x,y,1.1+hash(n)*1.7,.9)
    }
    const vignette=c.createLinearGradient(0,0,0,H)
    vignette.addColorStop(0,'#130f2a1b'); vignette.addColorStop(.22,'#130f2a00'); vignette.addColorStop(.76,'#130f2a00'); vignette.addColorStop(1,'#130f2a36')
    c.fillStyle=vignette; c.fillRect(0,0,W,H)
    c.restore()
  }
  return renderWalk
}
