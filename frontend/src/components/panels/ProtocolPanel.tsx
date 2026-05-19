import { useState } from 'react'
import type { ProtocolData, ExperimentStep } from '../../types'

interface Props {
  data: ProtocolData
}

const PHASE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  Preparation:   { bg: 'bg-violet-500/10', border: 'border-violet-500/30', text: 'text-violet-400', dot: 'bg-violet-400' },
  Screening:     { bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   text: 'text-blue-400',   dot: 'bg-blue-400' },
  Baseline:      { bg: 'bg-sky-500/10',    border: 'border-sky-500/30',    text: 'text-sky-400',    dot: 'bg-sky-400' },
  Randomization: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', text: 'text-indigo-400', dot: 'bg-indigo-400' },
  Treatment:     { bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30',   text: 'text-cyan-400',   dot: 'bg-cyan-400' },
  Monitoring:    { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', dot: 'bg-orange-400' },
  Assessment:    { bg: 'bg-teal-500/10',   border: 'border-teal-500/30',   text: 'text-teal-400',   dot: 'bg-teal-400' },
  Analysis:      { bg: 'bg-green-500/10',  border: 'border-green-500/30',  text: 'text-green-400',  dot: 'bg-green-400' },
  Reporting:     { bg: 'bg-slate-500/10',  border: 'border-slate-500/30',  text: 'text-slate-400',  dot: 'bg-slate-400' },
}

function phaseStyle(phase: string) {
  return PHASE_COLORS[phase] ?? { bg: 'bg-slate-700/40', border: 'border-slate-600', text: 'text-slate-400', dot: 'bg-slate-400' }
}

function StepCard({ step, isLast }: { step: ExperimentStep; isLast: boolean }) {
  const [open, setOpen] = useState(false)
  const style = phaseStyle(step.phase)
  return (
    <div className="relative flex gap-4">
      {}
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${style.dot} bg-opacity-80`}>
          {step.step_number}
        </div>
        {!isLast && <div className="w-px flex-1 bg-slate-700 mt-1 mb-1" />}
      </div>

      {}
      <div className={`flex-1 mb-4 rounded-xl border ${style.border} ${style.bg} overflow-hidden`}>
        <button
          className="w-full flex items-start justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors"
          onClick={() => setOpen(v => !v)}
        >
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className={`text-xs font-semibold uppercase tracking-wider ${style.text}`}>{step.phase}</span>
              {step.duration && (
                <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">{step.duration}</span>
              )}
              {step.responsible_party && (
                <span className="text-xs text-slate-500">{step.responsible_party}</span>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-100">{step.title}</p>
          </div>
          <span className="text-slate-500 text-xs ml-3 mt-1 flex-shrink-0">{open ? '▲' : '▼'}</span>
        </button>

        {open && (
          <div className="px-4 pb-4 space-y-3 border-t border-slate-700/50 pt-3">
            <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>

            {step.materials && step.materials.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Materials / Equipment</p>
                <div className="flex flex-wrap gap-1.5">
                  {step.materials.map((m, i) => (
                    <span key={i} className="text-xs bg-slate-800 border border-slate-700 text-slate-400 px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              </div>
            )}

            {step.expected_output && (
              <div className="bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Expected Output</p>
                <p className="text-xs text-slate-400">{step.expected_output}</p>
              </div>
            )}

            {step.success_criteria && (
              <div className="bg-green-900/20 border border-green-700/30 rounded-lg px-3 py-2">
                <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-1">Success Criteria</p>
                <p className="text-xs text-green-300">{step.success_criteria}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ProtocolPanel({ data }: Props) {
  const [expanded, setExpanded] = useState(true)
  const [cohortExpanded, setCohortExpanded] = useState(false)

  const formatCost = (cost: number | string | null | undefined) => {
    if (cost == null) return 'N/A'
    const num = typeof cost === 'string' ? parseFloat(cost) : cost
    if (isNaN(num)) return String(cost)
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num)
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        Experimental Protocol
      </h2>
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
        <button
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-800/50 transition-colors"
          onClick={() => setExpanded((v) => !v)}
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">📋</span>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-100">{data.study_type || 'Study Protocol'}</p>
              <p className="text-xs text-slate-500">{data.indication || data.target}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {data.timeline_weeks != null && (
              <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">
                {data.timeline_weeks} weeks
              </span>
            )}
            <span className="text-slate-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </button>

        {expanded && (
          <div className="px-6 py-5 space-y-5">
            {}
            <div className="flex flex-wrap gap-3">
              {data.study_type && (
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm rounded-full font-medium">
                  {data.study_type}
                </span>
              )}
              {data.target && (
                <span className="px-3 py-1 bg-slate-800 border border-slate-600 text-slate-300 text-sm rounded-full">
                  Target: {data.target}
                </span>
              )}
            </div>

            {}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-800 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">Cohort Size</p>
                <p className="text-slate-100 font-semibold text-lg">{data.cohort?.size ?? 'N/A'}</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">Timeline</p>
                <p className="text-slate-100 font-semibold text-lg">{data.timeline_weeks ?? 'N/A'}<span className="text-xs text-slate-500 ml-1">wks</span></p>
              </div>
              <div className="bg-slate-800 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">Est. Cost</p>
                <p className="text-slate-100 font-semibold text-sm">{formatCost(data.estimated_cost_inr)}</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-3 text-center">
                <p className="text-xs text-slate-500 mb-1">Control</p>
                <p className="text-slate-100 font-semibold text-sm truncate" title={data.control_condition}>{data.control_condition || 'N/A'}</p>
              </div>
            </div>

            {}
            {data.dosing && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Dosing Regimen</p>
                <div className="bg-slate-800 rounded-lg p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                  {data.dosing.compound && (
                    <div>
                      <p className="text-xs text-slate-500">Compound</p>
                      <p className="text-slate-300 text-sm font-medium">{data.dosing.compound}</p>
                    </div>
                  )}
                  {data.dosing.dose && (
                    <div>
                      <p className="text-xs text-slate-500">Dose</p>
                      <p className="text-slate-300 text-sm font-medium">{data.dosing.dose}</p>
                    </div>
                  )}
                  {data.dosing.route && (
                    <div>
                      <p className="text-xs text-slate-500">Route</p>
                      <p className="text-slate-300 text-sm font-medium">{data.dosing.route}</p>
                    </div>
                  )}
                  {data.dosing.frequency && (
                    <div>
                      <p className="text-xs text-slate-500">Frequency</p>
                      <p className="text-slate-300 text-sm font-medium">{data.dosing.frequency}</p>
                    </div>
                  )}
                  {data.dosing.duration && (
                    <div>
                      <p className="text-xs text-slate-500">Duration</p>
                      <p className="text-slate-300 text-sm font-medium">{data.dosing.duration}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {}
            {data.mechanism_of_action && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Mechanism of Action</p>
                <p className="text-slate-400 text-sm leading-relaxed">{data.mechanism_of_action}</p>
              </div>
            )}

            {}
            {data.primary_endpoint && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Primary Endpoint</p>
                <div className="bg-slate-800/60 border border-cyan-500/20 rounded-lg px-4 py-3">
                  <p className="text-slate-300 text-sm">{data.primary_endpoint}</p>
                </div>
              </div>
            )}

            {}
            {data.secondary_endpoints && data.secondary_endpoints.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Secondary Endpoints ({data.secondary_endpoints.length})
                </p>
                <ul className="space-y-1">
                  {data.secondary_endpoints.map((ep, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-400">
                      <span className="text-cyan-600 flex-shrink-0">•</span>
                      <span>{ep}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {}
            {data.cohort && (
              <div>
                <button
                  className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 hover:text-slate-200 transition-colors"
                  onClick={() => setCohortExpanded((v) => !v)}
                >
                  <span>Cohort Criteria</span>
                  <span>{cohortExpanded ? '▲' : '▼'}</span>
                </button>
                {cohortExpanded && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.cohort.inclusion && data.cohort.inclusion.length > 0 && (
                      <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-3">
                        <p className="text-xs font-semibold text-green-400 mb-2">Inclusion Criteria</p>
                        <ul className="space-y-1">
                          {data.cohort.inclusion.map((c, i) => (
                            <li key={i} className="flex gap-1.5 text-xs text-slate-400">
                              <span className="text-green-500 flex-shrink-0">+</span>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {data.cohort.exclusion && data.cohort.exclusion.length > 0 && (
                      <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3">
                        <p className="text-xs font-semibold text-red-400 mb-2">Exclusion Criteria</p>
                        <ul className="space-y-1">
                          {data.cohort.exclusion.map((c, i) => (
                            <li key={i} className="flex gap-1.5 text-xs text-slate-400">
                              <span className="text-red-500 flex-shrink-0">−</span>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {}
            {data.safety_considerations && data.safety_considerations.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Safety Considerations</p>
                <ul className="space-y-1">
                  {data.safety_considerations.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-400">
                      <span className="text-orange-500 flex-shrink-0">⚠</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {}
            {data.experiment_steps && data.experiment_steps.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-4">
                  Step-by-Step Procedure ({data.experiment_steps.length} steps)
                </p>
                <div>
                  {data.experiment_steps.map((step, i) => (
                    <StepCard
                      key={step.step_number}
                      step={step}
                      isLast={i === data.experiment_steps.length - 1}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
