import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { LanguageProvider } from './i18n'
import './style.css'
import './immersive.css'
import './premium.css'
import './realm-home.css'
import './realm-home-refinements.css'
import './profile-achievements.css'
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>,
)
