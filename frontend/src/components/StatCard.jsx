import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatCard({ title, value, icon: Icon, color = 'accent', subtitle, trend }) {
    const colorMap = {
        accent: 'from-cyan-500/10 to-transparent border-cyan-500/20 shadow-[inset_0_0_20px_rgba(6,182,212,0.02)]',
        red: 'from-red-500/10 to-transparent border-red-500/20 shadow-[inset_0_0_20px_rgba(239,68,68,0.02)]',
        orange: 'from-orange-500/10 to-transparent border-orange-500/20 shadow-[inset_0_0_20px_rgba(249,115,22,0.02)]',
        blue: 'from-blue-500/10 to-transparent border-blue-500/20 shadow-[inset_0_0_20px_rgba(59,130,246,0.02)]',
        emerald: 'from-emerald-500/10 to-transparent border-emerald-500/20 shadow-[inset_0_0_20px_rgba(16,185,129,0.02)]',
        amber: 'from-amber-500/10 to-transparent border-amber-500/20 shadow-[inset_0_0_20px_rgba(245,158,11,0.02)]',
        black: 'from-gray-900/20 to-transparent border-gray-800/50 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]',
    }

    const iconBgMap = {
        accent: 'bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.15)]',
        red: 'bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.15)]',
        orange: 'bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.15)]',
        blue: 'bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]',
        emerald: 'bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
        amber: 'bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
        black: 'bg-gray-800/50 shadow-[0_0_15px_rgba(0,0,0,0.8)]',
    }

    const iconColorMap = {
        accent: 'text-cyan-400', red: 'text-red-400', orange: 'text-orange-400',
        blue: 'text-blue-400', emerald: 'text-emerald-400', amber: 'text-amber-400', black: 'text-gray-300',
    }

    return (
        <div className={`stat-card group bg-gradient-to-br ${colorMap[color] || colorMap.accent} animate-fade-in`}>
            <div className="flex items-start justify-between mb-3">
                <p className="text-sm text-gray-300 font-medium tracking-wide">{title}</p>
                {Icon && (
                    <div className={`p-2 rounded-[14px] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${iconBgMap[color] || iconBgMap.accent}`}>
                        <Icon className={`w-5 h-5 ${iconColorMap[color] || iconColorMap.accent}`} />
                    </div>
                )}
            </div>
            <p className="text-[2rem] leading-none font-bold font-mono tracking-tight text-white mb-2">
                {value}
            </p>
            {subtitle && <p className="text-xs text-gray-400 mb-1">{subtitle}</p>}
            {trend !== undefined && (
                <div className={`flex items-center gap-1.5 mt-1 text-xs font-medium ${trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                    {trend > 0 ? <TrendingUp className="w-3.5 h-3.5" /> : trend < 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                    <span>{Math.abs(trend)}% vs last month</span>
                </div>
            )}
        </div>
    )
}
