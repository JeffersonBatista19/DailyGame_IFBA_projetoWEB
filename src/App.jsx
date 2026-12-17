// App.jsx — componente raiz: as rotas do aplicativo.
// Projeto: o app (Rotina RPG) fica em "/", e as páginas de treino das aulas foram para "/atividades".

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './rpg/contexto';
import Layout from './rpg/Layout';
import Entrar from './rpg/Entrar';
import Hoje from './rpg/Hoje';
import Missoes from './rpg/Missoes';
import Calendario from './rpg/Calendario';
import Personagem from './rpg/Personagem';
import Recompensas from './rpg/Recompensas';
import Admin from './rpg/Admin';
import './rpg/rpg.css';

// Páginas de treino (aulas anteriores)
import AtividadesPage from './atividades/AtividadesPage';
import LoginPage from './atividades/LoginPage';
import AdminPage from './atividades/AdminPage';

// Só deixa passar quem está logado (e, se pedir, quem é admin)
function Protegida({ exigeAdmin }) {
  const { perfil, carregando } = useApp();
  if (carregando) return <div className="rpg"><p className="suave" style={{ padding: 24 }}>Carregando...</p></div>;
  if (!perfil) return <Navigate to="/entrar" replace />;
  if (exigeAdmin && perfil.papel !== 'ADMIN') return <Navigate to="/" replace />;
  return <Layout />;
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/entrar" element={<Entrar />} />

          <Route element={<Protegida />}>
            <Route path="/" element={<Hoje />} />
            <Route path="/missoes" element={<Missoes />} />
            <Route path="/calendario" element={<Calendario />} />
            <Route path="/personagem" element={<Personagem />} />
            <Route path="/recompensas" element={<Recompensas />} />
          </Route>

          <Route element={<Protegida exigeAdmin />}>
            <Route path="/admin" element={<Admin />} />
          </Route>

          <Route path="/atividades" element={<AtividadesPage />} />
          <Route path="/atividades/login" element={<LoginPage />} />
          <Route path="/atividades/admin" element={<AdminPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
