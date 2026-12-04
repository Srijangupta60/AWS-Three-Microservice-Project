
import { useState } from 'react'
import Dashboard from './components/Dashboard'
import medicapLogo from './assets/medicap-logo.png'
import './App.css'

function App() {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Logged-in customer details
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!isLogin && password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    const endpoint = isLogin ? 'login' : 'register'

    const requestBody = isLogin
      ? { email, password }
      : { name, email, password }

    try {
      setIsLoading(true)

      const response = await fetch(
        `http://localhost:5001/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Something went wrong.')
        return
      }

      if (isLogin) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        setToken(data.token)
        setUser(data.user)
      } else {
        setMessage('Registration successful! You can now log in.')
        setIsLogin(true)
        setName('')
        setEmail('')
        setPassword('')
      }
    } catch (error) {
      setMessage('Unable to connect to Auth Service. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Customer logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setUser(null)
    setMessage('')
    setEmail('')
    setPassword('')
  }

  // Display dashboard after successful login
  if (token && user) {
    return (
      <Dashboard
        user={user}
        token={token}
        onLogout={handleLogout}
      />
    )
  }

  // Login and registration screen
  return (
    <main className="auth-page">
      <div className="auth-container">
        <div className="brand-section">
          <img src={medicapLogo} alt="MEDICAP Logo" className="brand-logo" />
          <h1>Your Health, Our Priority.</h1>
          <p>
            Welcome to MEDICAP — your trusted online medicine
            platform for simple and convenient healthcare.
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-heading">
            <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>
            <p>
              {isLogin
                ? 'Login to continue to your MEDICAP account.'
                : 'Register to get started with MEDICAP.'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-button"
              disabled={isLoading}
            >
              {isLoading
                ? 'Please wait...'
                : isLogin
                  ? 'Login'
                  : 'Create Account'}
            </button>
          </form>

          {message && <p className="auth-message">{message}</p>}

          <div className="auth-toggle">
            {isLogin
              ? "Don't have an account?"
              : 'Already have an account?'}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin)
                setMessage('')
                setName('')
                setEmail('')
                setPassword('')
              }}
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
