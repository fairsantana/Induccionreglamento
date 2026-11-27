import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Copy, Eye, MessageSquare, Radio, RefreshCw, Send, Users } from 'lucide-react';
import { SENSITIZATION_CAPSULES } from '../data/senaData';
import type { LiveRoomState, SensitizationCapsule } from '../types';
import { ResilientImage } from './ResilientImage';
import { SenaLogo } from './SenaLogo';

interface LiveSensitizationModuleProps {
  workspaceRole: 'apprentice' | 'instructor';
  defaultFicha: string;
  defaultApprenticeName?: string;
  instructorToken?: string | null;
}

export function LiveSensitizationModule({
  workspaceRole,
  defaultFicha,
  defaultApprenticeName,
  instructorToken,
}: LiveSensitizationModuleProps) {
  const [roomCode, setRoomCode] = useState('SENA-2026');
  const [participantName, setParticipantName] = useState(
    workspaceRole === 'instructor' ? 'Instructor SENA' : defaultApprenticeName || ''
  );
  const [ficha, setFicha] = useState(defaultFicha || '2904512');
  const [joined, setJoined] = useState(false);
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [roomState, setRoomState] = useState<LiveRoomState | null>(null);
  const [myVote, setMyVote] = useState<string>('');
  const [reflectionText, setReflectionText] = useState('');
  const [reflectionSent, setReflectionSent] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Custom capsule composer for instructor
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customScenario, setCustomScenario] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [customOptA, setCustomOptA] = useState('');
  const [customOptB, setCustomOptB] = useState('');
  const [customArticle, setCustomArticle] = useState('Reglamento del Aprendiz · Art. 8 y 9');
  const [customReflection, setCustomReflection] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const participantIdRef = useRef<string>(
    `user-${Math.random().toString(36).slice(2, 9)}`
  );

  useEffect(() => {
    if (workspaceRole === 'instructor' && !participantName.trim()) {
      setParticipantName('Instructor Líder');
    } else if (workspaceRole === 'apprentice' && defaultApprenticeName && !joined && !participantName.trim()) {
      setParticipantName(defaultApprenticeName);
    }
  }, [workspaceRole, participantName, defaultApprenticeName, joined]);

  useEffect(() => {
    if (!joined && defaultFicha) {
      setFicha(defaultFicha);
    }
  }, [defaultFicha, joined]);

  useEffect(() => {
    if (!joined) return;

    let closedByUser = false;
    let reconnectTimer: number | undefined;

    function connect() {
      setConnectionState('connecting');
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionState('connected');
        ws.send(
          JSON.stringify({
            type: 'room:join',
            payload: {
              roomCode: roomCode.trim() || 'SENA-2026',
              role: workspaceRole,
              token: workspaceRole === 'instructor' ? instructorToken || undefined : undefined,
              name: participantName.trim() || (workspaceRole === 'instructor' ? 'Instructor SENA' : 'Aprendiz'),
              ficha: ficha.trim() || '2904512',
              participantId: participantIdRef.current,
            },
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as { type: string; payload?: LiveRoomState };
          if (parsed.type === 'room:state' && parsed.payload) {
            setRoomState(parsed.payload);
            const existingVote = parsed.payload.votes[participantIdRef.current] ?? '';
            setMyVote(existingVote);
          }
        } catch {
          // Ignore invalid socket frames
        }
      };

      ws.onclose = () => {
        setConnectionState('disconnected');
        if (!closedByUser) {
          reconnectTimer = window.setTimeout(connect, 2000);
        }
      };
    }

    connect();

    return () => {
      closedByUser = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      wsRef.current = null;
    };
  }, [joined, roomCode, workspaceRole, instructorToken, participantName, ficha]);

  function sendSocketEvent(type: string, payload: Record<string, unknown>) {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }

  function handleJoinSubmit(e: FormEvent) {
    e.preventDefault();
    if (!participantName.trim() || !roomCode.trim()) return;
    setJoined(true);
  }

  function handleLaunchCapsule(capsule: SensitizationCapsule) {
    setReflectionText('');
    setReflectionSent(false);
    sendSocketEvent('instructor:launch_capsule', { capsule });
  }

  function handleLaunchCustomCapsule(e: FormEvent) {
    e.preventDefault();
    if (!customTitle.trim() || !customScenario.trim() || !customQuestion.trim() || !customOptA.trim() || !customOptB.trim()) {
      return;
    }
    const custom: SensitizationCapsule = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim(),
      category: 'Sensibilización en Aula',
      scenario: customScenario.trim(),
      question: customQuestion.trim(),
      options: [
        { id: 'opt-a', label: customOptA.trim() },
        { id: 'opt-b', label: customOptB.trim() },
      ],
      correctOptionId: 'opt-b',
      articleReference: customArticle.trim() || 'Reglamento del Aprendiz SENA',
      pedagogicalReflection:
        customReflection.trim() ||
        'Reflexión grupal orientada por el instructor sobre convivencia, ética y compromiso formativo.',
      commitmentPrompt: 'Comparte en una frase tu compromiso frente a esta situación:',
    };
    handleLaunchCapsule(custom);
    setShowCustomForm(false);
    setCustomTitle('');
    setCustomScenario('');
    setCustomQuestion('');
    setCustomOptA('');
    setCustomOptB('');
    setCustomReflection('');
  }

  function handleVote(optionId: string) {
    if (!roomState || roomState.status !== 'voting') return;
    setMyVote(optionId);
    sendSocketEvent('apprentice:vote', { optionId });
  }

  function handleSendReflection(e: FormEvent) {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    sendSocketEvent('apprentice:reflect', { text: reflectionText.trim() });
    setReflectionSent(true);
    setReflectionText('');
  }

  function copyShareLink() {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    });
  }

  const totalVotes = useMemo(() => {
    if (!roomState) return 0;
    return Object.keys(roomState.votes).length;
  }, [roomState]);

  const apprenticeCount = useMemo(() => {
    if (!roomState) return 0;
    return roomState.participants.filter((p) => p.role === 'apprentice').length;
  }, [roomState]);

  if (!joined) {
    return (
      <section aria-labelledby="live-join-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden flex flex-col">
          <div className="h-56 sm:h-64 overflow-hidden">
            <ResilientImage
              src="/src/assets/images/card_sensibilizacion_vivo_1795551742320.jpg"
              alt="Aprendices participando en una sesión de sensibilización en tiempo real"
              className="w-full h-full object-cover"
              fallbackTitle="Sensibilización en Tiempo Real SENA"
            />
          </div>
          <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1.5">
                Sensibilización Sincrónica · WebSockets en Tiempo Real
              </p>
              <h2 id="live-join-heading" className="text-2xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-2 text-balance">
                Debate dilemas reales del ambiente de formación con toda tu ficha conectada
              </h2>
              <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">
                El instructor lanza casos en vivo sobre ética, porte del uniforme, convivencia o seguridad industrial. Cada aprendiz vota y redacta su compromiso desde su dispositivo mientras el consenso del grupo aparece al instante.
              </p>
            </div>
            <p className="text-xs text-[#546861] dark:text-[#96ACA3] pt-3 border-t border-[#E6ECE8] dark:border-[#223631]">
              Sugerencia de prueba: abre esta misma URL en otra pestaña como Aprendiz usando el código{' '}
              <span className="font-mono font-semibold text-[#00324D] dark:text-[#7CC4E8]">SENA-2026</span> para verificar la sincronización inmediata.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleJoinSubmit}
          className="lg:col-span-5 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-5"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6ECE8] dark:border-[#223631]">
              <div className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                  {workspaceRole === 'instructor' ? 'Abrir Sala de Sensibilización' : 'Unirse a Sala en Vivo'}
                </h3>
              </div>
              <SenaLogo className="w-7 h-7 shrink-0" />
            </div>

            <div>
              <label htmlFor="live-room-code" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                Código de Sala
              </label>
              <input
                id="live-room-code"
                type="text"
                required
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="SENA-2026"
                className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
            </div>

            <div>
              <label htmlFor="live-name" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                {workspaceRole === 'instructor' ? 'Nombre del Instructor' : 'Nombre del Aprendiz'}
              </label>
              <input
                id="live-name"
                type="text"
                required
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder={workspaceRole === 'instructor' ? 'Ej. Carlos Méndez' : 'Ej. Sebastián Gómez'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
            </div>

            <div>
              <label htmlFor="live-ficha" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                Número de Ficha
              </label>
              <input
                id="live-ficha"
                type="text"
                required
                value={ficha}
                onChange={(e) => setFicha(e.target.value)}
                placeholder="2904512"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {workspaceRole === 'instructor' ? 'Conectar Consola de Sala' : 'Ingresar a la Sala en Vivo'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="sala-activa-heading" className="space-y-6">
      {/* Real-time Room Telemetry Bar */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <SenaLogo className="w-6 h-6 shrink-0" />
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                connectionState === 'connected' ? 'bg-[#39A900]' : 'bg-[#D97706]'
              }`}
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
              {connectionState === 'connected' ? 'En vivo' : 'Reconectando'}
            </span>
          </div>
          <span className="text-[#CBD5CE] dark:text-[#29403A]" aria-hidden="true">|</span>
          <h2 id="sala-activa-heading" className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
            Sala <span className="font-mono text-[#00324D] dark:text-[#7CC4E8]">{roomState?.roomCode || roomCode}</span> · Ficha{' '}
            <span className="font-mono">{roomState?.ficha || ficha}</span>
          </h2>
          <span className="text-xs text-[#546861] dark:text-[#96ACA3] font-mono tabular-nums flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
            {roomState?.participants.length ?? 0} conectados ({apprenticeCount} aprendices)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] rounded-lg text-[#2C3E38] dark:text-[#C5D4CD] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copiedCode ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
          <button
            type="button"
            onClick={() => setJoined(false)}
            className="px-3 py-1.5 text-xs font-medium text-[#546861] dark:text-[#96ACA3] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] cursor-pointer"
          >
            Salir de sala
          </button>
        </div>
      </div>

      {workspaceRole === 'instructor' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Instructor Left Column: Capsule Bank & Custom Prompt */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Cápsulas de Sensibilización</h3>
                <button
                  type="button"
                  onClick={() => setShowCustomForm((v) => !v)}
                  className="text-xs font-semibold text-[#267300] dark:text-[#6EE741] hover:underline cursor-pointer"
                >
                  {showCustomForm ? 'Ver banco SENA' : '+ Crear dilema rápido'}
                </button>
              </div>

              {showCustomForm ? (
                <form onSubmit={handleLaunchCustomCapsule} className="space-y-3 pt-1">
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Título del dilema"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={customScenario}
                    onChange={(e) => setCustomScenario(e.target.value)}
                    placeholder="Describe brevemente la situación observada en el ambiente..."
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <input
                    type="text"
                    required
                    value={customQuestion}
                    onChange={(e) => setCustomQuestion(e.target.value)}
                    placeholder="Pregunta orientadora para la ficha"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <input
                    type="text"
                    required
                    value={customOptA}
                    onChange={(e) => setCustomOptA(e.target.value)}
                    placeholder="Opción A (conducta inadecuada / común)"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <input
                    type="text"
                    required
                    value={customOptB}
                    onChange={(e) => setCustomOptB(e.target.value)}
                    placeholder="Opción B (respuesta alineada al Reglamento)"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <input
                    type="text"
                    value={customArticle}
                    onChange={(e) => setCustomArticle(e.target.value)}
                    placeholder="Artículo o principio de referencia"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <textarea
                    rows={2}
                    value={customReflection}
                    onChange={(e) => setCustomReflection(e.target.value)}
                    placeholder="Reflexión pedagógica al revelar respuesta"
                    className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-semibold bg-[#267300] dark:bg-[#2F8A00] text-white rounded-lg cursor-pointer"
                  >
                    Lanzar Dilema Personalizado
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  {SENSITIZATION_CAPSULES.map((cap) => {
                    const isActive = roomState?.activeCapsule?.id === cap.id;
                    return (
                      <div
                        key={cap.id}
                        className={`p-4 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                            : 'bg-[#F8FAF9] dark:bg-[#162622] border-[#E2EAE5] dark:border-[#29403A]'
                        }`}
                      >
                        <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">{cap.category}</p>
                        <h4 className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-1.5">{cap.title}</h4>
                        <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] line-clamp-2 mb-3">{cap.scenario}</p>
                        <button
                          type="button"
                          onClick={() => handleLaunchCapsule(cap)}
                          className="px-3.5 py-1.5 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] hover:bg-[#002338] dark:hover:bg-[#1B6E99] text-white rounded-md transition-colors cursor-pointer"
                        >
                          {isActive ? 'Relanzar en Sala' : 'Lanzar a la Sala'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Connected Roster */}
            <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Participantes en Sala</h3>
              {roomState && roomState.participants.length > 0 ? (
                <ul className="divide-y divide-[#EEF2EF] dark:divide-[#223631] max-h-48 overflow-y-auto">
                  {roomState.participants.map((p) => (
                    <li key={p.id} className="py-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{p.name}</span>
                      <span className="text-[#546861] dark:text-[#96ACA3]">
                        {p.role === 'instructor' ? 'Instructor' : `Aprendiz · ${p.ficha || ficha}`}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#546861] dark:text-[#96ACA3]">Esperando aprendices conectados...</p>
              )}
            </div>
          </div>

          {/* Instructor Right Column: Live Stage + Real-time Consensus & Reflections */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-6">
              {roomState?.activeCapsule ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6ECE8] dark:border-[#223631]">
                    <div>
                      <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">
                        {roomState.activeCapsule.category} ·{' '}
                        {roomState.status === 'voting' ? 'Votación abierta' : 'Análisis revelado en pantalla'}
                      </p>
                      <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                        {roomState.activeCapsule.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {roomState.status === 'voting' ? (
                        <button
                          type="button"
                          onClick={() => sendSocketEvent('instructor:reveal_answer', {})}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Revelar Artículo y Reflexión</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => sendSocketEvent('instructor:reset_round', {})}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#0F1F1C] dark:text-[#EFF5F2] rounded-lg transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cerrar Ronda</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl space-y-2">
                    <p className="text-sm text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">{roomState.activeCapsule.scenario}</p>
                    <p className="text-sm font-semibold text-[#00324D] dark:text-[#7CC4E8]">{roomState.activeCapsule.question}</p>
                  </div>

                  {/* Live Vote Distribution */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#546861] dark:text-[#96ACA3]">
                      <span className="font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Respuestas en tiempo real</span>
                      <span className="font-mono tabular-nums">{totalVotes} votos registrados</span>
                    </div>

                    {roomState.activeCapsule.options.map((opt) => {
                      const count = roomState.voteCounts[opt.id] ?? 0;
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                      const isCorrect = opt.id === roomState.activeCapsule?.correctOptionId;
                      return (
                        <div key={opt.id} className="p-3.5 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg space-y-2">
                          <div className="flex items-center justify-between gap-4 text-xs">
                            <span className="font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">
                              {opt.label}{' '}
                              {roomState.status === 'revealed' && isCorrect && (
                                <span className="text-[#267300] dark:text-[#6EE741] font-semibold">· Criterio esperado</span>
                              )}
                            </span>
                            <span className="font-mono font-semibold tabular-nums text-[#00324D] dark:text-[#7CC4E8] shrink-0">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 bg-[#E2EAE5] dark:bg-[#223631] rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                roomState.status === 'revealed' && isCorrect
                                  ? 'bg-[#39A900] dark:bg-[#4ADE80]'
                                  : 'bg-[#00324D] dark:bg-[#38BDF8]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {roomState.status === 'revealed' && (
                    <div className="p-5 bg-[#EEF6F0] dark:bg-[#142D1E] border border-[#B6D9BE] dark:border-[#2A5C3B] rounded-xl space-y-1.5">
                      <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8]">{roomState.activeCapsule.articleReference}</p>
                      <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Sensibilización Pedagógica</p>
                      <p className="text-sm text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">
                        {roomState.activeCapsule.pedagogicalReflection}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-12 text-center space-y-2">
                  <p className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Sala lista para iniciar sensibilización</p>
                  <p className="text-sm text-[#546861] dark:text-[#96ACA3] max-w-md mx-auto">
                    Selecciona una cápsula del banco izquierdo o crea un dilema rápido para proyectarlo al instante en los dispositivos de tus aprendices.
                  </p>
                </div>
              )}
            </div>

            {/* Live Apprentice Reflections Wall */}
            <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Muro de Compromisos en Vivo</h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#546861] dark:text-[#96ACA3]">
                  {roomState?.reflections.length ?? 0} aportes
                </span>
              </div>

              {roomState && roomState.reflections.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {roomState.reflections.map((ref) => (
                    <div key={ref.id} className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg space-y-1.5">
                      <p className="text-xs font-semibold text-[#00324D] dark:text-[#7CC4E8]">{ref.participantName}</p>
                      <p className="text-sm text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">{ref.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#546861] dark:text-[#96ACA3]">
                  Los compromisos breves que envíen los aprendices aparecerán aquí en tiempo real.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Apprentice Live View */
        <div className="max-w-3xl mx-auto bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
          {!roomState?.activeCapsule ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">Conectado como {participantName}</p>
              <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                Esperando que el instructor lance la siguiente cápsula
              </h3>
              <p className="text-sm text-[#546861] dark:text-[#96ACA3] max-w-md mx-auto">
                Cuando tu instructor active un caso de sensibilización en la sala <span className="font-mono font-semibold text-[#00324D] dark:text-[#7CC4E8]">{roomCode}</span>, aparecerá aquí automáticamente.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2 pb-4 border-b border-[#E6ECE8] dark:border-[#223631]">
                <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">
                  {roomState.activeCapsule.category} ·{' '}
                  {roomState.status === 'voting' ? 'Participación abierta' : 'Cierre y análisis'}
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                  {roomState.activeCapsule.title}
                </h3>
              </div>

              <div className="p-5 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl space-y-3">
                <p className="text-sm sm:text-base text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">
                  {roomState.activeCapsule.scenario}
                </p>
                <p className="text-sm font-semibold text-[#00324D] dark:text-[#7CC4E8]">
                  {roomState.activeCapsule.question}
                </p>
              </div>

              <div className="space-y-3">
                {roomState.activeCapsule.options.map((opt) => {
                  const isChosen = myVote === opt.id;
                  const count = roomState.voteCounts[opt.id] ?? 0;
                  const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                  const isCorrect = opt.id === roomState.activeCapsule?.correctOptionId;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={roomState.status !== 'voting'}
                      onClick={() => handleVote(opt.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors space-y-2 ${
                        isChosen
                          ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                          : 'bg-[#F8FAF9] dark:bg-[#162622] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                      } ${roomState.status === 'voting' ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-sm font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{opt.label}</span>
                        {roomState.status === 'revealed' && (
                          <span className="text-xs font-mono font-semibold tabular-nums text-[#00324D] dark:text-[#7CC4E8] shrink-0">
                            {pct}%
                          </span>
                        )}
                      </div>
                      {roomState.status === 'revealed' && (
                        <div className="space-y-1">
                          <div className="h-1.5 bg-[#E2EAE5] dark:bg-[#223631] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${isCorrect ? 'bg-[#39A900] dark:bg-[#4ADE80]' : 'bg-[#64748B]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          {isCorrect && (
                            <p className="text-xs font-semibold text-[#267300] dark:text-[#6EE741] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Criterio alineado al Reglamento SENA
                            </p>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {roomState.status === 'revealed' && (
                <div className="p-5 bg-[#EEF6F0] dark:bg-[#142D1E] border border-[#B6D9BE] dark:border-[#2A5C3B] rounded-xl space-y-2">
                  <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8]">{roomState.activeCapsule.articleReference}</p>
                  <p className="text-sm text-[#0F1F1C] dark:text-[#EFF5F2] leading-relaxed">
                    {roomState.activeCapsule.pedagogicalReflection}
                  </p>
                </div>
              )}

              {/* Commitment / Reflection form */}
              <form onSubmit={handleSendReflection} className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] space-y-3">
                <label htmlFor="apprentice-reflection" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD]">
                  {roomState.activeCapsule.commitmentPrompt}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="apprentice-reflection"
                    type="text"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Escribe tu aporte para compartir con el instructor..."
                    className="flex-1 px-3.5 py-2.5 text-sm bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                  />
                  <button
                    type="submit"
                    disabled={!reflectionText.trim()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] hover:bg-[#002338] dark:hover:bg-[#1B6E99] disabled:bg-[#CBD5CE] dark:disabled:bg-[#223631] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{reflectionSent ? 'Actualizar Aporte' : 'Enviar Compromiso'}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
