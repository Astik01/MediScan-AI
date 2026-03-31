import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, MapPin, Stethoscope, User, AlertCircle } from 'lucide-react'
import API from '../api/client'
import RiskBadge from '../components/RiskBadge'
import ShapChart from '../components/ShapChart'
import ConfidenceGauge from '../components/ConfidenceGauge'
import PatientTimeline from '../components/PatientTimeline'
import toast from 'react-hot-toast'

export default function PatientProfile() {
    const { patientId } = useParams()
    const navigate = useNavigate()
    const [patient, setPatient] = useState(null)
    const [shapData, setShapData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        API.get(`/patients/${patientId}`).then(r => {
            setPatient(r.data)
            // Run prediction to get SHAP explanation
            const body = {
                age: r.data.age, gender: r.data.gender, cancer_type: r.data.cancer_type,
                bmi: r.data.bmi, smoking_history: r.data.smoking_history, family_history: r.data.family_history,
                comorbidities_count: r.data.comorbidities_count, lymph_node_involvement: r.data.lymph_node_involvement,
                metastasis_present: r.data.metastasis_present, biomarker_cea: r.data.biomarker_cea,
                biomarker_ca125: r.data.biomarker_ca125, biomarker_psa: r.data.biomarker_psa,
                dicom_slice_thickness: r.data.dicom_slice_thickness, dicom_pixel_spacing: r.data.dicom_pixel_spacing,
                dicom_kvp: r.data.dicom_kvp, dicom_exposure_time: r.data.dicom_exposure_time,
                radiomic_tumor_size_cm: r.data.radiomic_tumor_size_cm, radiomic_sphericity: r.data.radiomic_sphericity,
                radiomic_surface_area_cm2: r.data.radiomic_surface_area_cm2, radiomic_compactness: r.data.radiomic_compactness,
                radiomic_elongation: r.data.radiomic_elongation, radiomic_edge_irregularity: r.data.radiomic_edge_irregularity,
                radiomic_texture_entropy: r.data.radiomic_texture_entropy, radiomic_texture_contrast: r.data.radiomic_texture_contrast,
                radiomic_texture_homogeneity: r.data.radiomic_texture_homogeneity, radiomic_texture_correlation: r.data.radiomic_texture_correlation,
                radiomic_mean_intensity: r.data.radiomic_mean_intensity, radiomic_intensity_variance: r.data.radiomic_intensity_variance,
                radiomic_density_score: r.data.radiomic_density_score, radiomic_necrosis_ratio: r.data.radiomic_necrosis_ratio,
                radiomic_vascular_invasion: r.data.radiomic_vascular_invasion, radiomic_enhancement_ratio: r.data.radiomic_enhancement_ratio,
                prior_treatment: r.data.prior_treatment,
            }
            return API.post('/predict', body)
        }).then(r => setShapData(r.data)).catch(() => { }).finally(() => setLoading(false))
    }, [patientId])

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin"></div></div>
    if (!patient) return <p className="text-gray-400">Patient not found</p>

    const stageColor = { 'Stage I': 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]', 'Stage II': 'bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]', 'Stage III': 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]', 'Stage IV': 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' }

    const RadiomicBar = ({ label, value, max = 1 }) => (
        <div className="flex items-center gap-2 text-xs">
            <span className="w-28 text-gray-400 truncate">{label}</span>
            <div className="flex-1 h-1.5 bg-navy-950 rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]" style={{ width: `${(value / max) * 100}%` }}></div>
            </div>
            <span className="font-mono text-gray-500 w-10 text-right">{typeof value === 'number' ? value.toFixed(2) : value}</span>
        </div>
    )

    return (
        <div className="space-y-6 animate-fade-in">
            <button onClick={() => navigate('/patients')} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Patients
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT — Patient Info */}
                <div className="glass-card p-6 space-y-5">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-emerald-600 flex items-center justify-center text-xl font-bold text-navy-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                            {patient.name.split(' ').pop().charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">{patient.name}</h2>
                            <p className="text-xs font-mono text-cyan-400">{patient.patient_id}</p>
                        </div>
                    </div>

                    <div className="space-y-3 text-sm">
                        {[
                            { icon: User, label: 'Age / Gender', value: `${patient.age} / ${patient.gender}` },
                            { icon: MapPin, label: 'Ward', value: patient.ward },
                            { icon: Stethoscope, label: 'Doctor', value: patient.assigned_doctor },
                            { icon: Calendar, label: 'Admitted', value: patient.admission_date },
                            { icon: Calendar, label: 'Scan Date', value: patient.scan_date },
                        ].map(({ icon: Icon, label, value }) => (
                            <div key={label} className="flex items-center gap-3 text-gray-300">
                                <Icon className="w-4 h-4 text-gray-500 shrink-0" />
                                <span className="text-gray-500 w-24">{label}</span>
                                <span className="font-medium">{value}</span>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-border pt-4 space-y-2 text-sm">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Clinical</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <span className="text-gray-400">BMI</span><span className="font-mono">{patient.bmi}</span>
                            <span className="text-gray-400">Prior Treatment</span><span>{patient.prior_treatment}</span>
                            <span className="text-gray-400">Family History</span><span>{patient.family_history ? '✓ Yes' : '✗ No'}</span>
                            <span className="text-gray-400">Smoking</span><span>{patient.smoking_history ? '✓ Yes' : '✗ No'}</span>
                            <span className="text-gray-400">Comorbidities</span><span>{patient.comorbidities_count}</span>
                        </div>
                    </div>
                </div>

                {/* CENTER — AI Diagnosis */}
                <div className="space-y-5">
                    <div className="glass-card p-6 text-center">
                        <p className="text-sm text-gray-400 mb-2">AI Diagnosis</p>
                        <div className="mb-3">
                            <span className="text-2xl font-bold text-white">{patient.cancer_type}</span>
                            <div className={`inline-block ml-3 px-3 py-1 rounded-lg text-sm font-bold text-white ${stageColor[patient.cancer_stage] || 'bg-gray-600'}`}>
                                {patient.cancer_stage}
                            </div>
                        </div>
                        <RiskBadge level={patient.risk_level} />
                        <div className="mt-4">
                            <ConfidenceGauge value={patient.ai_confidence} />
                        </div>

                        {/* Stage probabilities */}
                        {shapData && (
                            <div className="mt-4 space-y-2">
                                <p className="text-xs text-gray-500 font-semibold">Stage Probabilities</p>
                                {Object.entries(shapData.probabilities).map(([stage, prob]) => (
                                    <div key={stage} className="flex items-center gap-2 text-xs">
                                        <span className="w-16 text-gray-400">{stage}</span>
                                        <div className="flex-1 h-2 bg-navy-950 rounded-full overflow-hidden shadow-inner">
                                            <div className="h-full rounded-full transition-all duration-700" style={{
                                                width: `${prob * 100}%`,
                                                backgroundColor: STAGE_COLORS[stage] || '#666',
                                                boxShadow: `0 0 10px ${STAGE_COLORS[stage] || '#666'}80`
                                            }}></div>
                                        </div>
                                        <span className="font-mono text-gray-400 w-12 text-right">{(prob * 100).toFixed(1)}%</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {patient.doctor_override === 1 && (
                            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-400 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                Doctor disagreed with AI prediction
                            </div>
                        )}
                    </div>

                    {/* SHAP Chart */}
                    {shapData && <ShapChart explanations={shapData.shap_explanation} />}
                </div>

                {/* RIGHT — Clinical Data */}
                <div className="space-y-5">
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-semibold text-gray-300 mb-4">📡 DICOM Metadata</h3>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <span className="text-gray-400">Modality</span><span className="font-mono">{patient.dicom_modality}</span>
                            <span className="text-gray-400">Body Part</span><span>{patient.dicom_body_part}</span>
                            <span className="text-gray-400">Slice Thickness</span><span className="font-mono">{patient.dicom_slice_thickness} mm</span>
                            <span className="text-gray-400">Pixel Spacing</span><span className="font-mono">{patient.dicom_pixel_spacing} mm</span>
                            <span className="text-gray-400">kVp</span><span className="font-mono">{patient.dicom_kvp}</span>
                            <span className="text-gray-400">Exposure</span><span className="font-mono">{patient.dicom_exposure_time} ms</span>
                        </div>
                    </div>

                    <div className="glass-card p-5">
                        <h3 className="text-sm font-semibold text-gray-300 mb-4">🧬 Biomarkers</h3>
                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between"><span className="text-gray-400">CEA</span><span className="font-mono">{patient.biomarker_cea} <span className="text-gray-600">ng/mL</span></span></div>
                            <div className="flex justify-between"><span className="text-gray-400">CA-125</span><span className="font-mono">{patient.biomarker_ca125} <span className="text-gray-600">U/mL</span></span></div>
                            <div className="flex justify-between"><span className="text-gray-400">PSA</span><span className="font-mono">{patient.biomarker_psa} <span className="text-gray-600">ng/mL</span></span></div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-border space-y-2 text-xs">
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${patient.lymph_node_involvement ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
                                <span className="text-gray-400">Lymph Node</span>
                                <span className="ml-auto font-semibold">{patient.lymph_node_involvement ? 'Involved' : 'Clear'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${patient.metastasis_present ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
                                <span className="text-gray-400">Metastasis</span>
                                <span className="ml-auto font-semibold">{patient.metastasis_present ? 'Present' : 'None'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-5">
                        <h3 className="text-sm font-semibold text-gray-300 mb-3">🔬 Radiomic Features</h3>
                        <div className="space-y-2">
                            <RadiomicBar label="Tumor Size" value={patient.radiomic_tumor_size_cm} max={7} />
                            <RadiomicBar label="Sphericity" value={patient.radiomic_sphericity} />
                            <RadiomicBar label="Edge Irreg." value={patient.radiomic_edge_irregularity} />
                            <RadiomicBar label="Density" value={patient.radiomic_density_score} />
                            <RadiomicBar label="Necrosis" value={patient.radiomic_necrosis_ratio} max={0.5} />
                            <RadiomicBar label="Compactness" value={patient.radiomic_compactness} />
                            <RadiomicBar label="Enhancement" value={patient.radiomic_enhancement_ratio} max={2.5} />
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══ Patient Timeline ═══ */}
            <PatientTimeline patient={patient} />
        </div>
    )
}

const STAGE_COLORS = { 'Stage I': '#10b981', 'Stage II': '#0ea5e9', 'Stage III': '#f59e0b', 'Stage IV': '#f43f5e' }
