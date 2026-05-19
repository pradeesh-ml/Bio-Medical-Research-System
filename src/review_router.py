from src.schemas import PipelineState

MAX_REVISIONS = 3

SEVERITY_ORDER = {"APPROVE": 0, "MINOR": 1, "MAJOR": 2, "CRITICAL": 3}

def combined_severity(peer: dict, safety: dict) -> str:

    p = peer.get("severity") or "APPROVE"
    s = safety.get("severity") or "APPROVE"
    if peer.get("decision") == "APPROVE":
        p = "APPROVE"
    if safety.get("decision") == "APPROVE":
        s = "APPROVE"
    return p if SEVERITY_ORDER.get(p, 0) >= SEVERITY_ORDER.get(s, 0) else s

def review_router_node(state: PipelineState) -> dict:

    peer = state.get("peer_review") or {}
    safety = state.get("safety_review") or {}
    revision_count = state.get("revision_count", 0)

    severity = combined_severity(peer, safety)
    new_revision_count = revision_count + 1

    review_feedback = {
        "combined_severity": severity,
        "revision_number": new_revision_count,
        "peer_findings": peer.get("issues", []),
        "peer_recommendations": peer.get("suggestions", []),
        "peer_feedback": peer.get("feedback", ""),
        "safety_findings": safety.get("issues", []),
        "safety_recommendations": safety.get("suggestions", []),
        "safety_feedback": safety.get("feedback", ""),
    }

    if new_revision_count >= MAX_REVISIONS:
        routed_to = "principal_investigator"
    elif severity == "CRITICAL":
        routed_to = "hypothesis_refiner"
    elif severity == "MAJOR":
        routed_to = "protocol_designer"
    else:
        routed_to = "principal_investigator"

    round_record = {
        "round_number": new_revision_count,
        "peer_severity": peer.get("severity"),
        "safety_severity": safety.get("severity"),
        "combined_severity": severity,
        "routed_to": routed_to,
    }

    return {
        "revision_count": new_revision_count,
        "current_severity": severity,
        "review_feedback": review_feedback,
        "review_rounds": [round_record],
    }

def route_after_review(state: PipelineState) -> str:

    revision_count = state.get("revision_count", 0)
    severity = state.get("current_severity", "APPROVE")

    if revision_count >= MAX_REVISIONS:
        return "principal_investigator"
    if severity == "CRITICAL":
        return "hypothesis_refiner"
    if severity == "MAJOR":
        return "protocol_designer"
    return "principal_investigator"
