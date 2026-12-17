// contexto.jsx — dados que várias telas usam: quem está logado, o dia de hoje, os cenários e os avisos.
// Projeto: o Context do React evita passar essas informações de componente em componente (props).

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, definirAoExpirar, guardarToken, lerToken } from './api';

const Contexto = createContext(null);
export const useApp = () => useContext(Contexto);

export function AppProvider({ children }) {
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(lerToken()));
  const [dia, setDia] = useState(null);
  const [cenarios, setCenarios] = useState([]);
  const [aviso, setAviso] = useState(null);
  // Projeto: comemoração visual (confete) ao concluir uma missão
  const [festa, setFesta] = useState(null);
  const temporizador = useRef();

  const avisar = useCallback((texto, ruim = false) => {
    setAviso({ texto, ruim });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 3800);
  }, []);

  const comemorar = useCallback((subiuDeNivel = false) => {
    setFesta({ id: Date.now(), nivel: subiuDeNivel });
    setTimeout(() => setFesta(null), 2400);
  }, []);

  const sair = useCallback(() => {
    guardarToken(null);
    setPerfil(null);
    setDia(null);
  }, []);

  // Se o servidor disser que o login venceu, volta para a tela de entrada
  useEffect(() => {
    definirAoExpirar(() => { sair(); avisar('Sua sessão expirou. Entre de novo.', true); });
  }, [sair, avisar]);

  // Ao abrir o site já com token guardado, confere quem é
  useEffect(() => {
    if (!lerToken()) return;
    api.get('/auth/me').then(setPerfil).catch(() => guardarToken(null)).finally(() => setCarregando(false));
  }, []);

  // Depois do login, carrega o dia de hoje e os cenários
  const usuarioId = perfil ? perfil.id : null;
  useEffect(() => {
    if (!usuarioId) return;
    api.get('/dia').then(setDia).catch(() => {});
    api.get('/cenarios').then(setCenarios).catch(() => {});
  }, [usuarioId]);

  const recarregarPerfil = useCallback(async () => setPerfil(await api.get('/auth/me')), []);
  const recarregarDia = useCallback(async () => setDia(await api.get('/dia')), []);

  const entrar = async (email, senha) => {
    const r = await api.post('/auth/login', { email, senha });
    guardarToken(r.token);
    setPerfil(r.perfil);
  };

  const cadastrar = async (nome, email, senha) => {
    const r = await api.post('/auth/register', { nome, email, senha });
    guardarToken(r.token);
    setPerfil(r.perfil);
  };

  const encerrar = async () => {
    try { await api.post('/auth/logout'); } catch { /* sai mesmo assim */ }
    sair();
  };

  const valor = {
    perfil, carregando, dia, setDia, cenarios, aviso, festa, comemorar,
    avisar, entrar, cadastrar, sair: encerrar, recarregarPerfil, recarregarDia,
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
