// Imported only when the browser can try WebGPU. Both halves of the journey
// ask for the same adapter class. The browser owns the final hardware choice.
import {WebGPURenderer,HalfFloatType,UnsignedByteType} from 'three/webgpu'
import {graphicsOptions,boundedGPU,economical} from './graphics.js'

export async function openDevice(canvas,recover){
 const options=graphicsOptions(new URLSearchParams(location.search),canvas.clientWidth||innerWidth,matchMedia('(pointer:coarse)').matches)
 const light=options.quality==='light'
 return boundedGPU(async()=>{
    // Chromium reports that the performance hint is ignored on Windows.
    // Do not try to override the user's browser or operating system settings.
    const systemChoice=globalThis.navigator?.userAgentData?.platform==='Windows'
    const preference=systemChoice?{}:{powerPreference:'high-performance'}
    const offered=await navigator.gpu.requestAdapter({...preference,featureLevel:'compatibility'})
    if(!offered||offered.info?.isFallbackAdapter)throw Error('No hardware WebGPU device')
    const economy=economical(options.quality,options.handheld,offered.info)
    const gl=new WebGPURenderer({canvas,alpha:false,antialias:!economy,...preference,
      outputBufferType:economy?UnsignedByteType:HalfFloatType})
    let closed=false,ready=false
    function dispose(){
      if(closed)return
      closed=true
      try{gl.dispose()}catch{}
    }
    try{
      await gl.init()
      const device=gl.backend.device
      if(!gl.backend.isWebGPUBackend||!device||device.adapterInfo?.isFallbackAdapter)throw Error('No hardware WebGPU device')
      const vendor=device.adapterInfo?.vendor||'hardware'
      const fail=info=>{
        if(ready&&!closed){ready=false;recover(info?.message||'Graphics device unavailable')}
      }
      gl.onDeviceLost=fail
      gl.onError=fail
      ready=true
      return {gl,light,economy,vendor,dispose,...options}
    }catch(error){dispose();throw error}
 })
}
