// Missoes.jsx — criar missões (com passos e prazo) e ajustar main ou side.

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from './api';
import { useApp } from './contexto';

export default function Missoes() {
  const { avisar } = useApp();
  const [params] = useSearchParams();
  const [missoes, setMissoes] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [prazo, setPrazo] = useState(params.get('prazo') || '');
  const [impacto, setImpacto] = useState('1');
  const [passos, setPassos] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('');

  const carregar = useCallback(async () => {
    try {
      const [m, c] = await Promise.all([api.get('/missoes'), api.get('/categorias')]);
      setMissoes(m);
      setCategorias(c);
    } catch (e) { avisar(e.message, true); }
  }, [avisar]);
  useEffect(() => { carregar(); }, [carregar]);

  async function criar(e) {
    e.preventDefault();
    try {
      await api.post('/missoes', {
        titulo,
        categoriaId: categoriaId ? Number(categoriaId) : null,
        prazo: prazo || null,
        impacto: Number(impacto),
        passos: passos.split(',').map((p) => p.trim()).filter(Boolean),
      });
      setTitulo(''); setPassos(''); setPrazo('');
      avisar('Missão criada.');
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }

  async function tentar(fazer, mensagem) {
    try { await fazer(); if (mensagem) avisar(mensagem); carregar(); } catch (e) { avisar(e.message, true); }
  }

  if (!missoes) return <p className="suave">Carregando...</p>;

  return (
    <>
      <h2>Nova missão</h2>
      <form className="bloco form" onSubmit={criar}>
        <input placeholder="O que você precisa fazer?" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required />
        <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} aria-label="Categoria">
          <option value="">Sem categoria</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <label><small>Tem prazo? (opcional)</small>
          <input type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
        </label>
        <label><small>Se não fizer, o que acontece?</small>
          <select value={impacto} onChange={(e) => setImpacto(e.target.value)}>
            <option value="3">Atrapalha muito</option>
            <option value="1">Atrapalha um pouco</option>
            <option value="0">Quase nada</option>
          </select>
        </label>
        <input placeholder="Passos separados por vírgula (opcional)" value={passos} onChange={(e) => setPassos(e.target.value)} />
        <button className="principal">Criar missão</button>
      </form>

      <h2>Todas em aberto</h2>
      {missoes.filter((m) => !m.concluidaEm).map((m) => (
        <div key={m.id} className={`bloco ${m.tipo === 'MAIN' ? 'main' : ''}`}>
          <div className="linha">
            <div>
              {m.titulo}<br />
              <small>{m.tipo === 'MAIN' ? '⭐ Main' : 'Side'} · {m.escolhaManual ? 'escolha sua' : 'automático'}
                {m.prazo ? ` · ${m.prazo.split('-').reverse().join('/')}` : ''}</small>
            </div>
            <div className="acoes">
              <button onClick={() => tentar(() => api.put(`/missoes/${m.id}/tipo`, { tipo: m.tipo === 'MAIN' ? 'SIDE' : 'MAIN' }))}>
                {m.tipo === 'MAIN' ? 'Virar side' : 'Virar main'}
              </button>
              {m.escolhaManual && <button onClick={() => tentar(() => api.put(`/missoes/${m.id}/tipo`, {}))}>Automático</button>}
              <button className="perigo" onClick={() => window.confirm('Excluir esta missão?') && tentar(() => api.del(`/missoes/${m.id}`), 'Missão excluída.')}>Excluir</button>
            </div>
          </div>
        </div>
      ))}
      {missoes.every((m) => m.concluidaEm) && <p className="suave">Nada em aberto.</p>}

      <h2>Categorias</h2>
      <div className="opcoes">
        {categorias.map((c) => (
          <span key={c.id} className="etiqueta">{c.nome}{' '}
            <button style={{ padding: '0 6px', border: 0 }} aria-label={`Excluir categoria ${c.nome}`}
              onClick={() => window.confirm(`Excluir a categoria ${c.nome}? As missões dela ficam sem categoria.`) && tentar(() => api.del(`/categorias/${c.id}`))}>✕</button>
          </span>
        ))}
      </div>
      <form className="acoes" onSubmit={(e) => { e.preventDefault(); tentar(() => api.post('/categorias', { nome: novaCategoria }), 'Categoria criada.'); setNovaCategoria(''); }}>
        <input placeholder="Nova categoria" value={novaCategoria} onChange={(e) => setNovaCategoria(e.target.value)} maxLength={40} required />
        <button>Adicionar</button>
      </form>
    </>
  );
}
