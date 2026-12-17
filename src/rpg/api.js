// api.js — conversa com o back-end (Spring Boot).
// Projeto: toda chamada leva o token de login no cabeçalho Authorization.

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const CHAVE = 'rotina-token';

let aoExpirar = () => {};

export const lerToken = () => localStorage.getItem(CHAVE);
export const guardarToken = (token) =>
  token ? localStorage.setItem(CHAVE, token) : localStorage.removeItem(CHAVE);
export const definirAoExpirar = (fn) => { aoExpirar = fn; };

export class ApiError extends Error {
  constructor(status, corpo, mensagem) {
    super(mensagem);
    this.status = status;
    this.corpo = corpo;
  }
}

// O back-end devolve dois formatos de erro:
//   validação de campos → { errors: { campo: "mensagem" } }   |   demais erros → { mensagem: "..." }
function textoDoErro(status, corpo) {
  if (corpo && corpo.errors) return Object.values(corpo.errors).join(' ');
  if (corpo && corpo.mensagem) return corpo.mensagem;
  return `Algo deu errado (erro ${status}).`;
}

async function chamar(metodo, caminho, corpo) {
  const headers = {};
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';
  const token = lerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(BASE + caminho, {
      method: metodo,
      headers,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ApiError(0, null, 'Não consegui falar com o servidor. A API está ligada?');
  }

  if (resposta.status === 204) return null;
  let dados = null;
  try { dados = await resposta.json(); } catch { /* resposta sem corpo */ }

  if (!resposta.ok) {
    // Token vencido (ex.: a API reiniciou): volta para o login
    if (resposta.status === 401 && token && !caminho.startsWith('/auth/login')) aoExpirar();
    throw new ApiError(resposta.status, dados, textoDoErro(resposta.status, dados));
  }
  return dados;
}

export const api = {
  get: (caminho) => chamar('GET', caminho),
  post: (caminho, corpo = {}) => chamar('POST', caminho, corpo),
  put: (caminho, corpo = {}) => chamar('PUT', caminho, corpo),
  del: (caminho) => chamar('DELETE', caminho),
};

// ---------- utilidades de data e imagem ----------

/** Data de hoje no formato 2026-12-17 (no fuso do usuário). */
export function hojeISO(data = new Date()) {
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${m}-${d}`;
}

/** Lê um arquivo de imagem, reduz e devolve em texto (data URL). */
export function lerImagem(arquivo, ladoMaximo, recortarQuadrado = false, qualidade = 0.8) {
  return new Promise((resolve, reject) => {
    const imagem = new Image();
    const endereco = URL.createObjectURL(arquivo);
    imagem.onload = () => {
      const tela = document.createElement('canvas');
      const ctx = tela.getContext('2d');
      if (recortarQuadrado) {
        const lado = Math.min(imagem.width, imagem.height);
        tela.width = tela.height = Math.min(ladoMaximo, lado);
        ctx.drawImage(imagem, (imagem.width - lado) / 2, (imagem.height - lado) / 2, lado, lado, 0, 0, tela.width, tela.height);
      } else {
        const k = Math.min(1, ladoMaximo / imagem.width);
        tela.width = Math.round(imagem.width * k);
        tela.height = Math.round(imagem.height * k);
        ctx.drawImage(imagem, 0, 0, tela.width, tela.height);
      }
      URL.revokeObjectURL(endereco);
      resolve(tela.toDataURL('image/jpeg', qualidade));
    };
    imagem.onerror = () => { URL.revokeObjectURL(endereco); reject(new Error('Não consegui ler essa imagem.')); };
    imagem.src = endereco;
  });
}
