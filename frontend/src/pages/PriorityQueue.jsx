import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, Eye } from 'lucide-react'
import API from '../api/client'
import RiskBadge from '../components/RiskBadge'

export default function PriorityQueue() {
    const [patients, setPatients] = useState([])
    const [loading, setLoading] = useState(true)
    const [criticalCount, setCriticalCount] = useState(0)
    const [highCount, setHighCount] = useState(0)
    const navigate = useNavigate()

    useEffect(() => {
        Promise.all([
            API.get('/patients?risk_level=Critical&limit=100&sort_by=ai_confidence&sort_order=desc'),
            API.get('/patients?risk_level=High&limit=100&sort_by=ai_confidence&sort_order=desc'),
        ]).then(([critical, high]) => {
            setCriticalCount(critical.data.total)
            setHighCount(high.data.total)
            setPatients([...critical.data.patients, ...high.data.patients])
        }).finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin"></div></div>

    const daysSince = (dateStr) => {
        const d = new Date(dateStr)
        const now = new Date()
        return Math.floor((now - d) / (1000 * 60 * 60 * 24))
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-bold text-white">Priority Queue</h1>
                <p className="text-sm text-gray-400 mt-1">Urgent cases requiring immediate attention</p>
            </div>

            {/* Counters */}
            <div className="flex gap-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400 pulse-dot"></span>
                    <span className="text-sm font-semibold text-red-400">{criticalCount} Critical</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/30">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-400"></span>
                    <span className="text-sm font-semibold text-orange-400">{highCount} High Risk</span>
                </div>
            </div>

            {/* Patient Cards */}
            <div className="space-y-3">
                {patients.map((p) => (
                    <div key={p.patient_id} className={`glass-card p-5 flex items-center gap-5 transition-all duration-200 hover:border-accent/20 ${p.risk_level === 'Critical' ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-orange-500'
                        }`}>
                        {/* Avatar */}
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shrink-0 ${p.risk_level === 'Critical' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
                            }`}>
                            {p.name.split(' ').pop().charAt(0)}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                                <span className="font-semibold text-white">{p.patient_id}</span>
                                <span className="text-sm text-gray-400">Age {p.age}</span>
                                <span className="text-sm text-gray-400">{p.cancer_type}</span>
                                <RiskBadge level={p.risk_level} />
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span className="font-mono">Confidence: {(p.ai_confidence * 100).toFixed(1)}%</span>
                                <span>Tumor: {p.radiomic_tumor_size_cm}cm</span>
                                <span>Edge Irreg: {p.radiomic_edge_irregularity}</span>
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {daysSince(p.admission_date)} days since admission
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => navigate(`/patients/${p.patient_id}`)} className="btn-secondary text-xs flex items-center gap-1.5">
                                <Eye className="w-3 h-3" /> View Profile
                            </button>
                        </div>
                    </div>
                ))}

                {patients.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>No urgent cases at this time</p>
                    </div>
                )}
            </div>
        </div>
    )
}
