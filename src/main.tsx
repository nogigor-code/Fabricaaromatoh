import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App' // Importa sem extensão para aceitar .jsx ou .tsx
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)