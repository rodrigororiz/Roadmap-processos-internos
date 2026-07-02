require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const PORT = Number(process.env.PORT) || 3000
const error = require('./src/middleware/error.js')

const contatosRouter = require('./src/routes/contacts.routes')
const organizacoesRouter = require('./src/routes/organizations.routes')
const dealsRouter = require('./src/routes/deals.routes')
const authRouter = require('./src/routes/auth.routes')

const app = express()

app.use(express.json())
app.use(morgan('dev'))
app.use('/contatos', contatosRouter)
app.use('/organizacoes', organizacoesRouter)
app.use('/deals', dealsRouter)
app.use(authRouter)

app.use(error)

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`)) 