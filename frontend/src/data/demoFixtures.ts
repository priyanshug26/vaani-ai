import {
  AppState,
  FluentCorrectionResult,
  SpeakingEvaluationResult,
  AudioMetrics,
} from '../types';

/**
 * DEMO MODE FIXTURES
 * Strictly isolated from live Sarvam AI API responses.
 * Every response returned from here explicitly sets `source: 'demo'`
 * so the UI never pretends sample analysis came from Sarvam AI.
 */

export const HINGLISH_DEMO_EXAMPLES: {
  id: string;
  label: string;
  input: string;
  result: FluentCorrectionResult;
}[] = [
  {
    id: 'market-clothes',
    label: 'Hinglish',
    input: 'Yesterday main market gaya tha and I purchased some clothes.',
    result: {
      source: 'demo',
      original_sentence: 'Yesterday main market gaya tha and I purchased some clothes.',
      detected_language: 'Hinglish (Hindi + English)',
      corrected_sentence: 'Yesterday, I went to the market and bought some clothes.',
      meaning_preserved_note:
        'Preserves the exact meaning of visiting the market yesterday to buy clothes, while replacing literal phrasing with natural everyday English.',
      explanations: [
        {
          original_phrase: 'main market gaya tha',
          improved_phrase: 'I went to the market',
          reason: '"Gaya tha" describes a completed past action; simple past ("went") plus the article "the" sounds natural in English.',
          category: 'Tense',
        },
        {
          original_phrase: 'purchased',
          improved_phrase: 'bought',
          reason: '"Bought" is warmer and more natural than "purchased" for casual everyday conversation.',
          category: 'Natural Phrasing',
        },
        {
          original_phrase: 'Yesterday ...',
          improved_phrase: 'Yesterday, I ...',
          reason: 'A brief comma after an opening time word improves reading rhythm and clarity.',
          category: 'Grammar',
        },
      ],
      alternatives: [
        {
          label: 'Casual & Friendly',
          sentence: 'I went shopping at the market yesterday and picked up a few clothes.',
        },
        {
          label: 'Polished & Concise',
          sentence: 'Yesterday, I visited the market and bought a few new outfits.',
        },
      ],
      vocabulary_highlights: [
        {
          word: 'picked up',
          meaning: 'bought casually while out doing errands',
          example: 'I picked up some fresh fruit on my way home.',
        },
      ],
    },
  },
  {
    id: 'meeting-late',
    label: 'Running late',
    input: 'Sir mujhe traffic mein late ho gaya tha so I cannot attend the starting of meeting.',
    result: {
      source: 'demo',
      original_sentence: 'Sir mujhe traffic mein late ho gaya tha so I cannot attend the starting of meeting.',
      detected_language: 'Hinglish (Hindi + English)',
      corrected_sentence: 'I got stuck in traffic, so I missed the beginning of the meeting.',
      meaning_preserved_note:
        'Conveys the polite apology and traffic delay clearly without overly formal phrasing or tense mismatch.',
      explanations: [
        {
          original_phrase: 'mujhe traffic mein late ho gaya tha',
          improved_phrase: 'I got stuck in traffic',
          reason: 'English uses "got stuck in traffic" as the natural idiomatic way to express being delayed by traffic.',
          category: 'Natural Phrasing',
        },
        {
          original_phrase: 'cannot attend',
          improved_phrase: 'missed',
          reason: 'Since the event already happened, use past tense ("missed") instead of present ("cannot").',
          category: 'Tense',
        },
        {
          original_phrase: 'starting of meeting',
          improved_phrase: 'beginning of the meeting',
          reason: '"Beginning" pairs naturally with "the meeting" in workplace communication.',
          category: 'Preposition',
        },
      ],
      alternatives: [
        {
          label: 'Professional Slack / Email',
          sentence: 'Apologies for joining late — I was held up in traffic and missed the opening part of the meeting.',
        },
        {
          label: 'Quick Spoken Apology',
          sentence: 'Sorry I’m late! Traffic was really heavy, so I missed the start.',
        },
      ],
      vocabulary_highlights: [
        {
          word: 'held up',
          meaning: 'delayed due to circumstances beyond your control',
          example: 'I was held up at the station for twenty minutes.',
        },
      ],
    },
  },
  {
    id: 'project-done',
    label: 'Workplace',
    input: 'Humne kal raat tak apna presentation complete kar diya tha but still one small change is remaining.',
    result: {
      source: 'demo',
      original_sentence: 'Humne kal raat tak apna presentation complete kar diya tha but still one small change is remaining.',
      detected_language: 'Hinglish (Hindi + English)',
      corrected_sentence: 'We finished our presentation last night, though there is still one small edit left.',
      meaning_preserved_note:
        'Captures both the team accomplishment and the one pending tweak in a crisp, presentation-ready update.',
      explanations: [
        {
          original_phrase: 'complete kar diya tha',
          improved_phrase: 'finished',
          reason: 'Using "we finished" keeps the sentence direct and avoids wordy verb combinations.',
          category: 'Natural Phrasing',
        },
        {
          original_phrase: 'one small change is remaining',
          improved_phrase: 'there is still one small edit left',
          reason: '"Is remaining" sounds translated; "is left" or "needs to be made" is far more idiomatic.',
          category: 'Structure',
        },
      ],
      alternatives: [
        {
          label: 'Standup Update',
          sentence: 'We wrapped up the deck last night and just have one minor tweak left.',
        },
        {
          label: 'Formal Update',
          sentence: 'Our presentation was completed last night; only one final revision remains.',
        },
      ],
      vocabulary_highlights: [
        {
          word: 'wrapped up',
          meaning: 'finished or completed a task or meeting',
          example: 'Let’s wrap up this section before moving to Q&A.',
        },
      ],
    },
  },
  {
    id: 'marathi-office',
    label: 'Marathi-English',
    input: 'Kal mala office la yayla late zhala karan bus madhe khup gardi hoti.',
    result: {
      source: 'demo',
      original_sentence: 'Kal mala office la yayla late zhala karan bus madhe khup gardi hoti.',
      detected_language: 'Marathi-English',
      corrected_sentence: 'I was late to the office yesterday because the bus was very crowded.',
      meaning_preserved_note:
        'Captures the reason for arriving late to work naturally in fluent English.',
      explanations: [
        {
          original_phrase: 'yayla late zhala',
          improved_phrase: 'was late to',
          reason: '"Was late to the office" is concise and natural in everyday English.',
          category: 'Natural Phrasing',
        },
        {
          original_phrase: 'khup gardi hoti',
          improved_phrase: 'was very crowded',
          reason: 'Use "crowded" or "packed" to describe a full bus or train.',
          category: 'Vocabulary',
        },
      ],
      alternatives: [
        {
          label: 'Casual',
          sentence: 'I got to work late yesterday — the bus was completely packed.',
        },
        {
          label: 'Polished',
          sentence: 'I arrived late at the office yesterday due to heavy crowding on the bus.',
        },
      ],
      vocabulary_highlights: [
        {
          word: 'packed',
          meaning: 'extremely full of people',
          example: 'The metro is usually packed around 9 AM.',
        },
      ],
    },
  },
  {
    id: 'tanglish-study',
    label: 'Tanglish',
    input: 'Naan nethu full ah exam ku padichen aana still konjam revision pending irukku.',
    result: {
      source: 'demo',
      original_sentence: 'Naan nethu full ah exam ku padichen aana still konjam revision pending irukku.',
      detected_language: 'Tamil / Tanglish',
      corrected_sentence: 'I studied for my exam all day yesterday, but I still have a little revision left.',
      meaning_preserved_note:
        'Preserves both the full day of preparation and the small amount of revision remaining.',
      explanations: [
        {
          original_phrase: 'nethu full ah ... padichen',
          improved_phrase: 'studied ... all day yesterday',
          reason: 'Putting the action first ("I studied all day yesterday") matches natural English word order.',
          category: 'Structure',
        },
        {
          original_phrase: 'pending irukku',
          improved_phrase: 'have ... left',
          reason: '"Have a little revision left" sounds more natural than "is pending" in spoken conversation.',
          category: 'Natural Phrasing',
        },
      ],
      alternatives: [
        {
          label: 'Casual',
          sentence: 'I spent all of yesterday prepping for the exam, though I need to revise a bit more.',
        },
        {
          label: 'Polished',
          sentence: 'I prepared thoroughly yesterday and just have one final round of revision remaining.',
        },
      ],
      vocabulary_highlights: [
        {
          word: 'prepping',
          meaning: 'informal short form for preparing',
          example: 'I’ve been prepping for my presentation all morning.',
        },
      ],
    },
  },
];

export function buildDemoFluentCorrection(input: string): FluentCorrectionResult {
  const cleaned = input.trim();
  const matched = HINGLISH_DEMO_EXAMPLES.find(
    (ex) => ex.input.toLowerCase() === cleaned.toLowerCase()
  );
  if (matched) return matched.result;

  const lower = cleaned.toLowerCase();
  if (lower.includes('myself ')) {
    const corrected = cleaned
      .replace(/\bmyself\s+/i, 'I am ')
      .replace(/\s+/g, ' ')
      .replace(/[.?!]*$/, '.');
    return {
      source: 'demo',
      original_sentence: cleaned,
      detected_language: 'Indian English / Hinglish',
      corrected_sentence: corrected,
      meaning_preserved_note:
        'Demo Mode heuristic preview — connect Sarvam AI in the backend for full contextual meaning preservation.',
      explanations: [
        {
          original_phrase: 'Myself [Name]',
          improved_phrase: 'I am [Name]',
          reason: '"Myself" is a reflexive pronoun and should not be used as the subject when introducing yourself.',
          category: 'Grammar',
        },
      ],
      alternatives: [
        { label: 'Warm & Natural', sentence: corrected.replace('I am ', "Hi, I'm ") },
        { label: 'Formal', sentence: corrected.replace('I am ', 'My name is ') },
      ],
      vocabulary_highlights: [
        {
          word: 'currently',
          meaning: 'at the present time (better than "presently" or "right now" in formal intros)',
          example: 'Currently, I am studying data science in Bengaluru.',
        },
      ],
    };
  }

  const basicClean = cleaned
    .replace(/\bgaya tha\b/gi, 'went')
    .replace(/\bja raha hoon\b/gi, 'am going')
    .replace(/\bpurchased\b/gi, 'bought')
    .replace(/\brevert back\b/gi, 'reply')
    .replace(/\breturn back\b/gi, 'return')
    .replace(/\s+/g, ' ');

  const capitalized =
    basicClean.charAt(0).toUpperCase() + basicClean.slice(1).replace(/[.?!]*$/, '.');

  return {
    source: 'demo',
    original_sentence: cleaned,
    detected_language: /[\u0900-\u097F]|\b(main|mera|meri|humne|gaya|tha|hai|mein|aur|kal|aaj|mujhe)\b/i.test(cleaned)
      ? 'Hinglish / Hindi'
      : 'English',
    corrected_sentence: capitalized,
    meaning_preserved_note:
      'Sample Demo Mode output. Configure SARVAM_API_KEY in backend/.env to run real Saaras v4 STT and Sarvam LLM meaning-preserving corrections.',
    explanations: [
      {
        original_phrase: 'Sample rule check',
        improved_phrase: 'Live LLM analysis ready',
        reason:
          'Demo Mode applies lightweight local phrasing tips only. Switch to live Sarvam LLM for rich Hinglish comprehension and sentence restructuring.',
        category: 'Natural Phrasing',
      },
    ],
    alternatives: [
      {
        label: 'Clear Everyday Version',
        sentence: capitalized,
      },
      {
        label: 'Polished Version',
        sentence: capitalized.replace(/^I /, 'Personally, I '),
      },
    ],
    vocabulary_highlights: [
      {
        word: 'concise',
        meaning: 'giving information clearly in a few words',
        example: 'Try keeping your opening statement clear and concise.',
      },
    ],
  };
}

export function buildDemoSpeakingEvaluation(
  transcript: string,
  audioMetrics: AudioMetrics | null,
  topicTitle: string
): SpeakingEvaluationResult {
  const words = transcript
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;
  const sentences = transcript
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const fillerMatches = transcript.match(/\b(um|uh|like|basically|actually|you know|so yeah)\b/gi) || [];
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')));
  const lexicalRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;

  const grammarScore = Math.min(9.2, Math.max(6.2, wordCount >= 25 ? 7.8 : 7.0));
  const fluencyScore = Math.min(9.2, Math.max(5.5, 8.2 - fillerMatches.length * 0.4));
  const vocabScore = Math.min(9.2, Math.max(6.0, 6.2 + lexicalRatio * 3.0));
  const clarityScore = Math.min(9.2, Math.max(6.0, sentences.length >= 3 ? 8.1 : 6.8));
  const structureScore = Math.min(9.2, Math.max(6.0, sentences.length >= 4 ? 7.9 : 6.7));

  const transcriptCategories = [
    {
      name: 'Grammar',
      score: Number(grammarScore.toFixed(1)),
      basis: 'transcript' as const,
      feedback: 'Mostly accurate sentence framing. Review verb tense consistency across past and present statements.',
    },
    {
      name: 'Fluency',
      score: Number(fluencyScore.toFixed(1)),
      basis: 'transcript' as const,
      feedback:
        fillerMatches.length > 0
          ? `Detected ${fillerMatches.length} filler word(s) (${[...new Set(fillerMatches.map((f) => f.toLowerCase()))].join(', ')}). Replace them with brief silent pauses.`
          : 'Clean phrasing in the transcript with minimal filler words.',
    },
    {
      name: 'Vocabulary',
      score: Number(vocabScore.toFixed(1)),
      basis: 'transcript' as const,
      feedback:
        lexicalRatio > 0.68
          ? 'Good lexical variety for a spoken response.'
          : 'Try swapping repeated generic words with more specific verbs and adjectives.',
    },
    {
      name: 'Content clarity',
      score: Number(clarityScore.toFixed(1)),
      basis: 'transcript' as const,
      feedback: `Addresses "${topicTitle}" directly. Adding one concrete example makes the message stick.`,
    },
    {
      name: 'Sentence structure',
      score: Number(structureScore.toFixed(1)),
      basis: 'transcript' as const,
      feedback:
        sentences.length >= 3
          ? 'Balanced multi-sentence flow with readable thought boundaries.'
          : 'Break long thoughts into shorter sentences so listeners can follow each point.',
    },
  ];

  const audioCategories =
    audioMetrics && audioMetrics.supported && audioMetrics.words_per_minute !== null
      ? [
          {
            name: 'Speaking pace',
            score:
              audioMetrics.words_per_minute >= 115 && audioMetrics.words_per_minute <= 155
                ? 8.5
                : audioMetrics.words_per_minute >= 95 && audioMetrics.words_per_minute <= 175
                ? 7.2
                : 6.2,
            basis: 'audio' as const,
            feedback: `Measured ${audioMetrics.words_per_minute} WPM from recorded audio duration. Ideal conversational public speaking pace is roughly 120–150 WPM.`,
          },
          {
            name: 'Pauses & rhythm',
            score:
              audioMetrics.silence_ratio !== null && audioMetrics.silence_ratio <= 0.32
                ? 8.0
                : 6.8,
            basis: 'audio' as const,
            feedback: `Detected ${audioMetrics.pause_count ?? 0} pause(s) > 0.5s directly from waveform energy (${Math.round((audioMetrics.silence_ratio ?? 0) * 100)}% silence). Pronunciation and pitch intonation require dedicated acoustic scoring and are not estimated from text.`,
          },
        ]
      : [];

  const allScores = [
    ...transcriptCategories.map((c) => c.score),
    ...audioCategories.map((c) => c.score),
  ];
  const overall = Number(
    (allScores.reduce((acc, v) => acc + v, 0) / Math.max(1, allScores.length)).toFixed(1)
  );

  return {
    source: 'demo',
    transcript,
    overall_score: overall,
    score_basis_note:
      audioCategories.length > 0
        ? 'Transcript categories use Demo Mode sample analysis; speaking pace & pause metrics were computed directly from your recorded audio buffer. Pronunciation and vocal tone are intentionally excluded.'
        : 'All scores shown here are transcript-based Demo Mode estimates only. No audio recording was available, so pace, pauses, and pronunciation are not scored.',
    transcript_categories: transcriptCategories,
    audio_categories: audioCategories,
    strengths: [
      wordCount >= 20
        ? 'Clear willingness to develop a complete thought rather than giving a one-line answer.'
        : 'Concise response that gets straight to the central idea.',
      fillerMatches.length <= 1
        ? 'Low filler-word usage keeps your message easy to follow.'
        : 'Good conversational momentum despite a couple of hesitation markers.',
    ],
    areas_to_improve: [
      'Open with a crisp topic sentence that previews your main point.',
      'Replace broad words like "good", "very", or "things" with one precise detail or verb.',
      'Pause briefly after key points so the listener has time to absorb them.',
    ],
    recurring_patterns:
      fillerMatches.length > 0 ? ['Filler words under pressure (um, basically, actually)'] : ['Opening sentence precision'],
    suggested_version:
      transcript.length > 20
        ? `Here is a tighter way to frame your answer (Demo Mode sample):\n\n"${transcript
            .replace(/\b(um|uh|basically|actually|you know)\b,?\s*/gi, '')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/(^|[.!?]\s+)([a-z])/g, (_, p1: string, p2: string) => `${p1}${p2.toUpperCase()}`)
            .replace(/[.?!]*$/, '.')}"`
        : 'Try recording at least 2–3 complete sentences so Vaani AI can suggest a cohesive rewrite.',
    vocabulary_upgrades: [
      { original: 'very good', upgraded: 'effective / thoughtful', reason: 'More specific and persuasive in spoken presentations.' },
      { original: 'tell about', upgraded: 'walk through / highlight', reason: 'Creates confident presentation framing.' },
    ],
  };
}

export const INITIAL_DEMO_STATE: AppState = {
  userName: 'Ananya',
  dailyGoalMinutes: 10,
  streakDays: 6,
  lastPracticeDate: new Date().toISOString().slice(0, 10),
  demoSeeded: true,
  sessions: [
    {
      id: 'seed-1',
      mode: 'daily-challenge',
      title: 'Day 3 · Favourite Subject',
      createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      durationSeconds: 310,
      score: 8.2,
      summary: 'Strong analogy and clear pacing. Watch tense transitions when sharing past memories.',
      source: 'demo',
    },
    {
      id: 'seed-2',
      mode: 'fluent-english',
      title: 'Hinglish → English · Meeting Update',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      durationSeconds: 185,
      score: 8.6,
      summary: 'Converted "got late in traffic" to "got stuck in traffic" and tightened workplace verbs.',
      source: 'demo',
    },
    {
      id: 'seed-3',
      mode: 'public-speaking',
      title: 'Hybrid Learning vs. Campus Life',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
      durationSeconds: 92,
      score: 7.4,
      summary: 'Good central argument. Reduce filler words ("actually", "like") in opening 20 seconds.',
      source: 'demo',
    },
    {
      id: 'seed-4',
      mode: 'daily-challenge',
      title: 'Day 2 · Daily Routine',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 74).toISOString(),
      durationSeconds: 295,
      score: 7.8,
      summary: 'Consistent simple present tense and smooth transitions between morning and evening.',
      source: 'demo',
    },
  ],
  challengeHistory: [
    {
      day: 1,
      topicId: 'dc-1',
      title: 'Introduce Yourself with Confidence',
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
      score: 7.5,
      durationSeconds: 280,
      source: 'demo',
    },
    {
      day: 2,
      topicId: 'dc-2',
      title: 'Describe Your Daily Routine',
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 74).toISOString(),
      score: 7.8,
      durationSeconds: 295,
      source: 'demo',
    },
    {
      day: 3,
      topicId: 'dc-3',
      title: 'Talk About Your Favourite Subject',
      completedAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      score: 8.2,
      durationSeconds: 310,
      source: 'demo',
    },
  ],
  mistakes: [
    {
      id: 'm-1',
      pattern: 'Past tense with Hindi auxiliaries ("gaya tha")',
      category: 'Tense',
      exampleBefore: 'Yesterday main market gaya tha.',
      exampleAfter: 'Yesterday, I went to the market.',
      count: 5,
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      recommendedMode: 'fluent-english',
    },
    {
      id: 'm-2',
      pattern: 'Using filler words when starting a point',
      category: 'Fluency',
      exampleBefore: 'Actually, basically I think hybrid work is good.',
      exampleAfter: 'I think hybrid work offers better balance.',
      count: 4,
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      recommendedMode: 'public-speaking',
    },
    {
      id: 'm-3',
      pattern: 'Literal phrasing ("is remaining", "revert back")',
      category: 'Natural Phrasing',
      exampleBefore: 'One small change is remaining.',
      exampleAfter: 'There is still one small edit left.',
      count: 3,
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
      recommendedMode: 'fluent-english',
    },
    {
      id: 'm-4',
      pattern: 'Missing articles ("the meeting", "a habit")',
      category: 'Grammar',
      exampleBefore: 'I missed starting of meeting.',
      exampleAfter: 'I missed the beginning of the meeting.',
      count: 2,
      lastSeenAt: new Date(Date.now() - 1000 * 60 * 60 * 74).toISOString(),
      recommendedMode: 'daily-challenge',
    },
  ],
  vocabulary: [
    {
      word: 'concise',
      meaning: 'clearly expressed in a few well-chosen words',
      example: 'Her opening pitch was concise and memorable.',
      addedAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    },
    {
      word: 'picked up',
      meaning: 'bought casually while running errands',
      example: 'I picked up a notebook on my way to campus.',
      addedAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    },
    {
      word: 'held up',
      meaning: 'delayed unexpectedly by traffic or a task',
      example: 'Sorry I’m late—I was held up in traffic.',
      addedAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    },
    {
      word: 'wrapped up',
      meaning: 'finished or brought to a close',
      example: 'We wrapped up the prototype ahead of the demo.',
      addedAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    },
  ],
  weeklyActivity: [
    { day: 'Mon', minutes: 6, score: 7.1, sessions: 1 },
    { day: 'Tue', minutes: 8, score: 7.4, sessions: 1 },
    { day: 'Wed', minutes: 5, score: 7.5, sessions: 1 },
    { day: 'Thu', minutes: 12, score: 7.8, sessions: 2 },
    { day: 'Fri', minutes: 7, score: 7.9, sessions: 1 },
    { day: 'Sat', minutes: 11, score: 8.2, sessions: 2 },
    { day: 'Sun', minutes: 5, score: 8.2, sessions: 1 },
  ],
};
