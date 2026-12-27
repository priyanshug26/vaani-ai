/**
 * Audio recording format detection and browser permission utilities.
 * Gracefully handles Safari/Chrome/Firefox codec differences and
 * missing microphone support.
 */

export function getSupportedAudioMimeType(): string | undefined {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
    'audio/wav',
  ];
  return candidates.find((type) => {
    try {
      return MediaRecorder.isTypeSupported(type);
    } catch {
      return false;
    }
  });
}

export function mimeTypeToExtension(mimeType: string): string {
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mp4')) return 'm4a';
  if (mimeType.includes('wav')) return 'wav';
  return 'webm';
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function mapMicError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return 'Microphone access was denied. Please allow microphone permission in your browser bar and try again.';
      case 'NotFoundError':
      case 'DevicesNotFoundError':
        return 'No microphone was detected on this device. Connect a mic or type your sentence below.';
      case 'NotReadableError':
      case 'TrackStartError':
        return 'Your microphone is currently in use by another application. Close it and retry.';
      case 'NotSupportedError':
        return 'This browser does not support audio recording in the required format. Try Chrome, Edge, or Firefox.';
      default:
        return `Unable to start recording: ${error.message || error.name}.`;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not access microphone. You can still type or paste text to practice.';
}

/**
 * Fallback playback using the browser's built-in Web Speech API
 * ONLY when Bulbul v4 Flash TTS is unavailable (Demo Mode).
 * The UI explicitly labels this as Browser Preview Voice vs. Bulbul TTS.
 */
export function speakWithBrowserPreview(
  text: string,
  onEnd?: () => void,
  onError?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const indianEnglish =
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('en-'));
    if (indianEnglish) utterance.voice = indianEnglish;
    utterance.rate = 0.94;
    utterance.pitch = 1.0;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.();
    return false;
  }
}

export function stopBrowserPreview(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
