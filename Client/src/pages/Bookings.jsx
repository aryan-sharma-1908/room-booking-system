import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client.js'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const format = (d) =>
  new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fail = (err) => setError(err.response?.data?.message || 'Cannot reach the server.')

  useEffect(() => {
    apiClient.get('/bookings/mine')
      .then((res) => setBookings(res.data))
      .catch(fail)
      .finally(() => setLoading(false))
  }, [])

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    setError('')
    try {
      await apiClient.patch(`/bookings/${id}/cancel`)
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b)))
    } catch (err) {
      fail(err)
    }
  }

  return (
    <section className="mx-auto grid max-w-2xl gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My bookings</h1>
        <p className="text-sm text-muted-foreground">Your upcoming and past room bookings.</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}

      {!loading && !error && bookings.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 pt-6">
            <p className="text-sm text-muted-foreground">You have no bookings yet.</p>
            <Link to="/" className={buttonVariants({ size: 'sm' })}>Book a room</Link>
          </CardContent>
        </Card>
      )}

      {bookings.map((b) => {
        const upcoming = b.status === 'active' && new Date(b.start) > new Date()
        return (
          <Card key={b._id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-1">
                  <CardTitle>{b.title}</CardTitle>
                  <CardDescription>{b.room?.name ?? 'Room removed'}</CardDescription>
                </div>
                <Badge variant={b.status === 'active' ? 'default' : 'secondary'}>
                  {b.status === 'active' ? 'Active' : 'Cancelled'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <p className="text-sm">{format(b.start)} to {format(b.end)}</p>
              {upcoming && (
                <Button variant="outline" size="sm" onClick={() => cancel(b._id)}>
                  Cancel booking
                </Button>
              )}
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}