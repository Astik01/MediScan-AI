import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Activity, Lock, User, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true); setError('')
        try {
            await login(username, password)
            toast.success('Welcome back!')
            navigate('/dashboard')
        } catch (err) {
            setError('Invalid username or password')
        } finally { setLoading(false) }
    }

    return (
        <div className="min-h-screen bg-navy-950 flex items-center justify-center relative overflow-hidden">
            {/* Background grid */}
            <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: 'linear-gradient(rgba(0,212,170,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,170,0.3) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
            }}></div>
            {/* Glow effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px]"></div>

            <div className="relative w-full max-w-md mx-4">
                <div className="glass-card p-8 animate-fade-in">
                    {/* Logo */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-emerald-600 flex items-center justify-center mb-4 shadow-lg shadow-accent/20">
                            <Activity className="w-8 h-8 text-navy-950" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">MediScan AI</h1>
                        <p className="text-sm text-gray-400 mt-1">Cancer Diagnosis Intelligence</p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Username</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                                <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="dr.patel"
                                    className={`input-field w-full pl-10 ${error ? 'border-red-500 animate-[shake_0.3s_ease-in-out]' : ''}`} required />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                                    className={`input-field w-full pl-10 ${error ? 'border-red-500' : ''}`} required />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 rounded-lg px-3 py-2">
                                <AlertCircle className="w-4 h-4" />{error}
                            </div>
                        )}

                        <button type="submit" className="btn-primary w-full" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    {/* Demo hint */}
                    <div className="mt-6 p-3 bg-navy-700/50 rounded-lg border border-border">
                        <p className="text-xs text-gray-400 text-center">
                            🔑 Demo: <span className="font-mono text-accent">dr.patel</span> / <span className="font-mono text-accent">demo1234</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
