/**
 * Client-side audio chunker for Sarvam Saaras v4 synchronous STT.
 *
 * Sarvam's REST `/speech-to-text` endpoint accepts up to 30 seconds per request.
 * For longer speeches (Public Speaking Coach & Daily Challenge up to 3 minutes),
 * this utility:
 *  1. Decodes the browser recording via Web Audio API.
 *  2. Resamples to 16 kHz mono 16-bit PCM WAV (universally accepted, small payload).
 *  3. Splits audio into <= 25s chunks at the quietest pause point near each boundary
 *     so words aren't cut mid-syllable.
 */

const TARGET_SAMPLE_RATE = 16000;
const MAX_CHUNK_SECONDS = 25;
const SEARCH_WINDOW_START_SECONDS = 19;
const SEARCH_WINDOW_END_SECONDS = 26;

function encodePcmToWav(samples: Float32Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF header
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  // fmt chunk
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  // data chunk
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function findQuietestSplit(
  samples: Float32Array,
  startSample: number,
  sampleRate: number
): number {
  const windowStart = Math.min(
    samples.length,
    startSample + Math.floor(SEARCH_WINDOW_START_SECONDS * sampleRate)
  );
  const windowEnd = Math.min(
    samples.length,
    startSample + Math.floor(SEARCH_WINDOW_END_SECONDS * sampleRate)
  );
  const frameSize = Math.floor(0.1 * sampleRate); // 100ms RMS frame

  if (windowEnd - windowStart <= frameSize) {
    return Math.min(samples.length, startSample + Math.floor(MAX_CHUNK_SECONDS * sampleRate));
  }

  let bestIndex = Math.min(samples.length, startSample + Math.floor(MAX_CHUNK_SECONDS * sampleRate));
  let lowestEnergy = Infinity;

  for (let idx = windowStart; idx + frameSize <= windowEnd; idx += frameSize) {
    let sum = 0;
    for (let j = 0; j < frameSize; j += 1) {
      const v = samples[idx + j];
      sum += v * v;
    }
    const rms = sum / frameSize;
    if (rms < lowestEnergy) {
      lowestEnergy = rms;
      bestIndex = idx + Math.floor(frameSize / 2);
    }
  }

  return bestIndex;
}

async function decodeAndResampleToMono16k(blob: Blob): Promise<Float32Array> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API unavailable');
  }

  const arrayBuffer = await blob.arrayBuffer();
  const ctx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    await ctx.close().catch(() => undefined);
  }

  // Mix to mono & resample via OfflineAudioContext for clean quality
  const targetLength = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
  if (typeof OfflineAudioContext !== 'undefined') {
    const offline = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  }

  // Simple fallback downsampler if OfflineAudioContext is unavailable
  const input = decoded.getChannelData(0);
  const ratio = decoded.sampleRate / TARGET_SAMPLE_RATE;
  const output = new Float32Array(targetLength);
  for (let i = 0; i < targetLength; i += 1) {
    const srcIdx = Math.min(input.length - 1, Math.floor(i * ratio));
    output[i] = input[srcIdx];
  }
  return output;
}

export async function splitAudioIntoWavChunks(
  blob: Blob,
  maxChunkSeconds = MAX_CHUNK_SECONDS
): Promise<Blob[]> {
  try {
    const mono = await decodeAndResampleToMono16k(blob);
    const maxSamples = Math.floor(maxChunkSeconds * TARGET_SAMPLE_RATE);

    if (mono.length <= maxSamples) {
      return [encodePcmToWav(mono, TARGET_SAMPLE_RATE)];
    }

    const chunks: Blob[] = [];
    let cursor = 0;
    while (cursor < mono.length) {
      const remaining = mono.length - cursor;
      if (remaining <= maxSamples) {
        chunks.push(encodePcmToWav(mono.subarray(cursor), TARGET_SAMPLE_RATE));
        break;
      }
      const splitAt = findQuietestSplit(mono, cursor, TARGET_SAMPLE_RATE);
      chunks.push(encodePcmToWav(mono.subarray(cursor, splitAt), TARGET_SAMPLE_RATE));
      cursor = splitAt;
    }

    return chunks;
  } catch {
    // Graceful fallback: send original blob unchanged if decoding fails
    return [blob];
  }
}
