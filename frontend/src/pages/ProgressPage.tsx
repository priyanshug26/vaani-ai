import {
  ArrowUpRight,
  BookMarked,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppState, PageId } from '../types';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

interface ProgressPageProps {
  state: AppState;
  onNavigate: (page: PageId) => void;
  onResetFresh: () => void;
  onRestoreDemo: () => void;
}

export function ProgressPage({
  state,
  onNavigate,
  onResetFresh,
  onRestoreDemo,
}: ProgressPageProps) {
  const totalSessions = state.sessions.length;
  const totalMinutes = Math.round(
    state.sessions.reduce((acc, s) => acc + s.durationSeconds / 60, 0)
  );
  const scored = state.sessions.filter((s) => s.score !== null);
  const avgScore =
    scored.length > 0
      ? scored.reduce((acc, s) => acc + (s.score || 0), 0) / scored.length
      : null;

  const totalMistakeOccurrences = state.mistakes.reduce((acc, m) => acc + m.count, 0);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge tone="indigo">Personal Analytics</Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy mt-2">
            My Progress
          </h1>
          <p className="text-sm text-navy-muted mt-1.5 max-w-2xl leading-relaxed">
            Vaani AI tracks your recurring patterns across sessions so every practice minute targets what improves your clarity fastest.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {state.demoSeeded && state.sessions.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFresh}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Clear sample data
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRestoreDemo}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Load demo history
            </Button>
          )}
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-navy-subtle text-xs">
            <span>Total sessions</span>
            <Target className="w-4 h-4 text-vaani-indigo" />
          </div>
          <div className="font-display text-3xl font-bold text-navy tabular-nums mt-2">
            {totalSessions}
          </div>
          <div className="text-[11px] text-navy-subtle mt-1">
            {state.challengeHistory.length} daily challenges done
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-navy-subtle text-xs">
            <span>Speaking minutes</span>
            <Clock className="w-4 h-4 text-vaani-violet" />
          </div>
          <div className="font-display text-3xl font-bold text-navy tabular-nums mt-2">
            {totalMinutes}
          </div>
          <div className="text-[11px] text-navy-subtle mt-1">Across all practice modes</div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-navy-subtle text-xs">
            <span>Average score</span>
            <Sparkles className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="font-display text-3xl font-bold text-vaani-indigo tabular-nums mt-2">
            {avgScore !== null ? avgScore.toFixed(1) : '—'}
            {avgScore !== null && (
              <span className="text-sm font-normal text-navy-subtle"> /10</span>
            )}
          </div>
          <div className="text-[11px] text-navy-subtle mt-1">
            {totalMistakeOccurrences} patterns tracked
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-navy-subtle text-xs">
            <span>Daily streak</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-display text-3xl font-bold text-navy tabular-nums mt-2">
            {state.streakDays}
            <span className="text-sm font-normal text-navy-subtle"> days</span>
          </div>
          <div className="text-[11px] text-navy-subtle mt-1">
            {state.vocabulary.length} expressions saved
          </div>
        </Card>
      </div>

      {/* Weekly Progress Chart + Personalized Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-navy">
                Weekly practice momentum
              </h2>
              <p className="text-xs text-navy-subtle mt-0.5">
                Speaking minutes logged per day this week
              </p>
            </div>
            {state.demoSeeded && <Badge tone="amber">Demo history</Badge>}
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={state.weeklyActivity} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="vaaniAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(15,23,42,0.08)',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  name="Minutes"
                  stroke="#4338CA"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#vaaniAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Personalized Next Steps */}
        <Card className="lg:col-span-5 p-6 bg-gradient-to-br from-vaani-tint/55 via-white to-white border-vaani-indigo/15 space-y-4">
          <div>
            <Badge tone="indigo">Personalized plan</Badge>
            <h2 className="font-display text-base font-bold text-navy mt-2">
              Things you should improve next
            </h2>
          </div>

          {state.mistakes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center space-y-2">
              <p className="text-sm font-medium text-navy">Building your profile</p>
              <p className="text-xs text-navy-muted leading-relaxed">
                Complete a couple of Hinglish or Public Speaking sessions and Vaani AI will surface targeted drills here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.mistakes.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.recommendedMode)}
                  className="w-full text-left rounded-xl bg-white border border-slate-900/[0.07] hover:border-vaani-indigo/30 p-3.5 transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-navy leading-snug">
                      {item.pattern}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-vaani-indigo shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="text-[11px] text-navy-muted mt-1">
                    Recommended drill: <span className="font-medium text-vaani-indigo">
                      {item.recommendedMode === 'fluent-english'
                        ? 'Fluent English'
                        : item.recommendedMode === 'public-speaking'
                        ? 'Public Speaking'
                        : 'Daily Challenge'}
                    </span>
                  </p>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recurring Mistakes & Vocabulary Learned */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy">
              Common recurring mistakes
            </h2>
            <span className="text-xs text-navy-subtle">{state.mistakes.length} tracked</span>
          </div>

          {state.mistakes.length === 0 ? (
            <p className="text-xs text-navy-subtle py-4">
              No recurring mistakes logged yet.
            </p>
          ) : (
            <div className="space-y-3">
              {state.mistakes.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-900/[0.06] bg-canvas/60 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{m.category}</Badge>
                      <span className="text-sm font-semibold text-navy">{m.pattern}</span>
                    </div>
                    <Badge tone="amber">{m.count}× encountered</Badge>
                  </div>
                  <div className="text-xs text-navy-muted pt-1">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-navy-muted font-medium">&ldquo;{m.exampleBefore}&rdquo;</span>
                    <span className="mx-2 text-slate-400">→</span>
                    <span className="font-medium text-emerald-700">&ldquo;{m.exampleAfter}&rdquo;</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-vaani-indigo" />
              Vocabulary learned
            </h2>
            <span className="text-xs text-navy-subtle">{state.vocabulary.length} saved</span>
          </div>

          {state.vocabulary.length === 0 ? (
            <p className="text-xs text-navy-subtle py-4">
              New expressions suggested during practice appear here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {state.vocabulary.slice(0, 6).map((v) => (
                <div
                  key={v.word}
                  className="rounded-xl bg-canvas-subtle/75 border border-slate-900/[0.05] p-3.5"
                >
                  <div className="text-sm font-semibold text-navy">{v.word}</div>
                  <div className="text-xs text-navy-muted mt-0.5">{v.meaning}</div>
                  <div className="text-[11px] italic text-navy-subtle mt-1">
                    &ldquo;{v.example}&rdquo;
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
