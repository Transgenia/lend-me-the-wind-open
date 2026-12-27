import {createAmbience} from './ambience.js'

// Short local effects and a soft, parameter-driven ambience bed.
export function soundbox(){
  let ctx,bus,muted=false,noise,bed,disposed=false,ambienceState={}
  function unlock(){
    if(muted||disposed||!window.AudioContext)return
    try{
      if(!ctx){
        ctx=new AudioContext()
        bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination)
        noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
        const channel=noise.getChannelData(0)
        for(let j=0;j<channel.length;j++)channel[j]=Math.random()*2-1
        bed=createAmbience(ctx,bus)
        if(Object.keys(ambienceState).length)bed.update(ambienceState)
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    }catch{muted=true}
  }
  function voice(frequency,amount,length,delay=0,sweep=1){
    const start=ctx.currentTime+delay
    const g=ctx.createGain()
    g.gain.setValueAtTime(.0001,start)
    g.gain.exponentialRampToValueAtTime(amount,start+(frequency?.006:.047))
    g.gain.exponentialRampToValueAtTime(.0001,start+length)
    g.connect(bus)
    const node=frequency?ctx.createOscillator():ctx.createBufferSource()
    if(frequency){
      node.frequency.setValueAtTime(frequency,start)
      node.frequency.exponentialRampToValueAtTime(frequency*sweep,start+length)
      node.connect(g)
    }else{
      node.buffer=noise
      const filter=ctx.createBiquadFilter()
      filter.type='bandpass';filter.frequency.setValueAtTime(460,start)
      filter.frequency.exponentialRampToValueAtTime(sweep,start+length)
      node.connect(filter);filter.connect(g)
    }
    node.start(start);node.stop(start+length+.035)
  }
  // A ribbon, displaced air and a crease all start with the same local
  // noise buffer. Vary the contact time, grain and direction of the brush.
  const nextTouch={silk:0,under:0,fold:0}
  function brush(from,to,strength,delay,rise,fall,q){
    const start=ctx.currentTime+delay,crest=start+rise,end=crest+fall
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
    source.buffer=noise
    filter.type='bandpass';filter.Q.value=q
    filter.frequency.setValueAtTime(from,start)
    filter.frequency.exponentialRampToValueAtTime(to,end)
    level.gain.setValueAtTime(0,start)
    level.gain.linearRampToValueAtTime(strength,crest)
    level.gain.linearRampToValueAtTime(strength*.43,crest+fall*.29)
    level.gain.exponentialRampToValueAtTime(.0001,end)
    source.connect(filter);filter.connect(level);level.connect(bus)
    source.onended=()=>{source.disconnect();filter.disconnect();level.disconnect()}
    source.start(start,Math.random()*.95);source.stop(end+.01)
  }
  function touch(key){
    if(ambienceState.mode==='pause'||ctx.state!=='running'||ctx.currentTime<nextTouch[key])return
    nextTouch[key]=ctx.currentTime+.28
    if(key==='silk'){
      // A light, high brush as the ribbon slips across an open palm.
      brush(2650,5780,.089,0,.082,.254,1.65)
      brush(4730,1960,.05,.092,.057,.248,1.45)
    }else if(key==='under'){
      // Air passes overhead, followed by a flutter behind the player.
      brush(936,241,.138,0,.149,.383,1.1)
      brush(1560,622,.049,.142,.063,.314,1.5)
    }else{
      // A quick double crease and the paper hull settling into the wave.
      brush(3470,1180,.094,0,.009,.086,1.12)
      brush(2780,890,.072,.103,.013,.105,1.05)
      brush(1060,357,.078,.144,.083,.307,.95)
    }
  }
  function play(key){
    if(!ctx||muted||disposed)return
    if(Object.hasOwn(nextTouch,key))return touch(key)
    if(key==='knock'){
      for(const delay of [0,.32]){
        voice(0,.063,.083,delay,842)
        voice(246,.12,.113,delay,137)
        voice(512,.027,.068,delay,383)
      }
    }else if(key==='bird'){
      voice(1930,.067,.126,0,1.7);voice(3121,.048,.174,.142,.76)
    }else if(key==='foot'){
      voice(0,.044,.107,0,246);voice(123,.034,.078,0,.65)
    }else if(key==='stream'){
      for(let j=0;j<5;j++)voice(0,.078,1.63,j*1.32,283+j*44)
    }else if(key.startsWith('bell')||key.startsWith('far')){
      const f=[343,483,649][Number(key.at(-1))],vol=key.startsWith('far')?.069:.21
      for(const [ratio,power,len] of [[1,1,1.29],[2.042,.44,.95],[2.739,.22,.54],[4.177,.12,.19]])voice(f*ratio,power*vol,len)
    }else if(key==='flow'){
      voice(0,.15,1.58,0,1320)
      for(let j=0;j<9;j++)voice(318+101*Math.sin(j*4),.048,.11,j*.092,2.1)
    }else if(key==='wind'||key==='fly'){
      voice(0,.284,1.2,0,1630);voice(0,.147,1.3,.29,190)
    }else if(key==='pencil'){
      voice(0,.22,.42,0,6400);voice(0,.143,.248,.324,7200)
    }else if(key==='clear'||key==='spark'){
      voice(1191,.074,.49,0,1.3);voice(2446,.025,.38,0,.95)
    }else{
      voice(398,.13,.067,0,.46);voice(0,.11,.078,0,1200)
    }
  }
  function ambience(state={}){
    if(disposed)return
    ambienceState={...ambienceState,...state,muted}
    if(ctx)bed?.update(ambienceState)
  }
  function resume(){if(ctx&&!disposed&&!muted)ctx.resume().catch(()=>{})}
  function suspend(){if(ctx&&!disposed)ctx.suspend().catch(()=>{})}
  function dispose(){if(disposed)return;disposed=true;bed?.dispose();if(ctx)ctx.close().catch(()=>{})}
  return {unlock,play,ambience,resume,suspend,dispose,get muted(){return muted},toggle(){
    if(disposed)return
    muted=!muted
    if(bus)bus.gain.setTargetAtTime(muted?0:.42,ctx.currentTime,.012)
    if(bed)bed.update({...ambienceState,muted})
    unlock();play('tick')
  }}
}
