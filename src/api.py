import asyncio
import json
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, StreamingResponse
from src.pipeline import stream_pipeline

app = FastAPI(
    title="Biomedical Research Pipeline API",
    description="LangGraph multi-agent pipeline for biomedical hypothesis generation and evaluation.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

_executor = ThreadPoolExecutor(max_workers=4)

@app.get("/", include_in_schema=False)
async def root() -> RedirectResponse:
    return RedirectResponse(url="/docs")

@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}

@app.get(
    "/run",
    summary="Run the pipeline (streaming)",
    description=(
        "Streams pipeline results as Server-Sent Events. "
        "Each event is a JSON object with `node` and `delta` keys. "
        "Final event is `data: [DONE]`."
    ),
)
async def run_pipeline_stream(question: str) -> StreamingResponse:
    if not question or not question.strip():
        raise HTTPException(status_code=400, detail="question must not be empty")

    async def generate():
        loop = asyncio.get_event_loop()
        queue: asyncio.Queue = asyncio.Queue()

        def _run():
            try:
                for node_name, delta in stream_pipeline(question.strip()):
                    try:
                        serialised = json.dumps({"node": node_name, "delta": delta})
                    except TypeError:
                        serialised = json.dumps({"node": node_name, "delta": str(delta)})
                    loop.call_soon_threadsafe(queue.put_nowait, serialised)
            except Exception as exc:
                loop.call_soon_threadsafe(
                    queue.put_nowait, json.dumps({"error": str(exc)})
                )
            finally:
                loop.call_soon_threadsafe(queue.put_nowait, None)

        loop.run_in_executor(_executor, _run)

        while True:
            item = await queue.get()
            if item is None:
                yield "data: [DONE]\n\n"
                break
            yield f"data: {item}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
