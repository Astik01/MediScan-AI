import { createContext, useContext, useState, useEffect } from 'react'
import API from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem('token'))
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (token) {
            API.get('/auth/me').then(r => setUser(r.data)).catch(() => { setToken(null); localStorage.removeItem('token') }).finally(() => setLoading(false))
        } else { setLoading(false) }
    }, [token])

    const login = async (username, password) => {
        const res = await API.post('/auth/login', { username, password })
        const { access_token } = res.data
        localStorage.setItem('token', access_token); setToken(access_token)
        const userRes = await API.get('/auth/me', { headers: { Authorization: `Bearer ${access_token}` } })
        setUser(userRes.data); return userRes.data
    }

    const logout = () => { localStorage.removeItem('token'); setToken(null); setUser(null) }

    return <AuthContext.Provider value={{ token, user, login, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
    return ctx
}
