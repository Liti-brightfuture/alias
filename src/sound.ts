// Sunete generate cu Web Audio (fără fișiere audio).
// Pe iPhone, Safari pornește audio doar după o atingere a utilizatorului,
// de aceea apelăm unlockAudio() la START și la fiecare buton din tură.

type AudioSessionNav = Navigator & { audioSession?: { type: string } }

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (ctx) return ctx
  const AC =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try {
    // iOS 17+: sunetul se aude și cu telefonul pe silențios.
    const nav = navigator as AudioSessionNav
    if (nav.audioSession) nav.audioSession.type = 'playback'
  } catch {
    /* indisponibil */
  }
  ctx = new AC()
  return ctx
}

export function unlockAudio() {
  const c = getCtx()
  if (!c) return
  if (c.state !== 'running') c.resume().catch(() => {})
  // un buffer mut, ca Safari să considere audio-ul deblocat
  const src = c.createBufferSource()
  src.buffer = c.createBuffer(1, 1, 22050)
  src.connect(c.destination)
  src.start(0)
}

function tone(c: AudioContext, freq: number, start: number, dur: number, volume = 0.6) {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'square'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
  gain.gain.setValueAtTime(volume, start + dur - 0.03)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(gain).connect(c.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

/** Semnal de final de timp: beep-beep-beeeep. */
export function playTimeUp() {
  const c = getCtx()
  if (!c) return
  if (c.state !== 'running') c.resume().catch(() => {})
  const t = c.currentTime + 0.02
  tone(c, 880, t, 0.15)
  tone(c, 880, t + 0.25, 0.15)
  tone(c, 1320, t + 0.5, 0.6)
}
