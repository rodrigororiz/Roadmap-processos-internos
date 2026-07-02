const prisma = require('../lib/prisma')
const { z } = require('zod')


const dealSchema = z.object({
  valor: z.number().positive(),
  contatoId: z.number().positive().int()
})


async function listar (req, res) {
  const where = {}
  if (req.query.contatoId)   where.contatoId   = Number( req.query.contatoId )
  if (req.query.nomeContato)   where.contato = { nome: { contains: req.query.nomeContato, mode: 'insensitive' } }

  const limite = Number(req.query.limite) || 10
  const pagina = Number(req.query.pagina) || 1

  const skip = (pagina - 1) * limite

  try {
    const deal = await prisma.deal.findMany({ where, skip, take: limite })
    res.status(200).json(deal)
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message })
  }
}

async function buscarPorId (req, res) {
const id = Number(req.params.id)
  const deal = await prisma.deal.findUnique({ where: { id: id } })

  if (!deal) {
    return res.status(404).json({ erro: 'Deal não encontrada' })
  }

  res.status(200).json(deal)

}

async function criar (req, res) {
    const resultado = dealSchema.safeParse(req.body)

if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
}

try {
  const novoDeal= await prisma.deal.create({ data: resultado.data })
  res.status(201).json(novoDeal)
} catch (e) {
  if(e.code === 'P2003') {
    res.status(400).json({  mensagem: 'Contato não existente!' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }
}
}

async function atualizar (req, res) {
    const id = Number(req.params.id)
  const resultado = dealSchema.safeParse(req.body)


  if (!resultado.success) {
    const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
      }))
    return res.status(400).json({erros})
  }

  try {
  const dealAtualizado = await prisma.deal.update({
    where: { id },
    data: resultado.data,
  })
  res.status(200).json(dealAtualizado)
} catch (e) {
  if(e.code === 'P2025') {
    res.status(404).json({  mensagem: 'Deal não existente!' })
  } else if(e.code === 'P2003') {
    res.status(400).json({  mensagem: 'Contato não existente!' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }
}
}

async function deletar (req, res) {
    const id = Number(req.params.id)

  try {
    await prisma.deal.delete({ where: { id: id } })
    res.status(200).json({ mensagem: 'Deal removido!' })
  } catch (e) {
    if(e.code === 'P2025') {
      res.status(404).json({  mensagem: 'Deal não encontrado' })
    } else {
      res.status(500).json({  mensagem: 'Erro inesperado.' })
    }
  }

}

module.exports = { listar, buscarPorId, criar, atualizar, deletar}