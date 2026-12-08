"""GET /health and GET /model-info (also available under /api/v1)."""

from fastapi import APIRouter

from app.config import settings
from app.schemas.analysis import HealthResponse, ModelInfoResponse
from app.services.ml_service import ml_service

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.SERVICE_NAME,
        version=settings.VERSION,
        model_trained=ml_service.is_trained(),
    )


@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info() -> ModelInfoResponse:
    info = ml_service.model_info()
    note = (
        "Metrics come from the held-out test split of the training file. "
        "If trained_on_demo_data is true, they are NOT real-world performance."
        if info["model_trained"]
        else "No trained model yet. Run `python -m ml.train` from the backend folder."
    )
    return ModelInfoResponse(**info, note=note)
