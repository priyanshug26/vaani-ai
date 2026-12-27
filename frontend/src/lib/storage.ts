import { AppState } from '../types';
import { INITIAL_DEMO_STATE } from '../data/demoFixtures';

const STORAGE_KEY = 'vaani_ai_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.sessions)) {
      return INITIAL_DEMO_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_DEMO_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createEmptyState(userName = 'Learner'): AppState {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return {
    userName,
    dailyGoalMinutes: 10,
    streakDays: 0,
    lastPracticeDate: '',
    sessions: [],
    challengeHistory: [],
    mistakes: [],
    vocabulary: [],
    weeklyActivity: days.map((day) => ({ day, minutes: 0, score: null, sessions: 0 })),
    demoSeeded: false,
  };
}
