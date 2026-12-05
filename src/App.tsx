import { useEffect, useState } from 'react'
import {
  TEAM_COLORS,
  adjustPosition,
  answer,
  confirmTurn,
  load,
  newGame,
  pause,
  prepareTurn,
  resume,
  save,
  startTurn,
  timeUp,
  turnPoints,
  undoLastTurn,
  type Game,
  type Mode,
  type NewTeam,
  type Settings,
  type Team,
} from './game'
import { WORDS_GENERAL, WORDS_SPICY } from './words'
import { WORDS_FEMALE, WORDS_FEMALE_SPICY, WORDS_MALE, WORDS_MALE_SPICY } from './words-gender'
import { playTimeUp, unlockAudio } from './sound'

type Update = (fn: (g: Game) => Game) => void

export default function App() {
  const [game, setGameState] = useState<Game | null>(() => load())

  const setGame = (g: Game | null) => {
    save(g)
    setGameState(g)
  }
  const update: Update = (fn) =>
    setGameState((prev) => {
      if (!prev) return prev
      const next = fn(prev)
      save(next)
      return next
    })

  if (!game) return <Setup onStart={setGame} />

  switch (game.phase) {
    case 'board':
      return <BoardScreen game={game} update={update} onNewGame={() => setGame(null)} />
    case 'ready':
      return <ReadyScreen game={game} update={update} />
    case 'playing':
      return <PlayScreen game={game} update={update} />
    case 'lastword':
      return <LastWordScreen game={game} update={update} />
    case 'summary':
      return <SummaryScreen game={game} update={update} />
    case 'finished':
      return <FinishedScreen game={game} update={update} onNewGame={() => setGame(null)} />
  }
}

/* ───────────────────────── Setup ───────────────────────── */

const SETUP_KEY = 'alias-ro-setup'
const SETUP_KEY_GENDER = 'alias-ro-setup-gender'
const MODE_KEY = 'alias-ro-mode'
type SetupTeam = { name: string; players: string[] }

const GIRLS_COLOR = '#ec4899'
const BOYS_COLOR = '#3b82f6'
/** Fetele explică cuvinte de băieți, băieții explică cuvinte de fete. */
const GENDER_META = [
  { color: GIRLS_COLOR, wordPool: 'male' as const, label: 'explică cuvinte de băieți' },
  { color: BOYS_COLOR, wordPool: 'female' as const, label: 'explică cuvinte de fete' },
]
const defaultGenderTeams = (): SetupTeam[] => [
  { name: 'Fete', players: ['', '', ''] },
  { name: 'Băieți', players: ['', '', '', ''] },
]

function readJson<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

function defaultTeams(n: number, prev: SetupTeam[] = []): SetupTeam[] {
  return Array.from({ length: n }, (_, i) => prev[i] ?? { name: `Echipa ${i + 1}`, players: ['', ''] })
}

function Setup({ onStart }: { onStart: (g: Game) => void }) {
  type Saved = { teams: SetupTeam[]; settings: Settings }
  const saved = readJson<Saved>(SETUP_KEY)
  const savedGender = readJson<Saved>(SETUP_KEY_GENDER)

  const [mode, setMode] = useState<Mode>(readJson<Mode>(MODE_KEY) ?? 'classic')
  const gender = mode === 'gender'
  const [classicTeams, setClassicTeams] = useState<SetupTeam[]>(saved?.teams ?? defaultTeams(4))
  const [genderTeams, setGenderTeams] = useState<SetupTeam[]>(savedGender?.teams ?? defaultGenderTeams())
  const teams = gender ? genderTeams : classicTeams
  const setTeams = gender ? setGenderTeams : setClassicTeams
  const [settings, setSettings] = useState<Settings>(
    (gender ? savedGender?.settings : saved?.settings) ??
      saved?.settings ?? { turnSeconds: 60, boardLength: 50, includeSpicy: true },
  )

  const setTeam = (i: number, t: SetupTeam) => setTeams(teams.map((x, j) => (j === i ? t : x)))
  const colorOf = (i: number) => (gender ? GENDER_META[i].color : TEAM_COLORS[i])
  const maxPlayers = gender ? 6 : 4

  const start = () => {
    const clean: SetupTeam[] = teams.map((t, i) => ({
      name: t.name.trim() || (gender ? defaultGenderTeams()[i].name : `Echipa ${i + 1}`),
      players: t.players.map((p, j) => p.trim() || `Jucător ${j + 1}`),
    }))
    const s: Settings = { ...settings, mode }
    localStorage.setItem(gender ? SETUP_KEY_GENDER : SETUP_KEY, JSON.stringify({ teams: clean, settings: s }))
    localStorage.setItem(MODE_KEY, JSON.stringify(mode))
    const full: NewTeam[] = gender
      ? clean.map((t, i) => ({ ...t, color: GENDER_META[i].color, wordPool: GENDER_META[i].wordPool, maxGuessers: 2 }))
      : clean
    onStart(newGame(full, s))
  }

  const spicyCounts = gender
    ? `${WORDS_FEMALE.length} de fete + ${WORDS_MALE.length} de băieți, plus ${WORDS_FEMALE_SPICY.length + WORDS_MALE_SPICY.length} deocheate`
    : `${WORDS_GENERAL.length} normale + ${WORDS_SPICY.length} deocheate`

  return (
    <div className="screen setup">
      <h1 className="logo">ALIAS</h1>
      <p className="subtitle">Explică fără să spui cuvântul!</p>

      <div className="mode-switch">
        <button className={`btn ${!gender ? 'active' : ''}`} onClick={() => setMode('classic')}>
          Clasic
        </button>
        <button className={`btn ${gender ? 'active' : ''}`} onClick={() => setMode('gender')}>
          Fete vs Băieți
        </button>
      </div>

      <section className="card">
        <div className="row between">
          <h2>Echipe</h2>
          {!gender && <div className="stepper">
            <button disabled={teams.length <= 2} onClick={() => setTeams(teams.slice(0, -1))}>−</button>
            <span>{teams.length}</span>
            <button disabled={teams.length >= 6} onClick={() => setTeams(defaultTeams(teams.length + 1, teams))}>+</button>
          </div>}
        </div>
        {teams.map((t, i) => (
          <div key={i} className="team-edit" style={{ borderColor: colorOf(i) }}>
            <input
              className="team-name"
              value={t.name}
              placeholder={`Echipa ${i + 1}`}
              onChange={(e) => setTeam(i, { ...t, name: e.target.value })}
            />
            {gender && (
              <small className="muted">
                {GENDER_META[i].label} · la fiecare tură: 1 explică, 2 ghicesc
                {t.players.length > 3 ? `, ${t.players.length - 3} pe bară` : ''}
              </small>
            )}
            {t.players.map((p, j) => (
              <input
                key={j}
                value={p}
                placeholder={`Jucător ${j + 1}`}
                onChange={(e) =>
                  setTeam(i, { ...t, players: t.players.map((x, k) => (k === j ? e.target.value : x)) })
                }
              />
            ))}
            <div className="row small-actions">
              {t.players.length < maxPlayers && (
                <button className="link" onClick={() => setTeam(i, { ...t, players: [...t.players, ''] })}>
                  + jucător
                </button>
              )}
              {t.players.length > (gender ? 3 : 2) && (
                <button className="link" onClick={() => setTeam(i, { ...t, players: t.players.slice(0, -1) })}>
                  − jucător
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Setări</h2>
        <label className="row between">
          <span>Durata turei</span>
          <select
            value={settings.turnSeconds}
            onChange={(e) => setSettings({ ...settings, turnSeconds: Number(e.target.value) })}
          >
            {[30, 45, 60, 90, 120].map((s) => (
              <option key={s} value={s}>{s} sec</option>
            ))}
          </select>
        </label>
        <label className="row between">
          <span>Lungimea tablei</span>
          <select
            value={settings.boardLength}
            onChange={(e) => setSettings({ ...settings, boardLength: Number(e.target.value) })}
          >
            <option value={30}>Scurtă (30)</option>
            <option value={40}>Normală (40)</option>
            <option value={50}>Lungă (50)</option>
            <option value={60}>Foarte lungă (60)</option>
          </select>
        </label>
        <label className="row between">
          <span>
            Include cuvinte deocheate 🌶️
            <small className="muted block">
              {spicyCounts}
            </small>
          </span>
          <input
            type="checkbox"
            checked={settings.includeSpicy}
            onChange={(e) => setSettings({ ...settings, includeSpicy: e.target.checked })}
          />
        </label>
      </section>

      <details className="card rules">
        <summary>Reguli pe scurt</summary>
        <ul>
          <li>Explici cuvântul colegilor fără să-l spui, fără rădăcina lui și fără limbi străine.</li>
          <li><b>Ghicit</b> = +1 căsuță. <b>Sărit</b> sau greșeală = −1 căsuță.</li>
          {gender ? (
            <>
              <li>Fetele își explică între ele <b>cuvinte de băieți</b>, iar băieții <b>cuvinte de fete</b>.</li>
              <li>La fiecare tură, 1 jucător explică și 2 ghicesc. Dacă echipa are mai mulți, ceilalți stau pe bară și <b>nu au voie să ajute</b>.</li>
              <li>Rotația e automată: fiecare explică pe rând și fiecare stă pe bară pe rând.</li>
              <li>Când expiră timpul, cuvântul de pe ecran nu se mai punctează.</li>
            </>
          ) : (
            <>
              <li>Când expiră timpul, <b>ultimul cuvânt</b> îl poate ghici oricine; punctul merge la echipa care l-a ghicit.</li>
              <li>Pe căsuțele ★ ghicesc <b>toate echipele</b>; fiecare cuvânt merge la echipa care îl ghicește prima.</li>
              <li>Explicatorul se schimbă la fiecare tură în cadrul echipei.</li>
            </>
          )}
          <li>Când o echipă ajunge la final, runda se termină ca toate echipele să aibă același număr de ture. Câștigă cea mai avansată.</li>
        </ul>
      </details>

      <button className="btn primary big" onClick={start}>Începe jocul</button>
    </div>
  )
}

/* ───────────────────────── Tabla ───────────────────────── */

function Board({ game }: { game: Game }) {
  const L = game.settings.boardLength
  const cols = 6
  const cells = Array.from({ length: L + 1 }, (_, i) => i)
  const rows: number[][] = []
  for (let i = 0; i < cells.length; i += cols) {
    const r = cells.slice(i, i + cols)
    rows.push(rows.length % 2 === 1 ? r.reverse() : r)
  }
  return (
    <div className="board">
      {rows.map((r, ri) => (
        <div key={ri} className={`board-row ${ri % 2 === 1 ? 'rev' : ''}`}>
          {r.map((c) => {
            const special = game.specialCells.includes(c)
            const here = game.teams.filter((t) => Math.min(t.position, L) === c)
            const occupied =
              here.length > 0
                ? {
                    background: `linear-gradient(135deg, ${here
                      .map((t, i) => `${t.color} ${(i / here.length) * 100}% ${((i + 1) / here.length) * 100}%`)
                      .join(', ')})`,
                  }
                : undefined
            return (
              <div
                key={c}
                style={occupied}
                className={`cell ${special ? 'special' : ''} ${c === 0 ? 'start' : ''} ${c === L ? 'finish' : ''} ${here.length ? 'occupied' : ''}`}
              >
                <span className="cell-num">{c === 0 ? 'START' : c === L ? '🏁' : special ? '★' : c}</span>
                <div className="tokens">
                  {here.map((t) => (
                    <span key={t.id} className="token" style={{ background: t.color }} title={t.name}>
                      {t.id + 1}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function BoardScreen({ game, update, onNewGame }: { game: Game; update: Update; onNewGame: () => void }) {
  const [admin, setAdmin] = useState(false)
  const team = game.teams[game.currentTeam]
  const preview = prepareTurn(game).turn!
  const special = preview.allPlay

  return (
    <div className="screen">
      <header className="row between">
        <span className="muted">Runda {game.round}{game.finalRound ? ' · ultima rundă!' : ''}</span>
        <button className="btn ghost" onClick={() => setAdmin(true)}>⚙️ Admin</button>
      </header>

      {game.lastTurnSummary && <div className="toast">{game.lastTurnSummary}</div>}

      <Board game={game} />

      <TeamList game={game} />

      <div className="next card" style={{ borderColor: team.color }}>
        <div className="muted">Urmează</div>
        <div className="next-team" style={{ color: team.color }}>{team.name}</div>
        <div>Explică <b>{preview.explainer}</b> · ghicesc <b>{preview.guessers.join(', ')}</b></div>
        {!!preview.bench?.length && <div className="muted">Stă pe bară: <b>{preview.bench.join(', ')}</b></div>}
        {special && <div className="badge">★ Căsuță specială: ghicesc toate echipele!</div>}
      </div>

      <button className="btn primary big" onClick={() => update(prepareTurn)}>Pregătiți-vă</button>

      {admin && <AdminPanel game={game} update={update} onClose={() => setAdmin(false)} onNewGame={onNewGame} />}
    </div>
  )
}

function TeamList({ game, highlight }: { game: Game; highlight?: number[] }) {
  const sorted = [...game.teams].sort((a, b) => b.position - a.position)
  return (
    <div className="team-list">
      {sorted.map((t) => (
        <div key={t.id} className={`team-row ${highlight?.includes(t.id) ? 'win' : ''}`}>
          <span className="token big" style={{ background: t.color }}>{t.id + 1}</span>
          <span className="grow">
            <b>{t.name}</b>
            <small className="muted"> {t.players.join(' & ')}</small>
          </span>
          <span className="pos">{t.position}</span>
        </div>
      ))}
    </div>
  )
}

function AdminPanel({
  game,
  update,
  onClose,
  onNewGame,
}: {
  game: Game
  update: Update
  onClose: () => void
  onNewGame: () => void
}) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-body" onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <h2>Admin</h2>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
        <p className="muted">Modifică manual pozițiile pe tablă.</p>
        {game.teams.map((t: Team) => (
          <div key={t.id} className="row between admin-row">
            <span className="row">
              <span className="dot" style={{ background: t.color }} /> {t.name}
            </span>
            <div className="stepper">
              <button onClick={() => update((g) => adjustPosition(g, t.id, -1))}>−</button>
              <span>{t.position}</span>
              <button onClick={() => update((g) => adjustPosition(g, t.id, +1))}>+</button>
            </div>
          </div>
        ))}

        <h3>Cine urmează</h3>
        <select
          value={game.currentTeam}
          onChange={(e) => update((g) => ({ ...g, currentTeam: Number(e.target.value) }))}
        >
          {game.teams.map((t, i) => (
            <option key={t.id} value={i}>{t.name}</option>
          ))}
        </select>

        <div className="admin-actions">
          <button
            className="btn"
            disabled={!game.undo}
            onClick={() => {
              update(undoLastTurn)
              onClose()
            }}
          >
            ↩️ Anulează ultima tură
          </button>
          <button
            className="btn danger"
            onClick={() => {
              if (confirm('Sigur începi un joc nou? Progresul se pierde.')) onNewGame()
            }}
          >
            Joc nou
          </button>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── Tura ───────────────────────── */

function ReadyScreen({ game, update }: { game: Game; update: Update }) {
  const turn = game.turn!
  const team = game.teams[turn.teamId]
  return (
    <div className="screen center" style={{ ['--team' as string]: team.color }}>
      <div className="ready-team" style={{ color: team.color }}>{team.name}</div>
      <div className="ready-line">
        Explică <b>{turn.explainer}</b>
      </div>
      <div className="ready-line">
        {turn.allPlay || turn.guessers.length > 1 ? 'Ghicesc' : 'Ghicește'} {turn.allPlay ? <b>toată lumea!</b> : <b>{turn.guessers.join(', ')}</b>}
      </div>
      {!!turn.bench?.length && (
        <div className="bench">
          🪑 Stă pe bară: <b>{turn.bench.join(', ')}</b>
          <small className="block">nu are voie să ajute</small>
        </div>
      )}
      {team.wordPool && team.wordPool !== 'general' && (
        <div className="muted">Cuvinte de {team.wordPool === 'female' ? 'fete 💄' : 'băieți 🔧'}</div>
      )}
      {turn.allPlay && (
        <div className="badge">★ Căsuță specială: toate echipele pot ghici. Admin-ul alege cine a ghicit fiecare cuvânt.</div>
      )}
      <p className="muted">Dă telefonul explicatorului. Ceilalți nu se uită la ecran!</p>
      <button
        className="btn primary huge"
        onClick={() => {
          unlockAudio()
          update(startTurn)
        }}
      >
        START ({game.settings.turnSeconds}s)
      </button>
      <button className="btn ghost" onClick={() => update((g) => ({ ...g, phase: 'board', turn: null }))}>
        Înapoi la tablă
      </button>
    </div>
  )
}

function useRemaining(game: Game) {
  const turn = game.turn!
  const calc = () => (turn.endsAt === null ? turn.remainingMs : Math.max(0, turn.endsAt - Date.now()))
  const [ms, setMs] = useState(calc)
  useEffect(() => {
    setMs(calc())
    if (turn.endsAt === null) return
    const id = setInterval(() => setMs(calc()), 100)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn.endsAt, turn.remainingMs])
  return ms
}

function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null
    const nav = navigator as Navigator & {
      wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> }
    }
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {})
    return () => {
      lock?.release().catch(() => {})
    }
  }, [])
}

function PlayScreen({ game, update }: { game: Game; update: Update }) {
  const turn = game.turn!
  const team = game.teams[turn.teamId]
  const ms = useRemaining(game)
  const secs = Math.ceil(ms / 1000)
  const paused = turn.endsAt === null
  useWakeLock()

  useEffect(() => {
    if (!paused && ms <= 0) {
      playTimeUp()
      update(timeUp)
    }
  }, [ms, paused, update])

  const guessed = turn.results.filter((r) => r.result === 'guessed').length
  const skipped = turn.results.length - guessed
  const total = game.settings.turnSeconds * 1000
  const pct = Math.max(0, Math.min(100, (ms / total) * 100))

  return (
    <div className={`screen play ${secs <= 5 && !paused ? 'urgent' : ''}`}>
      <div className="timer-bar">
        <div className="timer-fill" style={{ width: `${pct}%`, background: team.color }} />
      </div>
      <div className="row between">
        <span className="timer">{secs}s</span>
        <span className="counts">
          <span className="ok">✓ {guessed}</span> <span className="bad">✗ {skipped}</span>
        </span>
        <button className="btn ghost" onClick={() => {
            unlockAudio()
            update(paused ? resume : pause)
          }}>
          {paused ? '▶ Continuă' : 'Pauză'}
        </button>
      </div>

      <div className="word-wrap">
        {paused ? <div className="word paused">Pauză</div> : <div className="word">{turn.currentWord}</div>}
        {turn.allPlay && <div className="badge">★ Ghicesc toate echipele</div>}
      </div>

      {turn.allPlay ? (
        <div className="allplay-buttons">
          {game.teams.map((t) => (
            <button
              key={t.id}
              disabled={paused}
              className="btn team-btn"
              style={{ background: t.color }}
              onClick={() => {
                unlockAudio()
                update((g) => answer(g, 'guessed', t.id))
              }}
            >
              ✓ {t.name}
            </button>
          ))}
          <button
            disabled={paused}
            className="btn skip wide"
            onClick={() => {
              unlockAudio()
                update((g) => answer(g, 'skipped', null))
            }}
          >
            ✗ Sari (−1 pentru {team.name})
          </button>
        </div>
      ) : (
        <div className="play-buttons">
          <button
            disabled={paused}
            className="btn skip"
            onClick={() => {
              unlockAudio()
                update((g) => answer(g, 'skipped', null))
            }}
          >
            ✗ Sari
          </button>
          <button
            disabled={paused}
            className="btn ok"
            onClick={() => {
              unlockAudio()
                update((g) => answer(g, 'guessed', turn.teamId))
            }}
          >
            ✓ Ghicit
          </button>
        </div>
      )}
    </div>
  )
}

function LastWordScreen({ game, update }: { game: Game; update: Update }) {
  const turn = game.turn!
  const pick = (teamId: number | null) =>
    update((g) => ({
      ...g,
      phase: 'summary',
      turn: { ...g.turn!, lastWord: { word: g.turn!.currentWord, teamId } },
    }))
  return (
    <div className="screen center">
      <div className="timeup">⏰ Timpul a expirat!</div>
      <div className="muted">Ultimul cuvânt, poate ghici oricine:</div>
      <div className="word">{turn.currentWord}</div>
      <div className="muted">Cine l-a ghicit primul?</div>
      <div className="allplay-buttons">
        {game.teams.map((t) => (
          <button key={t.id} className="btn team-btn" style={{ background: t.color }} onClick={() => pick(t.id)}>
            {t.name}
          </button>
        ))}
        <button className="btn wide" onClick={() => pick(null)}>Nimeni</button>
      </div>
    </div>
  )
}

function SummaryScreen({ game, update }: { game: Game; update: Update }) {
  const turn = game.turn!
  const team = game.teams[turn.teamId]
  const pts = turnPoints(game)

  const setResult = (i: number, patch: Partial<(typeof turn.results)[number]>) =>
    update((g) => ({
      ...g,
      turn: { ...g.turn!, results: g.turn!.results.map((r, j) => (j === i ? { ...r, ...patch } : r)) },
    }))

  return (
    <div className="screen">
      <h2 style={{ color: team.color }}>Rezumat: {team.name}</h2>
      <p className="muted">Atinge un cuvânt ca să corectezi ✓ / ✗.</p>
      <div className="results">
        {turn.results.length === 0 && <div className="muted">Niciun cuvânt.</div>}
        {turn.results.map((r, i) => (
          <div key={i} className={`result ${r.result}`}>
            <button
              className="result-word"
              onClick={() =>
                setResult(i, {
                  result: r.result === 'guessed' ? 'skipped' : 'guessed',
                  teamId: r.result === 'guessed' ? null : (r.teamId ?? turn.teamId),
                })
              }
            >
              {r.result === 'guessed' ? '✓' : '✗'} {r.word}
            </button>
            {turn.allPlay && r.result === 'guessed' && (
              <select value={r.teamId ?? ''} onChange={(e) => setResult(i, { teamId: Number(e.target.value) })}>
                {game.teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            )}
          </div>
        ))}
        {turn.lastWord && (
          <div className="result last">
            <span className="result-word">⏰ {turn.lastWord.word}</span>
            <select
              value={turn.lastWord.teamId ?? ''}
              onChange={(e) =>
                update((g) => ({
                  ...g,
                  turn: {
                    ...g.turn!,
                    lastWord: {
                      ...g.turn!.lastWord!,
                      teamId: e.target.value === '' ? null : Number(e.target.value),
                    },
                  },
                }))
              }
            >
              <option value="">Nimeni</option>
              {game.teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="card">
        {game.teams
          .filter((t) => pts[t.id] !== 0 || t.id === turn.teamId)
          .map((t) => (
            <div key={t.id} className="row between">
              <span className="row">
                <span className="dot" style={{ background: t.color }} /> {t.name}
              </span>
              <b className={pts[t.id] >= 0 ? 'ok' : 'bad'}>
                {pts[t.id] > 0 ? '+' : ''}
                {pts[t.id]}
              </b>
            </div>
          ))}
      </div>

      <button className="btn primary big" onClick={() => update(confirmTurn)}>Confirmă și mută pionii</button>
    </div>
  )
}

function FinishedScreen({ game, update, onNewGame }: { game: Game; update: Update; onNewGame: () => void }) {
  const winner = game.teams[game.winners[0]]
  return (
    <div className="screen center">
      <div className="trophy">🏆</div>
      <div className="ready-team" style={{ color: winner.color }}>{winner.name}</div>
      <div className="ready-line">{winner.players.join(' & ')} au câștigat!</div>
      <TeamList game={game} highlight={game.winners} />
      <button className="btn primary big" onClick={onNewGame}>Joc nou</button>
      <button className="btn ghost" disabled={!game.undo} onClick={() => update(undoLastTurn)}>
        ↩️ Anulează ultima tură
      </button>
    </div>
  )
}
