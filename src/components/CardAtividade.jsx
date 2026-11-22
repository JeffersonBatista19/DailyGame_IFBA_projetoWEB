// CardAtividade.jsx — componente de card reutilizável para a HomePage
//
// CONCEITO DE PROPS (Aula 16):
//   Este componente recebe 3 props do componente pai (HomePage):
//     - titulo:    o nome da atividade
//     - descricao: o texto explicativo
//     - linkTexto: o texto do botão
//     - linkUrl:   o destino do botão (rota React Router)
//
// Props tornam o componente genérico: um único CardAtividade serve
// para qualquer card, só mudando as props passadas.

import { Link } from 'react-router-dom';

// Desestruturamos as props diretamente no parâmetro: { titulo, descricao, ... }
// É equivalente a: function CardAtividade(props) { const titulo = props.titulo; ... }
function CardAtividade({ titulo, descricao, linkTexto, linkUrl }) {
  return (
    // col-12 col-md-6 col-lg-4: grid Bootstrap — 1 col celular, 2 tablet, 3 desktop
    <div className="col-12 col-md-6 col-lg-4">
      {/* article.card.h-100: semântico + Bootstrap card com altura total */}
      <article className="card h-100">
        <div className="card-body">
          {/* className em vez de class (regra do JSX) */}
          <h3 className="card-title h5">{titulo}</h3>
          <p className="card-text">{descricao}</p>

          {/* Se o link começa com "/" é rota interna → usa Link */}
          {linkUrl.startsWith('/') ? (
            <Link to={linkUrl} className="btn btn-primary btn-sm">
              {linkTexto}
            </Link>
          ) : (
            <a href={linkUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
              {linkTexto}
            </a>
          )}
        </div>
      </article>
    </div>
  );
}

export default CardAtividade;
