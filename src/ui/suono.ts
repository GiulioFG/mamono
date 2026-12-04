import type { Evento } from "./eventi.ts";

/**
 * I suoni, sintetizzati al momento con Web Audio: nessun file da scaricare, nessuna licenza, e il
 * gioco resta un'unica pagina che funziona offline.
 *
 * Il browser fa partire l'audio solo dopo un gesto della persona: il contesto si crea al primo
 * suono, che arriva sempre da un clic o da un tasto. La scelta «muto» si ricorda in localStorage.
 * Se Web Audio non c'è (o qualcosa va storto) il gioco resta muto e va avanti: un suono non vale
 * mai un errore.
 */

const CHIAVE = "gioco-creature:audio";
let contesto: AudioContext | null = null;
let uscita: GainNode | null = null;
let muto = leggiMuto();

function leggiMuto(): boolean {
  try {
    return localStorage.getItem(CHIAVE) === "muto";
  } catch {
    return false;
  }
}

export function eMuto(): boolean {
  return muto;
}

export function cambiaMuto(): boolean {
  muto = !muto;
  try {
    localStorage.setItem(CHIAVE, muto ? "muto" : "acceso");
  } catch {
    // niente: vale per questa sessione
  }
  return muto;
}

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (muto) return null;
  try {
    if (!contesto) {
      contesto = new AudioContext();
      uscita = contesto.createGain();
      uscita.gain.value = 0.32;
      uscita.connect(contesto.destination);
    }
    if (contesto.state === "suspended") void contesto.resume();
    return { ctx: contesto, out: uscita! };
  } catch {
    return null;
  }
}

/** Una nota: forma d'onda, frequenza (con eventuale scivolata), attacco breve e coda. */
function nota(
  frequenza: number,
  durata: number,
  o: { onda?: OscillatorType; fino?: number; volume?: number; ritardo?: number } = {},
): void {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + (o.ritardo ?? 0);
  const osc = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  osc.type = o.onda ?? "sine";
  osc.frequency.setValueAtTime(frequenza, t);
  if (o.fino) osc.frequency.exponentialRampToValueAtTime(o.fino, t + durata);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.volume ?? 0.5, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  osc.connect(g).connect(a.out);
  osc.start(t);
  osc.stop(t + durata + 0.02);
}

/** Un soffio di rumore filtrato: carte che scorrono, colpi. */
function soffio(durata: number, o: { filtro?: number; volume?: number; ritardo?: number } = {}): void {
  const a = audio();
  if (!a) return;
  const t = a.ctx.currentTime + (o.ritardo ?? 0);
  const campioni = Math.floor(a.ctx.sampleRate * durata);
  const buffer = a.ctx.createBuffer(1, campioni, a.ctx.sampleRate);
  const dati = buffer.getChannelData(0);
  for (let i = 0; i < campioni; i++) dati[i] = (Math.random() * 2 - 1) * (1 - i / campioni);
  const sorgente = a.ctx.createBufferSource();
  sorgente.buffer = buffer;
  const filtro = a.ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = o.filtro ?? 1800;
  const g = a.ctx.createGain();
  g.gain.value = o.volume ?? 0.4;
  sorgente.connect(filtro).connect(g).connect(a.out);
  sorgente.start(t);
}

/** Note in fila, `passo` secondi l'una dall'altra. */
function arpeggio(frequenze: number[], passo: number, durata: number, onda: OscillatorType = "triangle", volume = 0.35): void {
  frequenze.forEach((f, i) => nota(f, durata, { onda, volume, ritardo: i * passo }));
}

const SUONI: Record<Evento["tipo"], (e: Evento) => void> = {
  incontro: (e) =>
    e.tipo === "incontro" && e.boss
      ? (nota(110, 0.9, { onda: "sawtooth", fino: 55, volume: 0.25 }), nota(82, 1.1, { onda: "sine", volume: 0.4, ritardo: 0.1 }))
      : arpeggio([330, 311], 0.12, 0.2, "square", 0.12),
  carta: () => soffio(0.09, { filtro: 3200, volume: 0.25 }),
  turno: () => nota(660, 0.08, { onda: "sine", volume: 0.15 }),
  "colpo-dato": (e) => {
    const forte = e.tipo === "colpo-dato" && e.danni >= 12;
    nota(forte ? 190 : 160, 0.16, { onda: "sine", fino: 50, volume: forte ? 0.8 : 0.6 });
    soffio(0.08, { filtro: 900, volume: forte ? 0.5 : 0.35 });
  },
  "colpo-subito": () => {
    nota(120, 0.22, { onda: "square", fino: 45, volume: 0.22 });
    soffio(0.12, { filtro: 500, volume: 0.4 });
  },
  parato: () => {
    nota(880, 0.18, { onda: "triangle", volume: 0.25 });
    nota(1320, 0.14, { onda: "sine", volume: 0.15, ritardo: 0.02 });
  },
  cura: () => arpeggio([523, 659, 784], 0.07, 0.22, "sine", 0.3),
  vittoria: () => arpeggio([523, 659, 784, 1047], 0.09, 0.35),
  catturata: () => {
    arpeggio([659, 784, 988, 1319, 1568], 0.07, 0.3, "triangle", 0.3);
    soffio(0.5, { filtro: 6000, volume: 0.12, ritardo: 0.3 });
  },
  ko: () => arpeggio([392, 330, 262], 0.1, 0.25, "triangle", 0.3),
  sconfitta: () => arpeggio([392, 349, 311, 262], 0.16, 0.45, "sine", 0.35),
  evoluzione: () => {
    nota(220, 1.1, { onda: "sawtooth", fino: 880, volume: 0.12 });
    arpeggio([523, 659, 784, 1047, 1319], 0.1, 0.5, "triangle", 0.28);
  },
  monete: () => arpeggio([988, 1319], 0.07, 0.18, "square", 0.1),
  spesa: () => arpeggio([1319, 988], 0.06, 0.15, "square", 0.08),
  ninnolo: () => arpeggio([1047, 1568, 2093], 0.08, 0.4, "sine", 0.2),
  atto: () => arpeggio([392, 523, 659, 784], 0.12, 0.5, "triangle", 0.3),
  "run-vinta": () => arpeggio([523, 523, 659, 784, 659, 784, 1047], 0.13, 0.45, "triangle", 0.3),
  "run-persa": () => arpeggio([330, 294, 262, 196], 0.25, 0.6, "sine", 0.3),
};

/**
 * Suona gli eventi di un'azione. Non tutti insieme: un colpo che manda KO la selvatica è già
 * «vittoria», e due arpeggi sovrapposti fanno solo rumore. Vince il più importante, più il colpo.
 */
export function suona(eventi: Evento[]): void {
  if (muto || eventi.length === 0) return;
  const ordine: Evento["tipo"][] = [
    "run-vinta",
    "run-persa",
    "evoluzione",
    "catturata",
    "sconfitta",
    "vittoria",
    "atto",
    "ko",
    "incontro",
    "ninnolo",
    "cura",
    "parato",
    "monete",
    "spesa",
    "turno",
    "carta",
  ];
  const colpo = eventi.find((e) => e.tipo === "colpo-dato" || e.tipo === "colpo-subito");
  const principale = ordine.map((t) => eventi.find((e) => e.tipo === t)).find((e) => e !== undefined);
  if (colpo) SUONI[colpo.tipo](colpo);
  // Il colpo copre già carta e turno; il resto suona subito dopo il colpo.
  if (principale && !(colpo && (principale.tipo === "carta" || principale.tipo === "turno"))) {
    if (colpo) setTimeout(() => SUONI[principale.tipo](principale), 140);
    else SUONI[principale.tipo](principale);
  }
}
