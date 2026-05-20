"""AWS Cognito integration for JWT verification and user management."""
import urllib.request
from functools import lru_cache
from typing import Any, Optional

import boto3
from jose import JWTError, jwt
from jose.utils import base64url_decode

from app.core.config import get_settings

settings = get_settings()


@lru_cache(maxsize=1)
def get_cognito_client():
    if not settings.COGNITO_USER_POOL_ID:
        return None
    region = settings.COGNITO_REGION or settings.AWS_REGION
    return boto3.client("cognito-idp", region_name=region)


def _get_jwks() -> dict:
    region = settings.COGNITO_REGION or settings.AWS_REGION
    url = f"https://cognito-idp.{region}.amazonaws.com/{settings.COGNITO_USER_POOL_ID}/.well-known/jwks.json"
    with urllib.request.urlopen(url) as resp:
        import json
        return json.loads(resp.read())


def verify_cognito_token(token: str) -> Optional[dict]:
    """Verify Cognito JWT and return payload."""
    if not settings.COGNITO_USER_POOL_ID or not settings.USE_COGNITO:
        return None
    try:
        jwks = _get_jwks()
        unverified = jwt.get_unverified_header(token)
        rsa_key = {}
        for key in jwks.get("keys", []):
            if key["kid"] == unverified.get("kid"):
                rsa_key = key
                break
        if not rsa_key:
            return None
        payload = jwt.decode(
            token,
            rsa_key,
            algorithms=["RS256"],
            audience=settings.COGNITO_APP_CLIENT_ID,
        )
        return payload
    except JWTError:
        return None


def cognito_admin_get_user(username: str) -> Optional[dict]:
    client = get_cognito_client()
    if not client:
        return None
    try:
        return client.admin_get_user(
            UserPoolId=settings.COGNITO_USER_POOL_ID,
            Username=username,
        )
    except Exception:
        return None
