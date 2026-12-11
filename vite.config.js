import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    cssCodeSplit: false, modulePreload: false,
    rollupOptions: {output: {format:'iife', inlineDynamicImports:true}}
  },
  plugins: [{
    name:'local-file-launch',
    apply:'build',
    transformIndexHtml: {
      order:'post',
      handler(html) {
        return html.replace('type="module" crossorigin', 'defer').replace('rel="stylesheet" crossorigin', 'rel="stylesheet"')
      }
    }
  }]
})

