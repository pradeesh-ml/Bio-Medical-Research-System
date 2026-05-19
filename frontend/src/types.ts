export interface Source {
  title: string
  url: string
  pmid?: string
  year?: number
  excerpt?: string
  relevance: number
  study_type?: string
  sourced_from?: string
}

export interface HypothesisData {
  agent: string
  model_used: string
  hypothesis: string
  confidence: number
  mechanism: string
  evidence_summary: string
  sources: Source[]
  prior_art_flags: string[]
  knowledge_gaps: string[]
}

export interface SynthesisData {
  model_used: string
  unified_hypothesis: string
  confidence: number
  merged_mechanism: string
  key_tensions: string[]
  recommended_focus: string
  top_sources: Source[]
  prior_art_flags: string[]
}

export interface RefinedHypothesisData extends SynthesisData {
  model_used_refinement: string
  refined_target: string
  refined_mechanism: string
  patient_population: string
  biomarkers: string[]
  dose_rationale: string
  primary_failure_mode: string
}

export interface DosingData {
  compound: string
  dose: string
  route: string
  frequency: string
  duration: string
}

export interface CohortData {
  size: number | string
  inclusion: string[]
  exclusion: string[]
}

export interface ExperimentStep {
  step_number: number
  phase: string
  title: string
  description: string
  duration?: string | null
  responsible_party?: string | null
  materials: string[]
  expected_output?: string | null
  success_criteria?: string | null
}

export interface ProtocolData {
  model_used: string
  study_type: string
  target: string
  indication: string
  mechanism_of_action: string
  dosing: DosingData
  cohort: CohortData
  primary_endpoint: string
  secondary_endpoints: string[]
  control_condition: string
  timeline_weeks: number | string
  safety_considerations: string[]
  estimated_cost_inr?: number | null
  experiment_steps: ExperimentStep[]
}

export interface ReviewData {
  model_used: string
  reviewer_type: string
  decision: 'APPROVE' | 'REVISE'
  severity?: 'CRITICAL' | 'MAJOR' | 'MINOR' | null
  feedback: string
  issues: string[]
  suggestions: string[]
}

export interface FinalReportData {
  model_used: string
  verdict: 'GO' | 'NO-GO' | 'CONDITIONAL-GO'
  rationale: string
  refined_hypothesis_summary: string
  protocol_summary: string
  key_findings: string[]
  critical_risks: string[]
  estimated_cost_inr?: number | null
  recommended_next_steps: string[]
  review_considerations: string[]
}

export interface ReviewRound {
  round_number: number
  peer_severity?: string
  safety_severity?: string
  combined_severity: string
  routed_to: string
}

export interface EvaluationData {

  overall_quality: number
  scientific_rigor: number
  precision: number
  recall: number
  judge_reasoning: string
  strengths: string[]
  weaknesses: string[]

  total_latency_seconds: number
  agent_latencies: Record<string, number>
  total_cost_inr: number
  cost_breakdown: Record<string, number>
  total_tokens: { prompt: number; completion: number; total: number }
}

export interface PipelineState {
  research_question: string
  hypothesis_junior_1?: HypothesisData
  hypothesis_junior_2?: HypothesisData
  hypothesis_junior_3?: HypothesisData
  all_knowledge_gaps?: string[]
  synthesis?: SynthesisData
  refined_hypothesis?: RefinedHypothesisData
  protocol?: ProtocolData
  peer_review?: ReviewData
  safety_review?: ReviewData
  review_rounds: ReviewRound[]
  current_severity?: string
  revision_count: number
  final_report?: FinalReportData
  evaluation?: EvaluationData
  errors: string[]
}

export type NodeStatus = 'pending' | 'running' | 'done' | 'error'

export interface NodeInfo {
  id: string
  label: string
  status: NodeStatus
  elapsed?: number
}
