import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App, { prepare } from './App'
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

const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// The text of the page is on the screen already (vite-plugins/pages.js). Once all of the page is
// here the application takes it over as it is, in short steps, so that it can be read and scrolled
// meanwhile. With a choice in the address (?tech=, or #a-branch of the tree) the page is not the one
// in the file: it is drawn anew. If a part could not be downloaded, the page says so itself.
const root = document.getElementById('root')
const asWritten = root.hasChildNodes() && !search && !(hash && pathname.startsWith('/projects') && !pathname.startsWith('/projects/'))
prepare(window.location.pathname)
  .catch(() => {})
  .then(() =>
    React.startTransition(() => {
      if (asWritten) ReactDOM.hydrateRoot(root, app)
      else ReactDOM.createRoot(root).render(app)
    })
  )
