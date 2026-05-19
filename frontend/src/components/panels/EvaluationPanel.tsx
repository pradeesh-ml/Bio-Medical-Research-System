import type { EvaluationData } from '../../types'

interface Props {
  data: EvaluationData
}

const SCORE_LABELS: Array<{ key: keyof EvaluationData; label: string; desc: string }> = [
  { key: 'overall_quality',  label: 'Overall Quality',   desc: 'Decision well-reasoned, specific, and actionable' },
  { key: 'scientific_rigor', label: 'Scientific Rigor',  desc: 'Claims grounded in evidence, properly caveated' },
  { key: 'precision',        label: 'Precision',         desc: 'Fraction of claims traceable to gathered evidence' },
  { key: 'recall',           label: 'Recall',            desc: 'Fraction of gathered evidence reflected in final report' },
]

function ScoreBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color =
    pct >= 75 ? 'from-green-500 to-emerald-400' :
    pct >= 50 ? 'from-yellow-500 to-amber-400' :
                'from-red-500 to-rose-400'
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-800 rounded-full h-2">
        <div
          className={`h-2 rounded-full bg-gradient-to-r ${color} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-slate-200 w-10 text-right">{pct}%</span>
    </div>
  )
}

function fmtCost(inr: number) {
  return inr >= 1 ? `₹${inr.toFixed(2)}` : `₹${inr.toFixed(4)}`
}

function fmtLatency(s: number) {
  return s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${s.toFixed(1)}s`
}

const AGENT_LABELS: Record<string, string> = {
  junior_1:               'Junior 1 — PubMed',
  junior_2:               'Junior 2 — ClinicalTrials',
  junior_3:               'Junior 3 — Preprints',
  supervisor:             'Supervisor',
  hypothesis_refiner:     'Hypothesis Refiner',
  protocol_designer:      'Protocol Designer',
  peer_reviewer:          'Peer Reviewer',
  safety_officer:         'Safety Officer',
  principal_investigator: 'Principal Investigator',
  evaluator:              'Evaluator (Judge)',
}

export default function EvaluationPanel({ data }: Props) {
  const agents = Object.keys(data.agent_latencies)

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {}
      <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Pipeline Evaluation</h2>
          <p className="text-xs text-slate-500 mt-0.5">LLM judge scores + performance metrics</p>
        </div>
        <div className="flex gap-4 text-right text-xs text-slate-400">
          <div>
            <p className="text-slate-500">Total latency</p>
            <p className="text-slate-200 font-semibold text-sm">{fmtLatency(data.total_latency_seconds)}</p>
          </div>
          <div>
            <p className="text-slate-500">Total cost</p>
            <p className="text-slate-200 font-semibold text-sm">{fmtCost(data.total_cost_inr)}</p>
          </div>
          <div>
            <p className="text-slate-500">Total tokens</p>
            <p className="text-slate-200 font-semibold text-sm">{data.total_tokens.total.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Quality Scores</h3>
          <div className="space-y-4">
            {SCORE_LABELS.map(({ key, label, desc }) => (
              <div key={key}>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-300">{label}</span>
                  <span className="text-xs text-slate-500">{desc}</span>
                </div>
                <ScoreBar value={data[key] as number} />
              </div>
            ))}
          </div>

          {}
          <div className="mt-5 bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Judge Reasoning</p>
            <p className="text-sm text-slate-300 leading-relaxed">{data.judge_reasoning}</p>
          </div>
        </div>

        {}
        <div className="space-y-4">
          {}
          {data.strengths.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">Strengths</p>
              <ul className="space-y-1">
                {data.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-300">
                    <span className="text-green-400 flex-shrink-0 mt-0.5">+</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {}
          {data.weaknesses.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">Weaknesses</p>
              <ul className="space-y-1">
                {data.weaknesses.map((w, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-300">
                    <span className="text-red-400 flex-shrink-0 mt-0.5">−</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Agent Performance</p>
            <div className="rounded-lg border border-slate-700 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-800 text-slate-400">
                    <th className="text-left px-3 py-2 font-medium">Agent</th>
                    <th className="text-right px-3 py-2 font-medium">Latency</th>
                    <th className="text-right px-3 py-2 font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {agents.map((id) => (
                    <tr key={id} className="hover:bg-slate-800/40">
                      <td className="px-3 py-2 text-slate-300">{AGENT_LABELS[id] ?? id}</td>
                      <td className="px-3 py-2 text-right text-slate-400">
                        {fmtLatency(data.agent_latencies[id] ?? 0)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-400">
                        {fmtCost(data.cost_breakdown[id] ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-800/60 border-t border-slate-700">
                    <td className="px-3 py-2 font-semibold text-slate-200">Total</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-200">
                      {fmtLatency(data.total_latency_seconds)}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-200">
                      {fmtCost(data.total_cost_inr)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
