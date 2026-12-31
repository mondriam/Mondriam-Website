import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 650, cssCodeSplit:false },
  plugins: [{
    name:'local-preview',
    transformIndexHtml: {
      order:'post',
      handler(html) {
        return html.replace(/<script data-source>.*?<\/script>/, '')
          .replace('type="module" crossorigin','defer')
          .replace('rel="stylesheet" crossorigin','rel="stylesheet"')
      }
    }
  }]
})

