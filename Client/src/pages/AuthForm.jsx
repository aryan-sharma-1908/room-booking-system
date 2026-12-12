import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client.js'

export default function AuthForm({ isRegister }) {
    const [form, setForm] = useState({ name: "", email: "", password: "" })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const submit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            if (isRegister) await apiClient.post('/auth/Register', form)
            const { data } = await apiClient.post('/auth/login', {
                email: form.email,
                password: form.password
            })
            print(data)
            localStorage.setItem('token', data.token)
            navigate('/')
        } catch (error) {
            setError(error.response?.data?.message || 'Cannot reach the server')
        }
        setLoading(false)
    }

    return (
        <form onSubmit={submit} style={{ display: 'grid', gap: '0.75rem', maxWidth: 320, margin: '2rem auto' }}>
            <h2>{isRegister ? 'Register' : 'Login'}</h2>
            {isRegister && (
                <input name="name" placeholder="Name" value={form.name} onChange={change} required />
            )}
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required minLength={isRegister ? 8 : undefined} />
            {error && <p style={{ color: 'crimson' }}>{error}</p>}
            <button disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Register' : 'Login'}</button>
        </form>
    )

}