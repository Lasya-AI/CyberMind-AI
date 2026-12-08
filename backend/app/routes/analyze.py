
"""
Analysis endpoints.

POST /api/v1/analyze/text       -> Full analysis for React dashboard
POST /api/v1/analyze            -> Simplified analysis
POST /api/v1/analyze/screenshot -> Screenshot analysis (OCR optional)
"""

import logging

from fastapi import APIRouter, HTTPException, UploadFile, File

from app.schemas.analysis import (
    AnalysisResponse,
    AnalyzeMessageRequest,
    AnalyzeTextRequest,
    Indicator,
    SimpleAnalysisResponse,
    SimpleIndicator,
)
from app.services.analysis_pipeline import run_analysis, simple_risk_level
from app.services.ml_service import ModelNotTrainedError

logger = logging.getLogger("cybermind.analyze")

router = APIRouter()


def _analyze_or_503(text: str) -> dict:
    # Never log the actual message because it may contain sensitive information.
    logger.info("Analyze request received (length=%d chars)", len(text))

    try:
        return run_analysis(text)

    except ModelNotTrainedError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error


@router.post("/analyze/text", response_model=AnalysisResponse)
def analyze_text(payload: AnalyzeTextRequest) -> AnalysisResponse:

    result = _analyze_or_503(payload.text)
    risk = result["risk"]

    return AnalysisResponse(
        verdict=risk["verdict"],
        category=result["category"],
        category_label=result["category_label"],
        risk_score=risk["risk_score"],
        risk_level=risk["risk_level"],
        confidence=result["ml"]["confidence"],
        indicators=[
            Indicator(**indicator)
            for indicator in result["indicators"]
        ],
        explanation=result["explanation"],
        recommended_actions=result["recommended_actions"],
        attack_flow=result["attack_flow"],
        disclaimer=result["disclaimer"],
        model_version=result["model_version"],
    )


@router.post("/analyze", response_model=SimpleAnalysisResponse)
def analyze_message(payload: AnalyzeMessageRequest) -> SimpleAnalysisResponse:

    result = _analyze_or_503(payload.message)
    risk = result["risk"]

    prediction = {
        "likely_safe": "legitimate",
        "suspicious": "suspicious",
        "scam": "scam",
    }[risk["verdict"]]

    return SimpleAnalysisResponse(
        prediction=prediction,
        risk_score=risk["risk_score"],
        risk_level=simple_risk_level(risk["risk_score"]),
        category=result["category"],
        ml_scam_probability=result["ml"]["scam_probability"],
        indicators=[
            SimpleIndicator(
                name=indicator["label"],
                description=indicator["description"],
                evidence=indicator["evidence"],
            )
            for indicator in result["indicators"]
        ],
        explanation=result["explanation"],
        recommendations=result["recommended_actions"],
        disclaimer=result["disclaimer"],
        model_version=result["model_version"],
    )


@router.post("/analyze/screenshot", response_model=AnalysisResponse)
async def analyze_screenshot(
    file: UploadFile = File(...)
) -> AnalysisResponse:

    # Validate uploaded file type.
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    # Read uploaded image.
    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image must be 5 MB or smaller."
        )

    # Import OCR only when screenshot analysis is requested.
    # This prevents missing EasyOCR from crashing the entire backend.
    try:
        from app.services.ocr_service import extract_text_from_image

    except ModuleNotFoundError as error:
        if error.name == "easyocr":
            raise HTTPException(
                status_code=501,
                detail=(
                    "Screenshot OCR is currently unavailable. "
                    "Please use text analysis instead."
                ),
            ) from error

        raise

    # Extract text from the screenshot.
    extracted_text = extract_text_from_image(image_bytes)

    if not extracted_text or not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text found in the screenshot."
        )

    # Analyze extracted text using the existing ML pipeline.
    result = _analyze_or_503(extracted_text)
    risk = result["risk"]

    return AnalysisResponse(
        verdict=risk["verdict"],
        category=result["category"],
        category_label=result["category_label"],
        risk_score=risk["risk_score"],
        risk_level=risk["risk_level"],
        confidence=result["ml"]["confidence"],
        indicators=[
            Indicator(**indicator)
            for indicator in result["indicators"]
        ],
        explanation=result["explanation"],
        recommended_actions=result["recommended_actions"],
        attack_flow=result["attack_flow"],
        disclaimer=result["disclaimer"],
        model_version=result["model_version"],
    )
