"""Saaras v4 Speech-to-Text service (Sarvam AI).

Endpoint: POST https://api.sarvam.ai/speech-to-text
Auth: api-subscription-key header (kept strictly server-side).
"""

import httpx
from fastapi import HTTPException
from app.config import settings
from app.schemas import SttResponse

ALLOWED_AUDIO_EXTENSIONS = {"wav", "mp3", "aac", "flac", "opus", "ogg", "webm", "m4a", "mp4"}

EXT_TO_MIME = {
    "wav": "audio/wav",
    "mp3": "audio/mpeg",
    "aac": "audio/aac",
    "flac": "audio/flac",
    "opus": "audio/opus",
    "ogg": "audio/ogg",
    "webm": "audio/webm",
    "m4a": "audio/mp4",
    "mp4": "audio/mp4",
}


def _normalize_mime_type(raw_content_type: str, ext: str) -> str:
    """Strip codec parameters (e.g. ';codecs=opus') so Sarvam accepts the MIME type."""
    base = (raw_content_type or "").split(";", 1)[0].strip().lower()
    if base in {"", "application/octet-stream"}:
        return EXT_TO_MIME.get(ext, "audio/webm")
    if base == "audio/x-m4a":
        return "audio/mp4"
    if base == "audio/x-wav" or base == "audio/wave":
        return "audio/wav"
    if base == "video/webm":
        return "audio/webm"
    return base


async def transcribe_audio_saaras(
    file_bytes: bytes,
    filename: str,
    content_type: str,
    mode: str = "codemix",
    language_code: str = "",
) -> SttResponse:
    if not settings.sarvam_configured:
        raise HTTPException(
            status_code=503,
            detail="Sarvam AI API key is not configured on the server. Add SARVAM_API_KEY in backend/.env.",
        )

    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "webm"
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported audio format '.{ext}'. Use WAV, MP3, WebM, OGG, M4A, or FLAC.",
        )

    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")

    if len(file_bytes) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio file exceeds the 25 MB limit.")

    clean_mime = _normalize_mime_type(content_type, ext)
    url = f"{settings.sarvam_base_url}/speech-to-text"
    headers = {"api-subscription-key": settings.sarvam_api_key}
    files = {"file": (filename, file_bytes, clean_mime)}
    data = {
        "model": settings.stt_model,
        "mode": mode if mode in {"transcribe", "translate", "verbatim", "translit", "codemix"} else "codemix",
    }
    if language_code and language_code not in {"auto", "unknown"}:
        data["language_code"] = language_code

    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(url, headers=headers, files=files, data=data)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Could not reach Sarvam STT API: {exc}") from exc

    if resp.status_code >= 400:
        err_text = resp.text[:280]
        if "30 seconds" in err_text.lower() or "maximum limit" in err_text.lower():
            raise HTTPException(
                status_code=400,
                detail="This audio clip exceeds Sarvam's 30-second per-chunk limit. Please re-record in the browser (which automatically splits longer speeches into 25-second segments).",
            )
        raise HTTPException(
            status_code=resp.status_code,
            detail=f"Sarvam Saaras STT returned an error: {err_text}",
        )

    payload = resp.json()
    return SttResponse(
        source="sarvam",
        transcript=(payload.get("transcript") or "").strip(),
        language_code=payload.get("language_code"),
    )
