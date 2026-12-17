// Entrar.jsx — tela de login e de cadastro.

import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from './contexto';

export default function Entrar() {
  const { perfil, entrar, cadastrar, aviso } = useApp();
  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (perfil) return <Navigate to="/" replace />;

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
      <div className="entrada">
        <h1>🧙 Rotina RPG</h1>
        <p className="suave" style={{ textAlign: 'center', margin: '4px 0 16px' }}>
          Organize sua rotina como uma aventura. Aqui você só ganha.
        </p>

        <form className="bloco form" onSubmit={enviar}>
          <h2 style={{ margin: 0 }}>{cadastro ? 'Criar conta' : 'Entrar'}</h2>
          {cadastro && (
            <label>Nome
              <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} autoComplete="name" required />
            </label>
          )}
          <label>E-mail
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          <label>Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
              autoComplete={cadastro ? 'new-password' : 'current-password'} required />
          </label>
          {cadastro && (
            <label>Confirme a senha
              <input type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)}
                autoComplete="new-password" required />
            </label>
          )}
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="principal" disabled={enviando}>
            {enviando ? 'Aguarde...' : cadastro ? 'Criar conta' : 'Entrar'}
          </button>
          <button type="button" onClick={() => { setCadastro(!cadastro); setErro(''); }}>
            {cadastro ? 'Já tenho conta' : 'Quero me cadastrar'}
          </button>
        </form>
      </div>
      {aviso && <div className={`aviso ${aviso.ruim ? 'ruim' : ''}`}>{aviso.texto}</div>}
    </div>
  );
}
