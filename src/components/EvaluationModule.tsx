import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileCheck2,
  Flame,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import { EVALUATION_QUESTIONS, SENA_BADGES } from '../data/senaData';
import type {
  ApprenticeSession,
  CompetencyBreakdown,
  EvaluationAnswerRecord,
  EvaluationSubmission,
  FichaGroup,
  SenaBadgeId,
} from '../types';
import { buildCertificateCode, downloadApprovalCertificatePdf } from '../utils/certificatePdf';
import { SenaLogo } from './SenaLogo';

interface EvaluationModuleProps {
  defaultFicha: string;
  fichas: FichaGroup[];
  apprenticeSession: ApprenticeSession | null;
  onRegisterSession: (session: ApprenticeSession) => void;
  onSubmitted?: (submission: EvaluationSubmission) => void;
  onGoToLive?: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function computeBadges(breakdown: CompetencyBreakdown, maxStreak: number): SenaBadgeId[] {
  const badges: SenaBadgeId[] = [];
  if (breakdown.identidad >= 75) badges.push('identidad_sena');
  if (breakdown.reglamento_derechos >= 75) badges.push('guardian_reglamento');
  if (breakdown.faltas_proceso >= 75) badges.push('debido_proceso');
  if (maxStreak >= 4) badges.push('racha_imparable');
  return badges;
}

export function EvaluationModule({
  defaultFicha,
  fichas,
  apprenticeSession,
  onRegisterSession,
  onSubmitted,
  onGoToLive,
}: EvaluationModuleProps) {
  const [apprenticeName, setApprenticeName] = useState(apprenticeSession?.apprenticeName || '');
  const [documentId, setDocumentId] = useState(apprenticeSession?.documentId || '');
  const [ficha, setFicha] = useState(apprenticeSession?.ficha || defaultFicha || '2904512');
  const [started, setStarted] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [confirmedQuestions, setConfirmedQuestions] = useState<Record<string, boolean>>({});
  const [points, setPoints] = useState(0);
  const [timeBonusPoints, setTimeBonusPoints] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(30);
  const [timedChallenge, setTimedChallenge] = useState(true);
  const [lastFeedbackBanner, setLastFeedbackBanner] = useState<{
    correct: boolean;
    earned: number;
    message: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationSubmission | null>(null);
  const [leaderboard, setLeaderboard] = useState<EvaluationSubmission[]>([]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  // Keep local form synced with global apprentice session
  useEffect(() => {
    if (apprenticeSession) {
      setApprenticeName(apprenticeSession.apprenticeName);
      setDocumentId(apprenticeSession.documentId);
      setFicha(apprenticeSession.ficha);
    }
  }, [apprenticeSession]);

  // Global timer while challenge is running
  useEffect(() => {
    if (!started || result) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setQuestionSecondsLeft((q) => (q > 0 ? q - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, result]);

  const totalQuestions = EVALUATION_QUESTIONS.length;
  const confirmedCount = Object.keys(confirmedQuestions).length;
  const currentQuestion = EVALUATION_QUESTIONS[currentIdx];
  const isCurrentConfirmed = Boolean(confirmedQuestions[currentQuestion.id]);
  const currentSelectedIdx = selectedAnswers[currentQuestion.id];

  async function fetchFichaLeaderboard(targetFicha: string) {
    try {
      const res = await fetch(`/api/evaluations?ficha=${encodeURIComponent(targetFicha)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { leaderboard?: EvaluationSubmission[] };
      if (data.leaderboard) setLeaderboard(data.leaderboard);
    } catch {
      // ignore
    }
  }

  async function handleStart(e: FormEvent) {
    e.preventDefault();
    if (!apprenticeName.trim() || !documentId.trim() || !ficha.trim()) return;
    setSubmitError(null);

    try {
      const res = await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apprenticeName: apprenticeName.trim(),
          documentId: documentId.trim(),
          ficha: ficha.trim(),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'No fue posible registrar el ingreso a la ficha.');
      }
      onRegisterSession({
        apprenticeName: apprenticeName.trim(),
        documentType: apprenticeSession?.documentType,
        documentId: documentId.trim(),
        contactEmail: apprenticeSession?.contactEmail,
        ficha: ficha.trim(),
        checkedInAt: new Date().toISOString(),
      });
      setStarted(true);
      setQuestionSecondsLeft(30);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error al validar la ficha.');
    }
  }

  function handleSelectOption(questionId: string, optionIdx: number) {
    if (confirmedQuestions[questionId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  }

  function handleConfirmCurrentAnswer() {
    if (currentSelectedIdx === undefined || isCurrentConfirmed) return;
    const isCorrect = currentSelectedIdx === currentQuestion.correctIndex;
    setConfirmedQuestions((prev) => ({ ...prev, [currentQuestion.id]: true }));

    if (isCorrect) {
      const nextStreak = currentStreak + 1;
      const streakBonus = (nextStreak - 1) * 25;
      const speedBonus = timedChallenge ? Math.min(50, Math.round((questionSecondsLeft / 30) * 50)) : 0;
      const earned = 100 + streakBonus + speedBonus;

      setCurrentStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setPoints((p) => p + earned);
      setTimeBonusPoints((tb) => tb + speedBonus);
      setLastFeedbackBanner({
        correct: true,
        earned,
        message: `¡Excelente! +${earned} pts${nextStreak > 1 ? ` · Racha ×${nextStreak}` : ''}`,
      });
    } else {
      setCurrentStreak(0);
      setLastFeedbackBanner({
        correct: false,
        earned: 0,
        message: `Por reforzar · ${currentQuestion.articleRef}`,
      });
    }
  }

  function handleNextQuestion() {
    setLastFeedbackBanner(null);
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((i) => i + 1);
      setQuestionSecondsLeft(30);
    }
  }

  async function handleSubmitEvaluation() {
    if (confirmedCount < totalQuestions || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    const records: EvaluationAnswerRecord[] = EVALUATION_QUESTIONS.map((q) => {
      const selectedIndex = selectedAnswers[q.id] ?? -1;
      return {
        questionId: q.id,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect: selectedIndex === q.correctIndex,
        competency: q.competency,
      };
    });

    const calcComp = (comp: 'identidad' | 'reglamento_derechos' | 'faltas_proceso') => {
      const subset = records.filter((r) => r.competency === comp);
      const ok = subset.filter((r) => r.isCorrect).length;
      return subset.length > 0 ? Math.round((ok / subset.length) * 100) : 0;
    };

    const competencyBreakdown: CompetencyBreakdown = {
      identidad: calcComp('identidad'),
      reglamento_derechos: calcComp('reglamento_derechos'),
      faltas_proceso: calcComp('faltas_proceso'),
    };

    const correctCount = records.filter((r) => r.isCorrect).length;
    const totalScore = Math.round((correctCount / totalQuestions) * 100);
    const badges = computeBadges(competencyBreakdown, maxStreak);

    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apprenticeName: apprenticeName.trim(),
          documentType: apprenticeSession?.documentType,
          documentId: documentId.trim(),
          ficha: ficha.trim(),
          totalScore,
          correctCount,
          totalQuestions,
          competencyBreakdown,
          answers: records,
          gamifiedPoints: points,
          maxStreak,
          timeBonusPoints,
          elapsedSeconds,
          badges,
        }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'No se pudo registrar la evaluación.');
      }
      const saved = (await res.json()) as EvaluationSubmission;
      setResult(saved);
      await fetchFichaLeaderboard(saved.ficha);
      onSubmitted?.(saved);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error de conexión al guardar resultado.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetake() {
    setSelectedAnswers({});
    setConfirmedQuestions({});
    setCurrentIdx(0);
    setPoints(0);
    setTimeBonusPoints(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setElapsedSeconds(0);
    setQuestionSecondsLeft(30);
    setLastFeedbackBanner(null);
    setResult(null);
    setSubmitError(null);
    setPdfFeedback(null);
  }

  async function handleDownloadCertificate(submission: EvaluationSubmission) {
    if (!submission.passed || downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfFeedback(null);
    try {
      const fichaInfo = fichas.find((f) => f.code === submission.ficha);
      const fileName = await downloadApprovalCertificatePdf({
        submission,
        fichaInfo,
        documentType: submission.documentType || apprenticeSession?.documentType,
      });
      setPdfFeedback(`Certificado descargado: ${fileName}`);
    } catch {
      setPdfFeedback('No se pudo generar el PDF. Intenta nuevamente.');
    } finally {
      setDownloadingPdf(false);
    }
  }

  if (result) {
    const fichaInfo = fichas.find((f) => f.code === result.ficha);
    const certCode = buildCertificateCode(result);
    const resolvedDocType = result.documentType || apprenticeSession?.documentType;
    const issueDateLabel = new Date(result.submittedAt).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const competencyEntries = [
      { label: 'Identidad y Cultura SENA', value: result.competencyBreakdown.identidad },
      { label: 'Derechos, Deberes y Prohibiciones', value: result.competencyBreakdown.reglamento_derechos },
      { label: 'Faltas y Debido Proceso', value: result.competencyBreakdown.faltas_proceso },
    ];

    return (
      <section aria-labelledby="resultado-eval-heading" className="space-y-8">
        {/* Gamified Result Summary */}
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-[#E6ECE8] dark:border-[#223631]">
            <div className="flex items-start gap-3.5">
              <SenaLogo className="w-10 h-10 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-[#546861] dark:text-[#96ACA3] mb-1">
                  Ficha {result.ficha} · Documento {result.documentId} · {result.apprenticeName}
                </p>
                <h2 id="resultado-eval-heading" className="text-2xl sm:text-3xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                  Resultado Diagnóstico y Logros SENA
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-[#546861] dark:text-[#96ACA3]">Precisión</p>
                <p className="text-3xl font-semibold font-mono tabular-nums text-[#0F1F1C] dark:text-[#EFF5F2]">
                  {result.totalScore}%
                </p>
              </div>
              <div
                className={`px-4 py-2 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
                  result.passed
                    ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#B6D9BE] dark:border-[#2A5C3B] text-[#1E5B00] dark:text-[#96EE75]'
                    : 'bg-[#FEF6EE] dark:bg-[#2E1E12] border-[#F0D3B8] dark:border-[#6B4223] text-[#9A3412] dark:text-[#FDBA74]'
                }`}
              >
                {result.passed ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{result.passed ? 'Apropiación Satisfactoria' : 'Requiere Refuerzo'}</span>
              </div>
            </div>
          </div>

          {/* Gamification Score Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-[#546861] dark:text-[#96ACA3] mb-1">
                <Trophy className="w-3.5 h-3.5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                <span>Puntos Totales</span>
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#00324D] dark:text-[#7CC4E8]">
                {result.gamifiedPoints} pts
              </p>
            </div>
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-[#546861] dark:text-[#96ACA3] mb-1">
                <Flame className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
                <span>Racha Máxima</span>
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#0F1F1C] dark:text-[#EFF5F2]">
                ×{result.maxStreak}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-[#546861] dark:text-[#96ACA3] mb-1">
                <Zap className="w-3.5 h-3.5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                <span>Bono Velocidad</span>
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#267300] dark:text-[#6EE741]">
                +{result.timeBonusPoints}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl">
              <div className="flex items-center gap-1.5 text-xs text-[#546861] dark:text-[#96ACA3] mb-1">
                <Clock className="w-3.5 h-3.5 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                <span>Tiempo Total</span>
              </div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#0F1F1C] dark:text-[#EFF5F2]">
                {formatDuration(result.elapsedSeconds)}
              </p>
            </div>
          </div>

          {/* Competency Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {competencyEntries.map((comp) => (
              <div key={comp.label} className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">{comp.label}</span>
                  <span className="text-sm font-mono font-semibold tabular-nums text-[#00324D] dark:text-[#7CC4E8]">
                    {comp.value}%
                  </span>
                </div>
                <div className="h-2 bg-[#E2EAE5] dark:bg-[#223631] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${comp.value >= 70 ? 'bg-[#39A900] dark:bg-[#4ADE80]' : 'bg-[#D97706]'}`}
                    style={{ width: `${comp.value}%` }}
                  />
                </div>
                <p className="text-xs text-[#546861] dark:text-[#96ACA3]">
                  {comp.value >= 70 ? 'Nivel consolidado' : 'Prioridad para refuerzo en sala'}
                </p>
              </div>
            ))}
          </div>

          {/* Unlocked SENA Badges */}
          <div className="space-y-3 pt-2">
            <p className="text-xs font-semibold text-[#00324D] dark:text-[#7CC4E8]">
              Insignias de Apropiación ({result.badges.length} de {SENA_BADGES.length} desbloqueadas)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {SENA_BADGES.map((badge) => {
                const unlocked = result.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      unlocked
                        ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                        : 'bg-[#F8FAF9] dark:bg-[#162622] border-[#E2EAE5] dark:border-[#29403A] opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <Award
                        className={`w-4 h-4 shrink-0 ${
                          unlocked ? 'text-[#267300] dark:text-[#6EE741]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-mono font-semibold text-[#546861] dark:text-[#96ACA3]">
                        {unlocked ? 'Obtenida' : 'Pendiente'}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">{badge.title}</p>
                    <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">{badge.criteria}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#495C56] dark:text-[#A4B9B1]">
              Tu resultado y puntaje gamificado quedaron registrados en la ficha{' '}
              <span className="font-mono font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">{result.ficha}</span>.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {result.passed && (
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={() => handleDownloadCertificate(result)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] disabled:opacity-60 text-white rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{downloadingPdf ? 'Generando PDF...' : 'Descargar Certificado PDF'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#0F1F1C] dark:text-[#EFF5F2] rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nuevo Reto</span>
              </button>
              {onGoToLive && (
                <button
                  type="button"
                  onClick={onGoToLive}
                  className="px-4 py-2 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] hover:bg-[#002338] dark:hover:bg-[#1B6E99] text-white rounded-lg transition-colors cursor-pointer"
                >
                  Ir a Sala en Vivo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Certificate of Approval Card (or minimum score notice) */}
        {result.passed ? (
          <div className="bg-white dark:bg-[#111E1B] border-2 border-[#267300] dark:border-[#4ADE80] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#EEF6F0] dark:bg-[#142D1E] border border-[#B6D9BE] dark:border-[#2A5C3B] flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-6 h-6 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#267300] dark:text-[#6EE741]">
                    Certificado de Aprobación Emitido · Formato PDF Oficial
                  </p>
                  <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                    {result.apprenticeName}
                  </h3>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1]">
                    {resolvedDocType ? `${resolvedDocType} ` : 'Documento '}
                    <span className="font-mono font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                      {result.documentId}
                    </span>{' '}
                    · Ficha <span className="font-mono font-semibold">{result.ficha}</span>
                    {fichaInfo?.programName ? ` · ${fichaInfo.programName}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={downloadingPdf}
                onClick={() => handleDownloadCertificate(result)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] disabled:opacity-60 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{downloadingPdf ? 'Generando PDF...' : 'Descargar Certificado en PDF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E6ECE8] dark:border-[#223631] text-xs">
              <div>
                <p className="text-[#546861] dark:text-[#96ACA3]">Resultado acreditado</p>
                <p className="font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mt-0.5">
                  {result.totalScore}% ({result.correctCount}/{result.totalQuestions} aciertos) · {result.gamifiedPoints} pts
                </p>
              </div>
              <div>
                <p className="text-[#546861] dark:text-[#96ACA3]">Fecha de emisión</p>
                <p className="font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mt-0.5">{issueDateLabel}</p>
              </div>
              <div>
                <p className="text-[#546861] dark:text-[#96ACA3]">Código de verificación</p>
                <p className="font-mono font-semibold text-[#267300] dark:text-[#6EE741] mt-0.5">{certCode}</p>
              </div>
            </div>

            {pdfFeedback && (
              <p className="text-xs font-medium text-[#1E5B00] dark:text-[#96EE75]">{pdfFeedback}</p>
            )}
          </div>
        ) : (
          <div className="bg-[#FEF6EE] dark:bg-[#2E1E12] border border-[#F0D3B8] dark:border-[#6B4223] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#9A3412] dark:text-[#FDBA74]">
                Certificado de Aprobación pendiente (mínimo 70% requerido)
              </p>
              <p className="text-xs text-[#7C2D12] dark:text-[#FED7AA]">
                Obtuviste {result.totalScore}%. Revisa la retroalimentación del Acuerdo 0009 de 2024 e intenta un nuevo reto para desbloquear tu certificado descargable en PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#9A3412] hover:bg-[#7C2D12] text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reintentar Reto</span>
            </button>
          </div>
        )}

        {/* Ficha Leaderboard */}
        {leaderboard.length > 0 && (
          <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                  Tabla de Posiciones · Ficha {result.ficha}
                </h3>
              </div>
              <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">
                Top {Math.min(10, leaderboard.length)} aprendices
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EAE5] dark:border-[#223631] text-xs font-semibold text-[#546861] dark:text-[#96ACA3]">
                    <th className="py-2 pr-3">Pos.</th>
                    <th className="py-2 px-3">Aprendiz</th>
                    <th className="py-2 px-3 text-right">Puntos</th>
                    <th className="py-2 px-3 text-right">Precisión</th>
                    <th className="py-2 px-3 text-right">Racha</th>
                    <th className="py-2 pl-3 text-right">Tiempo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EF] dark:divide-[#223631] text-xs">
                  {leaderboard.slice(0, 10).map((entry, idx) => {
                    const isSelf = entry.documentId.toLowerCase() === result.documentId.toLowerCase();
                    return (
                      <tr
                        key={entry.id}
                        className={`h-10 ${
                          isSelf ? 'bg-[#EEF6F0] dark:bg-[#142D1E] font-semibold' : ''
                        }`}
                      >
                        <td className="py-2 pr-3 font-mono tabular-nums text-[#00324D] dark:text-[#7CC4E8]">
                          #{idx + 1}
                        </td>
                        <td className="py-2 px-3 text-[#0F1F1C] dark:text-[#EFF5F2]">
                          {entry.apprenticeName} {isSelf ? '(Tú)' : ''}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#267300] dark:text-[#6EE741]">
                          {entry.gamifiedPoints} pts
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-[#0F1F1C] dark:text-[#EFF5F2]">
                          {entry.totalScore}%
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">
                          ×{entry.maxStreak}
                        </td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">
                          {formatDuration(entry.elapsedSeconds)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Question-by-question feedback */}
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
            Retroalimentación Detallada ({result.correctCount} de {result.totalQuestions} aciertos)
          </h3>
          <div className="divide-y divide-[#E6ECE8] dark:divide-[#223631]">
            {EVALUATION_QUESTIONS.map((q, idx) => {
              const rec = result.answers.find((a) => a.questionId === q.id);
              const ok = rec?.isCorrect ?? false;
              return (
                <div key={q.id} className="py-4 first:pt-2 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#546861] dark:text-[#96ACA3]">
                      Pregunta {idx + 1} · {q.competencyLabel} · {q.articleRef}
                    </span>
                    <span
                      className={`text-xs font-semibold flex items-center gap-1 ${
                        ok ? 'text-[#267300] dark:text-[#6EE741]' : 'text-[#B45309] dark:text-[#FBBF24]'
                      }`}
                    >
                      {ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {ok ? 'Correcta' : 'Por reforzar'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{q.prompt}</p>
                  {!ok && rec && (
                    <p className="text-xs text-[#9A3412] dark:text-[#FDBA74]">
                      Tu respuesta: {q.options[rec.selectedIndex] ?? 'Sin respuesta'}
                    </p>
                  )}
                  <p className="text-xs text-[#1E5B00] dark:text-[#96EE75]">
                    Respuesta esperada: <span className="font-semibold">{q.options[q.correctIndex]}</span>
                  </p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1]">{q.feedback}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (!started) {
    const activeFichas = fichas.filter((f) => f.status === 'Activa');
    return (
      <section aria-labelledby="eval-intro-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1.5">
              Evaluación Diagnóstica Gamificada
            </p>
            <h2 id="eval-intro-heading" className="text-2xl sm:text-3xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight mb-3 text-balance">
              Mide tu apropiación, acumula rachas y desbloquea insignias SENA
            </h2>
            <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">
              Esta evaluación consta de 12 retos sobre Identidad SENA, Derechos y Deberes, y Debido Proceso. Cada acierto consecutivo aumenta tu multiplicador de racha y registra tu posición en la ficha para orientar la sensibilización del instructor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg">
              <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8] mb-1">+100 pts Base</p>
              <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Rachas ×25 pts</p>
              <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1">Suma puntos por aciertos seguidos</p>
            </div>
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg">
              <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8] mb-1">Hasta +50 pts</p>
              <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Bono de Rapidez</p>
              <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1">Ventana de 30 s por pregunta</p>
            </div>
            <div className="p-4 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg">
              <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8] mb-1">4 Insignias</p>
              <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Podio por Ficha</p>
              <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1">Ranking actualizado al instante</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleStart}
          className="lg:col-span-5 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6ECE8] dark:border-[#223631]">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Registro del Aprendiz</h3>
            </div>
            <SenaLogo className="w-7 h-7 shrink-0" />
          </div>

          <div>
            <label htmlFor="eval-name" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
              Nombre completo
            </label>
            <input
              id="eval-name"
              type="text"
              required
              value={apprenticeName}
              onChange={(e) => setApprenticeName(e.target.value)}
              placeholder="Ej. Camila Andrea Rojas"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="eval-doc" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                Número de documento
              </label>
              <input
                id="eval-doc"
                type="text"
                required
                value={documentId}
                onChange={(e) => setDocumentId(e.target.value)}
                placeholder="Ej. 1024589312"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
            </div>
            <div>
              <label htmlFor="eval-ficha" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                Número de Ficha
              </label>
              {activeFichas.length > 0 ? (
                <select
                  id="eval-ficha"
                  value={activeFichas.some((f) => f.code === ficha) ? ficha : activeFichas[0].code}
                  onChange={(e) => setFicha(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                >
                  {activeFichas.map((f) => (
                    <option key={f.id} value={f.code}>
                      {f.code} · {f.programName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="eval-ficha"
                  type="text"
                  required
                  value={ficha}
                  onChange={(e) => setFicha(e.target.value)}
                  placeholder="Ej. 2904512"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
                />
              )}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#3F524C] dark:text-[#B4C7BF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={timedChallenge}
              onChange={(e) => setTimedChallenge(e.target.checked)}
              className="rounded border-[#DDE5E0] text-[#267300] focus:ring-[#267300]"
            />
            <span>Activar bonificación por rapidez (30 s por pregunta)</span>
          </label>

          {submitError && (
            <div role="alert" className="p-3 bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#6B272D] rounded-lg text-xs text-[#991B1B] dark:text-[#FCA5A5]">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Iniciar Reto Diagnóstico
          </button>
        </form>
      </section>
    );
  }

  return (
    <section aria-labelledby="eval-active-heading" className="space-y-6">
      {/* Gamified Live HUD */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#546861] dark:text-[#96ACA3]">
              {apprenticeName} · Ficha <span className="font-mono">{ficha}</span>
            </p>
            <h2 id="eval-active-heading" className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
              Reto {currentIdx + 1} de {totalQuestions}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-1.5 text-[#00324D] dark:text-[#7CC4E8] font-semibold">
              <Trophy className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
              <span>{points} pts</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#D97706] dark:text-[#FBBF24] font-semibold">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Racha ×{currentStreak}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#495C56] dark:text-[#A4B9B1]">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>{formatDuration(elapsedSeconds)}</span>
            </div>
            {timedChallenge && (
              <span
                className={`font-semibold ${
                  questionSecondsLeft > 10 ? 'text-[#267300] dark:text-[#6EE741]' : 'text-[#B45309] dark:text-[#FBBF24]'
                }`}
              >
                Bono: {questionSecondsLeft}s
              </span>
            )}
          </div>
        </div>

        {/* Question Step Dots */}
        <div className="flex flex-wrap items-center gap-1.5">
          {EVALUATION_QUESTIONS.map((q, idx) => {
            const confirmed = confirmedQuestions[q.id];
            const isCorrect = confirmed && selectedAnswers[q.id] === q.correctIndex;
            const current = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  setLastFeedbackBanner(null);
                }}
                aria-label={`Ir a pregunta ${idx + 1}`}
                className={`w-8 h-8 text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer tabular-nums ${
                  current
                    ? 'bg-[#00324D] dark:bg-[#165A7D] text-white border-[#00324D] dark:border-[#165A7D]'
                    : confirmed
                      ? isCorrect
                        ? 'bg-[#EEF6F0] dark:bg-[#142D1E] text-[#1E5B00] dark:text-[#96EE75] border-[#B6D9BE] dark:border-[#2A5C3B]'
                        : 'bg-[#FEF6EE] dark:bg-[#2E1E12] text-[#9A3412] dark:text-[#FDBA74] border-[#F0D3B8] dark:border-[#6B4223]'
                      : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#546861] dark:text-[#96ACA3] border-[#DDE5E0] dark:border-[#29403A]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">
            Competencia: {currentQuestion.competencyLabel}
          </p>
          <h3 className="text-xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] leading-snug">
            {currentQuestion.prompt}
          </h3>
        </div>

        <div className="space-y-3" role="radiogroup" aria-label={currentQuestion.prompt}>
          {currentQuestion.options.map((option, optIdx) => {
            const isSelected = currentSelectedIdx === optIdx;
            const isCorrectOpt = optIdx === currentQuestion.correctIndex;

            let styleClass =
              'bg-[#F8FAF9] dark:bg-[#162622] border-[#DDE5E0] dark:border-[#29403A] text-[#2C3E38] dark:text-[#C5D4CD] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40';
            if (isCurrentConfirmed) {
              if (isCorrectOpt) {
                styleClass =
                  'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741] text-[#0F1F1C] dark:text-[#EFF5F2] font-medium';
              } else if (isSelected) {
                styleClass =
                  'bg-[#FEF6EE] dark:bg-[#2E1E12] border-[#D97706] dark:border-[#FBBF24] text-[#0F1F1C] dark:text-[#EFF5F2]';
              }
            } else if (isSelected) {
              styleClass =
                'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741] text-[#0F1F1C] dark:text-[#EFF5F2] font-medium';
            }

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isCurrentConfirmed}
                onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                  isCurrentConfirmed ? 'cursor-default' : 'cursor-pointer'
                } ${styleClass}`}
              >
                <span
                  className={`w-6 h-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#267300] dark:bg-[#2F8A00] text-white'
                      : 'bg-white dark:bg-[#111E1B] border border-[#CBD5CE] dark:border-[#29403A] text-[#546861] dark:text-[#96ACA3]'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span className="text-sm leading-relaxed">{option}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Gamified Feedback Banner */}
        {isCurrentConfirmed && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-1 ${
              currentSelectedIdx === currentQuestion.correctIndex
                ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#B6D9BE] dark:border-[#2A5C3B] text-[#1E5B00] dark:text-[#96EE75]'
                : 'bg-[#FEF6EE] dark:bg-[#2E1E12] border-[#F0D3B8] dark:border-[#6B4223] text-[#9A3412] dark:text-[#FDBA74]'
            }`}
          >
            <p className="font-semibold">
              {lastFeedbackBanner?.message ||
                (currentSelectedIdx === currentQuestion.correctIndex
                  ? 'Respuesta correcta'
                  : `Por reforzar · ${currentQuestion.articleRef}`)}
            </p>
            <p className="text-[#2C3E38] dark:text-[#C5D4CD]">{currentQuestion.feedback}</p>
          </div>
        )}

        {submitError && (
          <div role="alert" className="p-3 bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#6B272D] rounded-lg text-xs text-[#991B1B] dark:text-[#FCA5A5]">
            {submitError}
          </div>
        )}

        <div className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => {
              setCurrentIdx((i) => Math.max(0, i - 1));
              setLastFeedbackBanner(null);
            }}
            className="px-4 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#2C3E38] dark:text-[#C5D4CD] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Anterior
          </button>

          <span className="text-xs font-mono tabular-nums text-[#546861] dark:text-[#96ACA3]">
            Validadas: {confirmedCount} / {totalQuestions}
          </span>

          {!isCurrentConfirmed ? (
            <button
              type="button"
              disabled={currentSelectedIdx === undefined}
              onClick={handleConfirmCurrentAnswer}
              className="px-5 py-2.5 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] hover:bg-[#002338] dark:hover:bg-[#1B6E99] disabled:bg-[#CBD5CE] dark:disabled:bg-[#223631] dark:disabled:text-[#6B7F78] text-white rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Validar Respuesta
            </button>
          ) : currentIdx < totalQuestions - 1 ? (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="px-5 py-2.5 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white rounded-lg transition-colors cursor-pointer"
            >
              Siguiente Reto
            </button>
          ) : (
            <button
              type="button"
              disabled={confirmedCount < totalQuestions || submitting}
              onClick={handleSubmitEvaluation}
              className="px-5 py-2.5 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] disabled:bg-[#CBD5CE] dark:disabled:bg-[#223631] text-white rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Registrando resultado...' : 'Finalizar y Ver Ranking'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
