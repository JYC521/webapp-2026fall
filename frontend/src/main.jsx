import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import DeskScene from './components/DeskScene.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DeskScene />
    <App />
  </StrictMode>,
)
