export interface SupportedLanguage {
  id: string;
  label: string;
  nativeLabel: string;
  sarvamCode: string; // Empty string = auto-detect in Saaras v4
  llmHint: string;
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { id: 'auto', label: 'Auto-detect', nativeLabel: 'All languages', sarvamCode: '', llmHint: 'auto' },
  { id: 'hi', label: 'Hindi / Hinglish', nativeLabel: 'हिन्दी', sarvamCode: 'hi-IN', llmHint: 'Hindi / Hinglish' },
  { id: 'mr', label: 'Marathi', nativeLabel: 'मराठी', sarvamCode: 'mr-IN', llmHint: 'Marathi / Marathi-English' },
  { id: 'ta', label: 'Tamil / Tanglish', nativeLabel: 'தமிழ்', sarvamCode: 'ta-IN', llmHint: 'Tamil / Tanglish' },
  { id: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', sarvamCode: 'te-IN', llmHint: 'Telugu / Tenglish' },
  { id: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', sarvamCode: 'bn-IN', llmHint: 'Bengali / Banglish' },
  { id: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', sarvamCode: 'gu-IN', llmHint: 'Gujarati / Gujlish' },
  { id: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', sarvamCode: 'kn-IN', llmHint: 'Kannada / Kanglish' },
  { id: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', sarvamCode: 'ml-IN', llmHint: 'Malayalam / Manglish' },
  { id: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', sarvamCode: 'pa-IN', llmHint: 'Punjabi / Punglish' },
  { id: 'od', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', sarvamCode: 'od-IN', llmHint: 'Odia' },
  { id: 'ur', label: 'Urdu', nativeLabel: 'اردو', sarvamCode: 'ur-IN', llmHint: 'Urdu' },
  { id: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া', sarvamCode: 'as-IN', llmHint: 'Assamese' },
  { id: 'en', label: 'English', nativeLabel: 'Indian English', sarvamCode: 'en-IN', llmHint: 'Indian English' },
];
