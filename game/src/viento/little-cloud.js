// The cloud travels toward the one rose in the open bell. During play it
// follows the position of the light. The sneeze belongs to the last sunset.
const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const pulse=(u,a,b,c)=>ease(a,b,u)*(1-ease(b,c,u))
const {sin,cos,PI}=Math
export const tufts=[
  [.35,.108,.028,.393,.29,.29],[-.186,.11,0,.406,.339,.327],[.049,.274,0,.382,.31,.275],
  [.316,.213,-.178,.314,.25,.236],[.525,.098,-.044,.273,.227,.238],
  [.054,-.04,.181,.324,.26,.168],[-.315,.072,.158,.286,.248,.18],
  [.328,.021,.175,.251,.22,.154],[-.16,.36,.082,.236,.167,.158]
]
// No timer or pointer can reveal a visitor. wait is set only by a correct
// seat and then crosses smoothly into the next integer at the end of the sit.
export function sunsetCount(s){
  if(!s||s.i!==5)return 0
  return Math.min(3,s.phase+(s.wait>0&&!s.done?1-s.sunset:0))
}
export function cloudPose(scene,u,t,still=false,s=null){
  const end=scene==='outro',real=end?3:scene==='play'?sunsetCount(s):0
  const round=still?Math.ceil(real):real
  if(still){t=0;u=end?.22:0}
  const weight=ease(.003,.448,round),hello=ease(.154,.694,round)
  const tiltIn=ease(1.4,2,round),sniff=end?pulse(u,.018,.197,.341):0
  const flick=end?pulse(u,.194,.282,.503):0
  const jump=end?pulse(u,.198,.346,.589):0
  const back=end?ease(.32,.811,u):0
  const side=end?ease(.431,.901,u):0
  const burst=end&&!still?ease(.192,.54,u):0
  const reveal=ease(1.018,1.412,round)
  const open=ease(1.21,1.968,round)
  const edge=ease(2,3,round)
  const rhythm=sin(3.3*t+.72*sin(1.5*t))
  const bob=(1-sniff)*(.092*sin(t*1.62)+.031*sin(t*3.21))
  const listen=pulse(round,.22,.69,1.036),bow=pulse(round,1.53,1.887,2.27)
  const x=1.93+.568*(1-edge)-.314*sniff+.244*flick+.442*back
    -.76*(1-weight)-.16*listen+.076*(1-sniff)*sin(t*.846)
  const y=1.994+.258*(1-edge)-.359*sniff+.28*jump+.356*back
    +.88*(1-weight)+.23*listen-.206*bow+bob
  return {x,y,weight,hello,side,burst,reveal,open,still,t,
    scale:(.75+.037*listen+.022*rhythm)*weight,
    kick:.36*rhythm+.27*listen+.39*jump,
    roll:.092*sin(t*1.947)+.154*sniff-.32*flick-.196*bow+.143*listen,
    blink:!still&&(flick>.57||sin(2.72*t+.78)>.989),
    ears:hello*(1+.19*sin(4.7*t)-.69*flick+.54*listen),
    tilt:.139+.095*tiltIn+.292*sniff-.491*flick+.174*bow+.095*sin(t*1.343),
    stem:-.145*flick+.053*sin(t*1.53)-.134*bow+.064*sniff,
    vaseY:.024*sin(t*.917)+.081*pulse(round,1.2,1.488,1.826),
    petal:.134*flick+.041*sin(t*2.75),nose:sniff}
}

// A new line is eligible once, and only after the corresponding action.
// With speech enabled, a quick second sit can queue behind the first line.
export const benchLines=Object.freeze(['r5','5a0','5b0'])
export function benchCue(s,busy){
  if(s.i!==5)return
  const n=s.nextBench||0
  const available=Math.min(3,s.phase+Number(s.wait>0)+1)
  if(n>=available||busy&&s.t<(s.benchStarted??0)+5.25)return
  s.nextBench=n+1
  s.benchStarted=s.t
  s.benchLine=benchLines[n]
  return s.benchLine
}

export function pollenAt(i,k){
  const dir=.44+2.56*i/7
  return [1.01+k*(.67+.32*(i%3))*cos(dir),1.6+k*(.77+.27*(i%2))*sin(dir)-.25*k*k,
    Math.max(0,sin(PI*k))*(.024+.011*(i%3))]
}
