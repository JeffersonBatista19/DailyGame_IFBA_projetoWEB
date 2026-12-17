// Navbar.jsx — componente de navegação reutilizável
//
// CONCEITO DE PROPS (Aula 16):
//   Props são "argumentos" passados de um componente pai para um filho.
//   Aqui o pai passa `paginaAtual` para sabermos qual link destacar.
//   Props são IMUTÁVEIS — o filho só lê, nunca altera.
//
// CONCEITO DE JSX (Aula 16):
//   Parece HTML, mas é JavaScript. Por isso usamos:
//     - className  em vez de  class
//     - {variavel} para inserir expressões JS dentro do JSX

import { Link } from 'react-router-dom';

// A prop `paginaAtual` é passada pelo componente pai (HomePage, LoginPage, AdminPage)
function Navbar({ paginaAtual }) {
  return (
    <header>
      <h1>Aqui nasce meu projeto Web</h1>

      {/* nav#menu: mesmo id do projeto original, para manter o CSS funcionando */}
      <nav id="menu">
        <ul>
          {/*
            Link: componente do React Router que substitui o <a href="...">
            Sem Link, o navegador recarregaria a página inteira a cada clique.
            Com Link, o React troca só o conteúdo — mais rápido (SPA).
          */}
          <li>
            <Link to="/atividades" className={paginaAtual === 'home' ? 'ativo' : ''}>
              Início
            </Link>
          </li>
          <li>
            <Link to="/atividades/login" className={paginaAtual === 'login' ? 'ativo' : ''}>
              Login
            </Link>
          </li>
          <li>
            <Link to="/atividades/admin" className={paginaAtual === 'admin' ? 'ativo' : ''}>
              Admin
            </Link>
          </li>
          <li>
            {/* Projeto: volta para o aplicativo */}
            <Link to="/">← Voltar ao app</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
