import {
  AudioMetrics,
  BackendStatus,
  Difficulty,
  FluentCorrectionResult,
  SpeakingEvaluationResult,
} from '../types';
import {
  buildDemoFluentCorrection,
  buildDemoSpeakingEvaluation,
} from '../data/demoFixtures';
import { getCached, makeCacheKey, setCached } from './cache';
import { mimeTypeToExtension } from './audio';
import { splitAudioIntoWavChunks } from './audioChunker';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const OFFLINE_STATUS: BackendStatus = {
  online: false,
  sarvam_configured: false,
  stt_model: 'saaras:v4',
  llm_model: 'sarvam-105b',
  tts_model: 'bulbul:v4-flash',
  mode: 'demo',
  supabase_configured: false,
  message: 'Backend not reachable — running in clearly labelled Demo Mode.',
};

export async function fetchBackendStatus(): Promise<BackendStatus> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${API_BASE}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return OFFLINE_STATUS;
    const data = await res.json();
    return {
      online: true,
      sarvam_configured: Boolean(data.sarvam_configured),
      stt_model: data.stt_model || 'saaras:v4',
      llm_model: data.llm_model || 'sarvam-105b',
      tts_model: data.tts_model || 'bulbul:v4-flash',
      mode: data.sarvam_configured ? 'sarvam' : 'demo',
      supabase_configured: Boolean(data.supabase_configured),
      message: data.message || 'Connected to Vaani AI backend.',
    };
  } catch {
    return OFFLINE_STATUS;
  }
}

export interface SttResponse {
  source: 'sarvam' | 'demo';
  transcript: string;
  language_code?: string;
  message?: string;
}

export async function transcribeAudio(
  audioBlob: Blob,
  mimeType: string,
  mode: 'codemix' | 'transcribe' = 'codemix',
  languageCode = '',
  onProgress?: (current: number, total: number) => void
): Promise<SttResponse> {
  // Automatically slice audio > 25s into clean 16kHz mono WAV chunks so Sarvam's
  // 30-second synchronous REST limit never blocks long public-speaking recordings.
  const chunks = await splitAudioIntoWavChunks(audioBlob, 25);
  const transcripts: string[] = [];
  let detectedLang: string | undefined;
  let lastSource: 'sarvam' | 'demo' = 'sarvam';
  let lastMessage: string | undefined;

  for (let i = 0; i < chunks.length; i += 1) {
    onProgress?.(i + 1, chunks.length);
    const chunk = chunks[i];
    const isWav = chunk.type === 'audio/wav';
    const rawMime = isWav ? 'audio/wav' : mimeType || chunk.type || 'audio/webm';
    const cleanMime = rawMime.split(';')[0].trim().toLowerCase() || 'audio/wav';
    const ext = mimeTypeToExtension(cleanMime);
    const cleanBlob =
      chunk.type === cleanMime ? chunk : new Blob([chunk], { type: cleanMime });

    const formData = new FormData();
    formData.append('audio', cleanBlob, `recording_part${i + 1}.${ext}`);
    formData.append('mode', mode);
    if (languageCode) {
      formData.append('language_code', languageCode);
    }

    const res = await fetch(`${API_BASE}/api/stt`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Transcription request failed.' }));
      throw new Error(err.detail || 'Could not transcribe audio.');
    }

    const data: SttResponse = await res.json();
    lastSource = data.source;
    lastMessage = data.message;
    if (data.language_code && !detectedLang) detectedLang = data.language_code;
    if (data.transcript?.trim()) {
      transcripts.push(data.transcript.trim());
    }
    if (data.source === 'demo') break;
  }

  return {
    source: lastSource,
    transcript: transcripts.join(' ').replace(/\s+/g, ' ').trim(),
    language_code: detectedLang,
    message: lastMessage,
  };
}

export async function correctHinglishSentence(
  text: string,
  backendOnline: boolean,
  sourceLanguage = 'auto'
): Promise<FluentCorrectionResult> {
  const cacheKey = makeCacheKey('fluent', `${sourceLanguage}|${text}`);
  const cached = getCached<FluentCorrectionResult>(cacheKey);
  if (cached) return { ...cached, cached: true };

  if (!backendOnline) {
    await delay(450);
    const demo = buildDemoFluentCorrection(text);
    setCached(cacheKey, demo);
    return demo;
  }

  const res = await fetch(`${API_BASE}/api/fluent/correct`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, source_language: sourceLanguage }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Correction request failed.' }));
    throw new Error(err.detail || 'Failed to analyze sentence.');
  }

  const data: FluentCorrectionResult = await res.json();
  setCached(cacheKey, data);
  return data;
}

export async function evaluateSpeaking(params: {
  transcript: string;
  topicTitle: string;
  topicPrompt: string;
  difficulty: Difficulty;
  audioMetrics: AudioMetrics | null;
  backendOnline: boolean;
}): Promise<SpeakingEvaluationResult> {
  const cacheKey = makeCacheKey(
    'eval',
    `${params.difficulty}|${params.topicTitle}|${params.transcript}|${params.audioMetrics?.words_per_minute ?? 'na'}`
  );
  const cached = getCached<SpeakingEvaluationResult>(cacheKey);
  if (cached) return { ...cached, cached: true };

  if (!params.backendOnline) {
    await delay(550);
    const demo = buildDemoSpeakingEvaluation(
      params.transcript,
      params.audioMetrics,
      params.topicTitle
    );
    setCached(cacheKey, demo);
    return demo;
  }

  const res = await fetch(`${API_BASE}/api/speaking/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript: params.transcript,
      topic_title: params.topicTitle,
      topic_prompt: params.topicPrompt,
      difficulty: params.difficulty,
      audio_metrics: params.audioMetrics,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Evaluation request failed.' }));
    throw new Error(err.detail || 'Failed to evaluate speech.');
  }

  const data: SpeakingEvaluationResult = await res.json();
  setCached(cacheKey, data);
  return data;
}

export interface TtsResponse {
  source: 'sarvam' | 'demo';
  audio_base64: string | null;
  mime_type: string;
  message?: string;
}

export async function synthesizeSpeechOnDemand(
  text: string,
  languageCode = 'en-IN'
): Promise<TtsResponse> {
  const cacheKey = makeCacheKey('tts', `${languageCode}|${text}`);
  const cached = getCached<TtsResponse>(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${API_BASE}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, target_language_code: languageCode }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Audio synthesis failed.' }));
    throw new Error(err.detail || 'Could not generate speech audio.');
  }

  const data: TtsResponse = await res.json();
  if (data.audio_base64) setCached(cacheKey, data);
  return data;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
