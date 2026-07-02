const { Router } = require('express')
const router = Router()
const { autenticar } = require('../middleware/auth')
const dealController = require('../controllers/deals.controller')

router.get('/', autenticar, dealController.listar)

router.get('/:id', autenticar, dealController.buscarPorId)

router.post('/', autenticar, dealController.criar)

router.put('/:id', autenticar, dealController.atualizar)

router.delete('/:id', autenticar, dealController.deletar)

module.exports = router