import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Fonts website ke saath hi (Google Fonts server ka wait nahi) — sirf zaroori weights
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/sora/latin-400.css'
import '@fontsource/sora/latin-600.css'
import '@fontsource/sora/latin-700.css'
import '@fontsource/sora/latin-800.css'
import './index.css'
import App from './App.jsx'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Homepage ka HTML build ke waqt pehle se bana hota hai (prerender) — use hydrate karo.
// Baaki URLs (/blog, /services/...) par normal render, taaki sab bilkul pehle jaisa chale.
if (container.hasChildNodes() && window.location.pathname === '/') {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
