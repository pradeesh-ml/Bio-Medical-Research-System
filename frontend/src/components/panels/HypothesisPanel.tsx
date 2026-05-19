import { useState } from 'react'
import type { HypothesisData } from '../../types'

interface Props {
  junior1?: HypothesisData
  junior2?: HypothesisData
  junior3?: HypothesisData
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

const AGENT_LABELS: Record<string, { label: string; icon: string; domain: string }> = {
  junior_1: { label: 'PubMed / NCBI', icon: '🔬', domain: 'Literature' },
  junior_2: { label: 'ClinicalTrials.gov', icon: '🏥', domain: 'Clinical' },
  junior_3: { label: 'Preprints & Regulatory', icon: '🌐', domain: 'Nature / WHO / FDA' },
}

function HypothesisCard({ data, agentId }: { data: HypothesisData; agentId: string }) {
  const [expanded, setExpanded] = useState(true)
  const meta = AGENT_LABELS[agentId] ?? { label: agentId, icon: '🤖', domain: '' }
  const conf = data.confidence ?? 0

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/50 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <span className="text-xl">{meta.icon}</span>
          <div className="text-left">
            <p className="text-sm font-semibold text-slate-100">{meta.label}</p>
            <p className="text-xs text-slate-500">{meta.domain}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-bold ${confidenceTextColor(conf)}`}>
            {Math.round(conf * 100)}%
          </span>
          <span className="text-slate-500 text-xs">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {}
      <div className="h-1 bg-slate-800 mx-5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${confidenceColor(conf)}`}
          style={{ width: `${conf * 100}%` }}
        />
      </div>

      {expanded && (
        <div className="px-5 py-4 space-y-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">Hypothesis</p>
            <p className="text-slate-300 text-sm leading-relaxed">{data.hypothesis}</p>
          </div>

          {data.mechanism && (
            <div>
              <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">Mechanism</p>
              <p className="text-slate-400 text-sm leading-relaxed">{data.mechanism}</p>
            </div>
          )}

          {data.evidence_summary && (
            <div>
              <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">Evidence Summary</p>
              <p className="text-slate-400 text-sm leading-relaxed">{data.evidence_summary}</p>
            </div>
          )}

          {data.sources && data.sources.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Sources ({data.sources.length})
              </p>
              <div className="space-y-1">
                {data.sources.slice(0, 3).map((s, i) => (
                  <div key={i} className="text-xs text-slate-500">
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400 transition-colors truncate block">
                        {s.title || s.url}
                      </a>
                    ) : (
                      <span>{s.title}</span>
                    )}
                  </div>
                ))}
                {data.sources.length > 3 && (
                  <p className="text-xs text-slate-600">+{data.sources.length - 3} more</p>
                )}
              </div>
            </div>
          )}

          {data.knowledge_gaps && data.knowledge_gaps.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-yellow-500 uppercase tracking-wider mb-1">Knowledge Gaps</p>
              <ul className="space-y-0.5">
                {data.knowledge_gaps.map((g, i) => (
                  <li key={i} className="text-xs text-slate-500 flex gap-1.5">
                    <span className="text-yellow-600 flex-shrink-0">•</span>
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function HypothesisPanel({ junior1, junior2, junior3 }: Props) {
  const cards = [
    { id: 'junior_1', data: junior1 },
    { id: 'junior_2', data: junior2 },
    { id: 'junior_3', data: junior3 },
  ].filter((c) => c.data !== undefined)

  if (cards.length === 0) return null

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        Junior Researcher Findings
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {cards.map(({ id, data }) => (
          <HypothesisCard key={id} data={data!} agentId={id} />
        ))}
      </div>
    </section>
  )
}
