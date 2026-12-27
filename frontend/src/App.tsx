import { useEffect, useState } from 'react';
import { BackendStatus, PageId } from './types';
import { fetchBackendStatus } from './lib/api';
import { useAppState } from './hooks/useAppState';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { FluentEnglishPage } from './pages/FluentEnglishPage';
import { PublicSpeakingPage } from './pages/PublicSpeakingPage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { ProgressPage } from './pages/ProgressPage';

const INITIAL_STATUS: BackendStatus = {
  online: false,
  sarvam_configured: false,
  stt_model: 'saaras:v4',
  llm_model: 'sarvam-105b',
  tts_model: 'bulbul:v4-flash',
  mode: 'demo',
  supabase_configured: false,
  message: 'Checking backend connection…',
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(INITIAL_STATUS);
  const { state, recordSession, resetToFreshAccount, restoreSampleData } = useAppState();

  useEffect(() => {
    let mounted = true;
    fetchBackendStatus().then((status) => {
      if (mounted) setBackendStatus(status);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigate}
      backendStatus={backendStatus}
      streakDays={state.streakDays}
      userName={state.userName}
    >
      {activePage === 'home' && (
        <DashboardPage
          state={state}
          backendStatus={backendStatus}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'fluent-english' && (
        <FluentEnglishPage
          backendStatus={backendStatus}
          onSessionComplete={({ title, durationSeconds, summary, source, mistakes, vocab }) =>
            recordSession(
              {
                mode: 'fluent-english',
                title,
                durationSeconds,
                score: null,
                summary,
                source,
              },
              { mistakes, vocab }
            )
          }
        />
      )}

      {activePage === 'public-speaking' && (
        <PublicSpeakingPage
          backendStatus={backendStatus}
          onSessionComplete={({ title, durationSeconds, score, summary, source, mistakes, vocab }) =>
            recordSession(
              {
                mode: 'public-speaking',
                title,
                durationSeconds,
                score,
                summary,
                source,
              },
              { mistakes, vocab }
            )
          }
        />
      )}

      {activePage === 'daily-challenge' && (
        <DailyChallengePage
          backendStatus={backendStatus}
          streakDays={state.streakDays}
          challengeHistory={state.challengeHistory}
          onChallengeComplete={({ challenge, summary }) =>
            recordSession(
              {
                mode: 'daily-challenge',
                title: `Day ${challenge.day} · ${challenge.title}`,
                durationSeconds: challenge.durationSeconds,
                score: challenge.score,
                summary,
                source: challenge.source,
              },
              { challenge }
            )
          }
        />
      )}

      {activePage === 'progress' && (
        <ProgressPage
          state={state}
          onNavigate={handleNavigate}
          onResetFresh={resetToFreshAccount}
          onRestoreDemo={restoreSampleData}
        />
      )}
    </AppShell>
  );
}
