import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { useAppStore } from './store'
import { initAuth } from './lib/auth'
import { initDraftsSync } from './lib/draftsSync'

document.documentElement.lang = useAppStore.getState().lang === 'zh' ? 'zh-CN' : 'en'
initAuth()
initDraftsSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
