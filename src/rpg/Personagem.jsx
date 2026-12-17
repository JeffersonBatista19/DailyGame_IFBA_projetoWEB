// Personagem.jsx — o alter ego: nome, foto, cenário de fundo e conquistas.

import { useEffect, useState } from 'react';
import { api, lerImagem } from './api';
import { useApp } from './contexto';
import { Avatar } from './Layout';

export default function Personagem() {
  const { perfil, cenarios, recarregarPerfil, avisar } = useApp();
  const p = perfil.personagem;
  const [nome, setNome] = useState(p.nome);
  const [conquistas, setConquistas] = useState(null);

  useEffect(() => {
    api.get('/conquistas').then(setConquistas).catch((e) => avisar(e.message, true));
  }, [avisar]);

  async function tentar(fazer, mensagem) {
    try { await fazer(); await recarregarPerfil(); if (mensagem) avisar(mensagem); } catch (e) { avisar(e.message, true); }
  }

  const salvarNome = () => nome.trim() && nome !== p.nome &&
    tentar(() => api.put('/personagem', { nome, foto: p.foto }), 'Nome salvo.');

  async function trocarFoto(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    try {
      const foto = await lerImagem(arquivo, 256, true, 0.85);
      await tentar(() => api.put('/personagem', { nome: p.nome, foto }), 'Foto atualizada.');
    } catch (ex) { avisar(ex.message, true); }
    e.target.value = '';
  }

  async function enviarFundo(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    try {
      const fundo = await lerImagem(arquivo, 1600, false, 0.75);
      await tentar(() => api.put('/personagem/fundo', { fundo }), 'Imagem de fundo atualizada.');
    } catch (ex) { avisar(ex.message, true); }
    e.target.value = '';
  }

  const semCenario = !perfil.cenarioId;
  return (
    <>
      <h2>Seu alter ego</h2>
      <div className="bloco">
        <div className="linha">
          <Avatar foto={p.foto} grande />
          <div className="info form">
            <label>Nome do personagem
              <input value={nome} maxLength={24} onChange={(e) => setNome(e.target.value)} onBlur={salvarNome} />
            </label>
            <label>Foto (qualquer imagem que você quiser)
              <input type="file" accept="image/*" onChange={trocarFoto} />
            </label>
            {p.foto && <button onClick={() => tentar(() => api.put('/personagem', { nome: p.nome, foto: '' }), 'Foto removida.')}>Remover foto</button>}
            <small>Nível {p.nivel} · {p.xp} XP · {p.moedas} moedas</small>
          </div>
        </div>
      </div>

      <h2>Cenário de fundo</h2>
      <div className="bloco">
        <div className="opcoes">
          {cenarios.map((c) => (
            <button key={c.id} className={perfil.cenarioId === c.id ? 'ativo' : ''}
              onClick={() => tentar(() => api.put('/personagem/cenario', { cenarioId: c.id }))}>{c.nome}</button>
          ))}
          {p.fundoPersonalizado && (
            <button className={semCenario ? 'ativo' : ''} onClick={() => tentar(() => api.put('/personagem/cenario', { cenarioId: null }))}>🖼️ Minha imagem</button>
          )}
          <button className={semCenario && !p.fundoPersonalizado ? 'ativo' : ''}
            onClick={() => tentar(async () => { await api.put('/personagem/cenario', { cenarioId: null }); if (p.fundoPersonalizado) await api.del('/personagem/fundo'); })}>Sem fundo</button>
        </div>
        <label>Ou envie a sua imagem
          <input type="file" accept="image/*" onChange={enviarFundo} />
        </label>
        <small>Só você vê essa imagem. Use uma foto sua ou com licença livre.</small>
        {perfil.cenarioId && (() => {
          const atual = cenarios.find((c) => c.id === perfil.cenarioId);
          return atual && atual.credito ? <><br /><small>Crédito: {atual.credito}</small></> : null;
        })()}
      </div>

      <h2>Conquistas</h2>
      {!conquistas && <p className="suave">Carregando...</p>}
      {conquistas && conquistas.map((c) => (
        <div key={c.id} className="bloco">
          {c.conquistada ? '🏆' : '🔒'} <b>{c.titulo}</b> <small>{c.descricao}</small>
          {c.data && <small> · {c.data.split('-').reverse().join('/')}</small>}
        </div>
      ))}
    </>
  );
}
