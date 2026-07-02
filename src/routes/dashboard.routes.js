const { Router } = require('express')
const router = Router()
const { autenticar } = require('../middleware/auth')

const dashboardController = require('../controllers/dashboard.controller')


router.get('/', autenticar, dashboardController.obterDashboard)

module.exports = router