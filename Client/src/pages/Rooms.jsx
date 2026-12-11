import React, { useEffect, useState } from 'react'
import apiClient from '../api/client.js'

const TIMES = Array.from({ length: 25 }, (_, i) =>
    `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
const showTime = (d) =>
    new Date(d).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })

const Rooms = () => {
    const [rooms, setRooms] = useState([])
    const [bookings, setBookings] = useState([])
    const [form, setForm] = useState({ room: "", title: "", date: today, from: '10:00', to: "11:00" })
    const [message, setMessage] = useState('')

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
    const fail = (err) => setMessage(err.response?.data?.message || 'Cannot reach the server.')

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
        setMessage('')
        try {
            await apiClient.post('/bookings', {
                room: form.room,
                title: form.title,
                start: `${form.date}T${form.from}:00+05:30`,
                end: `${form.date}T${form.to}:00+05:30`,
            })
            setMessage('Room booked!')
            loadBookings()
        } catch (err) {
            fail(err)
        }
    }

    return (
        <form onSubmit={submit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 360, margin: '2rem auto' }}>
            <h2>Book a room</h2>
            <select name="room" value={form.room} onChange={change} required>
                <option value="">Select a room</option>
                {rooms.map((r) => <option key={r._id} value={r._id}>{r.name} ({r.capacity} seats)</option>)}
            </select>
            <input name="title" placeholder="Meeting title" value={form.title} onChange={change} required />
            <input name="date" type="date" min={today} value={form.date} onChange={change} required />
            <label>From <select name="from" value={form.from} onChange={change}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label>To <select name="to" value={form.to} onChange={change}>{TIMES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <button>Book</button>
            {message && <p role="status">{message}</p>}

            {form.room && (
                <>
                    <h3>Already booked</h3>
                    {bookings.length === 0 && <p>No bookings for this date.</p>}
                    {bookings.map((b) => <p key={b._id}>{showTime(b.start)} to {showTime(b.end)}: {b.title}</p>)}
                </>
            )}
        </form>
    )
}

export default Rooms
