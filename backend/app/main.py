
"""
CyberMind AI Backend — FastAPI Application Entry Point.

Run from inside the backend/ directory:

    python -m uvicorn app.main:app --port 8001

Backend health:
    http://127.0.0.1:8001/api/v1/health

Swagger documentation:
    http://127.0.0.1:8001/docs
"""

import logging
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routes import analyze, health


# --------------------------------------------------
# Logging configuration
# --------------------------------------------------

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO
)

logger = logging.getLogger("cybermind")


# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(
    title=settings.SERVICE_NAME,
    version=settings.VERSION,
    description=(
        "CyberMind AI — an AI-powered digital scam "
        "detection and risk analysis system. "
        "Academic prototype, not a certified security "
        "or threat-intelligence service."
    ),
)


# --------------------------------------------------
# CORS configuration
# Supports local development and deployed frontend.
# --------------------------------------------------

LOCAL_FRONTEND_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5176",
    "http://127.0.0.1:5177",
    "http://127.0.0.1:5178",
]

# Add the deployed frontend URL in Render:
# FRONTEND_ORIGINS=https://your-frontend-domain.com
DEPLOYED_FRONTEND_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
]

ALLOWED_FRONTEND_ORIGINS = [
    *LOCAL_FRONTEND_ORIGINS,
    *DEPLOYED_FRONTEND_ORIGINS,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_FRONTEND_ORIGINS,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Health check routes
# --------------------------------------------------

# Root health endpoint
app.include_router(
    health.router,
    tags=["Health"],
)

# Versioned health endpoint
app.include_router(
    health.router,
    prefix="/api/v1",
    tags=["Health"],
    include_in_schema=False,
)


# --------------------------------------------------
# Scam analysis routes
# --------------------------------------------------

app.include_router(
    analyze.router,
    prefix="/api/v1",
    tags=["Analysis"],
)


# --------------------------------------------------
# Global exception handler
# --------------------------------------------------

@app.exception_handler(Exception)
async def unhandled_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:

    logger.exception(
        "Unhandled error: %s %s",
        request.method,
        request.url.path,
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": (
                "An unexpected backend error occurred. "
                "Please try again."
            )
        },
    )


# --------------------------------------------------
# Root endpoint
# --------------------------------------------------

@app.get("/")
async def root():

    return {
        "service": settings.SERVICE_NAME,
        "version": settings.VERSION,
        "status": "running",
        "docs": "/docs",
        "health": "/api/v1/health",
    }
