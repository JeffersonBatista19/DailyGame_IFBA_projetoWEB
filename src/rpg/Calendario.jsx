// Calendario.jsx — as missões com prazo aparecem no dia certo. Clique em um dia para ver e criar missões nele.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, hojeISO } from './api';
import { useApp } from './contexto';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function Calendario() {
  const { avisar } = useApp();
  const hoje = hojeISO();
  const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [escolhido, setEscolhido] = useState(hoje);
  const [missoes, setMissoes] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [impacto, setImpacto] = useState('1');

  const carregar = useCallback(async () => {
    try { setMissoes(await api.get('/missoes')); } catch (e) { avisar(e.message, true); }
  }, [avisar]);
  useEffect(() => { carregar(); }, [carregar]);

  // Agrupa as missões pela data do prazo
  const porDia = useMemo(() => {
    const mapa = {};
    (missoes || []).forEach((m) => { if (m.prazo) (mapa[m.prazo] = mapa[m.prazo] || []).push(m); });
    return mapa;
  }, [missoes]);

  // Grade de 6 semanas começando no domingo antes do dia 1
  const celulas = useMemo(() => {
    const comeco = mes.getDay();
    return Array.from({ length: 42 }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), 1 - comeco + i));
  }, [mes]);

  async function criarNoDia(e) {
    e.preventDefault();
    try {
      await api.post('/missoes', { titulo, prazo: escolhido, impacto: Number(impacto), passos: [] });
      setTitulo('');
      avisar('Missão criada para esse dia.');
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }

  if (!missoes) return <p className="suave">Carregando...</p>;
  const doDia = porDia[escolhido] || [];

  return (
    <>
      <div className="cal-cab">
        <button onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} aria-label="Mês anterior">◀</button>
        <b>{MESES[mes.getMonth()]} de {mes.getFullYear()}</b>
        <button onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} aria-label="Próximo mês">▶</button>
      </div>

      <div className="cal-grade">
        {SEMANA.map((d) => <div key={d} className="cal-dia-semana">{d}</div>)}
        {celulas.map((data) => {
          const iso = hojeISO(data);
          const lista = porDia[iso] || [];
          const classes = ['cal-dia', data.getMonth() !== mes.getMonth() && 'fora', iso === hoje && 'hoje', iso === escolhido && 'escolhido']
            .filter(Boolean).join(' ');
          return (
            <button key={iso} className={classes} onClick={() => setEscolhido(iso)} aria-label={`Dia ${data.getDate()}, ${lista.length} missões`}>
              <span className="num">{data.getDate()}</span>
              {lista.slice(0, 2).map((m) => (
                <span key={m.id} className={`cal-item ${m.tipo === 'MAIN' ? 'main' : ''} ${m.concluidaEm ? 'concluida' : ''}`}>{m.titulo}</span>
              ))}
              {lista.length > 2 && <span className="cal-item">+{lista.length - 2}</span>}
              {lista.length > 0 && <span className="cal-ponto" />}
            </button>
          );
        })}
      </div>

      <h2>{escolhido.split('-').reverse().join('/')}{escolhido === hoje ? ' (hoje)' : ''}</h2>
      {doDia.length === 0 && <p className="suave">Nenhuma missão com prazo nesse dia.</p>}
      {doDia.map((m) => (
        <div key={m.id} className={`bloco ${m.tipo === 'MAIN' ? 'main' : ''}`}>
          <span className={m.concluidaEm ? 'feito' : ''}>{m.titulo}</span>{' '}
          <small>{m.tipo === 'MAIN' ? '⭐ Main' : 'Side'}{m.concluidaEm ? ' · concluída' : ''}</small>
        </div>
      ))}

      <form className="bloco form" onSubmit={criarNoDia}>
        <b>Nova missão neste dia</b>
        <input placeholder="O que você precisa fazer?" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required />
        <select value={impacto} onChange={(e) => setImpacto(e.target.value)} aria-label="Impacto">
          <option value="3">Se não fizer: atrapalha muito</option>
          <option value="1">Se não fizer: atrapalha um pouco</option>
          <option value="0">Se não fizer: quase nada</option>
        </select>
        <button className="principal">Criar para {escolhido.split('-').reverse().slice(0, 2).join('/')}</button>
        <small>Quer passos e categoria? <Link to={`/missoes?prazo=${escolhido}`}>Crie em Missões</Link>.</small>
      </form>
    </>
  );
}
