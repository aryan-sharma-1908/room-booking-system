const router = require('express').Router()
const { registerUser, loginUser } = require('../controllers/authController')
const {rateLimit} = require('express-rate-limit')
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many attempts. Try again later.' },
})
router.post('/register',authLimiter, registerUser)
router.post('/login',authLimiter, loginUser)

module.exports = router