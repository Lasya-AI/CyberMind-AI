"""
CyberMind AI backend — FastAPI application entry point.

Run from inside the backend/ directory with:
    uvicorn app.main:app --reload --port 8000

Then visit:
    http://127.0.0.1:8000/api/v1/health   (health check)
    http://127.0.0.1:8000/docs            (interactive Swagger UI)
"""

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routes import analyze, health

logging.basicConfig(level=logging.INFO if not settings.DEBUG else logging.DEBUG)
logger = logging.getLogger("cybermind")

app = FastAPI(
    title=settings.SERVICE_NAME,
    version=settings.VERSION,
    description=(
        "Academic prototype backend for CyberMind AI — an AI-powered digital "
        "scam detection and risk analysis system. Not a certified security "
        "or threat-intelligence service."
    ),
)

# CORS: allows the existing Vite frontend (http://localhost:5173 by default,
# configurable via CORS_ORIGINS in .env) to call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# /health and /model-info are available both at the root and under /api/v1.
app.include_router(health.router, tags=["health"])
app.include_router(health.router, prefix="/api/v1", tags=["health"], include_in_schema=False)
app.include_router(analyze.router, prefix="/api/v1", tags=["analysis"])


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    # Never leak stack traces or internal details to the client — log them
    # server-side for debugging instead, and return a generic message.
    logger.exception("Unhandled error while processing %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again."},
    )


@app.get("/")
def root() -> dict:
    return {
        "service": settings.SERVICE_NAME,
        "version": settings.VERSION,
        "docs": "/docs",
        "health": "/api/v1/health",
    }
