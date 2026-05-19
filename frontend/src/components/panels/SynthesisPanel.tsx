import { useState } from 'react'
import type { SynthesisData } from '../../types'

interface Props {
  data: SynthesisData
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

export default function SynthesisPanel({ data }: Props) {
  const [expanded, setExpanded] = useState(true)
  const conf = data.confidence ?? 0

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        Supervisor Synthesis
      </h2>
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
        <button
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-800/50 transition-colors"
          onClick={() => setExpanded((v) => !v)}
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🧠</span>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-100">Unified Hypothesis</p>
              <p className="text-xs text-slate-500">Cross-source synthesis</p>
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
          <div
            className={`h-full rounded-full ${confidenceColor(conf)}`}
            style={{ width: `${conf * 100}%` }}
          />
        </div>

        {expanded && (
          <div className="px-6 py-5 space-y-5">
            <div className="bg-slate-800/60 rounded-lg p-4 border-l-2 border-cyan-500">
              <p className="text-slate-200 leading-relaxed">{data.unified_hypothesis}</p>
            </div>

            {data.merged_mechanism && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Merged Mechanism</p>
                <p className="text-slate-400 text-sm leading-relaxed">{data.merged_mechanism}</p>
              </div>
            )}

            {data.recommended_focus && (
              <div>
                <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Recommended Focus</p>
                <p className="text-slate-300 text-sm leading-relaxed font-medium">{data.recommended_focus}</p>
              </div>
            )}

            {data.key_tensions && data.key_tensions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">Key Tensions</p>
                <div className="space-y-2">
                  {data.key_tensions.map((t, i) => (
                    <div key={i} className="flex gap-2 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
                      <span className="text-red-400 flex-shrink-0 text-sm">⚠</span>
                      <p className="text-slate-400 text-sm">{t}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.prior_art_flags && data.prior_art_flags.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Prior Art Flags</p>
                <div className="flex flex-wrap gap-2">
                  {data.prior_art_flags.map((f, i) => (
                    <span key={i} className="px-2 py-1 bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs rounded-full">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {data.top_sources && data.top_sources.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Top Sources ({data.top_sources.length})
                </p>
                <div className="space-y-1">
                  {data.top_sources.slice(0, 4).map((s, i) => (
                    <div key={i} className="text-xs text-slate-500">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors">
                          {s.title || s.url}
                        </a>
                      ) : (
                        <span>{s.title}</span>
                      )}
                    </div>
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
