
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import (
    PROTOCOL_DESIGNER_REVISION_USER,
    PROTOCOL_DESIGNER_SYSTEM,
    PROTOCOL_DESIGNER_USER,
)
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_protocol

def protocol_designer_node(state: PipelineState) -> dict:
    llm = get_cached_llm("protocol_designer")
    model_name = get_model_name("protocol_designer")
    refined = state.get("refined_hypothesis") or {}
    revision_count = state.get("revision_count", 0)
    review_feedback = state.get("review_feedback")

    if revision_count > 0 and review_feedback:
        user_prompt = PROTOCOL_DESIGNER_REVISION_USER.format(
            refined_hypothesis=json.dumps(refined, indent=2),
            previous_protocol=json.dumps(state.get("protocol") or {}, indent=2),
            review_feedback=json.dumps(review_feedback, indent=2),
            revision_number=revision_count,
        )
    else:
        user_prompt = PROTOCOL_DESIGNER_USER.format(
            refined_hypothesis=json.dumps(refined, indent=2)
        )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=PROTOCOL_DESIGNER_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_protocol,
        )
        result["model_used"] = model_name
        return {
            "protocol": result,
            "node_tokens": {"protocol_designer": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "model_used": model_name,
            "study_type": "Unknown",
            "target": "Unknown",
            "indication": "Unknown",
            "mechanism_of_action": f"Protocol design failed: {e}",
            "dosing": {"compound": "Unknown", "dose": "Unknown", "route": "oral", "frequency": "Unknown", "duration": "Unknown"},
            "cohort": {"size": 0, "inclusion": [], "exclusion": []},
            "primary_endpoint": "Unknown",
            "secondary_endpoints": [],
            "control_condition": "placebo",
            "timeline_weeks": 0,
            "safety_considerations": [],
            "estimated_cost_inr": None,
            "experiment_steps": [],
        }
        return {
            "protocol": stub,
            "node_tokens": {"protocol_designer": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"protocol_designer error: {e}"],
        }
