import type { NodeInfo, NodeStatus } from '../types'

interface Props {
  nodes: NodeInfo[]
}

const statusIcon = (status: NodeStatus) => {
  switch (status) {
    case 'running':
      return (
        <span className="inline-block w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      )
    case 'done':
      return <span className="text-green-400 text-sm font-bold">✓</span>
    case 'error':
      return <span className="text-red-400 text-sm font-bold">✗</span>
    default:
      return <span className="text-slate-600 text-sm">○</span>
  }
}

const statusText = (status: NodeStatus) => {
  switch (status) {
    case 'running': return 'text-cyan-400'
    case 'done': return 'text-slate-300'
    case 'error': return 'text-red-400'
    default: return 'text-slate-500'
  }
}

const NODE_GROUPS = [
  { label: 'Literature Search (parallel)', ids: ['junior_1', 'junior_2', 'junior_3'] },
  { label: 'Synthesis', ids: ['supervisor'] },
  { label: 'Hypothesis Refinement', ids: ['hypothesis_refiner'] },
  { label: 'Protocol Design', ids: ['protocol_designer'] },
  { label: 'Peer Review (parallel)', ids: ['peer_reviewer', 'safety_officer'] },
  { label: 'Review Routing', ids: ['review_router_node'] },
  { label: 'Final Report', ids: ['principal_investigator'] },
  { label: 'Evaluation (LLM Judge)', ids: ['evaluator'] },
]

export default function NodeProgress({ nodes }: Props) {
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const doneCount = nodes.filter((n) => n.status === 'done').length
  const progress = nodes.length > 0 ? Math.round((doneCount / nodes.length) * 100) : 0

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Pipeline Progress</h2>
        <span className="text-sm font-semibold text-slate-300">{progress}%</span>
      </div>

      {}
      <div className="w-full bg-slate-800 rounded-full h-1.5">
        <div
          className="h-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="space-y-3">
        {NODE_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-xs text-slate-600 uppercase tracking-wider mb-1.5">{group.label}</p>
            <div className="space-y-1">
              {group.ids.map((id) => {
                const node = nodeMap[id]
                if (!node) return null
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                      node.status === 'running'
                        ? 'bg-cyan-500/10 border border-cyan-500/30'
                        : node.status === 'done'
                        ? 'bg-slate-800/50'
                        : 'bg-transparent'
                    }`}
                  >
                    <span className="flex-shrink-0 w-4 flex items-center justify-center">
                      {statusIcon(node.status)}
                    </span>
                    <span className={`text-sm flex-1 ${statusText(node.status)}`}>{node.label}</span>
                    {node.status === 'done' && node.elapsed !== undefined && (
                      <span className="text-xs text-slate-600">{node.elapsed}s</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
