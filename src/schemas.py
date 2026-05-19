import operator
from typing import Annotated, Any, Dict, List, Literal, Optional
from typing_extensions import TypedDict
from pydantic import BaseModel, field_validator

def merge_dicts(a: dict, b: dict) -> dict:
    res = dict(a)
    for k, v in b.items():
        if k in res:
            if isinstance(v, dict) and isinstance(res[k], dict):
                res[k] = {
                    **res[k],
                    "prompt": res[k].get("prompt", 0) + v.get("prompt", 0),
                    "completion": res[k].get("completion", 0) + v.get("completion", 0),
                }
            elif isinstance(v, (int, float)) and isinstance(res[k], (int, float)):
                res[k] = res[k] + v
            else:
                res[k] = v
        else:
            res[k] = v
    return res

class SourceObject(BaseModel):
    title: str
    url: str
    pmid: Optional[str] = None
    year: Optional[int] = None
    excerpt: Optional[str] = None
    relevance: float = 0.0
    study_type: Optional[str] = None
    sourced_from: Optional[str] = None

class DosingObject(BaseModel):
    compound: str
    dose: str
    route: str
    frequency: str
    duration: str

class CohortObject(BaseModel):
    size: int | str
    inclusion: List[str] = []
    exclusion: List[str] = []

class ExperimentStep(BaseModel):
    step_number: int
    phase: str
    title: str
    description: str
    duration: Optional[str] = None
    responsible_party: Optional[str] = None
    materials: List[str] = []
    expected_output: Optional[str] = None
    success_criteria: Optional[str] = None

class HypothesisObject(BaseModel):
    agent: Optional[str] = None
    model_used: Optional[str] = None
    hypothesis: str
    confidence: float
    mechanism: str
    evidence_summary: str
    sources: List[SourceObject] = []
    prior_art_flags: List[str] = []
    knowledge_gaps: List[str] = []

class SynthesisObject(BaseModel):
    model_used: Optional[str] = None
    unified_hypothesis: str
    confidence: float
    merged_mechanism: str
    key_tensions: List[str] = []
    recommended_focus: str
    top_sources: List[SourceObject] = []
    prior_art_flags: List[str] = []

class RefinedHypothesis(SynthesisObject):
    model_used_refinement: Optional[str] = None
    refined_target: str
    refined_mechanism: str
    patient_population: str
    biomarkers: List[str] = []
    dose_rationale: str
    primary_failure_mode: str

class ProtocolObject(BaseModel):
    model_used: Optional[str] = None
    study_type: str
    target: str
    indication: str
    mechanism_of_action: str
    dosing: DosingObject
    cohort: CohortObject
    primary_endpoint: str
    secondary_endpoints: List[str] = []
    control_condition: str
    timeline_weeks: int | str
    safety_considerations: List[str] = []
    estimated_cost_inr: Optional[float] = None
    experiment_steps: List[ExperimentStep] = []

class ReviewFinding(BaseModel):
    model_used: Optional[str] = None
    reviewer_type: str
    decision: Literal["APPROVE", "REVISE"]
    severity: Optional[Literal["CRITICAL", "MAJOR", "MINOR"]] = None
    feedback: str
    issues: List[str] = []
    suggestions: List[str] = []

class EvaluationResult(BaseModel):
    overall_quality: float
    scientific_rigor: float
    precision: float
    recall: float
    judge_reasoning: str
    strengths: List[str] = []
    weaknesses: List[str] = []
    total_latency_seconds: float = 0.0
    agent_latencies: Dict[str, float] = {}
    total_cost_inr: float = 0.0
    cost_breakdown: Dict[str, float] = {}
    total_tokens: Dict[str, int] = {}

class ReviewRoundObject(BaseModel):
    round_number: int
    peer_severity: Optional[str] = None
    safety_severity: Optional[str] = None
    combined_severity: str
    routed_to: str

class FinalReportObject(BaseModel):
    model_used: Optional[str] = None
    verdict: str
    rationale: str
    refined_hypothesis_summary: str
    protocol_summary: str
    key_findings: List[str] = []
    critical_risks: List[str] = []
    estimated_cost_inr: Optional[float] = None
    recommended_next_steps: List[str] = []
    review_considerations: List[str] = []

    @field_validator("verdict")
    @classmethod
    def verdict_must_be_valid(cls, v: str) -> str:
        valid = {"GO", "NO-GO", "CONDITIONAL-GO"}
        if v not in valid:
            raise ValueError(f"verdict must be one of {valid}, got {v!r}")
        return v

class PipelineState(TypedDict):
    research_question: str
    hypothesis_junior_1: Optional[dict]
    hypothesis_junior_2: Optional[dict]
    hypothesis_junior_3: Optional[dict]
    synthesis: Optional[dict]
    refined_hypothesis: Optional[dict]
    protocol: Optional[dict]
    peer_review: Optional[dict]
    safety_review: Optional[dict]
    review_feedback: Optional[dict]
    current_severity: Optional[str]
    revision_count: int
    final_report: Optional[dict]
    evaluation: Optional[dict]
    all_sources: Annotated[List[dict], operator.add]
    all_prior_art_flags: Annotated[List[str], operator.add]
    all_knowledge_gaps: Annotated[List[str], operator.add]
    review_rounds: Annotated[List[dict], operator.add]
    errors: Annotated[List[str], operator.add]
    retry_counts: dict
    node_tokens: Annotated[Dict[str, Any], merge_dicts]
    node_latencies: Annotated[Dict[str, float], merge_dicts]

def _make_validator(model_class):
    def _validate(obj: dict) -> None:
        model_class(**obj)
    return _validate

validate_hypothesis         = _make_validator(HypothesisObject)
validate_synthesis          = _make_validator(SynthesisObject)
validate_refined_hypothesis = _make_validator(RefinedHypothesis)
validate_protocol           = _make_validator(ProtocolObject)
validate_review_finding     = _make_validator(ReviewFinding)
validate_final_report       = _make_validator(FinalReportObject)
validate_evaluation         = _make_validator(EvaluationResult)
