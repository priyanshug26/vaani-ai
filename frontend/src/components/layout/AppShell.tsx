import React from 'react';
import {
  Home,
  Languages,
  Mic2,
  Flame,
  TrendingUp,
  Radio,
  Sparkles,
} from 'lucide-react';
import { BackendStatus, PageId } from '../../types';
import { VaaniLogo } from './VaaniLogo';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  backendStatus: BackendStatus;
  streakDays: number;
  userName: string;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'fluent-english', label: 'Fluent English', shortLabel: 'Fluent', icon: Languages },
  { id: 'public-speaking', label: 'Public Speaking', shortLabel: 'Speaking', icon: Mic2 },
  { id: 'daily-challenge', label: 'Daily Challenge', shortLabel: 'Daily', icon: Flame },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', icon: TrendingUp },
];

export function AppShell({
  activePage,
  onNavigate,
  backendStatus,
  streakDays,
  userName,
  children,
}: AppShellProps) {
  const isLive = backendStatus.mode === 'sarvam';

  return (
    <div className="min-h-screen bg-canvas text-navy flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-[272px] lg:fixed lg:inset-y-0 border-r border-slate-900/[0.06] bg-white/80 backdrop-blur-md z-30">
        <div className="px-6 pt-7 pb-6">
          <button
            onClick={() => onNavigate('home')}
            className="text-left focus:outline-none"
            aria-label="Go to Vaani AI Home"
          >
            <VaaniLogo />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-vaani-tint text-vaani-indigo shadow-[inset_0_0_0_1px_rgba(67,56,202,0.12)]'
                    : 'text-navy-muted hover:text-navy hover:bg-slate-900/[0.035]'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] ${
                    active ? 'text-vaani-indigo' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
                {item.id === 'daily-challenge' && streakDays > 0 && (
                  <span className="ml-auto text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70">
                    {streakDays}d
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom engine status card */}
        <div className="p-4 mt-auto">
          <div className="rounded-2xl border border-slate-900/[0.06] bg-canvas-subtle/80 p-3.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-semibold text-navy">
                {isLive ? 'Sarvam AI · Live' : 'Demo Mode Active'}
              </span>
            </div>
            <p className="text-[11px] text-navy-subtle leading-relaxed mt-1.5">
              {isLive
                ? `Using ${backendStatus.stt_model}, ${backendStatus.llm_model} & ${backendStatus.tts_model}.`
                : 'Sample coaching responses active. Add SARVAM_API_KEY in backend/.env for live AI.'}
            </p>
          </div>
          <div className="mt-3 px-2 flex items-center justify-between text-[11px] text-navy-subtle">
            <span className="truncate font-medium text-navy-muted">{userName}</span>
            <span>Express Your Best</span>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-900/[0.06]">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="focus:outline-none"
            aria-label="Go to Vaani AI Home"
          >
            <VaaniLogo />
          </button>
          <div className="flex items-center gap-2">
            {streakDays > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70 tabular-nums">
                <Flame className="w-3 h-3" />
                {streakDays}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isLive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-amber-50 text-amber-800 border-amber-200/70'
              }`}
            >
              {isLive ? <Radio className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
              {isLive ? 'Live' : 'Demo'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 xl:pl-[272px] flex flex-col min-h-screen">
        {/* Subtle Desktop Top Bar */}
        <div className="hidden lg:flex items-center justify-between px-10 py-4 border-b border-slate-900/[0.04] bg-canvas/85 backdrop-blur-sm sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-navy-subtle">
            <span className="font-medium text-navy-muted">
              {NAV_ITEMS.find((i) => i.id === activePage)?.label}
            </span>
            <span>·</span>
            <span>Find Your Voice. Express Your Best.</span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                isLive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-amber-50 text-amber-800 border-amber-200/80'
              }`}
              title={backendStatus.message}
            >
              {isLive ? <Radio className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
              {isLive ? 'Sarvam AI Connected' : 'Demo Mode · Sample Analysis'}
            </span>
            <div className="w-8 h-8 rounded-full bg-vaani-tint border border-vaani-indigo/15 flex items-center justify-center text-xs font-display font-bold text-vaani-indigo">
              {userName.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-10 pt-6 pb-24 lg:pb-12 max-w-[1160px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-900/[0.07] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors ${
                  active ? 'text-vaani-indigo bg-vaani-tint/70' : 'text-slate-500'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium leading-tight">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
