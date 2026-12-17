// AdminPage.jsx — painel administrativo (equivalente ao admin.html original)
//
// CONCEITOS USADOS (Aulas 16 e 17):
//
//   useState (Aula 17):
//     O estado `usuarios` guarda a lista de usuários.
//     Quando um usuário é excluído, o estado é atualizado com filter()
//     e o React re-renderiza a tabela automaticamente — sem mexer no DOM.
//
//   Eventos (Aula 17):
//     onClick: dispara quando o botão é clicado.
//
//   Renderização condicional (Aula 17):
//     O badge de status usa operador ternário para escolher a cor:
//       status === 'Ativo' ? 'bg-success' : 'bg-secondary'
//
//   Props (Aula 16):
//     A função `renderizarBadge` recebe o status como argumento
//     e retorna o JSX correto — parecido com receber uma prop.
//
//   .map() para listas:
//     Percorre o array `usuarios` e renderiza uma <tr> para cada item.

import { useState } from 'react';
import './atividades.css'; // Projeto: estilos antigos, agora isolados em .pagina-atividades
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Dados iniciais dos usuários (mesmo conteúdo do admin.html original)
// Ficam FORA do componente porque não mudam — são só os dados iniciais
const USUARIOS_INICIAIS = [
  { id: 1, nome: 'Ana Souza',    email: 'ana.souza@email.com',    status: 'Ativo'    },
  { id: 2, nome: 'Bruno Lima',   email: 'bruno.lima@email.com',   status: 'Ativo'    },
  { id: 3, nome: 'Carla Dias',   email: 'carla.dias@email.com',   status: 'Inativo'  },
  { id: 4, nome: 'Diego Alves',  email: 'diego.alves@email.com',  status: 'Ativo'    },
  { id: 5, nome: 'Elaine Rocha', email: 'elaine.rocha@email.com', status: 'Pendente' },
];

function AdminPage() {
  // --- ESTADO: lista de usuários ---
  // useState inicializado com os dados fixos acima
  // `usuarios` é o array atual; `setUsuarios` é a função para atualizá-lo
  const [usuarios, setUsuarios] = useState(USUARIOS_INICIAIS);

  // --- FUNÇÃO DE EXCLUIR (evento onClick) ---

  // Recebe o id do usuário que deve ser removido
  function handleExcluir(id) {
    // Pede confirmação (igual ao confirm() do projeto original)
    const confirmou = window.confirm('Deseja realmente excluir este usuário?');

    if (confirmou) {
      // filter(): cria um NOVO array sem o usuário cujo id foi passado
      // setUsuarios: atualiza o estado → React re-renderiza a tabela automaticamente
      setUsuarios(usuarios.filter((u) => u.id !== id));
    }
  }

  // --- FUNÇÃO AUXILIAR: retorna o badge correto para cada status ---
  // Renderização condicional: escolhe a classe CSS conforme o valor de `status`
  function renderizarBadge(status) {
    if (status === 'Ativo')    return <span className="badge bg-success">Ativo</span>;
    if (status === 'Inativo')  return <span className="badge bg-secondary">Inativo</span>;
    if (status === 'Pendente') return <span className="badge bg-warning text-dark">Pendente</span>;
    return <span className="badge bg-dark">{status}</span>;
  }

  // --- JSX RETORNADO ---

  return (
    <div className="pagina-atividades">
      <Navbar paginaAtual="admin" />

      <main>
        <section id="usuarios">
          <h2>Usuários Cadastrados</h2>

          {/*
            RENDERIZAÇÃO CONDICIONAL (Aula 17):
            Se a lista estiver vazia, mostra uma mensagem.
            Caso contrário, renderiza a tabela.
            Operador ternário: condição ? se_verdadeiro : se_falso
          */}
          {usuarios.length === 0 ? (
            <p className="text-center mt-4">Nenhum usuário cadastrado.</p>
          ) : (
            /* table-responsive: scroll horizontal no mobile (Bootstrap) */
            <div className="table-responsive">
              <table id="tabela-usuarios" className="table table-striped table-hover align-middle">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {/*
                    .map(): percorre o array e renderiza um <tr> por usuário.
                    `key={usuario.id}`: prop obrigatória em listas para o React
                    identificar cada linha de forma eficiente.
                  */}
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>{usuario.id}</td>
                      <td>{usuario.nome}</td>
                      <td>{usuario.email}</td>
                      {/* Renderização condicional do badge */}
                      <td>{renderizarBadge(usuario.status)}</td>
                      <td>
                        <button className="btn btn-sm btn-success me-1">
                          Editar
                        </button>
                        {/*
                          onClick: evento de clique.
                          Arrow function (() => handleExcluir(usuario.id)):
                          necessária para passar o id sem chamar a função
                          na hora em que o componente renderiza.
                        */}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleExcluir(usuario.id)}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AdminPage;
