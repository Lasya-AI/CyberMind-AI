"""
Analysis endpoints. Both are thin wrappers over services/analysis_pipeline.py:

  POST /api/v1/analyze/text  -> full detail (used by the React dashboard)
  POST /api/v1/analyze       -> simplified shape: {"message": "..."} in,
                                prediction / LOW-MEDIUM-HIGH risk / recommendations out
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
from app.services.ocr_service import extract_text_from_image

logger = logging.getLogger("cybermind.analyze")

router = APIRouter()


def _analyze_or_503(text: str) -> dict:
    # Privacy: never log the message itself (it may hold OTPs or account
    # numbers). Only its length is logged.
    logger.info("Analyze request received (length=%d chars)", len(text))
    try:
        return run_analysis(text)
    except ModelNotTrainedError as error:
        # 503: the API works, but the ML model it depends on isn't ready.
        # We never fake a prediction in this case.
        raise HTTPException(status_code=503, detail=str(error)) from error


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
        indicators=[Indicator(**indicator) for indicator in result["indicators"]],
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
    prediction = {"likely_safe": "legitimate", "suspicious": "suspicious", "scam": "scam"}[risk["verdict"]]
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
async def analyze_screenshot(file: UploadFile = File(...)):
    # Allow only image files
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image file."
        )

    # Read uploaded image
    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")

    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    # Extract text using OCR
    extracted_text = extract_text_from_image(image_bytes)

    if not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text found in the screenshot."
        )

    # Analyze extracted text using existing pipeline
    result = _analyze_or_503(extracted_text)
    risk = result["risk"]

    return AnalysisResponse(
        verdict=risk["verdict"],
        category=result["category"],
        category_label=result["category_label"],
        risk_score=risk["risk_score"],
        risk_level=risk["risk_level"],
        confidence=result["ml"]["confidence"],
        indicators=result["indicators"],
        explanation=result["explanation"],
        recommended_actions=result["recommended_actions"],
        attack_flow=result["attack_flow"],
        disclaimer=result["disclaimer"],
        model_version=result["model_version"],
    )
