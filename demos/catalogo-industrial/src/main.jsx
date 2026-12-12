import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

import "bootstrap/dist/css/bootstrap.min.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

import './demo/demo.css';


document.addEventListener('click',(event)=>{const anchor=event.target.closest('a');if(anchor&&anchor.getAttribute('href')?.includes('/contacto')&&anchor.textContent.toLowerCase().includes('cotiz')){event.preventDefault();window.alert('Solicitud de cotización simulada. Podés completar el formulario de consulta de la demo.');}});
