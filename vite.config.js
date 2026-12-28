import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import { profile } from './src/data/profile.js'
import { caseStudies } from './vite-plugins/case-study.js'
import { drawings } from './vite-plugins/drawings.js'
import { pages } from './vite-plugins/pages.js'

const cv = () => ({
  name: 'cv',
  config: () => ({ define: { __CV_IS_THERE__: existsSync(new URL(`./public/${profile.cv}`, import.meta.url)) } }),
})

// What it takes to read the application. The build does it twice: for the browser, and to write the
// text of each page into its file (vite-plugins/pages.js)
const content = () => [cv(), drawings(), caseStudies(), react()]

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [content(), tailwindcss(), pages(content)],
  // Served from the root of yassinecher.github.io
  base: '/',
})
