# 🧬 Bio-Medical Research System

An autonomous, multi-agent orchestration system designed to replicate a high-rigor biomedical research laboratory. BMRS leverages Large Language Models (LLMs) to automate literature synthesis, hypothesis refinement, and experimental protocol design with integrated peer-review and safety validation cycles.

---

## 📖 Table of Contents
- [Core Innovation](#-core-innovation)
- [System Architecture](#-system-architecture)
- [Agent Orchestration](#-agent-orchestration)
- [Technical Stack](#-technical-stack)
- [Getting Started](#-getting-started)
- [Usage Modes](#-usage-modes)
- [Evaluation & Metrics](#-evaluation--metrics)
- [Project Structure](#-project-structure)

---

## 🚀 Core Innovation

Bio-Medical Research System moves beyond simple "chat with your PDF" solutions by implementing a **LangGraph-based Directed Acyclic Graph (DAG)** that enforces scientific rigor through:
- **Parallel Retrieval:** Three specialized junior agents search distinct high-impact domains (PubMed, ClinicalTrials.gov, Regulatory/Preprint archives).
- **Iterative Refinement:** A dedicated "Refiner" agent transforms raw findings into technically dense hypotheses with molecular targets and biomarkers.
- **Closed-Loop Validation:** Independent Scientific and Safety reviewers can trigger up to three revision cycles, ensuring the protocol meets institutional standards before reaching the PI.

---

## 🏗 System Architecture

```mermaid
graph TD
    START((Start)) --> J1[Junior 1: PubMed]
    START --> J2[Junior 2: ClinicalTrials]
    START --> J3[Junior 3: Preprints/FDA]
    
    J1 & J2 & J3 --> SUP[Supervisor: Synthesis]
    SUP --> REF[Hypothesis Refiner]
    REF --> DES[Protocol Designer]
    
    DES --> PR[Peer Reviewer]
    DES --> SO[Safety Officer]
    
    PR & SO --> ROUTE{Review Router}
    
    ROUTE -- CRITICAL --> REF
    ROUTE -- MAJOR --> DES
    ROUTE -- APPROVE/MINOR --> PI[Principal Investigator]
    
    PI --> EVAL[LLM Evaluator]
    EVAL --> END((End))
```

---

## 🤖 Agent Orchestration

The system employs **11 specialized agents**, each configured with specific thinking budgets and temperature settings via the `Gemini v1alpha` API:

| Role | Agent ID | Focus Area | Model |
| :--- | :--- | :--- | :--- |
| **Retrieval** | `junior_1-3` | ReAct search loop across specialized domains | Gemini 3.1 Flash Lite |
| **Fusion** | `supervisor` | Cross-hypothesis tension resolution | Gemini 2.5 Flash Lite |
| **Reasoning** | `refiner` | Molecular targets, biomarkers, and dose rationale | Gemini 3 Flash |
| **Engineering** | `designer` | Step-by-step experimental procedures | Gemini 3 Flash |
| **Validation** | `reviewer/safety`| Methodology rigor and ethical compliance | Gemini 3.1 Flash Lite |
| **Judgment** | `PI` | GO/NO-GO verdict and risk assessment | Gemini 3 Flash |
| **Audit** | `evaluator` | Independent scoring of pipeline precision/recall | Gemini 3 Flash |

### **Detailed Agent Breakdown**

#### **1. Junior Researcher 1 (Literature Specialist)**
*   **Domain:** PubMed / NCBI
*   **Methodology:** Employs a ReAct (Reasoning and Acting) loop to perform iterative searches.
*   **Function:** Conducts deep dives into peer-reviewed biomedical literature to identify historical precedents and established biological mechanisms.

#### **2. Junior Researcher 2 (Clinical Trial Specialist)**
*   **Domain:** ClinicalTrials.gov
*   **Methodology:** Analyzes past and ongoing human studies.
*   **Function:** Evaluates study designs, inclusion/exclusion criteria, and trial outcomes to ensure the proposed research is grounded in clinical feasibility.

#### **3. Junior Researcher 3 (Regulatory & Preprint Specialist)**
*   **Domain:** bioRxiv, medRxiv, WHO, FDA
*   **Methodology:** Captures "gray literature" and regulatory directives.
*   **Function:** Identifies emerging trends and safety signals that have not yet reached major peer-reviewed journals, providing a "leading-edge" perspective.

#### **4. Supervisor (Synthesis Engine)**
*   **Function:** Acts as a meta-analyzer. It receives the three independent junior hypotheses and performs a "tension resolution" exercise—identifying contradictions in data and fusing the most robust evidence into a single unified hypothesis.

#### **5. Hypothesis Refiner (Deep Reasoning)**
*   **Function:** Enhances the unified hypothesis with technical precision. It specifies the exact molecular targets (e.g., specific receptors or pathways), identifies surrogate biomarkers for efficacy, and provides the dosing rationale.

#### **6. Protocol Designer (Scientific Architect)**
*   **Function:** Translates the refined hypothesis into a formal experimental protocol. It defines the study type (e.g., Double-Blind RCT), cohort sizing, and produces a granular, step-by-step experiment timeline.

#### **7. Peer Reviewer (Methodology Critic)**
*   **Function:** Simulates the scientific peer-review process. It critically evaluates the Protocol Designer's work for methodological flaws, unrealistic timelines, or missing control groups.

#### **8. Safety Officer (Ethical & Regulatory Auditor)**
*   **Function:** Evaluates the protocol through the lens of bioethics and patient safety. It flags potential toxicities, drug-drug interactions, and ensures the plan aligns with regulatory safety standards.

#### **9. Principal Investigator (Final Authority)**
*   **Function:** The decision-maker. It synthesizes the hypothesis, protocol, and the critiques from both reviewers to issue a final **GO / NO-GO / CONDITIONAL-GO** verdict, including a projected budget in INR.

#### **10. Evaluator (Independent Auditor)**
*   **Function:** An external LLM judge that scores the entire pipeline run. It provides an objective assessment of scientific rigor, precision, and recall, alongside a full audit of token costs and processing latency.

---

## 🛠 Technical Stack

### **Backend**
- **Orchestration:** [LangGraph](https://github.com/langchain-ai/langgraph)
- **Framework:** FastAPI (Asynchronous SSE Streaming)
- **Models:** Google Gemini 3 (Experimental Preview)
- **Search:** Tavily API (Biomedical Domain Filters)
- **Dependency Management:** [uv](https://github.com/astral-sh/uv)

### **Frontend**
- **Framework:** React 19 + TypeScript
- **Styling:** Vanilla CSS + Tailwind CSS
- **Visualization:** Real-time state progress bars & Score distribution charts
- **Export:** Integrated PDF report generator

---

## 🏁 Getting Started

### **1. Environment Setup**
Ensure you have Python 3.12+ and Node.js installed.

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/bio-medical-research-system.git
cd bio-medical-research-system

# Install Python dependencies
uv sync

# Configure Environment
cp .env.example .env # Or create manually
```

### **2. API Configuration**
Add your keys to the `.env` file:
```env
GOOGLE_API_KEY=your_gemini_key
TAVILY_API_KEY=your_tavily_key
```

### **3. Execution**

**Backend Server:**
```bash
uv run uvicorn src.api:app --reload --port 8000
```

**Frontend Development:**
```bash
cd frontend
npm install
npm run dev
```

---

## ⌨️ Usage Modes

### **Interactive Web UI**
Navigate to `http://localhost:5173` to enter a research question. Watch the real-time agent updates and download the final comprehensive PDF report.

### **CLI (Researcher Mode)**
```bash
uv run python main.py --question "Can GLP-1 agonists be used to treat Parkinson's disease?"
```

### **API Access**
The backend exposes a streaming SSE endpoint:
```bash
curl -N "http://localhost:8000/run?question=Your+Question"
```

---

## 📊 Evaluation & Metrics

The `evaluator` node provides an automated audit of every research run:
- **Scientific Rigor:** Depth of methodology.
- **Precision:** Alignment of findings with the gathered evidence.
- **Recall:** Percentage of identified knowledge gaps addressed.
- **Resource Analytics:** Real-time tracking of token usage (Input/Output) and per-agent latency in INR/Seconds.

---

## 📂 Project Structure

```text
├── src/
│   ├── agents/          # Individual agent logic & node definitions
│   ├── pipeline.py      # LangGraph state machine & wiring
│   ├── prompts.py       # Reconstructed high-precision prompt templates
│   ├── schemas.py       # Pydantic DTOs and PipelineState definitions
│   ├── tools.py         # Search utilities (Tavily + ReAct loop)
│   └── api.py           # FastAPI streaming implementation
├── frontend/
│   ├── src/             # React application
│   └── vite.config.ts   # Proxy and build configurations
└── main.py              # CLI entry point
```

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
