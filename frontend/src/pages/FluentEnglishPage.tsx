import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  AlertCircle,
  Info,
} from 'lucide-react';
import { BackendStatus, FluentCorrectionResult } from '../types';
import { HINGLISH_DEMO_EXAMPLES } from '../data/demoFixtures';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import {
  correctHinglishSentence,
  synthesizeSpeechOnDemand,
  transcribeAudio,
} from '../lib/api';
import { speakWithBrowserPreview, stopBrowserPreview } from '../lib/audio';
import { VoiceRecorderCard } from '../components/voice/VoiceRecorderCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

interface FluentEnglishPageProps {
  backendStatus: BackendStatus;
  onSessionComplete: (payload: {
    title: string;
    durationSeconds: number;
    summary: string;
    source: 'sarvam' | 'demo';
    mistakes?: {
      pattern: string;
      category: string;
      exampleBefore: string;
      exampleAfter: string;
      recommendedMode: 'fluent-english';
    }[];
    vocab?: { word: string; meaning: string; example: string }[];
  }) => void;
}

export function FluentEnglishPage({
  backendStatus,
  onSessionComplete,
}: FluentEnglishPageProps) {
  const recorder = useVoiceRecorder(90);
  const [selectedLangId, setSelectedLangId] = useState<string>('auto');
  const selectedLang =
    SUPPORTED_LANGUAGES.find((l) => l.id === selectedLangId) || SUPPORTED_LANGUAGES[0];
  const [inputText, setInputText] = useState(HINGLISH_DEMO_EXAMPLES[0].input);
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeLabel, setTranscribeLabel] = useState<string | undefined>(undefined);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<FluentCorrectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // On-demand TTS state (saves Bulbul v4 Flash credits)
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsSourceLabel, setTtsSourceLabel] = useState<string | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      stopBrowserPreview();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const handleTranscribe = async () => {
    if (!recorder.audioBlob) return;
    setError(null);
    setTranscribing(true);
    try {
      if (!backendStatus.online || !backendStatus.sarvam_configured) {
        setError(
          'Live speech-to-text requires the FastAPI backend with SARVAM_API_KEY configured (Saaras v4). Meanwhile, edit the text below or try one of the quick multilingual examples to test Demo Mode coaching.'
        );
        return;
      }
      const stt = await transcribeAudio(
        recorder.audioBlob,
        recorder.mimeType,
        'codemix',
        selectedLang.sarvamCode,
        (current, total) =>
          setTranscribeLabel(total > 1 ? `Transcribing part ${current}/${total}…` : 'Transcribing…')
      );
      if (stt.transcript) {
        setInputText(stt.transcript);
      } else {
        setError('Could not detect speech in the recording. Please try speaking closer to the mic.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      setTranscribing(false);
      setTranscribeLabel(undefined);
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (text.length < 3) {
      setError('Please speak or type a sentence first.');
      return;
    }
    setError(null);
    setResult(null);
    setTtsSourceLabel(null);
    setAnalyzing(true);

    try {
      const data = await correctHinglishSentence(
        text,
        backendStatus.online,
        selectedLang.llmHint
      );
      setResult(data);
      onSessionComplete({
        title: `Fluent English · ${text.slice(0, 32)}${text.length > 32 ? '…' : ''}`,
        durationSeconds: Math.max(45, recorder.elapsedSeconds || 45),
        summary: data.corrected_sentence,
        source: data.source,
        mistakes: data.explanations
          .filter(
            (e) =>
              !/^(demo rule check|sample rule check)/i.test(e.original_phrase.trim())
          )
          .slice(0, 2)
          .map((e) => ({
            pattern: `${e.category}: ${e.original_phrase}`,
            category: e.category,
            exampleBefore: e.original_phrase,
            exampleAfter: e.improved_phrase,
            recommendedMode: 'fluent-english',
          })),
        vocab: data.vocabulary_highlights,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze sentence.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleListen = async () => {
    if (!result) return;
    if (ttsPlaying) {
      stopBrowserPreview();
      audioElRef.current?.pause();
      setTtsPlaying(false);
      return;
    }

    setError(null);
    // Credit optimisation: generate TTS strictly on click
    if (backendStatus.online && backendStatus.sarvam_configured) {
      setTtsLoading(true);
      try {
        const res = await synthesizeSpeechOnDemand(result.corrected_sentence, 'en-IN');
        if (res.audio_base64) {
          const audio = new Audio(`data:${res.mime_type || 'audio/wav'};base64,${res.audio_base64}`);
          audioElRef.current = audio;
          setTtsSourceLabel('Bulbul v4 Flash · Sarvam AI');
          setTtsPlaying(true);
          audio.onended = () => setTtsPlaying(false);
          audio.onerror = () => setTtsPlaying(false);
          await audio.play();
          return;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bulbul TTS unavailable.');
      } finally {
        setTtsLoading(false);
      }
    }

    // Clearly labelled browser fallback when Sarvam TTS is not configured
    const started = speakWithBrowserPreview(
      result.corrected_sentence,
      () => setTtsPlaying(false),
      () => {
        setTtsPlaying(false);
        setError('Browser voice playback is not supported on this device.');
      }
    );
    if (started) {
      setTtsSourceLabel('Browser Preview Voice (Demo Mode)');
      setTtsPlaying(true);
    }
  };

  const handleRetry = () => {
    stopBrowserPreview();
    audioElRef.current?.pause();
    setTtsPlaying(false);
    setTtsSourceLabel(null);
    setResult(null);
    setError(null);
    recorder.resetRecording();
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge tone="indigo">Mode 01 · Multilingual Fluency Bridge</Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy mt-2">
            From Your Language to Fluent English
          </h1>
          <p className="text-sm text-navy-muted mt-1.5 max-w-2xl leading-relaxed">
            Speak naturally in Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam, Punjabi, English, or code-mixed speech. Vaani AI preserves your meaning and turns it into natural everyday English.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] text-navy-subtle bg-canvas-subtle border border-slate-900/[0.06] px-3 py-1.5 rounded-full shrink-0">
          <Info className="w-3.5 h-3.5 text-vaani-indigo" />
          Text first · Audio on demand (saves credits)
        </div>
      </div>

      {/* Language Selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-navy-subtle mr-1">Spoken language:</span>
        {SUPPORTED_LANGUAGES.map((lang) => {
          const active = lang.id === selectedLangId;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => setSelectedLangId(lang.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                active
                  ? 'bg-vaani-indigo text-white border-vaani-indigo shadow-sm'
                  : 'bg-white text-navy-muted border-slate-900/[0.08] hover:border-vaani-indigo/30 hover:text-navy'
              }`}
            >
              {lang.label}
            </button>
          );
        })}
      </div>

      {/* Recorder + Input Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <VoiceRecorderCard
            recorder={recorder}
            maxSeconds={90}
            idleLabel={
              selectedLang.id === 'auto'
                ? 'Tap to speak in any language'
                : `Tap to speak in ${selectedLang.label}`
            }
            helperText="Supports English + 22 Indian languages & code-mixing via Sarvam Saaras v4."
            showTranscribeAction
            transcribing={transcribing}
            transcribeLabel={transcribeLabel}
            onTranscribe={handleTranscribe}
          />
        </div>

        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="hinglish-input"
              className="text-sm font-semibold text-navy"
            >
              Your sentence (transcript or typed)
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {HINGLISH_DEMO_EXAMPLES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setInputText(ex.input);
                    setError(null);
                  }}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-canvas-subtle text-navy-muted hover:bg-vaani-tint hover:text-vaani-indigo border border-slate-900/[0.06] transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="hinglish-input"
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Example: Yesterday main market gaya tha and I purchased some clothes."
            className="w-full rounded-xl border border-slate-900/10 bg-canvas/60 px-4 py-3 text-[15px] text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-vaani-indigo/25 focus:border-vaani-indigo/40 resize-none leading-relaxed"
          />

          {error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-navy-subtle">
              {backendStatus.mode === 'sarvam'
                ? `Using Sarvam LLM (${backendStatus.llm_model}) via backend.`
                : 'Demo Mode: sample analysis shown until SARVAM_API_KEY is added.'}
            </span>
            <div className="flex items-center gap-2">
              {(result || inputText) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Reset
                </Button>
              )}
              <Button
                variant="primary"
                size="md"
                onClick={() => handleAnalyze()}
                disabled={analyzing || !inputText.trim()}
                leftIcon={analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                rightIcon={!analyzing ? <ArrowRight className="w-4 h-4" /> : undefined}
              >
                {analyzing ? 'Refining…' : 'Improve English'}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Results View */}
      {result && (
        <section className="space-y-5 animate-slide-up">
          {/* Primary Comparison Card */}
          <Card className="p-6 sm:p-7 border-vaani-indigo/15">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={result.source === 'sarvam' ? 'emerald' : 'amber'}>
                  {result.source === 'sarvam'
                    ? 'Sarvam AI · Live Response'
                    : 'Demo Mode · Sample Feedback'}
                </Badge>
                <Badge tone="neutral">{result.detected_language}</Badge>
                {result.cached && <Badge tone="indigo">Reused from cache · 0 credits</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="soft"
                  size="sm"
                  onClick={handleListen}
                  disabled={ttsLoading}
                  leftIcon={
                    ttsLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : ttsPlaying ? (
                      <VolumeX className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {ttsLoading
                    ? 'Generating audio…'
                    : ttsPlaying
                    ? 'Stop'
                    : 'Hear corrected sentence'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRetry}
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                >
                  Practice again
                </Button>
              </div>
            </div>

            {ttsSourceLabel && (
              <p className="text-[11px] text-navy-subtle mb-3 -mt-2 text-right">
                Playback source: {ttsSourceLabel}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-canvas-subtle/80 border border-slate-900/[0.05] p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-navy-subtle mb-2">
                  What you said
                </div>
                <p className="text-[15px] text-navy-muted leading-relaxed">
                  &ldquo;{result.original_sentence}&rdquo;
                </p>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-vaani-tint to-vaani-lavender border border-vaani-indigo/15 p-5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-vaani-indigo mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Natural fluent English
                </div>
                <p className="font-display text-lg font-semibold text-navy leading-relaxed">
                  &ldquo;{result.corrected_sentence}&rdquo;
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-emerald-50/60 border border-emerald-200/60 px-4 py-3 text-xs text-emerald-900 leading-relaxed">
              <span className="font-semibold">Meaning preserved:</span> {result.meaning_preserved_note}
            </div>
          </Card>

          {/* Explanations & Alternatives */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-navy flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-vaani-indigo" />
                Why this sounds better
              </h3>
              <div className="space-y-3">
                {result.explanations.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-900/[0.06] bg-canvas/50 p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-navy-muted border border-slate-200/80 font-medium">
                        {item.original_phrase}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-semibold">
                        {item.improved_phrase}
                      </span>
                      <Badge tone="neutral" className="ml-auto">
                        {item.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-navy-muted leading-relaxed">{item.reason}</p>
                  </div>
                ))}
              </div>
            </Card>

            <div className="lg:col-span-5 space-y-5">
              <Card className="p-6 space-y-3.5">
                <h3 className="font-display text-base font-bold text-navy">
                  Natural alternatives
                </h3>
                <div className="space-y-3">
                  {result.alternatives.map((alt, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-canvas-subtle/75 border border-slate-900/[0.05] p-3.5"
                    >
                      <div className="text-[11px] font-semibold text-vaani-indigo mb-1">
                        {alt.label}
                      </div>
                      <p className="text-sm text-navy leading-relaxed">&ldquo;{alt.sentence}&rdquo;</p>
                    </div>
                  ))}
                </div>
              </Card>

              {result.vocabulary_highlights.length > 0 && (
                <Card className="p-5 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-navy-subtle">
                    Useful expression saved
                  </div>
                  {result.vocabulary_highlights.map((v, idx) => (
                    <div key={idx}>
                      <div className="text-sm font-semibold text-navy">{v.word}</div>
                      <div className="text-xs text-navy-muted mt-0.5">{v.meaning}</div>
                      <div className="text-xs italic text-navy-subtle mt-1">
                        &ldquo;{v.example}&rdquo;
                      </div>
                    </div>
                  ))}
                </Card>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
