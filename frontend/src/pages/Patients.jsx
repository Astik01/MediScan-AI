import { useState, useEffect } from 'react'
import { Search, Filter, Download, Plus, UserPlus } from 'lucide-react'
import API from '../api/client'
import PatientTable from '../components/PatientTable'

export default function Patients() {
    const [patients, setPatients] = useState([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const [cancerType, setCancerType] = useState('')
    const [stage, setStage] = useState('')
    const [riskLevel, setRiskLevel] = useState('')
    const [sortBy, setSortBy] = useState('')
    const [sortOrder, setSortOrder] = useState('asc')
    const [showAddForm, setShowAddForm] = useState(false)
    const [newPatient, setNewPatient] = useState({
        patient_id: '',
        name: '',
        age: '',
        gender: '',
        ward: '',
        assigned_doctor: '',
        admission_date: '',
        cancer_type: '',
        cancer_stage: '',
        risk_level: '',
        ai_confidence: '',
        scan_date: ''
    })
    const limit = 20

    useEffect(() => {
        const params = new URLSearchParams({ page, limit })
        if (search) params.append('search', search)
        if (cancerType) params.append('cancer_type', cancerType)
        if (stage) params.append('stage', stage)
        if (riskLevel) params.append('risk_level', riskLevel)
        if (sortBy) { params.append('sort_by', sortBy); params.append('sort_order', sortOrder) }
        API.get(`/patients?${params}`).then(r => { setPatients(r.data.patients); setTotal(r.data.total) })
    }, [page, search, cancerType, stage, riskLevel, sortBy, sortOrder])

    const totalPages = Math.ceil(total / limit)

    const exportCSV = () => {
        const headers = ['patient_id', 'name', 'age', 'gender', 'cancer_type', 'cancer_stage', 'risk_level', 'ai_confidence', 'assigned_doctor']
        const csv = [headers.join(','), ...patients.map(p => headers.map(h => p[h]).join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = 'patients.csv'; a.click()
    }

    const handleAddPatient = async (e) => {
        e.preventDefault()
        try {
            const patientData = {
                ...newPatient,
                age: parseInt(newPatient.age),
                ai_confidence: parseFloat(newPatient.ai_confidence),
                doctor_override: 0
            }
            await API.post('/patients', patientData)
            setShowAddForm(false)
            setNewPatient({
                patient_id: '',
                name: '',
                age: '',
                gender: '',
                ward: '',
                assigned_doctor: '',
                admission_date: '',
                cancer_type: '',
                cancer_stage: '',
                risk_level: '',
                ai_confidence: '',
                scan_date: ''
            })
            // Refresh patient list
            const params = new URLSearchParams({ page, limit })
            if (search) params.append('search', search)
            if (cancerType) params.append('cancer_type', cancerType)
            if (stage) params.append('stage', stage)
            if (riskLevel) params.append('risk_level', riskLevel)
            if (sortBy) { params.append('sort_by', sortBy); params.append('sort_order', sortOrder) }
            API.get(`/patients?${params}`).then(r => { setPatients(r.data.patients); setTotal(r.data.total) })
        } catch (error) {
            console.error('Error adding patient:', error)
            alert('Error adding patient. Please check all fields and try again.')
        }
    }

    const handleSearch = () => {
        setPage(1)
        const params = new URLSearchParams({ page: 1, limit })
        if (search) params.append('search', search)
        if (cancerType) params.append('cancer_type', cancerType)
        if (stage) params.append('stage', stage)
        if (riskLevel) params.append('risk_level', riskLevel)
        if (sortBy) { params.append('sort_by', sortBy); params.append('sort_order', sortOrder) }
        API.get(`/patients?${params}`).then(r => { setPatients(r.data.patients); setTotal(r.data.total) })
    }

    const handlePatientDelete = (deletedPatientId) => {
        // Refresh patient list after deletion
        const params = new URLSearchParams({ page, limit })
        if (search) params.append('search', search)
        if (cancerType) params.append('cancer_type', cancerType)
        if (stage) params.append('stage', stage)
        if (riskLevel) params.append('risk_level', riskLevel)
        if (sortBy) { params.append('sort_by', sortBy); params.append('sort_order', sortOrder) }
        API.get(`/patients?${params}`).then(r => { setPatients(r.data.patients); setTotal(r.data.total) })
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Patient Registry</h1>
                    <p className="text-sm text-gray-400 mt-1">{total} patients found</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowAddForm(true)} className="btn-primary flex items-center gap-2 text-sm">
                        <UserPlus className="w-4 h-4" /> Add New Patient
                    </button>
                    <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 text-sm">
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-5">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                    <div className="relative lg:col-span-2">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by ID or name..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
                            className="input-field w-full pl-9 text-sm" />
                        <button onClick={handleSearch} className="absolute right-2 top-1.5 px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs rounded-md transition-colors">
                            Search
                        </button>
                    </div>
                    <select value={cancerType} onChange={e => { setCancerType(e.target.value); setPage(1) }} className="input-field text-sm">
                        <option value="">All Cancer Types</option>
                        {['Lung', 'Breast', 'Colon', 'Prostate', 'Liver'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={stage} onChange={e => { setStage(e.target.value); setPage(1) }} className="input-field text-sm">
                        <option value="">All Stages</option>
                        {['Stage I', 'Stage II', 'Stage III', 'Stage IV'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select value={riskLevel} onChange={e => { setRiskLevel(e.target.value); setPage(1) }} className="input-field text-sm">
                        <option value="">All Risk Levels</option>
                        {['Low', 'Moderate', 'High', 'Critical'].map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <select value={`${sortBy}-${sortOrder}`} onChange={e => { const [s, o] = e.target.value.split('-'); setSortBy(s); setSortOrder(o); setPage(1) }} className="input-field text-sm">
                        <option value="-asc">Sort by...</option>
                        <option value="age-asc">Age ↑</option>
                        <option value="age-desc">Age ↓</option>
                        <option value="ai_confidence-desc">Confidence ↓</option>
                        <option value="ai_confidence-asc">Confidence ↑</option>
                        <option value="admission_date-desc">Newest First</option>
                        <option value="admission_date-asc">Oldest First</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <PatientTable patients={patients} onDelete={handlePatientDelete} />
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary text-sm disabled:opacity-30">← Prev</button>
                    <span className="text-sm text-gray-400 font-mono">Page {page} of {totalPages}</span>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary text-sm disabled:opacity-30">Next →</button>
                </div>
            )}

            {/* Add Patient Modal */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="glass-card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <UserPlus className="w-5 h-5" />
                                Add New Patient
                            </h2>
                            <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-white">
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleAddPatient} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Patient ID *</label>
                                    <input type="text" required value={newPatient.patient_id} 
                                        onChange={e => setNewPatient({...newPatient, patient_id: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., P001237" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Full Name *</label>
                                    <input type="text" required value={newPatient.name}
                                        onChange={e => setNewPatient({...newPatient, name: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Age *</label>
                                    <input type="number" required min="0" max="120" value={newPatient.age}
                                        onChange={e => setNewPatient({...newPatient, age: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., 65" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Gender *</label>
                                    <select required value={newPatient.gender}
                                        onChange={e => setNewPatient({...newPatient, gender: e.target.value})}
                                        className="input-field w-full text-sm">
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Ward *</label>
                                    <input type="text" required value={newPatient.ward}
                                        onChange={e => setNewPatient({...newPatient, ward: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., Oncology Ward A" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Assigned Doctor *</label>
                                    <input type="text" required value={newPatient.assigned_doctor}
                                        onChange={e => setNewPatient({...newPatient, assigned_doctor: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., Dr. Smith" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Admission Date *</label>
                                    <input type="date" required value={newPatient.admission_date}
                                        onChange={e => setNewPatient({...newPatient, admission_date: e.target.value, scan_date: e.target.value})}
                                        className="input-field w-full text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Cancer Type *</label>
                                    <select required value={newPatient.cancer_type}
                                        onChange={e => setNewPatient({...newPatient, cancer_type: e.target.value})}
                                        className="input-field w-full text-sm">
                                        <option value="">Select Cancer Type</option>
                                        <option value="Lung">Lung</option>
                                        <option value="Breast">Breast</option>
                                        <option value="Colon">Colon</option>
                                        <option value="Prostate">Prostate</option>
                                        <option value="Liver">Liver</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Cancer Stage *</label>
                                    <select required value={newPatient.cancer_stage}
                                        onChange={e => setNewPatient({...newPatient, cancer_stage: e.target.value})}
                                        className="input-field w-full text-sm">
                                        <option value="">Select Stage</option>
                                        <option value="Stage I">Stage I</option>
                                        <option value="Stage II">Stage II</option>
                                        <option value="Stage III">Stage III</option>
                                        <option value="Stage IV">Stage IV</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Risk Level *</label>
                                    <select required value={newPatient.risk_level}
                                        onChange={e => setNewPatient({...newPatient, risk_level: e.target.value})}
                                        className="input-field w-full text-sm">
                                        <option value="">Select Risk Level</option>
                                        <option value="Low">Low</option>
                                        <option value="Moderate">Moderate</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">AI Confidence (0-1) *</label>
                                    <input type="number" required min="0" max="1" step="0.01" value={newPatient.ai_confidence}
                                        onChange={e => setNewPatient({...newPatient, ai_confidence: e.target.value})}
                                        className="input-field w-full text-sm" placeholder="e.g., 0.87" />
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-700">
                                <button type="button" onClick={() => setShowAddForm(false)} 
                                    className="btn-secondary text-sm">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary text-sm">
                                    Add Patient
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
