import { useState, useRef, useCallback } from 'react'
import { useReactToPrint } from 'react-to-print'
import type { PipelineState, NodeInfo, NodeStatus } from './types'
import NodeProgress from './components/NodeProgress'
import HypothesisPanel from './components/panels/HypothesisPanel'
import SynthesisPanel from './components/panels/SynthesisPanel'
import RefinedPanel from './components/panels/RefinedPanel'
import ProtocolPanel from './components/panels/ProtocolPanel'
import ReviewPanel from './components/panels/ReviewPanel'
import FinalReportPanel from './components/panels/FinalReportPanel'
import EvaluationPanel from './components/panels/EvaluationPanel'
import PrintableReport from './components/PrintableReport'

const ALL_NODES: Array<{ id: string; label: string }> = [
  { id: 'junior_1', label: 'Junior 1 — PubMed/NCBI' },
  { id: 'junior_2', label: 'Junior 2 — ClinicalTrials' },
  { id: 'junior_3', label: 'Junior 3 — Preprints/Regulatory' },
  { id: 'supervisor', label: 'Supervisor' },
  { id: 'hypothesis_refiner', label: 'Hypothesis Refiner' },
  { id: 'protocol_designer', label: 'Protocol Designer' },
  { id: 'peer_reviewer', label: 'Peer Reviewer' },
  { id: 'safety_officer', label: 'Safety Officer' },
  { id: 'review_router_node', label: 'Review Router' },
  { id: 'principal_investigator', label: 'Principal Investigator' },
  { id: 'evaluator', label: 'Evaluator (LLM Judge)' },
]

const INITIAL_STATE: PipelineState = {
  research_question: '',
  review_rounds: [],
  revision_count: 0,
  errors: [],
}

function initNodes(): NodeInfo[] {
  return ALL_NODES.map((n) => ({ ...n, status: 'pending' as NodeStatus }))
}

export default function App() {
  const [question, setQuestion] = useState('')
  const [running, setRunning] = useState(false)
  const [started, setStarted] = useState(false)
  const [pipelineState, setPipelineState] = useState<PipelineState>(INITIAL_STATE)
  const [nodes, setNodes] = useState<NodeInfo[]>(initNodes())
  const [error, setError] = useState<string | null>(null)
  const esRef = useRef<EventSource | null>(null)
  const startTimesRef = useRef<Record<string, number>>({})
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `BioMed Pipeline — ${pipelineState.research_question || 'Report'}`,
  })

  const updateNodeStatus = useCallback((id: string, status: NodeStatus, elapsed?: number) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status, elapsed: elapsed ?? n.elapsed } : n))
    )
  }, [])

  const handleRun = useCallback(() => {
    if (!question.trim()) return
    if (esRef.current) {
      esRef.current.close()
    }

    setRunning(true)
    setStarted(true)
    setError(null)
    setNodes(initNodes())
    setPipelineState({ ...INITIAL_STATE, research_question: question.trim() })
    startTimesRef.current = {}

    const url = `/api/run?question=${encodeURIComponent(question.trim())}`
    const es = new EventSource(url)
    esRef.current = es

    es.onmessage = (e) => {
      if (e.data === '[DONE]') {
        es.close()
        setRunning(false)

        setNodes((prev) =>
          prev.map((n) => (n.status === 'running' ? { ...n, status: 'done' } : n))
        )
        return
      }

      try {
        const parsed = JSON.parse(e.data)

        if (parsed.error) {
          setError(parsed.error)
          es.close()
          setRunning(false)
          return
        }

        const { node, delta } = parsed as { node: string; delta: Record<string, unknown> }

        if (!delta) return

        const elapsed = startTimesRef.current[node]
          ? Math.round((Date.now() - startTimesRef.current[node]) / 1000)
          : undefined

        updateNodeStatus(node, 'done', elapsed)

        setNodes((prev) => {
          const updated = [...prev]
          const JUNIOR_IDS = ['junior_1', 'junior_2', 'junior_3']
          const NEXT_AFTER: Record<string, string[]> = {
            junior_1: [],
            junior_2: [],
            junior_3: [],
            supervisor: ['hypothesis_refiner'],
            hypothesis_refiner: ['protocol_designer'],
            protocol_designer: ['peer_reviewer', 'safety_officer'],
            peer_reviewer: [],
            safety_officer: ['review_router_node'],
            review_router_node: [],
            principal_investigator: ['evaluator'],
            evaluator: [],
          }
          const nextIds = [...(NEXT_AFTER[node] ?? [])]

          const allJuniorsDone =
            JUNIOR_IDS.includes(node) &&
            JUNIOR_IDS.every((jid) => {
              const n = updated.find((x) => x.id === jid)
              return n?.status === 'done' || jid === node
            })
          if (allJuniorsDone) nextIds.push('supervisor')

          if (node === 'review_router_node') {
            nextIds.push('hypothesis_refiner', 'protocol_designer', 'principal_investigator')
          }
          return updated.map((n) => {
            if (nextIds.includes(n.id) && n.status === 'pending') {
              startTimesRef.current[n.id] = Date.now()
              return { ...n, status: 'running' }
            }
            return n
          })
        })

        setPipelineState((prev) => {
          const next = { ...prev }

          for (const [k, v] of Object.entries(delta)) {
            if (v === null || v === undefined) continue
            if (k === 'review_rounds' && Array.isArray(v)) {
              next.review_rounds = v as typeof next.review_rounds
            } else if (k === 'errors' && Array.isArray(v)) {
              next.errors = [...(next.errors ?? []), ...(v as string[])]
            } else {

              ;(next as any)[k] = v
            }
          }

          return next
        })
      } catch {

      }
    }

    es.onerror = () => {
      es.close()
      setRunning(false)
      setError('Connection to pipeline server lost. Is the backend running?')
    }

    ALL_NODES.slice(0, 3).forEach((n) => {
      startTimesRef.current[n.id] = Date.now()
      updateNodeStatus(n.id, 'running')
    })
  }, [question, updateNodeStatus])

  const handleStop = useCallback(() => {
    esRef.current?.close()
    setRunning(false)
  }, [])

  const handleDownload = useCallback(() => {
    const blob = new Blob([JSON.stringify(pipelineState, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `biomed-pipeline-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [pipelineState])

  const isComplete = !running && started && !error

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm font-bold">B</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-100 leading-none">BioMed Research Pipeline</h1>
              <p className="text-xs text-slate-500 mt-0.5">LangGraph multi-agent hypothesis generation</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {running && (
              <div className="flex items-center gap-2 text-xs text-cyan-400">
                <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                {Math.round(nodes.filter(n => n.status === 'done').length / nodes.length * 100)}% complete
              </div>
            )}
            {isComplete && (
              <>
                <button
                  onClick={() => handlePrint()}
                  className="px-4 py-2 text-sm bg-slate-700/50 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-2"
                >
                  <span>⎙</span> Export PDF
                </button>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 text-sm bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg hover:bg-cyan-500/20 transition-colors flex items-center gap-2"
                >
                  <span>↓</span> Download JSON
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-6 py-8">
        {}
        <div className="mb-8">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              Research Question
            </label>
            <textarea
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-colors text-sm leading-relaxed"
              rows={3}
              placeholder="e.g. Can metformin treat Alzheimer's disease?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={running}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !running && question.trim()) {
                  handleRun()
                }
              }}
            />
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs text-slate-600">Press Ctrl+Enter to run</p>
              <div className="flex gap-3">
                {running && (
                  <button
                    onClick={handleStop}
                    className="px-5 py-2 text-sm bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                  >
                    Stop
                  </button>
                )}
                <button
                  onClick={handleRun}
                  disabled={running || !question.trim()}
                  className="px-6 py-2 text-sm bg-cyan-500 text-slate-950 font-semibold rounded-lg hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {running ? 'Running...' : 'Run Pipeline'}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex gap-2">
              <span className="text-red-400 flex-shrink-0">✗</span>
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
        </div>

        {}
        {started && (
          <div className="flex gap-6 items-start">
            {}
            <div className="w-64 flex-shrink-0 sticky top-24">
              <NodeProgress nodes={nodes} />
            </div>

            {}
            <div className="flex-1 space-y-8 min-w-0">
              {}
              {pipelineState.errors && pipelineState.errors.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-5 py-3">
                  <p className="text-xs font-semibold text-yellow-400 mb-1">Pipeline Warnings</p>
                  {pipelineState.errors.map((err, i) => (
                    <p key={i} className="text-xs text-yellow-300/70">{err}</p>
                  ))}
                </div>
              )}

              {}
              {(pipelineState.hypothesis_junior_1 ||
                pipelineState.hypothesis_junior_2 ||
                pipelineState.hypothesis_junior_3) && (
                <HypothesisPanel
                  junior1={pipelineState.hypothesis_junior_1}
                  junior2={pipelineState.hypothesis_junior_2}
                  junior3={pipelineState.hypothesis_junior_3}
                />
              )}

              {}
              {pipelineState.synthesis && (
                <SynthesisPanel data={pipelineState.synthesis} />
              )}

              {}
              {pipelineState.refined_hypothesis && (
                <RefinedPanel data={pipelineState.refined_hypothesis} />
              )}

              {}
              {pipelineState.protocol && (
                <ProtocolPanel data={pipelineState.protocol} />
              )}

              {}
              {(pipelineState.peer_review || pipelineState.safety_review) && (
                <ReviewPanel
                  peerReview={pipelineState.peer_review}
                  safetyReview={pipelineState.safety_review}
                  reviewRounds={pipelineState.review_rounds}
                  revisionCount={pipelineState.revision_count}
                />
              )}

              {}
              {pipelineState.final_report && (
                <FinalReportPanel data={pipelineState.final_report} />
              )}

              {}
              {pipelineState.evaluation && (
                <EvaluationPanel data={pipelineState.evaluation} />
              )}

              {}
              {isComplete && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-6 py-5 flex items-center gap-4">
                  <span className="text-green-400 text-2xl">✓</span>
                  <div>
                    <p className="text-green-400 font-semibold">Pipeline Complete</p>
                    <p className="text-slate-500 text-sm mt-0.5">
                      All agents finished. Export PDF or download JSON above.
                    </p>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <button
                      onClick={() => handlePrint()}
                      className="px-4 py-2 text-sm bg-slate-700/50 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
                    >
                      ⎙ Export PDF
                    </button>
                    <button
                      onClick={handleDownload}
                      className="px-4 py-2 text-sm bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors"
                    >
                      ↓ JSON
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {}
        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <PrintableReport ref={printRef} data={pipelineState} />
        </div>

        {}
        {!started && (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-teal-600/20 border border-cyan-500/30 flex items-center justify-center mx-auto mb-6">
              <span className="text-cyan-400 text-2xl">🔬</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-300 mb-2">Ready to Research</h2>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              Enter a biomedical research question above and run the pipeline to generate
              hypotheses, design protocols, and evaluate feasibility using AI agents.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto text-left">
              {[
                { icon: '🧬', title: 'Literature Search', desc: '3 junior agents search PubMed, ClinicalTrials, and preprints/regulatory sources in parallel' },
                { icon: '🧠', title: 'Synthesis & Refinement', desc: 'Supervisor synthesizes findings; hypothesis refiner adds molecular targets, biomarkers, and dose rationale' },
                { icon: '📋', title: 'Review & Decision', desc: 'Peer review and safety review run in parallel; Principal Investigator delivers GO/NO-GO verdict' },
              ].map((item) => (
                <div key={item.title} className="bg-slate-900 border border-slate-700 rounded-xl p-4">
                  <span className="text-2xl">{item.icon}</span>
                  <p className="text-sm font-semibold text-slate-300 mt-2 mb-1">{item.title}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
