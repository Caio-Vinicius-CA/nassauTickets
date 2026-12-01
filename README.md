# nassauTickets

Sistema de Controle de Atendimento e Gestão de Filas desenvolvido para um Laboratório de Análises Clínicas, contemplando emissão de senhas via totem, painel de chamadas com síntese de voz, terminal de atendimento e relatórios gerenciais e de auditoria.

## Objetivo

Consolidar práticas de engenharia de software, controle de versão com Git/GitHub, documentação técnica e desenvolvimento Web Full Stack aplicando regras de priorização, máquina de estados, concorrência e conformidade com LGPD e acessibilidade.

## Tecnologias Utilizadas

- **Frontend:** React, Vite, JavaScript (JSX) e Web Speech API
- **Backend:** Node.js com Express
- **Banco de Dados:** MySQL
- **Versionamento:** Git e GitHub (fluxo `dev` -> `main`)

### Justificativa Técnica da Stack
A stack **Node.js(Express) + React + MySQL** foi escolhida pela unificação da linguagem JavaScript entre cliente e servidor, facilidade de manipulação de APIs REST em formato JSON e suporte robusto do MySQL a transações ACID com bloqueio de linha (`SELECT ... FOR UPDATE`), essencial para evitar condições de corrida quando múltiplos atendentes chamam a próxima senha simultaneamente.

## Arquitetura e Visão Geral

O sistema opera com três agentes principais:
- **AC (Agente Cliente):** Interage anonimamente no totem para emissão de senhas (`SP`, `SE`, `SG`).
- **AA (Agente Atendente):** Autentica-se no sistema para chamar, rechamar, iniciar e encerrar atendimentos nos guichês. Inclui perfil **Gestor** para cadastros e relatórios.
- **AS (Agente Sistema):** Gerencia regras de priorização (`[SP] -> [SE|SG] -> [SP] -> [SE|SG]`), numeração diária (`YYMMDD-PPSQ`), painel das 5 últimas senhas e auditoria.

### Estrutura do Repositório

    nassauTickets/
    ├── backend/          # API REST em Node.js + Express e scripts SQL
    ├── docs/             # Documentação técnica do projeto
    │   ├── branding/     # Identidade visual
    │   ├── mer/          # Modelo Entidade-Relacionamento
    │   ├── mockups/      # Protótipos de telas
    │   ├── models/uml/   # Diagramas UML
    │   └── requirements/ # Requisitos funcionais, não funcionais e regras de negócio
    ├── frontend/         # Aplicação Web em React
    ├── .gitignore
    ├── LICENSE
    └── README.md

## Configuração e Execução

### Pré-requisitos
- Node.js LTS 22+
- MySQL 8.0+ (ou XAMPP/MySQL Server local)

### 1. Banco de Dados
Configure um servidor MySQL acessível pelas credenciais do arquivo `.env`.
O backend aplica automaticamente `backend/database/schema.sql` na primeira inicialização, criando o banco `nassautickets`, as tabelas e os dados padrão quando necessário.
Também é possível aplicar o schema manualmente antes de iniciar o backend:

    mysql -u root -p < backend/database/schema.sql

### 2. Backend
    cd backend
    npm install
    Copy-Item .env.example .env
    npm run dev

A API inicia em `http://localhost:3000` por padrão. Para conferir o status, acesse `http://localhost:3000/api/health`.

### 3. Frontend
    cd frontend
    npm install
    npm run dev

Acesse a aplicação no navegador pelo endereço exibido no terminal (geralmente `http://localhost:5173`).

### Usuários de teste

| Perfil | Login | Senha |
| :--- | :--- | :--- |
| Gestor | `gestor` | `123456` |
| Atendente | `atendente1` | `123456` |

As credenciais padrão são criadas ou restauradas pelo backend durante a inicialização.

## Fluxo de Branches

- `main`: Branch de produção/entrega final estável.
- `dev`: Branch principal de desenvolvimento, onde todas as funcionalidades e documentações são integradas antes do merge final para a `main`.

## Membros

| Nome | Matrícula | Papel |
| :--- | :--- | :--- |
| Caio Vinícius Cordeiro do Amaral | 24010151 | Scrum Master, Documentador, Desenvolvedor, Testador |
