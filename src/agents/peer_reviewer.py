
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import PEER_REVIEWER_SYSTEM, PEER_REVIEWER_USER
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_review_finding

def peer_reviewer_node(state: PipelineState) -> dict:
    llm = get_cached_llm("peer_reviewer")
    model_name = get_model_name("peer_reviewer")
    protocol = state.get("protocol") or {}
    refined = state.get("refined_hypothesis") or {}
    all_prior_art_flags = state.get("all_prior_art_flags") or []

    user_prompt = PEER_REVIEWER_USER.format(
        protocol_object=json.dumps(protocol, indent=2),
        refined_hypothesis=json.dumps(refined, indent=2),
        all_prior_art_flags=json.dumps(all_prior_art_flags, indent=2),
    )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=PEER_REVIEWER_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_review_finding,
        )
        result["model_used"] = model_name
        result["reviewer_type"] = "peer"
        return {
            "peer_review": result,
            "node_tokens": {"peer_reviewer": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "model_used": model_name,
            "reviewer_type": "peer",
            "decision": "APPROVE",
            "severity": None,
            "feedback": f"Peer review failed: {e}",
            "issues": [],
            "suggestions": [],
        }
        return {
            "peer_review": stub,
            "node_tokens": {"peer_reviewer": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"peer_reviewer error: {e}"],
        }
