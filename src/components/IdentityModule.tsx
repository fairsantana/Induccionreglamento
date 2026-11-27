import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Layers,
  Pause,
  Play,
  Settings,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Video,
} from 'lucide-react';
import {
  INSTITUTIONAL_PRESENTATION_SCENES,
  SENA_MISSION_VISION,
  SENA_PRINCIPLES,
  SENA_SYMBOLS,
} from '../data/senaData';
import type { VideoResourceConfig } from '../types';
import { ResilientImage } from './ResilientImage';
import { SenaLogo } from './SenaLogo';

interface IdentityModuleProps {
  workspaceRole: 'instructor' | 'apprentice';
  instructorToken?: string | null;
  onGoToEvaluation: () => void;
}

function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.replace('/', '').split('/')[0] || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments[0] === 'embed' || segments[0] === 'shorts') {
        return segments[1] || null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function SymbolVisual({
  symbolId,
  himnoYoutubeId = 'PvwEJWhSjYE',
  historiaYoutubeId = 'PvwEJWhSjYE',
}: {
  symbolId: 'escudo' | 'bandera' | 'logosimbolo' | 'himno' | 'historia';
  himnoYoutubeId?: string;
  historiaYoutubeId?: string;
}) {
  const [escudoImgError, setEscudoImgError] = useState(false);
  const [banderaImgError, setBanderaImgError] = useState(false);

  if (symbolId === 'escudo') {
    return (
      <div className="w-full h-44 rounded-xl bg-[#F2F6F3] dark:bg-[#162622] flex items-center justify-center p-4">
        {!escudoImgError ? (
          <img
            src="https://www.sena.edu.co/assets/escudo-CKAC4aSg.png"
            alt="Escudo oficial del SENA"
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain"
            onError={() => setEscudoImgError(true)}
          />
        ) : (
          <svg viewBox="0 0 220 180" className="w-full h-full" aria-label="Diagrama esquemático del Escudo del SENA">
            <path
              d="M110 20 L170 42 V98 C170 132 142 154 110 164 C78 154 50 132 50 98 V42 Z"
              className="fill-white dark:fill-[#111E1B] stroke-[#00324D] dark:stroke-[#7CC4E8]"
              strokeWidth="2.5"
            />
            <line x1="110" y1="20" x2="110" y2="95" className="stroke-[#00324D] dark:stroke-[#7CC4E8]" strokeWidth="1.5" />
            <line x1="50" y1="95" x2="170" y2="95" className="stroke-[#00324D] dark:stroke-[#7CC4E8]" strokeWidth="1.5" />
            <circle cx="82" cy="64" r="14" fill="none" className="stroke-[#267300] dark:stroke-[#6EE741]" strokeWidth="2.5" strokeDasharray="5 3" />
            <circle cx="82" cy="64" r="5" className="fill-[#267300] dark:fill-[#6EE741]" />
            <path d="M138 48 V80 M130 56 C138 52 146 60 138 66 C130 70 146 76 138 80" fill="none" className="stroke-[#00324D] dark:stroke-[#7CC4E8]" strokeWidth="2.2" />
            <path d="M96 122 C104 110 116 110 124 122 C116 136 104 136 96 122 Z" fill="#39A900" opacity="0.85" />
            <text x="82" y="90" textAnchor="middle" fontSize="9" className="fill-[#00324D] dark:fill-[#EFF5F2]" fontWeight="600">Piñón</text>
            <text x="138" y="90" textAnchor="middle" fontSize="9" className="fill-[#00324D] dark:fill-[#EFF5F2]" fontWeight="600">Caduceo</text>
            <text x="110" y="148" textAnchor="middle" fontSize="9" className="fill-[#00324D] dark:fill-[#EFF5F2]" fontWeight="600">Café</text>
          </svg>
        )}
      </div>
    );
  }
  if (symbolId === 'bandera') {
    return (
      <div
        className="w-full h-44 rounded-xl bg-[#F2F6F3] dark:bg-[#162622] flex flex-col items-center justify-center gap-2.5 p-4"
        aria-label="Bandera oficial del SENA"
      >
        <div className="flex items-start justify-center">
          <div className="w-[3px] h-[112px] bg-[#00324D] dark:bg-[#7CC4E8] rounded-full shrink-0" aria-hidden="true" />
          <div className="w-[144px] h-[88px] mt-1 bg-white border border-[#CBD5E1] rounded-r flex items-center justify-center p-2">
            {!banderaImgError ? (
              <img
                src="https://www.sena.edu.co/assets/escudo-CKAC4aSg.png"
                alt="Escudo del SENA en la bandera institucional"
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
                onError={() => setBanderaImgError(true)}
              />
            ) : (
              <svg viewBox="0 0 60 68" className="w-11 h-12" aria-hidden="true">
                <path
                  d="M30 6 L52 15 V37 C52 50 41 59 30 63 C19 59 8 50 8 37 V15 Z"
                  fill="#EAF3EC"
                  stroke="#267300"
                  strokeWidth="2.5"
                />
              </svg>
            )}
          </div>
        </div>
        <p className="text-[11px] font-semibold text-[#00324D] dark:text-[#EFF5F2]">
          Fondo blanco: paz y libertad
        </p>
      </div>
    );
  }
  if (symbolId === 'logosimbolo') {
    return (
      <div className="w-full h-44 rounded-xl bg-[#F2F6F3] dark:bg-[#162622] flex flex-col items-center justify-center gap-2.5 p-4">
        <SenaLogo className="w-28 h-28" label="Logosímbolo oficial del SENA" />
        <p className="text-[11px] font-semibold text-[#00324D] dark:text-[#EFF5F2]">
          El aprendiz en el centro del proceso
        </p>
      </div>
    );
  }
  if (symbolId === 'historia') {
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#DDE5E0] dark:border-[#29403A] bg-black">
        <iframe
          title="Video Historia del SENA"
          src={`https://www.youtube.com/embed/${historiaYoutubeId}?rel=0`}
          className="w-full h-full"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#DDE5E0] dark:border-[#29403A] bg-black">
      <iframe
        title="Video Himno del SENA"
        src={`https://www.youtube.com/embed/${himnoYoutubeId}?rel=0`}
        className="w-full h-full"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}

export function IdentityModule({
  workspaceRole,
  instructorToken,
  onGoToEvaluation,
}: IdentityModuleProps) {
  const [selectedSymbolId, setSelectedSymbolId] = useState<'escudo' | 'bandera' | 'logosimbolo' | 'himno' | 'historia'>('escudo');
  const [principleFilter, setPrincipleFilter] = useState<'Todos' | 'Principio' | 'Valor'>('Todos');
  const [activeStanzaIdx, setActiveStanzaIdx] = useState(0);

  // Stage 2: Centro Audiovisual SENA state
  const [videos, setVideos] = useState<VideoResourceConfig[]>([]);
  const [activeVideoTab, setActiveVideoTab] = useState<'presentacion' | 'himno'>('presentacion');
  const [playerMode, setPlayerMode] = useState<'youtube' | 'interactivo'>('interactivo');
  const [isPlayingScenes, setIsPlayingScenes] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [himnoPlaybackIdx, setHimnoPlaybackIdx] = useState(0);
  const [showVideoConfig, setShowVideoConfig] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoSaveMessage, setVideoSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/videos')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { videos?: VideoResourceConfig[] } | null) => {
        if (data?.videos) {
          setVideos(data.videos);
        }
      })
      .catch(() => {
        // Fallback smoothly to interactive storyboard
      });
  }, []);

  const currentVideo = videos.find((v) => v.id === activeVideoTab);
  const youtubeId = currentVideo?.youtubeUrl ? extractYouTubeId(currentVideo.youtubeUrl) : null;

  useEffect(() => {
    setUrlInput(currentVideo?.youtubeUrl || '');
    setVideoSaveMessage(null);
    if (youtubeId) {
      setPlayerMode('youtube');
    } else {
      setPlayerMode('interactivo');
    }
  }, [activeVideoTab, currentVideo?.youtubeUrl, youtubeId]);

  const himnoStanzas = SENA_SYMBOLS.find((s) => s.id === 'himno')?.stanzas ?? [];

  // Auto-advance interactive presentation or anthem stanzas when Play is active
  useEffect(() => {
    if (!isPlayingScenes || playerMode !== 'interactivo') return;
    const timer = window.setInterval(() => {
      if (activeVideoTab === 'presentacion') {
        setSceneIdx((prev) => (prev + 1) % INSTITUTIONAL_PRESENTATION_SCENES.length);
      } else if (himnoStanzas.length > 0) {
        setHimnoPlaybackIdx((prev) => (prev + 1) % himnoStanzas.length);
      }
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPlayingScenes, playerMode, activeVideoTab, himnoStanzas.length]);

  async function handleSaveVideoUrl(e: FormEvent) {
    e.preventDefault();
    setSavingVideo(true);
    setVideoSaveMessage(null);
    try {
      const res = await fetch('/api/videos', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(instructorToken ? { Authorization: `Bearer ${instructorToken}` } : {}),
        },
        body: JSON.stringify({
          id: activeVideoTab,
          youtubeUrl: urlInput.trim(),
        }),
      });
      if (!res.ok) throw new Error('No se pudo guardar el enlace.');
      const updated = (await res.json()) as VideoResourceConfig;
      setVideos((prev) => {
        const exists = prev.some((v) => v.id === updated.id);
        return exists ? prev.map((v) => (v.id === updated.id ? updated : v)) : [...prev, updated];
      });
      setVideoSaveMessage('Enlace actualizado para todas las fichas.');
      if (extractYouTubeId(updated.youtubeUrl)) {
        setPlayerMode('youtube');
      }
    } catch {
      setVideoSaveMessage('Error al guardar enlace.');
    } finally {
      setSavingVideo(false);
    }
  }

  const activeSymbol = SENA_SYMBOLS.find((s) => s.id === selectedSymbolId) ?? SENA_SYMBOLS[0];
  const filteredPrinciples =
    principleFilter === 'Todos'
      ? SENA_PRINCIPLES
      : SENA_PRINCIPLES.filter((item) => item.type === principleFilter);

  const activeScene = INSTITUTIONAL_PRESENTATION_SCENES[sceneIdx];
  const activeHimnoStanza = himnoStanzas[himnoPlaybackIdx] ?? himnoStanzas[0];

  return (
    <section aria-labelledby="identidad-heading" className="space-y-10">
      {/* Header + Misión / Visión split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-2">
              Identidad Institucional · Cultura SENA
            </p>
            <h2 id="identidad-heading" className="text-2xl sm:text-3xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight mb-4 text-balance">
              Ser aprendiz SENA significa formarse con rigor técnico y sentido ético
            </h2>
            <p className="text-[15px] leading-relaxed text-[#3F524C] dark:text-[#B4C7BF] mb-6">
              {SENA_MISSION_VISION.mission}
            </p>
          </div>

          <div className="pt-6 border-t border-[#E6ECE8] dark:border-[#223631]">
            <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-1.5">Visión Institucional</p>
            <p className="text-sm leading-relaxed text-[#2C3E38] dark:text-[#C5D4CD]">{SENA_MISSION_VISION.vision}</p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden flex flex-col">
          <div className="h-56 lg:h-64 overflow-hidden">
            <ResilientImage
              src="/src/assets/images/card_identidad_sena_1795551742234.jpg"
              alt="Elementos representativos de la industria, el campo y la ingeniería en el SENA"
              className="w-full h-full object-cover"
              fallbackTitle="Símbolos de Identidad SENA"
            />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-1">
                Modelo Pedagógico · Formación Profesional Integral
              </p>
              <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-3">
                Tres saberes que articulan tu proyecto formativo
              </h3>
            </div>
            <ul className="space-y-3">
              {SENA_MISSION_VISION.fpiPillars.map((pillar) => (
                <li key={pillar.title} className="text-sm text-[#2C3E38] dark:text-[#C5D4CD]">
                  <span className="font-semibold text-[#00324D] dark:text-[#7CC4E8]">{pillar.title}:</span>{' '}
                  <span className="text-[#495C56] dark:text-[#A4B9B1]">{pillar.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Stage 2: Centro Audiovisual SENA (Presentación Institucional & Himno del SENA) */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#E6ECE8] dark:border-[#223631]">
          <div>
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">
              Centro Audiovisual · Recursos de Inducción
            </p>
            <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
              Videos de Presentación Institucional e Himno del SENA
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setActiveVideoTab('presentacion');
                  setIsPlayingScenes(false);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeVideoTab === 'presentacion'
                    ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                    : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
                }`}
              >
                Presentación Institucional
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveVideoTab('himno');
                  setIsPlayingScenes(false);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeVideoTab === 'himno'
                    ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                    : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
                }`}
              >
                Video Himno del SENA
              </button>
            </div>

            {workspaceRole === 'instructor' && (
              <button
                type="button"
                onClick={() => setShowVideoConfig((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#00324D] dark:text-[#7CC4E8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showVideoConfig ? 'Cerrar configuración' : 'Configurar enlace YouTube'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Instructor YouTube link configuration drawer */}
        {showVideoConfig && workspaceRole === 'instructor' && (
          <form
            onSubmit={handleSaveVideoUrl}
            className="p-5 bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-xl space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                Enlace de YouTube para: {activeVideoTab === 'presentacion' ? 'Presentación Institucional SENA' : 'Himno del SENA'}
              </p>
              <a
                href="https://www.youtube.com/@SENAComunica"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#267300] dark:text-[#6EE741] hover:underline"
              >
                <span>Buscar en canal @SENAComunica</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Pega aquí la URL de YouTube (ej. https://www.youtube.com/watch?v=...)"
                className="flex-1 px-3.5 py-2 text-xs bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
              <button
                type="submit"
                disabled={savingVideo}
                className="px-4 py-2 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {savingVideo ? 'Guardando...' : 'Guardar enlace'}
              </button>
            </div>
            {videoSaveMessage && (
              <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">{videoSaveMessage}</p>
            )}
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Main 16:9 Stage */}
          <div className="lg:col-span-8 space-y-3">
            {youtubeId && playerMode === 'youtube' ? (
              <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#DDE5E0] dark:border-[#29403A] bg-black">
                <iframe
                  title={currentVideo?.title || 'Video Institucional SENA'}
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  className="w-full h-full"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              /* Built-in Interactive Audiovisual Presentation / Himno Visualizer */
              <div className="aspect-video w-full rounded-xl border border-[#223631] bg-gradient-to-br from-[#00324D] via-[#062B3A] to-[#0B1E17] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <SenaLogo className="w-7 h-7 shrink-0" />
                    <span className="text-xs font-semibold text-[#A3E682]">
                      {activeVideoTab === 'presentacion' ? activeScene.chapter : `Himno del SENA · ${activeHimnoStanza.title}`}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-white/75">
                    {activeVideoTab === 'presentacion'
                      ? `Escena 0${sceneIdx + 1} / 0${INSTITUTIONAL_PRESENTATION_SCENES.length}`
                      : `Parte 0${himnoPlaybackIdx + 1} / 0${himnoStanzas.length}`}
                  </span>
                </div>

                {activeVideoTab === 'presentacion' ? (
                  <div className="space-y-3 max-w-2xl my-auto py-4">
                    <h4 className="text-xl sm:text-2xl font-semibold text-white leading-snug text-balance">
                      {activeScene.title}
                    </h4>
                    <p className="text-sm text-white/85 leading-relaxed">{activeScene.narrative}</p>
                    <p className="text-xs font-mono text-[#A3E682] pt-1">{activeScene.keyFact}</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-w-2xl my-auto py-4">
                    <div className="space-y-1 text-lg sm:text-2xl font-semibold text-white leading-snug">
                      {activeHimnoStanza.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                    <p className="text-xs text-[#A3E682] pt-2">{activeHimnoStanza.sense}</p>
                  </div>
                )}

                {/* Playback Controls Bar */}
                <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeVideoTab === 'presentacion') {
                          setSceneIdx((i) => (i - 1 + INSTITUTIONAL_PRESENTATION_SCENES.length) % INSTITUTIONAL_PRESENTATION_SCENES.length);
                        } else {
                          setHimnoPlaybackIdx((i) => (i - 1 + himnoStanzas.length) % himnoStanzas.length);
                        }
                      }}
                      aria-label="Escena anterior"
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      <SkipBack className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPlayingScenes((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#39A900] hover:bg-[#2E8B00] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {isPlayingScenes ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pausar secuencia</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reproducir secuencia</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (activeVideoTab === 'presentacion') {
                          setSceneIdx((i) => (i + 1) % INSTITUTIONAL_PRESENTATION_SCENES.length);
                        } else {
                          setHimnoPlaybackIdx((i) => (i + 1) % himnoStanzas.length);
                        }
                      }}
                      aria-label="Siguiente escena"
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(activeVideoTab === 'presentacion' ? INSTITUTIONAL_PRESENTATION_SCENES : himnoStanzas).map((item, idx) => {
                      const active = activeVideoTab === 'presentacion' ? idx === sceneIdx : idx === himnoPlaybackIdx;
                      return (
                        <button
                          key={'id' in item ? item.id : item.title}
                          type="button"
                          aria-label={`Ir a parte ${idx + 1}`}
                          onClick={() => {
                            if (activeVideoTab === 'presentacion') setSceneIdx(idx);
                            else setHimnoPlaybackIdx(idx);
                          }}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            active ? 'w-6 bg-[#39A900]' : 'w-2 bg-white/35 hover:bg-white/60'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#546861] dark:text-[#96ACA3]">
              <span className="flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                {youtubeId
                  ? 'Reproduciendo enlace oficial de YouTube configurado por el instructor.'
                  : 'Modo presentación interactiva integrado (el instructor puede vincular un enlace de YouTube en cualquier momento).'}
              </span>
              {youtubeId && (
                <button
                  type="button"
                  onClick={() => setPlayerMode((m) => (m === 'youtube' ? 'interactivo' : 'youtube'))}
                  className="font-semibold text-[#00324D] dark:text-[#7CC4E8] hover:underline cursor-pointer"
                >
                  {playerMode === 'youtube' ? 'Ver guía interactiva' : 'Volver al video YouTube'}
                </button>
              )}
            </div>
          </div>

          {/* Right Companion Panel: Chapters / Anthem Stanzas */}
          <div className="lg:col-span-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#00324D] dark:text-[#7CC4E8]">
                {activeVideoTab === 'presentacion' ? 'Capítulos de la Presentación' : 'Estrofas del Himno del SENA'}
              </p>
              <div className="space-y-2">
                {activeVideoTab === 'presentacion'
                  ? INSTITUTIONAL_PRESENTATION_SCENES.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setSceneIdx(idx);
                          setPlayerMode('interactivo');
                        }}
                        className={`w-full text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                          sceneIdx === idx && playerMode === 'interactivo'
                            ? 'bg-white dark:bg-[#111E1B] border-[#267300] dark:border-[#6EE741] text-[#0F1F1C] dark:text-[#EFF5F2] font-semibold'
                            : 'bg-transparent border-[#DDE5E0] dark:border-[#29403A] text-[#3F524C] dark:text-[#B4C7BF] hover:bg-white/60 dark:hover:bg-[#111E1B]/60'
                        }`}
                      >
                        <p className="text-[11px] font-mono text-[#267300] dark:text-[#6EE741]">{sc.chapter}</p>
                        <p className="mt-0.5 line-clamp-1">{sc.title}</p>
                      </button>
                    ))
                  : himnoStanzas.map((st, idx) => (
                      <button
                        key={st.title}
                        type="button"
                        onClick={() => {
                          setHimnoPlaybackIdx(idx);
                          setPlayerMode('interactivo');
                        }}
                        className={`w-full text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                          himnoPlaybackIdx === idx && playerMode === 'interactivo'
                            ? 'bg-white dark:bg-[#111E1B] border-[#267300] dark:border-[#6EE741] text-[#0F1F1C] dark:text-[#EFF5F2] font-semibold'
                            : 'bg-transparent border-[#DDE5E0] dark:border-[#29403A] text-[#3F524C] dark:text-[#B4C7BF] hover:bg-white/60 dark:hover:bg-[#111E1B]/60'
                        }`}
                      >
                        <p className="font-semibold text-[#00324D] dark:text-[#7CC4E8]">{st.title}</p>
                        <p className="mt-0.5 line-clamp-1">{st.lines[0]}</p>
                      </button>
                    ))}
              </div>
            </div>

            <a
              href="https://www.youtube.com/@SENAComunica"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-3 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] bg-white dark:bg-[#111E1B] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#00324D] dark:text-[#7CC4E8] rounded-lg transition-colors"
            >
              <span>Canal Oficial @SENAComunica</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Symbols Explorer */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E6ECE8] dark:border-[#223631]">
          <div>
            <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-1">Explorador Interactivo · Símbolos</p>
            <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Símbolos e Himno Institucional</h3>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg" role="tablist" aria-label="Símbolos del SENA">
            {SENA_SYMBOLS.map((sym) => {
              const active = sym.id === selectedSymbolId;
              return (
                <button
                  key={sym.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSymbolId(sym.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                      : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
                  }`}
                >
                  {sym.name.replace(' del SENA', '').replace(' Institucional', '')}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <SymbolVisual
              symbolId={activeSymbol.id}
              himnoYoutubeId={
                extractYouTubeId(videos.find((v) => v.id === 'himno')?.youtubeUrl || '') || 'PvwEJWhSjYE'
              }
              historiaYoutubeId={extractYouTubeId(activeSymbol.videoUrl || '') || 'PvwEJWhSjYE'}
            />
            <div className="pt-2">
              <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">{activeSymbol.subtitle}</p>
              <h4 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-2">{activeSymbol.name}</h4>
              <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">{activeSymbol.summary}</p>
            </div>
          </div>

          <div className="lg:col-span-8">
            {activeSymbol.stanzas ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  {activeSymbol.stanzas.map((stanza, idx) => (
                    <button
                      key={stanza.title}
                      type="button"
                      onClick={() => setActiveStanzaIdx(idx)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeStanzaIdx === idx
                          ? 'bg-[#00324D] dark:bg-[#165A7D] text-white border-[#00324D] dark:border-[#165A7D]'
                          : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#2C3E38] dark:text-[#C5D4CD] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                      }`}
                    >
                      {stanza.title}
                    </button>
                  ))}
                </div>
                <div className="bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl p-6">
                  <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-3">
                    {activeSymbol.stanzas[activeStanzaIdx].title} · Letra Oficial
                  </p>
                  <div className="space-y-1.5 text-lg font-medium text-[#0F1F1C] dark:text-[#EFF5F2] mb-5">
                    {activeSymbol.stanzas[activeStanzaIdx].lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-[#E2EAE5] dark:border-[#29403A]">
                    <p className="text-xs font-semibold text-[#267300] dark:text-[#6EE741] mb-1">Sentido formativo para el aprendiz</p>
                    <p className="text-sm text-[#3F524C] dark:text-[#B4C7BF] leading-relaxed">
                      {activeSymbol.stanzas[activeStanzaIdx].sense}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeSymbol.elements.map((el) => (
                  <div
                    key={el.label}
                    className="p-5 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Compass className="w-4 h-4 text-[#267300] dark:text-[#6EE741] shrink-0" aria-hidden="true" />
                        <h5 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">{el.label}</h5>
                      </div>
                      <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">{el.meaning}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Principios y Valores + Etapas de Formación */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-1">Ética en el Ambiente de Formación</p>
            <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Principios y Valores que Guían tu Ficha</h3>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg self-start">
            {(['Todos', 'Principio', 'Valor'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPrincipleFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  principleFilter === tab
                    ? 'bg-white dark:bg-[#111E1B] text-[#0F1F1C] dark:text-[#EFF5F2] shadow-sm'
                    : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
                }`}
              >
                {tab === 'Todos' ? 'Todos' : tab === 'Principio' ? 'Principios' : 'Valores'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrinciples.map((item) => (
            <article key={item.id} className="p-5 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1.5">
                  {item.type} Institucional
                </p>
                <h4 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-2">{item.title}</h4>
                <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] leading-relaxed mb-4">{item.description}</p>
              </div>
              <div className="pt-3 border-t border-[#E2EAE5] dark:border-[#29403A] text-xs text-[#2C3E38] dark:text-[#C5D4CD]">
                <span className="font-semibold text-[#00324D] dark:text-[#7CC4E8]">En la práctica: </span>
                {item.practiceInEnvironment}
              </div>
            </article>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SENA_MISSION_VISION.stages.map((st) => (
              <div key={st.stage} className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg">
                <div className="flex items-center gap-2 mb-1.5">
                  <Layers className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8] shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">{st.stage}</p>
                </div>
                <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">{st.focus}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 bg-[#EEF6F0] dark:bg-[#142D1E] border border-[#CCE2D1] dark:border-[#2A5C3B] rounded-xl">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#267300] dark:text-[#6EE741] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">¿Listo para comprobar tu apropiación?</p>
                <p className="text-xs text-[#3F524C] dark:text-[#B4C7BF]">Presenta la evaluación diagnóstica gamificada y suma puntos para tu ficha.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToEvaluation}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ir a Evaluación</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Checklist summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl text-xs text-[#495C56] dark:text-[#A4B9B1]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#267300] dark:text-[#6EE741] shrink-0" aria-hidden="true" />
          <span>Contenido alineado con la Cátedra de Inducción SENA y el Modelo de Formación Profesional Integral.</span>
        </div>
        <span className="font-mono text-[#00324D] dark:text-[#7CC4E8]">4 Símbolos e Historia · 2 Videos Institucionales · 6 Principios</span>
      </div>
    </section>
  );
}
