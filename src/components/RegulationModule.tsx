import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, RotateCcw, Scale, Search, ShieldAlert } from 'lucide-react';
import { REGULATION_ARTICLES, REGULATION_CASES } from '../data/senaData';
import { ResilientImage } from './ResilientImage';

type RegulationTab = 'explorador' | 'simulador';

const CATEGORIES = [
  'Todos',
  'Derechos',
  'Deberes',
  'Prohibiciones',
  'Faltas',
  'Medidas y Sanciones',
  'Debido Proceso',
] as const;

export function RegulationModule() {
  const [activeTab, setActiveTab] = useState<RegulationTab>('explorador');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORIES)[number]>('Todos');

  // Simulator state
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedFaultType, setSelectedFaultType] = useState<'Académica' | 'Disciplinaria' | ''>('');
  const [selectedSeverity, setSelectedSeverity] = useState<'Leve' | 'Grave' | 'Gravísima' | ''>('');
  const [selectedMeasure, setSelectedMeasure] = useState('');
  const [submittedCase, setSubmittedCase] = useState(false);
  const [solvedCaseIds, setSolvedCaseIds] = useState<string[]>([]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return REGULATION_ARTICLES.filter((art) => {
      const matchesCat = categoryFilter === 'Todos' || art.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.articleNumber.toLowerCase().includes(q) ||
        art.keyPoints.some((pt) => pt.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter]);

  const currentCase = REGULATION_CASES[caseIndex];

  const isCaseCorrect =
    submittedCase &&
    selectedFaultType === currentCase.faultTypeAnswer &&
    selectedSeverity === currentCase.severityAnswer &&
    selectedMeasure === currentCase.measureAnswer;

  function selectCase(idx: number) {
    setCaseIndex(idx);
    setSelectedFaultType('');
    setSelectedSeverity('');
    setSelectedMeasure('');
    setSubmittedCase(false);
  }

  function verifyCaseDecision() {
    if (!selectedFaultType || !selectedSeverity || !selectedMeasure) return;
    setSubmittedCase(true);
    const matchesAll =
      selectedFaultType === currentCase.faultTypeAnswer &&
      selectedSeverity === currentCase.severityAnswer &&
      selectedMeasure === currentCase.measureAnswer;
    if (matchesAll && !solvedCaseIds.includes(currentCase.id)) {
      setSolvedCaseIds((prev) => [...prev, currentCase.id]);
    }
  }

  function resetCurrentCase() {
    setSelectedFaultType('');
    setSelectedSeverity('');
    setSelectedMeasure('');
    setSubmittedCase(false);
  }

  return (
    <section aria-labelledby="reglamento-heading" className="space-y-8">
      {/* Module Header + Mode Switcher */}
      <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">
              Reglamento del Aprendiz SENA · Acuerdo 0009 de 2024
            </p>
            <a
              href="https://normograma.sena.edu.co/compilacion/docs/acuerdo_sena_0009_2024.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00324D] dark:text-[#7CC4E8] hover:underline"
            >
              <span>Ver norma oficial (Normograma SENA)</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
          <h2 id="reglamento-heading" className="text-2xl sm:text-3xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight text-balance">
            Derechos, deberes y análisis práctico de casos reales
          </h2>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F5F2] dark:bg-[#182B26] rounded-lg self-start shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('explorador')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'explorador'
                ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
            }`}
          >
            Guía de Artículos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('simulador')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'simulador'
                ? 'bg-white dark:bg-[#111E1B] text-[#00324D] dark:text-[#7CC4E8] shadow-sm'
                : 'text-[#4B5E58] dark:text-[#A4B9B1] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
            }`}
          >
            Simulador de Casos ({solvedCaseIds.length}/{REGULATION_CASES.length})
          </button>
        </div>
      </div>

      {activeTab === 'explorador' ? (
        <div className="space-y-6">
          {/* Search & Category Filters */}
          <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#546861] dark:text-[#96ACA3] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por palabra clave (ej. plagio, 5 días, deserción, Comité, doble instancia)..."
                aria-label="Buscar en el Reglamento del Aprendiz"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#00324D] dark:bg-[#165A7D] text-white'
                        : 'bg-[#F1F5F2] dark:bg-[#182B26] text-[#3F524C] dark:text-[#B4C7BF] hover:bg-[#E4ECE7] dark:hover:bg-[#223832]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Articles Grid */}
          {filteredArticles.length === 0 ? (
            <div className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-1">Sin coincidencias para "{searchQuery}"</p>
              <p className="text-sm text-[#546861] dark:text-[#96ACA3] mb-4">
                Intenta con otro término o restablece el filtro de capítulos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('Todos');
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#00324D] dark:bg-[#165A7D] text-white rounded-lg cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredArticles.map((art) => (
                <article
                  key={art.id}
                  className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#546861] dark:text-[#96ACA3] mb-2">
                      <span className="font-semibold text-[#267300] dark:text-[#6EE741]">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.chapter}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{art.articleNumber}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] mb-2.5">{art.title}</h3>
                    <p className="text-sm text-[#3F524C] dark:text-[#B4C7BF] leading-relaxed mb-4">{art.summary}</p>

                    <ul className="space-y-2">
                      {art.keyPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-[#2C3E38] dark:text-[#C5D4CD]">
                          <CheckCircle2 className="w-4 h-4 text-[#267300] dark:text-[#6EE741] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-[#F7F9F8] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-lg text-xs text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">
                    <span className="font-semibold text-[#00324D] dark:text-[#7CC4E8]">Aplicación práctica: </span>
                    {art.practicalExample}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Two-Zone Educational Simulation: Left Stage (60%) + Right Decision Deck (40%) */
        <div className="space-y-6">
          {/* Case Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-4">
            <div className="flex flex-wrap items-center gap-2">
              {REGULATION_CASES.map((sc, idx) => {
                const isSolved = solvedCaseIds.includes(sc.id);
                const isCurrent = idx === caseIndex;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectCase(idx)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      isCurrent
                        ? 'bg-[#00324D] dark:bg-[#165A7D] text-white border-[#00324D] dark:border-[#165A7D]'
                        : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#2C3E38] dark:text-[#C5D4CD] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                    }`}
                  >
                    <span className="font-mono tabular-nums">0{idx + 1}.</span>
                    <span>{sc.title.split('·')[1]?.trim() || sc.title}</span>
                    {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-[#39A900] dark:text-[#6EE741]" aria-label="Resuelto" />}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono tabular-nums text-[#546861] dark:text-[#96ACA3]">
              Casos validados: {solvedCaseIds.length} / {REGULATION_CASES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Stage */}
            <div className="lg:col-span-7 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden flex flex-col">
              <div className="h-52 sm:h-60 overflow-hidden relative">
                <ResilientImage
                  src="/src/assets/images/card_reglamento_aprendiz_1795551742841.jpg"
                  alt="Instructor SENA orientando a un grupo de aprendices sobre el reglamento en taller"
                  className="w-full h-full object-cover"
                  fallbackTitle="Simulador de Casos del Reglamento"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-6">
                  <p className="text-xs font-medium text-[#A3E682] mb-1">
                    {currentCase.environment}
                  </p>
                  <h3 className="text-xl font-semibold text-white">{currentCase.title}</h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="text-xs text-[#546861] dark:text-[#96ACA3]">
                    <span className="font-semibold text-[#00324D] dark:text-[#7CC4E8]">Contexto del aprendiz: </span>
                    {currentCase.apprenticeProfile}
                  </div>
                  <div className="p-5 bg-[#F7F9F8] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl">
                    <p className="text-xs font-semibold text-[#546861] dark:text-[#96ACA3] mb-2">Situación en el ambiente</p>
                    <p className="text-base text-[#0F1F1C] dark:text-[#EFF5F2] leading-relaxed">{currentCase.situation}</p>
                  </div>
                </div>

                {submittedCase && (
                  <div
                    className={`p-5 rounded-xl border ${
                      isCaseCorrect
                        ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#B6D9BE] dark:border-[#2A5C3B]'
                        : 'bg-[#FEF6EE] dark:bg-[#2E1E12] border-[#F0D3B8] dark:border-[#6B4223]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {isCaseCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#267300] dark:text-[#6EE741] shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                          {isCaseCorrect
                            ? 'Dictamen correcto conforme al Acuerdo 0009 de 2024'
                            : 'Dictamen parcial: revisa el fundamento en el Acuerdo 0009 de 2024'}
                        </p>
                        <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8]">{currentCase.articleRef}</p>
                        <p className="text-sm text-[#2C3E38] dark:text-[#C5D4CD] leading-relaxed">{currentCase.explanation}</p>
                        {!isCaseCorrect && (
                          <p className="text-xs text-[#546861] dark:text-[#A4B9B1] pt-1">
                            Clasificación esperada: {currentCase.faultTypeAnswer} · {currentCase.severityAnswer} ·{' '}
                            {currentCase.measureAnswer}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Control & Decision Deck */}
            <div className="lg:col-span-5 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-[#E6ECE8] dark:border-[#223631]">
                  <Scale className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                  <h4 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Panel de Análisis Reglamentario</h4>
                </div>

                {/* Step 1 */}
                <div>
                  <p className="text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-2">
                    1. Naturaleza de la falta
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Académica', 'Disciplinaria'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedFaultType(opt);
                          setSubmittedCase(false);
                        }}
                        className={`py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          selectedFaultType === opt
                            ? 'bg-[#00324D] dark:bg-[#165A7D] text-white border-[#00324D] dark:border-[#165A7D]'
                            : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#2C3E38] dark:text-[#C5D4CD] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2 */}
                <div>
                  <p className="text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-2">
                    2. Calificación estimada
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Leve', 'Grave', 'Gravísima'] as const).map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => {
                          setSelectedSeverity(sev);
                          setSubmittedCase(false);
                        }}
                        className={`py-2.5 px-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                          selectedSeverity === sev
                            ? 'bg-[#00324D] dark:bg-[#165A7D] text-white border-[#00324D] dark:border-[#165A7D]'
                            : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#2C3E38] dark:text-[#C5D4CD] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 3 */}
                <div>
                  <p className="text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-2">
                    3. Medida formativa o ruta institucional
                  </p>
                  <div className="space-y-2">
                    {currentCase.measureOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedMeasure(opt);
                          setSubmittedCase(false);
                        }}
                        className={`w-full text-left p-3 text-xs leading-relaxed rounded-lg border transition-colors cursor-pointer ${
                          selectedMeasure === opt
                            ? 'bg-[#EEF6F0] dark:bg-[#142D1E] text-[#0F1F1C] dark:text-[#EFF5F2] border-[#267300] dark:border-[#6EE741] font-semibold'
                            : 'bg-[#F8FAF9] dark:bg-[#162622] text-[#3F524C] dark:text-[#B4C7BF] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] flex items-center gap-3">
                <button
                  type="button"
                  disabled={!selectedFaultType || !selectedSeverity || !selectedMeasure}
                  onClick={verifyCaseDecision}
                  className="flex-1 py-2.5 px-4 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] disabled:bg-[#CBD5CE] dark:disabled:bg-[#223631] dark:disabled:text-[#6B7F78] disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Verificar Dictamen
                </button>
                <button
                  type="button"
                  onClick={resetCurrentCase}
                  aria-label="Reiniciar caso actual"
                  className="p-2.5 border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#3F524C] dark:text-[#B4C7BF] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
