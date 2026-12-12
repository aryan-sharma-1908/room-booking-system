import { useEffect, useState } from 'react'
import apiClient from '../api/client.js'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// 08:00 to 20:00 in 30-minute steps
const TIMES = Array.from({ length: 25 }, (_, i) =>
  `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const showTime = (d) =>
  new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })

const Rooms = () => {
  const [rooms, setRooms] = useState([])
  const [bookings, setBookings] = useState([])
  const [form, setForm] = useState({ room: '', title: '', date: today, from: '10:00', to: '11:00' })
  const [message, setMessage] = useState(null) // { type: 'success' | 'error', text }
  const [submitting, setSubmitting] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const pick = (name) => (value) => setForm((f) => ({ ...f, [name]: value }))
  const fail = (err) =>
    setMessage({ type: 'error', text: err.response?.data?.message || 'Cannot reach the server.' })

  const invalidRange = form.to <= form.from
  const selectedRoom = rooms.find((r) => r._id === form.room)

  const loadBookings = () => {
    if (!form.room || !form.date) return setBookings([])
    apiClient.get(`/rooms/${form.room}/bookings`, { params: { date: form.date } })
      .then((res) => setBookings(res.data))
      .catch(fail)
  }

  useEffect(() => {
    apiClient.get('/rooms').then((res) => setRooms(res.data)).catch(fail)
  }, [])

  useEffect(() => { loadBookings() }, [form.room, form.date])

  const submit = async (e) => {
    e.preventDefault()
    setMessage(null)
    setSubmitting(true)
    try {
      await apiClient.post('/bookings', {
        room: form.room,
        title: form.title,
        start: `${form.date}T${form.from}:00+05:30`,
        end: `${form.date}T${form.to}:00+05:30`,
      })
      setMessage({ type: 'success', text: 'Room booked.' })
      loadBookings()
    } catch (err) {
      fail(err)
    } finally {
      setSubmitting(false)
    }
  }

  const timeSelect = (name, label) => (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Select value={form[name]} onValueChange={pick(name)}>
        <SelectTrigger id={name} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TIMES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  )

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Book a room</CardTitle>
          <CardDescription>Pick a room, a date and a time. Bookings run in 30-minute steps.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="room">Room</Label>
              <Select value={form.room} onValueChange={pick('room')}>
                <SelectTrigger id="room" className="w-full">
                  <SelectValue placeholder="Select a room" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((r) => (
                    <SelectItem key={r._id} value={r._id}>{r.name} ({r.capacity} seats)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {rooms.length === 0 && (
                <p className="text-sm text-muted-foreground">No rooms available yet.</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="title">Meeting title</Label>
              <Input id="title" name="title" value={form.title} onChange={change} required />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" name="date" type="date" min={today} value={form.date} onChange={change} required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {timeSelect('from', 'From')}
              {timeSelect('to', 'To')}
            </div>

            {invalidRange && (
              <p className="text-sm text-destructive">The end time must be after the start time.</p>
            )}

            {message && (
              <Alert variant={message.type === 'error' ? 'destructive' : 'default'} role="status">
                <AlertDescription>{message.text}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={!form.room || invalidRange || submitting}>
              {submitting ? 'Booking…' : 'Book room'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Already booked</CardTitle>
          <CardDescription>
            {selectedRoom ? `${selectedRoom.name} on ${form.date}` : 'Choose a room to see its schedule.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {form.room && bookings.length === 0 && (
            <p className="text-sm text-muted-foreground">No bookings for this date. The whole day is free.</p>
          )}
          {bookings.map((b) => (
            <div key={b._id} className="flex items-center justify-between gap-3 rounded-md border p-3">
              <span className="font-medium">{b.title}</span>
              <Badge variant="secondary">{showTime(b.start)} to {showTime(b.end)}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default Rooms