import { WORDS_GENERAL, WORDS_SPICY } from './words'
import { WORDS_FEMALE, WORDS_FEMALE_SPICY, WORDS_MALE, WORDS_MALE_SPICY } from './words-gender'

export const TEAM_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#06b6d4', '#a855f7', '#ec4899']

export type Team = {
  id: number
  name: string
  color: string
  players: string[]
  position: number
  /** indexul jucătorului care explică data viitoare */
  nextExplainer: number
  /** pachetul de cuvinte pe care îl explică echipa (doar în modul Fete vs Băieți) */
  wordPool?: WordPool
  /** câți jucători ghicesc într-o tură; restul stau pe bară */
  maxGuessers?: number
}

export type Mode = 'classic' | 'gender'
export type WordPool = 'general' | 'female' | 'male'

export type Settings = {
  turnSeconds: number
  boardLength: number
  includeSpicy: boolean
  /** lipsă la jocurile salvate înainte de modul Fete vs Băieți = clasic */
  mode?: Mode
}

export type WordResult = {
  word: string
  result: 'guessed' | 'skipped'
  /** echipa care a ghicit (relevant în tura „toate echipele”) */
  teamId: number | null
}

export type Turn = {
  teamId: number
  explainer: string
  guessers: string[]
  /** jucători care stau pe bară tura asta */
  bench?: string[]
  allPlay: boolean
  results: WordResult[]
  currentWord: string
  /** timestamp (ms) la care expiră timpul; null dacă e pe pauză */
  endsAt: number | null
  /** ms rămase când e pe pauză */
  remainingMs: number
  lastWord: { word: string; teamId: number | null } | null
}

export type Phase = 'board' | 'ready' | 'playing' | 'lastword' | 'summary' | 'finished'

export type Snapshot = {
  teams: Team[]
  currentTeam: number
  round: number
  finalRound: boolean
}

export type Game = {
  settings: Settings
  teams: Team[]
  specialCells: number[]
  currentTeam: number
  round: number
  /** o echipă a trecut de final; runda se termină ca toți să aibă același număr de ture */
  finalRound: boolean
  deck: string[]
  deckPos: number
  /** pachete separate pe echipă în modul Fete vs Băieți */
  decks?: Partial<Record<WordPool, { cards: string[]; pos: number }>>
  phase: Phase
  turn: Turn | null
  lastTurnSummary: string | null
  undo: Snapshot | null
  winners: number[]
}

const STORAGE_KEY = 'alias-ro-v1'

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Căsuțe speciale rare: aproximativ una la 12-13, cu poziție aleatoare în fiecare segment. */
export function makeSpecialCells(length: number): number[] {
  const count = Math.max(2, Math.round(length / 13))
  const seg = length / (count + 1)
  const cells: number[] = []
  for (let i = 1; i <= count; i++) {
    const center = seg * i
    const jitter = Math.round((Math.random() - 0.5) * seg * 0.6)
    const c = Math.min(length - 2, Math.max(3, Math.round(center + jitter)))
    if (!cells.some((x) => Math.abs(x - c) < 7)) cells.push(c)
  }
  return cells.sort((a, b) => a - b)
}

const POOLS: Record<WordPool, [string[], string[]]> = {
  general: [WORDS_GENERAL, WORDS_SPICY],
  female: [WORDS_FEMALE, WORDS_FEMALE_SPICY],
  male: [WORDS_MALE, WORDS_MALE_SPICY],
}

export function buildDeck(includeSpicy: boolean, pool: WordPool = 'general'): string[] {
  const [base, spicy] = POOLS[pool]
  return shuffle(includeSpicy ? [...base, ...spicy] : base)
}

export const isGenderMode = (g: Game) => g.settings.mode === 'gender'

export type NewTeam = {
  name: string
  players: string[]
  color?: string
  wordPool?: WordPool
  maxGuessers?: number
}

export function newGame(teams: NewTeam[], settings: Settings): Game {
  const gender = settings.mode === 'gender'
  const decks: Game['decks'] = {}
  if (gender) {
    for (const t of teams) {
      const pool = t.wordPool ?? 'general'
      decks[pool] = { cards: buildDeck(settings.includeSpicy, pool), pos: 0 }
    }
  }
  return {
    settings,
    teams: teams.map((t, i) => ({
      id: i,
      name: t.name,
      color: t.color ?? TEAM_COLORS[i % TEAM_COLORS.length],
      players: t.players,
      position: 0,
      nextExplainer: 0,
      wordPool: t.wordPool,
      maxGuessers: t.maxGuessers,
    })),
    specialCells: gender ? [] : makeSpecialCells(settings.boardLength),
    decks,
    currentTeam: 0,
    round: 1,
    finalRound: false,
    deck: buildDeck(settings.includeSpicy),
    deckPos: 0,
    phase: 'board',
    turn: null,
    lastTurnSummary: null,
    undo: null,
    winners: [],
  }
}

export function drawWord(g: Game, teamId: number): Game & { drawn: string } {
  const pool = g.teams[teamId]?.wordPool
  if (isGenderMode(g) && pool) {
    let d = g.decks?.[pool] ?? { cards: buildDeck(g.settings.includeSpicy, pool), pos: 0 }
    if (d.pos >= d.cards.length) d = { cards: buildDeck(g.settings.includeSpicy, pool), pos: 0 }
    return { ...g, decks: { ...g.decks, [pool]: { cards: d.cards, pos: d.pos + 1 } }, drawn: d.cards[d.pos] }
  }
  let deck = g.deck
  let pos = g.deckPos
  if (pos >= deck.length) {
    deck = buildDeck(g.settings.includeSpicy)
    pos = 0
  }
  return { ...g, deck, deckPos: pos + 1, drawn: deck[pos] }
}

export const isSpecial = (g: Game, cell: number) => g.specialCells.includes(cell)

export function prepareTurn(g: Game): Game {
  const team = g.teams[g.currentTeam]
  const n = team.players.length
  const explainerIdx = team.nextExplainer % n
  const explainer = team.players[explainerIdx]
  // ceilalți jucători, în ordinea rotației, începând cu cel de după explicator
  const others = Array.from({ length: n - 1 }, (_, k) => team.players[(explainerIdx + 1 + k) % n])
  const k = team.maxGuessers ?? others.length
  const guessers = others.slice(0, k)
  const bench = others.slice(k)
  return {
    ...g,
    phase: 'ready',
    turn: {
      teamId: team.id,
      explainer,
      guessers,
      bench,
      allPlay: isSpecial(g, team.position),
      results: [],
      currentWord: '',
      endsAt: null,
      remainingMs: g.settings.turnSeconds * 1000,
      lastWord: null,
    },
  }
}

export function startTurn(g: Game): Game {
  if (!g.turn) return g
  const d = drawWord(g, g.turn.teamId)
  const { drawn, ...rest } = d
  return {
    ...rest,
    phase: 'playing',
    turn: { ...g.turn, currentWord: drawn, endsAt: Date.now() + g.turn.remainingMs },
  }
}

export function answer(g: Game, result: 'guessed' | 'skipped', teamId: number | null): Game {
  if (!g.turn || g.phase !== 'playing') return g
  const d = drawWord(g, g.turn.teamId)
  const { drawn, ...rest } = d
  return {
    ...rest,
    turn: {
      ...g.turn,
      results: [...g.turn.results, { word: g.turn.currentWord, result, teamId }],
      currentWord: drawn,
    },
  }
}

export function pause(g: Game): Game {
  if (!g.turn || g.turn.endsAt === null) return g
  return {
    ...g,
    turn: { ...g.turn, remainingMs: Math.max(0, g.turn.endsAt - Date.now()), endsAt: null },
  }
}

export function resume(g: Game): Game {
  if (!g.turn || g.turn.endsAt !== null) return g
  return { ...g, turn: { ...g.turn, endsAt: Date.now() + g.turn.remainingMs } }
}

export function timeUp(g: Game): Game {
  if (!g.turn || g.phase !== 'playing') return g
  // Fete vs Băieți: fără ultimul cuvânt, se trece direct la rezumat
  if (isGenderMode(g)) {
    return { ...g, phase: 'summary', turn: { ...g.turn, endsAt: null, remainingMs: 0, lastWord: null } }
  }
  return {
    ...g,
    phase: 'lastword',
    turn: { ...g.turn, endsAt: null, remainingMs: 0, lastWord: { word: g.turn.currentWord, teamId: null } },
  }
}

/** Puncte pe echipă rezultate din tura curentă. */
export function turnPoints(g: Game): Record<number, number> {
  const pts: Record<number, number> = {}
  for (const t of g.teams) pts[t.id] = 0
  const turn = g.turn
  if (!turn) return pts
  for (const r of turn.results) {
    if (r.result === 'guessed') {
      const id = turn.allPlay ? r.teamId : turn.teamId
      if (id !== null) pts[id] += 1
    } else {
      pts[turn.teamId] -= 1
    }
  }
  if (turn.lastWord?.teamId != null) pts[turn.lastWord.teamId] += 1
  return pts
}

function checkFinish(g: Game, teams: Team[]): Pick<Game, 'phase' | 'winners' | 'finalRound'> {
  const finalRound = g.finalRound || teams.some((t) => t.position >= g.settings.boardLength)
  const roundEnds = g.currentTeam === teams.length - 1
  if (finalRound && roundEnds) {
    const max = Math.max(...teams.map((t) => t.position))
    const winners = teams.filter((t) => t.position === max).map((t) => t.id)
    if (winners.length === 1) return { phase: 'finished', winners, finalRound }
  }
  return { phase: 'board', winners: [], finalRound }
}

export function confirmTurn(g: Game): Game {
  if (!g.turn) return g
  const pts = turnPoints(g)
  const snapshot: Snapshot = {
    teams: g.teams,
    currentTeam: g.currentTeam,
    round: g.round,
    finalRound: g.finalRound,
  }
  const teams = g.teams.map((t) => ({
    ...t,
    position: Math.max(0, t.position + pts[t.id]),
    nextExplainer: t.id === g.turn!.teamId ? t.nextExplainer + 1 : t.nextExplainer,
  }))
  const summary = teams
    .filter((t) => pts[t.id] !== 0)
    .map((t) => `${t.name}: ${pts[t.id] > 0 ? '+' : ''}${pts[t.id]}`)
    .join(' · ')
  const fin = checkFinish(g, teams)
  const nextTeam = (g.currentTeam + 1) % teams.length
  return {
    ...g,
    ...fin,
    teams,
    currentTeam: fin.phase === 'finished' ? g.currentTeam : nextTeam,
    round: nextTeam === 0 ? g.round + 1 : g.round,
    turn: null,
    lastTurnSummary: summary || 'Nicio schimbare de puncte',
    undo: snapshot,
  }
}

export function undoLastTurn(g: Game): Game {
  if (!g.undo) return g
  return {
    ...g,
    ...g.undo,
    phase: 'board',
    turn: null,
    winners: [],
    undo: null,
    lastTurnSummary: 'Ultima tură a fost anulată',
  }
}

export function adjustPosition(g: Game, teamId: number, delta: number): Game {
  return {
    ...g,
    teams: g.teams.map((t) =>
      t.id === teamId ? { ...t, position: Math.max(0, t.position + delta) } : t,
    ),
  }
}

export function save(g: Game | null) {
  try {
    if (g) localStorage.setItem(STORAGE_KEY, JSON.stringify(g))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignorăm: stocare indisponibilă */
  }
}

export function load(): Game | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Game) : null
  } catch {
    return null
  }
}
