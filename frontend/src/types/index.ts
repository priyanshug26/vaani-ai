export type PageId =
  | 'home'
  | 'fluent-english'
  | 'public-speaking'
  | 'daily-challenge'
  | 'progress';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type ResponseSource = 'sarvam' | 'demo';

export interface BackendStatus {
  online: boolean;
  sarvam_configured: boolean;
  stt_model: string;
  llm_model: string;
  tts_model: string;
  mode: ResponseSource;
  supabase_configured: boolean;
  message: string;
}

export interface ExplanationItem {
  original_phrase: string;
  improved_phrase: string;
  reason: string;
  category: 'Grammar' | 'Tense' | 'Natural Phrasing' | 'Preposition' | 'Vocabulary' | 'Structure';
}

export interface FluentCorrectionResult {
  source: ResponseSource;
  original_sentence: string;
  detected_language: string;
  corrected_sentence: string;
  meaning_preserved_note: string;
  explanations: ExplanationItem[];
  alternatives: { label: string; sentence: string }[];
  vocabulary_highlights: { word: string; meaning: string; example: string }[];
  cached?: boolean;
}

export interface CategoryScore {
  name: string;
  score: number;
  basis: 'transcript' | 'audio';
  feedback: string;
}

export interface AudioMetrics {
  duration_seconds: number;
  word_count: number;
  words_per_minute: number | null;
  pause_count: number | null;
  longest_pause_seconds: number | null;
  silence_ratio: number | null;
  supported: boolean;
  note: string;
}

export interface SpeakingEvaluationResult {
  source: ResponseSource;
  transcript: string;
  overall_score: number;
  score_basis_note: string;
  transcript_categories: CategoryScore[];
  audio_categories: CategoryScore[];
  strengths: string[];
  areas_to_improve: string[];
  recurring_patterns: string[];
  suggested_version: string;
  vocabulary_upgrades: { original: string; upgraded: string; reason: string }[];
  cached?: boolean;
}

export interface SpeakingTopic {
  id: string;
  title: string;
  prompt: string;
  guidance: string[];
  difficulty: Difficulty;
  recommendedSeconds: number;
  focusTag: string;
  type: 'topic' | 'passage';
}

export interface DailyChallengeTopic {
  day: number;
  id: string;
  title: string;
  category: string;
  prompt: string;
  tips: string[];
  keyPhrases: string[];
  difficulty: Difficulty;
  sampleTranscript: string;
}

export interface ChallengeRecord {
  day: number;
  topicId: string;
  title: string;
  completedAt: string;
  score: number;
  durationSeconds: number;
  source: ResponseSource;
}

export interface MistakeRecord {
  id: string;
  pattern: string;
  category: string;
  exampleBefore: string;
  exampleAfter: string;
  count: number;
  lastSeenAt: string;
  recommendedMode: 'fluent-english' | 'public-speaking' | 'daily-challenge';
}

export interface VocabItem {
  word: string;
  meaning: string;
  example: string;
  addedAt: string;
}

export interface PracticeSession {
  id: string;
  mode: 'fluent-english' | 'public-speaking' | 'daily-challenge';
  title: string;
  createdAt: string;
  durationSeconds: number;
  score: number | null;
  summary: string;
  source: ResponseSource;
}

export interface WeeklyPoint {
  day: string;
  minutes: number;
  score: number | null;
  sessions: number;
}

export interface AppState {
  userName: string;
  dailyGoalMinutes: number;
  streakDays: number;
  lastPracticeDate: string;
  sessions: PracticeSession[];
  challengeHistory: ChallengeRecord[];
  mistakes: MistakeRecord[];
  vocabulary: VocabItem[];
  weeklyActivity: WeeklyPoint[];
  demoSeeded: boolean;
}
