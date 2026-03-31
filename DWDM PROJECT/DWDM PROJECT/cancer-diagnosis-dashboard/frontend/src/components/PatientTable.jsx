import { useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import RiskBadge from './RiskBadge'
import API from '../api/client'

export default function PatientTable({ patients = [], compact = false, onDelete = null }) {
    const navigate = useNavigate()

    const handleDelete = async (patientId, patientName) => {
        if (window.confirm(`Are you sure you want to delete patient ${patientName} (${patientId})?`)) {
            try {
                await API.delete(`/patients/${patientId}`)
                if (onDelete) onDelete(patientId)
            } catch (error) {
                console.error('Error deleting patient:', error)
                alert('Error deleting patient. Please try again.')
            }
        }
    }
    if (!patients.length) return <p className="text-gray-500 text-sm p-4">No patients found</p>

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-white/5 text-gray-400 text-left bg-navy-950/50">
                        <th className="px-4 py-3 font-medium rounded-tl-lg">ID</th>
                        {!compact && <th className="px-4 py-3 font-medium">Name</th>}
                        <th className="px-4 py-3 font-medium">Age</th>
                        <th className="px-4 py-3 font-medium">Cancer</th>
                        <th className="px-4 py-3 font-medium">Stage</th>
                        <th className="px-4 py-3 font-medium">Risk</th>
                        <th className="px-4 py-3 font-medium">Confidence</th>
                        {!compact && <th className="px-4 py-3 font-medium">Doctor</th>}
                        <th className="px-4 py-3 font-medium">Actions</th>
                        <th className="px-4 py-3 font-medium rounded-tr-lg">Delete</th>
                    </tr>
                </thead>
                <tbody>
                    {patients.map((p) => (
                        <tr key={p.patient_id} className="table-row group">
                            <td className="px-4 py-3 font-mono text-cyan-400 text-xs">{p.patient_id}</td>
                            {!compact && <td className="px-4 py-3 text-gray-200 font-medium">{p.name}</td>}
                            <td className="px-4 py-3">{p.age}</td>
                            <td className="px-4 py-3">{p.cancer_type}</td>
                            <td className="px-4 py-3">
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${p.cancer_stage === 'Stage IV' ? 'bg-red-500/15 text-red-400' :
                                        p.cancer_stage === 'Stage III' ? 'bg-orange-500/15 text-orange-400' :
                                            p.cancer_stage === 'Stage II' ? 'bg-blue-500/15 text-blue-400' :
                                                'bg-emerald-500/15 text-emerald-400'
                                    }`}>{p.cancer_stage}</span>
                            </td>
                            <td className="px-4 py-3"><RiskBadge level={p.risk_level} /></td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 bg-navy-950 rounded-full overflow-hidden shadow-inner flex-shrink-0">
                                        <div className="h-full rounded-full" style={{
                                            width: `${p.ai_confidence * 100}%`,
                                            backgroundColor: p.ai_confidence >= 0.85 ? '#10b981' : p.ai_confidence >= 0.7 ? '#f59e0b' : '#f43f5e',
                                            boxShadow: `0 0 10px ${p.ai_confidence >= 0.85 ? '#10b981' : p.ai_confidence >= 0.7 ? '#f59e0b' : '#f43f5e'}`
                                        }}></div>
                                    </div>
                                    <span className="text-xs font-mono text-gray-400 group-hover:text-white transition-colors">{(p.ai_confidence * 100).toFixed(0)}%</span>
                                </div>
                            </td>
                            {!compact && <td className="px-4 py-3 text-xs text-gray-400">{p.assigned_doctor}</td>}
                            <td className="px-4 py-3">
                                <button onClick={() => navigate(`/patients/${p.patient_id}`)} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold transition-all hover:translate-x-1 inline-flex items-center gap-1 group-hover:drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
                                    View <span className="text-[10px]">→</span>
                                </button>
                            </td>
                            <td className="px-4 py-3">
                                <button 
                                    onClick={() => handleDelete(p.patient_id, p.name)}
                                    className="text-xs text-red-400 hover:text-red-300 font-bold transition-all hover:scale-110 inline-flex items-center gap-1 group-hover:drop-shadow-[0_0_8px_rgba(220,38,38,0.8)]"
                                    title="Delete patient"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
