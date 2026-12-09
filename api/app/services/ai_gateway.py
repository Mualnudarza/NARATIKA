import base64
import hashlib
import os
import time
from typing import Any

import httpx
from cryptography.fernet import Fernet, InvalidToken
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings


def _get_fernet() -> Fernet:
    digest = hashlib.sha256(settings.jwt_secret.encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_api_key(plain_key: str) -> str:
    cleaned = (plain_key or "").strip()
    if not cleaned:
        return ""
    return _get_fernet().encrypt(cleaned.encode("utf-8")).decode("utf-8")


def decrypt_api_key(encrypted_key: str) -> str:
    if not encrypted_key:
        return ""
    try:
        return _get_fernet().decrypt(encrypted_key.encode("utf-8")).decode("utf-8")
    except InvalidToken:
        return ""


def mask_api_key(plain_key: str) -> str:
    if not plain_key:
        return ""
    if len(plain_key) <= 8:
        return "****"
    return f"{plain_key[:4]}...{plain_key[-4:]}"


def is_running_in_docker() -> bool:
    if settings.running_in_docker is not None:
        return settings.running_in_docker
    if os.path.exists("/.dockerenv"):
        return True
    try:
        with open("/etc/hosts", "r", encoding="utf-8") as fh:
            return "host.docker.internal" in fh.read()
    except OSError:
        return False


def normalize_gateway_url(url: str) -> str:
    raw = (url or "").strip()
    if not raw:
        return raw
    if is_running_in_docker():
        raw = raw.replace("://127.0.0.1", "://host.docker.internal")
        raw = raw.replace("://localhost", "://host.docker.internal")
    return raw


def build_chat_completions_url(base_url: str) -> str:
    normalized = normalize_gateway_url(base_url).rstrip("/")
    if normalized.endswith("/chat/completions"):
        return normalized
    return f"{normalized}/chat/completions"


def build_research_headers(api_key: str) -> dict[str, str]:
    token = (api_key or "").strip() or "local-9router"
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "X-9Router-Token-Saver": "off",
    }


def build_research_payload(
    *,
    model_id: str,
    base_url: str,
    messages: list[dict[str, str]],
    max_tokens: int = 900,
    response_format: dict[str, Any] | None = None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "model": model_id,
        "messages": messages,
        "temperature": 0,
        "top_p": 1,
        "stream": False,
        "max_tokens": max_tokens,
    }
    if model_id.startswith("openrouter/") or "openrouter.ai" in (base_url or "").lower():
        payload["reasoning"] = {"enabled": False}
    if response_format is not None:
        payload["response_format"] = response_format
    return payload


def test_gateway_connection(
    *,
    base_url: str,
    api_key: str,
    model_id: str,
    timeout_seconds: int = 60,
) -> dict[str, Any]:
    endpoint = build_chat_completions_url(base_url)
    headers = build_research_headers(api_key)
    payload = build_research_payload(
        model_id=model_id,
        base_url=base_url,
        messages=[{"role": "user", "content": "Balas dengan satu kata: OK"}],
        max_tokens=16,
    )

    started = time.perf_counter()
    try:
        with httpx.Client(timeout=timeout_seconds) as client:
            resp = client.post(endpoint, headers=headers, json=payload)
        latency_ms = int((time.perf_counter() - started) * 1000)

        if resp.status_code >= 400:
            detail = resp.text[:300]
            return {
                "ok": False,
                "status_label": "FAILED",
                "message": f"HTTP {resp.status_code}: {detail}",
                "latency_ms": latency_ms,
                "endpoint": endpoint,
                "model_reply": None,
            }

        data = resp.json()
        usage = data.get("usage") or {}
        prompt_tokens = int(usage.get("prompt_tokens") or 0)
        completion_tokens = int(usage.get("completion_tokens") or 0)
        choices = data.get("choices") or []
        if not choices:
            return {
                "ok": False,
                "status_label": "FAILED",
                "message": "Respons gateway tidak memiliki field choices.",
                "latency_ms": latency_ms,
                "endpoint": endpoint,
                "model_reply": None,
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
            }

        message_obj = choices[0].get("message") or {}
        content = (message_obj.get("content") or "").strip()
        return {
            "ok": True,
            "status_label": "SUCCESS",
            "message": f"Terhubung ke {endpoint} ({latency_ms} ms).",
            "latency_ms": latency_ms,
            "endpoint": endpoint,
            "model_reply": content,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
        }
    except Exception as exc:
        latency_ms = int((time.perf_counter() - started) * 1000)
        return {
            "ok": False,
            "status_label": "FAILED",
            "message": f"Koneksi gagal: {exc}",
            "latency_ms": latency_ms,
            "endpoint": endpoint,
            "model_reply": None,
            "prompt_tokens": 0,
            "completion_tokens": 0,
        }


def log_ai_execution(
    db: Session,
    *,
    gateway_id: str | None,
    gateway_name: str,
    model_id: str,
    task_type: str,
    reference_id: str | None = None,
    prompt_tokens: int = 0,
    completion_tokens: int = 0,
    latency_ms: int = 0,
    status: str = "success",
    error_message: str | None = None,
) -> None:
    total_tokens = max(0, int(prompt_tokens) + int(completion_tokens))
    db.execute(
        text(
            """
            INSERT INTO ai_execution_logs (
                gateway_id, gateway_name, model_id, task_type, reference_id,
                prompt_tokens, completion_tokens, total_tokens,
                latency_ms, status, error_message
            )
            VALUES (
                :gateway_id, :gateway_name, :model_id, :task_type, :reference_id,
                :prompt_tokens, :completion_tokens, :total_tokens,
                :latency_ms, :status, :error_message
            )
            """
        ),
        {
            "gateway_id": gateway_id,
            "gateway_name": gateway_name,
            "model_id": model_id,
            "task_type": task_type,
            "reference_id": reference_id,
            "prompt_tokens": int(prompt_tokens or 0),
            "completion_tokens": int(completion_tokens or 0),
            "total_tokens": total_tokens,
            "latency_ms": int(latency_ms or 0),
            "status": "success" if status == "success" else "error",
            "error_message": error_message,
        },
    )
