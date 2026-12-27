import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  BackendStatus,
  ChallengeRecord,
  DailyChallengeTopic,
  SpeakingEvaluationResult,
} from '../types';
import { DAILY_CHALLENGES } from '../data/dailyChallenges';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { evaluateSpeaking, transcribeAudio } from '../lib/api';
import { analyzeAudioBlob } from '../lib/audioAnalysis';
import { formatDuration } from '../lib/audio';
import { VoiceRecorderCard } from '../components/voice/VoiceRecorderCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ScoreRing } from '../components/ui/ScoreRing';

type Phase = 'understand' | 'speak' | 'feedback' | 'retry';

const PHASES: { id: Phase; label: string; durationSec: number; desc: string }[] = [
  { id: 'understand', label: '1. Understand', durationSec: 60, desc: 'Read prompt & outline 3 points' },
  { id: 'speak', label: '2. Speak', durationSec: 120, desc: 'Record your response aloud' },
  { id: 'feedback', label: '3. Feedback', durationSec: 60, desc: 'Review AI coaching insights' },
  { id: 'retry', label: '4. Retry', durationSec: 60, desc: 'Speak again with one tweak' },
];

interface DailyChallengePageProps {
  backendStatus: BackendStatus;
  streakDays: number;
  challengeHistory: ChallengeRecord[];
  onChallengeComplete: (payload: {
    challenge: Omit<ChallengeRecord, 'completedAt'>;
    summary: string;
  }) => void;
}

export function DailyChallengePage({
  backendStatus,
  streakDays,
  challengeHistory,
  onChallengeComplete,
}: DailyChallengePageProps) {
  const defaultIdx = Math.min(DAILY_CHALLENGES.length - 1, challengeHistory.length);
  const [selectedDay, setSelectedDay] = useState<number>(DAILY_CHALLENGES[defaultIdx].day);
  const challenge: DailyChallengeTopic =
    DAILY_CHALLENGES.find((c) => c.day === selectedDay) || DAILY_CHALLENGES[0];

  const [phase, setPhase] = useState<Phase>('understand');
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [transcribing, setTranscribing] = useState<boolean>(false);
  const [transcribeLabel, setTranscribeLabel] = useState<string | undefined>(undefined);
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<SpeakingEvaluationResult | null>(null);
  const [retryDone, setRetryDone] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const recorder = useVoiceRecorder(120);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const goToPhase = (next: Phase) => {
    const meta = PHASES.find((p) => p.id === next)!;
    setPhase(next);
    setSecondsLeft(meta.durationSec);
    setTimerRunning(next === 'understand');
    setError(null);
  };

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    setPhase('understand');
    setSecondsLeft(60);
    setTimerRunning(false);
    setTranscript('');
    setFeedback(null);
    setRetryDone(false);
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
          'Live STT requires backend SARVAM_API_KEY (Saaras v4). Use the sample transcript button or type what you spoke to get instant Demo Mode feedback.'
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

  const handleGetFeedback = async () => {
    const text = transcript.trim();
    if (text.length < 10) {
      setError('Add a short transcript (or click "Use sample response") before generating feedback.');
      return;
    }
    setError(null);
    setEvaluating(true);
    try {
      const audioMetrics = recorder.audioBlob
        ? await analyzeAudioBlob(recorder.audioBlob, text, recorder.elapsedSeconds)
        : null;
      const result = await evaluateSpeaking({
        transcript: text,
        topicTitle: `Day ${challenge.day}: ${challenge.title}`,
        topicPrompt: challenge.prompt,
        difficulty: challenge.difficulty,
        audioMetrics,
        backendOnline: backendStatus.online,
      });
      setFeedback(result);
      goToPhase('feedback');

      onChallengeComplete({
        challenge: {
          day: challenge.day,
          topicId: challenge.id,
          title: challenge.title,
          score: result.overall_score,
          durationSeconds: Math.max(180, recorder.elapsedSeconds + 180),
          source: result.source,
        },
        summary: result.areas_to_improve[0] || `Completed Day ${challenge.day} challenge.`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate feedback.');
    } finally {
      setEvaluating(false);
    }
  };

  const completedMap = new Map(challengeHistory.map((c) => [c.day, c]));
  const currentCompletion = completedMap.get(challenge.day);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge tone="amber">
            <Flame className="w-3 h-3" />
            Mode 03 · 5-Minute Habit Builder
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy mt-2">
            Daily 5-Minute Challenge
          </h1>
          <p className="text-sm text-navy-muted mt-1.5 max-w-2xl leading-relaxed">
            Predefined daily speaking sprints keep API credits low while helping you build an effortless speaking streak.
          </p>
        </div>

        <Card className="px-4 py-3 flex items-center gap-3 shrink-0 self-start">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-600">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-lg font-bold text-navy leading-none tabular-nums">
              {streakDays} day streak
            </div>
            <div className="text-[11px] text-navy-subtle mt-0.5 tabular-nums">
              {challengeHistory.length}/{DAILY_CHALLENGES.length} completed
            </div>
          </div>
        </Card>
      </div>

      {/* Horizontal Day Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {DAILY_CHALLENGES.map((item) => {
          const done = completedMap.get(item.day);
          const active = item.day === selectedDay;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectDay(item.day)}
              className={`shrink-0 flex flex-col items-start px-3.5 py-2.5 rounded-xl border text-left transition-all min-w-[112px] ${
                active
                  ? 'bg-navy text-white border-navy shadow-sm'
                  : done
                  ? 'bg-emerald-50/70 text-emerald-900 border-emerald-200/70 hover:bg-emerald-50'
                  : 'bg-white text-navy-muted border-slate-900/[0.07] hover:border-slate-900/15'
              }`}
            >
              <div className="flex items-center justify-between w-full text-[11px] font-semibold">
                <span>Day {item.day}</span>
                {done && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${active ? 'text-emerald-300' : 'text-emerald-600'}`}
                  />
                )}
              </div>
              <span
                className={`text-[11px] mt-1 truncate w-full ${
                  active ? 'text-slate-200' : 'text-navy-subtle'
                }`}
              >
                {done ? `Score ${done.score.toFixed(1)}` : item.category}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4-Step Guided Flow Stepper */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PHASES.map((p) => {
          const active = phase === p.id;
          const idx = PHASES.findIndex((x) => x.id === p.id);
          const currentIdx = PHASES.findIndex((x) => x.id === phase);
          const passed = idx < currentIdx || (p.id === 'retry' && retryDone);

          return (
            <button
              key={p.id}
              onClick={() => goToPhase(p.id)}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? 'bg-vaani-tint border-vaani-indigo/30 shadow-sm'
                  : passed
                  ? 'bg-white border-emerald-200/80'
                  : 'bg-white/70 border-slate-900/[0.06] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${
                    active ? 'text-vaani-indigo' : passed ? 'text-emerald-700' : 'text-navy'
                  }`}
                >
                  {p.label}
                </span>
                <span className="font-mono text-[11px] text-navy-subtle tabular-nums">
                  {p.durationSec / 60}m
                </span>
              </div>
              <p className="text-[11px] text-navy-muted mt-1 leading-snug">{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Active Phase Workspace */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-900/[0.06]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">Day {challenge.day} · {challenge.category}</Badge>
              <Badge tone="neutral">{challenge.difficulty}</Badge>
              {currentCompletion && (
                <Badge tone="emerald">
                  <Trophy className="w-3 h-3" />
                  Best: {currentCompletion.score.toFixed(1)}/10
                </Badge>
              )}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-navy">
              {challenge.title}
            </h2>
          </div>

          {/* Phase Timer */}
          <div className="flex items-center gap-2.5 bg-canvas-subtle border border-slate-900/[0.06] rounded-xl px-3.5 py-2">
            <Clock className="w-4 h-4 text-vaani-indigo" />
            <span className="font-mono text-base font-semibold text-navy tabular-nums">
              {formatDuration(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="text-[11px] font-semibold text-vaani-indigo hover:underline ml-1"
            >
              {timerRunning ? 'Pause' : 'Start'}
            </button>
          </div>
        </div>

        {/* Phase 1: Understand */}
        {phase === 'understand' && (
          <div className="space-y-6 animate-fade-in">
            <p className="text-base text-navy leading-relaxed max-w-3xl">
              {challenge.prompt}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-canvas-subtle/75 border border-slate-900/[0.05] p-5 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-navy-subtle">
                  Quick structure tips
                </div>
                <ul className="space-y-2">
                  {challenge.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-navy-muted">
                      <CheckCircle2 className="w-4 h-4 text-vaani-indigo shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-vaani-tint/55 border border-vaani-indigo/15 p-5 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-vaani-indigo">
                  Helpful starter phrases
                </div>
                <div className="space-y-2">
                  {challenge.keyPhrases.map((phrase, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-white px-3.5 py-2 text-sm font-medium text-navy border border-vaani-indigo/10"
                    >
                      &ldquo;{phrase}&rdquo;
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                size="lg"
                onClick={() => goToPhase('speak')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Ready — Move to Speak (2m)
              </Button>
            </div>
          </div>
        )}

        {/* Phase 2: Speak */}
        {phase === 'speak' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-5">
              <VoiceRecorderCard
                recorder={recorder}
                maxSeconds={120}
                idleLabel="Speak for up to 2 minutes"
                helperText={challenge.title}
                compact
                showTranscribeAction
                transcribing={transcribing}
                transcribeLabel={transcribeLabel}
                onTranscribe={handleTranscribe}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-semibold text-navy">
                  Your spoken transcript
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setTranscript(challenge.sampleTranscript);
                    setError(null);
                  }}
                  className="text-xs font-medium text-vaani-indigo hover:underline"
                >
                  Use sample response
                </button>
              </div>
              <textarea
                rows={6}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Transcribe your recording or type your spoken answer here..."
                className="w-full rounded-xl border border-slate-900/10 bg-canvas/60 px-4 py-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-vaani-indigo/25 resize-none leading-relaxed"
              />
              {error && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="ghost" size="sm" onClick={() => goToPhase('understand')}>
                  Back to prompt
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleGetFeedback}
                  disabled={evaluating}
                  leftIcon={evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                >
                  {evaluating ? 'Preparing feedback…' : 'Get feedback (1m)'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Phase 3: Feedback */}
        {phase === 'feedback' && (
          <div className="space-y-6 animate-fade-in">
            {feedback ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                  <ScoreRing score={feedback.overall_score} size={96} />
                  <div className="space-y-2">
                    <Badge tone={feedback.source === 'sarvam' ? 'emerald' : 'amber'}>
                      {feedback.source === 'sarvam'
                        ? 'Sarvam AI · Live Feedback'
                        : 'Demo Mode · Sample Feedback'}
                    </Badge>
                    <h3 className="font-display text-lg font-bold text-navy">
                      Great effort on Day {challenge.day}!
                    </h3>
                    <p className="text-xs text-navy-muted leading-relaxed">
                      {feedback.score_basis_note}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4 space-y-2">
                    <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                      What worked well
                    </div>
                    {feedback.strengths.map((s, i) => (
                      <p key={i} className="text-sm text-emerald-950 leading-relaxed">
                        • {s}
                      </p>
                    ))}
                  </div>
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-4 space-y-2">
                    <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                      One focus for your retry
                    </div>
                    {feedback.areas_to_improve.slice(0, 2).map((a, i) => (
                      <p key={i} className="text-sm text-amber-950 leading-relaxed">
                        • {a}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      recorder.resetRecording();
                      goToPhase('retry');
                    }}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Final minute: Retry &amp; polish
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 space-y-3">
                <p className="text-sm text-navy-muted">Complete Step 2 (Speak) first to unlock your coaching feedback.</p>
                <Button variant="soft" size="sm" onClick={() => goToPhase('speak')}>
                  Go to Speak step
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Phase 4: Retry */}
        {phase === 'retry' && (
          <div className="space-y-6 animate-fade-in">
            <div className="rounded-2xl bg-vaani-tint/60 border border-vaani-indigo/15 p-4 text-sm text-navy">
              <strong>Your retry goal:</strong>{' '}
              {feedback?.areas_to_improve[0] ||
                'Deliver the same idea with a clearer opening sentence and one calm pause after your main point.'}
            </div>
            <VoiceRecorderCard
              recorder={recorder}
              maxSeconds={60}
              idleLabel="Deliver your improved 1-minute version"
              helperText="Apply the feedback once while it is fresh—this builds lasting speaking confidence."
              compact
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => goToPhase('feedback')}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Review feedback
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setRetryDone(true);
                  const nextDay = Math.min(DAILY_CHALLENGES.length, challenge.day + 1);
                  if (nextDay !== challenge.day) {
                    setTimeout(() => handleSelectDay(nextDay), 900);
                  }
                }}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                {retryDone ? 'Challenge Completed!' : 'Mark Day Complete'}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
