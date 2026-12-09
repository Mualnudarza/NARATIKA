from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.ai_gateway import (
    build_chat_completions_url,
    decrypt_api_key,
    encrypt_api_key,
    log_ai_execution,
    mask_api_key,
    test_gateway_connection,
)
from app.services.auth import require_roles

router = APIRouter(prefix="/api/v1/admin/gateways", tags=["admin-gateways"])

ProviderType = Literal["9router", "openai", "anthropic", "openrouter", "custom"]


class GatewayCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    provider_type: ProviderType
    base_url: str = Field(..., min_length=5)
    api_key: str = ""
    model_id: str = Field(..., min_length=1, max_length=120)
    timeout_seconds: int = Field(default=60, ge=5, le=300)
    is_active: bool = False


class GatewayUpdateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    provider_type: ProviderType
    base_url: str = Field(..., min_length=5)
    api_key: str | None = None
    model_id: str = Field(..., min_length=1, max_length=120)
    timeout_seconds: int = Field(default=60, ge=5, le=300)
    is_active: bool = False


def _serialize_gateway(row) -> dict:
    plain_key = decrypt_api_key(row["api_key_encrypted"] or "")
    return {
        "id": str(row["id"]),
        "name": row["name"],
        "provider_type": row["provider_type"],
        "base_url": row["base_url"],
        "normalized_endpoint": build_chat_completions_url(row["base_url"]),
        "has_api_key": bool(plain_key),
        "api_key_masked": mask_api_key(plain_key),
        "model_id": row["model_id"],
        "default_temperature": float(row["default_temperature"]),
        "token_saver_header": row["token_saver_header"],
        "timeout_seconds": row["timeout_seconds"],
        "is_active": row["is_active"],
        "last_tested_at": row["last_tested_at"].isoformat() if row["last_tested_at"] else None,
        "last_test_status": row["last_test_status"],
        "last_test_message": row["last_test_message"],
        "last_latency_ms": row["last_latency_ms"],
        "created_at": row["created_at"].isoformat() if row["created_at"] else None,
        "updated_at": row["updated_at"].isoformat() if row["updated_at"] else None,
    }


@router.get("", dependencies=[Depends(require_roles("researcher_admin"))])
def list_gateways(db: Session = Depends(get_db)):
    rows = db.execute(
        text(
            """
            SELECT id, name, provider_type, base_url, api_key_encrypted, model_id,
                   default_temperature, token_saver_header, timeout_seconds, is_active,
                   last_tested_at, last_test_status, last_test_message, last_latency_ms,
                   created_at, updated_at
            FROM ai_gateways
            ORDER BY is_active DESC, created_at ASC
            """
        )
    ).mappings().all()
    return [_serialize_gateway(r) for r in rows]


@router.get("/logs", dependencies=[Depends(require_roles("researcher_admin"))])
def list_execution_logs(
    status_filter: str = Query(default="all", pattern="^(all|success|error)$"),
    task_type: str = Query(default="all"),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    conditions = ["1=1"]
    params: dict = {"lim": limit}

    if status_filter != "all":
        conditions.append("status = :st")
        params["st"] = status_filter
    if task_type != "all":
        conditions.append("task_type = :tt")
        params["tt"] = task_type

    where_sql = " AND ".join(conditions)

    summary_row = db.execute(
        text(
            """
            SELECT COUNT(*) AS total_calls,
                   COUNT(*) FILTER (WHERE status = 'success') AS success_calls,
                   COUNT(*) FILTER (WHERE status = 'error') AS error_calls,
                   COALESCE(SUM(prompt_tokens), 0) AS total_prompt_tokens,
                   COALESCE(SUM(completion_tokens), 0) AS total_completion_tokens,
                   COALESCE(ROUND(AVG(latency_ms)), 0) AS avg_latency_ms
            FROM ai_execution_logs
            """
        )
    ).mappings().first()

    log_rows = db.execute(
        text(
            f"""
            SELECT id, gateway_id, gateway_name, model_id, task_type, reference_id,
                   prompt_tokens, completion_tokens, total_tokens,
                   latency_ms, status, error_message, created_at
            FROM ai_execution_logs
            WHERE {where_sql}
            ORDER BY created_at DESC
            LIMIT :lim
            """
        ),
        params,
    ).mappings().all()

    return {
        "summary": {
            "total_calls": int(summary_row["total_calls"]),
            "success_calls": int(summary_row["success_calls"]),
            "error_calls": int(summary_row["error_calls"]),
            "total_prompt_tokens": int(summary_row["total_prompt_tokens"]),
            "total_completion_tokens": int(summary_row["total_completion_tokens"]),
            "avg_latency_ms": int(summary_row["avg_latency_ms"]),
        },
        "logs": [
            {
                "id": str(r["id"]),
                "gateway_id": str(r["gateway_id"]) if r["gateway_id"] else None,
                "gateway_name": r["gateway_name"],
                "model_id": r["model_id"],
                "task_type": r["task_type"],
                "reference_id": r["reference_id"],
                "prompt_tokens": r["prompt_tokens"],
                "completion_tokens": r["completion_tokens"],
                "total_tokens": r["total_tokens"],
                "latency_ms": r["latency_ms"],
                "status": r["status"],
                "error_message": r["error_message"],
                "created_at": r["created_at"].isoformat() if r["created_at"] else None,
            }
            for r in log_rows
        ],
    }


@router.post("", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_roles("researcher_admin"))])
def create_gateway(payload: GatewayCreateRequest, db: Session = Depends(get_db)):
    if payload.provider_type not in ("9router", "custom") and not payload.api_key.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="API key wajib diisi untuk provider cloud (OpenAI, OpenRouter, Anthropic).",
        )

    encrypted = encrypt_api_key(payload.api_key)
    try:
        if payload.is_active:
            db.execute(text("UPDATE ai_gateways SET is_active = FALSE"))

        row = db.execute(
            text(
                """
                INSERT INTO ai_gateways (
                    name, provider_type, base_url, api_key_encrypted, model_id,
                    timeout_seconds, is_active
                )
                VALUES (
                    :name, :provider_type, :base_url, :api_key_encrypted, :model_id,
                    :timeout_seconds, :is_active
                )
                RETURNING id, name, provider_type, base_url, api_key_encrypted, model_id,
                          default_temperature, token_saver_header, timeout_seconds, is_active,
                          last_tested_at, last_test_status, last_test_message, last_latency_ms,
                          created_at, updated_at
                """
            ),
            {
                "name": payload.name.strip(),
                "provider_type": payload.provider_type,
                "base_url": payload.base_url.strip(),
                "api_key_encrypted": encrypted,
                "model_id": payload.model_id.strip(),
                "timeout_seconds": payload.timeout_seconds,
                "is_active": payload.is_active,
            },
        ).mappings().first()
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Nama gateway '{payload.name.strip()}' sudah digunakan.",
        )

    return _serialize_gateway(row)


@router.put("/{gateway_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def update_gateway(gateway_id: str, payload: GatewayUpdateRequest, db: Session = Depends(get_db)):
    existing = db.execute(
        text("SELECT id, api_key_encrypted FROM ai_gateways WHERE id = :gid"),
        {"gid": gateway_id},
    ).mappings().first()
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI Gateway tidak ditemukan.")

    if payload.api_key is not None and payload.api_key.strip() != "":
        encrypted = encrypt_api_key(payload.api_key)
    else:
        encrypted = existing["api_key_encrypted"]

    try:
        if payload.is_active:
            db.execute(text("UPDATE ai_gateways SET is_active = FALSE WHERE id <> :gid"), {"gid": gateway_id})

        row = db.execute(
            text(
                """
                UPDATE ai_gateways
                SET name = :name,
                    provider_type = :provider_type,
                    base_url = :base_url,
                    api_key_encrypted = :api_key_encrypted,
                    model_id = :model_id,
                    timeout_seconds = :timeout_seconds,
                    is_active = :is_active,
                    updated_at = NOW()
                WHERE id = :gid
                RETURNING id, name, provider_type, base_url, api_key_encrypted, model_id,
                          default_temperature, token_saver_header, timeout_seconds, is_active,
                          last_tested_at, last_test_status, last_test_message, last_latency_ms,
                          created_at, updated_at
                """
            ),
            {
                "gid": gateway_id,
                "name": payload.name.strip(),
                "provider_type": payload.provider_type,
                "base_url": payload.base_url.strip(),
                "api_key_encrypted": encrypted,
                "model_id": payload.model_id.strip(),
                "timeout_seconds": payload.timeout_seconds,
                "is_active": payload.is_active,
            },
        ).mappings().first()
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Nama gateway '{payload.name.strip()}' sudah digunakan.",
        )

    return _serialize_gateway(row)


@router.post("/{gateway_id}/activate", dependencies=[Depends(require_roles("researcher_admin"))])
def activate_gateway(gateway_id: str, db: Session = Depends(get_db)):
    existing = db.execute(
        text("SELECT id FROM ai_gateways WHERE id = :gid"),
        {"gid": gateway_id},
    ).mappings().first()
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI Gateway tidak ditemukan.")

    db.execute(text("UPDATE ai_gateways SET is_active = FALSE"))
    row = db.execute(
        text(
            """
            UPDATE ai_gateways
            SET is_active = TRUE, updated_at = NOW()
            WHERE id = :gid
            RETURNING id, name, provider_type, base_url, api_key_encrypted, model_id,
                      default_temperature, token_saver_header, timeout_seconds, is_active,
                      last_tested_at, last_test_status, last_test_message, last_latency_ms,
                      created_at, updated_at
            """
        ),
        {"gid": gateway_id},
    ).mappings().first()
    db.commit()
    return _serialize_gateway(row)


@router.post("/{gateway_id}/test", dependencies=[Depends(require_roles("researcher_admin"))])
def test_gateway(gateway_id: str, db: Session = Depends(get_db)):
    row = db.execute(
        text(
            """
            SELECT id, name, base_url, api_key_encrypted, model_id, timeout_seconds
            FROM ai_gateways
            WHERE id = :gid
            """
        ),
        {"gid": gateway_id},
    ).mappings().first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI Gateway tidak ditemukan.")

    plain_key = decrypt_api_key(row["api_key_encrypted"] or "")
    result = test_gateway_connection(
        base_url=row["base_url"],
        api_key=plain_key,
        model_id=row["model_id"],
        timeout_seconds=row["timeout_seconds"],
    )

    log_ai_execution(
        db,
        gateway_id=gateway_id,
        gateway_name=row["name"],
        model_id=row["model_id"],
        task_type="gateway_test",
        reference_id=gateway_id,
        prompt_tokens=result.get("prompt_tokens", 0),
        completion_tokens=result.get("completion_tokens", 0),
        latency_ms=result["latency_ms"],
        status="success" if result["ok"] else "error",
        error_message=None if result["ok"] else result["message"],
    )

    updated = db.execute(
        text(
            """
            UPDATE ai_gateways
            SET last_tested_at = NOW(),
                last_test_status = :status_label,
                last_test_message = :message,
                last_latency_ms = :latency_ms,
                updated_at = NOW()
            WHERE id = :gid
            RETURNING id, name, provider_type, base_url, api_key_encrypted, model_id,
                      default_temperature, token_saver_header, timeout_seconds, is_active,
                      last_tested_at, last_test_status, last_test_message, last_latency_ms,
                      created_at, updated_at
            """
        ),
        {
            "gid": gateway_id,
            "status_label": result["status_label"],
            "message": result["message"],
            "latency_ms": result["latency_ms"],
        },
    ).mappings().first()
    db.commit()

    return {
        "test_result": result,
        "gateway": _serialize_gateway(updated),
    }


@router.delete("/{gateway_id}", dependencies=[Depends(require_roles("researcher_admin"))])
def delete_gateway(gateway_id: str, db: Session = Depends(get_db)):
    deleted = db.execute(
        text("DELETE FROM ai_gateways WHERE id = :gid RETURNING id, name"),
        {"gid": gateway_id},
    ).mappings().first()
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI Gateway tidak ditemukan.")
    db.commit()
    return {"deleted": True, "id": str(deleted["id"]), "name": deleted["name"]}
