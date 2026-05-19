
import time
from typing import Callable, Generator, Tuple

from langgraph.graph import END, START, StateGraph

from src.agents.evaluator import evaluator_node
from src.agents.hypothesis_refiner import hypothesis_refiner_node
from src.agents.junior_1 import junior_1_node
from src.agents.junior_2 import junior_2_node
from src.agents.junior_3 import junior_3_node
from src.agents.peer_reviewer import peer_reviewer_node
from src.agents.principal_investigator import principal_investigator_node
from src.agents.protocol_designer import protocol_designer_node
from src.agents.safety_officer import safety_officer_node
from src.agents.supervisor import supervisor_node
from src.review_router import review_router_node, route_after_review
from src.schemas import PipelineState

def timed_node(agent_id: str, node_fn: Callable) -> Callable:

    def wrapper(state: PipelineState) -> dict:
        t0 = time.perf_counter()
        result = node_fn(state)
        elapsed = time.perf_counter() - t0
        result.setdefault("node_latencies", {})
        result["node_latencies"] = {agent_id: elapsed}
        return result
    return wrapper

def buildgraph() -> StateGraph:
    builder = StateGraph(PipelineState)

    builder.add_node("junior_1",               timed_node("junior_1",               junior_1_node))
    builder.add_node("junior_2",               timed_node("junior_2",               junior_2_node))
    builder.add_node("junior_3",               timed_node("junior_3",               junior_3_node))
    builder.add_node("supervisor",             timed_node("supervisor",             supervisor_node))
    builder.add_node("hypothesis_refiner",     timed_node("hypothesis_refiner",     hypothesis_refiner_node))
    builder.add_node("protocol_designer",      timed_node("protocol_designer",      protocol_designer_node))
    builder.add_node("principal_investigator", timed_node("principal_investigator", principal_investigator_node))
    builder.add_node("evaluator",              timed_node("evaluator",              evaluator_node))

    builder.add_node("peer_reviewer",   timed_node("peer_reviewer",   peer_reviewer_node))
    builder.add_node("safety_officer",  timed_node("safety_officer",  safety_officer_node))
    builder.add_node("review_router_node", review_router_node)

    builder.add_edge(START, "junior_1")
    builder.add_edge(START, "junior_2")
    builder.add_edge(START, "junior_3")

    builder.add_edge(["junior_1", "junior_2", "junior_3"], "supervisor")

    builder.add_edge("supervisor", "hypothesis_refiner")
    builder.add_edge("hypothesis_refiner", "protocol_designer")

    builder.add_edge("protocol_designer", "peer_reviewer")
    builder.add_edge("protocol_designer", "safety_officer")

    builder.add_edge(["peer_reviewer", "safety_officer"], "review_router_node")

    builder.add_conditional_edges(
        "review_router_node",
        route_after_review,
        {
            "hypothesis_refiner": "hypothesis_refiner",
            "protocol_designer": "protocol_designer",
            "principal_investigator": "principal_investigator",
        },
    )

    builder.add_edge("principal_investigator", "evaluator")
    builder.add_edge("evaluator", END)

    return builder.compile()

graph = None

def getgraph():
    global graph
    if graph is None:
        graph = buildgraph()
    return graph

def initial_state(question: str) -> dict:
    return {
        "research_question": question,

        "hypothesis_junior_1": None,
        "hypothesis_junior_2": None,
        "hypothesis_junior_3": None,

        "synthesis": None,
        "refined_hypothesis": None,
        "protocol": None,

        "peer_review": None,
        "safety_review": None,
        "review_feedback": None,
        "current_severity": None,
        "revision_count": 0,

        "final_report": None,

        "evaluation": None,

        "all_sources": [],
        "all_prior_art_flags": [],
        "all_knowledge_gaps": [],
        "review_rounds": [],
        "errors": [],
        "retry_counts": {},

        "node_tokens": {},
        "node_latencies": {},
    }

def run_pipeline(question: str) -> PipelineState:

    graph = getgraph()
    return graph.invoke(initial_state(question))

def stream_pipeline(question: str) -> Generator[Tuple[str, dict], None, None]:

    graph = getgraph()
    for chunk in graph.stream(initial_state(question), stream_mode="updates"):
        for node_name, delta in chunk.items():
            yield node_name, delta
