require('dotenv').config()
const express = require('express')
const { Pool } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { z } = require('zod')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

const app = express()

const contatoSchema = z.object({
  nome:     z.string({ error: 'nome é obrigatório' }).min(1, 'nome é obrigatório'),
  email:    z.email('email inválido'),
  telefone: z.string({ error: 'telefone é obrigatório' }).regex(/^\d{11}$/, 'telefone deve conter exatamente 11 dígitos numéricos'),
})

const usuarioSchema = z.object({
  email:    z.email('email inválido'),
  senha: z.string()
  .min(8, 'senha deve ter pelo menos 8 caracteres')
  .regex(/[a-zA-Z]/, 'senha deve conter pelo menos uma letra')
  .regex(/[0-9]/, 'senha deve conter pelo menos um número')
  .regex(/[^a-zA-Z0-9]/, 'senha deve conter pelo menos um caractere especial')
})

app.use(express.json())

function autenticar(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
  return res.status(401).json({ erro: 'Token não informado' })
}

  const token = authHeader.split(' ')[1]

  try {
  jwt.verify(token, process.env.JWT_SECRET)
  next()
} catch (e) {
  return res.status(401).json({ erro: 'Token inválido' })
}
}

app.get('/contatos', autenticar, async (req, res) => {
  const where = {}
  if (req.query.nome)   where.nome   = { contains: req.query.nome, mode: 'insensitive' }
  if (req.query.status) where.status = req.query.status

  const limite = Number(req.query.limite) || 10
  const pagina = Number(req.query.pagina) || 1

  const skip = (pagina - 1) * limite

  try {
    const contatos = await prisma.contato.findMany({ where, skip, take: limite })
    res.status(200).json(contatos)
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message })
  }
})

app.post('/login', async (req, res) => {

  const resultado = usuarioSchema.safeParse(req.body)

  if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
}

  const usuario = await prisma.usuario.findUnique({ 
    where: 
    { 
       email: resultado.data.email 
    } })


    if (!usuario) {
    return res.status(401).json({ erro: 'Email ou senha inválidos' })
  }


  const senhaCorreta = await bcrypt.compare(resultado.data.senha, usuario.senha)

if (!senhaCorreta) {
  return res.status(401).json({ erro: 'Email ou senha inválidos' })
}

const token = jwt.sign(
  { userId: usuario.id },        
  process.env.JWT_SECRET,        
  { expiresIn: '8h' }       
)

res.status(200).json({ token })

})


app.get('/contatos/:id', autenticar, async (req, res) => {
  
  const id = Number(req.params.id)
  const contato = await prisma.contato.findUnique({ where: { id: id } })

  if (!contato) {
    return res.status(404).json({ erro: 'Contato não encontrado' })
  }

  res.status(200).json(contato)
})

app.post('/contatos', autenticar, async (req, res) => {

  if (req.body.telefone) {
  req.body.telefone = req.body.telefone.replace(/\D/g, '')
}
  const resultado = contatoSchema.safeParse(req.body)


if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
}

  const novoContato = await prisma.contato.create({ data: resultado.data })
  
  res.status(201).json(novoContato)
})

app.post('/cadastro', async (req, res) => {

  const resultado = usuarioSchema.safeParse(req.body)

  if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
  }

  const hash = await bcrypt.hash(resultado.data.senha, 10)

  const novoUsuario = await prisma.usuario.create({
     data: {
      email: resultado.data.email,
      senha: hash
     }
     })

  res.status(201).json({ id: novoUsuario.id, email: novoUsuario.email })
})

app.put('/contatos/:id', autenticar, async (req, res) => {
  
  if (req.body.telefone) {
  req.body.telefone = req.body.telefone.replace(/\D/g, '')
}
  const id = Number(req.params.id)
  const resultado = contatoSchema.safeParse(req.body)


  if (!resultado.success) {
    const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
      }))
    return res.status(400).json({erros})
  }

  const contatoAtualizado = await prisma.contato.update({
    where: { id },
    data: resultado.data,
  })

  res.status(200).json(contatoAtualizado)
})

app.delete('/contatos/:id', autenticar, async (req, res) => {

  const id = Number(req.params.id)
await prisma.contato.delete({ where: { id: id } })

  res.status(200).json({ mensagem: 'Contato removido' })
})

app.listen(3000, () => console.log('Servidor rodando na porta 3000'))