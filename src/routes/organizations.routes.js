const { Router } = require('express')
const router = Router()
const { autenticar } = require('../middleware/auth')

const organizationController = require('../controllers/organizations.controller')

router.get('/', autenticar, organizationController.listar)

router.get('/:id', autenticar, organizationController.buscarPorId)

router.get('/:id/contatos', autenticar, organizationController.buscarContatosDaOrg)

router.post('/', autenticar, organizationController.criar)

router.put('/:id', autenticar, organizationController.atualizar)

router.delete('/:id', autenticar, organizationController.deletar)

module.exports = router