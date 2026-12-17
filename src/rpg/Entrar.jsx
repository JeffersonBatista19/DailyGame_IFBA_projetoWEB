// Entrar.jsx — tela de login e de cadastro.
// Projeto: à esquerda uma vitrine do app (ideia sem punição), à direita o formulário em vidro.

import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from './contexto';

const DESTAQUES = [
  ['🌱', 'Aqui você só ganha', 'Tarefa não feita não tira nada de você.'],
  ['🌙', 'Respeita o seu dia', 'Batalha, calmo ou descanso: você escolhe.'],
  ['👾', 'Um chefe por semana', 'Cada missão concluída enfraquece o chefe.'],
];

export default function Entrar() {
  const { perfil, entrar, cadastrar, aviso } = useApp();
  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  // Projeto: a tela de entrada sorteia um dos cenários para ficar atrás do formulário
  const fundo = useMemo(() => ['fliperama', 'floresta-outono', 'dunas', 'pinheiros-mar'][Math.floor(Math.random() * 4)], []);

  if (perfil) return <Navigate to="/" replace />;

  function trocarModo(novo) {
    setCadastro(novo);
    setErro('');
  }

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    if (cadastro && senha !== confirmacao) {
      setErro('As senhas não são iguais.');
      return;
    }
    setEnviando(true);
    try {
      if (cadastro) await cadastrar(nome, email, senha);
      else await entrar(email, senha);
    } catch (ex) {
      setErro(ex.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="rpg">
      <div className="rpg-fundo" style={{ backgroundImage: `url(/cenarios/${fundo}.jpg)` }} />
      <div className="entrada">
        <section className="vitrine">
          <div className="logo" aria-hidden="true">🧙</div>
          <h1>DailyGame</h1>
          <p className="slogan">Organize sua rotina como uma aventura.</p>
          <ul className="destaques">
            {DESTAQUES.map(([icone, titulo, texto]) => (
              <li key={titulo}>
                <span className="icone" aria-hidden="true">{icone}</span>
                <span><b>{titulo}</b><br /><small>{texto}</small></span>
              </li>
            ))}
          </ul>
        </section>

        <form className="cartao-entrada" onSubmit={enviar}>
          <div className="alternar" role="tablist">
            <button type="button" role="tab" aria-selected={!cadastro} className={!cadastro ? 'ativo' : ''} onClick={() => trocarModo(false)}>Entrar</button>
            <button type="button" role="tab" aria-selected={cadastro} className={cadastro ? 'ativo' : ''} onClick={() => trocarModo(true)}>Criar conta</button>
          </div>
          {cadastro && (
            <label>Nome
              <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} autoComplete="name" placeholder="Como quer ser chamado" required />
            </label>
          )}
          <label>E-mail
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="voce@email.com" required />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
              autoComplete={cadastro ? 'new-password' : 'current-password'} placeholder={cadastro ? 'Mínimo 6 caracteres' : 'Sua senha'} required />
          </label>
          {cadastro && (
            <label>Confirme a senha
              <input type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)}
                autoComplete="new-password" placeholder="Repita a senha" required />
            </label>
          )}
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="principal grande" disabled={enviando}>
            {enviando ? 'Aguarde...' : cadastro ? 'Começar a aventura' : 'Entrar'}
          </button>
        </form>
      </div>
      {aviso && <div className={`aviso ${aviso.ruim ? 'ruim' : ''}`}>{aviso.texto}</div>}
    </div>
  );
}
