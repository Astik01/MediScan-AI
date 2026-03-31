export default function RiskBadge({ level }) {
    const config = {
        Low: { bg: 'risk-low', dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]', label: 'Low' },
        Moderate: { bg: 'risk-moderate', dot: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]', label: 'Moderate' },
        High: { bg: 'risk-high', dot: 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)]', label: 'High' },
        Critical: { bg: 'risk-critical', dot: 'bg-red-400 pulse-dot shadow-[0_0_8px_rgba(248,113,113,0.8)]', label: 'Critical' },
    }
    const c = config[level] || config.Low
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg}`}>
            <span className={`w-2 h-2 rounded-full ${c.dot}`}></span>
            {c.label}
        </span>
    )
}
