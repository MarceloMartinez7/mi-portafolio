import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { ToastProvider } from './components/ToastContext.jsx';
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><ToastProvider><BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}><App /></BrowserRouter></ToastProvider></React.StrictMode>);
