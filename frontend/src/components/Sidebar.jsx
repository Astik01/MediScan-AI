import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, Users, BarChart3, AlertTriangle, LogOut, Activity } from 'lucide-react'
import { useState } from 'react'

const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/priority', label: 'Priority Queue', icon: AlertTriangle },
]

export default function Sidebar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [collapsed, setCollapsed] = useState(false)

    const handleLogout = () => { logout(); navigate('/login') }

    return (
        <aside className={`${collapsed ? 'w-20' : 'w-64'} h-screen bg-[#0b1121]/20 backdrop-blur-[40px] border-r border-white/10 flex flex-col transition-all duration-500 shrink-0 relative z-10 shadow-[4px_0_24px_rgba(0,0,0,0.4)]`}>
            {/* Logo */}
            <div className="p-5 border-b border-white/10">
                <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCollapsed(!collapsed)}>
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(6,182,212,0.5)] group-hover:shadow-[0_0_30px_rgba(6,182,212,0.8)] transition-all duration-300">
                        <Activity className="w-5 h-5 text-white animate-pulse-glow" />
                    </div>
                    {!collapsed && (
                        <div>
                            <h1 className="text-lg font-bold text-white tracking-wide">MediScan <span className="text-cyan-400 font-light">AI</span></h1>
                            <p className="text-[10px] text-cyan-500 font-mono tracking-[0.2em] uppercase mt-0.5">Intelligence core</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 relative">
                {links.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`}
                    >
                        <Icon className="w-5 h-5 shrink-0" />
                        {!collapsed && <span className="font-medium">{label}</span>}
                        {!collapsed && to === '/priority' && (
                            <span className="ml-auto bg-red-500/20 text-red-500 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)] text-[10px] font-bold px-2 py-0.5 rounded-full">!</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User */}
            <div className="p-4 border-t border-white/10 bg-[#0b1121]/40">
                {!collapsed && user && (
                    <div className="mb-3">
                        <p className="text-sm font-semibold text-white">{user.username}</p>
                        <p className="text-xs text-gray-400 capitalize">{user.role}</p>
                    </div>
                )}
                <button onClick={handleLogout} className={`sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10 ${collapsed ? 'justify-center px-2' : ''}`}>
                    <LogOut className="w-5 h-5 shrink-0" />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    )
}
