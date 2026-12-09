from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import init_db_and_seed
from app.routers import (
    admin_audit,
    admin_codebooks,
    admin_coding,
    admin_forms,
    admin_gateways,
    admin_hygiene,
    admin_insights,
    admin_phase3,
    auth,
    survey,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db_and_seed()
    yield


app = FastAPI(
    title="NARATIKA API",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(survey.router)
app.include_router(admin_forms.router)
app.include_router(admin_hygiene.router)
app.include_router(admin_gateways.router)
app.include_router(admin_coding.router)
app.include_router(admin_audit.router)
app.include_router(admin_insights.router)
app.include_router(admin_codebooks.router)
app.include_router(admin_phase3.router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "naratika-api"}
