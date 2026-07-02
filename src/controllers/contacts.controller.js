const prisma = require('../lib/prisma')
const { z } = require('zod')

const contatoSchema = z.object({
  nome:     z.string({ error: 'nome é obrigatório' }).min(1, 'nome é obrigatório'),
  email:    z.email('email inválido'),
  telefone: z.string({ error: 'telefone é obrigatório' }).regex(/^\d{11}$/, 'telefone deve conter exatamente 11 dígitos numéricos'),
  organizationId: z.number().int().positive()
})

async function listar (req, res) {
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
}

async function buscarPorId (req, res) {
    const id = Number(req.params.id)
  const contato = await prisma.contato.findUnique({ where: { id: id } })

  if (!contato) {
    return res.status(404).json({ erro: 'Contato não encontrado' })
  }

  res.status(200).json(contato)
}

async function buscarDealsPorContato (req, res) {
    const id = Number(req.params.id)

  const dealsPerContato = await prisma.contato.findUnique({
  where: { id },
  select: {
    nome: true,          
    deals: {
      select: {id: true, valor: true}
    }          
  }
  })

  if(!dealsPerContato) {
    return res.status(404).json({ erro: 'Contato não encontrado' })
  }
  res.status(200).json(dealsPerContato.deals)

}

async function criar (req, res) {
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

try {
  const novoContato = await prisma.contato.create({ data: resultado.data })
  res.status(201).json(novoContato)
} catch (e) {
  console.log('ERRO: ' + e)
  if(e.code === 'P2003') {
    res.status(400).json({  mensagem: 'Organização não existente!' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }
}
}

async function atualizar (req, res) {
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

  try {
  const contatoAtualizado = await prisma.contato.update({
    where: { id },
    data: resultado.data,
  })
  res.status(200).json(contatoAtualizado)
} catch (e) {
  if(e.code === 'P2025') {
    res.status(404).json({  mensagem: 'Contato não existente!' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }

}
}

async function deletar (req, res) {
    const id = Number(req.params.id)

try {
  await prisma.contato.delete({ where: { id: id } })
  res.status(200).json({ mensagem: 'Contato removido' })
} catch (e) {
  if(e.code === 'P2003') {
    res.status(400).json({  mensagem: 'Um contato não pode ser deletado com deals atrelados!' })
  } else if(e.code === 'P2025') {
      res.status(404).json({  mensagem: 'Registro não encontrado.' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }
}
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar, buscarDealsPorContato}