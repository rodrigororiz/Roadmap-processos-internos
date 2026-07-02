const { Router } = require('express')
const router = Router()
const { autenticar } = require('../middleware/auth')
const dealsController = require('../controllers/deals.controller')

router.get('/', autenticar, dealsController.listar)

router.get('/:id', autenticar, dealsController.buscarPorId)

router.post('/', autenticar, dealsController.criar)

router.put('/:id', autenticar, dealsController.atualizar)

router.delete('/:id', autenticar, dealsController.deletar)

module.exports = router