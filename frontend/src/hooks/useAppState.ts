import { useCallback, useEffect, useState } from 'react';
import {
  AppState,
  ChallengeRecord,
  MistakeRecord,
  PracticeSession,
  VocabItem,
} from '../types';
import { createEmptyState, loadAppState, saveAppState } from '../lib/storage';
import { INITIAL_DEMO_STATE } from '../data/demoFixtures';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const recordSession = useCallback(
    (
      session: Omit<PracticeSession, 'id' | 'createdAt'>,
      extra?: {
        mistakes?: Omit<MistakeRecord, 'id' | 'count' | 'lastSeenAt'>[];
        vocab?: Omit<VocabItem, 'addedAt'>[];
        challenge?: Omit<ChallengeRecord, 'completedAt'>;
      }
    ) => {
      setState((prev) => {
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const dayLabel = WEEK_DAYS[now.getDay()];

        const newSession: PracticeSession = {
          ...session,
          id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: now.toISOString(),
        };

        // Update streak cleanly
        let nextStreak = prev.streakDays;
        if (prev.lastPracticeDate !== todayStr) {
          const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
          nextStreak = prev.lastPracticeDate === yesterday ? prev.streakDays + 1 : 1;
        } else if (nextStreak === 0) {
          nextStreak = 1;
        }

        // Update weekly activity bucket
        const addedMinutes = Math.max(1, Math.round(session.durationSeconds / 60));
        const weeklyActivity = prev.weeklyActivity.map((point) => {
          if (point.day !== dayLabel) return point;
          const nextSessions = point.sessions + 1;
          const nextScore =
            session.score !== null
              ? point.score !== null
                ? Number(((point.score * point.sessions + session.score) / nextSessions).toFixed(1))
                : session.score
              : point.score;
          return {
            ...point,
            minutes: point.minutes + addedMinutes,
            sessions: nextSessions,
            score: nextScore,
          };
        });

        // Merge recurring mistakes
        let nextMistakes = [...prev.mistakes];
        if (extra?.mistakes?.length) {
          for (const item of extra.mistakes) {
            const idx = nextMistakes.findIndex(
              (m) => m.pattern.toLowerCase() === item.pattern.toLowerCase()
            );
            if (idx >= 0) {
              nextMistakes[idx] = {
                ...nextMistakes[idx],
                count: nextMistakes[idx].count + 1,
                lastSeenAt: now.toISOString(),
              };
            } else {
              nextMistakes.unshift({
                ...item,
                id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                count: 1,
                lastSeenAt: now.toISOString(),
              });
            }
          }
          nextMistakes.sort((a, b) => b.count - a.count);
        }

        // Merge vocabulary items (deduplicated)
        let nextVocab = [...prev.vocabulary];
        if (extra?.vocab?.length) {
          for (const v of extra.vocab) {
            if (!nextVocab.some((existing) => existing.word.toLowerCase() === v.word.toLowerCase())) {
              nextVocab.unshift({ ...v, addedAt: now.toISOString() });
            }
          }
        }

        // Append challenge completion if provided
        let nextChallenges = prev.challengeHistory;
        if (extra?.challenge) {
          const exists = nextChallenges.find((c) => c.topicId === extra.challenge!.topicId);
          const entry: ChallengeRecord = {
            ...extra.challenge,
            completedAt: now.toISOString(),
          };
          if (exists) {
            nextChallenges = nextChallenges.map((c) =>
              c.topicId === extra.challenge!.topicId
                ? { ...entry, score: Math.max(c.score, entry.score) }
                : c
            );
          } else {
            nextChallenges = [...nextChallenges, entry];
          }
        }

        return {
          ...prev,
          streakDays: nextStreak,
          lastPracticeDate: todayStr,
          sessions: [newSession, ...prev.sessions].slice(0, 40),
          mistakes: nextMistakes.slice(0, 20),
          vocabulary: nextVocab.slice(0, 40),
          challengeHistory: nextChallenges,
          weeklyActivity,
        };
      });
    },
    []
  );

  const resetToFreshAccount = useCallback(() => {
    setState(createEmptyState(state.userName));
  }, [state.userName]);

  const restoreSampleData = useCallback(() => {
    setState(INITIAL_DEMO_STATE);
  }, []);

  const updateUserName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, userName: name.trim() || 'Learner' }));
  }, []);

  return {
    state,
    recordSession,
    resetToFreshAccount,
    restoreSampleData,
    updateUserName,
  };
}
