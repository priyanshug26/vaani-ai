"""Sarvam LLM service for meaning-preserving Hinglish correction
and transparent public speaking evaluation.

Endpoint: POST https://api.sarvam.ai/v2/chat/completions
Auth: api-subscription-key header (kept strictly server-side).
"""

import json
import re
from typing import Any, Optional
import httpx
from fastapi import HTTPException
from app.config import settings
from app.prompts.coaching_prompts import (
    FLUENT_ENGLISH_SYSTEM_PROMPT,
    SPEAKING_EVAL_SYSTEM_PROMPT,
)
from app.schemas import (
    AudioMetrics,
    CategoryScore,
    FluentCorrectionResponse,
    SpeakingEvaluationResponse,
)


def _extract_json_object(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)

    candidates = [cleaned]
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if match:
        candidates.append(match.group(0))

    for candidate in candidates:
        for attempt in (
            candidate,
            re.sub(r",\s*([}\]])", r"\1", candidate),  # strip trailing commas
        ):
            try:
                parsed = json.loads(attempt)
                if isinstance(parsed, dict):
                    return parsed
            except json.JSONDecodeError:
                continue

    raise ValueError("Response did not contain valid JSON.")


async def _chat_completion(
    system_prompt: str,
    user_prompt: str,
    max_tokens: Optional[int] = None,
) -> dict[str, Any]:
    if not settings.sarvam_configured:
        raise HTTPException(
            status_code=503,
            detail="Sarvam AI API key is not configured on the server.",
        )

    url = f"{settings.sarvam_base_url}/v2/chat/completions"
    headers = {
        "api-subscription-key": settings.sarvam_api_key,
        "Content-Type": "application/json",
    }
    token_limit = max_tokens or settings.llm_max_tokens

    last_error = "invalid JSON"
    for attempt in range(2):
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        if attempt == 1:
            messages.append(
                {
                    "role": "user",
                    "content": "Your previous output had a JSON syntax error. Return ONLY strictly valid JSON with properly escaped quotes and concise fields.",
                }
            )

        body = {
            "model": settings.llm_model,
            "messages": messages,
            "temperature": 0.2 if attempt == 1 else 0.4,
            "max_tokens": token_limit,
            "reasoning_effort": "none",
            "response_format": {"type": "json_object"},
        }

        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(url, headers=headers, json=body)
                if resp.status_code == 400 and "response_format" in resp.text.lower():
                    body.pop("response_format", None)
                    resp = await client.post(url, headers=headers, json=body)
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502, detail=f"Could not reach Sarvam LLM API: {exc}"
            ) from exc

        if resp.status_code >= 400:
            raise HTTPException(
                status_code=resp.status_code,
                detail=f"Sarvam LLM returned an error: {resp.text[:240]}",
            )

        data = resp.json()
        choice = (data.get("choices") or [{}])[0]
        message = choice.get("message") or {}
        content = message.get("content")
        if not content:
            last_error = f"empty content (finish_reason={choice.get('finish_reason')})"
            token_limit = max(token_limit, 950)
            continue

        try:
            return _extract_json_object(content)
        except ValueError as exc:
            last_error = f"{exc} (finish_reason={choice.get('finish_reason')})"
            token_limit = max(token_limit, 950)
            continue

    raise HTTPException(
        status_code=502,
        detail=f"Sarvam LLM returned an unexpected format ({last_error}). Please tap Get feedback again.",
    )


def build_audio_categories(metrics: Optional[AudioMetrics]) -> list[CategoryScore]:
    """Compute honest audio-delivery scores strictly from measured signal stats."""
    if not metrics or not metrics.supported or metrics.words_per_minute is None:
        return []

    wpm = metrics.words_per_minute
    if 115 <= wpm <= 155:
        pace_score = 8.6
    elif 95 <= wpm <= 175:
        pace_score = 7.4
    else:
        pace_score = 6.2

    silence = metrics.silence_ratio if metrics.silence_ratio is not None else 0.0
    pause_score = 8.2 if silence <= 0.32 else 6.8

    return [
        CategoryScore(
            name="Speaking pace",
            score=pace_score,
            basis="audio",
            feedback=f"Measured {round(wpm)} WPM directly from audio duration. Conversational presentations typically feel best around 120–150 WPM.",
        ),
        CategoryScore(
            name="Pauses & rhythm",
            score=pause_score,
            basis="audio",
            feedback=f"Detected {metrics.pause_count or 0} pause(s) >= 0.55s from audio waveform ({round(silence * 100)}% silence). Pronunciation and intonation are intentionally not scored here.",
        ),
    ]


async def correct_hinglish_with_sarvam(text: str, source_language: str = "auto") -> FluentCorrectionResponse:
    lang_hint = (
        f"Preferred/hinted spoken language: {source_language}\n"
        if source_language and source_language != "auto"
        else "Spoken language: Auto-detect (English or any Indian language / code-mixed speech)\n"
    )
    parsed = await _chat_completion(
        FLUENT_ENGLISH_SYSTEM_PROMPT,
        f"{lang_hint}Original spoken input:\n{text.strip()}",
    )
    return FluentCorrectionResponse(
        source="sarvam",
        original_sentence=text.strip(),
        detected_language=parsed.get("detected_language", "Hinglish / English"),
        corrected_sentence=parsed.get("corrected_sentence", text.strip()),
        meaning_preserved_note=parsed.get(
            "meaning_preserved_note",
            "Refined to natural English while keeping your intended meaning.",
        ),
        explanations=parsed.get("explanations", []),
        alternatives=parsed.get("alternatives", []),
        vocabulary_highlights=parsed.get("vocabulary_highlights", []),
    )


async def evaluate_speaking_with_sarvam(
    transcript: str,
    topic_title: str,
    topic_prompt: str,
    difficulty: str,
    audio_metrics: Optional[AudioMetrics],
) -> SpeakingEvaluationResponse:
    user_prompt = (
        f"Difficulty: {difficulty}\n"
        f"Topic: {topic_title}\n"
        f"Prompt: {topic_prompt}\n\n"
        f"User transcript:\n{transcript.strip()}"
    )
    parsed = await _chat_completion(
        SPEAKING_EVAL_SYSTEM_PROMPT,
        user_prompt,
        max_tokens=max(settings.llm_max_tokens, 950),
    )

    transcript_cats: list[CategoryScore] = []
    for c in parsed.get("transcript_categories", []):
        if not isinstance(c, dict):
            continue
        try:
            score_val = max(0.0, min(10.0, float(c.get("score", 7.0))))
        except (TypeError, ValueError):
            score_val = 7.0
        transcript_cats.append(
            CategoryScore(
                name=str(c.get("name", "Category")),
                score=round(score_val, 1),
                basis="transcript",
                feedback=str(c.get("feedback", "")),
            )
        )
    audio_cats = build_audio_categories(audio_metrics)
    all_scores = [c.score for c in transcript_cats] + [c.score for c in audio_cats]
    overall = round(sum(all_scores) / max(1, len(all_scores)), 1)

    basis_note = (
        "Transcript scores come from Sarvam LLM analysis of your words; pace & pause scores were measured directly from your recorded audio. Pronunciation and vocal tone are intentionally excluded."
        if audio_cats
        else "All scores are transcript-based via Sarvam LLM. No audio recording was provided, so speaking pace, pauses, and pronunciation are not scored."
    )

    clean_upgrades = []
    for u in parsed.get("vocabulary_upgrades", []):
        if isinstance(u, dict) and u.get("original") and u.get("upgraded"):
            clean_upgrades.append(
                {
                    "original": str(u["original"]),
                    "upgraded": str(u["upgraded"]),
                    "reason": str(u.get("reason", "")),
                }
            )

    return SpeakingEvaluationResponse(
        source="sarvam",
        transcript=transcript.strip(),
        overall_score=overall,
        score_basis_note=basis_note,
        transcript_categories=transcript_cats,
        audio_categories=audio_cats,
        strengths=[str(s) for s in parsed.get("strengths", [])],
        areas_to_improve=[str(a) for a in parsed.get("areas_to_improve", [])],
        recurring_patterns=[str(p) for p in parsed.get("recurring_patterns", [])],
        suggested_version=str(parsed.get("suggested_version", transcript.strip())),
        vocabulary_upgrades=clean_upgrades,
    )
