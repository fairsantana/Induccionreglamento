import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SenaLogo } from './SenaLogo';

export const APPRENTICE_TUTORIAL_VIDEO_SRC = '/assets/aistudio/2026__10_49_53126b4b.mp4';

interface TutorialVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TutorialVideoModal({ isOpen, onClose }: TutorialVideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [isFloatingMini, setIsFloatingMini] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Reset & auto-play when user explicitly clicks to open the floating tutorial
  useEffect(() => {
    const video = videoRef.current;
    if (!isOpen) {
      if (video && !video.paused) {
        video.pause();
      }
      setIsPlaying(false);
      setIsFloatingMini(false);
      return;
    }

    setVideoError(false);
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  }, [isOpen]);

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  function skipSeconds(delta: number) {
    const video = videoRef.current;
    if (!video) return;
    const maxDur = Number.isFinite(video.duration) ? video.duration : duration;
    const target = Math.max(0, Math.min(maxDur || 0, video.currentTime + delta));
    video.currentTime = target;
    setCurrentTime(target);
  }

  function handleSeek(nextTime: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && volume === 0) {
      video.volume = 0.7;
      setVolume(0.7);
    }
  }

  function handleVolumeChange(nextVol: number) {
    const video = videoRef.current;
    if (!video) return;
    video.volume = nextVol;
    video.muted = nextVol === 0;
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
  }

  function cycleSpeed() {
    const video = videoRef.current;
    const next: 1 | 1.25 | 1.5 = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(next);
    if (video) {
      video.playbackRate = next;
    }
  }

  function handleFullscreen() {
    const container = playerContainerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else {
      container.requestFullscreen?.().catch(() => undefined);
    }
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={
        isFloatingMini
          ? 'fixed bottom-4 right-4 z-50 w-[min(92vw,390px)]'
          : 'fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm'
      }
      role="dialog"
      aria-modal={!isFloatingMini}
      aria-labelledby="tutorial-video-heading"
      onClick={(e) => {
        if (!isFloatingMini && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={playerContainerRef}
        className="w-full max-w-4xl bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Floating Window Header */}
        <div className="px-4 py-3 sm:px-5 bg-[#F8FAF9] dark:bg-[#162622] border-b border-[#E2EAE5] dark:border-[#29403A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <SenaLogo className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <h2
                id="tutorial-video-heading"
                className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] truncate"
              >
                Manual en Video para Aprendices · Inducción SENA
              </h2>
              {!isFloatingMini && (
                <p className="text-xs text-[#546861] dark:text-[#96ACA3] truncate">
                  Guía rápida de ingreso por ficha, módulos, evaluación gamificada y certificado PDF
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFloatingMini((v) => !v)}
              title={isFloatingMini ? 'Ampliar ventana de video' : 'Minimizar a ventana flotante'}
              aria-label={isFloatingMini ? 'Ampliar ventana de video' : 'Minimizar a ventana flotante'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[#DDE5E0] dark:border-[#29403A] bg-white dark:bg-[#111E1B] hover:bg-[#EDF2EE] dark:hover:bg-[#1E332D] text-[#0F1F1C] dark:text-[#EFF5F2] rounded-lg transition-colors cursor-pointer"
            >
              {isFloatingMini ? (
                <Maximize2 className="w-3.5 h-3.5 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
              ) : (
                <Minimize2 className="w-3.5 h-3.5 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isFloatingMini ? 'Ampliar' : 'Ventana mini'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar video tutorial"
              className="p-1.5 rounded-lg border border-[#DDE5E0] dark:border-[#29403A] bg-white dark:bg-[#111E1B] hover:bg-[#FEE2E2] dark:hover:bg-[#3B181A] text-[#3F524C] dark:text-[#C5D4CD] hover:text-[#991B1B] dark:hover:text-[#FCA5A5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Video Stage */}
        <div className="relative bg-[#07100E] aspect-video w-full flex items-center justify-center group">
          {videoError ? (
            <div className="p-6 text-center space-y-2 text-white">
              <MonitorPlay className="w-8 h-8 mx-auto text-[#6EE741]" aria-hidden="true" />
              <p className="text-sm font-semibold">No se pudo cargar el archivo de video tutorial</p>
              <p className="text-xs text-white/75">
                Verifica que el archivo esté disponible o recarga la página para intentarlo nuevamente.
              </p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                src={APPRENTICE_TUTORIAL_VIDEO_SRC}
                preload="metadata"
                playsInline
                onClick={togglePlay}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onError={() => setVideoError(true)}
                className="w-full h-full object-contain cursor-pointer"
              />

              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Reproducir video tutorial"
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#267300]/95 hover:bg-[#39A900] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                >
                  <Play className="w-6 h-6 ml-0.5" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Custom Video Controls Bar */}
        <div className="px-4 py-3 bg-[#0D1A17] text-white space-y-2.5 border-t border-[#1E332D]">
          {/* Seek / Progress Slider */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono tabular-nums text-[#B4C7BF] w-10 text-right shrink-0">
              {formatMediaTime(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label="Progreso del video"
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#39A900]"
                style={{
                  background: `linear-gradient(to right, #39A900 ${progressPct}%, #29403A ${progressPct}%)`,
                }}
              />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#B4C7BF] w-10 shrink-0">
              {formatMediaTime(duration)}
            </span>
          </div>

          {/* Action Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#267300] hover:bg-[#39A900] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isPlaying ? 'Pausar' : 'Reproducir'}</span>
              </button>

              <button
                type="button"
                onClick={() => skipSeconds(-10)}
                title="Retroceder 10 segundos"
                aria-label="Retroceder 10 segundos"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#162622] hover:bg-[#223832] text-[#EFF5F2] text-xs font-mono transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>10s</span>
              </button>

              <button
                type="button"
                onClick={() => skipSeconds(10)}
                title="Adelantar 10 segundos"
                aria-label="Adelantar 10 segundos"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#162622] hover:bg-[#223832] text-[#EFF5F2] text-xs font-mono transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>10s</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                className="p-1.5 rounded-lg bg-[#162622] hover:bg-[#223832] text-[#EFF5F2] transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[#FCA5A5]" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#6EE741]" aria-hidden="true" />
                )}
              </button>

              {!isFloatingMini && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volumen"
                  className="w-16 sm:w-20 h-1.5 rounded-lg cursor-pointer accent-[#39A900]"
                />
              )}

              <button
                type="button"
                onClick={cycleSpeed}
                title="Cambiar velocidad de reproducción"
                aria-label="Velocidad de reproducción"
                className="px-2 py-1 rounded-md bg-[#162622] hover:bg-[#223832] text-xs font-mono text-[#7CC4E8] transition-colors cursor-pointer"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={handleFullscreen}
                title="Pantalla completa"
                aria-label="Ver en pantalla completa"
                className="p-1.5 rounded-lg bg-[#162622] hover:bg-[#223832] text-[#EFF5F2] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
