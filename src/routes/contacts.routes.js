const { Router } = require('express')
const router = Router()
const { autenticar } = require('../middleware/auth')

const contactController = require('../controllers/contacts.controller')

router.get('/', autenticar, contactController.listar)

router.get('/:id', autenticar, contactController.buscarPorId)

router.get('/:id/deals', autenticar, contactController.buscarDealsPorContato)

router.post('/', autenticar, contactController.criar)

router.put('/:id', autenticar, contactController.atualizar)

router.delete('/:id', autenticar, contactController.deletar)


module.exports = router