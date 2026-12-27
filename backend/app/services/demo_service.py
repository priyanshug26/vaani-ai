"""Clearly labelled Demo Mode service.

Strictly separated from live Sarvam AI API calls so the frontend never
confuses sample responses with real model outputs.
"""

import re
from typing import Optional
from app.schemas import (
    AlternativeExpression,
    AudioMetrics,
    CategoryScore,
    ExplanationItem,
    FluentCorrectionResponse,
    SpeakingEvaluationResponse,
    VocabHighlight,
    VocabUpgrade,
)
from app.services.sarvam_llm import build_audio_categories


def demo_fluent_correction(text: str) -> FluentCorrectionResponse:
    cleaned = text.strip()
    lower = cleaned.lower()

    if "market" in lower and ("gaya" in lower or "purchased" in lower):
        return FluentCorrectionResponse(
            source="demo",
            original_sentence=cleaned,
            detected_language="Hinglish (Hindi + English)",
            corrected_sentence="Yesterday, I went to the market and bought some clothes.",
            meaning_preserved_note="Demo Mode sample: preserves the exact meaning of shopping at the market yesterday while using natural English phrasing.",
            explanations=[
                ExplanationItem(
                    original_phrase="main market gaya tha",
                    improved_phrase="I went to the market",
                    reason='"Gaya tha" refers to a completed past action; simple past ("went") plus "the" sounds natural.',
                    category="Tense",
                ),
                ExplanationItem(
                    original_phrase="purchased",
                    improved_phrase="bought",
                    reason='"Bought" sounds warmer and more conversational than "purchased".',
                    category="Natural Phrasing",
                ),
            ],
            alternatives=[
                AlternativeExpression(
                    label="Casual & Friendly",
                    sentence="I went shopping at the market yesterday and picked up a few clothes.",
                ),
                AlternativeExpression(
                    label="Polished & Concise",
                    sentence="Yesterday, I visited the market and bought a few new outfits.",
                ),
            ],
            vocabulary_highlights=[
                VocabHighlight(
                    word="picked up",
                    meaning="bought casually during errands",
                    example="I picked up some fresh fruit on my way home.",
                )
            ],
        )

    if "traffic" in lower and ("meeting" in lower or "late" in lower):
        return FluentCorrectionResponse(
            source="demo",
            original_sentence=cleaned,
            detected_language="Hinglish (Hindi + English)",
            corrected_sentence="I got stuck in traffic, so I missed the beginning of the meeting.",
            meaning_preserved_note="Demo Mode sample: conveys the apology and traffic delay clearly without tense mismatch or literal translation.",
            explanations=[
                ExplanationItem(
                    original_phrase="mujhe traffic mein late ho gaya tha",
                    improved_phrase="I got stuck in traffic",
                    reason='"Got stuck in traffic" is the natural idiomatic way to express being delayed by traffic.',
                    category="Natural Phrasing",
                ),
                ExplanationItem(
                    original_phrase="cannot attend",
                    improved_phrase="missed",
                    reason='Since the event already happened, use simple past ("missed") instead of present ("cannot").',
                    category="Tense",
                ),
                ExplanationItem(
                    original_phrase="starting of meeting",
                    improved_phrase="beginning of the meeting",
                    reason='"Beginning" pairs naturally with the article "the meeting" in workplace communication.',
                    category="Preposition",
                ),
            ],
            alternatives=[
                AlternativeExpression(
                    label="Professional Slack / Email",
                    sentence="Apologies for joining late — I was held up in traffic and missed the opening part of the meeting.",
                ),
                AlternativeExpression(
                    label="Quick Spoken Apology",
                    sentence="Sorry I’m late! Traffic was really heavy, so I missed the start.",
                ),
            ],
            vocabulary_highlights=[
                VocabHighlight(
                    word="held up",
                    meaning="delayed due to circumstances beyond your control",
                    example="I was held up at the station for twenty minutes.",
                )
            ],
        )

    if "presentation" in lower and ("remaining" in lower or "complete" in lower):
        return FluentCorrectionResponse(
            source="demo",
            original_sentence=cleaned,
            detected_language="Hinglish (Hindi + English)",
            corrected_sentence="We finished our presentation last night, though there is still one small edit left.",
            meaning_preserved_note="Demo Mode sample: captures both the completed deck and the pending tweak in crisp workplace English.",
            explanations=[
                ExplanationItem(
                    original_phrase="complete kar diya tha",
                    improved_phrase="finished",
                    reason='Using "we finished" keeps the sentence direct and avoids wordy verb combinations.',
                    category="Natural Phrasing",
                ),
                ExplanationItem(
                    original_phrase="one small change is remaining",
                    improved_phrase="there is still one small edit left",
                    reason='"Is remaining" sounds translated; "is left" is far more idiomatic.',
                    category="Structure",
                ),
            ],
            alternatives=[
                AlternativeExpression(
                    label="Standup Update",
                    sentence="We wrapped up the deck last night and just have one minor tweak left.",
                ),
                AlternativeExpression(
                    label="Formal Update",
                    sentence="Our presentation was completed last night; only one final revision remains.",
                ),
            ],
            vocabulary_highlights=[
                VocabHighlight(
                    word="wrapped up",
                    meaning="finished or completed a task or meeting",
                    example="Let’s wrap up this section before moving to Q&A.",
                )
            ],
        )

    revised = (
        re.sub(r"\bgaya tha\b", "went", cleaned, flags=re.I)
        .replace("purchased", "bought")
        .replace("revert back", "reply")
        .replace("return back", "return")
    )
    revised = revised[0].upper() + revised[1:] if revised else revised
    if revised and revised[-1] not in ".!?":
        revised += "."

    return FluentCorrectionResponse(
        source="demo",
        original_sentence=cleaned,
        detected_language="Hinglish / English (Demo Mode)",
        corrected_sentence=revised,
        meaning_preserved_note="Demo Mode sample output. Add SARVAM_API_KEY in backend/.env to enable real Sarvam LLM analysis.",
        explanations=[
            ExplanationItem(
                original_phrase="Demo rule check",
                improved_phrase="Live Sarvam LLM ready",
                reason="Real Hinglish comprehension and grammar explanations run automatically once SARVAM_API_KEY is configured.",
                category="Natural Phrasing",
            )
        ],
        alternatives=[
            AlternativeExpression(label="Clear Everyday", sentence=revised),
            AlternativeExpression(label="Polished", sentence=f"Personally, {revised[0].lower()}{revised[1:]}"),
        ],
        vocabulary_highlights=[
            VocabHighlight(
                word="concise",
                meaning="clear and effective using few words",
                example="Keep your opening sentence concise.",
            )
        ],
    )


def demo_speaking_evaluation(
    transcript: str,
    topic_title: str,
    audio_metrics: Optional[AudioMetrics],
) -> SpeakingEvaluationResponse:
    words = [w for w in transcript.split() if w.strip()]
    word_count = len(words)
    sentences = [s.strip() for s in re.split(r"[.!?]+", transcript) if s.strip()]
    fillers = re.findall(r"\b(um|uh|like|basically|actually|you know)\b", transcript, flags=re.I)
    unique_ratio = len({w.lower().strip(".,!?") for w in words}) / max(1, word_count)

    transcript_cats = [
        CategoryScore(
            name="Grammar",
            score=round(min(9.0, max(6.2, 7.8 if word_count >= 25 else 7.0)), 1),
            basis="transcript",
            feedback="Demo sample: check tense consistency when shifting between examples and opinions.",
        ),
        CategoryScore(
            name="Fluency",
            score=round(min(9.0, max(5.6, 8.2 - len(fillers) * 0.4)), 1),
            basis="transcript",
            feedback=f"Demo sample: spotted {len(fillers)} filler word(s) in the transcript.",
        ),
        CategoryScore(
            name="Vocabulary",
            score=round(min(9.0, max(6.0, 6.2 + unique_ratio * 3.0)), 1),
            basis="transcript",
            feedback="Demo sample: swap repeated generic words with concrete verbs.",
        ),
        CategoryScore(
            name="Content clarity",
            score=round(min(9.0, max(6.0, 8.0 if len(sentences) >= 3 else 6.8)), 1),
            basis="transcript",
            feedback=f'Addresses "{topic_title}". Support your main point with one brief example.',
        ),
        CategoryScore(
            name="Sentence structure",
            score=round(min(9.0, max(6.0, 7.9 if len(sentences) >= 4 else 6.7)), 1),
            basis="transcript",
            feedback="Break longer ideas into crisp, standalone sentences.",
        ),
    ]

    audio_cats = build_audio_categories(audio_metrics)
    all_scores = [c.score for c in transcript_cats] + [c.score for c in audio_cats]
    overall = round(sum(all_scores) / max(1, len(all_scores)), 1)

    cleaned_rewrite = re.sub(
        r"\b(um|uh|basically|actually|you know)\b,?\s*", "", transcript, flags=re.I
    )
    cleaned_rewrite = re.sub(r"\s{2,}", " ", cleaned_rewrite).strip()
    cleaned_rewrite = re.sub(
        r"(^|[.!?]\s+)([a-z])",
        lambda m: f"{m.group(1)}{m.group(2).upper()}",
        cleaned_rewrite,
    )

    return SpeakingEvaluationResponse(
        source="demo",
        transcript=transcript.strip(),
        overall_score=overall,
        score_basis_note=(
            "Transcript feedback is Demo Mode sample analysis; speaking pace & pause metrics were computed from real recorded audio. Pronunciation is intentionally not scored."
            if audio_cats
            else "Transcript feedback is Demo Mode sample analysis only. No audio recording was available for pace/pause measurement."
        ),
        transcript_categories=transcript_cats,
        audio_categories=audio_cats,
        strengths=[
            "Developed a complete thought around the prompt.",
            "Conversational tone suited for spoken practice.",
        ],
        areas_to_improve=[
            "Start with a crisp one-sentence takeaway.",
            "Replace filler words with calm half-second pauses.",
        ],
        recurring_patterns=["Opening sentence precision"],
        suggested_version=cleaned_rewrite or transcript.strip(),
        vocabulary_upgrades=[
            VocabUpgrade(
                original="very good",
                upgraded="effective / thoughtful",
                reason="More precise in presentations.",
            )
        ],
    )
