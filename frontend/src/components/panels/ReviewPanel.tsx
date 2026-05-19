import { useState } from 'react'
import type { ReviewData, ReviewRound } from '../../types'

interface Props {
  peerReview?: ReviewData
  safetyReview?: ReviewData
  reviewRounds?: ReviewRound[]
  revisionCount?: number
}

const decisionBadge = (decision: string, severity?: string | null) => {
  const sev = (severity ?? decision ?? '').toUpperCase()
  if (sev === 'APPROVE' || sev === 'APPROVED') {
    return 'bg-green-500/20 text-green-400 border-green-500/40'
  }
  if (sev === 'CRITICAL') {
    return 'bg-red-500/20 text-red-400 border-red-500/40'
  }
  if (sev === 'MAJOR') {
    return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  }
  if (sev === 'MINOR') {
    return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
  }
  return 'bg-slate-800 text-slate-400 border-slate-600'
}

const severityColor = (sev: string) => {
  const s = sev.toUpperCase()
  if (s === 'APPROVE' || s === 'APPROVED') return 'text-green-400'
  if (s === 'CRITICAL') return 'text-red-400'
  if (s === 'MAJOR') return 'text-orange-400'
  if (s === 'MINOR') return 'text-yellow-400'
  return 'text-slate-400'
}

function ReviewCard({ data, title, icon }: { data: ReviewData; title: string; icon: string }) {
  const sev = data.severity ?? data.decision ?? ''

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <p className="text-sm font-semibold text-slate-100">{title}</p>
        </div>
        <span className={`px-2.5 py-1 border rounded-full text-xs font-semibold ${decisionBadge(data.decision, data.severity)}`}>
          {sev || data.decision}
        </span>
      </div>

      <div className="px-5 py-4 space-y-4 flex-1">
        {data.feedback && (
          <div>
            <p className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2">Feedback</p>
            <p className="text-slate-400 text-sm leading-relaxed">{data.feedback}</p>
          </div>
        )}

        {data.issues && data.issues.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">Issues ({data.issues.length})</p>
            <ul className="space-y-1.5">
              {data.issues.map((issue, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-red-500 flex-shrink-0 text-xs mt-0.5">●</span>
                  <span className="text-slate-400">{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.suggestions && data.suggestions.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">Suggestions ({data.suggestions.length})</p>
            <ul className="space-y-1.5">
              {data.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-green-500 flex-shrink-0 text-xs mt-0.5">→</span>
                  <span className="text-slate-400">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ReviewPanel({ peerReview, safetyReview, reviewRounds, revisionCount }: Props) {
  const [expanded, setExpanded] = useState(true)

  if (!peerReview && !safetyReview) return null

  return (
    <section>
      <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
        Peer & Safety Review
        {revisionCount != null && revisionCount > 0 && (
          <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full ml-2">
            {revisionCount} revision{revisionCount !== 1 ? 's' : ''}
          </span>
        )}
      </h2>

      <div className="space-y-4">
        <button
          className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-700 rounded-lg transition-colors"
          onClick={() => setExpanded((v) => !v)}
        >
          <span>Review Details</span>
          <span>{expanded ? '▲' : '▼'}</span>
        </button>

        {expanded && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {peerReview && <ReviewCard data={peerReview} title="Peer Reviewer" icon="🔬" />}
            {safetyReview && <ReviewCard data={safetyReview} title="Safety Officer" icon="🛡️" />}
          </div>
        )}

        {}
        {reviewRounds && reviewRounds.length > 0 && (
          <div className="bg-slate-900 border border-slate-700 rounded-xl px-5 py-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Review Round History</p>
            <div className="space-y-2">
              {reviewRounds.map((round) => (
                <div key={round.round_number} className="flex items-center gap-3 text-xs">
                  <span className="text-slate-500 w-16 flex-shrink-0">Round {round.round_number}</span>
                  <div className="flex gap-2 flex-1">
                    {round.peer_severity && (
                      <span className={`font-medium ${severityColor(round.peer_severity)}`}>
                        Peer: {round.peer_severity}
                      </span>
                    )}
                    {round.safety_severity && (
                      <span className={`font-medium ${severityColor(round.safety_severity)}`}>
                        Safety: {round.safety_severity}
                      </span>
                    )}
                  </div>
                  <span className={`font-semibold ${severityColor(round.combined_severity)}`}>
                    → {round.combined_severity}
                  </span>
                  <span className="text-slate-500">→ {round.routed_to}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
