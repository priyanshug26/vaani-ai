import { DailyChallengeTopic } from '../types';

/**
 * Predefined daily 5-minute challenges so the app does not spend
 * Sarvam LLM credits generating prompts on every visit.
 */
export const DAILY_CHALLENGES: DailyChallengeTopic[] = [
  {
    day: 1,
    id: 'dc-1',
    title: 'Introduce Yourself with Confidence',
    category: 'Self-Introduction',
    prompt:
      'Give a crisp 90-second introduction as if meeting a startup founder or mentor for the first time. Share who you are, what you are learning or building right now, and one thing you are excited to explore next.',
    tips: [
      'Skip filler openings like "Myself Rahul" — say "I am Rahul" or "Hi, I’m Rahul."',
      'Group your introduction into Present → Passion → Future goal.',
      'End with a warm conversational hook.',
    ],
    keyPhrases: ['Currently, I focus on...', 'What drew me to this is...', 'I’m excited to explore...'],
    difficulty: 'Beginner',
    sampleTranscript:
      'Hi, I am Aarav, a final-year computer science student from Pune. Currently I am working on web applications that make learning simpler and more accessible. What drew me to product engineering is seeing real students benefit from thoughtful design. Going forward, I am excited to grow as a full-stack engineer and collaborate on high-impact teams.',
  },
  {
    day: 2,
    id: 'dc-2',
    title: 'Describe Your Daily Routine',
    category: 'Everyday Fluency',
    prompt:
      'Walk through a typical weekday in two minutes. Mention how you start your morning, how you stay productive during your main block of work or study, and how you unwind at night.',
    tips: [
      'Keep verbs in consistent simple present tense.',
      'Avoid translating "subah uthke" literally; use "after waking up".',
      'Highlight one small ritual you genuinely enjoy.',
    ],
    keyPhrases: ['My mornings usually begin with...', 'To stay focused, I...', 'By evening, I wind down by...'],
    difficulty: 'Beginner',
    sampleTranscript:
      'My mornings usually begin around 7 AM with a glass of warm water and a short walk. After getting ready, I review my top three priorities so I do not get distracted. In the afternoon, I attend lectures and practice coding. By evening, I wind down by going for a run, talking with my family, and reading a few pages before sleep.',
  },
  {
    day: 3,
    id: 'dc-3',
    title: 'Talk About Your Favourite Subject',
    category: 'Explanatory Speaking',
    prompt:
      'Explain your favourite subject or topic in simple terms—as if convincing a curious friend why it is worth studying. Share one concept from it that changed how you look at the world.',
    tips: [
      'Use one relatable real-world analogy.',
      'Keep sentences medium length so listeners can follow easily.',
      'Show genuine curiosity without repeating "interesting" five times.',
    ],
    keyPhrases: ['What fascinates me most is...', 'A simple way to picture this is...', 'It changed how I view...'],
    difficulty: 'Beginner',
    sampleTranscript:
      'What fascinates me most is behavioral economics because it explains why smart people still make everyday mistakes. A simple way to picture this is when we buy snacks online simply because there is a countdown timer. Learning about nudges and biases changed how I view my own habits and helped me make calmer decisions.',
  },
  {
    day: 4,
    id: 'dc-4',
    title: 'Explain a Technology You Like',
    category: 'Tech Communication',
    prompt:
      'Choose a technology you use regularly—like UPI, noise-canceling headphones, GPS navigation, or voice assistants—and explain how it improves daily life for millions of people.',
    tips: [
      'Start with the "before vs. after" contrast.',
      'Avoid heavy jargon unless you explain it in five words.',
      'Include one thoughtful prediction about where it goes next.',
    ],
    keyPhrases: ['Before this existed, people had to...', 'The real breakthrough here is...', 'In the coming years...'],
    difficulty: 'Intermediate',
    sampleTranscript:
      'Before UPI existed, splitting a dinner bill or paying a street vendor meant constantly hunting for exact cash or waiting for bank transfers. The real breakthrough here is turning complex inter-bank settlement into a two-second QR scan. It gave small businesses instant digital access and made daily payments effortless across India.',
  },
  {
    day: 5,
    id: 'dc-5',
    title: 'Share Your Opinion on Screen Time',
    category: 'Opinion & Reasoning',
    prompt:
      'Do short-form videos hurt our ability to think deeply, or are they simply a new way to learn quickly? Take a clear side, give two reasons, and suggest one healthy habit.',
    tips: [
      'State your opinion in the very first sentence.',
      'Use connectors: because, however, therefore, as a result.',
      'Acknowledge the opposite view fairly in one sentence.',
    ],
    keyPhrases: ['I believe that...', 'That said, there is a nuance...', 'One practical habit is...'],
    difficulty: 'Intermediate',
    sampleTranscript:
      'I believe short-form videos can quietly weaken our patience for deep thinking if we watch them without limits. That said, they are also great for discovering new topics quickly. The difference comes down to intention. One practical habit is watching educational clips only during a scheduled break, while keeping mornings free for books and focused work.',
  },
  {
    day: 6,
    id: 'dc-6',
    title: 'Tell a Short Memorable Story',
    category: 'Storytelling',
    prompt:
      'Tell a two-minute story about a small unexpected moment—a missed train, a helpful stranger, or a funny mistake—and the takeaway it left you with.',
    tips: [
      'Open right inside the moment instead of giving long background.',
      'Use past simple tense consistently (missed, realized, offered).',
      'Wrap up with a concise one-line reflection.',
    ],
    keyPhrases: ['It all started when...', 'Just when I thought...', 'Looking back, I realized...'],
    difficulty: 'Intermediate',
    sampleTranscript:
      'It all started on a rainy evening when I missed my last bus home and my phone battery dropped to two percent. Just when I thought I would be stranded, a bookstore owner noticed me looking worried and let me charge my phone inside while offering hot chai. Looking back, I realized a small act of kindness can turn a stressful night into a memory you keep.',
  },
  {
    day: 7,
    id: 'dc-7',
    title: 'Deliver a Mini-Presentation',
    category: 'Public Speaking',
    prompt:
      'Pitch one practical idea to improve your college campus, neighborhood, or workplace. Structure your talk in three clear parts: the problem, your proposed solution, and the expected benefit.',
    tips: [
      'Signpost clearly: "First, the problem… Second, my proposal… Finally, the impact."',
      'Use concrete numbers or examples even if approximate.',
      'Close decisively with a clear thank-you or call to action.',
    ],
    keyPhrases: ['Today, I want to propose...', 'Here is how it would work...', 'The biggest benefit would be...'],
    difficulty: 'Advanced',
    sampleTranscript:
      'Today, I want to propose a weekly silent study and peer-review hour in our campus library. Right now, many students struggle to focus in crowded hostels before project deadlines. Here is how it would work: every Wednesday from five to six PM, the second floor stays phone-free, with senior volunteers offering quick feedback at the end. The biggest benefit would be calmer preparation and stronger collaboration across batches.',
  },
];
