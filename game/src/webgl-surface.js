import {WebGLRenderer} from 'three'

// Give overlapping glows room to add before the browser resolves multisample
// edges. Keep the same sRGB shaders, depth buffer, sample count and scene pass.
// Formats and alpha requirements: Khronos WebGL, drawingBufferStorage.
export function webglSurface(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
  if(!gl)return null
  const renderer=new WebGLRenderer({canvas,context:gl,antialias:true})
  renderer.setClearAlpha(1)
  if(typeof gl.drawingBufferStorage==='function'&&gl.getContextAttributes()?.alpha&&gl.getExtension('EXT_color_buffer_float')){
    const samples=gl.getParameter(gl.SAMPLES)
    const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
    if(!samples||supported?.includes(samples)){
      gl.drawingBufferStorage(gl.RGBA16F,gl.drawingBufferWidth,gl.drawingBufferHeight)
    }
  }
  return renderer
}
