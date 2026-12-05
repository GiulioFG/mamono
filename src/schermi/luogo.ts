import { musica, suona } from "../audio/audio.ts";
import { avversario, luogo as datiLuogo } from "../avventura/avversari.ts";
import {
  BENVENUTO,
  DELTA,
  DOPO_IL_MAZZO,
  PAREGGIO,
  REGOLE,
  STANZE,
  calpestabile,
  consiglioDiIride,
  cosaC,
  daTrovare,
  ePorta,
  opposta,
  percorso,
  postoDi,
  presenti,
  righeLuccichio,
  tessera,
  versoDi,
  type Azione,
  type Luccichio,
  type Persona,
  type Posto,
  type Stanza,
} from "../avventura/luoghi.ts";
import { battuto, completezza, dai, mazzoInUso, puoSfidare, segnaStoria, segnaTrovato, sposta, type Direzione } from "../avventura/partita.ts";
import { LATO_SPRITE, disegnaPersonaggio } from "../grafica/sprite.ts";
import { LATO_TILE, disegnaTile, tileTrasparente } from "../grafica/tile.ts";
import { TIPI } from "../motore/tipi.ts";
import { esc, vai, type Schermata } from "./app.ts";
import { htmlSigillo } from "./carta-vista.ts";
import { chiedi, chiudiDialoghi, dialogo } from "./dialogo.ts";
import { ascolta, creaPad, direzioneTenuta, premuto, type Tasto } from "./input.ts";
import "./luogo.css";
import { apriPausa } from "./pausa.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * Dentro un luogo: la stanza vista dall'alto, chi ci cammina, chi ci parla. E i titoli di coda.
 *
 * Il movimento è a caselle, come nei giochi di ruolo portatili: un passo = una casella, fatto
 * scivolando in PASSO_MS (B tenuto premuto: CORSA_MS). Un tocco breve su una freccia gira il
 * personaggio senza muoverlo; tenerla premuta cammina. La posizione si salva a ogni passo
 * finito, così chiudere la scheda non fa mai perdere più di una casella.
 *
 * Il disegno è su canvas a scala INTERA (ogni pixel del gioco è un quadrato di `scala` pixel
 * dello schermo): niente pixel di misure diverse. Quante caselle si vedono dipende dallo
 * schermo; la telecamera segue chi gioca e si ferma ai bordi della stanza.
 *
 * La storia dell'Osservatorio (benvenuto, scelta del mazzo, consigli) e le reazioni dopo un
 * duello sono qui; cosa dice ognuno è in `avventura/luoghi.ts`.
 */

const PASSO_MS = 200;
const CORSA_MS = 110;
const PASSO_ALTRI_MS = 240;
/** Quanto si tiene una freccia prima che il giro sul posto diventi un passo. */
const GIRO_MS = 110;
/** Fra un «bump» contro il muro e l'altro: col tasto tenuto, non a ogni fotogramma. */
const URTO_MS = 380;
/**
 * Quante caselle si vogliono vedere almeno (larghezza, altezza): decide la scala. 11 in altezza
 * vuol dire che le stanze basse (11 righe) stanno intere anche su un monitor largo.
 */
const VISTA_MINIMA: [number, number] = [11, 11];
/** Ogni quanti ms avanza l'animazione di una tessera (le macchine più lente dell'acqua). */
const RITMO: Record<string, number> = { acqua: 170, lava: 280, forgia: 130, terminale: 520, ingranaggio: 320, lanterna: 260 };

/**
 * Il luccichio per terra: quanto dura un fotogramma, e quanto è grande la stella fotogramma per
 * fotogramma (1 = una crocetta, 4 = la stella piena). Il giro è lungo e quasi tutto a riposo
 * apposta: un luccichio che pulsa di continuo sembra un errore di disegno, uno che ogni tanto
 * «ammicca» si nota con la coda dell'occhio. A riposo però resta una crocetta d'oro, non un
 * punto: un pixel solo, a scala 3, sul legno non lo vedeva nessuno (provato).
 */
const LUCCICHIO_MS = 100;
const FORME_LUCCICHIO = [1, 2, 3, 4, 3, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];

/**
 * Le schermate che si aprono da un luogo, e cosa si legge se non hai ancora un mazzo (prima della
 * scelta del mazzo non c'è niente da sistemare, comprare o sfidare).
 */
const APRE: Record<Azione, { schermo: string; senzaMazzo: string[] }> = {
  terminale: { schermo: "mazzi", senzaMazzo: ["Il terminale dei mazzi si accende... ma non hai ancora un mazzo.", "Parla con la professoressa!"] },
  bacheca: {
    schermo: "sfide",
    senzaMazzo: ["Sulla bacheca sono appese le sfide del giorno: tre foglietti, tre premi.", "Per accettarne una ti serve un mazzo. Parla con la professoressa!"],
  },
  bottega: { schermo: "bottega", senzaMazzo: ["La bottega è chiusa: prima ti serve un mazzo."] },
};
interface Moto {
  dx: number;
  dy: number;
  t0: number;
  durata: number;
  fine?: () => void;
}

interface Attore {
  sprite: string;
  /** La casella: durante un passo è già quella d'arrivo (così nessuno ci entra di traverso). */
  x: number;
  y: number;
  dir: Direzione;
  moto: Moto | null;
  passi: number;
  persona?: Persona;
  casa: Direzione;
  prossimaOcchiata: number;
}

interface DopoDuello {
  avversario: string;
  esito: "vinto" | "perso" | "pareggio";
}

function testo(s: string): string {
  return s.replaceAll("{nome}", partita().nome);
}

const attendi = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Sotto ogni oggetto trasparente (vaso, barile, statua…) ci vuole un pavimento: quello di una
 * casella vicina calpestabile, o la faccia del muro se l'oggetto è appoggiato al muro di fondo.
 */
function sottofondo(st: Stanza): Array<Array<string | null>> {
  return st.mappa.map((riga, y) =>
    [...riga].map((_, x) => {
      const t = tessera(st, x, y);
      if (!t || !tileTrasparente(t.id)) return null;
      const sopra = tessera(st, x, y - 1)?.id;
      const lati = [tessera(st, x - 1, y)?.id, tessera(st, x + 1, y)?.id];
      if (sopra === "muro-alto" || lati.some((l) => l === "muro" || l === "finestra" || l === "scaffale")) return "muro";
      for (const [dx, dy] of [
        [0, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
      ]) {
        const v = tessera(st, x + dx, y + dy);
        if (v && !v.solido && v.id !== "porta" && v.id !== "scala") return v.id;
      }
      return st.pavimento;
    }),
  );
}

const schermataLuogo: Schermata = (sezione, dati) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  const p0 = partita();
  const ingresso: string | undefined = dati?.ingresso;
  const st = STANZE[ingresso ?? p0.posizione.luogo];
  if (!st) {
    // La partita è sulla mappa (o in un luogo che non esiste più): lì c'è la schermata giusta.
    setTimeout(() => vai("mondo"));
    return;
  }
  const nomeLuogo = datiLuogo(st.id).nome;
  musica(st.musica);

  // ── Chi c'è ──
  const attori: Attore[] = presenti(st, p0).map((persona) => {
    const posto = postoDi(persona, p0);
    return {
      sprite: persona.personaggio,
      x: posto.x,
      y: posto.y,
      dir: posto.direzione,
      casa: posto.direzione,
      moto: null,
      passi: 0,
      persona,
      prossimaOcchiata: performance.now() + 1500 + Math.random() * 4000,
    };
  });
  const occupata = (x: number, y: number, tranne?: Attore) => attori.some((a) => a !== tranne && a.x === x && a.y === y);

  let inizio: Posto = ingresso ? st.ingresso : { x: p0.posizione.x, y: p0.posizione.y, direzione: p0.posizione.direzione };
  if (!calpestabile(st, inizio.x, inizio.y) || ePorta(st, inizio.x, inizio.y) || occupata(inizio.x, inizio.y)) inizio = st.ingresso;
  const io: Attore = {
    sprite: "giocatore",
    x: inizio.x,
    y: inizio.y,
    dir: inizio.direzione,
    casa: inizio.direzione,
    moto: null,
    passi: 0,
    prossimaOcchiata: Infinity,
  };

  const salvaPosizione = () => aggiorna((p) => sposta(p, { luogo: st.id, x: io.x, y: io.y, direzione: io.dir }));
  if (ingresso) salvaPosizione();

  /** I luccichii ancora per terra: chi li raccoglie li toglie da qui, e dal disegno. */
  let luccichii = daTrovare(st, p0);

  // ── La pagina ──
  sezione.innerHTML = `<div class="luogo-scena">
      <canvas class="luogo-canvas pixel" role="img" aria-label="${esc(nomeLuogo)}"></canvas>
      ${ingresso ? `<div class="luogo-insegna riquadro-scuro">${esc(nomeLuogo)}</div>` : ""}
      <button type="button" class="luogo-tasto-menu bottone piccolo" aria-label="Menu">Menu</button>
      <p class="luogo-aiuto">Frecce: cammina · Z/Invio: parla · X: corri · Esc: menu</p>
    </div>`;
  sezione.append(creaPad());
  const scena = sezione.querySelector<HTMLElement>(".luogo-scena")!;
  const canvas = sezione.querySelector<HTMLCanvasElement>(".luogo-canvas")!;
  const ctx = canvas.getContext("2d")!;
  let scala = 1;
  let dpr = 1;
  const dimensiona = () => {
    const r = scena.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(r.width * dpr));
    const h = Math.max(1, Math.floor(r.height * dpr));
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = `${w / dpr}px`;
    canvas.style.height = `${h / dpr}px`;
    scala = Math.max(1, Math.floor(Math.min(w / (LATO_TILE * VISTA_MINIMA[0]), h / (LATO_TILE * VISTA_MINIMA[1]))));
  };
  const osserva = new ResizeObserver(dimensiona);
  osserva.observe(scena);
  dimensiona();

  const fondo = sottofondo(st);
  const larghezza = st.mappa[0].length;
  const altezza = st.mappa.length;

  // ── Stato del turno ──
  let occupato = false;
  let smontato = false;
  let ultimoUrto = 0;
  let giratoAlle = 0;
  let appenaArrivato = false;
  let fineScena = 0;
  let chiudiPausa: (() => void) | null = null;
  /** Quanta scena (pixel del gioco) copre il dialogo in basso: la telecamera sale di conseguenza. */
  let coperto = 0;

  /** Qualcosa che toglie i comandi a chi gioca: un dialogo, una camminata della professoressa. */
  const inScena = async (f: () => Promise<void>) => {
    if (occupato) return;
    occupato = true;
    try {
      await f();
    } finally {
      occupato = false;
      fineScena = performance.now();
    }
  };

  // ── Movimento ──
  const avvia = (a: Attore, d: Direzione, t: number, durata: number, fine?: () => void) => {
    const [dx, dy] = DELTA[d];
    a.dir = d;
    a.x += dx;
    a.y += dy;
    a.moto = { dx, dy, t0: t, durata, fine };
  };

  const passoDi = (a: Attore, d: Direzione) =>
    new Promise<void>((fatto) => {
      if (smontato) return fatto();
      avvia(a, d, performance.now(), PASSO_ALTRI_MS, fatto);
    });

  const cammina = async (a: Attore, passi: Direzione[]) => {
    for (const d of passi) {
      if (smontato) return;
      await passoDi(a, d);
    }
  };

  /** Porta un personaggio davanti a chi gioca e lo fa girare verso di lui. */
  const avvicina = async (a: Attore) => {
    const bloccate = new Set(attori.filter((x) => x !== a).map((x) => `${x.x},${x.y}`));
    bloccate.add(`${io.x},${io.y}`);
    const [fx, fy] = DELTA[io.dir];
    const mete = [[io.x + fx, io.y + fy], ...Object.values(DELTA).map(([dx, dy]) => [io.x + dx, io.y + dy])];
    for (const [x, y] of mete) {
      if (!calpestabile(st, x, y) || ePorta(st, x, y) || bloccate.has(`${x},${y}`)) continue;
      const strada = percorso(st, a, { x, y }, bloccate);
      if (!strada) continue;
      await cammina(a, strada);
      break;
    }
    a.dir = versoDi(a.x, a.y, io.x, io.y);
    io.dir = opposta(a.dir);
  };

  /** Riporta un personaggio al suo posto. */
  const aCasa = async (a: Attore, posto: Posto) => {
    const bloccate = new Set(attori.filter((x) => x !== a).map((x) => `${x.x},${x.y}`));
    bloccate.add(`${io.x},${io.y}`);
    const strada = percorso(st, a, posto, bloccate);
    if (strada) await cammina(a, strada);
    a.dir = posto.direzione;
    a.casa = posto.direzione;
  };

  const esci = () => {
    smetti();
    suona("porta");
    vai("mondo", { da: st.id });
  };

  const arrivato = (a: Attore) => {
    a.passi++;
    if (a !== io) return;
    appenaArrivato = true;
    if (ePorta(st, io.x, io.y)) {
      esci();
      return;
    }
    salvaPosizione();
    const l = luccichii.find((k) => k.x === io.x && k.y === io.y);
    if (l) raccogli(l);
  };

  /**
   * Il premio si salva PRIMA di leggere la frase: chi chiude la scheda a metà dialogo non lo
   * perde, e non lo ritrova al giro dopo.
   */
  const raccogli = (l: Luccichio) => {
    luccichii = luccichii.filter((k) => k !== l);
    aggiorna((p) => segnaTrovato(dai(p, l.premio), l.id));
    suona("premio");
    void inScena(async () => {
      await narra(righeLuccichio(l));
    });
  };

  const prova = (d: Direzione, t: number) => {
    io.dir = d;
    const [dx, dy] = DELTA[d];
    const nx = io.x + dx;
    const ny = io.y + dy;
    if (!calpestabile(st, nx, ny) || occupata(nx, ny)) {
      if (t - ultimoUrto > URTO_MS) {
        suona("urto");
        ultimoUrto = t;
      }
      return;
    }
    if (ePorta(st, nx, ny) && st.id === "osservatorio" && !partita().storia["mazzo-scelto"]) {
      const iride = attori.find((a) => a.persona?.personaggio === "iride");
      void inScena(async () => {
        await parlaCome(iride, ["Aspetta, {nome}! Senza un mazzo, là fuori non andresti lontano.", "Vieni a sceglierne uno: sono qui alla scrivania."]);
      });
      return;
    }
    avvia(io, d, t, premuto("b") ? CORSA_MS : PASSO_MS);
  };

  // ── Dialoghi ──
  const parlaCome = (a: Attore | undefined, righe: string[], scelte?: string[]) =>
    dialogo(righe.map(testo), { chi: a?.persona?.personaggio, dentro: scena, scelte });
  const narra = (righe: string[]) => dialogo(righe.map(testo), { dentro: scena });

  const offriMazzo = async (iride: Attore | undefined) => {
    if (await chiedi(testo("Allora, {nome}: scegliamo il tuo primo mazzo?"), { chi: "iride", dentro: scena })) {
      salvaPosizione();
      smetti();
      vai("scelta-mazzo", { dopo: { schermo: "luogo" } });
      return;
    }
    await parlaCome(iride, ["Va bene, prenditi il tuo tempo. Quando vuoi, sono qui."]);
  };

  const conIride = async (iride: Attore) => {
    const p = partita();
    if (!p.storia["mazzo-scelto"]) return offriMazzo(iride);
    const scelta = await parlaCome(iride, ["Ciao, {nome}! Ti serve qualcosa?"], ["Come si gioca", "Consigli", "Niente, grazie"]);
    if (scelta === 0) await parlaCome(iride, REGOLE);
    else if (scelta === 1) await parlaCome(iride, consiglioDiIride(partita()));
    else await parlaCome(iride, ["Buona fortuna là fuori!"]);
  };

  const conDuellante = async (a: Attore, id: string) => {
    const p = partita();
    const b = a.persona!.battute;
    const permesso = puoSfidare(p, id);
    if (!permesso.si) {
      if (!mazzoInUso(p)) {
        await parlaCome(a, battuto(p, id) ? b.dopo : b.prima);
        await narra([permesso.perche]);
      } else await parlaCome(a, b.bloccato ?? [...b.prima.slice(0, 1), permesso.perche]);
      return;
    }
    await parlaCome(a, battuto(p, id) ? b.dopo : b.prima);
    if (await chiedi(`Vuoi sfidare ${avversario(id).nome}?`, { chi: a.persona!.personaggio, dentro: scena })) {
      salvaPosizione();
      smetti();
      vai("duello", { avversario: id, dopo: { schermo: "luogo" } });
    }
  };

  /** Apre la schermata di un terminale, della bacheca o della bottega (se hai un mazzo). */
  const apri = async (azione: Azione) => {
    const cosa = APRE[azione];
    if (!partita().storia["mazzo-scelto"]) {
      await narra(cosa.senzaMazzo);
      return;
    }
    suona("conferma");
    salvaPosizione();
    smetti();
    vai(cosa.schermo, { dopo: { schermo: "luogo" } });
  };

  /** Il mercante: la prima volta si presenta (Conchiglie, luccichii, buste da aprire), poi va al sodo. */
  const conMercante = async (a: Attore, azione: Azione) => {
    const p = partita();
    const b = a.persona!.battute;
    if (!p.storia["mazzo-scelto"]) {
      await parlaCome(a, b.bloccato ?? b.prima);
      return;
    }
    const daAprire = p.busteDaAprire.length;
    const righe = p.storia["bottega"] ? [...b.dopo] : [...b.prima];
    if (daAprire) righe.push(daAprire === 1 ? "Ho qui una busta a tuo nome: quando vuoi, la apriamo." : `Ho qui ${daAprire} buste a tuo nome: quando vuoi, le apriamo.`);
    const scelta = await parlaCome(a, righe, ["Fammi vedere", "Niente, grazie"]);
    aggiorna((q) => segnaStoria(q, "bottega"));
    if (scelta === 0) await apri(azione);
    else await parlaCome(a, ["Torna quando vuoi: le buste non scappano."]);
  };

  const conAbitante = async (a: Attore) => {
    const tipo = datiLuogo(st.id).tipo;
    const p = partita();
    await parlaCome(a, tipo && p.sigilli.includes(tipo) ? a.persona!.battute.dopo : a.persona!.battute.prima);
  };

  const parlaCon = async (a: Attore) => {
    a.dir = opposta(io.dir);
    const per = a.persona!;
    if (per.personaggio === "iride") await conIride(a);
    else if (per.azione) await conMercante(a, per.azione);
    else if (per.avversario) await conDuellante(a, per.avversario);
    else await conAbitante(a);
    // Chi lavora torna al suo lavoro; gli altri restano a guardarti ancora un po'.
    if (!smontato && per.fermo) a.dir = a.casa;
    a.prossimaOcchiata = performance.now() + 2500;
  };

  const interagisci = () => {
    const [dx, dy] = DELTA[io.dir];
    const fx = io.x + dx;
    const fy = io.y + dy;
    let chi = attori.find((a) => a.x === fx && a.y === fy);
    // Si parla anche attraverso un bancone o un tavolo, come in ogni negozio che si rispetti.
    const t = tessera(st, fx, fy)?.id;
    if (!chi && (t === "bancone" || t === "tavolo")) chi = attori.find((a) => a.x === fx + dx && a.y === fy + dy);
    if (chi) {
      const c = chi;
      void inScena(() => parlaCon(c));
      return;
    }
    const cosa = cosaC(st, fx, fy, partita());
    if (!cosa) return;
    if (cosa.azione) {
      const azione = cosa.azione;
      void inScena(() => apri(azione));
      return;
    }
    if (cosa.testo) {
      const righe = cosa.testo;
      void inScena(async () => {
        await narra(righe);
      });
    }
  };

  const apriMenu = () => {
    if (occupato || chiudiPausa) return;
    suona("conferma");
    occupato = true;
    salvaPosizione();
    chiudiPausa = apriPausa({
      dentro: scena,
      dopo: { schermo: "luogo" },
      primaDiUscire: salvaPosizione,
      chiusa: () => {
        chiudiPausa = null;
        occupato = false;
        fineScena = performance.now();
      },
    });
  };
  sezione.querySelector(".luogo-tasto-menu")!.addEventListener("click", apriMenu);

  // ── La storia ──
  const benvenuto = async (iride: Attore) => {
    await attendi(500);
    await parlaCome(iride, ["Oh! Eccoti, finalmente!"]);
    await avvicina(iride);
    await parlaCome(iride, ["Tu devi essere {nome}. Che bello vederti qui!", ...BENVENUTO]);
    if (smontato) return;
    aggiorna((p) => segnaStoria(p, "benvenuto"));
    salvaPosizione();
    smetti();
    vai("scelta-mazzo", { dopo: { schermo: "luogo" } });
  };

  const dopoIlMazzo = async (iride: Attore) => {
    await attendi(400);
    const casa: Posto = { x: iride.x, y: iride.y, direzione: iride.casa };
    await avvicina(iride);
    await parlaCome(iride, DOPO_IL_MAZZO);
    if (smontato) return;
    aggiorna((p) => segnaStoria(p, "dopo-mazzo"));
    await aCasa(iride, casa);
  };

  const reazione = async (d: DopoDuello) => {
    const a = attori.find((x) => x.persona?.avversario === d.avversario);
    if (!a) return;
    await attendi(350);
    a.dir = versoDi(a.x, a.y, io.x, io.y);
    const p = partita();
    const b = a.persona!.battute;
    const prima = (p.vittorie[d.avversario] ?? 0) === 1;
    const righe = d.esito === "vinto" ? (prima && b.primaVittoria ? b.primaVittoria : (b.vinci ?? b.dopo)) : d.esito === "perso" ? (b.perdi ?? b.prima) : PAREGGIO;
    await parlaCome(a, righe);
    if (smontato || d.esito !== "vinto") return;
    const poi = a.persona!.dopoVittoria;
    if (poi && (a.x !== poi.x || a.y !== poi.y)) await aCasa(a, poi);
    if (d.avversario === "nico-faro" && prima && !smontato) {
      await attendi(700);
      smetti();
      vai("finale");
    }
  };

  // ── Comandi ──
  const smettiAscolto = ascolta((t: Tasto, ripetuto: boolean) => {
    if (occupato || smontato) return;
    if (t === "start" && !ripetuto) return apriMenu();
    if (io.moto) return;
    if (t === "a" && !ripetuto && performance.now() - fineScena > 150) return interagisci();
    if ((t === "su" || t === "giu" || t === "sinistra" || t === "destra") && !ripetuto && t !== io.dir) {
      io.dir = t;
      giratoAlle = performance.now();
    }
  });

  const comandi = (t: number) => {
    const d = direzioneTenuta() as Direzione | null;
    if (!d) {
      appenaArrivato = false;
      return;
    }
    if (d !== io.dir && !appenaArrivato) {
      io.dir = d;
      giratoAlle = t;
      return;
    }
    if (!appenaArrivato && t - giratoAlle < GIRO_MS) return;
    appenaArrivato = false;
    prova(d, t);
  };

  const muovi = (a: Attore, t: number) => {
    if (!a.moto) return;
    if (t - a.moto.t0 >= a.moto.durata) {
      const fine = a.moto.fine;
      a.moto = null;
      arrivato(a);
      fine?.();
    }
  };

  /** Chi non lavora, ogni tanto, si guarda intorno. */
  const occhiate = (t: number) => {
    for (const a of attori) {
      if (a.persona?.fermo || a.moto || t < a.prossimaOcchiata) continue;
      a.prossimaOcchiata = t + 2500 + Math.random() * 4500;
      if (occupato) continue;
      if (a.dir !== a.casa) a.dir = a.casa;
      else {
        const altre = (["giu", "su", "sinistra", "destra"] as Direzione[]).filter((d) => d !== a.casa && d !== "su");
        a.dir = altre[Math.floor(Math.random() * altre.length)];
      }
    }
  };

  // ── Disegno ──
  const pixel = (a: Attore, t: number) => {
    let x = a.x * LATO_TILE;
    let y = a.y * LATO_TILE;
    let passo: 0 | 1 = 0;
    if (a.moto) {
      const q = Math.min(1, (t - a.moto.t0) / a.moto.durata);
      x -= Math.round(a.moto.dx * LATO_TILE * (1 - q));
      y -= Math.round(a.moto.dy * LATO_TILE * (1 - q));
      passo = q < 0.5 ? 1 : 0;
    }
    return { x, y, passo };
  };

  /**
   * Una stellina d'oro per terra, in pixel del gioco: ogni luccichio ha il giro sfasato (`i`),
   * così due nella stessa stanza non ammiccano insieme come un'insegna.
   */
  const disegnaLuccichio = (x: number, y: number, t: number, i: number) => {
    const giro = Math.floor(t / LUCCICHIO_MS) + i * 7;
    const forma = FORME_LUCCICHIO[giro % FORME_LUCCICHIO.length];
    const cx = x + 8;
    const cy = y + 10;
    // Un alone d'oro sempre acceso, a rombo: dice «qui c'è qualcosa» anche a stella ferma.
    ctx.fillStyle = "rgba(255, 214, 120, 0.28)";
    ctx.fillRect(cx - 3, cy - 1, 7, 3);
    ctx.fillRect(cx - 1, cy - 3, 3, 7);
    ctx.fillRect(cx - 2, cy - 2, 5, 5);
    // La stella: braccia d'oro lunghe `forma`, cuore bianco, e le diagonali quando è grande.
    ctx.fillStyle = "#ffc94a";
    ctx.fillRect(cx - forma, cy, forma * 2 + 1, 1);
    ctx.fillRect(cx, cy - forma, 1, forma * 2 + 1);
    if (forma >= 3) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
    ctx.fillStyle = "#fffbe8";
    const cuore = forma >= 2 ? 1 : 0;
    ctx.fillRect(cx - cuore, cy, cuore * 2 + 1, 1);
    ctx.fillRect(cx, cy - cuore, 1, cuore * 2 + 1);
    // Al culmine, una scintilla più piccola accanto: è lei che fa «ammiccare» la stella.
    if (forma === 4) {
      ctx.fillStyle = "#ffc94a";
      ctx.fillRect(cx + 3, cy - 4, 3, 1);
      ctx.fillRect(cx + 4, cy - 5, 1, 3);
      ctx.fillStyle = "#fffbe8";
      ctx.fillRect(cx + 4, cy - 4, 1, 1);
    }
  };

  const disegna = (t: number) => {
    const vw = canvas.width / scala;
    const vh = canvas.height / scala;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#0b0c18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const me = pixel(io, t);
    const rw = larghezza * LATO_TILE;
    const rh = altezza * LATO_TILE;
    // Con un dialogo aperto la parte utile è quella sopra il riquadro: la telecamera ci centra
    // la scena (scivolando, non a scatto), così chi parla non finisce sotto il testo.
    const dlg = scena.querySelector<HTMLElement>(".dialogo");
    const meta = dlg ? ((scena.clientHeight - dlg.offsetTop + 8) * dpr) / scala : 0;
    coperto += (meta - coperto) * 0.18;
    if (Math.abs(meta - coperto) < 0.5) coperto = meta;
    const vu = Math.max(LATO_TILE * 3, vh - coperto);
    const cx = rw <= vw ? Math.round((rw - vw) / 2) : Math.round(Math.min(Math.max(me.x + 8 - vw / 2, 0), rw - vw));
    const cy = rh <= vu ? Math.round((rh - vu) / 2) : Math.round(Math.min(Math.max(me.y + 8 - vu / 2, 0), rh - vu));
    ctx.setTransform(scala, 0, 0, scala, -cx * scala, -cy * scala);

    const x0 = Math.max(0, Math.floor(cx / LATO_TILE));
    const y0 = Math.max(0, Math.floor(cy / LATO_TILE));
    const x1 = Math.min(larghezza - 1, Math.ceil((cx + vw) / LATO_TILE));
    const y1 = Math.min(altezza - 1, Math.ceil((cy + vh) / LATO_TILE));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const tile = tessera(st, x, y);
        if (!tile) continue;
        const f = Math.floor(t / (RITMO[tile.id] ?? 200));
        const sotto = fondo[y][x];
        if (sotto) disegnaTile(ctx, sotto, x * LATO_TILE, y * LATO_TILE, LATO_TILE, f);
        disegnaTile(ctx, tile.id, x * LATO_TILE, y * LATO_TILE, LATO_TILE, f);
      }
    }

    luccichii.forEach((l, i) => disegnaLuccichio(l.x * LATO_TILE, l.y * LATO_TILE, t, i));

    const tutti = [...attori, io].map((a) => ({ a, ...pixel(a, t) })).sort((p, q) => p.y - q.y);
    ctx.fillStyle = "rgba(10, 8, 20, 0.28)";
    for (const { x, y } of tutti) {
      ctx.fillRect(x + 3, y + 12, 10, 3);
      ctx.fillRect(x + 4, y + 15, 8, 1);
    }
    for (const { a, x, y, passo } of tutti) {
      const specchio = passo === 1 && (a.dir === "su" || a.dir === "giu") && a.passi % 2 === 1;
      disegnaPersonaggio(ctx, a.sprite, a.dir, passo, x, y - 3, LATO_SPRITE, specchio);
    }
  };

  let raf = 0;
  const giro = (t: number) => {
    if (smontato) return;
    muovi(io, t);
    for (const a of attori) muovi(a, t);
    if (smontato) return;
    if (!occupato && !io.moto) comandi(t);
    occhiate(t);
    disegna(t);
    raf = requestAnimationFrame(giro);
  };
  raf = requestAnimationFrame(giro);

  // ── Cosa succede appena si entra ──
  const p = partita();
  const iride = attori.find((a) => a.persona?.personaggio === "iride");
  const dd = dati?.dopoDuello as DopoDuello | undefined;
  if (dd) void inScena(() => reazione(dd));
  else if (st.id === "osservatorio" && iride) {
    if (!p.storia["benvenuto"]) void inScena(() => benvenuto(iride));
    else if (p.storia["mazzo-scelto"] && !p.storia["dopo-mazzo"]) void inScena(() => dopoIlMazzo(iride));
    else if (!p.storia["mazzo-scelto"])
      void inScena(async () => {
        await attendi(400);
        iride.dir = versoDi(iride.x, iride.y, io.x, io.y);
        await offriMazzo(iride);
      });
  }

  function smetti(): void {
    if (smontato) return;
    smontato = true;
    cancelAnimationFrame(raf);
    smettiAscolto();
    osserva.disconnect();
    chiudiPausa?.();
    chiudiDialoghi();
  }
  return smetti;
};

// ── I titoli di coda ───────────────────────────────────────────────────────────────────────

/** Quanto scorrono i titoli: pixel al secondo (abbastanza piano da leggerli). */
const VELOCITA_TITOLI = 34;

const finale: Schermata = (sezione) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  musica("finale");
  const p = partita();
  const vinte = Object.values(p.vittorie).reduce((a, b) => a + b, 0);
  const album = completezza(p);
  const nome = esc(p.nome);
  sezione.innerHTML = `<div class="finale-cielo">
      <div class="finale-rullo">
        <h2>Il Faro si riaccende</h2>
        <p>Dalla cima, la luce scavalca il mare e arriva fino all'ultima isola.</p>
        <p>Alla Fucina, Brunilde alza lo sguardo dal martello. Alla Serra, Silvano sorride fra le foglie.</p>
        <p>Alla Cava, Ardesio si toglie il cappello. Sulla Torre dei Venti, Folco sente il vento cambiare.</p>
        <p>Al Porto, il pescatore giura di aver visto un pesce enorme nel fascio di luce.</p>
        <p>In Biblioteca, Corvina chiude il libro: «Questo finale mi piace».</p>
        <p>All'Osservatorio, la professoressa Iride annota la data nel suo quaderno: «Oggi il Faro si è acceso. Merito di ${nome}».</p>
        <p>E Nico? Sta già mescolando il mazzo. «La prossima volta vinco io».</p>
        <h3>${nome}</h3>
        <dl class="finale-numeri">
          <div><dt>Duelli vinti</dt><dd>${vinte}</dd></div>
          <div><dt>Buste aperte</dt><dd>${p.busteAperte}</dd></div>
          <div><dt>Carte trovate</dt><dd>${album.avute} su ${album.totale}</dd></div>
        </dl>
        <div class="finale-sigilli">${TIPI.map((t) => htmlSigillo(t, p.sigilli.includes(t) ? "" : "pausa-sigillo--manca")).join("")}</div>
        <p class="finale-grazie">Grazie per aver giocato.</p>
      </div>
      <div class="finale-fine riquadro">
        <p><strong>Fine</strong></p>
        <p>L'arcipelago resta aperto: rivincite, buste e carte da trovare ti aspettano.</p>
        <button type="button" class="bottone primario">Torna al titolo</button>
      </div>
    </div>`;
  const cielo = sezione.querySelector<HTMLElement>(".finale-cielo")!;
  const rullo = sezione.querySelector<HTMLElement>(".finale-rullo")!;
  let finito = false;
  const fine = () => {
    if (finito) return;
    finito = true;
    cielo.classList.add("finito");
  };
  const alTitolo = () => {
    smetti();
    vai("titolo");
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Niente scorrimento: i titoli sono fermi (vedi luogo.css) e il bottone c'è da subito.
    fine();
  } else requestAnimationFrame(() => {
    const da = cielo.clientHeight;
    const a = -rullo.offsetHeight;
    rullo.style.setProperty("--da", `${da}px`);
    rullo.style.setProperty("--a", `${a}px`);
    rullo.style.animationDuration = `${(da - a) / VELOCITA_TITOLI}s`;
    rullo.classList.add("scorre");
  });
  rullo.addEventListener("animationend", fine);
  sezione.querySelector(".finale-fine button")!.addEventListener("click", alTitolo);
  // Un tocco durante lo scorrimento salta alla fine; dopo, si esce solo dal bottone.
  cielo.addEventListener("click", () => {
    if (!finito) fine();
  });
  const smetti = ascolta((t, ripetuto) => {
    if (ripetuto || (t !== "a" && t !== "b" && t !== "start")) return;
    if (!finito) fine();
    else alTitolo();
  });
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = {
  luogo: schermataLuogo,
  finale,
};
