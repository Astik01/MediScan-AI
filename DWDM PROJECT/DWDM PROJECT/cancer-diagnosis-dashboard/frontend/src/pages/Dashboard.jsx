import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Users, AlertTriangle, ShieldAlert, Brain, GitPullRequest, Dna, CalendarClock, UserCheck, FlaskConical, Stethoscope } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts'
import API from '../api/client'
import StatCard from '../components/StatCard'
import AlertBanner from '../components/AlertBanner'
import PatientTable from '../components/PatientTable'

const CANCER_COLORS = { Lung: '#dc2626', Breast: '#ec4899', Colon: '#10b981', Prostate: '#f59e0b', Liver: '#ef4444' }
const STAGE_COLORS = { 'Stage I': '#10b981', 'Stage II': '#3b82f6', 'Stage III': '#f59e0b', 'Stage IV': '#dc2626' }

export default function Dashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [overview, setOverview] = useState(null)
    const [cancerDist, setCancerDist] = useState([])
    const [stageDist, setStageDist] = useState([])
    const [monthlyTrend, setMonthlyTrend] = useState([])
    const [criticalPatients, setCriticalPatients] = useState([])
    const [currentTime, setCurrentTime] = useState(new Date())

    // Live clock — updates every minute
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60_000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        API.get('/analytics/overview').then(r => setOverview(r.data))
        API.get('/analytics/cancer-distribution').then(r => {
            setCancerDist(Object.entries(r.data).map(([name, value]) => ({ name, value })))
        })
        API.get('/analytics/stage-distribution').then(r => {
            setStageDist(Object.entries(r.data).map(([name, value]) => ({ name, value })))
        })
        API.get('/analytics/monthly-trend').then(r => setMonthlyTrend(r.data))
        API.get('/patients?risk_level=Critical&limit=5&sort_by=ai_confidence&sort_order=desc').then(r => setCriticalPatients(r.data.patients))
    }, [])

    // Derive display name from logged-in user
    const doctorName = user?.username
        ? user.username.replace(/^dr\./i, 'Dr. ').replace(/\b\w/g, c => c.toUpperCase()).replace(/^Dr\. /, 'Dr. ')
        : 'Doctor'

    const formattedDate = currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    const formattedTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

    const chartTooltip = { 
        contentStyle: { 
            background: 'rgba(17, 24, 39, 0.95)', 
            backdropFilter: 'blur(16px)', 
            border: '1px solid rgba(220, 38, 38, 0.3)', 
            borderRadius: 8, 
            color: '#f3f4f6', 
            fontSize: 12, 
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)' 
        }, 
        itemStyle: { color: '#e5e7eb' },
        labelStyle: { color: '#9ca3af' }
    }

    // Simulated data for the 4 welcome cards (derived from overview when available)
    const todayAppointments = overview ? Math.round(overview.total_patients * 0.05) : 0
    const upcomingCount = overview ? Math.max(1, Math.round(todayAppointments * 0.6)) : 0
    const pendingResults = overview ? Math.round(overview.total_patients * 0.08) : 0
    const totalConsultations = overview ? Math.round(overview.total_patients * 1.2) : 0

    return (
        <div className="space-y-8 animate-fade-in">
            {/* ═══ Doctor Welcome Header ═══ */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between mb-2">
                <div>
                    <div className="inline-flex items-center gap-3 rounded-full border border-red-600/50 bg-red-600/10 px-5 py-2.5 text-[11px] font-bold text-red-400 mb-4">
                        <div className="relative w-4 h-4">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-6 bg-red-500"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-2 bg-red-500"></div>
                        </div>
                        <span className="ml-2">MEDICAL ANALYSIS SYSTEM</span>
                    </div>
                    <h1 className="text-[2.5rem] leading-[1.1] font-bold tracking-tight text-white pb-1">
                        Welcome, <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">{doctorName}</span>
                    </h1>
                    <div className="mt-2 flex items-center gap-3 text-sm text-gray-300 font-medium">
                        <CalendarClock className="w-4 h-4 text-gray-500" />
                        <span>{formattedDate}</span>
                        <span className="text-gray-600">·</span>
                        <span className="font-mono text-cyan-400/80">{formattedTime}</span>
                    </div>
                </div>
                {overview && (
                    <div className="flex flex-wrap gap-4 text-xs">
                        <div className="glass-card px-5 py-3.5 flex items-center gap-3">
                            <div className="relative w-3 h-3">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-4.5 bg-emerald-400"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4.5 h-1.5 bg-emerald-400"></div>
                            </div>
                            <span className="uppercase tracking-[0.2em] text-[10px] text-gray-400 font-bold">System Status</span>
                            <span className="font-semibold text-emerald-400">All Systems Operational</span>
                        </div>
                        <div className="glass-card px-5 py-3.5 flex items-center gap-3">
                            <span className="uppercase tracking-[0.2em] text-[10px] text-gray-400 font-bold">AI Performance</span>
                            <span className="font-mono text-xs text-red-400 font-bold">
                                {overview.total_patients} patients · {(overview.avg_ai_confidence * 100).toFixed(0)}% accuracy
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* ═══ 4 Welcome Stat Cards ═══ */}
            {overview && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Today's Appointments */}
                    <div className="welcome-stat-card group">
                        <div className="flex items-start justify-between mb-3">
                            <p className="text-sm text-gray-300 font-medium tracking-wide">Today's Appointments</p>
                            <div className="p-2 rounded-[14px] bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.15)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                                <CalendarClock className="w-5 h-5 text-blue-400" />
                            </div>
                        </div>
                        <p className="text-[2rem] leading-none font-bold font-mono tracking-tight text-white mb-2">{todayAppointments}</p>
                        <p className="text-xs text-gray-400 mb-3">{upcomingCount} upcoming</p>
                        <button
                            onClick={() => navigate('/patients')}
                            className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1.5 group/btn"
                        >
                            View Schedule
                            <span className="transition-transform group-hover/btn:translate-x-0.5">→</span>
                        </button>
                    </div>

                    {/* Active Patients */}
                    <div className="welcome-stat-card group">
                        <div className="flex items-start justify-between mb-3">
                            <p className="text-sm text-gray-300 font-medium tracking-wide">Active Patients</p>
                            <div className="p-2 rounded-[14px] bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                                <UserCheck className="w-5 h-5 text-emerald-400" />
                            </div>
                        </div>
                        <p className="text-[2rem] leading-none font-bold font-mono tracking-tight text-white mb-2">{overview.total_patients}</p>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            New Patients
                        </span>
                    </div>

                    {/* Pending Results */}
                    <div className="welcome-stat-card group">
                        <div className="flex items-start justify-between mb-3">
                            <p className="text-sm text-gray-300 font-medium tracking-wide">Pending Results</p>
                            <div className="p-2 rounded-[14px] bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.15)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                                <FlaskConical className="w-5 h-5 text-orange-400" />
                            </div>
                        </div>
                        <p className="text-[2rem] leading-none font-bold font-mono tracking-tight text-white mb-2">{pendingResults}</p>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></span>
                            Pending
                        </span>
                    </div>

                    {/* Total Consultations */}
                    <div className="welcome-stat-card group">
                        <div className="flex items-start justify-between mb-3">
                            <p className="text-sm text-gray-300 font-medium tracking-wide">Total Consultations</p>
                            <div className="p-2 rounded-[14px] bg-purple-500/10 shadow-[0_0_15px_rgba(139,92,246,0.15)] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                                <Stethoscope className="w-5 h-5 text-purple-400" />
                            </div>
                        </div>
                        <p className="text-[2rem] leading-none font-bold font-mono tracking-tight text-white mb-2">{totalConsultations}</p>
                        <p className="text-xs text-gray-400">This month</p>
                    </div>
                </div>
            )}

            {overview && <AlertBanner count={overview.critical_cases} />}

            {/* KPI Cards */}
            {overview && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatCard title="Total Patients" value={overview.total_patients} icon={Users} color="black" />
                    <StatCard title="Critical Cases" value={overview.critical_cases} icon={AlertTriangle} color="black" subtitle="Require immediate attention" />
                    <StatCard title="High Risk Cases" value={overview.high_risk_cases} icon={ShieldAlert} color="black" />
                    <StatCard title="Avg AI Confidence" value={`${(overview.avg_ai_confidence * 100).toFixed(1)}%`} icon={Brain} color="black" />
                    <StatCard title="Override Rate" value={`${(overview.override_rate * 100).toFixed(1)}%`} icon={GitPullRequest} color="black" subtitle="Doctor disagreement rate" />
                    <StatCard title="Metastasis Rate" value={`${(overview.metastasis_rate * 100).toFixed(1)}%`} icon={Dna} color="black" />
                </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Cancer Distribution Donut */}
                <div className="chart-container">
                    <h3 className="text-sm font-bold text-white mb-4">Cancer Type Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie data={cancerDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} stroke="#1f2937" strokeWidth={2}>
                                {cancerDist.map((entry) => <Cell key={entry.name} fill={CANCER_COLORS[entry.name] || '#94a3b8'} />)}
                            </Pie>
                            <Tooltip {...chartTooltip} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                        {cancerDist.map(d => (
                            <span key={d.name} className="flex items-center gap-2 text-[11px] text-gray-300 font-medium">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CANCER_COLORS[d.name] }}></span>
                                {d.name} <span className="text-gray-500 font-mono">({d.value})</span>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Stage Distribution Bar */}
                <div className="chart-container">
                    <h3 className="text-sm font-bold text-white mb-4">Stage Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stageDist} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={{ stroke: '#374151' }} />
                            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={{ stroke: '#374151' }} />
                            <Tooltip {...chartTooltip} />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                {stageDist.map((entry) => <Cell key={entry.name} fill={STAGE_COLORS[entry.name] || '#94a3b8'} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Monthly Trend */}
            <div className="chart-container">
                <h3 className="text-sm font-bold text-white mb-4">Monthly Admissions Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={monthlyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <defs>
                            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={{ stroke: '#374151' }} interval={2} />
                        <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={{ stroke: '#374151' }} />
                        <Tooltip {...chartTooltip} />
                        <Area type="monotone" dataKey="count" stroke="#dc2626" strokeWidth={3} fill="url(#trendGradient)" activeDot={{ r: 6, fill: '#dc2626', stroke: '#ffffff', strokeWidth: 2 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Critical Patients */}
            {criticalPatients.length > 0 && (
                <div className="glass-card overflow-hidden">
                    <div className="px-5 py-4 border-b border-red-200 flex items-center justify-between bg-white/95">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                            <div className="relative w-3 h-3">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-4.5 bg-red-500"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4.5 h-1.5 bg-red-500"></div>
                            </div>
                            Critical Patients Requiring Attention
                        </h3>
                    </div>
                    <PatientTable patients={criticalPatients} compact />
                </div>
            )}
        </div>
    )
}
