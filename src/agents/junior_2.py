
from src.config import get_cached_llm, get_model_name
from src.prompts import JUNIOR_2_SYSTEM, JUNIOR_2_USER
from src.retry import parse_or_retry
from src.schemas import PipelineState, validate_hypothesis
from src.tools import react_junior_agent

def junior_2_node(state: PipelineState) -> dict:
    llm = get_cached_llm("junior_2")
    model_name = get_model_name("junior_2")
    question = state["research_question"]
    user_prompt = JUNIOR_2_USER.format(research_question=question)

    try:
        raw_text, pt1, ct1 = react_junior_agent(
            llm=llm,
            system_prompt=JUNIOR_2_SYSTEM,
            research_question=user_prompt,
            agent_id="junior_2",
        )
        result, pt2, ct2 = parse_or_retry(
            raw_text=raw_text,
            llm=llm,
            system_prompt=JUNIOR_2_SYSTEM,
            original_user_prompt=user_prompt,
            schema_validator=validate_hypothesis,
        )
        result["model_used"] = model_name
        return {
            "hypothesis_junior_2": result,
            "all_sources": result.get("sources", []),
            "all_prior_art_flags": result.get("prior_art_flags", []),
            "all_knowledge_gaps": result.get("knowledge_gaps", []),
            "node_tokens": {"junior_2": {"prompt": pt1 + pt2, "completion": ct1 + ct2, "model": model_name}},
            "errors": [],
        }
    except Exception as e:
        stub = {
            "agent": "junior_2",
            "model_used": model_name,
            "hypothesis": "Unable to generate hypothesis — see errors",
            "confidence": 0.1,
            "mechanism": "Unknown",
            "evidence_summary": f"Junior 2 failed: {e}",
            "sources": [],
            "prior_art_flags": [],
            "knowledge_gaps": [str(e)],
        }
        return {
            "hypothesis_junior_2": stub,
            "all_sources": [],
            "all_prior_art_flags": [],
            "all_knowledge_gaps": [],
            "node_tokens": {"junior_2": {"prompt": 0, "completion": 0, "model": model_name}},
            "errors": [f"junior_2 error: {e}"],
        }
