// Quiet world-specific landmarks and brief paper-cut celebrations for Canvas scenes.
export function artesPaper(c,tools={},grove=null){
  const use=(name,...args)=>{if(typeof tools[name]==='function')return tools[name](...args)}
  const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
  function line(color,size,...p){
    c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.strokeStyle=color;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.stroke()
  }
  function oval(color,x,y,rx,ry=rx,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=color;c.fill()}
  function glow(x,y,r,col){use('glow',x,y,r,col)}
  function ambience(i,t){
    c.save();c.globalAlpha=.64
    if(i===0){
      // Pale wind ribbons stay outside the active hoops and leave the players clear.
      for(let j=0;j<5;j++){
        const y=-325+j*25,dx=18*sin(t*.42+j)
        line(j%2?'#a9d9d98b':'#ffe1a087',1.2,-350,y,-245+dx,y-7,-110+dx*.4,y+2,24,y-5,183-dx,y+3,335,y-5)
      }
    }else if(i===1){
      // Bell-rope stitching joins the three towers as one real place.
      for(const x of [-226,0,226]){
        line('#583d49',2,x,-316,x,-194)
        for(let j=0;j<4;j++)oval(j%2?'#f0c883':'#bd7a57',x-18+j*12,-278+3*sin(t+j+x),2,3)
      }
      line('#f1c88d91',1.4,-286,-214,-206,-228,-127,-215,0,-229,128,-216,207,-228,286,-213)
    }else if(i===2){
      // Irregular damp glints surround the cistern court, away from the three gauges.
      for(let j=0;j<10;j++){
        const x=-302+j*67,y=-105+12*sin(j*1.7)
        line(j%2?'#8be3d2aa':'#f0d28c88',1.4,x,y,x+23+8*sin(t+j),y-2,x+49,y+sin(t*.7+j)*2)
      }
      for(const side of [-1,1]){
        line('#4b7775',3,side*267,-72,side*294,-98,side*322,-88)
        oval('#a5ddd2aa',side*300,-93,3,2)
      }
    }else if(i===3){
      // Soft pencil folds and a spare picture rail make the moving kitchen feel occupied.
      line('#78465382',1.5,-286,-304,-166,-294,-42,-306,93,-294,231,-303,286,-293)
      for(let j=0;j<4;j++){
        const x=-235+j*156,y=-281+6*sin(t*.23+j)
        line('#70414b',2,x,y,x,y+24)
        line('#d18a5a',2,x-22,y+25,x+22,y+25)
        if(j%2===0){line('#f0cb8d',1.3,x-14,y+8,x+14,y+8);line('#f0cb8d',1.3,x-14,y+16,x+14,y+16)}
      }
    }else if(i===5){
      // A short, thin sunset trail glances past the lamp without crossing the stools.
      c.save();c.globalAlpha=.35
      for(let j=0;j<3;j++){
        const y=-250+j*24,x=155+12*sin(t*.22+j)
        line(j%2?'#f7c97978':'#ffdfa286',1.05,x,y,x+42,y-4,x+88,y+1)
      }
      for(let j=0;j<3;j++)use('star',192+j*38,-260+7*sin(t+j),1.8,'#fff0bd')
      c.restore()
    }else if(i===6){
      line('#dba96f81',1.4,-260,-280,-260,46,260,46,260,-280)
      for(let j=0;j<5;j++){
        const x=-203+j*101
        oval(j%2?'#fff0bd8b':'#f4bf7781',x,-213+3*sin(t*.55+j),2.1,2.1)
      }
    }
    c.restore()
  }
  function moment(i,s,t){
    const hit=clamp(Math.max(s.hit||0,s.done?.46:0))
    const lamp=clamp(Math.max(s.sunset||0,s.wait||0,s.done?.48:0))
    const cistern=clamp(Math.max(s.wheel||0,s.done?1:0))
    if(i===1&&(s.ring||0)>.08){
      const x=(s.flash-1)*157,y=-110,ring=s.ring
      c.save();c.globalAlpha=.24+.55*ring
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(x,y,35+j*34+(1-ring)*26,12+j*13,0,PI,TAU)
        c.strokeStyle=j%2?'#bff8ee':'#ffe5aa';c.lineWidth=2.3-j*.35;c.stroke()
      }
      c.restore()
    }
    if(i===2&&cistern>.025){
      const power=Math.max(cistern,hit*.76)
      c.save();c.globalAlpha=clamp(power*1.2)
      for(let j=0;j<3;j++){
        const x=-155+j*155,top=-29
        const bend=sin(t*3+j*1.7)*20
        c.beginPath();c.moveTo(x,top)
        c.bezierCurveTo(x+bend,top-30*power,x+sin(t*2+j)*30,top-64*power,x+sin(t+j)*13,top-102*power)
        c.strokeStyle=j===1?'#abf5e2':'#75d9ce';c.lineWidth=3.6;c.lineCap='round';c.stroke()
        glow(x+sin(t*2+j)*13,top-102*power,17*power,'#a8f5db8b')
        for(let d=0;d<4;d++)oval(d%2?'#d5f6d6':'#fff0b3',x+bend*d*.3+sin(t*4+j+d)*8,top-23*power-d*17*power,2.3,3)
      }
      c.restore()
    }
    if(i===3&&hit>.04&&!s.done){
      const pulse=.72+.28*sin(t*4)
      c.save();c.globalAlpha=hit*.72
      for(const [x,dir] of [[-116,-1],[116,1]]){
        glow(x,-118,65*pulse,'#ffd78d68')
        oval('#49334d9a',x,-184,23,24)
        line('#49334d9a',18,x,-163,x+dir*3,-113)
        line('#49334d9a',12,x,-145,x+dir*28,-130,x+dir*45,-145)
        line('#49334d9a',11,x,-114,x-dir*18,-82,x-dir*21,-50)
        line('#49334d9a',11,x,-114,x+dir*17,-82,x+dir*20,-50)
        use('star',x+dir*54,-148,4,'#ffedb9')
      }
      c.restore()
    }
    if(i===4&&hit>.025&&grove){
      const bloom=clamp(.18+hit*.78)
      c.save();c.globalAlpha=bloom*.58
      for(const x of [-285,-210,-135,135,210,285]){
        glow(x,-139,44+34*hit,'#c991ed58')
        for(let j=0;j<3;j++)grove.petal(x+sin(t*2+j+x)*28,-150+j*15, .6+.18*hit,t+j*1.8,'#f1c0e7')
      }
      c.restore()
    }
    if(i===5&&lamp>.02&&s.lampShot===undefined){
      const a=[2,6,3][Math.min(2,s.phase||0)]*PI/4,target=186*sin(a),y=57*cos(a)-7
      c.save();c.globalAlpha=.25+.54*lamp
      const beam=c.createLinearGradient(186,-143,target,y)
      beam.addColorStop(0,'#fff0b9bd');beam.addColorStop(.55,'#ffc86454');beam.addColorStop(1,'#ffc86400')
      c.fillStyle=beam;c.beginPath();c.moveTo(174,-142);c.lineTo(198,-142);c.lineTo(target+55,y+8);c.lineTo(target-55,y+8);c.closePath();c.fill()
      glow(target,y,54*lamp,'#fff0b681')
      for(let j=0;j<8;j++)use('star',target+(j-3.5)*15,y+sin(t*3+j)*13,2.6,'#fff1c0')
      c.restore()
    }
    if(i===6&&(s.notch||s.done)){
      const draw=clamp(s.notch?1:s.ink||0)
      c.save();c.globalAlpha=.5+.45*draw
      glow(0,-74,92,'#ffce738c')
      use('star',0,-100,8+3*sin(t*3),'#fff3b8')
      c.restore()
    }
    if(i===0&&hit>.03){
      c.save();c.globalAlpha=.22+.46*hit
      for(let j=0;j<3;j++){
        const x=(j-1)*116,y=-280-24*sin(t*2+j),dir=j%2?1:-1
        use('cometa',x,y,.34+.07*j,dir*.22*sin(t+j),['#ef8e54','#b7e7d8','#e98fc7'][j])
        line('#fff1c3b3',1.4,x-80,y+28,x-35,y+22,x+21,y+31,x+80,y+24)
      }
      c.restore()
    }
  }
  return {ambience,moment}
}
