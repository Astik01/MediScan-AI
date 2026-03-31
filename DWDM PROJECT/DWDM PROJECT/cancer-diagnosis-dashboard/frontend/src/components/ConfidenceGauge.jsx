export default function ConfidenceGauge({ value = 0, size = 160 }) {
    const percentage = Math.round(value * 100)
    const radius = (size - 20) / 2
    const circumference = Math.PI * radius
    const offset = circumference - (percentage / 100) * circumference

    const getColor = (pct) => {
        if (pct >= 85) return '#10b981'
        if (pct >= 70) return '#f59e0b'
        if (pct >= 55) return '#f97316'
        return '#ef4444'
    }
    const color = getColor(percentage)

    return (
        <div className="flex flex-col items-center">
            <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
                {/* Background arc */}
                <path
                    d={`M ${10} ${size / 2 + 10} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2 + 10}`}
                    fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" strokeLinecap="round"
                />
                {/* Value arc */}
                <path
                    d={`M ${10} ${size / 2 + 10} A ${radius} ${radius} 0 0 1 ${size - 10} ${size / 2 + 10}`}
                    fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 1s ease-in-out', filter: `drop-shadow(0 0 10px ${color}60)` }}
                />
                {/* Center text */}
                <text x={size / 2} y={size / 2} textAnchor="middle" className="text-2xl font-bold font-mono" fill={color}>
                    {percentage}%
                </text>
                <text x={size / 2} y={size / 2 + 18} textAnchor="middle" className="text-xs" fill="#9ca3af">
                    confidence
                </text>
            </svg>
        </div>
    )
}
