import {
  ArrowRight,
  Clock,
  Flame,
  Languages,
  Mic2,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AppState, BackendStatus, PageId } from '../types';
import { DAILY_CHALLENGES } from '../data/dailyChallenges';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

interface DashboardPageProps {
  state: AppState;
  backendStatus: BackendStatus;
  onNavigate: (page: PageId) => void;
}

const MODE_LABELS = {
  'fluent-english': { label: 'Fluent English', tone: 'indigo' as const },
  'public-speaking': { label: 'Public Speaking', tone: 'violet' as const },
  'daily-challenge': { label: 'Daily Challenge', tone: 'amber' as const },
};

function formatRelative(iso: string): string {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

export function DashboardPage({ state, backendStatus, onNavigate }: DashboardPageProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayMinutes = state.sessions
    .filter((s) => s.createdAt.slice(0, 10) === todayStr)
    .reduce((acc, s) => acc + s.durationSeconds / 60, 0);
  const roundedTodayMin = Math.round(todayMinutes);
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, state.dailyGoalMinutes)) * 100));

  const nextChallengeIndex = Math.min(
    DAILY_CHALLENGES.length - 1,
    state.challengeHistory.length
  );
  const todayChallenge = DAILY_CHALLENGES[nextChallengeIndex];
  const isTodayCompleted = state.challengeHistory.some((c) => c.topicId === todayChallenge.id);

  const scoredSessions = state.sessions.filter((s) => s.score !== null);
  const avgScore =
    scoredSessions.length > 0
      ? scoredSessions.reduce((acc, s) => acc + (s.score || 0), 0) / scoredSessions.length
      : null;

  const totalMinutes = Math.round(
    state.sessions.reduce((acc, s) => acc + s.durationSeconds / 60, 0)
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Greeting + Today's Status */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <Badge tone={backendStatus.mode === 'sarvam' ? 'emerald' : 'indigo'}>
            <Sparkles className="w-3 h-3" />
            {backendStatus.mode === 'sarvam'
              ? 'Powered by Sarvam AI'
              : 'Personal Communication Coach · Demo Ready'}
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-navy leading-[1.15]">
            Hi {state.userName}, ready to improve your communication today?
          </h1>
          <p className="text-sm sm:text-[15px] text-navy-muted leading-relaxed">
            Build natural English fluency and confident public speaking with calm, structured voice practice.
          </p>
        </div>

        {/* Compact Streak & Daily Goal Strip */}
        <Card className="p-4 sm:p-5 w-full md:w-[300px] shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-600">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display text-lg font-bold text-navy leading-none tabular-nums">
                  {state.streakDays} day{state.streakDays === 1 ? '' : 's'}
                </div>
                <div className="text-[11px] text-navy-subtle mt-0.5">Learning streak</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-navy tabular-nums">
                {roundedTodayMin}/{state.dailyGoalMinutes} min
              </div>
              <div className="text-[11px] text-navy-subtle">Today&apos;s goal</div>
            </div>
          </div>
          <ProgressBar value={goalPct} heightClass="h-1.5" />
        </Card>
      </section>

      {/* Featured Daily 5-Minute Challenge Banner */}
      <section>
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200/50 bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4C1D95] text-white p-6 sm:p-8 shadow-elevated">
          <div
            className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-violet-400/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-10 -bottom-20 w-56 h-56 rounded-full bg-indigo-400/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/15 text-indigo-100 border border-white/15">
                  <Clock className="w-3 h-3" />
                  5-Minute Daily Challenge · Day {todayChallenge.day}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-indigo-100">
                  {todayChallenge.difficulty}
                </span>
                {isTodayCompleted && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                    Completed
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight">
                {todayChallenge.title}
              </h2>
              <p className="text-sm text-indigo-100/90 leading-relaxed max-w-xl">
                {todayChallenge.prompt}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-indigo-200 pt-1">
                <span>1m understand</span>
                <span>·</span>
                <span>2m speak</span>
                <span>·</span>
                <span>1m feedback</span>
                <span>·</span>
                <span>1m retry</span>
              </div>
            </div>
            <div className="shrink-0">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigate('daily-challenge')}
                className="bg-white text-navy hover:bg-indigo-50 border-0 shadow-md"
                leftIcon={<Play className="w-4 h-4 fill-navy" />}
              >
                {isTodayCompleted ? 'Practice Again' : 'Start 5-Min Challenge'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Learning Modes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy">Practice modes</h2>
          <span className="text-xs text-navy-subtle">Choose your focus for today</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card
            hover
            onClick={() => onNavigate('fluent-english')}
            className="p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-vaani-indigo mb-5">
                <Languages className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-vaani-indigo mb-1">
                Mode 01
              </div>
              <h3 className="font-display text-lg font-bold text-navy leading-snug">
                Native Speech to Fluent English
              </h3>
              <p className="text-sm text-navy-muted leading-relaxed mt-2">
                Speak in Hindi, Marathi, Tamil, Telugu, Bengali, English, or mixed speech and get meaning-preserving corrections.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-vaani-indigo">
              <span>Open practice</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Card>

          <Card
            hover
            onClick={() => onNavigate('public-speaking')}
            className="p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-200/60 flex items-center justify-center text-vaani-violet mb-5">
                <Mic2 className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-vaani-violet mb-1">
                Mode 02
              </div>
              <h3 className="font-display text-lg font-bold text-navy leading-snug">
                Public Speaking Coach
              </h3>
              <p className="text-sm text-navy-muted leading-relaxed mt-2">
                Practice structured prompts from Beginner to Advanced with transparent transcript and audio-pace evaluation.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-vaani-violet">
              <span>Start speaking</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Card>

          <Card
            hover
            onClick={() => onNavigate('daily-challenge')}
            className="p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-700 mb-5">
                <Flame className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 mb-1">
                Mode 03
              </div>
              <h3 className="font-display text-lg font-bold text-navy leading-snug">
                Daily 5-Minute Challenge
              </h3>
              <p className="text-sm text-navy-muted leading-relaxed mt-2">
                Guided daily sprints designed to build an effortless speaking habit with predefined topics and streak tracking.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-amber-700">
              <span>View challenge</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Card>
        </div>
      </section>

      {/* Bottom Split: Recent Activity & Overall Progress Snapshot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy">Recent practice</h2>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-medium text-vaani-indigo hover:underline"
            >
              View full history
            </button>
          </div>
          <Card className="divide-y divide-slate-900/[0.05]">
            {state.sessions.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-navy">No sessions yet</p>
                <p className="text-xs text-navy-subtle mt-1">
                  Start your first speaking exercise above to track your progress here.
                </p>
              </div>
            ) : (
              state.sessions.slice(0, 4).map((session) => {
                const modeMeta = MODE_LABELS[session.mode];
                return (
                  <div
                    key={session.id}
                    className="p-4 sm:px-5 flex items-start justify-between gap-4 hover:bg-canvas-subtle/40 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={modeMeta.tone}>{modeMeta.label}</Badge>
                        {session.source === 'demo' && (
                          <span className="text-[10px] font-medium text-navy-subtle">Demo</span>
                        )}
                        <span className="text-[11px] text-navy-subtle">
                          {formatRelative(session.createdAt)}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-navy truncate">{session.title}</h4>
                      <p className="text-xs text-navy-muted line-clamp-1">{session.summary}</p>
                    </div>
                    <div className="text-right shrink-0">
                      {session.score !== null ? (
                        <div className="font-display text-base font-bold text-navy tabular-nums">
                          {session.score.toFixed(1)}
                          <span className="text-xs font-normal text-navy-subtle">/10</span>
                        </div>
                      ) : (
                        <div className="text-xs font-medium text-navy-subtle">Practiced</div>
                      )}
                      <div className="text-[11px] text-navy-subtle tabular-nums mt-0.5">
                        {Math.max(1, Math.round(session.durationSeconds / 60))} min
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy">Overall progress</h2>
            <button
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-1 text-xs font-medium text-vaani-indigo hover:underline"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Analytics
            </button>
          </div>
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-canvas-subtle/80 p-3">
                <div className="text-[11px] text-navy-subtle">Sessions</div>
                <div className="font-display text-xl font-bold text-navy tabular-nums mt-1">
                  {state.sessions.length}
                </div>
              </div>
              <div className="rounded-xl bg-canvas-subtle/80 p-3">
                <div className="text-[11px] text-navy-subtle">Minutes</div>
                <div className="font-display text-xl font-bold text-navy tabular-nums mt-1">
                  {totalMinutes}
                </div>
              </div>
              <div className="rounded-xl bg-canvas-subtle/80 p-3">
                <div className="text-[11px] text-navy-subtle">Avg Score</div>
                <div className="font-display text-xl font-bold text-vaani-indigo tabular-nums mt-1">
                  {avgScore !== null ? avgScore.toFixed(1) : '—'}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1 border-t border-slate-900/[0.06]">
              <div className="text-xs font-semibold text-navy">Next recommended focus</div>
              {state.mistakes[0] ? (
                <div className="rounded-xl border border-indigo-100 bg-vaani-tint/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-navy">
                      {state.mistakes[0].pattern}
                    </span>
                    <Badge tone="indigo">{state.mistakes[0].count}× seen</Badge>
                  </div>
                  <p className="text-xs text-navy-muted mt-1.5">
                    Try replacing{' '}
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-navy-muted font-medium">
                      &ldquo;{state.mistakes[0].exampleBefore}&rdquo;
                    </span>{' '}
                    with{' '}
                    <span className="font-medium text-emerald-700">
                      &ldquo;{state.mistakes[0].exampleAfter}&rdquo;
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-xs text-navy-subtle">
                  Complete a speaking exercise to unlock personalized focus recommendations.
                </p>
              )}
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
