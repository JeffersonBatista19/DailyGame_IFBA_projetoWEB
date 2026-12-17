// HomePage.jsx — página inicial (equivalente ao index.html original)
//
// CONCEITOS USADOS (Aulas 16 e 17):
//   - Componentes funcionais com JSX
//   - Importação e uso de componentes filhos (Navbar, CardAtividade, Footer)
//   - Props passadas para componentes filhos
//   - Link do React Router substituindo <a href="...">

import './atividades.css'; // Projeto: estilos antigos, agora isolados em .pagina-atividades
import Navbar from './components/Navbar';
import CardAtividade from './components/CardAtividade';
import Footer from './components/Footer';
import { Link } from 'react-router-dom';

function HomePage() {
  // Array de objetos com os dados de cada card — boa prática para evitar repetição
  const atividades = [
    {
      id: 1,
      titulo: 'Atividade 3',
      descricao: 'Página com imagem responsiva e listas sobre a pesquisa de gameficação.',
      linkTexto: 'Ver Atividade 3',
      linkUrl: 'https://github.com/JeffersonBatista19/prg04JeffersonBatista19',
    },
    {
      id: 2,
      titulo: 'Atividade 4 — Sandbox',
      descricao: 'Área de testes livres para experimentar HTML e CSS.',
      linkTexto: 'Área de Sandbox',
      linkUrl: 'https://github.com/JeffersonBatista19/prg04JeffersonBatista19',
    },
    {
      id: 3,
      titulo: 'Paleta de Cores do Projeto',
      descricao: 'Identidade visual e justificativa das cores usadas no projeto.',
      linkTexto: 'Ver Paleta de Cores',
      linkUrl: 'https://github.com/JeffersonBatista19/prg04JeffersonBatista19',
    },
  ];

  return (
    // Fragment (<>) agrupa sem adicionar elemento extra no DOM (Aula 16)
    <div className="pagina-atividades">
      {/*
        Navbar recebe a prop `paginaAtual="home"` para saber qual link destacar.
        Props são passadas como atributos JSX.
      */}
      <Navbar paginaAtual="home" />

      <main>
        {/* Botão de Login — Link interno do React Router */}
        <div style={{ textAlign: 'center' }}>
          <Link to="/atividades/login" className="btn-login">Login</Link>
        </div>

        <section id="sobre">
          <p className="lead">Esta é a minha página inicial.</p>
        </section>

        <section id="atividades">
          <h2>Gameficação de Rotinas</h2>

          {/* Grid Bootstrap: row com gap */}
          <div className="row g-4">
            {/*
              .map(): percorre o array `atividades` e renderiza um CardAtividade
              para cada item. É assim que o React cria listas de elementos.
              A prop `key` é obrigatória em listas — ajuda o React a identificar
              cada item de forma eficiente.
            */}
            {atividades.map((atividade) => (
              <CardAtividade
                key={atividade.id}
                titulo={atividade.titulo}
                descricao={atividade.descricao}
                linkTexto={atividade.linkTexto}
                linkUrl={atividade.linkUrl}
              />
            ))}
          </div>
        </section>

        <aside>
          <p>💡 Este projeto está sendo desenvolvido como parte do curso de Programação Web (PRG04) do IFBA Campus Irecê.</p>
        </aside>
      </main>

      <Footer />
    </div>
  );
}

export default HomePage;
