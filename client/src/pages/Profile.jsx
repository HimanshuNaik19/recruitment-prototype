import React, { useEffect, useState } from 'react'
import { loginApi, registerApi, getProfile } from '../api.js'

export default function Profile({ token, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [mode, setMode] = useState('login')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        const data = await getProfile(token)
        if (!mounted) return
        setUser(data.user)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [token])

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      let res
      if (mode === 'login') {
        res = await loginApi({ email, password })
      } else {
        res = await registerApi({ email, password, first_name: firstName, last_name: lastName })
      }
      onLogin?.(res.token)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <section className="card">
        <div style={{display:'flex', gap:12, marginBottom:12}}>
          <button className={mode==='login'?'' : 'linklike'} onClick={() => setMode('login')}>Login</button>
          <button className={mode==='register'?'' : 'linklike'} onClick={() => setMode('register')}>Register</button>
        </div>
        <h2 style={{marginTop:0}}>{mode === 'login' ? 'Login' : 'Register'}</h2>
        <form onSubmit={onSubmit}>
          {mode === 'register' && (
            <>
              <label>First name
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label>Last name
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </label>
            </>
          )}
          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <div className="error">{error}</div>}
          <button disabled={loading} type="submit">
            {loading ? (mode === 'login' ? 'Logging in...' : 'Registering...') : (mode === 'login' ? 'Login' : 'Register')}
          </button>
        </form>
      </section>
    )
  }

  if (loading && !user) return <section className="card"><p>Loading...</p></section>
  if (error && !user) return <section className="card"><div className="error">{error}</div></section>

  return (
    <section className="card">
      <h2>My Profile</h2>
      {user ? (
        <div>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Name:</strong> {(user.first_name || '') + ' ' + (user.last_name || '')}</p>
        </div>
      ) : (
        <p>No user data available.</p>
      )}
    </section>
  )
}
