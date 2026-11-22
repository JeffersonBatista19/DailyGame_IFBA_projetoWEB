// index.js — ponto de entrada da aplicação React
// É aqui que o React "monta" o app dentro do <div id="root"> do index.html

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Cria a raiz do React no elemento com id="root" do index.html
const root = ReactDOM.createRoot(document.getElementById('root'));

// Renderiza o componente principal <App /> dentro da raiz
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
