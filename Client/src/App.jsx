import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import { Button, buttonVariants } from '@/components/ui/button'
import AuthForm from './pages/AuthForm'
import Rooms from './pages/Rooms'
import MyBookings from './pages/Bookings'

const Protected = ({ children }) =>
  localStorage.getItem('token') ? children : <Navigate to="/login" replace />

export default function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation() // also re-renders the navbar when the page changes
  const loggedIn = Boolean(localStorage.getItem('token'))

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const navLink = (to, label) => (
    <Link
      to={to}
      className={buttonVariants({ variant: pathname === to ? 'secondary' : 'ghost', size: 'sm' })}
    >
      {label}
    </Link>
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Room Booking
          </Link>
          <nav className="flex items-center gap-1">
            {loggedIn ? (
              <>
                {navLink('/', 'Rooms')}
                {navLink('/my-bookings', 'My bookings')}
                <Button variant="outline" size="sm" onClick={logout} className="ml-2">
                  Log out
                </Button>
              </>
            ) : (
              <>
                {navLink('/login', 'Log in')}
                {navLink('/register', 'Register')}
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/login" element={<AuthForm key="login" />} />
          <Route path="/register" element={<AuthForm key="register" isRegister />} />
          <Route path="/" element={<Protected><Rooms /></Protected>} />
          <Route path="/my-bookings" element={<Protected><MyBookings /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}