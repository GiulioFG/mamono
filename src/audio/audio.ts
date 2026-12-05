import { quandoCambia, urlAsset } from "../asset/risorse.ts";
import { impostazioni, quandoCambianoImpostazioni } from "../schermi/stato.ts";
import { BRANI } from "./brani.ts";
import type { IdMusica, IdSuono } from "./elenco.ts";
import { frequenza, leggiRiga } from "./note.ts";

/**
 * Effetti e musica dell'avventura.
 *
 * Tutto ha una versione di ripiego fatta dal codice: gli effetti sono sintetizzati al momento,
 * la musica è suonata nota per nota da `brani.ts` con onde quadre e triangolari (come i chip
 * sonori delle console portatili). Un file in `asset/suoni/<id>.*` o `asset/musica/<id>.*`
 * prende il posto del ripiego, senza toccare il codice.
 *
 * Il browser fa partire l'audio solo dopo un gesto: il contesto nasce al primo suono (che arriva
 * da un tasto o da un clic), e una musica chiesta prima aspetta il primo gesto. Se Web Audio non
 * c'è o qualcosa va storto, il gioco resta muto e va avanti: un suono non vale mai un errore.
 */

interface Audio {
  ctx: AudioContext;
  effetti: GainNode;
  musica: GainNode;
}

let audioCorrente: Audio | null = null;

function audio(): Audio | null {
  try {
    if (!audioCorrente) {
      const ctx = new AudioContext();
      const effetti = ctx.createGain();
      const musica = ctx.createGain();
      effetti.connect(ctx.destination);
      musica.connect(ctx.destination);
      audioCorrente = { ctx, effetti, musica };
      regolaVolumi();
      precaricaSuoni();
    }
    if (audioCorrente.ctx.state === "suspended") void audioCorrente.ctx.resume();
    return audioCorrente;
  } catch {
    return null;
  }
}

/** I volumi in impostazioni sono 0–1; l'orecchio sente in modo logaritmico, quindi al quadrato. */
function regolaVolumi(): void {
  const i = impostazioni();
  if (audioCorrente) {
    audioCorrente.effetti.gain.value = i.effetti * i.effetti * 0.6;
    audioCorrente.musica.gain.value = i.musica * i.musica * 0.45;
  }
  if (lettore) lettore.volume = Math.min(1, i.musica * i.musica);
}
quandoCambianoImpostazioni(() => {
  regolaVolumi();
  // A zero la musica si ferma davvero (niente oscillatori muti accesi); rialzata, riparte quella
  // della schermata in cui sei, senza aspettare di cambiare schermata.
  if (impostazioni().musica <= 0) {
    inCorso?.ferma();
    inCorso = null;
  } else if (richiesta && !inCorso) parti(richiesta);
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Effetti
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** I file personalizzati, decodificati una volta sola (url → buffer). */
const BUFFER = new Map<string, Promise<AudioBuffer | null>>();

function buffer(a: Audio, url: string): Promise<AudioBuffer | null> {
  let b = BUFFER.get(url);
  if (!b) {
    b = fetch(url)
      .then((r) => r.arrayBuffer())
      .then((dati) => a.ctx.decodeAudioData(dati))
      .catch(() => null);
    BUFFER.set(url, b);
  }
  return b;
}

/** Al primo suono decodifica in anticipo tutti gli effetti personalizzati: il primo clic non ritarda. */
function precaricaSuoni(): void {
  const a = audioCorrente;
  if (!a) return;
  for (const id of Object.keys(SINTESI) as IdSuono[]) {
    const url = urlAsset(`suoni/${id}`);
    if (url) void buffer(a, url);
  }
}
quandoCambia(precaricaSuoni);

function nota(a: Audio, frequenza: number, durata: number, o: { onda?: OscillatorType; fino?: number; volume?: number; ritardo?: number } = {}): void {
  const t = a.ctx.currentTime + (o.ritardo ?? 0);
  const osc = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  osc.type = o.onda ?? "square";
  osc.frequency.setValueAtTime(frequenza, t);
  if (o.fino) osc.frequency.exponentialRampToValueAtTime(o.fino, t + durata);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.volume ?? 0.3, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  osc.connect(g).connect(a.effetti);
  osc.start(t);
  osc.stop(t + durata + 0.02);
}

function rumore(a: Audio, durata: number, o: { filtro?: number; volume?: number; ritardo?: number; tipo?: BiquadFilterType } = {}): void {
  const t = a.ctx.currentTime + (o.ritardo ?? 0);
  const n = Math.max(1, Math.floor(a.ctx.sampleRate * durata));
  const buf = a.ctx.createBuffer(1, n, a.ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.ctx.createBufferSource();
  s.buffer = buf;
  const f = a.ctx.createBiquadFilter();
  f.type = o.tipo ?? "bandpass";
  f.frequency.value = o.filtro ?? 1800;
  const g = a.ctx.createGain();
  g.gain.value = o.volume ?? 0.3;
  s.connect(f).connect(g).connect(a.effetti);
  s.start(t);
}

function arpeggio(a: Audio, note: number[], passo: number, durata: number, onda: OscillatorType = "square", volume = 0.2): void {
  note.forEach((f, i) => nota(a, f, durata, { onda, volume, ritardo: i * passo }));
}

/** Gli effetti di ripiego: brevi, con le onde dei chip sonori. Frequenze in Hz. */
const SINTESI: Record<IdSuono, (a: Audio) => void> = {
  cursore: (a) => nota(a, 1320, 0.035, { volume: 0.12 }),
  conferma: (a) => arpeggio(a, [988, 1480], 0.045, 0.07, "square", 0.14),
  annulla: (a) => arpeggio(a, [740, 494], 0.045, 0.07, "square", 0.12),
  testo: (a) => nota(a, 880 + Math.random() * 60, 0.025, { volume: 0.05 }),
  urto: (a) => nota(a, 110, 0.09, { onda: "square", fino: 70, volume: 0.18 }),
  porta: (a) => {
    rumore(a, 0.18, { filtro: 600, volume: 0.25 });
    arpeggio(a, [392, 523], 0.08, 0.12, "triangle", 0.2);
  },
  pesca: (a) => rumore(a, 0.08, { filtro: 3600, volume: 0.22 }),
  carta: (a) => {
    rumore(a, 0.06, { filtro: 2400, volume: 0.25 });
    nota(a, 330, 0.08, { onda: "triangle", volume: 0.2, ritardo: 0.03 });
  },
  energia: (a) => arpeggio(a, [660, 990, 1320], 0.04, 0.09, "square", 0.1),
  evoluzione: (a) => {
    nota(a, 220, 1.0, { onda: "sawtooth", fino: 880, volume: 0.08 });
    arpeggio(a, [523, 659, 784, 1047, 1319], 0.1, 0.4, "square", 0.12);
  },
  attacco: (a) => {
    rumore(a, 0.12, { filtro: 5000, tipo: "highpass", volume: 0.2 });
    nota(a, 600, 0.12, { fino: 200, volume: 0.12 });
  },
  colpo: (a) => {
    nota(a, 180, 0.14, { onda: "square", fino: 50, volume: 0.3 });
    rumore(a, 0.1, { filtro: 800, volume: 0.35 });
  },
  "colpo-forte": (a) => {
    nota(a, 220, 0.22, { onda: "square", fino: 40, volume: 0.35 });
    rumore(a, 0.18, { filtro: 600, volume: 0.45 });
    nota(a, 1760, 0.06, { volume: 0.1, ritardo: 0.02 });
  },
  ko: (a) => arpeggio(a, [523, 392, 262, 131], 0.09, 0.16, "square", 0.18),
  moneta: (a) => arpeggio(a, [1976, 2637], 0.06, 0.12, "square", 0.1),
  premio: (a) => arpeggio(a, [784, 988, 1175, 1568], 0.06, 0.14, "triangle", 0.22),
  condizione: (a) => {
    nota(a, 300, 0.25, { onda: "sawtooth", fino: 260, volume: 0.1 });
    nota(a, 310, 0.25, { onda: "sawtooth", fino: 250, volume: 0.1 });
  },
  cura: (a) => arpeggio(a, [523, 659, 784, 1047], 0.06, 0.18, "triangle", 0.22),
  vittoria: (a) => arpeggio(a, [523, 659, 784, 1047, 784, 1047], 0.1, 0.25, "square", 0.16),
  sconfitta: (a) => arpeggio(a, [392, 370, 349, 330], 0.2, 0.35, "triangle", 0.25),
  busta: (a) => {
    rumore(a, 0.35, { filtro: 4000, volume: 0.3 });
    arpeggio(a, [440, 554, 659], 0.06, 0.12, "square", 0.1);
  },
  "carta-rara": (a) => {
    arpeggio(a, [1047, 1319, 1568, 2093, 2637], 0.07, 0.3, "square", 0.12);
    rumore(a, 0.6, { filtro: 7000, tipo: "highpass", volume: 0.08, ritardo: 0.25 });
  },
  sigillo: (a) => {
    arpeggio(a, [392, 523, 659, 784], 0.12, 0.3, "square", 0.15);
    arpeggio(a, [1047, 1319, 1568], 0.12, 0.6, "triangle", 0.2);
  },
};

/** L'ultimo istante in cui ogni suono è partito: lo stesso suono a raffica fa solo rumore. */
const ULTIMO = new Map<IdSuono, number>();
const INTERVALLO_MINIMO: Partial<Record<IdSuono, number>> = { testo: 45, cursore: 30, urto: 220, pesca: 60 };

/** Suona un effetto (il file personalizzato se c'è, altrimenti quello sintetizzato). */
export function suona(id: IdSuono): void {
  if (impostazioni().effetti <= 0) return;
  const ora = performance.now();
  if (ora - (ULTIMO.get(id) ?? -Infinity) < (INTERVALLO_MINIMO[id] ?? 0)) return;
  ULTIMO.set(id, ora);
  const a = audio();
  if (!a) return;
  try {
    const url = urlAsset(`suoni/${id}`);
    if (!url) {
      SINTESI[id](a);
      return;
    }
    void buffer(a, url).then((b) => {
      if (!b) {
        SINTESI[id](a);
        return;
      }
      const s = a.ctx.createBufferSource();
      s.buffer = b;
      s.connect(a.effetti);
      s.start();
    });
  } catch {
    // muto e avanti
  }
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Musica
// ─────────────────────────────────────────────────────────────────────────────────────────────

const NON_RIPETONO: IdMusica[] = ["vittoria", "sconfitta"];

let richiesta: IdMusica | null = null;
let inCorso: { id: IdMusica; ferma: () => void } | null = null;
let lettore: HTMLAudioElement | null = null;

/**
 * Fa partire una musica, o la ferma con null. Se è già quella che suona non ricomincia: passare
 * da una stanza all'altra dello stesso tipo non deve far ripartire il brano.
 */
export function musica(id: IdMusica | null): void {
  if (id === richiesta && (inCorso || id === null)) return;
  richiesta = id;
  inCorso?.ferma();
  inCorso = null;
  if (id !== null && impostazioni().musica > 0) parti(id);
}

function parti(id: IdMusica): void {
  const a = audioCorrente;
  if (!a || a.ctx.state !== "running") {
    // Prima di un gesto il browser non suona: riprova al primo tasto o clic.
    aspettaGesto();
    return;
  }
  avvia(a, id);
}

function avvia(a: Audio, id: IdMusica): void {
  const url = urlAsset(`musica/${id}`);
  if (url) {
    const el = new Audio(url);
    el.loop = !NON_RIPETONO.includes(id);
    lettore = el;
    regolaVolumi();
    void el.play().catch(() => undefined);
    inCorso = {
      id,
      ferma: () => {
        el.pause();
        if (lettore === el) lettore = null;
      },
    };
    return;
  }
  inCorso = { id, ferma: suonaBrano(a, id, !NON_RIPETONO.includes(id)) };
}

let inAttesa = false;
function aspettaGesto(): void {
  if (inAttesa) return;
  inAttesa = true;
  const via = () => {
    inAttesa = false;
    window.removeEventListener("pointerdown", via, true);
    window.removeEventListener("keydown", via, true);
    const a = audio();
    if (!a || !richiesta || inCorso) return;
    const id = richiesta;
    // resume() è asincrono: si parte quando il contesto è davvero acceso.
    void a.ctx.resume().then(() => {
      if (richiesta === id && !inCorso) avvia(a, id);
    });
  };
  window.addEventListener("pointerdown", via, true);
  window.addEventListener("keydown", via, true);
}

/** Suona un brano di ripiego; restituisce come fermarlo (con una sfumata breve). */
function suonaBrano(a: Audio, id: IdMusica, ripete: boolean): () => void {
  const b = BRANI[id];
  const ottavo = 60 / b.bpm / 2;
  const voci = [
    { ...leggiRiga(b.melodia), onda: "square" as OscillatorType, volume: 0.13, staccato: 0.85 },
    { ...leggiRiga(b.basso), onda: "triangle" as OscillatorType, volume: 0.32, staccato: 0.95 },
    ...(b.controcanto ? [{ ...leggiRiga(b.controcanto), onda: "square" as OscillatorType, volume: 0.06, staccato: 0.7 }] : []),
  ];
  const lunghezza = Math.max(...voci.map((v) => v.lunghezza));
  const ritmo = b.ritmo ? b.ritmo.split(/\s+/).filter((p) => p && p !== "|") : [];

  const uscita = a.ctx.createGain();
  uscita.connect(a.musica);
  let passo = 0;
  let quando = a.ctx.currentTime + 0.08;
  let finito = false;

  const suonaNota = (f: number, t: number, durata: number, onda: OscillatorType, volume: number) => {
    const o = a.ctx.createOscillator();
    const g = a.ctx.createGain();
    o.type = onda;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
    g.gain.setValueAtTime(volume, t + durata * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.connect(g).connect(uscita);
    o.start(t);
    o.stop(t + durata + 0.02);
  };
  const percuoti = (colpo: string, t: number) => {
    if (colpo === "k") {
      const o = a.ctx.createOscillator();
      const g = a.ctx.createGain();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g).connect(uscita);
      o.start(t);
      o.stop(t + 0.16);
      return;
    }
    const durata = colpo === "s" ? 0.12 : 0.03;
    const n = Math.floor(a.ctx.sampleRate * durata);
    const buf = a.ctx.createBuffer(1, n, a.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.ctx.createBufferSource();
    s.buffer = buf;
    const f = a.ctx.createBiquadFilter();
    f.type = colpo === "s" ? "bandpass" : "highpass";
    f.frequency.value = colpo === "s" ? 1800 : 7000;
    const g = a.ctx.createGain();
    g.gain.value = colpo === "s" ? 0.25 : 0.08;
    s.connect(f).connect(g).connect(uscita);
    s.start(t);
  };

  // Si programma sempre un po' avanti (0,25 s): setInterval non è preciso, il tempo dell'audio sì.
  const timer = window.setInterval(() => {
    while (!finito && quando < a.ctx.currentTime + 0.25) {
      for (const v of voci) {
        for (const e of v.eventi) {
          if (e.inizio === passo) suonaNota(frequenza(e.nota), quando, e.durata * ottavo * v.staccato, v.onda, v.volume);
        }
      }
      if (ritmo.length) {
        const colpo = ritmo[passo % ritmo.length];
        if (colpo !== ".") percuoti(colpo, quando);
      }
      quando += ottavo;
      passo++;
      if (passo >= lunghezza) {
        if (ripete) passo = 0;
        else finito = true;
      }
    }
  }, 50);

  return () => {
    finito = true;
    clearInterval(timer);
    const t = a.ctx.currentTime;
    uscita.gain.setValueAtTime(uscita.gain.value, t);
    uscita.gain.linearRampToValueAtTime(0, t + 0.3);
    setTimeout(() => uscita.disconnect(), 400);
  };
}
