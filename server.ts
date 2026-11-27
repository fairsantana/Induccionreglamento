import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import type {
  ApprenticeCheckIn,
  EvaluationSubmission,
  FichaGroup,
  LiveParticipant,
  LiveRoomState,
  SenaBadgeId,
  SensitizationCapsule,
  VideoResourceConfig,
} from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'sena-induction-store.json');

interface PersistedStore {
  fichas: FichaGroup[];
  checkIns: ApprenticeCheckIn[];
  evaluations: EvaluationSubmission[];
  videos: VideoResourceConfig[];
}

const DEFAULT_FICHAS: FichaGroup[] = [
  {
    id: 'ficha-2904512',
    code: '2904512',
    programName: 'Análisis y Desarrollo de Software',
    instructorName: 'Instructor Líder de Inducción',
    jornada: 'Diurna',
    status: 'Activa',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ficha-2981034',
    code: '2981034',
    programName: 'Gestión Administrativa',
    instructorName: 'Instructor Líder de Inducción',
    jornada: 'Nocturna',
    status: 'Activa',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_VIDEOS: VideoResourceConfig[] = [
  {
    id: 'presentacion',
    title: 'Presentación Institucional SENA',
    description:
      'Recorrido por la misión, presencia regional, ambientes de formación y oportunidades de etapa productiva para nuevos aprendices.',
    youtubeUrl: '',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'himno',
    title: 'Himno Oficial del SENA',
    description:
      'Interpretación institucional del Himno del SENA (Letra: Luis Alfredo Sarmiento · Música: Daniel Marlez) con guía por estrofas.',
    youtubeUrl: 'https://www.youtube.com/watch?v=PvwEJWhSjYE',
    updatedAt: new Date().toISOString(),
  },
];

function normalizeEvaluation(raw: Partial<EvaluationSubmission>): EvaluationSubmission {
  const totalScore = Math.max(0, Math.min(100, Math.round(raw.totalScore ?? 0)));
  const correctCount = typeof raw.correctCount === 'number' ? raw.correctCount : 0;
  return {
    id: raw.id || `eval-${Date.now()}`,
    apprenticeName: raw.apprenticeName || 'Aprendiz',
    documentType: typeof raw.documentType === 'string' && raw.documentType.trim() ? raw.documentType.trim().slice(0, 10) : undefined,
    documentId: raw.documentId || '000000',
    ficha: raw.ficha || '2904512',
    totalScore,
    correctCount,
    totalQuestions: typeof raw.totalQuestions === 'number' ? raw.totalQuestions : 12,
    passed: totalScore >= 70,
    competencyBreakdown: {
      identidad: Math.round(raw.competencyBreakdown?.identidad ?? 0),
      reglamento_derechos: Math.round(raw.competencyBreakdown?.reglamento_derechos ?? 0),
      faltas_proceso: Math.round(raw.competencyBreakdown?.faltas_proceso ?? 0),
    },
    answers: Array.isArray(raw.answers) ? raw.answers : [],
    gamifiedPoints: typeof raw.gamifiedPoints === 'number' ? raw.gamifiedPoints : correctCount * 100,
    maxStreak: typeof raw.maxStreak === 'number' ? raw.maxStreak : 0,
    timeBonusPoints: typeof raw.timeBonusPoints === 'number' ? raw.timeBonusPoints : 0,
    elapsedSeconds: typeof raw.elapsedSeconds === 'number' ? raw.elapsedSeconds : 0,
    badges: Array.isArray(raw.badges) ? (raw.badges as SenaBadgeId[]) : [],
    submittedAt: raw.submittedAt || new Date().toISOString(),
  };
}

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_FILE)) {
    const initial: PersistedStore = {
      fichas: DEFAULT_FICHAS,
      checkIns: [],
      evaluations: [],
      videos: DEFAULT_VIDEOS,
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const evaluations = Array.isArray(parsed.evaluations)
      ? parsed.evaluations.map(normalizeEvaluation)
      : [];
    const fichas =
      Array.isArray(parsed.fichas) && parsed.fichas.length > 0
        ? parsed.fichas
        : DEFAULT_FICHAS;
    const checkIns = Array.isArray(parsed.checkIns) ? parsed.checkIns : [];
    const videos =
      Array.isArray(parsed.videos) && parsed.videos.length >= 2
        ? parsed.videos
        : DEFAULT_VIDEOS;
    return { fichas, checkIns, evaluations, videos };
  } catch {
    return {
      fichas: DEFAULT_FICHAS,
      checkIns: [],
      evaluations: [],
      videos: DEFAULT_VIDEOS,
    };
  }
}

function saveStore(current: PersistedStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(current, null, 2), 'utf-8');
}

const store = ensureStore();

function upsertApprenticeCheckIn(
  apprenticeName: string,
  documentId: string,
  fichaCode: string,
  evaluation?: EvaluationSubmission,
  documentType?: string,
  contactEmail?: string
): ApprenticeCheckIn {
  const cleanDoc = documentId.trim().slice(0, 30);
  const cleanFicha = fichaCode.trim().slice(0, 20);
  const cleanName = apprenticeName.trim().slice(0, 80);
  const cleanDocType = documentType?.trim().slice(0, 10) || undefined;
  const cleanEmail = contactEmail?.trim().slice(0, 120) || undefined;
  const now = new Date().toISOString();

  // Auto-create ficha if it does not exist yet
  if (!store.fichas.some((f) => f.code === cleanFicha)) {
    store.fichas.push({
      id: `ficha-${cleanFicha}`,
      code: cleanFicha,
      programName: 'Programa de Formación SENA',
      instructorName: 'Instructor SENA',
      jornada: 'Diurna',
      status: 'Activa',
      createdAt: now,
    });
  }

  let existing = store.checkIns.find(
    (c) => c.documentId.toLowerCase() === cleanDoc.toLowerCase() && c.ficha === cleanFicha
  );

  if (existing) {
    existing.apprenticeName = cleanName;
    if (cleanDocType) existing.documentType = cleanDocType;
    if (cleanEmail) existing.contactEmail = cleanEmail;
    existing.lastSeenAt = now;
    if (!evaluation) {
      existing.visitsCount += 1;
    }
    if (evaluation) {
      existing.evaluated = true;
      existing.lastScore = evaluation.totalScore;
      existing.lastGamifiedPoints = evaluation.gamifiedPoints;
    }
  } else {
    existing = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      apprenticeName: cleanName,
      documentType: cleanDocType,
      documentId: cleanDoc,
      contactEmail: cleanEmail,
      ficha: cleanFicha,
      firstSeenAt: now,
      lastSeenAt: now,
      visitsCount: 1,
      evaluated: Boolean(evaluation),
      lastScore: evaluation ? evaluation.totalScore : null,
      lastGamifiedPoints: evaluation ? evaluation.gamifiedPoints : null,
    };
    store.checkIns.push(existing);
  }

  saveStore(store);
  return existing;
}

// Server-side instructor session store & credential verification
interface ActiveInstructorToken {
  username: string;
  displayName: string;
  expiresAt: number;
}

const instructorTokens = new Map<string, ActiveInstructorToken>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function verifyInstructorCredentials(username: string, password: string): boolean {
  const expectedUser = (process.env.INSTRUCTOR_USERNAME || 'SENA123').trim();
  const expectedPass = process.env.INSTRUCTOR_PASSWORD || 'SENA123';
  const userMatches = crypto.timingSafeEqual(sha256Digest(username.trim()), sha256Digest(expectedUser));
  const passMatches = crypto.timingSafeEqual(sha256Digest(password), sha256Digest(expectedPass));
  return userMatches && passMatches;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim() || null;
}

function getValidInstructorSession(token: string | null | undefined): ActiveInstructorToken | null {
  if (!token) return null;
  const session = instructorTokens.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    instructorTokens.delete(token);
    return null;
  }
  return session;
}

function requireInstructorAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = getValidInstructorSession(token);
  if (!session) {
    res.status(401).json({ error: 'Sesión de instructor requerida o expirada.' });
    return;
  }
  next();
}

// Authoritative real-time room state
const rooms = new Map<string, LiveRoomState>();

interface ClientMeta {
  ws: WebSocket;
  participantId: string;
  roomCode: string;
  role: 'instructor' | 'apprentice';
  name: string;
}

const clients = new Map<WebSocket, ClientMeta>();

function normalizeRoomCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20) || 'SENA-2026';
}

function getOrCreateRoom(roomCode: string, ficha = '2904512', instructorName = 'Instructor SENA'): LiveRoomState {
  const code = normalizeRoomCode(roomCode);
  let room = rooms.get(code);
  if (!room) {
    room = {
      roomCode: code,
      ficha: ficha.trim() || '2904512',
      instructorName: instructorName.trim() || 'Instructor SENA',
      status: 'waiting',
      activeCapsule: null,
      votes: {},
      voteCounts: {},
      participants: [],
      reflections: [],
      history: [],
      updatedAt: new Date().toISOString(),
    };
    rooms.set(code, room);
  }
  return room;
}

getOrCreateRoom('SENA-2026', '2904512', 'Instructor Líder de Inducción');

function recalculateVoteCounts(room: LiveRoomState): void {
  const counts: Record<string, number> = {};
  if (room.activeCapsule) {
    for (const opt of room.activeCapsule.options) {
      counts[opt.id] = 0;
    }
  }
  for (const optionId of Object.values(room.votes)) {
    counts[optionId] = (counts[optionId] ?? 0) + 1;
  }
  room.voteCounts = counts;
}

function broadcastEvent(type: string, payload: unknown): void {
  const encoded = JSON.stringify({ type, payload });
  for (const meta of clients.values()) {
    if (meta.ws.readyState === WebSocket.OPEN) {
      meta.ws.send(encoded);
    }
  }
}

function broadcastRoomState(roomCode: string): void {
  const room = rooms.get(roomCode);
  if (!room) return;
  const payload = JSON.stringify({ type: 'room:state', payload: room });
  for (const meta of clients.values()) {
    if (meta.roomCode === roomCode && meta.ws.readyState === WebSocket.OPEN) {
      meta.ws.send(payload);
    }
  }
}

function computeAnalytics(items: EvaluationSubmission[], checkInsSubset: ApprenticeCheckIn[]) {
  const total = items.length;
  const checkInCount = checkInsSubset.length;
  const evaluatedDocs = new Set(items.map((i) => `${i.ficha}::${i.documentId.toLowerCase()}`));
  const coverageRate =
    checkInCount > 0 ? Math.min(100, Math.round((evaluatedDocs.size / checkInCount) * 100)) : 0;

  if (total === 0) {
    return {
      totalSubmissions: 0,
      totalCheckIns: checkInCount,
      coverageRate,
      averageScore: 0,
      averageGamifiedPoints: 0,
      passRate: 0,
      competencyAverages: {
        identidad: 0,
        reglamento_derechos: 0,
        faltas_proceso: 0,
      },
      fichas: [] as string[],
      weakestCompetency: null as string | null,
    };
  }

  let scoreSum = 0;
  let pointsSum = 0;
  let passedCount = 0;
  let idSum = 0;
  let regSum = 0;
  let falSum = 0;
  const fichaSet = new Set<string>();

  for (const item of items) {
    scoreSum += item.totalScore;
    pointsSum += item.gamifiedPoints;
    if (item.passed) passedCount += 1;
    idSum += item.competencyBreakdown.identidad;
    regSum += item.competencyBreakdown.reglamento_derechos;
    falSum += item.competencyBreakdown.faltas_proceso;
    fichaSet.add(item.ficha);
  }

  const competencyAverages = {
    identidad: Math.round(idSum / total),
    reglamento_derechos: Math.round(regSum / total),
    faltas_proceso: Math.round(falSum / total),
  };

  const entries: [string, number][] = [
    ['Identidad y Cultura SENA', competencyAverages.identidad],
    ['Derechos, Deberes y Prohibiciones', competencyAverages.reglamento_derechos],
    ['Faltas y Debido Proceso', competencyAverages.faltas_proceso],
  ];
  entries.sort((a, b) => a[1] - b[1]);

  return {
    totalSubmissions: total,
    totalCheckIns: checkInCount,
    coverageRate,
    averageScore: Math.round(scoreSum / total),
    averageGamifiedPoints: Math.round(pointsSum / total),
    passRate: Math.round((passedCount / total) * 100),
    competencyAverages,
    fichas: Array.from(fichaSet).sort(),
    weakestCompetency: entries[0]?.[0] ?? null,
  };
}

function buildFichaComparison() {
  return store.fichas.map((f) => {
    const groupEvals = store.evaluations.filter((e) => e.ficha === f.code);
    const groupCheckIns = store.checkIns.filter((c) => c.ficha === f.code);
    const analytics = computeAnalytics(groupEvals, groupCheckIns);
    return {
      ...f,
      checkInCount: groupCheckIns.length,
      evaluationCount: groupEvals.length,
      coverageRate: analytics.coverageRate,
      averageScore: analytics.averageScore,
      averageGamifiedPoints: analytics.averageGamifiedPoints,
      passRate: analytics.passRate,
    };
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      activeRooms: rooms.size,
      fichas: store.fichas.length,
      checkIns: store.checkIns.length,
      evaluations: store.evaluations.length,
    });
  });

  // Instructor authentication endpoints
  app.post('/api/auth/instructor', (req, res) => {
    const body = req.body as { username?: string; password?: string };
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Ingresa usuario y contraseña de instructor.' });
      return;
    }

    if (!verifyInstructorCredentials(username, password)) {
      res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const displayName = 'Instructor SENA';
    instructorTokens.set(token, {
      username,
      displayName,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      token,
      username,
      displayName,
      authenticatedAt: new Date().toISOString(),
    });
  });

  app.get('/api/auth/session', (req, res) => {
    const session = getValidInstructorSession(extractBearerToken(req));
    if (!session) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json({
      valid: true,
      username: session.username,
      displayName: session.displayName,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      instructorTokens.delete(token);
    }
    res.json({ ok: true });
  });

  // Multi-ficha management
  app.get('/api/fichas', (_req, res) => {
    res.json({ fichas: buildFichaComparison() });
  });

  app.post('/api/fichas', requireInstructorAuth, (req, res) => {
    const body = req.body as Partial<FichaGroup>;
    const code = String(body.code ?? '').trim().slice(0, 20);
    const programName = String(body.programName ?? '').trim().slice(0, 120);
    const instructorName = String(body.instructorName ?? 'Instructor SENA').trim().slice(0, 80);
    const jornada =
      body.jornada === 'Nocturna' || body.jornada === 'Mixta' || body.jornada === 'Virtual'
        ? body.jornada
        : 'Diurna';

    if (!code || !programName) {
      res.status(400).json({ error: 'Código de ficha y programa de formación son obligatorios.' });
      return;
    }
    if (store.fichas.some((f) => f.code === code)) {
      res.status(409).json({ error: `La ficha ${code} ya se encuentra registrada.` });
      return;
    }

    const created: FichaGroup = {
      id: `ficha-${code}-${Date.now()}`,
      code,
      programName,
      instructorName,
      jornada,
      status: 'Activa',
      createdAt: new Date().toISOString(),
    };
    store.fichas.unshift(created);
    saveStore(store);
    broadcastEvent('ficha:updated', created);
    res.status(201).json(created);
  });

  app.patch('/api/fichas/:code', requireInstructorAuth, (req, res) => {
    const { code } = req.params;
    const target = store.fichas.find((f) => f.code === code);
    if (!target) {
      res.status(404).json({ error: 'Ficha no encontrada.' });
      return;
    }
    const body = req.body as Partial<FichaGroup>;
    if (body.status === 'Activa' || body.status === 'Cerrada') {
      target.status = body.status;
    }
    if (typeof body.programName === 'string' && body.programName.trim()) {
      target.programName = body.programName.trim().slice(0, 120);
    }
    saveStore(store);
    broadcastEvent('ficha:updated', target);
    res.json(target);
  });

  // Apprentice check-in / attendance log
  app.get('/api/checkins', (req, res) => {
    const fichaFilter = typeof req.query.ficha === 'string' ? req.query.ficha.trim() : '';
    const filtered =
      fichaFilter && fichaFilter !== 'TODAS'
        ? store.checkIns.filter((c) => c.ficha === fichaFilter)
        : store.checkIns;
    res.json({
      checkIns: [...filtered].sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt)),
    });
  });

  app.post('/api/checkins', (req, res) => {
    const body = req.body as {
      apprenticeName?: string;
      documentType?: string;
      documentId?: string;
      contactEmail?: string;
      ficha?: string;
    };
    if (!body.apprenticeName?.trim() || !body.documentId?.trim() || !body.ficha?.trim()) {
      res.status(400).json({ error: 'Nombre, documento y número de ficha son obligatorios.' });
      return;
    }
    const targetFicha = store.fichas.find((f) => f.code === body.ficha?.trim());
    if (targetFicha && targetFicha.status === 'Cerrada') {
      res.status(403).json({ error: `La ficha ${targetFicha.code} está cerrada para nuevos ingresos.` });
      return;
    }
    const checkIn = upsertApprenticeCheckIn(
      body.apprenticeName,
      body.documentId,
      body.ficha,
      undefined,
      body.documentType,
      body.contactEmail
    );
    broadcastEvent('checkin:recorded', checkIn);
    res.status(201).json(checkIn);
  });

  // Video configuration
  app.get('/api/videos', (_req, res) => {
    res.json({ videos: store.videos });
  });

  app.put('/api/videos', requireInstructorAuth, (req, res) => {
    const body = req.body as { id?: 'presentacion' | 'himno'; youtubeUrl?: string; title?: string; description?: string };
    if (body.id !== 'presentacion' && body.id !== 'himno') {
      res.status(400).json({ error: 'Identificador de video inválido.' });
      return;
    }
    const target = store.videos.find((v) => v.id === body.id);
    if (!target) {
      res.status(404).json({ error: 'Recurso de video no encontrado.' });
      return;
    }
    if (typeof body.youtubeUrl === 'string') {
      target.youtubeUrl = body.youtubeUrl.trim().slice(0, 300);
    }
    if (typeof body.title === 'string' && body.title.trim()) {
      target.title = body.title.trim().slice(0, 120);
    }
    if (typeof body.description === 'string' && body.description.trim()) {
      target.description = body.description.trim().slice(0, 280);
    }
    target.updatedAt = new Date().toISOString();
    saveStore(store);
    broadcastEvent('videos:updated', store.videos);
    res.json(target);
  });

  // Evaluations & Gamified Leaderboard
  app.get('/api/evaluations', (req, res) => {
    const fichaFilter = typeof req.query.ficha === 'string' ? req.query.ficha.trim() : '';
    const filtered =
      fichaFilter && fichaFilter !== 'TODAS'
        ? store.evaluations.filter((e) => e.ficha === fichaFilter)
        : store.evaluations;
    const filteredCheckIns =
      fichaFilter && fichaFilter !== 'TODAS'
        ? store.checkIns.filter((c) => c.ficha === fichaFilter)
        : store.checkIns;

    const allFichas = Array.from(
      new Set([
        ...store.fichas.map((f) => f.code),
        ...store.evaluations.map((e) => e.ficha),
        ...store.checkIns.map((c) => c.ficha),
      ])
    ).sort();

    // Best attempt per apprentice for leaderboard ranking
    const bestByApprentice = new Map<string, EvaluationSubmission>();
    for (const ev of filtered) {
      const key = `${ev.ficha}::${ev.documentId.toLowerCase()}`;
      const prev = bestByApprentice.get(key);
      if (
        !prev ||
        ev.gamifiedPoints > prev.gamifiedPoints ||
        (ev.gamifiedPoints === prev.gamifiedPoints && ev.elapsedSeconds < prev.elapsedSeconds)
      ) {
        bestByApprentice.set(key, ev);
      }
    }

    const leaderboard = Array.from(bestByApprentice.values()).sort((a, b) => {
      if (b.gamifiedPoints !== a.gamifiedPoints) return b.gamifiedPoints - a.gamifiedPoints;
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      return a.elapsedSeconds - b.elapsedSeconds;
    });

    res.json({
      submissions: [...filtered].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
      leaderboard,
      analytics: computeAnalytics(filtered, filteredCheckIns),
      checkIns: [...filteredCheckIns].sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt)),
      fichaComparison: buildFichaComparison(),
      allFichas,
    });
  });

  app.post('/api/evaluations', (req, res) => {
    const body = req.body as Partial<EvaluationSubmission>;
    if (
      !body ||
      typeof body.apprenticeName !== 'string' ||
      !body.apprenticeName.trim() ||
      typeof body.documentId !== 'string' ||
      !body.documentId.trim() ||
      typeof body.ficha !== 'string' ||
      !body.ficha.trim() ||
      typeof body.totalScore !== 'number' ||
      !body.competencyBreakdown ||
      !Array.isArray(body.answers)
    ) {
      res.status(400).json({ error: 'Datos de evaluación incompletos.' });
      return;
    }

    const submission = normalizeEvaluation({
      ...body,
      id: `eval-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString(),
    });

    store.evaluations.push(submission);
    upsertApprenticeCheckIn(
      submission.apprenticeName,
      submission.documentId,
      submission.ficha,
      submission
    );
    saveStore(store);
    broadcastEvent('evaluation:submitted', submission);
    res.status(201).json(submission);
  });

  app.delete('/api/evaluations/:id', requireInstructorAuth, (req, res) => {
    const { id } = req.params;
    const prevLen = store.evaluations.length;
    store.evaluations = store.evaluations.filter((e) => e.id !== id);
    if (store.evaluations.length === prevLen) {
      res.status(404).json({ error: 'Registro no encontrado.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/rooms', (_req, res) => {
    const list = Array.from(rooms.values()).map((r) => ({
      roomCode: r.roomCode,
      ficha: r.ficha,
      instructorName: r.instructorName,
      status: r.status,
      participantCount: r.participants.length,
      activeTitle: r.activeCapsule?.title ?? null,
    }));
    res.json({ rooms: list });
  });

  app.post('/api/rooms', requireInstructorAuth, (req, res) => {
    const { roomCode, ficha, instructorName } = req.body as {
      roomCode?: string;
      ficha?: string;
      instructorName?: string;
    };
    const code = normalizeRoomCode(roomCode || `FICHA-${ficha || '2904512'}`);
    const existing = rooms.get(code);
    if (existing) {
      if (ficha) existing.ficha = ficha.trim();
      if (instructorName) existing.instructorName = instructorName.trim();
      existing.updatedAt = new Date().toISOString();
      broadcastRoomState(code);
      res.json(existing);
      return;
    }
    const created = getOrCreateRoom(code, ficha || '2904512', instructorName || 'Instructor SENA');
    res.status(201).json(created);
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as { type: string; payload?: Record<string, unknown> };
        const payload = msg.payload ?? {};

        if (msg.type === 'room:join') {
          const roomCode = normalizeRoomCode(String(payload.roomCode ?? 'SENA-2026'));
          const requestedInstructor = payload.role === 'instructor';
          const socketToken = typeof payload.token === 'string' ? payload.token : null;
          const validInstructor = requestedInstructor && Boolean(getValidInstructorSession(socketToken));
          const role = validInstructor ? 'instructor' : 'apprentice';
          const name =
            String(payload.name ?? (role === 'instructor' ? 'Instructor SENA' : 'Aprendiz'))
              .trim()
              .slice(0, 60) || 'Participante';
          const ficha = payload.ficha ? String(payload.ficha).trim().slice(0, 20) : undefined;
          const participantId = String(
            payload.participantId ?? `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
          );

          const prev = clients.get(ws);
          if (prev) {
            const prevRoom = rooms.get(prev.roomCode);
            if (prevRoom) {
              prevRoom.participants = prevRoom.participants.filter((p) => p.id !== prev.participantId);
              broadcastRoomState(prev.roomCode);
            }
          }

          const room = getOrCreateRoom(roomCode, ficha || '2904512', role === 'instructor' ? name : undefined);
          if (role === 'instructor') {
            room.instructorName = name;
            if (ficha) room.ficha = ficha;
          }

          const existingIdx = room.participants.findIndex((p) => p.id === participantId);
          const participant: LiveParticipant = {
            id: participantId,
            name,
            role,
            ficha,
            joinedAt: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            room.participants[existingIdx] = participant;
          } else {
            room.participants.push(participant);
          }

          clients.set(ws, { ws, participantId, roomCode, role, name });
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(roomCode);
          return;
        }

        const meta = clients.get(ws);
        if (!meta) return;
        const room = rooms.get(meta.roomCode);
        if (!room) return;

        if (msg.type === 'instructor:launch_capsule' && meta.role === 'instructor') {
          const capsule = payload.capsule as SensitizationCapsule | undefined;
          if (!capsule || !capsule.id || !Array.isArray(capsule.options)) return;
          room.activeCapsule = capsule;
          room.status = 'voting';
          room.votes = {};
          room.reflections = [];
          recalculateVoteCounts(room);
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(room.roomCode);
          return;
        }

        if (msg.type === 'apprentice:vote') {
          if (!room.activeCapsule || room.status !== 'voting') return;
          const optionId = String(payload.optionId ?? '');
          const validOption = room.activeCapsule.options.some((o) => o.id === optionId);
          if (!validOption) return;
          room.votes[meta.participantId] = optionId;
          recalculateVoteCounts(room);
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(room.roomCode);
          return;
        }

        if (msg.type === 'apprentice:reflect') {
          if (!room.activeCapsule) return;
          const text = String(payload.text ?? '').trim().slice(0, 280);
          if (!text) return;
          const reflectionId = `ref-${meta.participantId}-${room.activeCapsule.id}`;
          const existingIdx = room.reflections.findIndex((r) => r.id === reflectionId);
          const entry = {
            id: reflectionId,
            participantId: meta.participantId,
            participantName: meta.name,
            text,
            createdAt: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            room.reflections[existingIdx] = entry;
          } else {
            room.reflections.unshift(entry);
          }
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(room.roomCode);
          return;
        }

        if (msg.type === 'instructor:reveal_answer' && meta.role === 'instructor') {
          if (!room.activeCapsule) return;
          room.status = 'revealed';
          const totalVotes = Object.keys(room.votes).length;
          const correctCount = Object.values(room.votes).filter(
            (optId) => optId === room.activeCapsule?.correctOptionId
          ).length;
          const correctPercentage = totalVotes > 0 ? Math.round((correctCount / totalVotes) * 100) : 0;

          const alreadyRecorded = room.history.some(
            (h) =>
              h.capsuleTitle === room.activeCapsule?.title &&
              h.completedAt.slice(0, 16) === new Date().toISOString().slice(0, 16)
          );
          if (!alreadyRecorded) {
            room.history.unshift({
              capsuleTitle: room.activeCapsule.title,
              category: room.activeCapsule.category,
              articleReference: room.activeCapsule.articleReference,
              totalVotes,
              correctPercentage,
              completedAt: new Date().toISOString(),
            });
          }
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(room.roomCode);
          return;
        }

        if (msg.type === 'instructor:reset_round' && meta.role === 'instructor') {
          room.status = 'waiting';
          room.activeCapsule = null;
          room.votes = {};
          room.voteCounts = {};
          room.reflections = [];
          room.updatedAt = new Date().toISOString();
          broadcastRoomState(room.roomCode);
        }
      } catch {
        // Ignore malformed payloads cleanly
      }
    });

    ws.on('close', () => {
      const meta = clients.get(ws);
      if (!meta) return;
      clients.delete(ws);
      const room = rooms.get(meta.roomCode);
      if (room) {
        room.participants = room.participants.filter((p) => p.id !== meta.participantId);
        room.updatedAt = new Date().toISOString();
        broadcastRoomState(meta.roomCode);
      }
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Inducción SENA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
