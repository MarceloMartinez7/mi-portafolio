import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/global.css";

import App from "./app/App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
import './demo/demo.css';


document.addEventListener('click',(event)=>{const anchor=event.target.closest('a');if(anchor&&anchor.getAttribute('href')?.includes('/contacto')&&anchor.textContent.toLowerCase().includes('cotiz')){event.preventDefault();window.alert('Solicitud de cotización simulada. Podés completar el formulario de consulta de la demo.');}});
