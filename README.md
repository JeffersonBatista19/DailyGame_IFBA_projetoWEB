# PRG04 — Projeto React (Atividade React)

Refatoração do projeto HTML/CSS/Bootstrap para **React**, usando:
- Componentes funcionais e JSX
- Props (Aula 16)
- Eventos (onChange, onSubmit, onClick) — Aula 17
- useState — Aula 17
- Renderização condicional — Aula 17
- React Router (navegação entre páginas sem recarregar)

## Estrutura

```
src/
  components/
    Navbar.jsx        → menu de navegação (reutilizado em todas as páginas)
    Footer.jsx        → rodapé reutilizável
    CardAtividade.jsx → card genérico (recebe props: titulo, descricao, linkUrl)
  pages/
    HomePage.jsx      → página inicial (index.html)
    LoginPage.jsx     → formulário de login com validação via useState
    AdminPage.jsx     → tabela de usuários com exclusão via useState
  App.jsx             → rotas da aplicação (BrowserRouter)
  index.js            → ponto de entrada (monta o React no index.html)
  index.css           → estilos globais (Mobile First, igual ao original)
public/
  index.html          → HTML base com Bootstrap via CDN
```

## Como rodar

### 1. Instalar Node.js (se ainda não tiver)
Baixar em: https://nodejs.org  → versão LTS (ex: 20.x)

### 2. Instalar dependências
```bash
cd prg04-react
npm install
```

### 3. Iniciar o servidor de desenvolvimento
```bash
npm start
```
O projeto abre automaticamente em http://localhost:3000

## Usuário para testar o login
Qualquer e-mail válido (ex: teste@email.com) e senha com 6+ caracteres.
O login é fictício — redireciona para /admin ao passar a validação.
