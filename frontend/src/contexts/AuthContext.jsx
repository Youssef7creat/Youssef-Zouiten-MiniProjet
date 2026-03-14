import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const u = localStorage.getItem('user')
        return u ? JSON.parse(u) : null
    })
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(false)

    const login = async (email, password) => {
        setLoading(true)
        try {
            const res = await api.post('/login', { email, password })
            const { user, token, profile } = res.data
            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))
            setUser(user)
            setProfile(profile)
            return { success: true, role: user.role }
        } catch (err) {
            const msg = err.response?.data?.message || 'Identifiants incorrects.'
            return { success: false, error: msg }
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        try {
            await api.post('/logout')
        } catch { }
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        setProfile(null)
    }

    const fetchProfile = async () => {
        try {
            const res = await api.get('/profile')
            setUser(res.data.user)
            setProfile(res.data.profile)
        } catch { }
    }

    useEffect(() => {
        if (user) fetchProfile()
    }, [])

    return (
        <AuthContext.Provider value={{ user, profile, loading, login, logout, fetchProfile }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
