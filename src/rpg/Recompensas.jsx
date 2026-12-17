// Recompensas.jsx — prêmios que a própria pessoa cria e troca por moedas. Gastar moedas não baixa o nível.

import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { useApp } from './contexto';

export default function Recompensas() {
  const { perfil, recarregarPerfil, avisar } = useApp();
  const [lista, setLista] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [preco, setPreco] = useState('');

  const carregar = useCallback(async () => {
    try { setLista(await api.get('/recompensas')); } catch (e) { avisar(e.message, true); }
  }, [avisar]);
  useEffect(() => { carregar(); }, [carregar]);

  async function criar(e) {
    e.preventDefault();
    try {
      await api.post('/recompensas', { titulo, preco: Number(preco) });
      setTitulo(''); setPreco('');
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }

  async function resgatar(r) {
    try {
      const resposta = await api.post(`/recompensas/${r.id}/resgatar`);
      avisar(resposta.mensagem);
      await recarregarPerfil();
    } catch (e) { avisar(e.message, true); }
  }

  async function excluir(id) {
    if (!window.confirm('Excluir esta recompensa?')) return;
    try { await api.del(`/recompensas/${id}`); carregar(); } catch (e) { avisar(e.message, true); }
  }

  const moedas = perfil.personagem.moedas;
  if (!lista) return <p className="suave">Carregando...</p>;

  return (
    <>
      <p className="suave">Você tem <b>{moedas}</b> moedas. Gastar moedas não baixa seu nível.</p>
      <h2>Suas recompensas</h2>
      {lista.length === 0 && <p className="suave">Crie a primeira abaixo, por exemplo "1 episódio de série".</p>}
      {lista.map((r) => (
        <div key={r.id} className="bloco linha">
          <span>{r.titulo} <small>{r.preco} moedas</small></span>
          <div className="acoes">
            <button className="principal" disabled={moedas < r.preco} onClick={() => resgatar(r)}>Resgatar</button>
            <button className="perigo" onClick={() => excluir(r.id)} aria-label={`Excluir ${r.titulo}`}>✕</button>
          </div>
        </div>
      ))}
      <form className="bloco form" onSubmit={criar}>
        <input placeholder="Nova recompensa" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={60} required />
        <input type="number" min="1" max="100000" placeholder="Preço em moedas" value={preco} onChange={(e) => setPreco(e.target.value)} required />
        <button>Adicionar</button>
      </form>
    </>
  );
}
