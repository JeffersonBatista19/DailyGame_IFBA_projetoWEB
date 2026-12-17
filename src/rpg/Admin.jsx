// Admin.jsx — painel do administrador: usuários, conteúdo do jogo (conquistas, mensagens, cenários) e números gerais.
// Projeto: o back-end também barra quem não é ADMIN (403). Esta tela só facilita o uso.

import { useCallback, useEffect, useState } from 'react';
import { api, lerImagem } from './api';
import { useApp } from './contexto';

const ABAS = ['Usuários', 'Conquistas', 'Mensagens', 'Cenários', 'Números'];

export default function Admin() {
  const [aba, setAba] = useState('Usuários');
  return (
    <>
      <h2 style={{ marginTop: 0 }}>Painel do administrador</h2>
      <div className="opcoes">
        {ABAS.map((a) => <button key={a} className={aba === a ? 'ativo' : ''} onClick={() => setAba(a)}>{a}</button>)}
      </div>
      {aba === 'Usuários' && <Usuarios />}
      {aba === 'Conquistas' && <Conquistas />}
      {aba === 'Mensagens' && <Mensagens />}
      {aba === 'Cenários' && <Cenarios />}
      {aba === 'Números' && <Numeros />}
    </>
  );
}

// Carrega uma lista da API e devolve também a função para recarregar
function useLista(caminho) {
  const { avisar } = useApp();
  const [lista, setLista] = useState(null);
  const carregar = useCallback(async () => {
    try { setLista(await api.get(caminho)); } catch (e) { avisar(e.message, true); }
  }, [caminho, avisar]);
  useEffect(() => { carregar(); }, [carregar]);
  return [lista, carregar];
}

// ---------------------------------------------------------------- Usuários
function Usuarios() {
  const { perfil, avisar } = useApp();
  const [busca, setBusca] = useState('');
  const [termo, setTermo] = useState('');
  const [pagina, setPagina] = useState(0);
  const [dados, setDados] = useState(null);
  const [novo, setNovo] = useState({ nome: '', email: '', senha: '', papel: 'USER' });

  const carregar = useCallback(async () => {
    try {
      setDados(await api.get(`/usuarios/findall?page=${pagina}&size=8&busca=${encodeURIComponent(termo)}`));
    } catch (e) { avisar(e.message, true); }
  }, [pagina, termo, avisar]);
  useEffect(() => { carregar(); }, [carregar]);

  async function tentar(fazer, mensagem) {
    try { await fazer(); if (mensagem) avisar(mensagem); carregar(); } catch (e) { avisar(e.message, true); }
  }

  const atualizar = (u, mudanca) => tentar(() => api.put('/usuarios/update',
    { id: u.id, nome: u.nome, email: u.email, status: u.status, papel: u.papel, ...mudanca }), 'Usuário atualizado.');

  async function criar(e) {
    e.preventDefault();
    await tentar(() => api.post('/usuarios/save', novo), 'Usuário criado.');
    setNovo({ nome: '', email: '', senha: '', papel: 'USER' });
  }

  if (!dados) return <p className="suave">Carregando...</p>;
  return (
    <>
      <form className="acoes" onSubmit={(e) => { e.preventDefault(); setPagina(0); setTermo(busca); }}>
        <input placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <button>Buscar</button>
        {termo && <button type="button" onClick={() => { setBusca(''); setTermo(''); setPagina(0); }}>Limpar</button>}
      </form>

      <div className="tabela-rolagem">
        <table>
          <thead><tr><th>Nome</th><th>E-mail</th><th>Status</th><th>Papel</th><th>Ações</th></tr></thead>
          <tbody>
            {dados.content.map((u) => {
              const eu = u.id === perfil.id;
              return (
                <tr key={u.id}>
                  <td>{u.nome}{eu && <small> (você)</small>}</td>
                  <td>{u.email}</td>
                  <td><span className={`etiqueta ${u.status === 'Ativo' ? 'ok' : u.status === 'Inativo' ? 'ruim' : ''}`}>{u.status}</span></td>
                  <td><span className={`etiqueta ${u.papel === 'ADMIN' ? 'admin' : ''}`}>{u.papel}</span></td>
                  <td>
                    <div className="acoes">
                      <button disabled={eu} onClick={() => atualizar(u, { status: u.status === 'Inativo' ? 'Ativo' : 'Inativo' })}>
                        {u.status === 'Inativo' ? 'Ativar' : 'Inativar'}
                      </button>
                      <button disabled={eu} onClick={() => atualizar(u, { papel: u.papel === 'ADMIN' ? 'USER' : 'ADMIN' })}>
                        {u.papel === 'ADMIN' ? 'Tirar admin' : 'Tornar admin'}
                      </button>
                      <button className="perigo" disabled={eu}
                        onClick={() => window.confirm(`Excluir ${u.nome}? Os dados dele também serão apagados.`) &&
                          tentar(() => api.del(`/usuarios/delete/${u.id}`), 'Usuário excluído.')}>Excluir</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dados.content.length === 0 && <p className="suave">Nenhum usuário encontrado.</p>}

      <div className="linha" style={{ margin: '8px 0' }}>
        <small>{dados.totalElements} usuários · página {dados.number + 1} de {Math.max(1, dados.totalPages)}</small>
        <div className="acoes">
          <button disabled={dados.first} onClick={() => setPagina(pagina - 1)}>◀ Anterior</button>
          <button disabled={dados.last} onClick={() => setPagina(pagina + 1)}>Próxima ▶</button>
        </div>
      </div>

      <h2>Novo usuário</h2>
      <form className="bloco form" onSubmit={criar}>
        <input placeholder="Nome" value={novo.nome} maxLength={100} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} required />
        <input type="email" placeholder="E-mail" value={novo.email} onChange={(e) => setNovo({ ...novo, email: e.target.value })} required />
        <input type="password" placeholder="Senha (mínimo 6 caracteres)" value={novo.senha} onChange={(e) => setNovo({ ...novo, senha: e.target.value })} required />
        <select value={novo.papel} onChange={(e) => setNovo({ ...novo, papel: e.target.value })} aria-label="Papel">
          <option value="USER">Usuário comum</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <button className="principal">Criar usuário</button>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- Conquistas
const METRICAS = [['MISSOES', 'Missões concluídas'], ['NIVEL', 'Nível do personagem'], ['DESCANSOS', 'Dias com descanso'],
  ['RESGATES', 'Recompensas resgatadas'], ['CHEFES', 'Chefes derrotados']];

function Conquistas() {
  const { avisar } = useApp();
  const [lista, carregar] = useLista('/admin/conquistas');
  const vazio = { id: null, titulo: '', descricao: '', metrica: 'MISSOES', valor: 1 };
  const [form, setForm] = useState(vazio);

  async function salvar(e) {
    e.preventDefault();
    const corpo = { titulo: form.titulo, descricao: form.descricao, regra: `${form.metrica}:${form.valor}` };
    try {
      if (form.id) await api.put(`/admin/conquistas/${form.id}`, corpo); else await api.post('/admin/conquistas', corpo);
      avisar('Conquista salva.');
      setForm(vazio);
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }

  const editar = (c) => { const [metrica, valor] = c.regra.split(':'); setForm({ id: c.id, titulo: c.titulo, descricao: c.descricao, metrica, valor }); };
  const excluir = async (c) => {
    if (!window.confirm(`Excluir a conquista "${c.titulo}"?`)) return;
    try { await api.del(`/admin/conquistas/${c.id}`); carregar(); } catch (ex) { avisar(ex.message, true); }
  };

  if (!lista) return <p className="suave">Carregando...</p>;
  return (
    <>
      {lista.map((c) => (
        <div key={c.id} className="bloco linha">
          <span><b>{c.titulo}</b> <small>{c.descricao} · regra {c.regra}</small></span>
          <div className="acoes"><button onClick={() => editar(c)}>Editar</button><button className="perigo" onClick={() => excluir(c)}>Excluir</button></div>
        </div>
      ))}
      <h2>{form.id ? 'Editar conquista' : 'Nova conquista'}</h2>
      <form className="bloco form" onSubmit={salvar}>
        <input placeholder="Título" value={form.titulo} maxLength={60} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required />
        <input placeholder="Descrição" value={form.descricao} maxLength={150} onChange={(e) => setForm({ ...form, descricao: e.target.value })} required />
        <div className="acoes">
          <select value={form.metrica} onChange={(e) => setForm({ ...form, metrica: e.target.value })} aria-label="Métrica">
            {METRICAS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
          <input type="number" min="1" max="9999" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} aria-label="Valor" style={{ width: 90 }} required />
        </div>
        <small>Ela é desbloqueada quando a pessoa chega a esse valor.</small>
        <div className="acoes"><button className="principal">Salvar</button>{form.id && <button type="button" onClick={() => setForm(vazio)}>Cancelar</button>}</div>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- Mensagens
const GATILHOS = [['MISSAO', 'Ao concluir uma missão'], ['PASSO', 'Ao concluir um passo'], ['DESCANSO', 'Ao descansar'],
  ['CHEFE_DERROTADO', 'Ao derrotar o chefe'], ['CHEFE_FERIDO', 'Quando o chefe foge ferido']];

function Mensagens() {
  const { avisar } = useApp();
  const [lista, carregar] = useLista('/admin/mensagens');
  const vazio = { id: null, texto: '', gatilho: 'MISSAO', ativa: true };
  const [form, setForm] = useState(vazio);

  async function salvar(e) {
    e.preventDefault();
    const corpo = { texto: form.texto, gatilho: form.gatilho, ativa: form.ativa };
    try {
      if (form.id) await api.put(`/admin/mensagens/${form.id}`, corpo); else await api.post('/admin/mensagens', corpo);
      avisar('Mensagem salva.');
      setForm(vazio);
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }
  const alternar = async (m) => {
    try { await api.put(`/admin/mensagens/${m.id}`, { texto: m.texto, gatilho: m.gatilho, ativa: !m.ativa }); carregar(); } catch (ex) { avisar(ex.message, true); }
  };
  const excluir = async (m) => {
    if (!window.confirm('Excluir esta mensagem?')) return;
    try { await api.del(`/admin/mensagens/${m.id}`); carregar(); } catch (ex) { avisar(ex.message, true); }
  };

  if (!lista) return <p className="suave">Carregando...</p>;
  const nomeGatilho = (g) => GATILHOS.find(([v]) => v === g)[1];
  return (
    <>
      {lista.map((m) => (
        <div key={m.id} className="bloco linha">
          <span className={m.ativa ? '' : 'feito'}>{m.texto}<br /><small>{nomeGatilho(m.gatilho)}</small></span>
          <div className="acoes">
            <button onClick={() => alternar(m)}>{m.ativa ? 'Desativar' : 'Ativar'}</button>
            <button onClick={() => setForm(m)}>Editar</button>
            <button className="perigo" onClick={() => excluir(m)}>Excluir</button>
          </div>
        </div>
      ))}
      <h2>{form.id ? 'Editar mensagem' : 'Nova mensagem'}</h2>
      <form className="bloco form" onSubmit={salvar}>
        <textarea rows={2} placeholder="Texto da mensagem" value={form.texto} maxLength={300} onChange={(e) => setForm({ ...form, texto: e.target.value })} required />
        <small>Dá para usar {'{n}'} (missões concluídas), {'{categoria}'}, {'{nivel}'} e {'{chefe}'}: eles são trocados pelos valores reais.</small>
        <select value={form.gatilho} onChange={(e) => setForm({ ...form, gatilho: e.target.value })} aria-label="Quando aparece">
          {GATILHOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <label className="acoes"><input type="checkbox" checked={form.ativa} onChange={(e) => setForm({ ...form, ativa: e.target.checked })} /> Ativa</label>
        <div className="acoes"><button className="principal">Salvar</button>{form.id && <button type="button" onClick={() => setForm(vazio)}>Cancelar</button>}</div>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- Cenários
function Cenarios() {
  const { avisar } = useApp();
  const [lista, carregar] = useLista('/admin/cenarios');
  const vazio = { id: null, nome: '', arquivo: '', credito: '', ativa: true };
  const [form, setForm] = useState(vazio);

  async function salvar(e) {
    e.preventDefault();
    const corpo = { nome: form.nome, arquivo: form.arquivo, credito: form.credito, ativa: form.ativa };
    try {
      if (form.id) await api.put(`/admin/cenarios/${form.id}`, corpo); else await api.post('/admin/cenarios', corpo);
      avisar('Cenário salvo.');
      setForm(vazio);
      carregar();
    } catch (ex) { avisar(ex.message, true); }
  }
  async function enviarArquivo(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    try { setForm({ ...form, arquivo: await lerImagem(arquivo, 1600, false, 0.75) }); } catch (ex) { avisar(ex.message, true); }
  }
  const alternar = async (c) => {
    try { await api.put(`/admin/cenarios/${c.id}`, { nome: c.nome, arquivo: c.arquivo, credito: c.credito, ativa: !c.ativa }); carregar(); } catch (ex) { avisar(ex.message, true); }
  };
  const excluir = async (c) => {
    if (!window.confirm(`Excluir o cenário "${c.nome}"? Quem estava usando fica sem cenário.`)) return;
    try { await api.del(`/admin/cenarios/${c.id}`); carregar(); } catch (ex) { avisar(ex.message, true); }
  };

  if (!lista) return <p className="suave">Carregando...</p>;
  return (
    <>
      {lista.map((c) => (
        <div key={c.id} className="bloco linha">
          <div className="acoes" style={{ flexWrap: 'nowrap' }}>
            <img src={c.arquivo} alt="" style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 6 }} />
            <span className={c.ativa ? '' : 'feito'}>{c.nome}<br /><small>{c.credito || 'sem crédito informado'}</small></span>
          </div>
          <div className="acoes">
            <button onClick={() => alternar(c)}>{c.ativa ? 'Desativar' : 'Ativar'}</button>
            <button onClick={() => setForm(c)}>Editar</button>
            <button className="perigo" onClick={() => excluir(c)}>Excluir</button>
          </div>
        </div>
      ))}
      <h2>{form.id ? 'Editar cenário' : 'Novo cenário'}</h2>
      <form className="bloco form" onSubmit={salvar}>
        <input placeholder="Nome" value={form.nome} maxLength={60} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
        <input placeholder="Endereço (URL) da imagem" value={form.arquivo.startsWith('data:') ? '(imagem enviada)' : form.arquivo}
          onChange={(e) => setForm({ ...form, arquivo: e.target.value })} required />
        <label>Ou envie um arquivo<input type="file" accept="image/*" onChange={enviarArquivo} /></label>
        <input placeholder="Crédito do autor (ex.: Foto de Fulano / Unsplash)" value={form.credito || ''} maxLength={150} onChange={(e) => setForm({ ...form, credito: e.target.value })} />
        <small>Use só imagens suas ou de licença livre (Unsplash, Pexels, Pixabay) e anote o crédito.</small>
        <label className="acoes"><input type="checkbox" checked={form.ativa} onChange={(e) => setForm({ ...form, ativa: e.target.checked })} /> Ativo</label>
        <div className="acoes"><button className="principal">Salvar</button>{form.id && <button type="button" onClick={() => setForm(vazio)}>Cancelar</button>}</div>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- Números
function Numeros() {
  const [n] = useLista('/admin/estatisticas');
  if (!n) return <p className="suave">Carregando...</p>;
  const itens = [
    ['Usuários', n.usuarios], ['Usuários ativos', n.usuariosAtivos], ['Missões concluídas', n.missoesConcluidas],
    ['Chefes derrotados', n.chefesDerrotados], ['Dias em modo descanso', n.diasEmDescanso], ['Recompensas resgatadas', n.recompensasResgatadas],
  ];
  return (
    <>
      <p className="suave">Números gerais do sistema, sem dados pessoais.</p>
      <div className="numeros">
        {itens.map(([titulo, valor]) => <div key={titulo} className="bloco numero"><small>{titulo}</small><b>{valor}</b></div>)}
      </div>
    </>
  );
}
