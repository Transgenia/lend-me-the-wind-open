// Original, local acoustic sketches. The arrival scene and the walk share the
// same clock, so a visitor does not hear the same first sound at each cut.
const clamp=(x,a=0,b=1)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):a
const streets=['kites','bells','cisterns','memories','garden','lamp','hallway','shutters','roofs']
// Relative energy in the air, water, leaves and interior, then the wind cutoff.
// The quiet origin / canal voices sit underneath the original fountain.
const beds={
  courtyard:[.12,.08,.044,.086,490],canal:[.115,.195,.032,.061,390],
  kites:[.211,.022,.059,.058,677],bells:[.197,.022,.028,.079,636],
  cisterns:[.13,.34,.035,.066,482],memories:[.079,.019,.055,.187,385],
  garden:[.156,.094,.174,.055,555],lamp:[.105,.012,.024,.114,354],
  hallway:[.044,.024,.02,.168,332],shutters:[.185,.144,.095,.104,542],
  roofs:[.245,.028,.147,.086,590],paper:[.059,.033,.039,.126,355],
  'windows-home':[.095,.017,.068,.093,397],
  water:[.068,.255,.018,.043,411],air:[.313,.014,.049,.022,818],stars:[.109,0,.007,.141,361]
}
function landscape(mode,world,zone,medium){
  if(mode==='sail')return medium==='air'||medium==='stars'?medium:'water'
  if(mode==='ending'||mode==='haven')return 'canal'
  if(mode==='end'||mode==='epilogue')return 'windows-home'
  if(['bridge','bench','promise','moving','sheet'].includes(mode))return 'paper'
  if(mode==='sky'||mode==='homebound')return 'stars'
  if(mode==='home'||mode==='gift'||mode==='hands'||zone==='patio')return 'courtyard'
  if(mode==='roam'&&['tiles','bakery','bridge','shade'].includes(zone)){
    return zone==='tiles'?'roofs':zone==='bakery'?'hallway':'shutters'
  }
  if(mode==='crossing'||mode==='winch')return 'air'
  if(['disembark','roofs','carry','rope'].includes(mode))return 'roofs'
  if(['windowLanding','windows','lens','map','reveal'].includes(mode))return 'shutters'
  if(['return','arrived'].includes(mode))return 'canal'
  return streets[world]||'courtyard'
}

export function ambienceProfile({mode='cover',world,zone='',medium='water',speed=0,turn=0,story=false,still=false,task='',volume=.11,muted=false,tension}={}){
  const sound=landscape(mode,world,zone,medium)
  const inside=zone==='inside'&&mode!=='sail'
  const activity=clamp(speed),motion=still?.67:1
  const [breeze,ripple,leaves,hush,tone]=beds[sound]
  const action=task==='side'||['rope','carry','lens','map'].includes(task)
  const silent=muted||volume<=0||mode==='pause'||mode==='cover'
  // A real zero is the first instant of a held line. An absent tension
  // means the player released it. Neither gesture restarts the phrase.
  const reel=world===0&&mode==='play'&&sound==='kites'
  const pull=reel&&Number.isFinite(tension)?clamp(tension):null
  const quiet=silent?0:clamp(volume,0,.22)*(story?.23:action?.46:reel?(pull===null?.78:.57):1)
  const accents=quiet>0&&!story&&!action&&(mode!=='play'||reel)&&mode!=='title'
  const bell=sound==='bells'&&accents?1:0
  return {
    mode,world,zone,medium,task,sound,inside,activity,accents,bell,reel,pull,level:quiet,still:!!still,
    wind:breeze*(inside?.28:1)*(.88+.69*activity)*motion,
    water:ripple*(inside?.54:1)*(.92+.4*activity)*motion,
    leaf:leaves*(inside?.42:1)*(.8+.88*activity)*motion,
    room:hush*(inside?1.57:1)*motion,pan:Number.isFinite(turn)?clamp(turn,-1,1)*.38:0,
    frequency:(tone+activity*(sound==='air'?552:308)+(pull||0)*264)*(inside?.65:1),
    key:[mode,world,zone,medium,task].join('|')
  }
}

// Seeded, decorrelated stereo grains. Lapping and flutter are shaped in real
// time, independently of the loop period. Each buffer has a quiet seam.
function grains(ctx){
  const rate=Math.min(ctx.sampleRate||24000,24000)
  const buffer=ctx.createBuffer(2,Math.floor(rate*6.187),rate)
  let seed=356927
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1)
  for(let ch=0;ch<2;ch++){
    const samples=buffer.getChannelData(ch)
    let slow=0,fast=0
    for(let i=0;i<samples.length;i++){
      const x=random()
      slow+=.071*(x-slow);fast+=.46*(x-fast)
      const seam=Math.min(1,i/90,(samples.length-1-i)/90)
      samples[i]=(.77*slow+.37*fast+.15*x)*seam
    }
  }
  return buffer
}

export function createAmbience(ctx,output){
  const silent=()=>{}
  if(!ctx||!output)return {update:silent,dispose:silent,chime:silent}
  let disposed=false,profile,previous='',lastPhrase=-1,beat=0,hinge=0
  let nextAccent=0,nextBreeze=0,seed=0x970146,step=0
  let kiteRoot=0
  const strings=[196,246.94,293.66,329.63,392,493.88,587.33]
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const targets=new Map(),nodes=[]
  const own=x=>{nodes.push(x);return x}
  const gain=(to,amount=0)=>{
    const g=own(ctx.createGain());g.gain.value=amount;g.connect(to);return g
  }
  const pan=to=>{
    if(!ctx.createStereoPanner)return to
    const p=own(ctx.createStereoPanner());p.connect(to);return p
  }
  const filter=(to,type,hz,q)=>{
    const f=own(ctx.createBiquadFilter())
    f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(to);return f
  }
  const hold=(p,at)=>{
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at)
    else{const v=p.value;p.cancelScheduledValues(at);p.setValueAtTime(v,at)}
  }
  const target=(param,x,time=.2,threshold=.002)=>{
    if(!param||!Number.isFinite(x))return
    const old=targets.get(param)
    if(old===x||(old!==undefined&&x!==0&&Math.abs(x-old)<threshold))return
    const now=ctx.currentTime
    hold(param,now);param.setTargetAtTime(x,now,time);targets.set(param,x)
  }
  const master=gain(output),airPan=pan(master),effects=gain(master)
  const noise=own(ctx.createBufferSource())
  noise.buffer=grains(ctx);noise.loop=true
  const layers={}
  for(const [key,type,hz,q] of [
    ['wind','lowpass',580,.47],['water','bandpass',428,.79],
    ['leaf','bandpass',2750,.74],['room','lowpass',285,.52]
  ]){
    const level=gain(airPan)
    const f=filter(level,type,hz,q)
    noise.connect(f)
    layers[key]={level:level.gain,frequency:f.frequency}
  }
  // Two small resonant instruments with independent positions. Change
  // excitation, tuning and decay at a stroke instead of creating nodes per frame.
  const voices=Array.from({length:2},()=>{
    const side=pan(effects)
    const level=gain(side)
    const rasp=filter(level,'bandpass',650,1.4)
    noise.connect(rasp)
    const tones=Array.from({length:3},()=>{
      const g=gain(side)
      const oscillator=own(ctx.createOscillator())
      oscillator.type='sine';oscillator.frequency.value=240
      oscillator.connect(g);oscillator.start()
      return {hz:oscillator.frequency,level:g.gain}
    })
    return {side,level:level.gain,rasp,tones}
  })
  noise.start()

  function envelope(param,t,peak,attack,decay,swell=false){
    hold(param,t)
    param.setValueAtTime(param.value,t)
    param.linearRampToValueAtTime(peak,t+attack)
    // A gust gathers and rolls on after it crests. A struck object releases
    // much faster, leaving only its resonance.
    if(swell)param.linearRampToValueAtTime(peak*.57,t+attack+decay*.26)
    param.exponentialRampToValueAtTime(Math.max(peak*(swell?.04:.002),.00001),t+attack+decay*.82)
    param.linearRampToValueAtTime(0,t+attack+decay)
  }
  function panVoice(v,x){
    if(v.side.pan)target(v.side.pan,clamp(x,-.71,.71),.045,.02)
  }
  function tone(voice,hz,volume,decay,pan,ratios=[1,2.013,3.86],slide=1,attack=.012,glide=decay*.39){
    const t=ctx.currentTime
    panVoice(voice,pan)
    voice.tones.forEach((o,j)=>{
      const fundamental=hz*ratios[j]
      o.hz.cancelScheduledValues(t);o.hz.setValueAtTime(fundamental,t)
      if(slide!==1)o.hz.exponentialRampToValueAtTime(fundamental*slide,t+attack+glide)
      envelope(o.level,t,volume*[1,.31,.131][j],attack,decay*[1,.69,.41][j])
    })
  }
  function rustle(v,start,end,amp,life,pan,q=1.2,attack=.024){
    const t=ctx.currentTime,f=v.rasp.frequency
    panVoice(v,pan)
    v.rasp.Q.setValueAtTime(q,t)
    f.cancelScheduledValues(t);f.setValueAtTime(start,t)
    f.exponentialRampToValueAtTime(end,t+life*.72)
    envelope(v.level,t,amp,attack,life,life>.25)
  }
  function creak(v,opening,side,level){
    const t=ctx.currentTime
    const length=opening?.58:.39
    // Pressure on a hinge rises in little slips. Irregular changes in
    // friction keep the wood from sounding like a pure pitch slide.
    const slips=[.08,.34,.15,.86,.46,1,.32,.57,0]
    const pitch=[1,.984,1.038,1.022,1.068,1.056,1.11,1.08,1.097]
    const speed=opening?1:-1
    rustle(v,opening?796:1030,opening?1137:619,.48*level,length*.68,side,5.2,length*.27)
    v.tones.forEach(({hz,level:amp},k)=>{
      const root=(opening?394:451)*[1,1.72,2.31][k]
      const power=level*[.035,.026,.011][k]
      hz.cancelScheduledValues(t);hz.setValueAtTime(root,t)
      hold(amp,t);amp.setValueAtTime(0,t)
      for(let j=0;j<slips.length;j++){
        const at=t+length*(j+1)/slips.length
        hz.linearRampToValueAtTime(root*(1+speed*(pitch[j]-1)),at)
        amp.linearRampToValueAtTime(power*slips[j],at)
      }
    })
  }
  function chime(index=1,velocity=.06){
    if(disposed||!profile?.bell||!Number.isFinite(velocity)||velocity<=0)return
    const pitches=[329.63,392,440,587.33,659.26,880]
    const k=Math.abs(index|0)%pitches.length
    const v=voices[beat%2],side=(random()-.5)*1.17,amp=clamp(velocity,0,.18)
    tone(v,pitches[k],amp,3.7,side,[1,2.734,4.191],1,.008)
    rustle(v,2586,870,amp*.91,.094,side,3.9,.004)
  }
  function stopAccents(fade){
    // Close both resonators when a line of dialogue, the puzzle or a new
    // landscape takes over. Muted notes cannot resume in the next scene.
    const t=ctx.currentTime
    for(const v of voices)for(const param of [v.level,...v.tones.map(o=>o.level)]){
      hold(param,t);param.linearRampToValueAtTime(0,t+fade)
    }
  }
  function accent(p){
    const a=voices[beat%2],b=voices[1-beat%2]
    const left=beat%2?-1:1,side=left*(.23+random()*.42)
    const level=p.still?.69:1
    let gap=3
    switch(p.sound){
      case 'bells':{
        // A few wind-chime answers, with the last note left ringing over the
        // square. Phrase length, direction and rests shift with the breeze.
        if(!step){
          lastPhrase=(lastPhrase+1+Math.floor(random()*3))%4
          step=random()<.52?2:3
        }
        const pick=(lastPhrase+step+(beat%2?0:2))%6
        chime(pick,level*(.07+.032*random())*(p.inside?1.14:1))
        gap=--step===0?3.9+random()*3.7:.54+random()*.68
        break
      }
      case 'shutters':
      case 'windows-home':{
        // An opening hinge, a lighter catch, then the answering wooden
        // shutter from the far side. Never mask the final pair of knocks.
        if(p.sound==='windows-home')return 12
        const h=hinge%4,direction=h<2?-.53:.46
        if(h%2===0){
          creak(a,h===0,direction,level)
          gap=(h===0?.57:.39)+random()*.09
        }else{
          tone(a,144+24*random(),.12*level,.27,direction,[1,1.95,3.74],.93,.006)
          rustle(a,1236,250,.68*level,.19,direction,1.06,.009)
          gap=h===1?1.93+random()*2.14:5+random()*4
        }
        hinge++;break
      }
      case 'water':
      case 'cisterns':
      case 'canal':{
        const hollow=p.sound==='cisterns'
        const drop=385+random()*243
        if(hollow){
          rustle(a,1170,654,.26*level,.36,side,1.4,.019)
          tone(a,drop,.096*level,.23,side,[1,1.82,3.13],1.86,.003,.031)
          tone(b,drop*1.75,.027*level,.82,-side,[1,1.84,3.11],1,.065)
        }else{
          rustle(a,365,151,.41*level,1.26+random()*.51,side,1,.41+random()*.29)
          rustle(b,1260,358,.16*level,1.16,-side,1.17,.68)
          if(beat%3!==2)tone(b,drop,.037*level,.19,-side,[1,1.92,3.8],1.72,.005,.026)
        }
        gap=hollow?1.34+random()*1.8:1.76+random()*2.3
        break
      }
      case 'air':
        rustle(a,370,1108,.47*level,1.95,side,1.34,.72)
        rustle(b,1700,664,.19*level,1.16,-side,.76,.42)
        gap=2.27+random()*2.84;break
      case 'stars':
      case 'lamp':{
        const space=p.sound==='stars',h=space?[147,196,220,165][beat%4]:217+2*random()
        tone(a,h,.095*level,4.42,side,[1,2.993,4.014],1.011,.85)
        tone(b,h*1.496,.062*level,3.8,-side,[1,2.05,4.03],.995,.66)
        if(!space)rustle(a,1412,290,.32,.47,side)
        gap=space?3.2+random()*2.27:5.42+random()*3.17;break
      }
      case 'garden':
        rustle(a,2812,1160,.28*level,1.16,side,.92,.43)
        rustle(b,812,340,.28*level,1.86,-side,.77,.69)
        if(beat%3===1)tone(b,1420,.036*level,.38,-side,[1,1.76,2.32],1.47,.054)
        gap=1.3+random()*3.21;break
      case 'kites':{
        // A wooden spool and a high, wind-bowed string answer each other.
        // The gaps are part of the music. A hand on the reel softens it,
        // leaving room for the separate timing and release feedback.
        const reply=beat%2===1
        if(!reply)kiteRoot=(kiteRoot+1+Math.floor(random()*3))%4
        const root=p.inside?kiteRoot%3:kiteRoot
        const note=root+(reply?(p.inside?2:3):0)
        const pitch=strings[note]
        const attack=p.reel?.16:reply?.235:p.inside?.017:.029
        const tail=p.inside?1.84:reply?3.27:2.51
        const amount=p.reel?.095:reply?.094:p.inside?.112:.124
        tone(a,pitch,amount*level,tail,side*.62,[1,2.002,3.011],.998,attack)
        if(!reply&&!p.reel){
          rustle(a,1320,483,(p.inside?.108:.17)*level,.82,side*.62,1.4,.165)
          tone(b,pitch*.5,.049*level,2.87,-side*.45,[1,2.008,3.02],1.003,.114)
        }
        gap=p.reel?2.15+random()*1.66:reply?2.97+random()*2.46:.89+random()*.66
        break
      }
      case 'memories':
        // A wooden pendulum ticking in a room with packed-up dishes.
        tone(a,beat%2?467:616,.074*level,.118,side*.49,[1,2.57,4.11],.79,.004)
        rustle(a,913,496,.34*level,.136,side*.49,2,.005)
        gap=1.18;break
      case 'roofs':
        rustle(a,1340,320,.33*level,.71,side,1.5,.16)
        tone(b,176,.056*level,.418,-side,[1,1.53,3.64],.81,.021)
        gap=2.51+random()*3.6;break
      case 'hallway':
      case 'paper':
        rustle(a,1928,777,.31*level,.432,side,.91,.136)
        gap=3.57+random()*5;break
      default:
        rustle(a,511,351,.27*level,1.12,side,1.5,.22)
        gap=3.78+random()*3.63
    }
    beat++
    return gap*(p.still?1.38:1)/(1+.275*p.activity)
  }
  function update(input={}){
    if(disposed)return
    const p=ambienceProfile(input),t=ctx.currentTime
    const scene=p.sound+(p.inside?'-in':'-out')+(p.reel?'-reel':'')
    const changed=scene!==previous
    const enabled=profile?.accents!==p.accents
    if(changed||enabled){
      if(profile)stopAccents(p.accents?.2:.035)
      nextAccent=t+(changed?.49:.84)
      nextBreeze=0
      if(changed){beat=hinge=step=0;previous=scene}
    }
    profile=p
    // The original courtyard mixer (no world index) sends at .84. The
    // planets' mixer sends at .42. Match their post-fader ambience levels.
    const trim=p.world===undefined?.89:1.78
    target(master.gain,p.level*trim,p.level===0?.012:input.story?.071:p.reel?.105:.39,.0005)
    target(effects.gain,p.accents?1:0,p.accents?.19:.018)
    if(!p.level)return
    if(t>=nextBreeze||changed){
      const swell=.8+.143*Math.sin(t*.77)+.084*Math.sin(t*1.814)
      const hiss=.851+.184*Math.sin(t*1.53+.8)
      const wash=.827+.16*Math.sin(t*2.11)+.085*Math.sin(t*.47)
      target(layers.wind.level,p.wind*swell,.185)
      target(layers.water.level,p.water*wash,.145)
      target(layers.leaf.level,p.leaf*hiss,.106)
      target(layers.room.level,p.room,.27)
      target(layers.wind.frequency,p.frequency*(.95+.16*swell),.22,8)
      target(layers.water.frequency,297+188*p.activity+41*wash,.21,6)
      target(layers.leaf.frequency,(p.sound==='garden'?2886:1870)+311*hiss,.19,23)
      target(layers.room.frequency,p.inside?333:246,.35,6)
      target(airPan.pan,p.pan+.094*Math.sin(.473*t),.22,.008)
      nextBreeze=t+.09
    }
    if(p.accents&&t>=nextAccent)nextAccent=t+accent(p)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    for(const n of nodes){
      if(n.stop)try{n.stop()}catch{}
      n.disconnect()
    }
    targets.clear();nodes.length=0
  }
  return {update,dispose,chime}
}
