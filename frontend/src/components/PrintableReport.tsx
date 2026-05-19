import { forwardRef } from 'react'
import type { PipelineState } from '../types'

interface Props {
  data: PipelineState
}

function Section({ title }: { title: string }) {
  return (
    <div style={{ borderBottom: '2px solid #0e7490', marginBottom: 12, paddingBottom: 4 }}>
      <h2 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#0e7490', textTransform: 'uppercase', letterSpacing: 1 }}>
        {title}
      </h2>
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === '') return null
  return (
    <div style={{ marginBottom: 8 }}>
      <span style={{ fontWeight: 700, fontSize: 11, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}:{' '}
      </span>
      <span style={{ fontSize: 12, color: '#1e293b' }}>{value}</span>
    </div>
  )
}

function BulletList({ label, items, color = '#0e7490' }: { label: string; items?: string[]; color?: string }) {
  if (!items || items.length === 0) return null
  return (
    <div style={{ marginBottom: 10 }}>
      <p style={{ fontWeight: 700, fontSize: 11, color, textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 4px 0' }}>
        {label}
      </p>
      <ul style={{ margin: 0, paddingLeft: 16 }}>
        {items.map((item, i) => (
          <li key={i} style={{ fontSize: 12, color: '#1e293b', marginBottom: 3, lineHeight: 1.5 }}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = value >= 0.7 ? '#16a34a' : value >= 0.4 ? '#d97706' : '#dc2626'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 32 }}>{pct}%</span>
    </div>
  )
}

const PrintableReport = forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
  const verdictColor = data.final_report?.verdict === 'GO'
    ? '#16a34a'
    : data.final_report?.verdict === 'NO-GO'
    ? '#dc2626'
    : '#d97706'

  return (
    <div ref={ref} style={{ fontFamily: 'Georgia, serif', color: '#1e293b', background: 'white', padding: '32px 48px', maxWidth: 900, margin: '0 auto' }}>

      {}
      <div style={{ borderBottom: '3px solid #0e7490', paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0e7490' }}>
              BioMed Research Pipeline — Report
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 12, color: '#64748b' }}>
              Generated {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          {data.final_report && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>FINAL DECISION</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: verdictColor, border: `2px solid ${verdictColor}`, padding: '4px 14px', borderRadius: 6, display: 'inline-block' }}>
                {data.final_report.verdict}
              </div>
            </div>
          )}
        </div>
        {data.research_question && (
          <div style={{ marginTop: 12, background: '#f1f5f9', borderLeft: '4px solid #0e7490', padding: '8px 12px', borderRadius: '0 4px 4px 0' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Research Question: </span>
            <span style={{ fontSize: 13, color: '#1e293b', fontStyle: 'italic' }}>{data.research_question}</span>
          </div>
        )}
      </div>

      {}
      {data.final_report && (
        <div style={{ marginBottom: 28, pageBreakInside: 'avoid' }}>
          <Section title="Principal Investigator — Final Report" />

          {data.final_report.rationale && (
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontWeight: 700, fontSize: 11, color: '#475569', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Rationale</p>
              <p style={{ fontSize: 12, lineHeight: 1.7, color: '#1e293b', margin: 0, whiteSpace: 'pre-line' }}>
                {data.final_report.rationale}
              </p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 12 }}>
            <div>
              {data.final_report.refined_hypothesis_summary && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: 10, marginBottom: 10 }}>
                  <p style={{ fontWeight: 700, fontSize: 11, color: '#7c3aed', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Hypothesis Summary</p>
                  <p style={{ fontSize: 12, lineHeight: 1.6, margin: 0 }}>{data.final_report.refined_hypothesis_summary}</p>
                </div>
              )}
              <BulletList label="Key Findings" items={data.final_report.key_findings} color="#0e7490" />
              <BulletList label="Recommended Next Steps" items={data.final_report.recommended_next_steps} color="#16a34a" />
            </div>
            <div>
              {data.final_report.protocol_summary && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: 10, marginBottom: 10 }}>
                  <p style={{ fontWeight: 700, fontSize: 11, color: '#1d4ed8', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Protocol Summary</p>
                  <p style={{ fontSize: 12, lineHeight: 1.6, margin: 0 }}>{data.final_report.protocol_summary}</p>
                </div>
              )}
              <BulletList label="Critical Risks" items={data.final_report.critical_risks} color="#dc2626" />
              <BulletList label="Review Considerations" items={data.final_report.review_considerations} color="#64748b" />
            </div>
          </div>

          {data.final_report.estimated_cost_inr != null && (
            <div style={{ marginTop: 8, padding: '6px 12px', background: '#f1f5f9', borderRadius: 4, display: 'inline-block' }}>
              <span style={{ fontSize: 11, color: '#64748b' }}>Estimated Cost: </span>
              <span style={{ fontWeight: 700, fontSize: 13 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data.final_report.estimated_cost_inr)}</span>
            </div>
          )}
        </div>
      )}

      {}
      {(data.hypothesis_junior_1 || data.hypothesis_junior_2 || data.hypothesis_junior_3) && (
        <div style={{ marginBottom: 28, pageBreakBefore: 'always' }}>
          <Section title="Junior Researcher Findings" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {[
              { d: data.hypothesis_junior_1, label: 'PubMed / NCBI' },
              { d: data.hypothesis_junior_2, label: 'ClinicalTrials.gov' },
              { d: data.hypothesis_junior_3, label: 'Preprints & Regulatory' },
            ].filter(x => x.d).map(({ d, label }) => (
              <div key={label} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 10 }}>
                <p style={{ fontWeight: 700, fontSize: 11, color: '#0e7490', textTransform: 'uppercase', margin: '0 0 6px 0' }}>{label}</p>
                <p style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 6px 0' }}>{d!.hypothesis}</p>
                <ConfidenceBar value={d!.confidence} />
                {d!.mechanism && (
                  <p style={{ fontSize: 11, color: '#475569', margin: '6px 0 0', fontStyle: 'italic' }}>{d!.mechanism}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {}
      {data.synthesis && (
        <div style={{ marginBottom: 28, pageBreakInside: 'avoid' }}>
          <Section title="Supervisor Synthesis" />
          <Field label="Unified Hypothesis" value={data.synthesis.unified_hypothesis} />
          <div style={{ marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 11, color: '#475569', textTransform: 'uppercase' }}>Confidence: </span>
            <span style={{ display: 'inline-block', width: 200, verticalAlign: 'middle' }}>
              <ConfidenceBar value={data.synthesis.confidence} />
            </span>
          </div>
          <Field label="Merged Mechanism" value={data.synthesis.merged_mechanism} />
          <Field label="Recommended Focus" value={data.synthesis.recommended_focus} />
          <BulletList label="Key Tensions" items={data.synthesis.key_tensions} color="#d97706" />
        </div>
      )}

      {}
      {data.refined_hypothesis && (
        <div style={{ marginBottom: 28, pageBreakInside: 'avoid' }}>
          <Section title="Hypothesis Refiner" />
          <Field label="Refined Target" value={data.refined_hypothesis.refined_target} />
          <Field label="Refined Mechanism" value={data.refined_hypothesis.refined_mechanism} />
          <Field label="Patient Population" value={data.refined_hypothesis.patient_population} />
          <Field label="Dose Rationale" value={data.refined_hypothesis.dose_rationale} />
          <Field label="Primary Failure Mode" value={data.refined_hypothesis.primary_failure_mode} />
          <BulletList label="Biomarkers" items={data.refined_hypothesis.biomarkers} />
        </div>
      )}

      {}
      {data.protocol && (
        <div style={{ marginBottom: 28, pageBreakBefore: 'always' }}>
          <Section title="Experimental Protocol" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <Field label="Study Type" value={data.protocol.study_type} />
              <Field label="Target" value={data.protocol.target} />
              <Field label="Indication" value={data.protocol.indication} />
              <Field label="Mechanism of Action" value={data.protocol.mechanism_of_action} />
              <Field label="Primary Endpoint" value={data.protocol.primary_endpoint} />
              <Field label="Control Condition" value={data.protocol.control_condition} />
              <Field label="Timeline" value={`${data.protocol.timeline_weeks} weeks`} />
              {data.protocol.estimated_cost_inr != null && (
                <Field label="Estimated Cost" value={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(data.protocol.estimated_cost_inr))} />
              )}
            </div>
            <div>
              {data.protocol.dosing && (
                <div style={{ marginBottom: 10 }}>
                  <p style={{ fontWeight: 700, fontSize: 11, color: '#475569', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Dosing</p>
                  <Field label="Compound" value={data.protocol.dosing.compound} />
                  <Field label="Dose" value={data.protocol.dosing.dose} />
                  <Field label="Route" value={data.protocol.dosing.route} />
                  <Field label="Frequency" value={data.protocol.dosing.frequency} />
                  <Field label="Duration" value={data.protocol.dosing.duration} />
                </div>
              )}
              {data.protocol.cohort && (
                <div style={{ marginBottom: 10 }}>
                  <p style={{ fontWeight: 700, fontSize: 11, color: '#475569', textTransform: 'uppercase', margin: '0 0 4px 0' }}>Cohort (n={data.protocol.cohort.size})</p>
                  <BulletList label="Inclusion" items={data.protocol.cohort.inclusion} />
                  <BulletList label="Exclusion" items={data.protocol.cohort.exclusion} color="#dc2626" />
                </div>
              )}
            </div>
          </div>
          <BulletList label="Secondary Endpoints" items={data.protocol.secondary_endpoints} />
          <BulletList label="Safety Considerations" items={data.protocol.safety_considerations} color="#dc2626" />

          {data.protocol.experiment_steps && data.protocol.experiment_steps.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <p style={{ fontWeight: 700, fontSize: 11, color: '#0e7490', textTransform: 'uppercase', letterSpacing: 0.5, margin: '0 0 8px 0' }}>
                Step-by-Step Procedure
              </p>
              {data.protocol.experiment_steps.map((step) => (
                <div key={step.step_number} style={{ display: 'flex', gap: 10, marginBottom: 10, pageBreakInside: 'avoid' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#0e7490', color: 'white', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {step.step_number}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 2 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#0e7490', textTransform: 'uppercase' }}>{step.phase}</span>
                      {step.duration && <span style={{ fontSize: 10, color: '#64748b' }}>{step.duration}</span>}
                      {step.responsible_party && <span style={{ fontSize: 10, color: '#64748b' }}>— {step.responsible_party}</span>}
                    </div>
                    <p style={{ fontSize: 12, fontWeight: 700, margin: '0 0 2px 0' }}>{step.title}</p>
                    <p style={{ fontSize: 11, color: '#334155', margin: 0, lineHeight: 1.5 }}>{step.description}</p>
                    {step.materials && step.materials.length > 0 && (
                      <p style={{ fontSize: 10, color: '#64748b', margin: '3px 0 0' }}>
                        <strong>Materials:</strong> {step.materials.join(', ')}
                      </p>
                    )}
                    {step.expected_output && (
                      <p style={{ fontSize: 10, color: '#475569', margin: '2px 0 0', fontStyle: 'italic' }}>
                        Output: {step.expected_output}
                      </p>
                    )}
                    {step.success_criteria && (
                      <p style={{ fontSize: 10, color: '#16a34a', margin: '2px 0 0' }}>
                        ✓ Pass: {step.success_criteria}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {}
      {(data.peer_review || data.safety_review) && (
        <div style={{ marginBottom: 28, pageBreakInside: 'avoid' }}>
          <Section title="Peer & Safety Review" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { r: data.peer_review, label: 'Peer Reviewer' },
              { r: data.safety_review, label: 'Safety Officer' },
            ].filter(x => x.r).map(({ r, label }) => {
              const sev = r!.severity ?? r!.decision
              const sevColor = sev === 'APPROVE' ? '#16a34a' : sev === 'CRITICAL' ? '#dc2626' : sev === 'MAJOR' ? '#ea580c' : '#d97706'
              return (
                <div key={label} style={{ border: '1px solid #e2e8f0', borderRadius: 6, padding: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <p style={{ fontWeight: 700, fontSize: 12, margin: 0 }}>{label}</p>
                    <span style={{ fontSize: 11, fontWeight: 700, color: sevColor, border: `1px solid ${sevColor}`, padding: '1px 8px', borderRadius: 12 }}>{sev}</span>
                  </div>
                  <p style={{ fontSize: 12, lineHeight: 1.5, color: '#1e293b', margin: '0 0 8px 0' }}>{r!.feedback}</p>
                  <BulletList label="Issues" items={r!.issues} color="#dc2626" />
                  <BulletList label="Suggestions" items={r!.suggestions} color="#16a34a" />
                </div>
              )
            })}
          </div>
          {data.revision_count > 0 && (
            <p style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
              Revision cycles completed: {data.revision_count}
            </p>
          )}
        </div>
      )}

      {}
      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
        <p style={{ fontSize: 10, color: '#94a3b8', margin: 0 }}>BioMed Research Pipeline — LangGraph Multi-Agent System</p>
        <p style={{ fontSize: 10, color: '#94a3b8', margin: 0 }}>Confidential — For Research Purposes Only</p>
      </div>

    </div>
  )
})

PrintableReport.displayName = 'PrintableReport'
export default PrintableReport
