"""
DepositGuard FastAPI Application
tamper-evident, not tamper-proof | documentation, not legal advice
Run 2: Full AI Integration, GuardBot, Before/After Comparison, Settlements, and PDF Export.
"""

import asyncio
import logging
import re
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from app.config import settings
from app.database import init_db, SessionLocal
from app.services.ai_service import check_models_availability
from app.routers import (
    auth, properties, inspections, photos, approvals, amendments, verify,
    guardbot, comparison, settlements
)

logger = logging.getLogger("depositguard")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database tables and check GenAI availability non-blocking in background
    try:
        init_db()
        logger.info("Database schema initialized successfully.")
    except Exception as e:
        logger.error(f"Non-fatal warning: Database initialization during startup encountered an error: {e}")
    asyncio.create_task(asyncio.to_thread(check_models_availability))
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="DepositGuard: Tamper-evident rental deposit protection and inspection platform.",
    lifespan=lifespan
)

# Configure CORS for local development and production hosts (Vercel/Render)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(auth.router, prefix="/api")
app.include_router(properties.router, prefix="/api")
app.include_router(inspections.router, prefix="/api")
app.include_router(photos.router, prefix="/api")
app.include_router(approvals.router, prefix="/api")
app.include_router(amendments.router, prefix="/api")
app.include_router(verify.router, prefix="/api")

# Run 2 Routers
app.include_router(guardbot.router, prefix="/api")
app.include_router(comparison.router, prefix="/api")
app.include_router(settlements.router, prefix="/api")


@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "online",
        "features": {
            "dual_confirmation_lock": "active",
            "guardbot_ai": "active",
            "model_reasoning": settings.GEMINI_MODEL_REASONING,
            "model_fast": settings.GEMINI_MODEL_FAST,
            "before_after_comparison": "active",
            "pdf_export": "active"
        },
        "notice": "tamper-evident, not tamper-proof; documentation, not legal advice"
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception(f"Unhandled server error on {request.method} {request.url.path}: {type(exc).__name__}")
    headers = {}
    origin = request.headers.get("origin", "")
    if origin and (
        origin.rstrip("/") in settings.cors_origins_list
        or re.match(r"^https://.*\.vercel\.app$", origin)
    ):
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error ({type(exc).__name__}). Please check backend logs."},
        headers=headers,
    )


@app.get("/health")
def health_check():
    db_status = "connected"
    try:
        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
        finally:
            db.close()
    except Exception as e:
        db_status = f"error:{type(e).__name__}"
    return {"status": "healthy" if db_status == "connected" else "degraded", "database": db_status}
