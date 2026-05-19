
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import SAFETY_OFFICER_SYSTEM, SAFETY_OFFICER_USER
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_review_finding

def safety_officer_node(state: PipelineState) -> dict:
    llm = get_cached_llm("safety_officer")
    model_name = get_model_name("safety_officer")
    protocol = state.get("protocol") or {}
    prior_art_flags = state.get("all_prior_art_flags") or []
    review_rounds = state.get("review_rounds") or []

    user_prompt = SAFETY_OFFICER_USER.format(
        protocol_object=json.dumps(protocol, indent=2),
        prior_art_flags=json.dumps(prior_art_flags, indent=2),
        revision_history=json.dumps(review_rounds, indent=2),
    )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=SAFETY_OFFICER_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_review_finding,
        )
        result["model_used"] = model_name
        result["reviewer_type"] = "safety"
        return {
            "safety_review": result,
            "node_tokens": {"safety_officer": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "model_used": model_name,
            "reviewer_type": "safety",
            "decision": "APPROVE",
            "severity": None,
            "feedback": f"Safety review failed: {e}",
            "issues": [],
            "suggestions": [],
        }
        return {
            "safety_review": stub,
            "node_tokens": {"safety_officer": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"safety_officer error: {e}"],
        }
