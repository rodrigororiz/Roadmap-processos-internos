const jwt = require('jsonwebtoken')

function autenticar(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
  return res.status(401).json({ erro: 'Token não informado' })
}

  const token = authHeader.split(' ')[1]

  try {
  jwt.verify(token, process.env.JWT_SECRET)
  next()
} catch (e) {
  return res.status(401).json({ erro: 'Token inválido' })
}
}

module.exports = { autenticar }