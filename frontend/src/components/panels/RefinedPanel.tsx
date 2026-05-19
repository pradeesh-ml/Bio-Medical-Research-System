import { useState } from 'react'
import type { RefinedHypothesisData } from '../../types'

interface Props {
  data: RefinedHypothesisData
}

const confidenceColor = (c: number) => {
  if (c >= 0.7) return 'bg-green-500'
  if (c >= 0.4) return 'bg-yellow-500'
  return 'bg-red-500'
}

const confidenceTextColor = (c: number) => {
  if (c >= 0.7) return 'text-green-400'
  if (c >= 0.4) return 'text-yellow-400'
  return 'text-red-400'
}

export default function RefinedPanel({ data }: Props) {
  const [expanded, setExpanded] = useState(true)
  const conf = data.confidence ?? 0

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        Refined Hypothesis
      </h2>
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
        <button
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-800/50 transition-colors"
          onClick={() => setExpanded((v) => !v)}
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🔭</span>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-100">Senior Researcher Analysis</p>
              <p className="text-xs text-slate-500">{data.refined_target || 'Target refinement'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-bold ${confidenceTextColor(conf)}`}>
              {Math.round(conf * 100)}%
            </span>
            <span className="text-slate-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </button>

        <div className="h-1 bg-slate-800 mx-6 rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${confidenceColor(conf)}`} style={{ width: `${conf * 100}%` }} />
        </div>

        {expanded && (
          <div className="px-6 py-5 space-y-5">
            <div className="bg-slate-800/60 rounded-lg p-4 border-l-2 border-cyan-500">
              <p className="text-slate-200 leading-relaxed">{data.unified_hypothesis}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.refined_target && (
                <div className="bg-slate-800 rounded-lg p-4">
                  <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">Refined Target</p>
                  <p className="text-slate-300 text-sm font-medium">{data.refined_target}</p>
                </div>
              )}
              {data.patient_population && (
                <div className="bg-slate-800 rounded-lg p-4">
                  <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">Patient Population</p>
                  <p className="text-slate-300 text-sm">{data.patient_population}</p>
                </div>
              )}
            </div>

            {data.refined_mechanism && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Refined Mechanism</p>
                <p className="text-slate-400 text-sm leading-relaxed">{data.refined_mechanism}</p>
              </div>
            )}

            {data.biomarkers && data.biomarkers.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Biomarkers</p>
                <div className="flex flex-wrap gap-2">
                  {data.biomarkers.map((b, i) => (
                    <span key={i} className="px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs rounded-full">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {data.dose_rationale && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Dose Rationale</p>
                <p className="text-slate-400 text-sm leading-relaxed">{data.dose_rationale}</p>
              </div>
            )}

            {data.primary_failure_mode && (
              <div>
                <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">Primary Failure Mode</p>
                <div className="flex gap-2 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
                  <span className="text-red-400 flex-shrink-0">⚠</span>
                  <p className="text-slate-400 text-sm">{data.primary_failure_mode}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
