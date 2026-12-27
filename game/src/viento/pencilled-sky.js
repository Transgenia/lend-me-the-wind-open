import {memoryLine} from '../first-gust.js'
// Four tiny pencil studies. These use the same coordinates in the actual
// sky and on the reverse of the map, in both editions.
export const signatures=[
 {name:'Sol',color:'#ffd68e',memory:'The mill turned. Nico drew a circle around its shadow and left a little warmth inside.',
  path:[[-1,0],[-.56,.14],[-.68,.71],[-.17,.53],[0,1],[.16,.52],[.73,.68],[.55,.12],[1,0],[.54,-.13],[.69,-.71],[.12,-.55],[0,-1],[-.15,-.54],[-.72,-.69],[-.56,-.13],[-1,0]]},
 {name:'Luna',color:'#bceafa',memory:'At night we could hear a bell twice. Once in the square, once in the silver of a window.',
  path:[[.41,.91],[-.19,.92],[-.66,.58],[-.87,.07],[-.72,-.49],[-.34,-.86],[.19,-.94],[.78,-.58],[.27,-.54],[-.13,-.16],[-.18,.31],[.06,.66],[.41,.91]]},
 {name:'Terra',color:'#8cf3ce',memory:'One crease in the map followed the hill above our house. My thumb knew the way.',
  path:[[-.94,0],[-.76,.61],[-.27,.94],[.35,.86],[.78,.55],[.95,-.09],[.55,-.76],[.05,-.95],[-.62,-.72],[-.94,0],[-.4,-.21],[.08,.23],[.41,-.17],[.95,-.09]]},
 {name:'Astra',color:'#f2bddb',memory:'Where the paper ended, we drew a star. There was room for another world after all.',
  path:[[-1,-.57],[-.58,-.24],[-.24,-.05],[-.11,.29],[0,1],[.22,.25],[.89,.11],[.23,-.14],[.06,-.87],[-.18,-.21],[-.58,-.24]]}
]
export const signatureOf=[0,1,2,3,2,3,-1,1,0]
export const collectedSky=worlds=>worlds.reduce((mask,id)=>signatureOf[id]>=0?mask|1<<signatureOf[id]:mask,0)
export function tracery(c,sign,x,y,r,progress,t=0){
 const {path,color}=sign
 c.save();c.translate(x,y);c.scale(r,-r);c.lineWidth=1.14/r;c.lineCap='round';c.lineJoin='round'
 const step=progress*(path.length-1)
 c.strokeStyle=color;c.fillStyle=color
 c.beginPath();c.moveTo(...path[0])
 for(let k=1;k<=step;k++)c.lineTo(...path[k])
 if(step>=0&&step<path.length-1){
   const j=Math.floor(step),u=step-j,a=path[j],b=path[j+1]
   c.lineTo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)
 }
 c.stroke()
 for(const [k,[a,b]] of path.entries()){
   c.save();c.globalAlpha*=k<=step?.91:.37
   const flash=k===Math.floor(step)&&step<path.length-1?1.75:1
   const z=(k%3===0?.047:.031)*flash*(1+.13*Math.sin(t*2+k*1.78))
   c.beginPath();c.arc(a,b,z,0,Math.PI*2);c.fill();c.restore()
 }
 c.restore()
}
export function paperSkySignature(c,r,w,h,t){
 const sign=signatures[signatureOf[r.i]]
 if(!sign||r.zone==='inside'||r.quay?.active||r.trial||r.cinematic)return
 const on=!!(r.tracing&1<<signatureOf[r.i])
 c.save();c.globalAlpha=on?.86:.46
 tracery(c,sign,w*(.374+.055*Math.sin(r.x/6)),h*(w<h?.311:.231),Math.min(w,h)*(w<h?.063:.052),on?1:.39,t)
 c.restore()
}
// Tracing Sol is possible before either gift. Never give the mill credit
// for the baker's wind, or put Nico at the mast before his invitation.
export function skyMemoryOf(n,first,wind,aboard){
 if(n!==0)return signatures[n].memory
 if(aboard&&first===1&&wind===1)return signatures[0].memory
 return memoryLine(first,wind)||'A circle of sunlight rested on the roof tiles.'
}

// Tibo is the little pencil in the margin. The four paths below it still
// belong to the same four skies, including during a replay.
export function pencil(c,u,{icon=false}={}){
 const done=u===1,wave=Math.sin(8*Math.PI*u)
 const x=icon?144:155+911*u,y=32+5*wave
 const shape=(color,...points)=>{
   c.beginPath();c.moveTo(points[0],points[1])
   for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1])
   c.closePath();c.fillStyle=color;c.fill()
 }
 const dot=(color,x,y,r)=>{
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 const ink='#241f37',gold='#ffd68e',cream='#fff4cd'
 c.save()
 if(done&&!icon){
   c.textAlign='right';c.font='italic 36px Georgia';c.fillStyle=gold
   c.fillText('Tibo',x-153,44)
 }
 c.translate(x,y);c.rotate(done?-.04:.045*wave)
 for(let j=0;j<3;j++){
   const a=j*2.1+u*25,xx=11+j*12,yy=(j-1)*13+4*Math.cos(a),r=5+2*Math.sin(a)
   shape(j===1?cream:gold,xx-r,yy,xx-1,yy-1,xx,yy-r*1.6,xx+1,yy-1,
     xx+r,yy,xx+1,yy+1,xx,yy+r*1.6,xx-1,yy+1)
 }
 // Pink eraser, silver ferrule and two facets of the sharpened wood.
 dot('#f2bddb',-120,0,19)
 c.fillStyle='#f2bddb';c.fillRect(-120,-19,16,38)
 c.fillStyle='#bceafa';c.fillRect(-112,-19,14,38)
 c.fillStyle=gold;c.fillRect(-98,-19,70,38)
 c.fillStyle='#de8149';c.fillRect(-98,11,70,8)
 c.fillStyle=cream;c.fillRect(-98,-19,70,5)
 shape(cream,-28,-19,0,0,-28,19)
 shape('#dc925f',-28,10,0,0,-28,19)
 shape(ink,-11,-7,0,0,-11,7)
 dot(ink,-78,-4,4.4)
 if(done||u>.81&&u<.87){
   c.strokeStyle=ink;c.lineWidth=3.8;c.lineCap='round'
   c.beginPath();c.moveTo(-56,-2);c.lineTo(-51,-6);c.lineTo(-46,-2);c.stroke()
 }else dot(ink,-51,-4,4.4)
 c.strokeStyle=ink;c.lineWidth=3.2;c.lineCap='round'
 c.beginPath();c.arc(-65,0,7,.15*Math.PI,.85*Math.PI);c.stroke()
 c.restore()
}

export function skyBook(parent,{worlds,traced,still,complete,back,first,wind,aboard}){
 const known=collectedSky(worlds)
 const add=(tag,txt='',cls='',node=parent)=>{
   const x=document.createElement(tag);x.className=cls;x.textContent=txt;node.append(x);return x
 }
 const panel=add('div','','pencil-sky'),canvas=add('canvas','','',panel)
 canvas.width=1120;canvas.height=368;canvas.setAttribute('aria-label','Four pencilled constellations')
 const c=canvas.getContext('2d'),word=add('p','','sky-memory',panel)
 word.setAttribute('aria-live','polite')
 const row=add('div','','row sky-signs',panel),note=add('div','','log',panel)
 const clue=add('p','','',note),tools=add('div','','row sky-tools',panel)
 let frame=0,choice=-1,start=null,replay=false,alive=true,reset
 const install=(parent,title,fn,cls='secondary')=>{
   const b=add('button',title,cls,parent)
   b.type='button';b.onclick=fn;return b
 }
 const signaturesHere=[]
 function draw(now){
    if(!alive)return
    if(start===null&&now!==undefined)start=now
    const elapsed=now===undefined?0:Math.max(0,now-start)
    const f=still||(!replay&&choice<0)?1:Math.min(1,elapsed/(replay?3200:1440))
    const night=c.createLinearGradient(0,0,0,368);night.addColorStop(0,'#071327');night.addColorStop(1,'#243158')
    c.fillStyle=night;c.fillRect(0,0,1120,368)
    for(let k=0;k<104;k++){
       c.fillStyle=k%3?'#fff4cd79':'#e0dcff80'
       c.beginPath();c.arc(k*177.23%1120,k*87.51%368,k%3?.92:1.67,0,7);c.fill()
    }
    for(const [n,sign] of signatures.entries()){
       const x=142+n*279,done=traced&(1<<n),seen=known&(1<<n)
       const progress=replay?Math.max(0,Math.min(1,4*f-n)):choice===n?f:done?1:0
       c.globalAlpha=seen?1:.21
       tracery(c,sign,x,154,92,progress,still?0:elapsed*.001)
       c.font='36px Georgia';c.textAlign='center';c.fillStyle=sign.color
       c.fillText(seen?sign.name:'·',x,313)
       c.globalAlpha=1
    }
    if(replay){
      pencil(c,f)
      if(f===1)panel.dataset.skyReplay='complete'
    }
    if(f<1)frame=requestAnimationFrame(draw)
 }
 function redraw(){
    cancelAnimationFrame(frame);start=null
    signaturesHere.forEach((b,i)=>{
      if(known&1<<i)b.textContent=(traced&1<<i?'✓ ':'Trace ')+signatures[i].name
      b.setAttribute('aria-pressed',String(i===choice))
    })
    draw()
 }
 function replaySky(){
    if(!alive||traced!==15)return
    choice=-1;replay=true
    panel.dataset.skyReplay='playing'
    canvas.setAttribute('aria-label','Tibo, a winking pencil, redraws Sol, Luna, Terra and Astra.')
    word.textContent='Tibo winked. “Again!” Codex was here. I got the stars to line up. Lía knew where the bread was.'
    // Replay only changes this drawing. There is no new mark to award.
    redraw()
 }
 function dedication(){
    if(reset)return
    clue.textContent='Dear Sol, Luna, Terra, Astra and Tibo, thank you for the skies we dreamed up together in ChatGPT.'
    add('small','Made by Transgenia with OpenAI models. A little starlight for Astra in ChatGPT.','',note)
    const help=add('small','Tibo redraws just these four shapes. Your route, journal and progress stay the same.','sky-safety',panel)
    help.id='skySafety'
    reset=install(tools,'Reset the sky with Tibo',replaySky,'primary')
    reset.id='resetSky';reset.setAttribute('aria-describedby',help.id)
    tools.prepend(reset)
 }
 function trace(n){
    if(!alive||!(known&1<<n))return
    choice=n;replay=false
    delete panel.dataset.skyReplay
    canvas.setAttribute('aria-label','Four pencilled constellations')
    if(!(traced&1<<n)){
       traced|=1<<n
       complete(traced,true)
    }
    word.textContent=skyMemoryOf(n,first,wind,aboard)
    if(traced===15)dedication()
    redraw()
 }
 for(const [i,sign] of signatures.entries()){
   const seen=known&1<<i
   const b=install(row,seen?(traced&1<<i?'✓ ':'Trace ')+sign.name:'Still hidden',()=>trace(i))
   b.disabled=!seen;b.dataset.skySign=String(i)
   signaturesHere.push(b)
 }
 install(tools,'Back to the map',back)
 if(traced===15){
   // Reopening a completed page never starts a replay or earns a mark.
   word.textContent=skyMemoryOf(3,first,wind,aboard)
   dedication()
 }else{
   clue.textContent='Each of the four shapes appears over a different part of the journey. Trace all four to see Tibo’s pencil trick.'
   word.textContent='Trace a pattern we have seen in the sky. Your marks will stay above the streets.'
 }
 redraw()
 return {destroy(){alive=false;cancelAnimationFrame(frame)}}
}
