import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  LineChart,
  LogOut,
  Moon,
  Radio,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { EvaluationModule } from './components/EvaluationModule';
import { IdentityModule } from './components/IdentityModule';
import { InstructorAnalyticsModule } from './components/InstructorAnalyticsModule';
import { LandingPage } from './components/LandingPage';
import { LiveSensitizationModule } from './components/LiveSensitizationModule';
import { RegulationModule } from './components/RegulationModule';
import { ResilientImage } from './components/ResilientImage';
import { SenaLogo } from './components/SenaLogo';
import type { ApprenticeSession, FichaGroup, InstructorSession } from './types';

type ActiveSection = 'identidad' | 'reglamento' | 'evaluacion' | 'envivo' | 'analitica';
type AuthenticatedRole = 'instructor' | 'apprentice';

export default function App() {
  const [fichas, setFichas] = useState<FichaGroup[]>([]);
  const [activeFicha, setActiveFicha] = useState('2904512');
  const [activeSection, setActiveSection] = useState<ActiveSection>('identidad');

  // Authenticated role sessions: Instructor token lives in React memory only
  const [instructorSession, setInstructorSession] = useState<InstructorSession | null>(null);
  const [apprenticeSession, setApprenticeSession] = useState<ApprenticeSession | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.sessionStorage.getItem('sena-apprentice-session');
      return saved ? (JSON.parse(saved) as ApprenticeSession) : null;
    } catch {
      return null;
    }
  });

  const authenticatedRole: AuthenticatedRole | null = instructorSession
    ? 'instructor'
    : apprenticeSession
      ? 'apprentice'
      : null;

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('sena-theme') === 'dark';
  });
  const [isThemeBlurring, setIsThemeBlurring] = useState(false);
  const swapTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);

  const loadFichas = useCallback(async () => {
    try {
      const res = await fetch('/api/fichas');
      if (!res.ok) return;
      const data = (await res.json()) as { fichas?: FichaGroup[] };
      if (data.fichas && data.fichas.length > 0) {
        setFichas(data.fichas);
        const firstActive = data.fichas.find((f) => f.status === 'Activa');
        if (firstActive) {
          setActiveFicha((prev) => (data.fichas?.some((f) => f.code === prev) ? prev : firstActive.code));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadFichas();
  }, [loadFichas]);

  useEffect(() => {
    if (apprenticeSession?.ficha) {
      setActiveFicha(apprenticeSession.ficha);
    }
  }, [apprenticeSession]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem('sena-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current);
    };
  }, []);

  function saveApprenticeSession(session: ApprenticeSession | null) {
    setApprenticeSession(session);
    if (session) {
      setInstructorSession(null);
      setActiveFicha(session.ficha);
      setActiveSection('identidad');
      window.sessionStorage.setItem('sena-apprentice-session', JSON.stringify(session));
      loadFichas();
    } else {
      window.sessionStorage.removeItem('sena-apprentice-session');
    }
  }

  function handleInstructorLogin(session: InstructorSession) {
    window.sessionStorage.removeItem('sena-apprentice-session');
    setApprenticeSession(null);
    setInstructorSession(session);
    setActiveSection('analitica');
    loadFichas();
  }

  async function handleLogout() {
    if (instructorSession?.token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${instructorSession.token}` },
        });
      } catch {
        // ignore network errors on logout
      }
    }
    setInstructorSession(null);
    saveApprenticeSession(null);
    setActiveSection('identidad');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleTheme() {
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (endTimerRef.current) window.clearTimeout(endTimerRef.current);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsDark((prev) => !prev);
      return;
    }

    setIsThemeBlurring(false);
    requestAnimationFrame(() => {
      setIsThemeBlurring(true);
      swapTimerRef.current = window.setTimeout(() => {
        setIsDark((prev) => !prev);
      }, 170);
      endTimerRef.current = window.setTimeout(() => {
        setIsThemeBlurring(false);
      }, 540);
    });
  }

  function navigateTo(section: ActiveSection) {
    if (authenticatedRole === 'apprentice' && section === 'analitica') {
      return;
    }
    setActiveSection(section);
    const el = document.getElementById('workspace-stage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const activeFichas = fichas.filter((f) => f.status === 'Activa');

  // Unauthenticated Landing Page View
  if (!authenticatedRole) {
    return (
      <div className={isThemeBlurring ? 'theme-blur-active' : ''}>
        <LandingPage
          fichas={fichas}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onApprenticeAuthenticated={(session) => saveApprenticeSession(session)}
          onInstructorAuthenticated={handleInstructorLogin}
        />
      </div>
    );
  }

  const navItems: { key: ActiveSection; label: string }[] =
    authenticatedRole === 'instructor'
      ? [
          { key: 'analitica', label: 'Analítica y Fichas' },
          { key: 'identidad', label: 'Identidad' },
          { key: 'reglamento', label: 'Reglamento' },
          { key: 'evaluacion', label: 'Evaluación' },
        ]
      : [
          { key: 'identidad', label: 'Identidad' },
          { key: 'reglamento', label: 'Reglamento' },
          { key: 'evaluacion', label: 'Evaluación' },
        ];

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F6F8F7] dark:bg-[#0B1412] text-[#0F1F1C] dark:text-[#EFF5F2] transition-colors duration-300 ${
        isThemeBlurring ? 'theme-blur-active' : ''
      }`}
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white dark:bg-[#111E1B] border-b border-[#DDE5E0] dark:border-[#223631] sticky top-0 z-30 transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single cohesive brand lockup */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#00324D] dark:text-[#7CC4E8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SenaLogo className="w-7 h-7 shrink-0" />
            <span>Inducción SENA</span>
          </button>

          {/* Zone 2: Role-specific navigation links */}
          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F524C] dark:text-[#B4C7BF]">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateTo(item.key)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeSection === item.key
                    ? 'border-[#267300] dark:border-[#6EE741] text-[#0F1F1C] dark:text-[#EFF5F2] font-semibold'
                    : 'border-transparent hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary action + Logout + Top-right Dark Mode Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('envivo')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sala en Vivo
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Salir a selección de rol"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#3F524C] dark:text-[#B4C7BF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] bg-[#F8FAF9] dark:bg-[#162622] hover:bg-[#EDF2EE] dark:hover:bg-[#1E332D] text-[#0F1F1C] dark:text-[#EFF5F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#00324D]" aria-hidden="true" />
              )}
              <span className="hidden lg:inline">{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Role-tailored Hero Banner */}
        <section aria-label="Resumen del espacio activo" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between transition-colors duration-300">
              <div className="space-y-4">
                <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">
                  {authenticatedRole === 'instructor'
                    ? 'Panel Validado de Instructor SENA · Gestión y Analítica'
                    : `Vista de Aprendiz · Ficha ${apprenticeSession?.ficha || activeFicha}`}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight leading-[1.15] text-balance">
                  {authenticatedRole === 'instructor'
                    ? 'Conduce la inducción por fichas y monitorea apropiación en vivo'
                    : `Bienvenido, ${apprenticeSession?.apprenticeName || 'Aprendiz SENA'}`}
                </h1>
                <p className="text-[15px] text-[#3F524C] dark:text-[#B4C7BF] leading-relaxed max-w-xl">
                  {authenticatedRole === 'instructor'
                    ? 'Administra tus grupos de formación, consulta los ingresos y resultados del reto diagnóstico, configura los enlaces de video y lanza dilemas en la sala sincrónica.'
                    : 'Explora la identidad e historia institucional, analiza el Reglamento del Aprendiz (Acuerdo 0009 de 2024), presenta tu evaluación gamificada y participa en la sala en vivo.'}
                </p>
              </div>

              <div className="pt-8 flex flex-wrap items-center gap-3">
                {authenticatedRole === 'instructor' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => navigateTo('envivo')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Abrir Sala en Vivo</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('analitica')}
                      className="px-4 py-2.5 border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#00324D] dark:text-[#7CC4E8] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ver Analítica y Fichas
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => navigateTo('evaluacion')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Presentar Reto Diagnóstico</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('reglamento')}
                      className="px-4 py-2.5 border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#00324D] dark:text-[#7CC4E8] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Consultar Reglamento 0009
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden min-h-[260px] lg:min-h-[340px]">
              <ResilientImage
                src="/src/assets/images/hero_sena_induction_1795551741931.jpg"
                alt="Aprendices SENA colaborando en laboratorio de tecnología durante su proceso de formación"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Ambiente de Formación SENA"
              />
            </div>
          </div>

          {/* Role-specific 4-column Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {authenticatedRole === 'instructor' ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('analitica')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'analitica'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <LineChart className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">01</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Analítica y Fichas</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Ingresos, podio, CSV y gestión de grupos</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('envivo')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'envivo'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Radio className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">02</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Sensibilización en Vivo</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Lanza dilemas y modera en tiempo real</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('identidad')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'identidad'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <BookOpen className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">03</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Identidad y Videos</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Símbolos, historia y enlaces YouTube</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('reglamento')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'reglamento'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <ClipboardCheck className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">04</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Reglamento y Casos</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Acuerdo 0009 de 2024 y análisis</p>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('identidad')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'identidad'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <BookOpen className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">01</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Identidad y Videos</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Símbolos, historia, himno y modelo FPI</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('reglamento')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'reglamento'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <BookOpen className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">02</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Reglamento y Casos</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Acuerdo 0009 de 2024 y simulador</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('evaluacion')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'evaluacion'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <ClipboardCheck className="w-4 h-4 text-[#267300] dark:text-[#6EE741]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">03</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Reto Gamificado</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Puntos, rachas, insignias y ranking</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('envivo')}
                  className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    activeSection === 'envivo'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-white dark:bg-[#111E1B] border-[#DDE5E0] dark:border-[#223631] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Radio className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#546861] dark:text-[#96ACA3]">04</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Sensibilización en Vivo</p>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1">Vota casos y envía compromisos</p>
                </button>
              </>
            )}
          </div>
        </section>

        {/* Validated Session Context Bar */}
        <div
          id="workspace-stage"
          className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-4 space-y-3 scroll-mt-20 transition-colors duration-300"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {authenticatedRole === 'instructor' ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#00324D] dark:text-[#7CC4E8] shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                    Sesión Instructor validada ({instructorSession?.username})
                  </span>
                </>
              ) : (
                <>
                  <GraduationCap className="w-4 h-4 text-[#267300] dark:text-[#6EE741] shrink-0" aria-hidden="true" />
                  <span className="text-[#2C3E38] dark:text-[#C5D4CD]">
                    Aprendiz:{' '}
                    <strong className="font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                      {apprenticeSession?.apprenticeName}
                    </strong>{' '}
                    · {apprenticeSession?.documentType || 'Doc.'}{' '}
                    <span className="font-mono">{apprenticeSession?.documentId}</span> · Ficha{' '}
                    <span className="font-mono font-semibold text-[#00324D] dark:text-[#7CC4E8]">
                      {apprenticeSession?.ficha}
                    </span>
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {authenticatedRole === 'instructor' && (
                <>
                  <label htmlFor="workspace-ficha" className="text-xs font-medium text-[#546861] dark:text-[#96ACA3]">
                    Ficha en contexto:
                  </label>
                  {activeFichas.length > 0 ? (
                    <select
                      id="workspace-ficha"
                      value={activeFicha}
                      onChange={(e) => setActiveFicha(e.target.value)}
                      className="px-3 py-1.5 text-xs font-mono font-semibold bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#00324D] dark:text-[#7CC4E8] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                    >
                      {activeFichas.map((f) => (
                        <option key={f.id} value={f.code}>
                          {f.code} · {f.programName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="workspace-ficha"
                      type="text"
                      value={activeFicha}
                      onChange={(e) => setActiveFicha(e.target.value)}
                      className="w-28 px-3 py-1.5 text-xs font-mono font-semibold bg-[#F8FAF9] dark:bg-[#162622] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#00324D] dark:text-[#7CC4E8]"
                    />
                  )}
                </>
              )}

              {/* Mobile section switcher scoped to role */}
              <div className="flex md:hidden items-center gap-1.5 w-full pt-2 border-t border-[#E6ECE8] dark:border-[#223631] overflow-x-auto">
                {(authenticatedRole === 'instructor'
                  ? ([
                      ['analitica', 'Analítica'],
                      ['envivo', 'En Vivo'],
                      ['identidad', 'Identidad'],
                      ['reglamento', 'Reglamento'],
                      ['evaluacion', 'Evaluación'],
                    ] as const)
                  : ([
                      ['identidad', 'Identidad'],
                      ['reglamento', 'Reglamento'],
                      ['evaluacion', 'Evaluación'],
                      ['envivo', 'En Vivo'],
                    ] as const)
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveSection(key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      activeSection === key
                        ? 'bg-[#00324D] dark:bg-[#165A7D] text-white'
                        : 'bg-[#F1F5F2] dark:bg-[#182B26] text-[#3F524C] dark:text-[#B4C7BF]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Active Role-Gated Workspace Module */}
        {activeSection === 'identidad' && (
          <IdentityModule
            workspaceRole={authenticatedRole}
            instructorToken={instructorSession?.token}
            onGoToEvaluation={() => navigateTo('evaluacion')}
          />
        )}
        {activeSection === 'reglamento' && <RegulationModule />}
        {activeSection === 'evaluacion' && (
          <EvaluationModule
            defaultFicha={activeFicha}
            fichas={fichas}
            apprenticeSession={apprenticeSession}
            onRegisterSession={saveApprenticeSession}
            onGoToLive={() => navigateTo('envivo')}
          />
        )}
        {activeSection === 'envivo' && (
          <LiveSensitizationModule
            workspaceRole={authenticatedRole}
            defaultFicha={apprenticeSession?.ficha || activeFicha}
            defaultApprenticeName={apprenticeSession?.apprenticeName}
            instructorToken={instructorSession?.token}
          />
        )}
        {activeSection === 'analitica' && authenticatedRole === 'instructor' && (
          <InstructorAnalyticsModule
            instructorToken={instructorSession?.token}
            onFichasChanged={loadFichas}
            onOpenLiveSensitization={() => navigateTo('envivo')}
            onOpenEvaluationPreview={() => navigateTo('evaluacion')}
          />
        )}
      </main>

      <footer className="bg-white dark:bg-[#111E1B] border-t border-[#DDE5E0] dark:border-[#223631] mt-12 transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#546861] dark:text-[#96ACA3]">
          <div className="flex items-center gap-2.5">
            <SenaLogo className="w-6 h-6 shrink-0" />
            <p>Inducción SENA Interactiva · Apoyo pedagógico para instructores y aprendices en etapa de inducción.</p>
          </div>
          <p className="font-mono">Reglamento del Aprendiz · Acuerdo 0009 de 2024</p>
        </div>
      </footer>
    </div>
  );
}
