import { SpeakingTopic } from '../types';

export const SPEAKING_TOPICS: SpeakingTopic[] = [
  // Beginner
  {
    id: 'beg-morning',
    title: 'A Morning That Energizes Me',
    prompt:
      'Describe your ideal morning routine from the moment you wake up until you begin your work or classes. Mention at least two small habits that help you stay calm and focused.',
    guidance: [
      'Use simple present tense consistently (I wake up, I make tea, I read).',
      'Connect ideas with sequence words like first, then, after that, and finally.',
      'Aim for 4 to 6 clear sentences.',
    ],
    difficulty: 'Beginner',
    recommendedSeconds: 60,
    focusTag: 'Daily Routine & Tense',
    type: 'topic',
  },
  {
    id: 'beg-reading-passage',
    title: 'Reading Aloud: The Value of Curiosity',
    prompt:
      'Every great speaker begins as an attentive listener. When we ask thoughtful questions and stay curious about the people around us, conversations become richer and more meaningful. Confidence grows steadily each time we choose clarity over perfection.',
    guidance: [
      'Read at a relaxed, steady pace rather than rushing.',
      'Pause briefly after every full stop and comma.',
      'Enunciate key words like attentive, curious, and clarity.',
    ],
    difficulty: 'Beginner',
    recommendedSeconds: 45,
    focusTag: 'Clarity & Pacing',
    type: 'passage',
  },
  {
    id: 'beg-mentor',
    title: 'Someone Who Inspires You',
    prompt:
      'Talk about a teacher, parent, friend, or mentor who has influenced your thinking. Explain one specific lesson they taught you and how you apply it today.',
    guidance: [
      'Name the person and your relationship right at the start.',
      'Use past tense for the memory and present tense for how it helps now.',
      'End with a short concluding sentence.',
    ],
    difficulty: 'Beginner',
    recommendedSeconds: 75,
    focusTag: 'Storytelling Basics',
    type: 'topic',
  },
  // Intermediate
  {
    id: 'int-remote-work',
    title: 'Hybrid Learning vs. Campus Life',
    prompt:
      'Should colleges and workplaces keep hybrid flexibility permanently, or does in-person collaboration build stronger skills? Share your viewpoint with two reasons and one possible counterpoint.',
    guidance: [
      'Open with a clear stance instead of hedging.',
      'Use signposting phrases: firstly, on the other hand, as a result.',
      'Support one point with a real example from your own experience.',
    ],
    difficulty: 'Intermediate',
    recommendedSeconds: 90,
    focusTag: 'Structured Opinion',
    type: 'topic',
  },
  {
    id: 'int-tech-impact',
    title: 'One Everyday Technology I Appreciate',
    prompt:
      'Pick a simple digital tool or technology you rely on weekly—like maps, UPI payments, or voice notes. Explain the problem it solved, how it changed daily habits, and one limitation it still has.',
    guidance: [
      'Avoid repeating the word "very" or "good"—pick precise adjectives.',
      'Structure your talk as: problem → shift → limitation.',
      'Keep sentences balanced instead of chaining clauses with "and then".',
    ],
    difficulty: 'Intermediate',
    recommendedSeconds: 90,
    focusTag: 'Explanation & Precision',
    type: 'topic',
  },
  {
    id: 'int-passage',
    title: 'Reading Aloud: Designing Better Habits',
    prompt:
      'Progress rarely arrives through dramatic overnight changes. Instead, it compounds silently through small decisions repeated daily. When a goal feels overwhelming, shrink the first step until starting feels effortless—momentum will handle the rest.',
    guidance: [
      'Vary your pace slightly between short and long sentences.',
      'Use a deliberate pause before "momentum will handle the rest".',
      'Focus on natural phrasing rather than monotone reading.',
    ],
    difficulty: 'Intermediate',
    recommendedSeconds: 60,
    focusTag: 'Rhythm & Flow',
    type: 'passage',
  },
  // Advanced
  {
    id: 'adv-ai-trust',
    title: 'Building Trust in AI-Powered Education',
    prompt:
      'Imagine you are presenting to university leaders for two minutes. Explain how AI coaching tools should support human teachers without replacing authentic mentorship, and propose one guardrail institutions should adopt.',
    guidance: [
      'Frame your opening with a crisp hook or observation.',
      'Balance strategic insight with concrete, actionable language.',
      'Close with a memorable takeaway sentence.',
    ],
    difficulty: 'Advanced',
    recommendedSeconds: 120,
    focusTag: 'Executive Framing',
    type: 'topic',
  },
  {
    id: 'adv-failure',
    title: 'Reframing a Setback into Strategy',
    prompt:
      'Speak about a plan, project, or interview that did not go as expected. Walk your audience through your initial reaction, the diagnostic insight you uncovered, and how it reshaped your decision-making.',
    guidance: [
      'Maintain reflective, composed phrasing without over-apologizing.',
      'Use strong verbs like diagnosed, recalibrated, clarified, and prioritized.',
      'Aim for cohesive transitions across past, insight, and outcome.',
    ],
    difficulty: 'Advanced',
    recommendedSeconds: 120,
    focusTag: 'Persuasive Narrative',
    type: 'topic',
  },
  {
    id: 'adv-climate-cities',
    title: 'Designing Walkable Indian Cities',
    prompt:
      'Rapid urbanization is transforming Indian cities. Make a persuasive pitch for why shaded footpaths, reliable last-mile transit, and mixed-use neighborhoods deserve as much investment as highways.',
    guidance: [
      'Lead with a vivid contrast to capture attention.',
      'Pair policy concepts with human-scale impact.',
      'Conclude with a crisp call to action.',
    ],
    difficulty: 'Advanced',
    recommendedSeconds: 120,
    focusTag: 'Keynote Persuasion',
    type: 'topic',
  },
];
