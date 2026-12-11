const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const errorHandler = require('./middleware/errorHandler') 
const roomRoutes = require('./routes/rooms')
const bookingRoutes = require('./routes/bookings')
const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/',(req,res) => (
    res.send('Server is running')
))

app.get('/api/health',(req,res) => res.json({status: 'ok'}))

app.use('/api/auth', authRoutes)
app.use('/api/rooms', roomRoutes)
app.use('/api/bookings', bookingRoutes)
app.use(errorHandler)

module.exports = app