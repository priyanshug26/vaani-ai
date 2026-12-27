import { Mic, Square, RotateCcw, AlertCircle, Loader2, Play, Pause } from 'lucide-react';
import { useRef, useState } from 'react';
import { UseVoiceRecorderResult } from '../../hooks/useVoiceRecorder';
import { formatDuration } from '../../lib/audio';
import { AudioWaveform } from '../ui/AudioWaveform';
import { Button } from '../ui/Button';

interface VoiceRecorderCardProps {
  recorder: UseVoiceRecorderResult;
  maxSeconds?: number;
  idleLabel?: string;
  helperText?: string;
  transcribing?: boolean;
  transcribeLabel?: string;
  onTranscribe?: () => void;
  showTranscribeAction?: boolean;
  compact?: boolean;
}

export function VoiceRecorderCard({
  recorder,
  maxSeconds = 180,
  idleLabel = 'Tap to start speaking',
  helperText = 'Speak clearly in Hindi, English, or Hinglish.',
  transcribing = false,
  transcribeLabel,
  onTranscribe,
  showTranscribeAction = false,
  compact = false,
}: VoiceRecorderCardProps) {
  const { status, elapsedSeconds, audioUrl, audioLevel, error, startRecording, stopRecording, resetRecording } = recorder;
  const isRecording = status === 'recording';
  const isStopped = status === 'stopped' && Boolean(audioUrl);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => undefined);
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const handlePrimaryClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-900/[0.06] bg-white shadow-soft ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      } flex flex-col items-center text-center`}
    >
      {/* Status Pill */}
      <div className="mb-4">
        {isRecording ? (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            Recording · <span className="font-mono tabular-nums">{formatDuration(elapsedSeconds)}</span>
            <span className="text-rose-400">/ {formatDuration(maxSeconds)}</span>
          </span>
        ) : status === 'requesting' ? (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-xs font-medium">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Requesting microphone…
          </span>
        ) : isStopped ? (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-medium">
            Recorded · <span className="font-mono tabular-nums">{formatDuration(elapsedSeconds)}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-navy-muted text-xs font-medium">
            Ready to record
          </span>
        )}
      </div>

      {/* Large Tactile Microphone Orb */}
      <div className="relative flex items-center justify-center my-2">
        {isRecording && (
          <>
            <span className="absolute w-24 h-24 rounded-full bg-vaani-indigo/20 animate-pulse-ring" />
            <span
              className="absolute w-24 h-24 rounded-full bg-vaani-violet/15 transition-transform duration-100"
              style={{ transform: `scale(${1 + audioLevel * 0.4})` }}
            />
          </>
        )}
        <button
          type="button"
          onClick={handlePrimaryClick}
          disabled={status === 'requesting' || transcribing}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          className={`relative z-10 w-[84px] h-[84px] sm:w-[92px] sm:h-[92px] rounded-full flex items-center justify-center text-white transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-vaani-indigo/25 disabled:opacity-60 ${
            isRecording
              ? 'bg-rose-600 hover:bg-rose-700 shadow-[0_12px_32px_rgba(225,29,72,0.32)] scale-105'
              : 'mic-gradient shadow-orb hover:scale-[1.03] active:scale-[0.98]'
          }`}
        >
          {status === 'requesting' ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : isRecording ? (
            <Square className="w-7 h-7 fill-white" />
          ) : (
            <Mic className="w-9 h-9" />
          )}
        </button>
      </div>

      {/* Live Waveform */}
      <div className="mt-3 mb-1">
        <AudioWaveform level={audioLevel} active={isRecording} />
      </div>

      {/* Labels */}
      <p className="text-sm font-medium text-navy mt-1">
        {isRecording ? 'Listening… tap square when you finish' : isStopped ? 'Recording saved' : idleLabel}
      </p>
      <p className="text-xs text-navy-subtle mt-1 max-w-sm leading-relaxed">{helperText}</p>

      {/* Error State */}
      {error && (
        <div className="mt-4 w-full max-w-md rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 flex items-start gap-2 text-left">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-800 leading-relaxed">{error}</p>
        </div>
      )}

      {/* Playback & Retry Controls */}
      {isStopped && audioUrl && (
        <div className="mt-5 w-full max-w-md flex flex-col gap-3">
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setPlaying(false)}
            onPause={() => setPlaying(false)}
            onPlay={() => setPlaying(true)}
            className="hidden"
          />
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={togglePlay}
              leftIcon={playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            >
              {playing ? 'Pause playback' : 'Play recording'}
            </Button>
            {showTranscribeAction && onTranscribe && (
              <Button
                variant="soft"
                size="sm"
                onClick={onTranscribe}
                disabled={transcribing}
                leftIcon={transcribing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined}
              >
                {transcribing ? transcribeLabel || 'Transcribing…' : 'Transcribe audio'}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={resetRecording}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Re-record
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
