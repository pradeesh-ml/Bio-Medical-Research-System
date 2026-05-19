
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import (
    HYPOTHESIS_REFINER_REVISION_USER,
    HYPOTHESIS_REFINER_SYSTEM,
    HYPOTHESIS_REFINER_USER,
)
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_refined_hypothesis

def hypothesis_refiner_node(state: PipelineState) -> dict:
    llm = get_cached_llm("hypothesis_refiner")
    model_name = get_model_name("hypothesis_refiner")
    synthesis = state.get("synthesis") or {}
    revision_count = state.get("revision_count", 0)
    review_feedback = state.get("review_feedback")
    all_knowledge_gaps = state.get("all_knowledge_gaps") or []

    if revision_count > 0 and review_feedback:
        user_prompt = HYPOTHESIS_REFINER_REVISION_USER.format(
            synthesis_object=json.dumps(synthesis, indent=2),
            all_knowledge_gaps=json.dumps(all_knowledge_gaps, indent=2),
            previous_refined_hypothesis=json.dumps(state.get("refined_hypothesis") or {}, indent=2),
            review_feedback=json.dumps(review_feedback, indent=2),
            revision_number=revision_count,
        )
    else:
        user_prompt = HYPOTHESIS_REFINER_USER.format(
            synthesis_object=json.dumps(synthesis, indent=2),
            all_knowledge_gaps=json.dumps(all_knowledge_gaps, indent=2),
        )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=HYPOTHESIS_REFINER_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_refined_hypothesis,
        )
        result["model_used_refinement"] = model_name
        return {
            "refined_hypothesis": result,
            "node_tokens": {"hypothesis_refiner": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            **synthesis,
            "model_used_refinement": model_name,
            "refined_target": f"Refinement failed: {e}",
            "refined_mechanism": "Unknown",
            "patient_population": "Unknown",
            "biomarkers": [],
            "dose_rationale": "Unknown",
            "primary_failure_mode": str(e),
        }
        return {
            "refined_hypothesis": stub,
            "node_tokens": {"hypothesis_refiner": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"hypothesis_refiner error: {e}"],
        }
