import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App, { prepare } from './App'
import { LANGUAGES, bare, languageAt } from './i18n/language'
import './index.css'

// The site used to live at /portfolio-3D/. Old links (CVs, LinkedIn) land here through
// 404.html; map them, in any letter case, onto the same page at the root.
const legacy = window.location.pathname.match(/^\/portfolio-3d(\/.*)?$/i)
if (legacy) {
  window.history.replaceState(null, '', (legacy[1] || '/') + window.location.search + window.location.hash)
}
// GitHub Pages puts a slash after the address of a folder: /projects/ is /projects
const { pathname, search, hash } = window.location
if (/^\/.+\/$/.test(pathname)) window.history.replaceState(null, '', pathname.replace(/\/+$/, '') + search + hash)

// The first part of the address is the language, and all the links of the page stay in it
const code = languageAt(pathname)
const page = bare(pathname.replace(/(.)\/+$/, '$1'))
document.documentElement.lang = code

const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') + LANGUAGES[code].root}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// The text of the page is on the screen already (vite-plugins/pages.js). Once all of the page is
// here the application takes it over as it is, in short steps, so that it can be read and scrolled
// meanwhile. With a choice in the address (?tech=, or #a-branch of the tree) the page is not the one
// in the file: it is drawn anew. If a part could not be downloaded, the page says so itself.
const root = document.getElementById('root')
const asWritten = root.hasChildNodes() && !search && !(hash && page === '/projects')
prepare(window.location.pathname)
  .catch(() => {})
  .then(() =>
    React.startTransition(() => {
      if (asWritten) ReactDOM.hydrateRoot(root, app)
      else ReactDOM.createRoot(root).render(app)
    })
  )
