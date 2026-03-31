/**
 * PatientTimeline — Horizontal stepper showing treatment progression.
 * Steps: Diagnosis → Pathology → Treatment 1 (Chemo) → Imaging → Treatment 2 (Targeted)
 * Colors progress blue → purple → green as steps advance.
 */

import { Check } from 'lucide-react'

const STEP_COLORS = [
    { completed: '#3b82f6', glow: 'rgba(59,130,246,0.5)' },   // blue
    { completed: '#6366f1', glow: 'rgba(99,102,241,0.5)' },   // indigo
    { completed: '#8b5cf6', glow: 'rgba(139,92,246,0.5)' },   // purple
    { completed: '#22c55e', glow: 'rgba(34,197,94,0.5)' },    // green
    { completed: '#10b981', glow: 'rgba(16,185,129,0.5)' },   // emerald
]

const LINE_GRADIENT = 'linear-gradient(90deg, #3b82f6, #6366f1, #8b5cf6, #22c55e, #10b981)'

export default function PatientTimeline({ patient }) {
    if (!patient) return null

    const timeline = patient.timeline || []
    const initials = patient.name
        ? patient.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        : '?'

    return (
        <div className="glass-card p-6 animate-fade-in">
            <h3 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.8)]"></span>
                Treatment Timeline
            </h3>

            <div className="flex items-start gap-6">
                {/* Left side — Patient avatar & info */}
                <div className="flex flex-col items-center shrink-0 pt-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                        {initials}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-white text-center max-w-[80px] truncate">
                        {patient.name}
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono">
                        {patient.admission_date}
                    </p>
                </div>

                {/* Right side — Stepper */}
                <div className="flex-1 overflow-x-auto">
                    <div className="flex items-start min-w-[520px]">
                        {timeline.map((step, i) => {
                            const isLast = i === timeline.length - 1
                            const color = STEP_COLORS[i] || STEP_COLORS[0]
                            const isCompleted = step.status === 'completed'
                            const isCurrent = step.status === 'current'
                            const isUpcoming = step.status === 'upcoming'

                            return (
                                <div key={i} className="flex items-start flex-1 min-w-0">
                                    {/* Step circle + label */}
                                    <div className="flex flex-col items-center">
                                        {/* Circle */}
                                        <div className="relative">
                                            {isCurrent && (
                                                <div
                                                    className="absolute -inset-2 rounded-full animate-timeline-pulse"
                                                    style={{
                                                        border: `2px solid ${color.completed}`,
                                                        opacity: 0.4,
                                                    }}
                                                />
                                            )}
                                            <div
                                                className={`
                                                    w-9 h-9 rounded-full flex items-center justify-center
                                                    transition-all duration-500 relative z-10
                                                    ${isCompleted
                                                        ? 'shadow-lg'
                                                        : isCurrent
                                                            ? 'shadow-lg'
                                                            : 'border-2 border-gray-700 bg-gray-900/50'
                                                    }
                                                `}
                                                style={
                                                    isCompleted
                                                        ? { backgroundColor: color.completed, boxShadow: `0 0 16px ${color.glow}` }
                                                        : isCurrent
                                                            ? { backgroundColor: 'transparent', border: `2.5px solid ${color.completed}`, boxShadow: `0 0 20px ${color.glow}` }
                                                            : {}
                                                }
                                            >
                                                {isCompleted && (
                                                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                                                )}
                                                {isCurrent && (
                                                    <div
                                                        className="w-3 h-3 rounded-full animate-timeline-dot"
                                                        style={{ backgroundColor: color.completed }}
                                                    />
                                                )}
                                                {isUpcoming && (
                                                    <div className="w-2.5 h-2.5 rounded-full bg-gray-700" />
                                                )}
                                            </div>
                                        </div>

                                        {/* Label */}
                                        <p className={`mt-3 text-[11px] font-semibold text-center leading-tight max-w-[90px] ${
                                            isCompleted ? 'text-white' : isCurrent ? 'text-white' : 'text-gray-600'
                                        }`}>
                                            {step.stage}
                                        </p>

                                        {/* Date */}
                                        <p className={`mt-1 text-[10px] font-mono ${
                                            isCompleted ? 'text-gray-400' : isCurrent ? 'text-gray-400' : 'text-gray-700'
                                        }`}>
                                            {step.date}
                                        </p>

                                        {/* Status badge */}
                                        {isCurrent && (
                                            <span className="mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
                                                style={{
                                                    backgroundColor: `${color.completed}20`,
                                                    color: color.completed,
                                                    border: `1px solid ${color.completed}40`,
                                                }}
                                            >
                                                In Progress
                                            </span>
                                        )}
                                    </div>

                                    {/* Connector line */}
                                    {!isLast && (
                                        <div className="flex-1 flex items-center pt-[18px] px-1">
                                            <div className="w-full h-[2px] rounded-full relative overflow-hidden">
                                                <div
                                                    className="absolute inset-0 rounded-full"
                                                    style={{
                                                        backgroundColor: isCompleted
                                                            ? color.completed
                                                            : 'rgba(55,65,81,0.5)',
                                                        boxShadow: isCompleted
                                                            ? `0 0 8px ${color.glow}`
                                                            : 'none',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}
