import { AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function AlertBanner({ count = 0 }) {
    const navigate = useNavigate()
    if (count === 0) return null
    return (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-3.5 flex items-center justify-between animate-slide-up mb-6 shadow-[0_0_30px_rgba(239,68,68,0.15)] relative overflow-hidden backdrop-blur-md">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-transparent pointer-events-none" />
            <div className="flex items-center gap-3 relative z-10">
                <div className="p-2 bg-red-500/20 rounded-lg shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                    <AlertTriangle className="w-5 h-5 text-red-400 pulse-dot" />
                </div>
                <p className="text-sm text-red-200">
                    <span className="font-bold text-white">{count}</span> critical risk patient{count > 1 ? 's' : ''} require{count === 1 ? 's' : ''} immediate attention
                </p>
            </div>
            <button onClick={() => navigate('/priority')} className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors">
                View Queue →
            </button>
        </div>
    )
}
