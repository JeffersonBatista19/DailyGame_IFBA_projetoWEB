// Layout.jsx — moldura do aplicativo: cabeçalho do personagem, abas e o conteúdo da página.

import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from './contexto';
import Fundo from './Fundo';

export function Avatar({ foto, grande }) {
  return (
    <div className={`foto ${grande ? 'grande' : ''}`}>
      {foto ? <img src={foto} alt="Foto do personagem" /> : '🧙'}
    </div>
  );
}

export default function Layout() {
  const { perfil, dia, aviso, sair } = useApp();
  const { pathname } = useLocation();
  const p = perfil.personagem;
  const modo = (dia && dia.modo ? dia.modo : 'BATALHA').toLowerCase();
  const larga = pathname.startsWith('/admin') || pathname.startsWith('/calendario');

  // Projeto: a tela começa simples. Recompensas só aparecem depois do primeiro XP.
  const abas = [
    ['/', 'Hoje', true],
    ['/missoes', 'Missões'],
    ['/calendario', 'Calendário'],
    ['/personagem', 'Personagem'],
    ...(p.xp > 0 || p.moedas > 0 ? [['/recompensas', 'Recompensas']] : []),
    ['/atividades', 'Atividades'],
    ...(perfil.papel === 'ADMIN' ? [['/admin', 'Admin']] : []),
  ];

  return (
    <div className={`rpg modo-${modo}`}>
      <Fundo />
      <div className={`tela ${larga ? 'larga' : ''}`}>
        <header className="topo">
          <Avatar foto={p.foto} />
          <div className="info">
            <div className="linha">
              <span><b>{p.nome}</b> <small>Nível {p.nivel}</small></span>
              <button onClick={sair}>Sair</button>
            </div>
            <div className="barra"><i style={{ width: `${p.xp % 100}%` }} /></div>
            <small>{p.xp % 100}/100 XP</small>
          </div>
        </header>

        <nav className="abas">
          {abas.map(([destino, texto, exato]) => (
            <NavLink key={destino} to={destino} end={Boolean(exato)}>{texto}</NavLink>
          ))}
        </nav>

        <main><Outlet /></main>
      </div>
      {aviso && <div className={`aviso ${aviso.ruim ? 'ruim' : ''}`}>{aviso.texto}</div>}
    </div>
  );
}
