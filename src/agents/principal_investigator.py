
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import PRINCIPAL_INVESTIGATOR_SYSTEM, PRINCIPAL_INVESTIGATOR_USER
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_final_report

def principal_investigator_node(state: PipelineState) -> dict:
    llm = get_cached_llm("principal_investigator")
    model_name = get_model_name("principal_investigator")
    protocol = state.get("protocol") or {}
    refined = state.get("refined_hypothesis") or {}
    synthesis = state.get("synthesis") or {}
    peer_review = state.get("peer_review") or {}
    safety_review = state.get("safety_review") or {}
    review_rounds = state.get("review_rounds") or []
    all_prior_art_flags = state.get("all_prior_art_flags") or []
    all_knowledge_gaps = state.get("all_knowledge_gaps") or []

    user_prompt = PRINCIPAL_INVESTIGATOR_USER.format(
        synthesis_object=json.dumps(synthesis, indent=2),
        refined_hypothesis=json.dumps(refined, indent=2),
        protocol_object=json.dumps(protocol, indent=2),
        peer_review=json.dumps(peer_review, indent=2),
        safety_review=json.dumps(safety_review, indent=2),
        review_rounds=json.dumps(review_rounds, indent=2),
        all_prior_art_flags=json.dumps(all_prior_art_flags, indent=2),
        all_knowledge_gaps=json.dumps(all_knowledge_gaps, indent=2),
    )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=PRINCIPAL_INVESTIGATOR_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_final_report,
        )
        result["model_used"] = model_name
        return {
            "final_report": result,
            "node_tokens": {"principal_investigator": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "model_used": model_name,
            "verdict": "NO-GO",
            "rationale": f"Final report generation failed: {e}",
            "refined_hypothesis_summary": refined.get("unified_hypothesis", "Unknown"),
            "protocol_summary": protocol.get("study_type", "Unknown"),
            "key_findings": [],
            "critical_risks": [str(e)],
            "estimated_cost_inr": protocol.get("estimated_cost_inr"),
            "recommended_next_steps": ["Fix pipeline errors before re-evaluating"],
            "review_considerations": [],
        }
        return {
            "final_report": stub,
            "node_tokens": {"principal_investigator": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"principal_investigator error: {e}"],
        }
