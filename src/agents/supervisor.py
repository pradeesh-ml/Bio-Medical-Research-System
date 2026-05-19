
import json

from src.config import get_cached_llm, get_model_name
from src.prompts import SUPERVISOR_SYSTEM, SUPERVISOR_USER
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_synthesis

def supervisor_node(state: PipelineState) -> dict:
    llm = get_cached_llm("supervisor")
    model_name = get_model_name("supervisor")

    def _top_sources(h: dict, n: int = 5) -> dict:
        srcs = h.get("sources", [])
        if len(srcs) > n:
            h = {**h, "sources": sorted(srcs, key=lambda s: s.get("relevance", 0.0), reverse=True)[:n]}
        return h

    h1 = _top_sources(state.get("hypothesis_junior_1") or {})
    h2 = _top_sources(state.get("hypothesis_junior_2") or {})
    h3 = _top_sources(state.get("hypothesis_junior_3") or {})

    user_prompt = SUPERVISOR_USER.format(
        hypothesis_object_1=json.dumps(h1, indent=2),
        hypothesis_object_2=json.dumps(h2, indent=2),
        hypothesis_object_3=json.dumps(h3, indent=2),
    )

    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=SUPERVISOR_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_synthesis,
        )
        result["model_used"] = model_name
        return {
            "synthesis": result,
            "node_tokens": {"supervisor": {"prompt": pt, "completion": ct, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "model_used": model_name,
            "unified_hypothesis": f"Synthesis failed: {e}",
            "confidence": 0.0,
            "merged_mechanism": "Unknown",
            "key_tensions": [],
            "recommended_focus": "Unknown",
            "top_sources": [],
            "prior_art_flags": [],
        }
        return {
            "synthesis": stub,
            "node_tokens": {"supervisor": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"supervisor error: {e}"],
        }
