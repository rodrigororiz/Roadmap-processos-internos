const prisma = require('../lib/prisma')
const { z } = require('zod')

const organizationSchema = z.object({
  nome: z.string({ error: 'nome é obrigatório' }).min(1, 'nome é obrigatório')
})

async function listar (req, res) {
    const where = {}

  const limite = Number(req.query.limite) || 10
  const pagina = Number(req.query.pagina) || 1

  const skip = (pagina - 1) * limite

  try {
    const organizacao = await prisma.organization.findMany({ where, skip, take: limite })
    res.status(200).json(organizacao)
  } catch (e) {
    res.status(500).json({ code: e.code, message: e.message })
  }
}

async function buscarPorId (req, res) {
    const id = Number(req.params.id)
  const organization = await prisma.organization.findUnique({ where: { id: id } })

  if (!organization) {
    return res.status(404).json({ erro: 'Organização não encontrado' })
  }

  res.status(200).json(organization)
}

async function buscarContatosDaOrg (req, res) {
    const id = Number(req.params.id)
  const contatoPerOrg = await prisma.organization.findUnique({ where: {id}, include: {contatos: true}})


if (!contatoPerOrg) {
    return res.status(404).json({ erro: 'Organização não encontrada' })
  }

res.status(200).json(contatoPerOrg.contatos)
}

async function criar (req, res) {
    const resultado = organizationSchema.safeParse(req.body)


if (!resultado.success) {
  const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
  }))
  return res.status(400).json({ erros })
}

  const novaOrganizacao= await prisma.organization.create({ data: resultado.data })
  
  res.status(201).json(novaOrganizacao)
}

async function atualizar (req, res) {
    const id = Number(req.params.id)
  const resultado = organizationSchema.safeParse(req.body)


  if (!resultado.success) {
    const erros = resultado.error.issues.map((problema) => ({
    campo: problema.path[0],
    mensagem: problema.message,
      }))
    return res.status(400).json({erros})
  }

  try {
  const organizacaoAtualizado = await prisma.organization.update({
    where: { id },
    data: resultado.data,
  })
  res.status(200).json(organizacaoAtualizado)
} catch (e) {
    console.log('ERRO: ' + e)
  if(e.code === 'P2025') {
    res.status(404).json({  mensagem: 'Organização não existente!' })
  } else {
    res.status(500).json({  mensagem: 'Erro inesperado!' })
  }
}
}

async function deletar (req, res) {
    const id = Number(req.params.id)

  try {
    await prisma.organization.delete({ where: { id: id } })
    res.status(200).json({ mensagem: 'Organização removida!' })
  } catch (e) {
    if(e.code === 'P2003') {
      res.status(409).json({  mensagem: 'A organização não pode ser deletada pois ainda possui contatos atrelados.' })
    } else if(e.code === 'P2025') {
      res.status(404).json({  mensagem: 'Registro não encontrado.' })
    } else {
      res.status(500).json({  mensagem: 'Erro inesperado.' })
    }
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar, buscarContatosDaOrg}