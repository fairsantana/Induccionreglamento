export type CompetencyId = 'identidad' | 'reglamento_derechos' | 'faltas_proceso';

export type SenaBadgeId =
  | 'identidad_sena'
  | 'guardian_reglamento'
  | 'debido_proceso'
  | 'racha_imparable';

export interface CompetencyBreakdown {
  identidad: number;
  reglamento_derechos: number;
  faltas_proceso: number;
}

export interface EvaluationAnswerRecord {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  competency: CompetencyId;
}

export interface EvaluationSubmission {
  id: string;
  apprenticeName: string;
  documentType?: string;
  documentId: string;
  ficha: string;
  totalScore: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  competencyBreakdown: CompetencyBreakdown;
  answers: EvaluationAnswerRecord[];
  gamifiedPoints: number;
  maxStreak: number;
  timeBonusPoints: number;
  elapsedSeconds: number;
  badges: SenaBadgeId[];
  submittedAt: string;
}

export interface FichaGroup {
  id: string;
  code: string;
  programName: string;
  instructorName: string;
  jornada: 'Diurna' | 'Nocturna' | 'Mixta' | 'Virtual';
  status: 'Activa' | 'Cerrada';
  createdAt: string;
}

export interface ApprenticeCheckIn {
  id: string;
  apprenticeName: string;
  documentType?: string;
  documentId: string;
  contactEmail?: string;
  ficha: string;
  firstSeenAt: string;
  lastSeenAt: string;
  visitsCount: number;
  evaluated: boolean;
  lastScore: number | null;
  lastGamifiedPoints: number | null;
}

export interface VideoResourceConfig {
  id: 'presentacion' | 'himno';
  title: string;
  description: string;
  youtubeUrl: string;
  updatedAt: string;
}

export interface ApprenticeSession {
  apprenticeName: string;
  documentType?: string;
  documentId: string;
  contactEmail?: string;
  ficha: string;
  checkedInAt: string;
}

export interface InstructorSession {
  token: string;
  username: string;
  displayName: string;
  authenticatedAt: string;
}

export interface SensitizationOption {
  id: string;
  label: string;
}

export interface SensitizationCapsule {
  id: string;
  title: string;
  category: string;
  scenario: string;
  question: string;
  options: SensitizationOption[];
  correctOptionId: string;
  articleReference: string;
  pedagogicalReflection: string;
  commitmentPrompt: string;
}

export interface LiveParticipant {
  id: string;
  name: string;
  role: 'instructor' | 'apprentice';
  ficha?: string;
  joinedAt: string;
}

export interface LiveReflection {
  id: string;
  participantId: string;
  participantName: string;
  text: string;
  createdAt: string;
}

export interface LiveRoundHistory {
  capsuleTitle: string;
  category: string;
  articleReference: string;
  totalVotes: number;
  correctPercentage: number;
  completedAt: string;
}

export interface LiveRoomState {
  roomCode: string;
  ficha: string;
  instructorName: string;
  status: 'waiting' | 'voting' | 'revealed';
  activeCapsule: SensitizationCapsule | null;
  votes: Record<string, string>;
  voteCounts: Record<string, number>;
  participants: LiveParticipant[];
  reflections: LiveReflection[];
  history: LiveRoundHistory[];
  updatedAt: string;
}
