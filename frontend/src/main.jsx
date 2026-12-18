import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { MotionProvider } from './components/MotionSettings.jsx'
import DeskScene from './components/DeskScene.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionProvider>
      <DeskScene />
      <App />
    </MotionProvider>
  </StrictMode>,
)
