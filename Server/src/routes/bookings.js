const router = require('express').Router()
const auth = require('../middleware/auth')
const c = require('../controllers/bookingController')

router.use(auth)
router.post('/', c.createBooking)
router.get('/mine', c.myBookings)
router.patch('/:id/cancel', c.cancelBooking)

module.exports = router