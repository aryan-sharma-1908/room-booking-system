import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import AuthForm from './pages/AuthForm'

// Temporary placeholders, to be replaced by real pages
const Login = () => <h2>Login</h2>
const Register = () => <h2>Register</h2>
const Rooms = () => <h2>Rooms</h2>
const MyBookings = () => <h2>My Bookings</h2>

const Protected = ({ children }) =>
  localStorage.getItem('token') ? children : <Navigate to="/login" replace />

export default function App() {
  const navigate = useNavigate()
  useLocation() // re-renders the navbar when the page changes
  const loggedIn = Boolean(localStorage.getItem('token'))

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <>
      <nav style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        {loggedIn ? (
          <>
            <Link to="/">Rooms</Link>
            <Link to="/my-bookings">My Bookings</Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>

      <main>
        <Routes>
          <Route path="/login" element={<AuthForm key="login" />} />
          <Route path="/register" element={<AuthForm key="register" isRegister />} />
          <Route path="/" element={<Protected><Rooms /></Protected>} />
          <Route path="/my-bookings" element={<Protected><MyBookings /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}