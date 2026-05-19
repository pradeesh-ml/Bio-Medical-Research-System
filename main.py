import argparse
import json
import os
import sys
import time
from datetime import datetime

from src.display import console,display_full_results,display_node_complete,display_pipeline_start
from src.pipeline import stream_pipeline

def parse_args() -> str:
    parser = argparse.ArgumentParser(
        description="Biomedical Research Pipeline"
    )
    parser.add_argument(
        "question",
        nargs="?",
        help="Research question (e.g. 'Can metformin treat Alzheimer\\'s disease?')",
    )
    parser.add_argument(
        "--question", "-q",
        dest="question_flag",
        default=None,
        help="Research question (alternative flag form)",
    )
    args = parser.parse_args()

    question = (args.question or args.question_flag or "").strip()
    if not question:
        question = console.input(
            "[bold cyan]Enter research question:[/bold cyan] "
        ).strip()
    if not question:
        console.print("[red]No research question provided. Exiting.[/red]")
        sys.exit(1)
    if len(question) < 10:
        console.print("[red]Question too short — please enter at least 10 characters.[/red]")
        sys.exit(1)

    return question

def main() -> None:
    question = parse_args()
    display_pipeline_start(question)

    final_state: dict = {}
    accumulated: dict = {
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
        "all_sources": [],
        "all_prior_art_flags": [],
        "all_knowledge_gaps": [],
        "review_rounds": [],
        "errors": [],
        "retry_counts": {},
    }

    console.print("[bold]Running pipeline...[/bold]\n")

    pipeline_start = time.time()

    try:
        for node_name, delta in stream_pipeline(question):
            elapsed = time.time() - pipeline_start
            display_node_complete(node_name, delta)
            console.print(f"      [dim]({elapsed:.1f}s elapsed)[/dim]")
            for k, v in delta.items():
                if isinstance(v, list) and isinstance(accumulated.get(k), list):
                    accumulated[k] = accumulated[k] + v
                elif v is not None:
                    accumulated[k] = v
        final_state = accumulated
    except KeyboardInterrupt:
        console.print("\n[yellow]Pipeline interrupted by user.[/yellow]")
        sys.exit(0)
    except Exception as e:
        console.print(f"\n[red]Pipeline failed: {e}[/red]")
        raise

    total_elapsed = time.time() - pipeline_start
    console.print(f"\n[dim]Pipeline completed in {total_elapsed:.1f}s[/dim]\n")

    display_full_results(final_state)
    save_results(question, final_state, total_elapsed)

def save_results(question: str, state: dict, elapsed: float) -> None:

    os.makedirs("results", exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"results/{timestamp}.json"
    payload = {
        "question": question,
        "elapsed_seconds": round(elapsed, 1),
        "timestamp": datetime.now().isoformat(),
        "state": state,
    }
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    console.print(f"[dim]Results saved → {filename}[/dim]")

if __name__ == "__main__":
    main()
