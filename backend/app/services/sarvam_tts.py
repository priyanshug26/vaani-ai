"""Bulbul v4 Flash Text-to-Speech service (Sarvam AI).

Endpoint: POST https://api.sarvam.ai/text-to-speech
Called strictly on demand when the user clicks 'Hear corrected sentence'
to conserve Sarvam API credits.
"""

import httpx
from fastapi import HTTPException
from app.config import settings
from app.schemas import TtsResponse


async def synthesize_speech_bulbul(
    text: str,
    target_language_code: str = "en-IN",
) -> TtsResponse:
    if not settings.sarvam_configured:
        raise HTTPException(
            status_code=503,
            detail="Sarvam AI API key is not configured for Bulbul TTS.",
        )

    url = f"{settings.sarvam_base_url}/text-to-speech"
    headers = {
        "api-subscription-key": settings.sarvam_api_key,
        "Content-Type": "application/json",
    }
    body = {
        "text": text.strip()[:2000],
        "target_language_code": target_language_code or settings.tts_default_lang,
        "speaker": settings.tts_speaker,
        "model": settings.tts_model,
        "speech_sample_rate": 22050,
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, json=body)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Could not reach Sarvam TTS API: {exc}") from exc

    if resp.status_code >= 400:
        raise HTTPException(
            status_code=resp.status_code,
            detail=f"Sarvam Bulbul TTS returned an error: {resp.text[:240]}",
        )

    payload = resp.json()
    audios = payload.get("audios") or []
    audio_base64 = audios[0] if audios else None

    if not audio_base64:
        raise HTTPException(status_code=502, detail="Bulbul TTS returned no audio data.")

    return TtsResponse(
        source="sarvam",
        audio_base64=audio_base64,
        mime_type="audio/wav",
    )
