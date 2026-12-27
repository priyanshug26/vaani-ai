"""Vaani AI — FastAPI Backend Entrypoint.

Voice pipeline:
  User Audio -> Saaras v4 STT -> Sarvam LLM -> Bulbul v4 Flash TTS (on demand)

All Sarvam API calls stay strictly server-side with env-based credentials.
When SARVAM_API_KEY is absent, endpoints clearly return `source: "demo"`.
"""

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.schemas import (
    FluentCorrectionRequest,
    FluentCorrectionResponse,
    HealthResponse,
    SpeakingEvaluationRequest,
    SpeakingEvaluationResponse,
    SttResponse,
    TtsRequest,
    TtsResponse,
)
from app.services.cache import TTLCache
from app.services.demo_service import (
    demo_fluent_correction,
    demo_speaking_evaluation,
)
from app.services.sarvam_llm import (
    correct_hinglish_with_sarvam,
    evaluate_speaking_with_sarvam,
)
from app.services.sarvam_stt import transcribe_audio_saaras
from app.services.sarvam_tts import synthesize_speech_bulbul

app = FastAPI(
    title="Vaani AI API",
    description="Backend API for Vaani AI — Personal Communication Coach powered by Sarvam AI.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cache = TTLCache(ttl_seconds=settings.cache_ttl_seconds)


@app.get("/api/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    mode = "sarvam" if settings.sarvam_configured else "demo"
    message = (
        "Sarvam AI credentials detected — live voice coaching enabled."
        if settings.sarvam_configured
        else "SARVAM_API_KEY not set — serving clearly labelled Demo Mode responses."
    )
    return HealthResponse(
        sarvam_configured=settings.sarvam_configured,
        supabase_configured=settings.supabase_configured,
        stt_model=settings.stt_model,
        llm_model=settings.llm_model,
        tts_model=settings.tts_model,
        mode=mode,
        message=message,
    )


@app.post("/api/stt", response_model=SttResponse)
async def speech_to_text(
    audio: UploadFile = File(...),
    mode: str = Form("codemix"),
    language_code: str = Form(""),
) -> SttResponse:
    if not settings.sarvam_configured:
        return SttResponse(
            source="demo",
            transcript="",
            message="Saaras v4 STT requires SARVAM_API_KEY in backend/.env.",
        )

    file_bytes = await audio.read()
    return await transcribe_audio_saaras(
        file_bytes=file_bytes,
        filename=audio.filename or "recording.webm",
        content_type=audio.content_type or "audio/webm",
        mode=mode,
        language_code=language_code.strip(),
    )


@app.post("/api/fluent/correct", response_model=FluentCorrectionResponse)
async def fluent_correct(payload: FluentCorrectionRequest) -> FluentCorrectionResponse:
    lang = (payload.source_language or "auto").strip()
    key = cache.make_key("fluent", lang, payload.text, "sarvam" if settings.sarvam_configured else "demo")
    cached = cache.get(key)
    if cached:
        return cached.model_copy(update={"cached": True})

    if settings.sarvam_configured:
        result = await correct_hinglish_with_sarvam(payload.text, source_language=lang)
    else:
        result = demo_fluent_correction(payload.text)

    cache.set(key, result)
    return result


@app.post("/api/speaking/evaluate", response_model=SpeakingEvaluationResponse)
async def speaking_evaluate(payload: SpeakingEvaluationRequest) -> SpeakingEvaluationResponse:
    wpm_part = str(payload.audio_metrics.words_per_minute) if payload.audio_metrics else "none"
    key = cache.make_key(
        "speaking",
        payload.difficulty,
        payload.topic_title,
        payload.transcript,
        wpm_part,
        "sarvam" if settings.sarvam_configured else "demo",
    )
    cached = cache.get(key)
    if cached:
        return cached.model_copy(update={"cached": True})

    if settings.sarvam_configured:
        result = await evaluate_speaking_with_sarvam(
            transcript=payload.transcript,
            topic_title=payload.topic_title,
            topic_prompt=payload.topic_prompt,
            difficulty=payload.difficulty,
            audio_metrics=payload.audio_metrics,
        )
    else:
        result = demo_speaking_evaluation(
            transcript=payload.transcript,
            topic_title=payload.topic_title,
            audio_metrics=payload.audio_metrics,
        )

    cache.set(key, result)
    return result


@app.post("/api/tts", response_model=TtsResponse)
async def text_to_speech(payload: TtsRequest) -> TtsResponse:
    if not settings.sarvam_configured:
        return TtsResponse(
            source="demo",
            audio_base64=None,
            message="Bulbul v4 Flash TTS requires SARVAM_API_KEY in backend/.env.",
        )

    key = cache.make_key("tts", payload.target_language_code, payload.text)
    cached = cache.get(key)
    if cached:
        return cached

    result = await synthesize_speech_bulbul(
        text=payload.text,
        target_language_code=payload.target_language_code,
    )
    cache.set(key, result)
    return result
