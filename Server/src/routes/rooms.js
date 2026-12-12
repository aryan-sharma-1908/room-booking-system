const router = require('express').Router()
const c = require('../controllers/bookingController')
const auth = require('../middleware/auth')

router.use(auth)
router.get('/', c.listRooms)
router.get('/:id/bookings', c.roomBookings)

module.exports = router