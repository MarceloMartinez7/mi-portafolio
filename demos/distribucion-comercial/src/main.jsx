import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
document.addEventListener('click',event=>{const anchor=event.target.closest('a');if(anchor&&anchor.getAttribute('href')?.includes('/contacto')&&anchor.textContent.includes('Cotizar')){event.preventDefault();window.alert('Cotización de ejemplo simulada. Podés usar el formulario de consulta de la demo.');}});
