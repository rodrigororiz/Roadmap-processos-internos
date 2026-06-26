# API Contatos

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
node index.js
```

## Endpoints:
Listar todos os contatos:
Requer autenticação
GET http://localhost:3000/contatos

Listar contato a partir do Id do contato:
Requer autenticação
GET http://localhost:3000/contatos/:id

Criar novo contato:
Requer autenticação
POST http://localhost:3000/contatos
```
{
  "nome": "Teste Teste",
  "email": "teste@email.com",
  "telefone": "31988068901"
}
```

Criar novo usuário:
POST http://localhost:3000/cadastro
```
{
  "email": "teste@hotmail.com",
  "senha": "teste@1111"
}
```

Fazer login de usuário
POST http://localhost:3000/login
```
{
  "email": "teste@hotmail.com",
  "senha": "teste@1111"
}
```

Atualizar contato:
Requer autenticação
PUT http://localhost:3000/contatos/:id
```
{
  "nome": "Teste Teste",
  "email": "teste@email.com",
  "telefone": "31988068901"
}
```

Deletar contato:
Requer autenticação
DELETE http://localhost:3000/contatos/:id
