const prisma = require('../lib/prisma')

async function obterDashboard (req, res) {
  try {
    const [
  totalContatos,
  totalOrganizacoes,
  totalDeals,
  contatosPorOrganizacao,
  resumoDeals,
  contatosPorStatus,
    ] = await Promise.all([
  prisma.contato.count(),
  prisma.organization.count(),
  prisma.deal.count(),
  prisma.contato.groupBy({ by: ['organizationId'], _count: { _all: true } }),
  prisma.deal.aggregate({ _sum: { valor: true }, _avg: { valor: true } }),
  prisma.contato.groupBy({ by: ['status'], _count: { _all: true } }),       
    ])
    res.status(200).json({
  totais: {
    contatos: totalContatos,
    organizacoes: totalOrganizacoes,
    deals: totalDeals,
  },
  contatosPorOrganizacao,
  deals: {
    somaValor: resumoDeals._sum.valor,
    mediaValor: resumoDeals._avg.valor,
  },
  contatosPorStatus
})
  } catch (e) {
    res.status(500).json({ mensagem: 'Erro inesperado!' })
  }
}

module.exports = { obterDashboard }