# PRG04 — Projeto React: Rotina RPG (front-end) — DailyGame

Site de gamificação de rotina **sem punição**: a pessoa só ganha. Feito em **React** e ligado à API Spring Boot do repositório [DailyGame_IFBA_projetoWEB-backend](https://github.com/JeffersonBatista19/DailyGame_IFBA_projetoWEB-backend).

## Telas

| Rota | Tela | Quem acessa |
|---|---|---|
| `/entrar` | Login e cadastro | todos |
| `/` | **Hoje**: pergunta do dia, modos (Batalha, Calmo, Descanso), chefe da semana ou acampamento, main e side quests | logado |
| `/missoes` | Criar missões (prazo, impacto, passos), trocar main/side, categorias | logado |
| `/calendario` | Calendário mensal: as missões aparecem no dia do prazo; criar missão em um dia | logado |
| `/personagem` | Nome, foto, cenário de fundo (ou imagem própria) e conquistas | logado |
| `/recompensas` | Prêmios criados pela pessoa e trocados por moedas | logado |
| `/admin` | Usuários (buscar, ativar, inativar, tornar admin, excluir), conquistas, mensagens, cenários e números | **só ADMIN** |
| `/atividades` | Páginas de treino das aulas anteriores (isoladas do app) | todos |

## Como rodar

1. Subir a API (`Prg04BackendApplication`, no repositório do back-end). Ela fica em `http://localhost:8080`.
2. Neste repositório:
```bash
npm install
npm start
```
3. Abrir `http://localhost:3000`.

**Contas de exemplo:** administrador `admin@rotina.com` / `admin123`. Usuário comum: `ana.souza@email.com` / `senha123`, ou crie a sua em "Quero me cadastrar".

Para apontar para outra API, crie um arquivo `.env` com `REACT_APP_API_URL=http://endereco-da-api`.

## Estrutura

```
src/
  App.jsx             rotas (rotas protegidas: só logado, e só admin em /admin)
  rpg/                o aplicativo
    api.js            chamadas à API (manda o token de login em toda requisição)
    contexto.jsx      quem está logado, dia de hoje, cenários e avisos (Context)
    Layout.jsx        cabeçalho do personagem e abas
    Entrar, Hoje, Missoes, Calendario, Personagem, Recompensas, Admin
    rpg.css           visual (tudo dentro de .rpg)
  atividades/         páginas de treino das aulas (Home, Login e Admin antigos, com o CSS isolado em .pagina-atividades)
```

## Imagens de fundo
As 4 imagens de cenário ficam em `public/cenarios/` e são fotos do [Pexels](https://www.pexels.com/license/) (licença gratuita, sem necessidade de crédito; os números das fotos estão no cadastro inicial do back-end). O admin pode cadastrar outros cenários pelo painel, e cada pessoa pode enviar a própria imagem.

## Observações
- O token de login fica no `localStorage`. Se a API reiniciar, o token deixa de valer e o site volta para a tela de entrada.
- A trava de admin é feita no **back-end** (403). Esconder a aba no React é só conforto.
- Imagens de fundo e foto são reduzidas no navegador antes de ir para a API.
