// App.jsx — componente raiz da aplicação
// Aqui ficam as rotas (páginas) do projeto, usando React Router

import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Importa cada página como um componente separado
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';

// App é uma função que retorna JSX (parece HTML, mas é JavaScript)
function App() {
  return (
    // BrowserRouter: habilita o sistema de rotas (substitui os href entre .html)
    <BrowserRouter>
      <Routes>
        {/* Cada <Route> mapeia uma URL para um componente/página */}
        <Route path="/"       element={<HomePage />} />
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/admin"  element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}

// export default: torna este componente disponível para ser importado em outros arquivos
export default App;
