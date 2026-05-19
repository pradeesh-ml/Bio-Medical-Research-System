import json
import re
from typing import Callable, Optional

from langchain_core.messages import HumanMessage, SystemMessage

def call_agent_with_retry(llm,system_prompt: str,user_prompt: str,schema_validator: Optional[Callable[[dict], None]] = None,max_retries: int = 3,) -> tuple[dict, int, int]:

    correction_suffix = ""
    total_prompt = 0
    total_completion = 0

    for attempt in range(max_retries):
        full_user = user_prompt + correction_suffix
        messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=full_user),
        ]
        response = llm.invoke(messages)
        total_prompt += response.prompt_tokens
        total_completion += response.completion_tokens
        raw = response.content if hasattr(response, "content") else str(response)

        cleaned = re.sub(r"```json|```", "", raw).strip()
        json_match = re.search(r"\{.*\}", cleaned, re.DOTALL)

        if not json_match:
            correction_suffix = (
                f"\n\nAttempt {attempt + 1} failed: no JSON object found. "
                "Respond ONLY with a JSON object starting with { and ending with }."
            )
            continue

        try:
            obj = json.loads(json_match.group())
            if schema_validator:
                schema_validator(obj)
            return obj, total_prompt, total_completion
        except json.JSONDecodeError as e:
            correction_suffix = (
                f"\n\nAttempt {attempt + 1} failed: invalid JSON. Error: {e}. "
                "Fix and return ONLY the corrected JSON object."
            )
        except Exception as e:
            correction_suffix = (
                f"\n\nAttempt {attempt + 1} failed: schema validation error: {e}. "
                "Fix the missing or incorrect fields and return the corrected JSON."
            )

    raise RuntimeError(f"Agent failed to return valid JSON after {max_retries} retries.")

def parse_or_retry(raw_text: str,llm,system_prompt: str,original_user_prompt: str,schema_validator: Optional[Callable[[dict], None]] = None,) -> tuple[dict, int, int]:

    cleaned = re.sub(r"```json|```", "", raw_text).strip()
    json_match = re.search(r"\{.*\}", cleaned, re.DOTALL)

    if json_match:
        try:
            obj = json.loads(json_match.group())
            if schema_validator:
                schema_validator(obj)
            return obj, 0, 0
        except Exception:
            pass

    user_prompt_with_context = (
        original_user_prompt
        + f"\n\nYour previous attempt produced malformed output. Fix the JSON "
        f"and return ONLY a valid JSON object starting with {{ and ending with }}.\n\n"
        f"Previous output (first 2000 chars):\n{raw_text[:2000]}"
    )
    return call_agent_with_retry(
        llm=llm,
        system_prompt=system_prompt,
        user_prompt=user_prompt_with_context,
        schema_validator=schema_validator,
    )
