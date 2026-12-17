// Hoje.jsx — tela principal: pergunta do dia, modos, chefe da semana (ou acampamento) e as missões.

import { useCallback, useEffect, useState } from 'react';
import { api, hojeISO } from './api';
import { useApp } from './contexto';
import MissaoCartao from './MissaoCartao';

const MODOS = [['BATALHA', '⚔️ Batalha'], ['CALMO', '🍃 Calmo'], ['DESCANSO', '🌙 Descanso']];
const EXPLICACAO = {
  BATALHA: 'Disposição total: todas as missões.',
  CALMO: 'Sem pressa: o principal e no máximo duas extras.',
  DESCANSO: 'Só o que vence hoje, um passo de cada vez. O resto espera.',
};

export default function Hoje() {
  const { dia, setDia, recarregarPerfil, avisar, comemorar } = useApp();
  const [missoes, setMissoes] = useState(null);
  const [chefe, setChefe] = useState(null);
  const hoje = hojeISO();
  const chavePular = `pular-pergunta-${hoje}`;
  const chaveSugestao = `sem-sugestao-${hoje}`;
  const [pulou, setPulou] = useState(() => localStorage.getItem(chavePular) === '1');
  const [recusouSugestao, setRecusouSugestao] = useState(() => localStorage.getItem(chaveSugestao) === '1');

  const carregar = useCallback(async () => {
    try {
      const [m, c] = await Promise.all([api.get('/missoes'), api.get('/chefe')]);
      setMissoes(m);
      setChefe(c);
    } catch (e) {
      avisar(e.message, true);
    }
  }, [avisar]);
  useEffect(() => { carregar(); }, [carregar]);

  // Executa uma ação e depois atualiza a tela e o XP do cabeçalho
  async function agir(fazer) {
    try {
      await fazer();
      await Promise.all([carregar(), recarregarPerfil()]);
    } catch (e) {
      avisar(e.message, true);
    }
  }

  const modo = dia && dia.modo ? dia.modo : 'BATALHA';

  async function escolherModo(novo) {
    try { setDia(await api.put('/dia/modo', { modo: novo })); } catch (e) { avisar(e.message, true); }
  }

  async function responderHumor(valor) {
    if (valor === 'pular') {
      localStorage.setItem(chavePular, '1');
      setPulou(true);
      return;
    }
    await escolherModo({ tranquilo: 'BATALHA', corrido: 'CALMO', osso: 'DESCANSO' }[valor]);
    avisar({ tranquilo: 'Boa! Sua jornada está esperando.', corrido: 'Sem pressa. Só o principal já ajuda muito.',
      osso: 'Dia difícil acontece. Venha para perto da fogueira.' }[valor]);
  }

  const concluir = (id) => agir(async () => {
    const r = await api.post(`/missoes/${id}/concluir`);
    avisar(`+${r.xpGanho} XP. ${r.mensagem || 'Mais uma!'}`);
    comemorar(r.subiuDeNivel);
  });
  const desfazer = (id) => agir(() => api.post(`/missoes/${id}/desfazer`));
  const passo = (id) => agir(async () => {
    const r = await api.post(`/missoes/passos/${id}/concluir`);
    avisar(`+${r.xpGanho} XP. ${r.mensagem || ''}`);
  });

  async function enfrentar() {
    try {
      const r = await api.post('/chefe/enfrentar');
      setChefe(r);
      avisar(`${r.mensagem || 'Chefe enfrentado!'} +${r.xpGanho} XP`);
      await recarregarPerfil();
    } catch (e) { avisar(e.message, true); }
  }

  async function personalizarChefe(nome, meta) {
    try { setChefe(await api.put('/chefe', { nome, meta })); } catch (e) { avisar(e.message, true); }
  }

  async function descansar(tipo) {
    try {
      const r = await api.post('/dia/descansar', { tipo });
      setDia(r);
      if (r.mensagem) avisar(r.mensagem);
    } catch (e) { avisar(e.message, true); }
  }

  if (!missoes || !chefe) return <p className="suave">Carregando...</p>;

  let abertas = missoes.filter((m) => !m.concluidaEm);
  if (modo === 'DESCANSO') abertas = abertas.filter((m) => m.vencendo);
  const principais = abertas.filter((m) => m.tipo === 'MAIN');
  let secundarias = abertas.filter((m) => m.tipo !== 'MAIN');
  if (modo === 'CALMO') secundarias = secundarias.slice(0, 2);
  const feitasHoje = missoes.filter((m) => m.concluidaEm === hoje);
  const comuns = { hoje, onConcluir: concluir, onDesfazer: desfazer, onPasso: passo };

  return (
    <>
      {dia && !dia.modo && !pulou && (
        <div className="bloco centro">
          <b>Como está o seu dia?</b>
          <div className="acoes" style={{ justifyContent: 'center', marginTop: 8 }}>
            <button onClick={() => responderHumor('tranquilo')}>😌 Tá tranquilo</button>
            <button onClick={() => responderHumor('corrido')}>🏃 Tá corrido</button>
            <button onClick={() => responderHumor('osso')}>🥱 Hoje tá osso</button>
            <button onClick={() => responderHumor('pular')}>Pular</button>
          </div>
        </div>
      )}

      {dia && dia.sugerirDescanso && !recusouSugestao && (
        <div className="bloco">
          Parece que a semana está puxada. Quer descansar um pouco?
          <div className="acoes" style={{ marginTop: 8 }}>
            <button onClick={() => escolherModo('DESCANSO')}>Ir para o acampamento</button>
            <button onClick={() => { localStorage.setItem(chaveSugestao, '1'); setRecusouSugestao(true); }}>Agora não</button>
          </div>
        </div>
      )}

      <div className="modos">
        {MODOS.map(([valor, texto]) => (
          <button key={valor} className={modo === valor ? 'ativo' : ''} onClick={() => escolherModo(valor)}>{texto}</button>
        ))}
      </div>
      <p className="suave">{EXPLICACAO[modo]}</p>

      {modo === 'DESCANSO'
        ? <Acampamento dia={dia} onDescansar={descansar} />
        : <CartaoChefe chefe={chefe} onEnfrentar={enfrentar} onPersonalizar={personalizarChefe} />}

      <h2>Main quests</h2>
      {principais.length === 0 && <p className="suave">Nenhuma por agora. Pode respirar.</p>}
      {principais.map((m) => <MissaoCartao key={m.id} m={m} {...comuns} />)}

      {secundarias.length > 0 && <h2>Side quests</h2>}
      {secundarias.map((m) => <MissaoCartao key={m.id} m={m} {...comuns} />)}

      {feitasHoje.length > 0 && <h2>Conquistado hoje ({feitasHoje.length})</h2>}
      {feitasHoje.map((m) => <MissaoCartao key={m.id} m={m} {...comuns} />)}
    </>
  );
}

function CartaoChefe({ chefe, onEnfrentar, onPersonalizar }) {
  const [nome, setNome] = useState(chefe.nome);
  const [meta, setMeta] = useState(chefe.meta);
  const fim = chefe.resultado !== null && chefe.resultado !== undefined;
  const vida = 100 - (fim ? chefe.resultado : chefe.dano);
  const status = !fim ? `${chefe.itens} de ${chefe.meta} itens reunidos nesta semana`
    : chefe.resultado === 100 ? 'Derrotado! Semana que vem tem outro.' : `Fugiu ferido, com ${vida}% de vida. Sem problema.`;

  return (
    <div className="bloco centro">
      <div className="emoji chefe-emoji" key={vida}>{fim && vida === 0 ? "💥" : "👾"}</div>
      <small>Chefe da semana</small><br />
      <b>{chefe.nome}</b>
      <div className="barra chefe" role="progressbar" aria-label="Vida do chefe" aria-valuenow={vida}><i key={vida} style={{ width: `${vida}%` }} /></div>
      <small>{status}</small><br />
      {!fim && (
        <button className="principal" disabled={!chefe.dano} onClick={onEnfrentar} style={{ marginTop: 6 }}>
          {!chefe.dano ? 'Reúna 1 item para enfrentar'
            : chefe.dano === 100 ? 'Estou pronto: enfrentar!' : `Enfrentar agora (ele foge com ${vida}%)`}
        </button>
      )}
      {!fim && (
        <details style={{ marginTop: 8 }}>
          <summary><small>Personalizar</small></summary>
          <div className="form" style={{ marginTop: 6 }}>
            <label>Nome do chefe
              <input value={nome} maxLength={40} onChange={(e) => setNome(e.target.value)}
                onBlur={() => nome.trim() && nome !== chefe.nome && onPersonalizar(nome, meta)} />
            </label>
            <label>Meta da semana (missões)
              <input type="number" min="1" max="50" value={meta} onChange={(e) => setMeta(e.target.value)}
                onBlur={() => Number(meta) !== chefe.meta && onPersonalizar(nome, Number(meta) || 5)} />
            </label>
          </div>
        </details>
      )}
    </div>
  );
}

function Acampamento({ dia, onDescansar }) {
  const feitos = dia ? dia.descansos : [];
  const lenhas = dia ? dia.lenhas : 0;
  return (
    <div className="bloco centro">
      <div className="emoji">{feitos.length ? '🔥'.repeat(feitos.length) : '🪵'}</div>
      <b>Acampamento</b><br />
      <small>{lenhas} {lenhas === 1 ? 'lenha' : 'lenhas'} desde o começo. O chefe pode esperar.</small>
      <div className="acoes" style={{ justifyContent: 'center', marginTop: 8 }}>
        {[['dormir', '😴 Dormi bem'], ['agua', '💧 Bebi água'], ['pausa', '☕ Fiz uma pausa']].map(([tipo, texto]) => (
          <button key={tipo} disabled={feitos.includes(tipo)} onClick={() => onDescansar(tipo)}>{texto}</button>
        ))}
      </div>
    </div>
  );
}
