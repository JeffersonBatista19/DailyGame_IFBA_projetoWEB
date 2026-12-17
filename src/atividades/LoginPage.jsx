// LoginPage.jsx — página de login (equivalente ao login.html original)
//
// CONCEITOS USADOS (Aulas 16 e 17):
//
//   useState (Aula 17):
//     Hook que cria uma variável de estado. Quando o estado muda,
//     o React re-renderiza o componente automaticamente.
//     Sintaxe: const [valor, setValor] = useState(valorInicial)
//
//   Eventos (Aula 17):
//     Em React, eventos são escritos em camelCase:
//       onChange  → dispara a cada tecla digitada no input
//       onSubmit  → dispara quando o formulário é enviado
//     O evento recebe um objeto sintético (SyntheticEvent) como parâmetro.
//     e.preventDefault() impede o comportamento padrão (recarregar a página).
//
//   Renderização condicional (Aula 17):
//     {erroEmail && <div>...</div>} → só renderiza se erroEmail for verdadeiro
//     Substitui o if/else que faríamos no HTML puro.

import { useState } from 'react';          // importa o hook useState do React
import { useNavigate } from 'react-router-dom'; // hook para navegar entre rotas
import './atividades.css'; // Projeto: estilos antigos, agora isolados em .pagina-atividades
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function LoginPage() {
  // --- ESTADOS (useState) ---

  // Estado para guardar o valor digitado no campo e-mail
  const [email, setEmail] = useState('');

  // Estado para guardar o valor digitado no campo senha
  const [senha, setSenha] = useState('');

  // Estados para guardar as mensagens de erro (string vazia = sem erro)
  const [erroEmail, setErroEmail] = useState('');
  const [erroSenha, setErroSenha] = useState('');

  // useNavigate: função que redireciona para outra rota (substitui window.location.href)
  const navigate = useNavigate();

  // --- FUNÇÃO DE VALIDAÇÃO (evento onSubmit) ---

  // Essa função é chamada quando o usuário clica em "Entrar"
  // O parâmetro `e` é o evento do formulário
  function handleSubmit(e) {
    e.preventDefault(); // impede o envio real (login é fictício)

    let valido = true;

    // --- Validação do e-mail ---
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.trim() === '') {
      setErroEmail('O e-mail é obrigatório.');  // atualiza o estado de erro
      valido = false;
    } else if (!regexEmail.test(email)) {
      setErroEmail('Digite um e-mail em um formato válido.');
      valido = false;
    } else {
      setErroEmail(''); // limpa o erro quando o campo está correto
    }

    // --- Validação da senha ---
    if (senha.trim() === '') {
      setErroSenha('A senha é obrigatória.');
      valido = false;
    } else if (senha.length < 6) {
      setErroSenha('A senha deve ter pelo menos 6 caracteres.');
      valido = false;
    } else {
      setErroSenha('');
    }

    // Se as duas validações passaram, redireciona para o painel
    if (valido) {
      navigate('/atividades/admin'); // Projeto: as páginas de treino ficam em /atividades // substitui window.location.href = 'admin.html'
    }
  }

  // --- JSX RETORNADO ---

  return (
    <div className="pagina-atividades">
      <Navbar paginaAtual="login" />

      <main>
        <section id="login">
          <h2>Área de Login</h2>

          {/*
            onSubmit={handleSubmit}: quando o form for enviado,
            chama a função handleSubmit definida acima.
            noValidate: desativa o balão padrão do navegador (igual ao original)
          */}
          <form id="form-login" onSubmit={handleSubmit} noValidate>

            <div className="mb-3">
              <label htmlFor="email" className="form-label">E-mail:</label>
              {/*
                onChange: evento disparado a cada tecla.
                e.target.value: valor atual do input.
                setEmail(...): atualiza o estado — React re-renderiza o componente.

                RENDERIZAÇÃO CONDICIONAL:
                  erroEmail ? 'is-invalid' : ''
                  Se erroEmail tiver texto, adiciona a classe 'is-invalid' do Bootstrap.
              */}
              <input
                type="email"
                id="email"
                name="email"
                className={`form-control ${erroEmail ? 'is-invalid' : ''}`}
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {/*
                RENDERIZAÇÃO CONDICIONAL (Aula 17):
                  {erroEmail && <div>...</div>}
                  → O <div> só aparece na tela quando erroEmail for uma string não vazia.
                  É o equivalente React ao d-none / .visivel do projeto original.
              */}
              {erroEmail && (
                <div className="invalid-feedback">{erroEmail}</div>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="senha" className="form-label">Senha:</label>
              <input
                type="password"
                id="senha"
                name="senha"
                className={`form-control ${erroSenha ? 'is-invalid' : ''}`}
                placeholder="Mínimo 6 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              {erroSenha && (
                <div className="invalid-feedback">{erroSenha}</div>
              )}
            </div>

            <button type="submit" className="btn btn-success w-100">
              Entrar
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
