import { defineConfig } from 'vite'
import { resolve } from 'node:path'

const pages = ['index', '404', ...['jm-safe','bluewire','cyber-compromise-simulator','tech-your-future'].map(slug=>'projects/'+slug+'/index')]
export default defineConfig({
  server: { fs: {deny: ['.env*','**/.git/**','**/prompt/**','**/*.backup.html','**/*.pdf','**/.*db']} },
  build: { rolldownOptions: {input: pages.map(name=>resolve(name+'.html'))} }
})
