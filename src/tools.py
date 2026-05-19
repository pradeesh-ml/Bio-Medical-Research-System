
import os
import re
from typing import List, Set

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from tavily import TavilyClient

tavily_client: TavilyClient | None = None

def _get_tavily() -> TavilyClient:
    global tavily_client
    if tavily_client is None:
        api_key = os.environ.get("TAVILY_API_KEY", "")
        if not api_key:
            raise KeyError("TAVILY_API_KEY not set in environment.")
        tavily_client = TavilyClient(api_key=api_key)
    return tavily_client

DOMAIN_MAP: dict[str, List[str]] = {
    "junior_1": ["pubmed.ncbi.nlm.nih.gov", "ncbi.nlm.nih.gov"],
    "junior_2": ["clinicaltrials.gov"],
    "junior_3": ["biorxiv.org", "medrxiv.org", "nature.com", "who.int", "fda.gov"],
}

def do_tavily_search(query: str, agent_id: str, seen_urls: Set[str]) -> str:

    tavily = _get_tavily()
    domains = DOMAIN_MAP.get(agent_id, [])

    search_kwargs: dict = {
        "query": query,
        "search_depth": "advanced",
        "max_results": 3,
        "include_answer": True,
        "timeout": 30,
    }
    if domains:
        search_kwargs["include_domains"] = domains

    results = tavily.search(**search_kwargs)

    answer = results.get("answer", "")
    items = results.get("results", [])
    context_parts = []

    if answer:
        context_parts.append(f"Summary: {answer}")

    for r in items:
        url = r.get("url", "")
        if url in seen_urls:
            continue
        seen_urls.add(url)
        title = r.get("title", "N/A")
        content = r.get("content", "")[:500]
        context_parts.append(f"[{title}] {url}\n{content}")

    return "\n\n".join(context_parts) if context_parts else "No results found."

def react_junior_agent(llm,system_prompt: str,research_question: str,agent_id: str,max_iters: int = 5,) -> tuple[str, int, int]:

    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=research_question),
    ]
    seen_urls: Set[str] = set()
    total_prompt = 0
    total_completion = 0

    for i in range(max_iters):
        response = llm.invoke(messages)
        total_prompt += response.prompt_tokens
        total_completion += response.completion_tokens
        text = response.content if hasattr(response, "content") else str(response)

        search_match = re.search(r"<search>(.*?)</search>", text, re.DOTALL)
        if search_match:
            query = search_match.group(1).strip()
            search_results = do_tavily_search(query, agent_id, seen_urls)
            messages.append(AIMessage(content=text))
            messages.append(
                HumanMessage(
                    content=(
                        f"Search results for '{query}':\n\n"
                        f"{search_results}\n\n"
                        "Continue your analysis."
                    )
                )
            )
        else:
            return text, total_prompt, total_completion

    raise RuntimeError(
        f"{agent_id} exceeded maximum search iterations ({max_iters}). "
        "The agent did not produce a final JSON response."
    )
