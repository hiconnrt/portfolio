import { defineConfig } from 'vite'
import { profile } from './src/profile-html.js'
import { resolve } from 'node:path'

const pages = [
  'index',
  '404',
  ...['jm-safe', 'bluewire', 'cyber-compromise-simulator', 'tech-your-future'].map(
    (slug) => 'projects/' + slug + '/index',
  ),
]
export default defineConfig({
  plugins: [profile()],
  server: {
    fs: {
      deny: ['.env*', '**/.git/**', '**/prompt/**', '**/*.backup.html', '**/*.pdf', '**/.*db'],
    },
  },
  build: {
    rolldownOptions: {
      input: pages.map((name) => resolve(name + '.html')),
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js/ },
            { name: 'three-renderer', test: /three\.module\.js/ },
            { name: 'motion', test: /node_modules[\\/](gsap|lenis)/ },
          ],
        },
      },
    },
  },
})
