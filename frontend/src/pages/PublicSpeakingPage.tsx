import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Activity,
} from 'lucide-react';
import {
  AudioMetrics,
  BackendStatus,
  Difficulty,
  SpeakingEvaluationResult,
} from '../types';
import { SPEAKING_TOPICS } from '../data/speakingTopics';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { evaluateSpeaking, transcribeAudio } from '../lib/api';
import { analyzeAudioBlob } from '../lib/audioAnalysis';
import { formatDuration } from '../lib/audio';
import { VoiceRecorderCard } from '../components/voice/VoiceRecorderCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ScoreRing } from '../components/ui/ScoreRing';
import { ProgressBar } from '../components/ui/ProgressBar';

interface PublicSpeakingPageProps {
  backendStatus: BackendStatus;
  onSessionComplete: (payload: {
    title: string;
    durationSeconds: number;
    score: number;
    summary: string;
    source: 'sarvam' | 'demo';
    mistakes?: {
      pattern: string;
      category: string;
      exampleBefore: string;
      exampleAfter: string;
      recommendedMode: 'public-speaking';
    }[];
    vocab?: { word: string; meaning: string; example: string }[];
  }) => void;
}

const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export function PublicSpeakingPage({
  backendStatus,
  onSessionComplete,
}: PublicSpeakingPageProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate');
  const filteredTopics = SPEAKING_TOPICS.filter((t) => t.difficulty === difficulty);
  const [topicIndex, setTopicIndex] = useState(0);
  const topic = filteredTopics[topicIndex % filteredTopics.length];

  const recorder = useVoiceRecorder(180);
  const [transcript, setTranscript] = useState('');
  const [audioMetrics, setAudioMetrics] = useState<AudioMetrics | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [transcribeLabel, setTranscribeLabel] = useState<string | undefined>(undefined);
  const [evaluating, setEvaluating] = useState(false);
  const [report, setReport] = useState<SpeakingEvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDifficultyChange = (next: Difficulty) => {
    setDifficulty(next);
    setTopicIndex(0);
    setReport(null);
    setAudioMetrics(null);
    setError(null);
  };

  const handleNextTopic = () => {
    setTopicIndex((prev) => (prev + 1) % filteredTopics.length);
    setReport(null);
    setAudioMetrics(null);
    setTranscript('');
    setError(null);
    recorder.resetRecording();
  };

  const handleTranscribe = async () => {
    if (!recorder.audioBlob) return;
    setError(null);
    setTranscribing(true);
    try {
      if (!backendStatus.online || !backendStatus.sarvam_configured) {
        setError(
          'Live speech transcription requires the FastAPI backend with SARVAM_API_KEY configured (Saaras v4). You can still paste or type your transcript below to run Demo Mode evaluation plus real audio pace/pause analysis on your recording.'
        );
        return;
      }
      const res = await transcribeAudio(
        recorder.audioBlob,
        recorder.mimeType,
        'codemix',
        '',
        (current, total) =>
          setTranscribeLabel(total > 1 ? `Transcribing part ${current}/${total}…` : 'Transcribing…')
      );
      setTranscript(res.transcript);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      setTranscribing(false);
      setTranscribeLabel(undefined);
    }
  };

  const handleEvaluate = async () => {
    const cleanTranscript = transcript.trim();
    if (cleanTranscript.length < 10) {
      setError('Please provide a short transcript (at least 10 characters) so Vaani AI can evaluate your speech.');
      return;
    }
    setError(null);
    setEvaluating(true);
    try {
      // Honest audio-based pace/pause measurement ONLY when real recorded audio exists
      let computedMetrics: AudioMetrics | null = null;
      if (recorder.audioBlob) {
        computedMetrics = await analyzeAudioBlob(
          recorder.audioBlob,
          cleanTranscript,
          recorder.elapsedSeconds
        );
      }
      setAudioMetrics(computedMetrics);

      const evaluation = await evaluateSpeaking({
        transcript: cleanTranscript,
        topicTitle: topic.title,
        topicPrompt: topic.prompt,
        difficulty,
        audioMetrics: computedMetrics,
        backendOnline: backendStatus.online,
      });
      setReport(evaluation);

      onSessionComplete({
        title: topic.title,
        durationSeconds: Math.max(45, Math.round(computedMetrics?.duration_seconds || recorder.elapsedSeconds || 60)),
        score: evaluation.overall_score,
        summary: evaluation.areas_to_improve[0] || 'Completed structured speaking practice.',
        source: evaluation.source,
        vocab: evaluation.vocabulary_upgrades.slice(0, 1).map((u) => ({
          word: u.upgraded,
          meaning: u.reason,
          example: `Replace "${u.original}" with "${u.upgraded}".`,
        })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleRetry = () => {
    recorder.resetRecording();
    setReport(null);
    setAudioMetrics(null);
    setError(null);
  };

  const handleLoadSampleTranscript = () => {
    setTranscript(
      topic.type === 'passage'
        ? topic.prompt
        : 'Actually, I think this topic matters a lot in daily life. First, having clear structure helps people focus and communicate better. On the other hand, we also need flexibility so we do not lose creativity. Basically, the best approach is a balanced routine that supports steady growth and confident conversations.'
    );
    setError(null);
  };

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header + Difficulty Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Badge tone="violet">Mode 02 · Structured Coaching</Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy mt-2">
            Public Speaking Coach
          </h1>
          <p className="text-sm text-navy-muted mt-1.5 max-w-2xl leading-relaxed">
            Deliver a short talk or read a passage aloud. We clearly separate transcript-based feedback from measured audio pace &amp; pause metrics—never inventing pronunciation scores from text.
          </p>
        </div>

        {/* Difficulty Pills */}
        <div
          className="inline-flex p-1 rounded-xl bg-canvas-subtle border border-slate-900/[0.06] shrink-0 self-start"
          role="tablist"
          aria-label="Difficulty selection"
        >
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              role="tab"
              aria-selected={difficulty === level}
              onClick={() => handleDifficultyChange(level)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                difficulty === level
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-navy-muted hover:text-navy'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Card */}
      <Card className="p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="violet">{topic.type === 'passage' ? 'Reading Passage' : 'Speaking Prompt'}</Badge>
              <Badge tone="neutral">{topic.focusTag}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-navy-subtle tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                Target: ~{formatDuration(topic.recommendedSeconds)}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-navy">{topic.title}</h2>
            <p
              className={`text-[15px] leading-relaxed ${
                topic.type === 'passage'
                  ? 'text-navy font-medium bg-canvas-subtle/70 border border-slate-900/[0.05] rounded-xl p-4'
                  : 'text-navy-muted'
              }`}
            >
              {topic.prompt}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleNextTopic}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Another prompt
          </Button>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-900/[0.06] flex flex-wrap gap-x-6 gap-y-2">
          {topic.guidance.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-navy-muted">
              <CheckCircle2 className="w-3.5 h-3.5 text-vaani-violet shrink-0 mt-0.5" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Recorder & Transcript */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <VoiceRecorderCard
            recorder={recorder}
            maxSeconds={180}
            idleLabel="Record your response"
            helperText={`Aim for ${formatDuration(topic.recommendedSeconds)}. Audio recording enables real pace (WPM) & pause measurement.`}
            showTranscribeAction
            transcribing={transcribing}
            transcribeLabel={transcribeLabel}
            onTranscribe={handleTranscribe}
          />
        </div>

        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="speech-transcript" className="text-sm font-semibold text-navy">
              Speech transcript
            </label>
            <button
              type="button"
              onClick={handleLoadSampleTranscript}
              className="text-xs font-medium text-vaani-indigo hover:underline"
            >
              Insert sample transcript
            </button>
          </div>

          <textarea
            id="speech-transcript"
            rows={6}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your Saaras v4 transcript will appear here after recording—or type/paste a draft response to preview evaluation."
            className="w-full rounded-xl border border-slate-900/10 bg-canvas/60 px-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-vaani-violet/25 resize-none leading-relaxed"
          />

          <div className="flex items-start gap-2 rounded-xl bg-canvas-subtle/80 border border-slate-900/[0.05] p-3 text-[11px] text-navy-muted leading-relaxed">
            <Info className="w-3.5 h-3.5 text-vaani-indigo shrink-0 mt-0.5" />
            <span>
              <strong>Honest evaluation policy:</strong> Grammar, fluency, vocabulary, clarity, and structure are assessed from the transcript. Speaking pace &amp; pauses are measured strictly from recorded audio. Pronunciation and intonation are never fabricated from text.
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 leading-relaxed">{error}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            {report && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRetry}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Retry exercise
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              onClick={handleEvaluate}
              disabled={evaluating || !transcript.trim()}
              leftIcon={evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            >
              {evaluating ? 'Analyzing speech…' : 'Generate evaluation report'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Evaluation Report */}
      {report && (
        <section className="space-y-6 animate-slide-up">
          {/* Overall Summary */}
          <Card className="p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="shrink-0 flex justify-center sm:justify-start">
                <ScoreRing score={report.overall_score} size={108} strokeWidth={8} />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={report.source === 'sarvam' ? 'emerald' : 'amber'}>
                    {report.source === 'sarvam'
                      ? 'Sarvam AI · Live Evaluation'
                      : 'Demo Mode · Sample Report'}
                  </Badge>
                  <Badge tone="neutral">{difficulty}</Badge>
                </div>
                <h2 className="font-display text-xl font-bold text-navy">
                  Speaking evaluation for &ldquo;{topic.title}&rdquo;
                </h2>
                <p className="text-xs text-navy-muted leading-relaxed">
                  {report.score_basis_note}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRetry}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="self-start sm:self-center"
              >
                Retry exercise
              </Button>
            </div>
          </Card>

          {/* Transparent Split: Transcript vs Audio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Transcript-Based Categories */}
            <Card className="lg:col-span-7 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-navy flex items-center gap-2">
                  <FileText className="w-4 h-4 text-vaani-indigo" />
                  Transcript-Based Feedback
                </h3>
                <Badge tone="indigo">Text analysis</Badge>
              </div>
              <div className="space-y-4">
                {report.transcript_categories.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-navy">{cat.name}</span>
                      <span className="font-mono text-xs font-semibold text-vaani-indigo tabular-nums">
                        {cat.score.toFixed(1)} / 10
                      </span>
                    </div>
                    <ProgressBar value={cat.score} max={10} heightClass="h-1.5" />
                    <p className="text-xs text-navy-muted leading-relaxed">{cat.feedback}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Audio-Based Delivery */}
            <Card className="lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-navy flex items-center gap-2">
                  <Activity className="w-4 h-4 text-vaani-violet" />
                  Audio-Based Delivery
                </h3>
                <Badge tone={report.audio_categories.length > 0 ? 'emerald' : 'neutral'}>
                  {report.audio_categories.length > 0 ? 'Audio measured' : 'Not recorded'}
                </Badge>
              </div>

              {report.audio_categories.length > 0 && audioMetrics ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl bg-canvas-subtle p-3 text-center">
                      <div className="font-display text-lg font-bold text-navy tabular-nums">
                        {audioMetrics.words_per_minute ?? '—'}
                      </div>
                      <div className="text-[10px] text-navy-subtle uppercase tracking-wider">WPM</div>
                    </div>
                    <div className="rounded-xl bg-canvas-subtle p-3 text-center">
                      <div className="font-display text-lg font-bold text-navy tabular-nums">
                        {audioMetrics.pause_count ?? '—'}
                      </div>
                      <div className="text-[10px] text-navy-subtle uppercase tracking-wider">Pauses</div>
                    </div>
                    <div className="rounded-xl bg-canvas-subtle p-3 text-center">
                      <div className="font-display text-lg font-bold text-navy tabular-nums">
                        {audioMetrics.silence_ratio !== null
                          ? `${Math.round(audioMetrics.silence_ratio * 100)}%`
                          : '—'}
                      </div>
                      <div className="text-[10px] text-navy-subtle uppercase tracking-wider">Silence</div>
                    </div>
                  </div>
                  {report.audio_categories.map((cat) => (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-navy">{cat.name}</span>
                        <span className="font-mono text-xs font-semibold text-vaani-violet tabular-nums">
                          {cat.score.toFixed(1)} / 10
                        </span>
                      </div>
                      <ProgressBar
                        value={cat.score}
                        max={10}
                        heightClass="h-1.5"
                        colorClass="bg-gradient-to-r from-violet-500 to-purple-600"
                      />
                      <p className="text-xs text-navy-muted leading-relaxed">{cat.feedback}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-canvas-subtle/80 border border-dashed border-slate-300 p-5 text-center space-y-2">
                  <p className="text-sm font-medium text-navy">Audio analysis unavailable</p>
                  <p className="text-xs text-navy-muted leading-relaxed">
                    Record your voice above to measure speaking pace (WPM) and silent pauses directly from the audio waveform.
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-slate-900/[0.06] bg-canvas/70 p-3 text-[11px] text-navy-subtle leading-relaxed">
                <strong>Not scored from text:</strong> Pronunciation accuracy, accent clarity, pitch variation, and vocal warmth require acoustic/prosodic analysis.
              </div>
            </Card>
          </div>

          {/* Strengths, Improvements, Suggested Rewrite */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-emerald-800">Strengths</h3>
              <ul className="space-y-2.5">
                {report.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-navy-muted leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-amber-800">Areas to improve</h3>
              <ul className="space-y-2.5">
                {report.areas_to_improve.map((a, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-navy-muted leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card className="p-6 bg-gradient-to-br from-vaani-tint/60 to-white border-vaani-indigo/15 space-y-3">
            <h3 className="font-display text-base font-bold text-navy">Suggested refined version</h3>
            <p className="text-sm text-navy leading-relaxed whitespace-pre-line">
              {report.suggested_version}
            </p>
            {report.vocabulary_upgrades.length > 0 && (
              <div className="pt-3 border-t border-slate-900/[0.06] flex flex-wrap gap-3">
                {report.vocabulary_upgrades.map((u, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white border border-slate-900/[0.06] px-3.5 py-2 text-xs"
                  >
                    <span className="text-navy-muted font-medium">{u.original}</span>
                    <span className="mx-1.5 text-slate-400">→</span>
                    <span className="font-semibold text-emerald-700">{u.upgraded}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>
      )}
    </div>
  );
}
