from typing import Literal, Optional
from pydantic import BaseModel, Field

SourceLiteral = Literal["sarvam", "demo"]


class HealthResponse(BaseModel):
    status: str = "ok"
    sarvam_configured: bool
    supabase_configured: bool
    stt_model: str
    llm_model: str
    tts_model: str
    mode: SourceLiteral
    message: str


class SttResponse(BaseModel):
    source: SourceLiteral
    transcript: str
    language_code: Optional[str] = None
    message: Optional[str] = None


class FluentCorrectionRequest(BaseModel):
    text: str = Field(..., min_length=2, max_length=1200)
    source_language: Optional[str] = Field(default="auto", max_length=40)


class ExplanationItem(BaseModel):
    original_phrase: str
    improved_phrase: str
    reason: str
    category: Literal[
        "Grammar", "Tense", "Natural Phrasing", "Preposition", "Vocabulary", "Structure"
    ] = "Natural Phrasing"


class AlternativeExpression(BaseModel):
    label: str
    sentence: str


class VocabHighlight(BaseModel):
    word: str
    meaning: str
    example: str


class FluentCorrectionResponse(BaseModel):
    source: SourceLiteral
    original_sentence: str
    detected_language: str
    corrected_sentence: str
    meaning_preserved_note: str
    explanations: list[ExplanationItem]
    alternatives: list[AlternativeExpression]
    vocabulary_highlights: list[VocabHighlight] = []
    cached: bool = False


class AudioMetrics(BaseModel):
    duration_seconds: float
    word_count: int
    words_per_minute: Optional[float] = None
    pause_count: Optional[int] = None
    longest_pause_seconds: Optional[float] = None
    silence_ratio: Optional[float] = None
    supported: bool = False
    note: str = ""


class SpeakingEvaluationRequest(BaseModel):
    transcript: str = Field(..., min_length=8, max_length=6000)
    topic_title: str = Field(..., max_length=200)
    topic_prompt: str = Field(..., max_length=1200)
    difficulty: Literal["Beginner", "Intermediate", "Advanced"] = "Intermediate"
    audio_metrics: Optional[AudioMetrics] = None


class CategoryScore(BaseModel):
    name: str
    score: float = Field(..., ge=0, le=10)
    basis: Literal["transcript", "audio"]
    feedback: str


class VocabUpgrade(BaseModel):
    original: str
    upgraded: str
    reason: str


class SpeakingEvaluationResponse(BaseModel):
    source: SourceLiteral
    transcript: str
    overall_score: float = Field(..., ge=0, le=10)
    score_basis_note: str
    transcript_categories: list[CategoryScore]
    audio_categories: list[CategoryScore] = []
    strengths: list[str]
    areas_to_improve: list[str]
    recurring_patterns: list[str] = []
    suggested_version: str
    vocabulary_upgrades: list[VocabUpgrade] = []
    cached: bool = False


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    target_language_code: str = Field(default="en-IN")


class TtsResponse(BaseModel):
    source: SourceLiteral
    audio_base64: Optional[str] = None
    mime_type: str = "audio/wav"
    message: Optional[str] = None
