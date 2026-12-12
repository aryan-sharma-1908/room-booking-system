const app = require('../src/app')
const { mongoose } = require('mongoose')
const Booking = require('../src/models/Booking')
const Room = require('../src/models/Room')
const User = require('../src/models/User')

let testUser, testRoom, testRoom2

beforeAll(async () => {
  // DB connection handled by jest.setup.js
  await Booking.deleteMany({})
  await Room.deleteMany({})
  await User.deleteMany({})
  
  testUser = await User.create({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  })
  
  testRoom = await Room.create({
    name: 'Test Room',
    capacity: 10
  })
  
  testRoom2 = await Room.create({
    name: 'Test Room 2',
    capacity: 5
  })
})

describe('Booking Overlap Prevention', () => {
  test('should reject overlapping bookings for same room', async () => {
    // First booking: 2:00 PM - 3:00 PM (slots at 2:00 and 2:30)
    const booking1 = await Booking.create({
      room: testRoom._id,
      title: 'First Meeting',
      start: new Date('2026-12-11T14:00:00'),
      end: new Date('2026-12-11T15:00:00'),
      slots: [new Date('2026-12-11T14:00:00'), new Date('2026-12-11T14:30:00')],
      user: testUser._id
    })
    expect(booking1.title).toBe('First Meeting')
    
    // Overlapping booking: 2:30 PM - 4:00 PM (shares slot 2:30) -> must fail
    await expect(
      Booking.create({
        room: testRoom._id,
        title: 'Overlapping Meeting',
        start: new Date('2026-12-11T14:30:00'),
        end: new Date('2026-12-11T16:00:00'),
        slots: [new Date('2026-12-11T14:30:00'), new Date('2026-12-11T15:00:00'), new Date('2026-12-11T15:30:00')],
        user: testUser._id
      })
    ).rejects.toThrow()
  })
  
  test('should allow non-overlapping bookings for same room', async () => {
    // Booking 1: 2:00 PM - 3:00 PM
    const booking1 = await Booking.create({
      room: testRoom._id,
      title: 'First Meeting',
      start: new Date('2026-12-12T14:00:00'),
      end: new Date('2026-12-12T15:00:00'),
      slots: [new Date('2026-12-12T14:00:00'), new Date('2026-12-12T14:30:00')],
      user: testUser._id
    })
    expect(booking1.title).toBe('First Meeting')
    
    // Booking 2: 3:00 PM - 4:00 PM (slots 3:00, 3:30 - no overlap)
    const booking2 = await Booking.create({
      room: testRoom._id,
      title: 'Non-overlapping Meeting',
      start: new Date('2026-12-12T15:00:00'),
      end: new Date('2026-12-12T16:00:00'),
      slots: [new Date('2026-12-12T15:00:00'), new Date('2026-12-12T15:30:00')],
      user: testUser._id
    })
    
    expect(booking2.title).toBe('Non-overlapping Meeting')
  })
  
  test('should allow different rooms to overlap', async () => {
    // Booking in room 1: 2:00 PM - 3:00 PM
    const booking1 = await Booking.create({
      room: testRoom._id,
      title: 'Room 1 Meeting',
      start: new Date('2026-12-13T14:00:00'),
      end: new Date('2026-12-13T15:00:00'),
      slots: [new Date('2026-12-13T14:00:00'), new Date('2026-12-13T14:30:00')],
      user: testUser._id
    })
    expect(booking1.title).toBe('Room 1 Meeting')
    
    // Overlapping booking in room 2: 2:30 PM - 4:00 PM
    const booking2 = await Booking.create({
      room: testRoom2._id,
      title: 'Room 2 Overlapping',
      start: new Date('2026-12-13T14:30:00'),
      end: new Date('2026-12-13T16:00:00'),
      slots: [new Date('2026-12-13T14:30:00'), new Date('2026-12-13T15:00:00'), new Date('2026-12-13T15:30:00')],
      user: testUser._id
    })
    
    expect(booking2.title).toBe('Room 2 Overlapping')
  })
  
  test('should reject cancelled bookings from blocking new ones', async () => {
    // Cancelled booking should not block
    const cancelled = await Booking.create({
      room: testRoom._id,
      title: 'Cancelled Meeting',
      start: new Date('2026-12-14T14:00:00'),
      end: new Date('2026-12-14T15:00:00'),
      slots: [new Date('2026-12-14T14:00:00'), new Date('2026-12-14T14:30:00')],
      user: testUser._id,
      status: 'cancelled'
    })
    
    // New booking with same time should succeed
    const booking = await Booking.create({
      room: testRoom._id,
      title: 'New Meeting',
      start: new Date('2026-12-14T14:00:00'),
      end: new Date('2026-12-14T15:00:00'),
      slots: [new Date('2026-12-14T14:00:00'), new Date('2026-12-14T14:30:00')],
      user: testUser._id
    })
    
    expect(booking.title).toBe('New Meeting')
    expect(cancelled.status).toBe('cancelled')
  })
})