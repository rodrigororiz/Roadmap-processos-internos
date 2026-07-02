# API Contatos

## Sobre o projeto
Este projeto é o resultado prático de um roadmap de aprendizado em Node.js, criado para consolidar conhecimentos em arquitetura e desenvolvimento de APIs. A aplicação fornece um sistema completo de CRUD para o gerenciamento de contatos, organizações e deals. O objetivo principal do estudo é nivelar as habilidades técnicas e absorver boas práticas para contribuir de forma direta e eficiente com o backend do ecossistema px-motor, estruturado em NestJS.

## Stack
Node.js: Plataforma de execução (runtime) que permite rodar JavaScript no lado do servidor, servindo como a base principal para a construção da API.

Express: Framework web rápido e minimalista para Node.js, utilizado para o gerenciamento eficiente de rotas, requisições HTTP e middlewares.

PostgreSQL: Sistema de gerenciamento de banco de dados relacional (SGBD) robusto e de código aberto, responsável pelo armazenamento seguro dos dados da aplicação.

Prisma: ORM (Object-Relational Mapper) moderno para Node.js e TypeScript, que facilita a modelagem do banco de dados, migrações e consultas de forma intuitiva e com tipagem segura.

Zod: Biblioteca de validação de dados, utilizada para garantir que as informações recebidas nas requisições (criação e atualização de contatos, organizações e deals) sigam os formatos e regras corretas antes de chegarem ao banco de dados.

JWT (JSON Web Token): Padrão de mercado utilizado para a implementação de autenticação e autorização sem estado (stateless), controlando o acesso seguro aos endpoints da API.

bcrypt: Biblioteca de criptografia encarregada de realizar o hash das senhas dos usuários, garantindo que credenciais sensíveis não sejam armazenadas em texto puro no banco de dados.

dotenv: Módulo prático que carrega as variáveis de ambiente de um arquivo .env local para o process.env, mantendo chaves secretas e credenciais de banco de dados fora do código-fonte.

## Pré-requisitos
Para que você possa rodar este projeto é preciso ter instalado em sua máquina o Node.JS versão v24.14.0, o Docker para rodar o PostgreSQL e o Bruno para fazer as chamadas de API.

## Instalação
Rode no terminal o npm install para que ele possa lê o arquivo package.json e instale todas as dependências do projeto.

## Configuração
Deve-se configurar o arquivo .env com as seguintes variáveis:
DATABASE_URL -> é o endereço de conexão com o banco, senha, host, porta e nome do banco. 
JWT_SECRET -> chave secreta usada para assinar e verificar os tokens JWT. Pode ser qualquer string longa e aleatória.

```
DATABASE_URL="postgresql://admin:teste@localhost:5434/roadmap"
JWT_SECRET=nome
```

## Como rodar
Se estiver usando Windows, abra o aplicativo do Docker, após aberto rode no terminal:
```
docker start roadmap-postgres
```
Após rodar suba o servidor com o comando:
```
Desenvolvimento (reinicia automaticamente ao salvar):
`npm run dev`

Produção:
`node index.js`

## Decisões técnicas

1. Por que bcrypt nas senhas?
Salvar senha em texto puro é um risco enorme: se o banco vazar, a vida digital do usuário (que costuma repetir senhas) vaza junto. O bcrypt resolve isso gerando um hash irreversível. Mesmo que alguém tenha acesso direto ao banco de dados, não consegue descobrir qual era a senha original.

2. Por que Zod?
Encher o código de if (!req.body.email) vira uma bagunça rapidamente em um CRUD complexo. O Zod me deixa criar "contratos" claros do que a API espera receber. Se o dado vier errado, ele barra na porta e já devolve o erro detalhado, mantendo meus controllers limpos e focados apenas na regra de negócio.

3. Por que Prisma?
Foco em produtividade e segurança no código. SQL puro dá controle, mas abre brecha para erros de digitação (escrever o nome de uma coluna errado) que só estouram em produção. O Prisma gera um cliente totalmente tipado: o autocompletar do editor já me avisa se eu tentar acessar algo que não existe no banco, economizando muito tempo de debug.

4. Por que JWT?
A escolha pelo JWT se dá pela arquitetura stateless (sem estado). A alternativa clássica seriam as Sessões, o que obrigaria o servidor a guardar na memória (ou no banco) quem está logado e checar isso a cada requisição. Com JWT, o próprio token já carrega a validação assinada digitalmente. Isso gasta menos recursos do servidor e facilita muito na hora de escalar a aplicação.

## Endpoints:

Requer autenticação = Authorization: Bearer <token_retornado_no_login>

Listar todos os contatos:
Requer autenticação
GET http://localhost:3000/contatos

Response:
[
  {
    "id": 1,
    "nome": "Fulano de Tal",
    "email": "fulano@exemplo.com",
    "telefone": "11999998888",
    "status": "ativo",
    "organizationId": 1
  }
]

Listar contato a partir do Id do contato:
Requer autenticação
GET http://localhost:3000/contatos/:id

  {
    "id": 1,
    "nome": "Fulano de Tal",
    "email": "fulano@exemplo.com",
    "telefone": "11999998888",
    "status": "ativo",
    "organizationId": 1
  }


Listar deals de um contato:
Requer autenticação
GET http://localhost:3000/contatos/:id/deals

Response

[
  {
    "id": 1,
    "valor": "100"
  }
]

Listar contatos com paginação:
Requer autenticação
GET http://localhost:3000/contatos?pagina=1&limite=5

Response

[
  {
    "id": 1,
    "nome": "Ana Silva",
    "email": "ana25020@teste.com",
    "telefone": "11988069221",
    "status": "ativo",
    "organizationId": 1
  },
  {
    "id": 2,
    "nome": "Ana Silva",
    "email": "ana@px.com",
    "telefone": "31988001234",
    "status": "ativo",
    "organizationId": 2
  }
]

Criar novo contato:
Requer autenticação
POST http://localhost:3000/contatos
```
{
  "nome": "Teste Teste",
  "email": "teste@email.com",
  "telefone": "31988068901",
  "organizationId": 1
}
```

Response

{
  "id": 2,
  "nome": "Teste Fernandes",
  "email": "fernandes@email.com",
  "telefone": "11111118901",
  "status": "ativo",
  "organizationId": 1
}

Criar novo usuário:
POST http://localhost:3000/cadastro
```
{
  "email": "teste@hotmail.com",
  "senha": "teste@1111"
}
```

Response

{
  "id": 4,
  "email": "teste@hotmail.com"
}

Fazer login de usuário
POST http://localhost:3000/login
```
{
  "email": "teste@hotmail.com",
  "senha": "teste@1111"
}
```

Response

{
  "token": "TOKEN_GERADO"
}

Atualizar contato:
Requer autenticação
PUT http://localhost:3000/contatos/:id
```
{
  "nome": "Teste Teste",
  "email": "teste@email.com",
  "telefone": "31988068901",
  "organizationId": 1
}
```

Response

{
  "id": 1,
  "nome": "Teste Teste",
  "email": "teste@email.com",
  "telefone": "31988068901",
  "status": "ativo",
  "organizationId": 1
}

Deletar contato:
Requer autenticação
DELETE http://localhost:3000/contatos/:id

Response

{
  "mensagem": "Contato removido"
}

Listar organizações:
Requer autenticação
GET http://localhost:3000/organizacoes

Response

[
  {
    "id": 1,
    "nome": "Empresa Teste"
  },
  {
    "id": 2,
    "nome": "Empresa22"
  }
]

Listar organização usando o id da org:
Requer autenticação
GET http://localhost:3000/organizacoes/:id

Response

{
  "id": 1,
  "nome": "Empresa Teste"
}

Listar contatos de uma organização específica:
Requer autenticação
GET http://localhost:3000/organizacoes/:id/contatos

Response

[
  {
    "id": 1,
    "nome": "Teste Teste",
    "email": "teste@email.com",
    "telefone": "31988068901",
    "status": "ativo",
    "organizationId": 1
  }
]

Criar organização:
Requer autenticação
POST http://localhost:3000/organizacoes

{
  "nome": "Empresa 2"
}

Response

{
  "id": 2,
  "nome": "Empresa 2"
}

Atualizar organização:
Requer autenticação
PUT http://localhost:3000/organizacoes/:id

{
  "nome": "Empresa 2222"
}

Response

{
  "id": 2,
  "nome": "Empresa222"
}

Deletar organização:
Requer autenticação
DELETE http://localhost:3000/organizacoes/:id

Response

{
  "mensagem": "Organização removida!"
}

Listar deals:
Requer autenticação
GET http://localhost:3000/deals

Response

[
  {
    "id": 1,
    "valor": "100",
    "contatoId": 1
  }
]

Listar deal usando o id:
Requer autenticação
GET http://localhost:3000/deals/:id

Response

{
  "id": 1,
  "valor": "100",
  "contatoId": 1
}

Criar deal:
Requer autenticação
POST http://localhost:3000/deals

{
  "valor": 100.00,
  "contatoId": 1
}

Response

{
  "id": 1,
  "valor": "100",
  "contatoId": 1
}

Atualizar deal:
Requer autenticação
PUT http://localhost:3000/deals/:id

{
  "valor": 1000,
  "contatoId": 1
}

Response

{
  "id": 1,
  "valor": "1000",
  "contatoId": 1
}

Deletar deal:
Requer autenticação
DELETE http://localhost:3000/deals/:id

Response

{
  "mensagem": "Deal removido!"
}

Listar Dashboard
Requer autenticação
GET http://localhost:3000/dashboard

Response

{
  "totais": {
    "contatos": 2,
    "organizacoes": 2,
    "deals": 5
  },
  "contatosPorOrganizacao": [
    {
      "_count": {
        "_all": 1
      },
      "organizationId": 2
    },
    {
      "_count": {
        "_all": 1
      },
      "organizationId": 1
    }
  ],
  "deals": {
    "somaValor": "4936.5",
    "mediaValor": "987.3"
  },
  "contatosPorStatus": [
    {
      "_count": {
        "_all": 2
      },
      "status": "ativo"
    }
  ]
}



