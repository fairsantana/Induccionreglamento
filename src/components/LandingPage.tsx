import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Moon,
  PlayCircle,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { ApprenticeSession, FichaGroup, InstructorSession } from '../types';
import { ResilientImage } from './ResilientImage';
import { SenaLogo } from './SenaLogo';
import { TutorialVideoModal } from './TutorialVideoModal';

export type LandingRoleChoice = 'apprentice' | 'instructor';

interface LandingPageProps {
  fichas: FichaGroup[];
  isDark: boolean;
  onToggleTheme: () => void;
  onApprenticeAuthenticated: (session: ApprenticeSession) => void;
  onInstructorAuthenticated: (session: InstructorSession) => void;
}

export function LandingPage({
  fichas,
  isDark,
  onToggleTheme,
  onApprenticeAuthenticated,
  onInstructorAuthenticated,
}: LandingPageProps) {
  const activeFichas = fichas.filter((f) => f.status === 'Activa');

  const [selectedRole, setSelectedRole] = useState<LandingRoleChoice>('apprentice');
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Apprentice identification state
  const [apprenticeName, setApprenticeName] = useState('');
  const [documentType, setDocumentType] = useState('CC');
  const [documentId, setDocumentId] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [selectedFichaOption, setSelectedFichaOption] = useState(activeFichas[0]?.code || '2904512');
  const [customFicha, setCustomFicha] = useState('');
  const [apprenticeLoading, setApprenticeLoading] = useState(false);
  const [apprenticeError, setApprenticeError] = useState<string | null>(null);

  // Instructor authentication state
  const [instructorUser, setInstructorUser] = useState('');
  const [instructorPass, setInstructorPass] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [instructorLoading, setInstructorLoading] = useState(false);
  const [instructorError, setInstructorError] = useState<string | null>(null);

  useEffect(() => {
    if (activeFichas.length > 0 && selectedFichaOption !== '__custom__') {
      const exists = activeFichas.some((f) => f.code === selectedFichaOption);
      if (!exists) {
        setSelectedFichaOption(activeFichas[0].code);
      }
    }
  }, [activeFichas, selectedFichaOption]);

  function chooseRoleAndScroll(role: LandingRoleChoice) {
    setSelectedRole(role);
    setApprenticeError(null);
    setInstructorError(null);
    const target = document.getElementById('acceso-plataforma');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleApprenticeSubmit(e: FormEvent) {
    e.preventDefault();
    const resolvedFicha =
      selectedFichaOption === '__custom__' ? customFicha.trim() : selectedFichaOption.trim();

    if (!apprenticeName.trim() || !documentId.trim() || !resolvedFicha) {
      setApprenticeError('Completa tu nombre, número de documento y número de ficha.');
      return;
    }

    setApprenticeLoading(true);
    setApprenticeError(null);
    try {
      const res = await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apprenticeName: apprenticeName.trim(),
          documentType,
          documentId: documentId.trim(),
          contactEmail: contactEmail.trim() || undefined,
          ficha: resolvedFicha,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'No fue posible registrar tu ingreso.');
      }

      onApprenticeAuthenticated({
        apprenticeName: apprenticeName.trim(),
        documentType,
        documentId: documentId.trim(),
        contactEmail: contactEmail.trim() || undefined,
        ficha: resolvedFicha,
        checkedInAt: new Date().toISOString(),
      });
    } catch (err) {
      setApprenticeError(err instanceof Error ? err.message : 'Error de conexión al validar ingreso.');
    } finally {
      setApprenticeLoading(false);
    }
  }

  async function handleInstructorSubmit(e: FormEvent) {
    e.preventDefault();
    if (!instructorUser.trim() || !instructorPass) {
      setInstructorError('Ingresa usuario y contraseña para continuar.');
      return;
    }

    setInstructorLoading(true);
    setInstructorError(null);
    try {
      const res = await fetch('/api/auth/instructor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: instructorUser.trim(),
          password: instructorPass,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'Credenciales inválidas.');
      }
      const data = (await res.json()) as InstructorSession;
      onInstructorAuthenticated(data);
    } catch (err) {
      setInstructorError(err instanceof Error ? err.message : 'Error de conexión.');
    } finally {
      setInstructorLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] dark:bg-[#0B1412] text-[#0F1F1C] dark:text-[#EFF5F2] transition-colors duration-300">
      {/* Top Bar: 3 zones separated by gap-8 */}
      <header className="bg-white dark:bg-[#111E1B] border-b border-[#DDE5E0] dark:border-[#223631] sticky top-0 z-30 transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#inicio"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#00324D] dark:text-[#7CC4E8] whitespace-nowrap shrink-0"
          >
            <SenaLogo className="w-7 h-7 shrink-0" />
            <span>Inducción SENA</span>
          </a>

          <nav
            aria-label="Navegación de inicio"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F524C] dark:text-[#B4C7BF]"
          >
            <a href="#inicio" className="whitespace-nowrap shrink-0 hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] transition-colors">
              Inicio
            </a>
            <a href="#acceso-plataforma" className="whitespace-nowrap shrink-0 hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] transition-colors">
              Ingreso por Rol
            </a>
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="whitespace-nowrap shrink-0 hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] transition-colors cursor-pointer"
            >
              Video Tutorial
            </button>
            <a href="#modulos-plataforma" className="whitespace-nowrap shrink-0 hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] transition-colors">
              Módulos
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => chooseRoleAndScroll(selectedRole)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ingresar
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#DDE5E0] dark:border-[#29403A] bg-[#F8FAF9] dark:bg-[#162622] hover:bg-[#EDF2EE] dark:hover:bg-[#1E332D] text-[#0F1F1C] dark:text-[#EFF5F2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#00324D]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
        {/* Section 1: Hero Split */}
        <section id="inicio" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch scroll-mt-24">
          <div className="lg:col-span-6 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-10 flex flex-col justify-between transition-colors duration-300">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741]">
                Servicio Nacional de Aprendizaje · Plataforma de Inducción
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight leading-[1.12] text-balance">
                Apropiación de la Identidad SENA y el Reglamento del Aprendiz
              </h1>
              <p className="text-[15px] text-[#3F524C] dark:text-[#B4C7BF] leading-relaxed max-w-xl">
                Espacio interactivo para procesos de inducción por ficha. El aprendiz recorre símbolos, videos institucionales, casos del Acuerdo 0009 de 2024 y evaluación gamificada; el instructor dirige la sensibilización en vivo y consulta analítica en tiempo real.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => chooseRoleAndScroll('apprentice')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Ingresar como Aprendiz</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => chooseRoleAndScroll('instructor')}
                  className="px-4 py-2.5 border border-[#DDE5E0] dark:border-[#29403A] hover:bg-[#F1F5F2] dark:hover:bg-[#182B26] text-[#00324D] dark:text-[#7CC4E8] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Acceso Instructores
                </button>
                <button
                  type="button"
                  onClick={() => setTutorialOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#B6D9BE] dark:border-[#2A5C3B] bg-[#EEF6F0] dark:bg-[#142D1E] hover:bg-[#E1F0E5] dark:hover:bg-[#1A3B27] text-[#1E5B00] dark:text-[#96EE75] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ver Video Tutorial</span>
                </button>
              </div>
              <p className="text-xs text-[#546861] dark:text-[#96ACA3]">
                Normativa actualizada al Acuerdo SENA 0009 de 2024 · Seguimiento por número de ficha
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden min-h-[260px] lg:min-h-[380px]">
            <ResilientImage
              src="/src/assets/images/hero_sena_induction_1795551741931.jpg"
              alt="Aprendices SENA en ambiente de formación tecnológica durante jornada de inducción"
              className="w-full h-full lg:h-full object-cover"
              fallbackTitle="Ambiente de Formación SENA"
            />
          </div>
        </section>

        {/* Section 2: Role Selector & Validated Access Gateway */}
        <section
          id="acceso-plataforma"
          aria-labelledby="acceso-heading"
          className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl p-6 sm:p-8 lg:p-10 scroll-mt-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Role Switcher & Role Permissions Preview */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1.5">
                  Paso 1 · Selecciona tu perfil
                </p>
                <h2 id="acceso-heading" className="text-2xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight text-balance">
                  Acceso diferenciado por rol
                </h2>
                <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] mt-2 leading-relaxed">
                  Al validar tus datos o credenciales ingresarás directamente al entorno habilitado para tu perfil.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('apprentice');
                    setInstructorError(null);
                  }}
                  aria-pressed={selectedRole === 'apprentice'}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                    selectedRole === 'apprentice'
                      ? 'bg-[#EEF6F0] dark:bg-[#142D1E] border-[#267300] dark:border-[#6EE741]'
                      : 'bg-[#F8FAF9] dark:bg-[#162622] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <GraduationCap
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      selectedRole === 'apprentice'
                        ? 'text-[#267300] dark:text-[#6EE741]'
                        : 'text-[#546861] dark:text-[#96ACA3]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Soy Aprendiz SENA</p>
                    <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-0.5">
                      Registro con identificación básica y número de ficha.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('instructor');
                    setApprenticeError(null);
                  }}
                  aria-pressed={selectedRole === 'instructor'}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                    selectedRole === 'instructor'
                      ? 'bg-[#EAF3F8] dark:bg-[#112A36] border-[#00324D] dark:border-[#7CC4E8]'
                      : 'bg-[#F8FAF9] dark:bg-[#162622] border-[#DDE5E0] dark:border-[#29403A] hover:border-[#00324D]/40 dark:hover:border-[#7CC4E8]/40'
                  }`}
                >
                  <ShieldCheck
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      selectedRole === 'instructor'
                        ? 'text-[#00324D] dark:text-[#7CC4E8]'
                        : 'text-[#546861] dark:text-[#96ACA3]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">Soy Instructor SENA</p>
                    <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-0.5">
                      Acceso protegido con usuario y contraseña institucional.
                    </p>
                  </div>
                </button>
              </div>

              {/* Role Capabilities Summary */}
              <div className="pt-4 border-t border-[#E6ECE8] dark:border-[#223631] space-y-2.5">
                <p className="text-xs font-semibold text-[#00324D] dark:text-[#7CC4E8]">
                  {selectedRole === 'apprentice'
                    ? 'Opciones habilitadas para el Aprendiz:'
                    : 'Opciones habilitadas para el Instructor:'}
                </p>
                <ul className="space-y-2 text-xs text-[#3F524C] dark:text-[#B4C7BF]">
                  {(selectedRole === 'apprentice'
                    ? [
                        'Identidad institucional, historia, símbolos y videos del SENA.',
                        'Guía interactiva y simulador de casos del Acuerdo 0009 de 2024.',
                        'Evaluación diagnóstica gamificada con insignias y podio de tu ficha.',
                        'Sala en vivo para votar dilemas y enviar compromisos al instructor.',
                      ]
                    : [
                        'Gestión de múltiples fichas de formación y registro de asistencia.',
                        'Analítica por competencias, podio gamificado y exportación CSV.',
                        'Consola en tiempo real para proyectar y moderar cápsulas en aula.',
                        'Configuración de videos de YouTube y vista previa de evaluación.',
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#267300] dark:text-[#6EE741] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column: Role-specific Identification / Login Form */}
            <div className="lg:col-span-7 bg-[#F8FAF9] dark:bg-[#162622] border border-[#E2EAE5] dark:border-[#29403A] rounded-xl p-6 sm:p-8">
              {selectedRole === 'apprentice' ? (
                <form onSubmit={handleApprenticeSubmit} className="space-y-5">
                  <div className="pb-4 border-b border-[#E2EAE5] dark:border-[#29403A] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">
                        Paso 2 · Datos básicos de identificación
                      </p>
                      <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                        Ingreso de Aprendiz a Inducción
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTutorialOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#B6D9BE] dark:border-[#2A5C3B] bg-[#EEF6F0] dark:bg-[#142D1E] hover:bg-[#E1F0E5] dark:hover:bg-[#1A3B27] text-[#1E5B00] dark:text-[#96EE75] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Manual en video</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label htmlFor="landing-apprentice-name" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Nombre completo
                      </label>
                      <input
                        id="landing-apprentice-name"
                        type="text"
                        required
                        value={apprenticeName}
                        onChange={(e) => setApprenticeName(e.target.value)}
                        placeholder="Ej. María Fernanda Torres"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                      />
                    </div>

                    <div>
                      <label htmlFor="landing-doc-type" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Tipo de documento
                      </label>
                      <select
                        id="landing-doc-type"
                        value={documentType}
                        onChange={(e) => setDocumentType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                      >
                        <option value="CC">Cédula de Ciudadanía (CC)</option>
                        <option value="TI">Tarjeta de Identidad (TI)</option>
                        <option value="CE">Cédula de Extranjería (CE)</option>
                        <option value="PPT">Permiso por Protección Temporal (PPT)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="landing-doc-id" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Número de documento
                      </label>
                      <input
                        id="landing-doc-id"
                        type="text"
                        required
                        value={documentId}
                        onChange={(e) => setDocumentId(e.target.value)}
                        placeholder="Ej. 1020845123"
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                      />
                    </div>

                    <div className={selectedFichaOption === '__custom__' ? '' : 'sm:col-span-2'}>
                      <label htmlFor="landing-ficha-select" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Número de ficha
                      </label>
                      <select
                        id="landing-ficha-select"
                        value={selectedFichaOption}
                        onChange={(e) => setSelectedFichaOption(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                      >
                        {activeFichas.map((f) => (
                          <option key={f.id} value={f.code}>
                            {f.code} · {f.programName}
                          </option>
                        ))}
                        <option value="__custom__">Otra ficha (ingresar número manualmente)</option>
                      </select>
                    </div>

                    {selectedFichaOption === '__custom__' && (
                      <div>
                        <label htmlFor="landing-custom-ficha" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                          Escribe tu número de ficha
                        </label>
                        <input
                          id="landing-custom-ficha"
                          type="text"
                          required
                          value={customFicha}
                          onChange={(e) => setCustomFicha(e.target.value)}
                          placeholder="Ej. 3012456"
                          className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <label htmlFor="landing-email" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Correo electrónico (opcional)
                      </label>
                      <input
                        id="landing-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="aprendiz@soy.sena.edu.co"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#267300] dark:focus:border-[#6EE741]"
                      />
                    </div>
                  </div>

                  {apprenticeError && (
                    <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                      {apprenticeError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={apprenticeLoading}
                    className="w-full py-3 px-4 bg-[#267300] hover:bg-[#1E5B00] dark:bg-[#2F8A00] dark:hover:bg-[#39A900] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{apprenticeLoading ? 'Registrando ingreso...' : 'Registrar Ingreso y Entrar como Aprendiz'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleInstructorSubmit} className="space-y-5">
                  <div className="pb-4 border-b border-[#E2EAE5] dark:border-[#29403A] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[#00324D] dark:text-[#7CC4E8] mb-1">
                        Paso 2 · Validación de credenciales
                      </p>
                      <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                        Ingreso al Panel de Instructor
                      </h3>
                    </div>
                    <Lock className="w-5 h-5 text-[#00324D] dark:text-[#7CC4E8]" aria-hidden="true" />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="landing-inst-user" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Usuario de instructor
                      </label>
                      <input
                        id="landing-inst-user"
                        type="text"
                        required
                        autoComplete="username"
                        value={instructorUser}
                        onChange={(e) => setInstructorUser(e.target.value)}
                        placeholder="Ingresa tu usuario"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#00324D] dark:focus:border-[#7CC4E8]"
                      />
                    </div>

                    <div>
                      <label htmlFor="landing-inst-pass" className="block text-xs font-semibold text-[#2C3E38] dark:text-[#C5D4CD] mb-1.5">
                        Contraseña
                      </label>
                      <div className="relative">
                        <input
                          id="landing-inst-pass"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={instructorPass}
                          onChange={(e) => setInstructorPass(e.target.value)}
                          placeholder="Ingresa tu contraseña"
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#29403A] rounded-lg text-[#0F1F1C] dark:text-[#EFF5F2] placeholder:text-[#6B7F78] dark:placeholder:text-[#7A9188] focus:outline-none focus:border-[#00324D] dark:focus:border-[#7CC4E8]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#546861] dark:text-[#96ACA3] hover:text-[#0F1F1C] dark:hover:text-[#EFF5F2] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {instructorError && (
                    <p role="alert" className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                      {instructorError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={instructorLoading}
                    className="w-full py-3 px-4 bg-[#00324D] hover:bg-[#002338] dark:bg-[#165A7D] dark:hover:bg-[#1B6E99] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{instructorLoading ? 'Validando acceso...' : 'Validar e Ingresar como Instructor'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Section 3: Platform Capabilities Showcase (Asymmetric Bento) */}
        <section id="modulos-plataforma" aria-labelledby="modulos-heading" className="space-y-6 scroll-mt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#267300] dark:text-[#6EE741] mb-1">
              Componentes del Proceso de Inducción
            </p>
            <h2 id="modulos-heading" className="text-2xl font-semibold text-[#0F1F1C] dark:text-[#EFF5F2] tracking-tight text-balance">
              Cuatro experiencias articuladas para el ambiente de formación
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-6 bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden flex flex-col">
              <div className="h-52 overflow-hidden">
                <ResilientImage
                  src="/src/assets/images/card_identidad_sena_1795551742234.jpg"
                  alt="Cultura e identidad SENA en talleres de formación"
                  className="w-full h-full object-cover"
                  fallbackTitle="Identidad SENA"
                />
              </div>
              <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-[#267300] dark:text-[#6EE741] mb-1">01. Identidad e Historia</p>
                  <h3 className="text-lg font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                    Símbolos, himno, historia y modelo FPI
                  </h3>
                  <p className="text-sm text-[#495C56] dark:text-[#A4B9B1] mt-1.5 leading-relaxed">
                    Explorador interactivo del escudo, bandera, logosímbolo, himno y reseña histórica junto con la biblioteca audiovisual institucional.
                  </p>
                </div>
              </div>
            </article>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              <article className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-5 items-stretch">
                <div className="sm:col-span-2 h-40 sm:h-auto overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/card_reglamento_aprendiz_1795551742841.jpg"
                    alt="Estudio del Reglamento del Aprendiz en ambiente SENA"
                    className="w-full h-full object-cover"
                    fallbackTitle="Reglamento SENA"
                  />
                </div>
                <div className="sm:col-span-3 p-5 flex flex-col justify-center">
                  <p className="text-xs font-mono text-[#00324D] dark:text-[#7CC4E8] mb-1">02. Acuerdo 0009 de 2024</p>
                  <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                    Reglamento y simulador de casos
                  </h3>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1 leading-relaxed">
                    Derechos, deberes, prohibiciones y análisis de situaciones reales con fundamento normativo vigente.
                  </p>
                </div>
              </article>

              <article className="bg-white dark:bg-[#111E1B] border border-[#DDE5E0] dark:border-[#223631] rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-5 items-stretch">
                <div className="sm:col-span-2 h-40 sm:h-auto overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/card_sensibilizacion_vivo_1795551742320.jpg"
                    alt="Sensibilización en vivo y evaluación diagnóstica"
                    className="w-full h-full object-cover"
                    fallbackTitle="Sensibilización y Evaluación"
                  />
                </div>
                <div className="sm:col-span-3 p-5 flex flex-col justify-center">
                  <p className="text-xs font-mono text-[#267300] dark:text-[#6EE741] mb-1">03 · 04. Evaluación y Aula en Vivo</p>
                  <h3 className="text-base font-semibold text-[#0F1F1C] dark:text-[#EFF5F2]">
                    Reto gamificado y sala sincrónica
                  </h3>
                  <p className="text-xs text-[#495C56] dark:text-[#A4B9B1] mt-1 leading-relaxed">
                    Puntos por racha y tiempo, insignias SENA, ranking por ficha, registro de asistencia y debates en tiempo real.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white dark:bg-[#111E1B] border-t border-[#DDE5E0] dark:border-[#223631] mt-12 transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#546861] dark:text-[#96ACA3]">
          <div className="flex items-center gap-2.5">
            <SenaLogo className="w-6 h-6 shrink-0" />
            <p>Inducción SENA Interactiva · Apoyo pedagógico para instructores y aprendices.</p>
          </div>
          <p className="font-mono">Reglamento del Aprendiz · Acuerdo 0009 de 2024</p>
        </div>
      </footer>

      <TutorialVideoModal isOpen={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </div>
  );
}
