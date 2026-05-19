
from typing import Optional

from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.text import Text

console = Console()

NODE_NAMES = {
    "junior_1":               "Junior Researcher 1 (PubMed)",
    "junior_2":               "Junior Researcher 2 (ClinicalTrials)",
    "junior_3":               "Junior Researcher 3 (Preprints & Regulatory)",
    "supervisor":             "Supervisor (Synthesis)",
    "hypothesis_refiner":     "Hypothesis Refiner",
    "protocol_designer":      "Protocol Designer",
    "peer_reviewer":          "Peer Reviewer",
    "safety_officer":         "Safety Officer",
    "review_router_node":     "Review Router",
    "principal_investigator": "Principal Investigator (Final Report)",
    "evaluator":              "Evaluator (LLM Judge)",
}

SEVERITY_COLORS = {
    "APPROVE":  "green",
    "MINOR":    "yellow",
    "MAJOR":    "orange3",
    "CRITICAL": "red",
}

VERDICT_COLORS = {
    "GO":             "green",
    "CONDITIONAL-GO": "yellow",
    "NO-GO":          "red",
}

def display_pipeline_start(question: str) -> None:
    console.print(
        Panel(
            f"[bold cyan]{question}[/bold cyan]",
            title="[bold]Biomedical Research Pipeline[/bold]",
            subtitle="9-Agent Pharmaceutical Research System",
            border_style="cyan",
            padding=(1, 2),
        )
    )
    console.print()

def display_node_complete(node_name: str, delta: dict) -> None:
    label = NODE_NAMES.get(node_name, node_name)
    errors = delta.get("errors", [])
    if errors:
        console.print(f"  [yellow]⚠[/yellow]  [bold]{label}[/bold] completed with warnings")
    else:
        console.print(f"  [green]✓[/green]  [bold]{label}[/bold] completed")

def display_hypothesis_table(hypotheses: list[Optional[dict]]) -> None:
    table = Table(
        title="Step 1 — Parallel Hypotheses",
        show_header=True,
        header_style="bold magenta",
        expand=True,
    )
    table.add_column("Agent", style="bold", width=28)
    table.add_column("Hypothesis", ratio=3)
    table.add_column("Confidence", justify="center", width=12)
    table.add_column("Sources", justify="center", width=8)

    labels = [
        "Junior 1 (PubMed)",
        "Junior 2 (ClinicalTrials)",
        "Junior 3 (Preprints/Regulatory)",
    ]
    for label, h in zip(labels, hypotheses):
        if not h:
            table.add_row(label, "[dim]No data[/dim]", "[dim]—[/dim]", "[dim]—[/dim]")
            continue
        conf = h.get("confidence", 0.0)
        if conf >= 0.6:
            conf_text = Text(f"{conf:.2f}", style="green bold")
        elif conf >= 0.4:
            conf_text = Text(f"{conf:.2f}", style="yellow bold")
        else:
            conf_text = Text(f"{conf:.2f}", style="red bold")
        src_count = str(len(h.get("sources", [])))
        table.add_row(label, h.get("hypothesis", "—"), conf_text, src_count)

    console.print(table)
    console.print()

def display_synthesis(synthesis: Optional[dict]) -> None:
    if not synthesis:
        return
    tensions = synthesis.get("key_tensions", [])
    tension_text = ""
    if tensions:
        tension_lines = "\n".join(f"  • {t}" for t in tensions)
        tension_text = f"\n\n[bold red]Key Tensions:[/bold red]\n{tension_lines}"

    conf = synthesis.get("confidence", 0.0)
    body = (
        f"[bold]Unified Hypothesis:[/bold] {synthesis.get('unified_hypothesis', '—')}\n"
        f"[bold]Confidence:[/bold] {conf:.2f}\n"
        f"[bold]Merged Mechanism:[/bold] {synthesis.get('merged_mechanism', '—')}\n"
        f"[bold]Recommended Focus:[/bold] {synthesis.get('recommended_focus', '—')}"
        f"{tension_text}"
    )
    console.print(
        Panel(body, title="[bold]Step 2 — Supervisor Synthesis[/bold]", border_style="blue")
    )
    console.print()

def display_refined_hypothesis(refined: Optional[dict]) -> None:
    if not refined:
        return
    biomarkers = refined.get("biomarkers", [])
    biomarker_text = ", ".join(biomarkers) if biomarkers else "—"
    body = (
        f"[bold]Refined Target:[/bold] {refined.get('refined_target', '—')}\n"
        f"[bold]Mechanism:[/bold] {refined.get('refined_mechanism', '—')}\n"
        f"[bold]Patient Population:[/bold] {refined.get('patient_population', '—')}\n"
        f"[bold]Biomarkers:[/bold] {biomarker_text}\n"
        f"[bold]Dose Rationale:[/bold] {refined.get('dose_rationale', '—')}\n"
        f"[bold]Primary Failure Mode:[/bold] {refined.get('primary_failure_mode', '—')}"
    )
    console.print(
        Panel(body, title="[bold]Step 3 — Hypothesis Refinement[/bold]", border_style="magenta")
    )
    console.print()

def display_protocol(protocol: Optional[dict]) -> None:
    if not protocol:
        return
    dosing = protocol.get("dosing", {})
    cohort = protocol.get("cohort", {})
    dose_str = (
        f"{dosing.get('dose', '—')} {dosing.get('route', '')} "
        f"{dosing.get('frequency', '')} x {dosing.get('duration', '')}"
    ).strip()
    safety = protocol.get("safety_considerations", [])
    safety_text = "\n".join(f"  • {s}" for s in safety) if safety else "  —"
    cost = protocol.get("estimated_cost_inr")
    cost_str = f"₹{cost:,.0f}" if isinstance(cost, (int, float)) else (cost or "Unknown")
    body = (
        f"[bold]Study Type:[/bold] {protocol.get('study_type', '—')}\n"
        f"[bold]Target / Indication:[/bold] {protocol.get('target', '—')} — {protocol.get('indication', '—')}\n"
        f"[bold]Dosing:[/bold] {protocol.get('dosing', {}).get('compound', '—')} — {dose_str}\n"
        f"[bold]Cohort:[/bold] n={cohort.get('size', '—')} | "
        f"Control: {protocol.get('control_condition', '—')}\n"
        f"[bold]Primary Endpoint:[/bold] {protocol.get('primary_endpoint', '—')}\n"
        f"[bold]Timeline:[/bold] {protocol.get('timeline_weeks', '—')} weeks\n"
        f"[bold]Estimated Cost:[/bold] {cost_str}\n"
        f"[bold]Safety Considerations:[/bold]\n{safety_text}"
    )
    console.print(
        Panel(body, title="[bold]Step 4 — Experimental Protocol[/bold]", border_style="cyan")
    )

    steps = protocol.get("experiment_steps", [])
    if steps:
        console.print("[bold cyan]  Step-by-Step Procedure[/bold cyan]")
        for step in steps:
            phase = step.get("phase", "")
            title = step.get("title", "")
            duration = f"  [{step['duration']}]" if step.get("duration") else ""
            party = f"  ({step['responsible_party']})" if step.get("responsible_party") else ""
            console.print(
                f"  [bold]{step.get('step_number', '?'):>2}.[/bold] "
                f"[cyan]{phase}[/cyan]{duration}{party}  [bold white]{title}[/bold white]"
            )
            desc = step.get("description", "")
            if desc:
                console.print(f"      [dim]{desc}[/dim]")
            output = step.get("expected_output")
            if output:
                console.print(f"      [green]→ {output}[/green]")
        console.print()

def display_review_rounds(review_rounds: list[dict]) -> None:
    if not review_rounds:
        return
    for rnd in review_rounds:
        severity = rnd.get("combined_severity", "APPROVE")
        color = SEVERITY_COLORS.get(severity, "white")
        routed = rnd.get("routed_to", "principal_investigator")
        body = (
            f"[bold]Round:[/bold] {rnd.get('round_number', '?')}  "
            f"[bold]Peer:[/bold] {rnd.get('peer_severity') or 'APPROVE'}  "
            f"[bold]Safety:[/bold] {rnd.get('safety_severity') or 'APPROVE'}  "
            f"[bold]Combined:[/bold] [{color} bold]{severity}[/{color} bold]  "
            f"[bold]→[/bold] {routed}"
        )
        console.print(
            Panel(
                body,
                title=f"[bold]Review Round {rnd.get('round_number', '?')}[/bold]",
                border_style=color,
                padding=(0, 2),
            )
        )
    console.print()

def display_final_report(report: Optional[dict]) -> None:
    if not report:
        return

    verdict = report.get("verdict", "NO-GO")
    color = VERDICT_COLORS.get(verdict, "white")

    cost = report.get("estimated_cost_inr")
    cost_str = f"₹{cost:,.0f}" if isinstance(cost, (int, float)) else (cost or "Unknown")
    verdict_body = (
        f"[bold]Verdict:[/bold] [{color} bold]{verdict}[/{color} bold]\n"
        f"[bold]Estimated Cost:[/bold] {cost_str}\n\n"
        f"[bold]Rationale:[/bold]\n{report.get('rationale', '—')}"
    )
    console.print(
        Panel(
            verdict_body,
            title="[bold]Principal Investigator — Final Report[/bold]",
            border_style=color,
            padding=(1, 2),
        )
    )
    console.print()

    body = (
        f"[bold]Refined Hypothesis:[/bold]\n{report.get('refined_hypothesis_summary', '—')}\n\n"
        f"[bold]Protocol:[/bold]\n{report.get('protocol_summary', '—')}"
    )
    console.print(Panel(body, title="[bold]Research Summary[/bold]", border_style="blue"))
    console.print()

    findings = report.get("key_findings", [])
    if findings:
        console.print("[bold underline]Key Findings:[/bold underline]")
        for i, f in enumerate(findings, 1):
            console.print(f"  [cyan]{i}.[/cyan] {f}")
        console.print()

    risks = report.get("critical_risks", [])
    if risks:
        console.print("[bold underline]Critical Risks:[/bold underline]")
        for risk in risks:
            console.print(f"  [red]•[/red] {risk}")
        console.print()

    considerations = report.get("review_considerations", [])
    if considerations:
        console.print("[bold underline]Review Considerations:[/bold underline]")
        for c in considerations:
            console.print(f"  [yellow]•[/yellow] {c}")
        console.print()

    steps = report.get("recommended_next_steps", [])
    if steps:
        console.print("[bold underline]Recommended Next Steps:[/bold underline]")
        for i, step in enumerate(steps, 1):
            console.print(f"  [green]{i}.[/green] {step}")
        console.print()

def display_evaluation(evaluation: Optional[dict]) -> None:
    if not evaluation:
        return

    def score_bar(v: float) -> str:
        filled = round(v * 20)
        bar = "█" * filled + "░" * (20 - filled)
        color = "green" if v >= 0.75 else "yellow" if v >= 0.50 else "red"
        return f"[{color}]{bar}[/{color}] {v:.2f}"

    body = (
        f"[bold]Overall Quality:[/bold]   {score_bar(evaluation.get('overall_quality', 0))}\n"
        f"[bold]Scientific Rigor:[/bold]  {score_bar(evaluation.get('scientific_rigor', 0))}\n"
        f"[bold]Precision:[/bold]         {score_bar(evaluation.get('precision', 0))}\n"
        f"[bold]Recall:[/bold]            {score_bar(evaluation.get('recall', 0))}\n\n"
        f"[bold]Judge Reasoning:[/bold]\n{evaluation.get('judge_reasoning', '—')}\n\n"
        f"[bold]Latency:[/bold] {evaluation.get('total_latency_seconds', 0):.1f}s  "
        f"[bold]Cost:[/bold] ₹{evaluation.get('total_cost_inr', 0):.4f}  "
        f"[bold]Tokens:[/bold] {evaluation.get('total_tokens', {}).get('total', 0):,}"
    )
    console.print(
        Panel(body, title="[bold]Step 7 — Pipeline Evaluation (LLM Judge)[/bold]", border_style="magenta")
    )
    console.print()

def display_errors(errors: list[str]) -> None:
    if not errors:
        return
    body = "\n".join(f"• {e}" for e in errors)
    console.print(
        Panel(body, title="[bold red]Pipeline Errors[/bold red]", border_style="red")
    )
    console.print()

def display_full_results(final_state: dict) -> None:

    hypotheses = [
        final_state.get("hypothesis_junior_1"),
        final_state.get("hypothesis_junior_2"),
        final_state.get("hypothesis_junior_3"),
    ]
    if any(h is not None for h in hypotheses):
        display_hypothesis_table(hypotheses)

    synthesis = final_state.get("synthesis")
    if synthesis:
        display_synthesis(synthesis)

    refined = final_state.get("refined_hypothesis")
    if refined:
        display_refined_hypothesis(refined)

    protocol = final_state.get("protocol")
    if protocol:
        display_protocol(protocol)

    review_rounds = final_state.get("review_rounds") or []
    if review_rounds:
        display_review_rounds(review_rounds)

    report = final_state.get("final_report")
    if report:
        display_final_report(report)

    evaluation = final_state.get("evaluation")
    if evaluation:
        display_evaluation(evaluation)

    errors = final_state.get("errors") or []
    if errors:
        display_errors(errors)
