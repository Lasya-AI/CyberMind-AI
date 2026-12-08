
"""
OCR service for CyberMind AI.
Extracts text from uploaded screenshots using EasyOCR.
"""

import easyocr
import numpy as np
from PIL import Image
from io import BytesIO

# Initialize OCR reader once and reuse it
_reader = None


def get_reader():
    global _reader

    if _reader is None:
        _reader = easyocr.Reader(["en"], gpu=False)

    return _reader


def extract_text_from_image(image_bytes: bytes) -> str:
    """
    Extract English text from uploaded image bytes.
    """

    try:
        image = Image.open(BytesIO(image_bytes)).convert("RGB")

        image_array = np.array(image)

        reader = get_reader()

        results = reader.readtext(image_array)

        extracted_text = " ".join(
            result[1] for result in results
        )

        return extracted_text.strip()

    except Exception as exc:
        raise ValueError(
            f"Could not extract text from image: {exc}"
        ) from exc
