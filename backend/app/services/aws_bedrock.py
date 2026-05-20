"""AWS Bedrock integration for AI pitch generation."""
import json
from functools import lru_cache
from typing import Any, Optional

import boto3

from app.core.config import get_settings

settings = get_settings()


@lru_cache(maxsize=1)
def get_bedrock_runtime():
    region = settings.BEDROCK_REGION or settings.AWS_REGION
    return boto3.client("bedrock-runtime", region_name=region)


def invoke_claude(
    prompt: str,
    system: Optional[str] = None,
    max_tokens: int = 2048,
    model_id: Optional[str] = None,
) -> str:
    """Invoke Claude via Bedrock; returns generated text."""
    if not settings.ENABLE_BEDROCK:
        return _fallback_pitch_response(prompt)
    model_id = model_id or settings.BEDROCK_MODEL_ID
    client = get_bedrock_runtime()
    messages = [{"role": "user", "content": prompt}]
    body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": max_tokens,
        "messages": messages,
    }
    if system:
        body["system"] = system
    try:
        response = client.invoke_model(
            modelId=model_id,
            contentType="application/json",
            accept="application/json",
            body=json.dumps(body),
        )
        result = json.loads(response["body"].read())
        return result["content"][0]["text"]
    except Exception:
        return _fallback_pitch_response(prompt)


def _fallback_pitch_response(prompt: str) -> str:
    """Fallback when Bedrock is disabled or errors."""
    return (
        "[Pitch draft - Bedrock not configured or error]\n\n"
        "Please configure AWS Bedrock in .env (BEDROCK_MODEL_ID, AWS credentials) "
        "or paste your media opportunity above and customize this draft.\n\n"
        f"Opportunity context: {prompt[:500]}..."
    )


def generate_pitch_from_opportunity(media_text: str, client_context: str, tone: str = "professional") -> str:
    """Generate pitch content using media opportunity and client context."""
    system = (
        "You are an expert PR copywriter. Write a concise, compelling media pitch "
        "that matches the opportunity and highlights the client's strengths. "
        "Use a " + tone + " tone. Output only the pitch body, no meta commentary."
    )
    prompt = f"Media opportunity:\n{media_text}\n\nClient context:\n{client_context}\n\nWrite the pitch:"
    return invoke_claude(prompt, system=system, max_tokens=1500)
