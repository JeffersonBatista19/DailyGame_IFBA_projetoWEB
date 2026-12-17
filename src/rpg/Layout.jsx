// Layout.jsx — moldura do aplicativo: cabeçalho do personagem, abas e o conteúdo da página.

import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from './contexto';
import Fundo from './Fundo';

// Avatar com um anel que mostra o progresso do nível (só no cabeçalho)
export function Avatar({ foto, grande, progresso }) {
  const estilo = progresso === undefined ? undefined : { '--prog': `${progresso}%` };
  return (
    <div className={`avatar ${progresso === undefined ? '' : 'com-anel'}`} style={estilo}>
      <div className={`foto ${grande ? 'grande' : ''}`}>
        {foto ? <img src={foto} alt="Foto do personagem" /> : '🧙'}
      </div>
    </div>
  );
}

// Confete simples feito só com CSS: aparece por poucos segundos
function Festa({ nivel, p }) {
  const pecas = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div className="festa" aria-hidden="true">
      {pecas.map((i) => (
        <span key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i % 7) * 0.08}s`, '--c': i % 4 }} />
      ))}
      {nivel && <div className="festa-nivel">⭐ Nível {p.nivel}!</div>}
    </div>
  );
}

export default function Layout() {
  const { perfil, dia, aviso, festa, sair } = useApp();
  const { pathname } = useLocation();
  const p = perfil.personagem;
  const modo = (dia && dia.modo ? dia.modo : 'BATALHA').toLowerCase();
  const larga = pathname.startsWith('/admin') || pathname.startsWith('/calendario');

  // Projeto: a tela começa simples. Recompensas só aparecem depois do primeiro XP.
  const abas = [
    ['/', '🏠', 'Hoje', true],
    ['/missoes', '📜', 'Missões'],
    ['/calendario', '📅', 'Calendário'],
    ['/personagem', '🧙', 'Personagem'],
    ...(p.xp > 0 || p.moedas > 0 ? [['/recompensas', '🎁', 'Recompensas']] : []),
    ['/atividades', '📚', 'Atividades'],
    ...(perfil.papel === 'ADMIN' ? [['/admin', '🛠️', 'Admin']] : []),
  ];

  return (
    <div className={`rpg modo-${modo}`}>
      <Fundo />
      <div className={`tela ${larga ? 'larga' : ''}`}>
        <header className="topo">
          <Avatar foto={p.foto} progresso={p.xp % 100} />
          <div className="info">
            <div className="linha">
              <span className="nome-personagem">{p.nome} <span className="nivel">Nível {p.nivel}</span></span>
              <button onClick={sair}>Sair</button>
            </div>
            <div className="barra grossa" role="progressbar" aria-label="Experiência" aria-valuenow={p.xp % 100}>
              <i style={{ width: `${p.xp % 100}%` }} />
            </div>
            <div className="linha pequena">
              <small>{p.xp % 100}/100 XP</small>
              <small className="moedas">🪙 {p.moedas} moedas</small>
            </div>
          </div>
        </header>

        <nav className="abas">
          {abas.map(([destino, icone, texto, exato]) => (
            <NavLink key={destino} to={destino} end={Boolean(exato)}>
              <span className="ico" aria-hidden="true">{icone}</span>
              <span className="txt">{texto}</span>
            </NavLink>
          ))}
        </nav>

        <main><Outlet /></main>
      </div>
      {festa && <Festa key={festa.id} nivel={festa.nivel} p={p} />}
      {aviso && <div className={`aviso ${aviso.ruim ? 'ruim' : ''}`}>{aviso.texto}</div>}
    </div>
  );
}
