import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Download,
  FileCheck2,
  FolderPlus,
  Radio,
  RefreshCw,
  Search,
  Trash2,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type { ApprenticeCheckIn, EvaluationSubmission, FichaGroup } from '../types';
import { downloadApprovalCertificatePdf } from '../utils/certificatePdf';

interface AnalyticsSummary {
  totalSubmissions: number;
  totalCheckIns: number;
  coverageRate: number;
  averageScore: number;
  averageGamifiedPoints: number;
  passRate: number;
  competencyAverages: {
    identidad: number;
    reglamento_derechos: number;
    faltas_proceso: number;
  };
  fichas: string[];
  weakestCompetency: string | null;
}

interface FichaComparisonRow extends FichaGroup {
  checkInCount: number;
  evaluationCount: number;
  coverageRate: number;
  averageScore: number;
  averageGamifiedPoints: number;
  passRate: number;
}

interface InstructorAnalyticsModuleProps {
  instructorToken?: string | null;
  onFichasChanged?: () => void;
  onOpenLiveSensitization: () => void;
  onOpenEvaluationPreview: () => void;
}

type DetailTab = 'ingresos' | 'evaluaciones' | 'ranking';

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-CO', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function InstructorAnalyticsModule({
  instructorToken,
  onFichasChanged,
  onOpenLiveSensitization,
  onOpenEvaluationPreview,
}: InstructorAnalyticsModuleProps) {
  const [submissions, setSubmissions] = useState<EvaluationSubmission[]>([]);
  const [leaderboard, setLeaderboard] = useState<EvaluationSubmission[]>([]);
  const [checkIns, setCheckIns] = useState<ApprenticeCheckIn[]>([]);
  const [fichaComparison, setFichaComparison] = useState<FichaComparisonRow[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    totalSubmissions: 0,
    totalCheckIns: 0,
    coverageRate: 0,
    averageScore: 0,
    averageGamifiedPoints: 0,
    passRate: 0,
    competencyAverages: { identidad: 0, reglamento_derechos: 0, faltas_proceso: 0 },
    fichas: [],
    weakestCompetency: null,
  });
  const [allFichas, setAllFichas] = useState<string[]>([]);
  const [selectedFicha, setSelectedFicha] = useState('TODAS');
  const [detailTab, setDetailTab] = useState<DetailTab>('ingresos');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create new Ficha group state
  const [showNewFichaForm, setShowNewFichaForm] = useState(false);
  const [newFichaCode, setNewFichaCode] = useState('');
  const [newProgramName, setNewProgramName] = useState('');
  const [newJornada, setNewJornada] = useState<'Diurna' | 'Nocturna' | 'Mixta' | 'Virtual'>('Diurna');
  const [newInstructorName, setNewInstructorName] = useState('Instructor SENA');
  const [creatingFicha, setCreatingFicha] = useState(false);
  const [fichaMsg, setFichaMsg] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (fichaParam: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = fichaParam && fichaParam !== 'TODAS' ? `?ficha=${encodeURIComponent(fichaParam)}` : '';
      const res = await fetch(`/api/evaluations${qs}`);
      if (!res.ok) throw new Error('No fue posible cargar la analítica de la ficha.');
      const data = (await res.json()) as {
        submissions: EvaluationSubmission[];
        leaderboard: EvaluationSubmission[];
        analytics: AnalyticsSummary;
        checkIns: ApprenticeCheckIn[];
        fichaComparison: FichaComparisonRow[];
        allFichas: string[];
      };
      setSubmissions(data.submissions);
      setLeaderboard(data.leaderboard ?? []);
      setAnalytics(data.analytics);
      setCheckIns(data.checkIns ?? []);
      setFichaComparison(data.fichaComparison ?? []);
      setAllFichas(data.allFichas);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar resultados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(selectedFicha);
  }, [selectedFicha, loadAnalytics]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as { type: string };
        if (
          msg.type === 'evaluation:submitted' ||
          msg.type === 'checkin:recorded' ||
          msg.type === 'ficha:updated'
        ) {
          loadAnalytics(selectedFicha);
        }
      } catch {
        // ignore
      }
    };
    return () => {
      if (ws.readyState === WebSocket.OPEN) ws.close();
    };
  }, [selectedFicha, loadAnalytics]);

  async function handleCreateFicha(e: FormEvent) {
    e.preventDefault();
    if (!newFichaCode.trim() || !newProgramName.trim()) return;
    setCreatingFicha(true);
    setFichaMsg(null);
    try {
      const res = await fetch('/api/fichas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(instructorToken ? { Authorization: `Bearer ${instructorToken}` } : {}),
        },
        body: JSON.stringify({
          code: newFichaCode.trim(),
          programName: newProgramName.trim(),
          jornada: newJornada,
          instructorName: newInstructorName.trim() || 'Instructor SENA',
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'No se pudo crear la ficha.');
      }
      setNewFichaCode('');
      setNewProgramName('');
      setShowNewFichaForm(false);
      await loadAnalytics(selectedFicha);
      onFichasChanged?.();
    } catch (err) {
      setFichaMsg(err instanceof Error ? err.message : 'Error al crear ficha.');
    } finally {
      setCreatingFicha(false);
    }
  }

  async function handleToggleFichaStatus(fichaRow: FichaComparisonRow) {
    const nextStatus = fichaRow.status === 'Activa' ? 'Cerrada' : 'Activa';
    try {
      const res = await fetch(`/api/fichas/${encodeURIComponent(fichaRow.code)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(instructorToken ? { Authorization: `Bearer ${instructorToken}` } : {}),
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await loadAnalytics(selectedFicha);
        onFichasChanged?.();
      }
    } catch {
      // ignore
    }
  }

  const filteredSubmissions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter(
      (s) =>
        s.apprenticeName.toLowerCase().includes(q) ||
        s.documentId.toLowerCase().includes(q) ||
        s.ficha.toLowerCase().includes(q)
    );
  }, [submissions, searchTerm]);

  const filteredCheckIns = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return checkIns;
    return checkIns.filter(
      (c) =>
        c.apprenticeName.toLowerCase().includes(q) ||
        c.documentId.toLowerCase().includes(q) ||
        c.ficha.toLowerCase().includes(q)
    );
  }, [checkIns, searchTerm]);

  async function handleDeleteRow(id: string) {
    try {
      const res = await fetch(`/api/evaluations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: instructorToken ? { Authorization: `Bearer ${instructorToken}` } : undefined,
      });
      if (res.ok) {
        loadAnalytics(selectedFicha);
      }
    } catch {
      // ignore
    }
  }

  function handleExportCsv() {
    if (detailTab === 'ingresos' && filteredCheckIns.length > 0) {
      const headers = [
        'Aprendiz',
        'Documento',
        'Ficha',
        'Primer Ingreso',
        'Ultimo Acceso',
        'Visitas',
        'Estado Evaluacion',
        'Ultimo Puntaje (%)',
        'Puntos Gamificados',
      ];
      const rows = filteredCheckIns.map((c) => [
        `"${c.apprenticeName.replace(/"/g, '""')}"`,
        c.documentId,
        c.ficha,
        new Date(c.firstSeenAt).toLocaleString('es-CO'),
        new Date(c.lastSeenAt).toLocaleString('es-CO'),
        c.visitsCount,
        c.evaluated ? 'Evaluado' : 'Pendiente',
        c.lastScore ?? '',
        c.lastGamifiedPoints ?? '',
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ingresos-aprendices-${selectedFicha.toLowerCase()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    if (filteredSubmissions.length === 0) return;
    const headers = [
      'Nombre Aprendiz',
      'Documento',
      'Ficha',
      'Precisión Global (%)',
      'Puntos Gamificados',
      'Racha Maxima',
      'Tiempo (s)',
      'Insignias',
      'Estado',
      'Identidad SENA (%)',
      'Derechos y Deberes (%)',
      'Faltas y Proceso (%)',
      'Fecha Registro',
    ];
    const rows = filteredSubmissions.map((r) => [
      `"${r.apprenticeName.replace(/"/g, '""')}"`,
      r.documentId,
      r.ficha,
      r.totalScore,
      r.gamifiedPoints,
      r.maxStreak,
      r.elapsedSeconds,
      `"${r.badges.join(' | ')}"`,
      r.passed ? 'Aprobado' : 'Requiere Refuerzo',
      r.competencyBreakdown.identidad,
      r.competencyBreakdown.reglamento_derechos,
      r.competencyBreakdown.faltas_proceso,
      new Date(r.submittedAt).toLocaleString('es-CO'),
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluaciones-sena-${selectedFicha.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="analitica-heading" className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">
            Panel del Instructor · Gestión Multi-Ficha y Seguimiento
          </p>
          <h2 id="analitica-heading" className="text-2xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
            Control de Grupos, Ingresos y Apropiación
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filtrar por número de Ficha"
            value={selectedFicha}
            onChange={(e) => setSelectedFicha(e.target.value)}
            className="px-3.5 py-2 text-xs font-mono font-medium bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
          >
            <option value="TODAS">Todas las fichas</option>
            {allFichas.map((f) => (
              <option key={f} value={f}>
                Ficha {f}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewFichaForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white rounded-lg cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showNewFichaForm ? 'Cerrar' : 'Nueva Ficha'}</span>
          </button>

          <button
            type="button"
            onClick={() => loadAnalytics(selectedFicha)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] rounded-lg text-[#2C3E38] dark:text-[#C5D4CD] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            disabled={detailTab === 'ingresos' ? filteredCheckIns.length === 0 : filteredSubmissions.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] hover:bg-[#002338] dark:hover:bg-[#1B6E99] disabled:bg-[#CBD5CE] dark:disabled:bg-[#223631] dark:disabled:text-[#6B7F78] text-white rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Descargar CSV</span>
          </button>
        </div>
      </div>

      {/* Create New Ficha Form */}
      {showNewFichaForm && (
        <form
          onSubmit={handleCreateFicha}
          className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
            Registrar Nuevo Grupo / Ficha de Formación
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="new-ficha-code" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1">
                Código de Ficha
              </label>
              <input
                id="new-ficha-code"
                type="text"
                required
                value={newFichaCode}
                onChange={(e) => setNewFichaCode(e.target.value)}
                placeholder="Ej. 3012489"
                className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
              />
            </div>
            <div>
              <label htmlFor="new-ficha-prog" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1">
                Programa de Formación
              </label>
              <input
                id="new-ficha-prog"
                type="text"
                required
                value={newProgramName}
                onChange={(e) => setNewProgramName(e.target.value)}
                placeholder="Ej. Desarrollo de Medios Gráficos"
                className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
              />
            </div>
            <div>
              <label htmlFor="new-ficha-jornada" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1">
                Jornada
              </label>
              <select
                id="new-ficha-jornada"
                value={newJornada}
                onChange={(e) => setNewJornada(e.target.value as 'Diurna' | 'Nocturna' | 'Mixta' | 'Virtual')}
                className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
              >
                <option value="Diurna">Diurna</option>
                <option value="Nocturna">Nocturna</option>
                <option value="Mixta">Mixta</option>
                <option value="Virtual">Virtual</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-ficha-inst" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1">
                Instructor Líder
              </label>
              <input
                id="new-ficha-inst"
                type="text"
                value={newInstructorName}
                onChange={(e) => setNewInstructorName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2]"
              />
            </div>
          </div>
          {fichaMsg && <p className="text-xs text-[#DC2626] dark:text-[#FCA5A5]">{fichaMsg}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creatingFicha}
              className="px-4 py-2 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] text-white rounded-lg cursor-pointer"
            >
              {creatingFicha ? 'Creando ficha...' : 'Guardar Ficha'}
            </button>
          </div>
        </form>
      )}

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5">
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mb-1">Aprendices Ingresados</p>
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#0F1F1C] dark:text-[#EFF5F2]">
            {analytics.totalCheckIns}
          </p>
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1 font-mono tabular-nums">
            Cobertura evaluación: {analytics.coverageRate}%
          </p>
        </div>
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5">
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mb-1">Promedio de Apropiación</p>
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#00324D] dark:text-[#7CC4E8]">
            {analytics.averageScore}%
          </p>
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1 font-mono tabular-nums">
            {analytics.totalSubmissions} evaluaciones
          </p>
        </div>
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5">
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mb-1">Tasa de Aprobación (≥70%)</p>
          <p className="text-3xl font-semibold font-mono tabular-nums text-[#267300] dark:text-[#6EE741]">
            {analytics.passRate}%
          </p>
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mt-1 font-mono tabular-nums">
            Media gamificada: {analytics.averageGamifiedPoints} pts
          </p>
        </div>
        <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5">
          <p className="text-xs text-[#546861] dark:text-[#96ACA3] mb-1">Área Prioritaria de Refuerzo</p>
          <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mt-1">
            {analytics.weakestCompetency || 'Sin datos aún'}
          </p>
        </div>
      </div>

      {/* Multi-Ficha Comparison Table */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
            Comparativa entre Fichas Registradas
          </h3>
          <span className="text-xs text-[#546861] dark:text-[#96ACA3]">
            Haz clic en una ficha para filtrar los indicadores
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2EAE5] dark:border-[#223631] text-xs font-semibold text-[#546861] dark:text-[#96ACA3]">
                <th className="py-2 pr-4">Ficha</th>
                <th className="py-2 px-3">Programa y Jornada</th>
                <th className="py-2 px-3 text-right">Ingresados</th>
                <th className="py-2 px-3 text-right">Evaluados</th>
                <th className="py-2 px-3 text-right">Promedio</th>
                <th className="py-2 px-3 text-right">Pts. Medio</th>
                <th className="py-2 px-3">Estado</th>
                <th className="py-2 pl-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EF] dark:divide-[#223631] text-xs">
              {fichaComparison.map((f) => {
                const isSelected = selectedFicha === f.code;
                return (
                  <tr
                    key={f.id}
                    className={`h-11 transition-colors ${
                      isSelected ? 'bg-[#EEF6F0] dark:bg-[#142D1E]' : 'hover:bg-[#F8FAF9] dark:hover:bg-[#162622]'
                    }`}
                  >
                    <td className="py-2 pr-4">
                      <button
                        type="button"
                        onClick={() => setSelectedFicha(isSelected ? 'TODAS' : f.code)}
                        className="font-mono font-semibold text-[#00324D] dark:text-[#7CC4E8] hover:underline cursor-pointer"
                      >
                        {f.code}
                      </button>
                    </td>
                    <td className="py-2 px-3 text-[#0F1F1C] dark:text-[#EFF5F2]">
                      {f.programName} · <span className="text-[#546861] dark:text-[#96ACA3]">{f.jornada}</span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{f.checkInCount}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{f.evaluationCount}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">
                      {f.averageScore}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-[#267300] dark:text-[#6EE741]">
                      {f.averageGamifiedPoints}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`font-semibold ${
                          f.status === 'Activa'
                            ? 'text-[#267300] dark:text-[#6EE741]'
                            : 'text-[#64748B] dark:text-[#96ACA3]'
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="py-2 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleFichaStatus(f)}
                        className="text-xs font-medium text-[#00324D] dark:text-[#7CC4E8] hover:underline cursor-pointer"
                      >
                        {f.status === 'Activa' ? 'Cerrar' : 'Reactivar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Competency Mastery Breakdown + Actionable Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Dominio Promedio por Competencia</h3>
          <div className="space-y-4">
            {[
              { label: 'Identidad y Cultura SENA', val: analytics.competencyAverages.identidad },
              { label: 'Derechos, Deberes y Prohibiciones', val: analytics.competencyAverages.reglamento_derechos },
              { label: 'Faltas, Medidas Formativas y Debido Proceso', val: analytics.competencyAverages.faltas_proceso },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#2C3E38] dark:text-[#C5D4CD]">{item.label}</span>
                  <span className="font-mono font-semibold tabular-nums text-[#00324D] dark:text-[#7CC4E8]">{item.val}%</span>
                </div>
                <div className="h-2.5 bg-[#E6ECE8] dark:bg-[#223631] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.val >= 70 ? 'bg-[#39A900] dark:bg-[#4ADE80]' : 'bg-[#D97706]'}`}
                    style={{ width: `${item.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">Acción Pedagógica Sugerida</p>
            <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
              Sensibilización dirigida según brechas de la ficha
            </h3>
            <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] leading-relaxed">
              {analytics.weakestCompetency
                ? `El componente con menor dominio es "${analytics.weakestCompetency}". Lanza una cápsula en vivo con tu ficha para discutir casos prácticos antes del cierre de inducción.`
                : 'Cuando tus aprendices registren su ingreso y completen el diagnóstico, aquí verás qué competencia requiere refuerzo inmediato en sala.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLiveSensitization}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white rounded-lg transition-colors cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Abrir Sala de Sensibilización</span>
          </button>
        </div>
      </div>

      {/* Tabbed Detail Table: Ingresos vs Evaluaciones vs Ranking */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg self-start">
            <button
              type="button"
              onClick={() => setDetailTab('ingresos')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                detailTab === 'ingresos'
                  ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                  : 'text-[#4B5E58] dark:text-[#A4B9B1]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Registro de Ingresos ({filteredCheckIns.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('evaluaciones')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                detailTab === 'evaluaciones'
                  ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                  : 'text-[#4B5E58] dark:text-[#A4B9B1]'
              }`}
            >
              Evaluaciones ({filteredSubmissions.length})
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('ranking')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                detailTab === 'ranking'
                  ? 'bg-white dark:bg-[#111E1B] text-[#267300] dark:text-[#6EE741] shadow-sm'
                  : 'text-[#4B5E58] dark:text-[#A4B9B1]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Podio Gamificado</span>
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#546861] dark:text-[#96ACA3] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar aprendiz o documento..."
              aria-label="Buscar aprendiz en tabla"
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 bg-[#FEF2F2] dark:bg-[#2D1518] border border-[#FECACA] dark:border-[#6B272D] rounded-lg text-xs text-[#991B1B] dark:text-[#FCA5A5]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg animate-pulse" />
            ))}
          </div>
        ) : detailTab === 'ingresos' ? (
          filteredCheckIns.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                Aún no hay ingresos de aprendices registrados en este filtro
              </p>
              <p className="text-sm text-[#546861] dark:text-[#96ACA3] max-w-md mx-auto">
                Cuando los aprendices ingresen en Vista Aprendiz con su documento y ficha, aparecerán aquí automáticamente con su hora de entrada y estado evaluativo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EAE5] dark:border-[#223631] text-xs font-semibold text-[#546861] dark:text-[#96ACA3]">
                    <th className="py-2.5 pr-4">Aprendiz</th>
                    <th className="py-2.5 px-3">Documento</th>
                    <th className="py-2.5 px-3">Ficha</th>
                    <th className="py-2.5 px-3">Primer Ingreso</th>
                    <th className="py-2.5 px-3">Último Acceso</th>
                    <th className="py-2.5 px-3 text-right">Visitas</th>
                    <th className="py-2.5 px-3">Evaluación</th>
                    <th className="py-2.5 pl-3 text-right">Puntaje</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EF] dark:divide-[#223631] text-xs">
                  {filteredCheckIns.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F8FAF9] dark:hover:bg-[#162622] h-11">
                      <td className="py-2 pr-4 font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{row.apprenticeName}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">{row.documentId}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#00324D] dark:text-[#7CC4E8]">{row.ficha}</td>
                      <td className="py-2 px-3 text-[#495C56] dark:text-[#A4B9B1]">{formatShortDate(row.firstSeenAt)}</td>
                      <td className="py-2 px-3 text-[#495C56] dark:text-[#A4B9B1]">{formatShortDate(row.lastSeenAt)}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{row.visitsCount}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`font-semibold ${
                            row.evaluated
                              ? 'text-[#267300] dark:text-[#6EE741]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                          }`}
                        >
                          {row.evaluated ? 'Evaluado' : 'Pendiente'}
                        </span>
                      </td>
                      <td className="py-2 pl-3 text-right font-mono font-semibold tabular-nums">
                        {row.lastScore !== null ? `${row.lastScore}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : detailTab === 'evaluaciones' ? (
          filteredSubmissions.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                Aún no hay evaluaciones registradas para este filtro
              </p>
              <p className="text-sm text-[#546861] dark:text-[#96ACA3] max-w-md mx-auto">
                Comparte la pestaña Evaluación con tus aprendices o realiza una prueba diagnóstica para visualizar los indicadores de tu ficha.
              </p>
              <button
                type="button"
                onClick={onOpenEvaluationPreview}
                className="px-4 py-2 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] text-white rounded-lg cursor-pointer"
              >
                Ir a Evaluación Diagnóstica
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EAE5] dark:border-[#223631] text-xs font-semibold text-[#546861] dark:text-[#96ACA3]">
                    <th className="py-2.5 pr-4">Aprendiz</th>
                    <th className="py-2.5 px-3">Documento</th>
                    <th className="py-2.5 px-3">Ficha</th>
                    <th className="py-2.5 px-3 text-right">Identidad</th>
                    <th className="py-2.5 px-3 text-right">Derechos</th>
                    <th className="py-2.5 px-3 text-right">Proceso</th>
                    <th className="py-2.5 px-3 text-right">Global</th>
                    <th className="py-2.5 px-3 text-right">Puntos</th>
                    <th className="py-2.5 px-3">Estado</th>
                    <th className="py-2.5 pl-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EF] dark:divide-[#223631] text-xs">
                  {filteredSubmissions.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F8FAF9] dark:hover:bg-[#162622] h-11">
                      <td className="py-2 pr-4 font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{row.apprenticeName}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">{row.documentId}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-[#00324D] dark:text-[#7CC4E8]">{row.ficha}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{row.competencyBreakdown.identidad}%</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{row.competencyBreakdown.reglamento_derechos}%</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">{row.competencyBreakdown.faltas_proceso}%</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums">{row.totalScore}%</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-[#267300] dark:text-[#6EE741]">
                        {row.gamifiedPoints}
                      </td>
                      <td className="py-2 px-3">
                        <span
                          className={`font-semibold ${
                            row.passed ? 'text-[#267300] dark:text-[#6EE741]' : 'text-[#B45309] dark:text-[#FBBF24]'
                          }`}
                        >
                          {row.passed ? 'Aprobado' : 'Refuerzo'}
                        </span>
                      </td>
                      <td className="py-2 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {row.passed && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadApprovalCertificatePdf({
                                  submission: row,
                                  fichaInfo: fichaComparison.find((f) => f.code === row.ficha),
                                  documentType: row.documentType,
                                })
                              }
                              title={`Descargar certificado PDF de ${row.apprenticeName}`}
                              aria-label={`Descargar certificado PDF de ${row.apprenticeName}`}
                              className="p-1.5 text-[#267300] dark:text-[#6EE741] hover:bg-[#EEF6F0] dark:hover:bg-[#142D1E] rounded cursor-pointer"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.id)}
                            aria-label={`Eliminar registro de ${row.apprenticeName}`}
                            className="p-1.5 text-[#64748B] dark:text-[#96ACA3] hover:text-[#DC2626] dark:hover:text-[#F87171] rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : leaderboard.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-[#546861] dark:text-[#96ACA3]">
              El podio gamificado se completará cuando los aprendices finalicen su evaluación diagnóstica.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2EAE5] dark:border-[#223631] text-xs font-semibold text-[#546861] dark:text-[#96ACA3]">
                  <th className="py-2.5 pr-4">Puesto</th>
                  <th className="py-2.5 px-3">Aprendiz</th>
                  <th className="py-2.5 px-3">Ficha</th>
                  <th className="py-2.5 px-3 text-right">Puntos Totales</th>
                  <th className="py-2.5 px-3 text-right">Precisión</th>
                  <th className="py-2.5 px-3 text-right">Racha Máx.</th>
                  <th className="py-2.5 px-3 text-right">Insignias</th>
                  <th className="py-2.5 pl-3 text-right">Tiempo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EF] dark:divide-[#223631] text-xs">
                {leaderboard.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-[#F8FAF9] dark:hover:bg-[#162622] h-11">
                    <td className="py-2 pr-4 font-mono font-semibold text-[#00324D] dark:text-[#7CC4E8]">#{idx + 1}</td>
                    <td className="py-2 px-3 font-medium text-[#0F1F1C] dark:text-[#EFF5F2]">{row.apprenticeName}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">{row.ficha}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold tabular-nums text-[#267300] dark:text-[#6EE741]">
                      {row.gamifiedPoints} pts
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{row.totalScore}%</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">×{row.maxStreak}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{row.badges.length} / 4</td>
                    <td className="py-2 pl-3 text-right font-mono tabular-nums text-[#495C56] dark:text-[#A4B9B1]">
                      {formatDuration(row.elapsedSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
