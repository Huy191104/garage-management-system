import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "./assets/css/variables.css";
import "./assets/css/base.css";
import "./assets/css/layout.css";
import "./assets/css/components.css";
import "./assets/css/pages.css";
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
