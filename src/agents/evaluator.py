
import json
import time

from src.config import calculate_cost, get_cached_llm, get_model_name
from src.prompts import EVALUATOR_SYSTEM, EVALUATOR_USER
from src.retry import call_agent_with_retry
from src.schemas import PipelineState, validate_evaluation

def evaluator_node(state: PipelineState) -> dict:

    llm = get_cached_llm("evaluator")
    model_name = get_model_name("evaluator")

    user_prompt = EVALUATOR_USER.format(
        research_question=state.get("research_question", ""),
        hypothesis_junior_1=json.dumps(state.get("hypothesis_junior_1") or {}, indent=2),
        hypothesis_junior_2=json.dumps(state.get("hypothesis_junior_2") or {}, indent=2),
        hypothesis_junior_3=json.dumps(state.get("hypothesis_junior_3") or {}, indent=2),
        refined_hypothesis=json.dumps(state.get("refined_hypothesis") or {}, indent=2),
        protocol=json.dumps(state.get("protocol") or {}, indent=2),
        peer_review=json.dumps(state.get("peer_review") or {}, indent=2),
        safety_review=json.dumps(state.get("safety_review") or {}, indent=2),
        final_report=json.dumps(state.get("final_report") or {}, indent=2),
    )

    t_eval_start = time.perf_counter()
    try:
        result, pt, ct = call_agent_with_retry(
            llm=llm,
            system_prompt=EVALUATOR_SYSTEM,
            user_prompt=user_prompt,
            schema_validator=validate_evaluation,
        )
    except Exception as e:
        result = {
            "overall_quality": 0.0,
            "scientific_rigor": 0.0,
            "precision": 0.0,
            "recall": 0.0,
            "judge_reasoning": f"Evaluation failed: {e}",
            "strengths": [],
            "weaknesses": [str(e)],
        }
        pt, ct = 0, 0
    evaluator_latency = time.perf_counter() - t_eval_start

    node_latencies: dict = dict(state.get("node_latencies") or {})
    node_tokens: dict = dict(state.get("node_tokens") or {})

    node_tokens["evaluator"] = {"prompt": pt, "completion": ct, "model": model_name}
    node_latencies["evaluator"] = evaluator_latency

    cost_breakdown: dict[str, float] = {}
    total_prompt = 0
    total_completion = 0
    for agent_id, tok in node_tokens.items():
        p = tok.get("prompt", 0)
        c = tok.get("completion", 0)
        m = tok.get("model", "")
        total_prompt += p
        total_completion += c
        cost_breakdown[agent_id] = calculate_cost(p, c, model=m)

    total_latency = sum(node_latencies.values())
    total_cost = sum(cost_breakdown.values())

    result.update({
        "total_latency_seconds": round(total_latency, 2),
        "agent_latencies": {k: round(v, 2) for k, v in node_latencies.items()},
        "total_cost_inr": round(total_cost, 6),
        "cost_breakdown": {k: round(v, 6) for k, v in cost_breakdown.items()},
        "total_tokens": {
            "prompt": total_prompt,
            "completion": total_completion,
            "total": total_prompt + total_completion,
        },
    })

    return {
        "evaluation": result,
        "node_tokens": {"evaluator": {"prompt": pt, "completion": ct, "model": model_name}},
        "errors": [],
    }
