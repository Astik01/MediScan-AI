import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'

export default function ShapChart({ explanations = [] }) {
    if (!explanations.length) return <p className="text-gray-500 text-sm">No SHAP data available</p>

    const data = explanations.map(e => ({
        feature: e.feature.replace(/^radiomic_/, '').replace(/_/g, ' '),
        value: e.direction === 'positive' ? e.shap_impact : -e.shap_impact,
        rawValue: e.value,
        direction: e.direction,
    })).reverse()

    return (
        <div className="chart-container">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">🧠 AI Explanation (SHAP)</h3>
            <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data} layout="vertical" margin={{ left: 80, right: 20, top: 5, bottom: 5 }}>
                    <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                    <YAxis type="category" dataKey="feature" tick={{ fill: '#e5e7eb', fontSize: 11 }} axisLine={false} width={75} />
                    <Tooltip
                        contentStyle={{ background: 'rgba(3, 7, 18, 0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, color: '#e5e7eb', fontSize: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                        formatter={(val, name, props) => [`Impact: ${Math.abs(val).toFixed(4)}`, `Value: ${props.payload.rawValue}`]}
                    />
                    <ReferenceLine x={0} stroke="#374151" strokeDasharray="3 3" />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={index} fill={entry.direction === 'positive' ? '#f43f5e' : '#10b981'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500"></span> Increases risk</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500"></span> Decreases risk</span>
            </div>
        </div>
    )
}
