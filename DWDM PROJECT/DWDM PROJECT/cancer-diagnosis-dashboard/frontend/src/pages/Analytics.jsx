import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts'
import API from '../api/client'

const CANCER_COLORS = { Lung: '#06b6d4', Breast: '#10b981', Colon: '#8b5cf6', Prostate: '#f59e0b', Liver: '#f43f5e' }
const STAGE_COLORS = { 'Stage I': '#10b981', 'Stage II': '#0ea5e9', 'Stage III': '#f59e0b', 'Stage IV': '#f43f5e' }
const RISK_COLORS = { Low: '#10b981', Moderate: '#f59e0b', High: '#f97316', Critical: '#ef4444' }
const tt = { contentStyle: { background: 'rgba(3, 7, 18, 0.7)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, color: '#e5e7eb', fontSize: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }, itemStyle: { color: '#e5e7eb' } }

export default function Analytics() {
    const [cancerDist, setCancerDist] = useState([])
    const [stageDist, setStageDist] = useState([])
    const [ageDist, setAgeDist] = useState([])
    const [riskByCancer, setRiskByCancer] = useState([])
    const [doctorPerf, setDoctorPerf] = useState([])
    const [monthlyTrend, setMonthlyTrend] = useState([])

    useEffect(() => {
        API.get('/analytics/cancer-distribution').then(r => setCancerDist(Object.entries(r.data).map(([name, value]) => ({ name, value }))))
        API.get('/analytics/stage-distribution').then(r => setStageDist(Object.entries(r.data).map(([name, value]) => ({ name, value }))))
        API.get('/analytics/age-distribution').then(r => setAgeDist(Object.entries(r.data).map(([name, value]) => ({ name, value }))))
        API.get('/analytics/risk-by-cancer').then(r => setRiskByCancer(r.data))
        API.get('/analytics/doctor-performance').then(r => setDoctorPerf(r.data))
        API.get('/analytics/monthly-trend').then(r => setMonthlyTrend(r.data))
    }, [])

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-white">Advanced Analytics</h1>
                <p className="text-sm text-gray-400 mt-1">Comprehensive hospital oncology insights</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 1. Cancer Type Donut */}
                <div className="chart-container">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Cancer Type Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie data={cancerDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} stroke="#0a0f1e" strokeWidth={2}>
                                {cancerDist.map(e => <Cell key={e.name} fill={CANCER_COLORS[e.name]} />)}
                            </Pie>
                            <Tooltip {...tt} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                        {cancerDist.map(d => (
                            <span key={d.name} className="flex items-center gap-2 text-[11px] text-gray-300 font-medium">
                                <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: CANCER_COLORS[d.name], boxShadow: `0 0 10px ${CANCER_COLORS[d.name]}80` }}></span>
                                {d.name} <span className="text-gray-500 font-mono">({d.value})</span>
                            </span>
                        ))}
                    </div>
                </div>

                {/* 2. Stage Distribution Bar */}
                <div className="chart-container">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Stage Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stageDist}>
                            <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <Tooltip {...tt} />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                {stageDist.map(e => <Cell key={e.name} fill={STAGE_COLORS[e.name]} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 3. Age Distribution */}
                <div className="chart-container">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Age Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={ageDist}>
                            <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <Tooltip {...tt} />
                            <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 4. Risk by Cancer Type */}
                <div className="chart-container">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Risk Level by Cancer Type</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={riskByCancer}>
                            <XAxis dataKey="cancer_type" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <Tooltip {...tt} />
                            <Bar dataKey="Low" stackId="a" fill={RISK_COLORS.Low} />
                            <Bar dataKey="Moderate" stackId="a" fill={RISK_COLORS.Moderate} />
                            <Bar dataKey="High" stackId="a" fill={RISK_COLORS.High} />
                            <Bar dataKey="Critical" stackId="a" fill={RISK_COLORS.Critical} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-3 mt-2">
                        {Object.entries(RISK_COLORS).map(([label, color]) => (
                            <span key={label} className="flex items-center gap-1.5 text-xs text-gray-400">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></span>{label}
                            </span>
                        ))}
                    </div>
                </div>

                {/* 5. Monthly Trend */}
                <div className="chart-container lg:col-span-2">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Monthly Admissions Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={monthlyTrend}>
                            <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 9 }} axisLine={false} interval={2} />
                            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} />
                            <Tooltip {...tt} />
                            <Bar dataKey="count" fill="#06b6d4" radius={[3, 3, 0, 0]} opacity={0.8} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 6. Doctor Performance Table */}
                <div className="chart-container lg:col-span-2">
                    <h3 className="text-sm font-semibold text-gray-300 mb-4">Doctor Performance</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border text-gray-400 text-left">
                                    <th className="px-4 py-3 font-medium">Doctor</th>
                                    <th className="px-4 py-3 font-medium">Patients</th>
                                    <th className="px-4 py-3 font-medium">Override Rate</th>
                                    <th className="px-4 py-3 font-medium">AI Agreement</th>
                                </tr>
                            </thead>
                            <tbody>
                                {doctorPerf.map(d => (
                                    <tr key={d.doctor} className="table-row">
                                        <td className="px-4 py-3 font-medium text-white">{d.doctor}</td>
                                        <td className="px-4 py-3 font-mono">{d.patients}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${d.override_rate > 0.1 ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                                                {(d.override_rate * 100).toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-24 h-1.5 bg-navy-950 rounded-full overflow-hidden shadow-inner">
                                                    <div className="h-full bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)]" style={{ width: `${(1 - d.override_rate) * 100}%` }}></div>
                                                </div>
                                                <span className="text-xs font-mono text-gray-400">{((1 - d.override_rate) * 100).toFixed(1)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
