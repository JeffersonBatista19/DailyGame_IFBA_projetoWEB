// MissaoCartao.jsx — cartão de uma missão (usado em "Hoje").

export function textoPrazo(m, hoje) {
  if (!m.prazo) return 'sem prazo';
  if (m.prazo === hoje) return 'para hoje';
  if (m.prazo < hoje) return 'quando der'; // Projeto: prazo que passou não é "atrasado", só "quando der"
  const [, mes, dia] = m.prazo.split('-');
  return `até ${dia}/${mes}`;
}

export default function MissaoCartao({ m, hoje, onConcluir, onDesfazer, onPasso }) {
  const main = m.tipo === 'MAIN';
  const feita = Boolean(m.concluidaEm);
  const feitos = m.passos.filter((p) => p.feito).length;
  return (
    <div className={`bloco missao ${main ? 'main' : ''} ${feita ? 'concluida' : ''}`}>
      <div className="linha">
        <div className="missao-texto">
          <div className="missao-titulo">
            {main && <span className="selo">⭐ MAIN</span>}
            <span className={feita ? 'feito' : ''}>{m.titulo}</span>
          </div>
          <small>{main ? 'Principal' : 'Secundária'} · {m.categoria || 'sem categoria'} · {textoPrazo(m, hoje)}</small>
        </div>
        {feita
          ? <button onClick={() => onDesfazer(m.id)}>Desfazer</button>
          : <button className="principal grande" onClick={() => onConcluir(m.id)}>Concluir +{m.xpPrevisto}</button>}
      </div>
      {m.passos.length > 0 && (
        <>
          <div className="progresso-passos">
            <div className="barra" aria-hidden="true"><i style={{ width: `${(feitos / m.passos.length) * 100}%` }} /></div>
            <small>{feitos}/{m.passos.length} passos</small>
          </div>
          <ul className="passos">
            {m.passos.map((p) => (
              <li key={p.id}>
                <button disabled={p.feito || feita} onClick={() => onPasso(p.id)} aria-label={`Concluir passo ${p.titulo}`}>
                  {p.feito ? '✔' : '○'}
                </button>
                <span className={p.feito ? 'feito' : ''}>{p.titulo}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
