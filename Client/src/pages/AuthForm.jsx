import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../api/client.js'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function AuthForm({ isRegister }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) await apiClient.post('/auth/register', form)
      const { data } = await apiClient.post('/auth/login', {
        email: form.email,
        password: form.password,
      })
      localStorage.setItem('token', data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="mx-auto mt-8 w-full max-w-sm">
      <CardHeader>
        <CardTitle>{isRegister ? 'Create an account' : 'Log in'}</CardTitle>
        <CardDescription>
          {isRegister ? 'Register to start booking rooms.' : 'Log in to book a room.'}
        </CardDescription>
      </CardHeader>

      <form onSubmit={submit}>
        <CardContent className="grid gap-4">
          {isRegister && (
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" autoComplete="name" value={form.name} onChange={change} required />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={change} required />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={change}
              required
              minLength={isRegister ? 8 : undefined}
              maxLength={isRegister ? 72 : undefined}
            />
            {isRegister && (
              <p className="text-sm text-muted-foreground">Use 8 to 72 characters.</p>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </Button>
          <p className="text-sm text-muted-foreground">
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <Link to={isRegister ? '/login' : '/register'} className="font-medium text-foreground underline underline-offset-4">
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}