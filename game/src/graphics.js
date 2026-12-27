// Only presentation is adaptive. Logic, input, elapsed story time and targets
// never depend on the number of pixels drawn by the renderer.
export function wantsWebGPU(query,secure,available){
  return secure && !!available && query.get('gpu')!=='off' &&
    !['paper','webgl'].includes(query.get('view'))
}
export function fidelity(query){
  const mode=query.get('quality')
  return mode==='native'||mode==='light'?mode:'auto'
}
export function graphicsOptions(query, width, touch){
  const quality=fidelity(query)
  const handheld=width<740||(touch&&width<=960)
  return {quality,handheld,compact:quality==='light'||(quality==='auto'&&handheld)}
}
// The measured Gen 9 iGPU spends most of each crossing on multisampling
// and the second water pass. Preserve the full street geometry instead.
export function economical(quality,handheld,info={}){
  if(quality==='native')return false
  return quality==='light'||handheld||info.isLowPower===true||
    (info.vendor==='intel'&&info.architecture==='gen-9')
}
const fullHD=1920*1080,quadHD=2560*1440,ultraHD=3840*2160
export function drawingBudget(width,height,dpr,quality,handheld,economy=false){
  const size=Math.max(1,width*height)
  const wanted=Math.max(.5,Math.min(dpr||1,handheld?1.75:2))
  const limit=quality==='light'?875000:handheld?(quality==='native'?2450000:1500000):
    quality==='native'?ultraHD:economy?1600*900:quadHD
  return Math.min(wanted,Math.sqrt(limit/size))
}

// Wait through shader compilation, ignore pauses, then change a single step
// only after a full window of evidence. Recovery takes longer than reduction.
export function pixelController({quality,handheld,economy=false}){
  const steps=[1,.9,.8,.7,.6,.5]
  let size='',level=0,max=1,hold=0,slow=0,quick=0,count=0,ceiling=1,elapsed=0
  function reset(){slow=quick=count=elapsed=0}
  function resize(w,h,dpr=1){
    const key=w+'x'+h+'@'+dpr
    if(key!==size){
      size=key;level=0;hold=economy?48:90;reset()
      max=drawingBudget(w,h,dpr,quality,handheld,economy)
      // Keep a usable lower bound on modest devices, without upsampling.
      const min=Math.min(max,Math.sqrt((handheld?620000:fullHD*.42)/(w*h)))
      ceiling=Math.max(0,steps.findLastIndex(f=>f*max>=min))
    }
    return max*steps[level]
  }
  function sample(seconds){
    if(quality!=='auto'||!size||!Number.isFinite(seconds)||seconds<=0||seconds>.105){
      reset();return false
    }
    if(hold){hold--;return false}
    count++;elapsed+=seconds
    if(seconds>1/28)slow++
    if(seconds<1/48)quick++
    // On a 60 Hz panel, a low-power GPU can alternate 33 and 50 ms
    // frames. Count time as well as slow frames so that pattern can adapt.
    const pressure=slow>count*.67||(economy&&elapsed>count*.039&&slow>count*.22)
    if(count>=(economy?54:90)&&pressure&&level<ceiling){
      level++;hold=economy?60:100;reset();return true
    }
    if(count>=240){
      const recover=level>0&&quick>count*.9
      if(recover){level--;hold=120}
      reset();return recover
    }
    return false
  }
  let previous
  function observe(){
    const now=performance.now()
    const seconds=(now-previous)/1000
    previous=now
    return sample(seconds)
  }
  return {resize,sample,observe}
}

// A stalled adapter request must leave the player a usable fallback.
// Late initialization is disposed and cannot paint over a replacement canvas.
export async function boundedGPU(factory,limit=10000){
  let timer,expired=false
  const work=Promise.resolve().then(factory).then(result=>{
    if(expired){result?.dispose?.();throw new Error('Graphics initialization expired')}
    return result
  })
  try{
    return await Promise.race([work,new Promise((_,reject)=>{
      timer=setTimeout(()=>{expired=true;reject(new Error('Graphics initialization timed out'))},limit)
    })])
  }finally{clearTimeout(timer)}
}
