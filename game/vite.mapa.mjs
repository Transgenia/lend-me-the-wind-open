import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const voicePaths=JSON.parse(readFileSync(root+'src/voice-paths.json','utf8'))
export default defineConfig({
  define:{__COURT_AUDIO__:JSON.stringify(voicePaths)},
  root,base:'./',
  build:{
    outDir:'dist-mapa',copyPublicDir:false,assetsInlineLimit:0,
    target:'es2022',chunkSizeWarningLimit:850,
    rolldownOptions:{input:fileURLToPath(new URL('./mapa.html',import.meta.url)),
      output:{entryFileNames:'aventura.js',chunkFileNames:chunk=>chunk.moduleIds.some(s=>s.endsWith('/viento/roam.js'))?'roam.js':'[name].js',assetFileNames:'[name][extname]'}}
  }
})
