const { Router } = require('express')
const router = Router()

const authController = require('../controllers/auth.controller')



router.post('/login', authController. login )

router.post('/cadastro', authController.cadastro )

module.exports = router