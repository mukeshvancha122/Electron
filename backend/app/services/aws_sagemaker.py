"""AWS SageMaker runtime for custom ML endpoints (optional)."""
import json
from functools import lru_cache
from typing import Any, Optional

import boto3

from app.core.config import get_settings

settings = get_settings()


@lru_cache(maxsize=1)
def get_sagemaker_runtime():
    region = settings.SAGEMAKER_REGION or settings.AWS_REGION
    return boto3.client("sagemaker-runtime", region_name=region)


def invoke_sagemaker_endpoint(
    endpoint_name: str,
    payload: dict,
    content_type: str = "application/json",
) -> Optional[dict]:
    """Invoke a SageMaker endpoint and return parsed JSON."""
    if not settings.ENABLE_SAGEMAKER or not endpoint_name:
        return None
    try:
        client = get_sagemaker_runtime()
        response = client.invoke_endpoint(
            EndpointName=endpoint_name,
            ContentType=content_type,
            Body=json.dumps(payload),
        )
        return json.loads(response["Body"].read().decode())
    except Exception:
        return None
