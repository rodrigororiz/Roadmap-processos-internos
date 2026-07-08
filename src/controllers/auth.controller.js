const prisma = require('../lib/prisma')
const { z } = require('zod')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const usuarioSchema = z.object({
  email:    z.email('email inválido'),
  senha: z.string()
  .min(8, 'senha deve ter pelo menos 8 caracteres')
  .regex(/[a-zA-Z]/, 'senha deve conter pelo menos uma letra')
  .regex(/[0-9]/, 'senha deve conter pelo menos um número')
  .regex(/[^a-zA-Z0-9]/, 'senha deve conter pelo menos um caractere especial')
})

async function login (req, res) {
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
}

async function cadastro (req, res, next) {

    const resultado = usuarioSchema.safeParse(req.body)

  if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
  }

  

  try {
   const hash = await bcrypt.hash(resultado.data.senha, 10)

  const novoUsuario = await prisma.usuario.create({
     data: {
      email: resultado.data.email,
      senha: hash
     }
     })

  res.status(201).json({ id: novoUsuario.id, email: novoUsuario.email })
} catch (e) {
   if (e.code === 'P2002') {
      res.status(409).json({mensagem: 'Não foi possível concluir o cadastro!'})
   } else {
      next(e)
   }
}
}

module.exports = { login, cadastro}