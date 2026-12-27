import { AudioMetrics } from '../types';

/**
 * Honest, signal-level audio analysis computed directly from the recorded
 * audio blob via Web Audio API.
 *
 * IMPORTANT:
 * - Measures speaking pace (WPM) from actual audio duration + word count.
 * - Measures silent pauses (> 0.55s) from actual RMS frame energy.
 * - NEVER invents pronunciation, accent, or vocal-delivery scores.
 */
export async function analyzeAudioBlob(
  blob: Blob,
  transcript: string,
  fallbackDurationSeconds: number
): Promise<AudioMetrics> {
  const words = transcript.trim().split(/\s+/).filter(Boolean).length;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      throw new Error('AudioContext unsupported');
    }

    const arrayBuffer = await blob.arrayBuffer();
    const ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const duration = decoded.duration || fallbackDurationSeconds;
    const channelData = decoded.getChannelData(0);
    const sampleRate = decoded.sampleRate;

    const frameDuration = 0.05; // 50ms windows
    const frameSize = Math.max(1, Math.floor(sampleRate * frameDuration));
    const totalFrames = Math.floor(channelData.length / frameSize);

    const frameRms: number[] = [];
    let maxRms = 0;
    for (let f = 0; f < totalFrames; f += 1) {
      const start = f * frameSize;
      let sum = 0;
      for (let i = 0; i < frameSize; i += 1) {
        const sample = channelData[start + i];
        sum += sample * sample;
      }
      const rms = Math.sqrt(sum / frameSize);
      frameRms.push(rms);
      if (rms > maxRms) maxRms = rms;
    }

    const silenceThreshold = Math.max(0.012, maxRms * 0.14);
    let silentFrames = 0;
    let currentPauseFrames = 0;
    let pauseCount = 0;
    let longestPauseFrames = 0;
    const minPauseFrames = Math.ceil(0.55 / frameDuration); // pauses >= 0.55s

    // Trim leading/trailing silence when counting mid-speech pauses
    let firstActive = 0;
    let lastActive = totalFrames - 1;
    while (firstActive < totalFrames && frameRms[firstActive] < silenceThreshold) firstActive += 1;
    while (lastActive > firstActive && frameRms[lastActive] < silenceThreshold) lastActive -= 1;

    for (let f = firstActive; f <= lastActive; f += 1) {
      if (frameRms[f] < silenceThreshold) {
        silentFrames += 1;
        currentPauseFrames += 1;
      } else {
        if (currentPauseFrames >= minPauseFrames) {
          pauseCount += 1;
          if (currentPauseFrames > longestPauseFrames) {
            longestPauseFrames = currentPauseFrames;
          }
        }
        currentPauseFrames = 0;
      }
    }
    if (currentPauseFrames >= minPauseFrames) {
      pauseCount += 1;
      if (currentPauseFrames > longestPauseFrames) longestPauseFrames = currentPauseFrames;
    }

    await ctx.close();

    const activeWindowFrames = Math.max(1, lastActive - firstActive + 1);
    const silenceRatio = Number((silentFrames / activeWindowFrames).toFixed(2));
    const wpm = duration >= 3 && words > 0 ? Math.round((words / duration) * 60) : null;

    return {
      duration_seconds: Number(duration.toFixed(1)),
      word_count: words,
      words_per_minute: wpm,
      pause_count: pauseCount,
      longest_pause_seconds: Number((longestPauseFrames * frameDuration).toFixed(1)),
      silence_ratio: silenceRatio,
      supported: wpm !== null,
      note:
        wpm !== null
          ? 'Measured directly from your recorded audio waveform and duration.'
          : 'Recording too short (< 3s) for reliable speaking pace calculation.',
    };
  } catch {
    const duration = Math.max(0.1, fallbackDurationSeconds);
    const wpm = duration >= 3 && words > 0 ? Math.round((words / duration) * 60) : null;
    return {
      duration_seconds: Number(duration.toFixed(1)),
      word_count: words,
      words_per_minute: wpm,
      pause_count: null,
      longest_pause_seconds: null,
      silence_ratio: null,
      supported: false,
      note: 'Detailed audio pause analysis is unavailable for this browser/codec. Transcript metrics remain accurate.',
    };
  }
}
