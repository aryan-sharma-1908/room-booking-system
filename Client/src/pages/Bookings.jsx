import { useEffect, useState } from 'react'
import api from '../api/client.js'

const format = (d) =>
  new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fail = (err) => setError(err.response?.data?.message || 'Cannot reach the server.')

  useEffect(() => {
    api.get('/bookings/mine')
      .then((res) => setBookings(res.data))
      .catch(fail)
      .finally(() => setLoading(false))
  }, [])

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    setError('')
    try {
      await api.patch(`/bookings/${id}/cancel`)
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b)))
    } catch (err) {
      fail(err)
    }
  }

  return (
    <section style={{ maxWidth: 480, margin: '2rem auto' }}>
      <h2>My Bookings</h2>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {!loading && !error && bookings.length === 0 && <p>You have no bookings yet.</p>}
      {bookings.map((b) => (
        <article key={b._id} style={{ border: '1px solid #ccc', borderRadius: 8, padding: '0.75rem', marginBottom: '0.75rem' }}>
          <strong>{b.title}</strong> ({b.room?.name})
          <p>{format(b.start)} to {format(b.end)}</p>
          <p>Status: {b.status}</p>
          {b.status === 'active' && new Date(b.start) > new Date() && (
            <button onClick={() => cancel(b._id)}>Cancel</button>
          )}
        </article>
      ))}
    </section>
  )
}