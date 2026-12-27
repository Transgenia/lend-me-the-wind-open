import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
export default defineConfig({
 root:fileURLToPath(new URL('.',import.meta.url)),base:'./',
 build:{outDir:'dist-d9',copyPublicDir:false,assetsInlineLimit:0,chunkSizeWarningLimit:1100,
   rolldownOptions:{output:{assetFileNames:'assets/[name][extname]'}}}
})
