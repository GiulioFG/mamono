import { suona } from "../audio/audio.ts";
import { movimentoRidotto } from "./duello-effetti.ts";

/**
 * Il TRASCINAMENTO nel duello: prendi una carta (o una creatura) e lasciala dove va.
 *
 * Qui c'è solo il gesto: seguire il puntatore, illuminare le mete, capire su quale meta sei,
 * rimettere la carta al suo posto se la lasci fuori. Quali carte si prendono e dove possono
 * andare lo decide chi crea il trascinamento (`prendi`), con le regole del duello.
 *
 * Convive con il resto dei comandi:
 * - un tocco senza movimento resta un tocco (apre il menu della carta, come prima);
 * - la pressione lunga (il dettaglio) si annulla appena la carta si muove (`quandoParte`);
 * - il clic che il browser manda dopo il rilascio va ignorato (`quandoFinisce`), sennò dopo
 *   aver giocato una carta si aprirebbe anche il suo menu.
 *
 * Sul telefono la mano scorre di lato, e qui si decide se un gesto la fa scorrere o prende una
 * carta: quasi orizzontale scorre, appena sale un po' (`PENDENZA`) prende. Non lo decide il
 * browser (`touch-action: pan-x`), perché lui sceglie a 45°: la panchina sta appena sopra la
 * mano, e una carta presa dal bordo destro per andarci parte più di lato che in su — il browser
 * faceva scorrere la mano e il trascinamento moriva. Quindi le carte hanno `touch-action: none` e
 * lo scorrimento (con l'inerzia) lo fa `scorri`.
 *
 * Sotto il dito la carta non si vedrebbe, quindi sul touch sta un po' sopra il dito, e la meta è
 * quella sotto la CARTA. Due regole per non giocare carte per sbaglio (sul telefono la panchina
 * sta 5px sopra la mano, e la carta sollevata ci arriverebbe con un tocco appena storto):
 * - la carta sopra la mano torna in mano (la mano è il posto dove si torna);
 * - sul touch, una carta presa dalla mano va da qualche parte solo dopo che il dito è salito di
 *   `SOLLEVA` px: un tocco storto, o il dito riportato dov'era partito, non giocano niente.
 *   Non «finché il dito è sulla mano»: chi mette la carta al centro della panchina ha il dito
 *   ancora 22px dentro la mano (misurato a 390×844), e non succederebbe niente.
 */

/** Un posto dove lasciare la carta. */
export interface Meta {
  /** L'elemento che si illumina. */
  el: HTMLElement;
  /** Altri elementi che si illuminano con lui (il tavolo intero è fatto di più pezzi). */
  luci?: HTMLElement[];
  /** Dove vale lasciarla (di solito il rettangolo di `el`; il tavolo intero è fatto di più pezzi). */
  zone?: () => DOMRect[];
  /** Cosa succede lasciandola qui (si legge nella barra dei messaggi). */
  testo: string;
  /** Fa la mossa. `da` = dove stava la carta quando l'hai lasciata (per farla volare da lì). */
  fai: (da: DOMRect) => void;
}

/** Una carta presa in mano. */
export interface Presa {
  /** Il contenuto della carta che segue il puntatore (HTML già protetto). */
  fantasma: string;
  mete: Meta[];
  /** Cosa dire finché la carta non è sopra a una meta. */
  invito: string;
}

export interface OpzioniTrascina {
  /** Dove si ascoltano i puntatori. */
  radice: HTMLElement;
  /** Dove si disegna la carta che si sposta (non prende i tocchi). */
  strato: HTMLElement;
  /** Gli elementi che si possono prendere. */
  selettore: string;
  /**
   * Cosa succede prendendo `el`: una `Presa`, oppure una frase (perché questa carta adesso non
   * va da nessuna parte), oppure null (niente da trascinare: il gesto resta un tocco).
   */
  prendi: (el: HTMLElement) => Presa | string | null;
  /** Una frase nella barra dei messaggi; null = rimetti quella di prima. */
  scrivi: (testo: string | null) => void;
  quandoParte: () => void;
  quandoFinisce: () => void;
  /**
   * Il contenitore che scorre di lato (la mano). Sul touch, dentro di lui un gesto quasi
   * orizzontale lo fa scorrere invece di prendere la carta. Ed è dove si torna: con la carta
   * sopra valgono solo le mete che sono lui stesso.
   */
  scorrevole?: string;
}

function illuminati(m: Meta): HTMLElement[] {
  return [m.el, ...(m.luci ?? [])];
}

function dentro(el: HTMLElement | null, x: number, y: number): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

/** Pixel di movimento prima che una pressione diventi un trascinamento. */
const SOGLIA = { mouse: 6, touch: 10 };
/** Quanto si può mancare una meta (px): le creature in panchina sul telefono sono piccole. */
const TOLLERANZA = 26;
/**
 * Sul touch, dentro la mano: un gesto prende la carta se sale almeno così tanto rispetto a quanto
 * va di lato (0,4 ≈ 22° sopra l'orizzontale). Sotto, fa scorrere la mano.
 */
const PENDENZA = 0.4;
/** Sul touch, quanto deve salire il dito (px) perché una carta presa dalla mano vada da qualche parte. */
const SOLLEVA = 30;

interface InCorso {
  presa: Presa;
  sorgente: HTMLElement;
  fantasma: HTMLElement;
  /** Da dove la carta è partita (per rimetterla lì). */
  partenza: DOMRect;
  /** Dove si è preso l'elemento, rispetto al suo angolo (col mouse la carta resta «agganciata» lì). */
  presaX: number;
  presaY: number;
  touch: boolean;
  sopra: Meta | null;
  /** La mano (vedi `scorrevole`), se c'è. */
  mano: HTMLElement | null;
  /** Dove il dito è sceso, se la carta è partita dalla mano sul touch (vedi `SOLLEVA`); sennò null. */
  y0: number | null;
}

export class Trascinamento {
  private candidato: { el: HTMLElement; x: number; y: number; id: number; touch: boolean } | null = null;
  private corso: InCorso | null = null;
  /** La mano che scorre sotto il dito: da dove è partita, e le ultime posizioni (per l'inerzia). */
  private scorre: { box: HTMLElement; id: number; x0: number; da: number; storia: Array<{ x: number; t: number }> } | null = null;
  private inerzia: { box: HTMLElement; frame: number } | null = null;
  /** Il puntatore il cui clic, al rilascio, non deve contare (vedi `quandoFinisce`). */
  private zitto: number | null = null;
  /** La carta lasciata fuori che sta ancora tornando al suo posto. */
  private ritorno: { fantasma: HTMLElement; finisci: () => void } | null = null;
  private readonly via: () => void;

  constructor(private readonly o: OpzioniTrascina) {
    const r = o.radice;
    const giu = (e: PointerEvent) => this.giu(e);
    const muovi = (e: PointerEvent) => this.muovi(e);
    const su = (e: PointerEvent) => this.su(e);
    const annulla = (e: PointerEvent) => this.annulla(e);
    // Sul touch il browser aggancia già il dito all'elemento toccato (spesso un figlio della
    // carta): spostare l'aggancio sulla carta fa arrivare un «aggancio perso» da quel figlio.
    // Conta solo quello della carta presa, sennò ogni trascinamento col dito si annullerebbe subito.
    const perso = (e: PointerEvent) => {
      if (this.corso && e.target === this.corso.sorgente) this.annulla(e);
    };
    // Lasciando la finestra col tasto premuto il rilascio non arriva mai: il gesto finisce qui.
    const sfoca = () => this.lascia();
    r.addEventListener("pointerdown", giu);
    r.addEventListener("pointermove", muovi);
    r.addEventListener("pointerup", su);
    r.addEventListener("pointercancel", annulla);
    r.addEventListener("lostpointercapture", perso);
    window.addEventListener("blur", sfoca);
    this.via = () => {
      r.removeEventListener("pointerdown", giu);
      r.removeEventListener("pointermove", muovi);
      r.removeEventListener("pointerup", su);
      r.removeEventListener("pointercancel", annulla);
      r.removeEventListener("lostpointercapture", perso);
      window.removeEventListener("blur", sfoca);
    };
  }

  /** Mentre una carta è in mano, chi gioca non deve poter fare altro (né la A da tastiera). */
  get attivo(): boolean {
    return this.corso !== null;
  }

  smonta(): void {
    this.via();
    if (this.corso) this.chiudi(null);
    this.ritorno?.finisci();
    this.fermaInerzia();
    this.candidato = null;
    this.scorre = null;
  }

  /** Il gesto finisce senza mossa: la carta presa torna al suo posto, quella toccata resta lì. */
  private lascia(): void {
    if (this.corso) this.chiudi(null);
    this.candidato = null;
  }

  private giu(e: PointerEvent): void {
    if (!e.isPrimary || e.button !== 0 || this.corso) return;
    this.zitto = null;
    // Un dito sulla mano che scorre ancora la ferma, come in ogni elenco del telefono: quel tocco
    // serve a fermarla, non ad aprire il menu della carta (ma un trascinamento si può fare).
    if (this.inerzia && this.inerzia.box.contains(e.target as Node)) {
      this.fermaInerzia();
      this.zitto = e.pointerId;
    }
    const el = (e.target as HTMLElement).closest<HTMLElement>(this.o.selettore);
    this.candidato = el ? { el, x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType !== "mouse" } : null;
  }

  private muovi(e: PointerEvent): void {
    // Col mouse, un movimento senza tasti premuti vuol dire che il rilascio si è perso.
    if (e.pointerType === "mouse" && e.buttons === 0 && (this.corso || this.candidato)) {
      this.lascia();
      return;
    }
    if (this.corso) {
      if (e.pointerId !== this.candidato?.id) return;
      e.preventDefault();
      this.segui(e.clientX, e.clientY);
      return;
    }
    if (this.scorre) {
      if (e.pointerId === this.scorre.id) this.scorri(e);
      return;
    }
    const c = this.candidato;
    if (!c || e.pointerId !== c.id) return;
    const dx = e.clientX - c.x;
    const dy = e.clientY - c.y;
    if (Math.hypot(dx, dy) < (c.touch ? SOGLIA.touch : SOGLIA.mouse)) return;
    // Il tavolo si è ridisegnato sotto il dito (una carta pescata, la fine del turno avversario):
    // quella carta non c'è più, e la sua posizione nella mano potrebbe essere di un'altra.
    if (!c.el.isConnected) {
      this.candidato = null;
      return;
    }
    const box = c.touch && this.o.scorrevole ? c.el.closest<HTMLElement>(this.o.scorrevole) : null;
    // Se la mano non sborda non c'è niente da scorrere: qualunque direzione prende la carta.
    if (box && box.scrollWidth > box.clientWidth + 1 && !(dy < 0 && -dy >= Math.abs(dx) * PENDENZA)) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        this.scorre = { box, id: c.id, x0: c.x, da: box.scrollLeft, storia: [] };
        this.candidato = null;
        box.style.scrollSnapType = "none";
        this.o.quandoParte();
        this.scorri(e);
      } else this.candidato = null; // verso il basso: non va da nessuna parte
      return;
    }
    const presa = this.o.prendi(c.el);
    if (presa === null) {
      this.candidato = null;
      return;
    }
    if (typeof presa === "string") {
      // Una volta sola: il perché si legge, la carta resta dov'è. Era un trascinamento, non un
      // tocco: niente dettaglio per la pressione lunga, e niente menu al rilascio (direbbe lo stesso).
      this.o.scrivi(presa);
      suona("annulla");
      this.o.quandoParte();
      this.zitto = c.id;
      this.candidato = null;
      return;
    }
    this.parti(c.el, presa, e);
  }

  private parti(sorgente: HTMLElement, presa: Presa, e: PointerEvent): void {
    const c = this.candidato!;
    // Una carta lasciata fuori un attimo fa e ripresa subito: il suo ritorno finisce adesso.
    this.ritorno?.finisci();
    const r = sorgente.getBoundingClientRect();
    const fantasma = document.createElement("div");
    fantasma.className = "du-trascinata";
    fantasma.innerHTML = presa.fantasma;
    Object.assign(fantasma.style, { width: `${r.width}px`, height: `${r.height}px` });
    fantasma.style.setProperty("--vw", `${r.width}px`);
    this.o.strato.append(fantasma);
    const mano = this.o.scorrevole ? this.o.radice.querySelector<HTMLElement>(this.o.scorrevole) : null;
    this.corso = {
      presa,
      sorgente,
      fantasma,
      partenza: r,
      presaX: c.x - r.left,
      presaY: c.y - r.top,
      touch: c.touch,
      sopra: null,
      mano,
      y0: c.touch && mano?.contains(sorgente) ? c.y : null,
    };
    try {
      sorgente.setPointerCapture(e.pointerId);
    } catch {
      // Se il puntatore non si può catturare, gli eventi arrivano comunque alla radice.
    }
    sorgente.classList.add("in-presa");
    this.o.radice.classList.add("trascinando");
    for (const m of presa.mete) for (const el of illuminati(m)) el.classList.add("meta-ok");
    this.o.quandoParte();
    this.o.scrivi(presa.invito);
    suona("carta");
    this.segui(e.clientX, e.clientY);
  }

  /**
   * Il punto che decide la meta: col mouse il puntatore, sul touch il centro della carta. Sopra
   * la mano vale solo una meta che è la mano stessa; e vedi `SOLLEVA`.
   */
  private segui(x: number, y: number): void {
    const k = this.corso!;
    const { width: w, height: h } = k.partenza;
    // Sul touch la carta sta sopra al dito (sennò il dito la copre); col mouse resta agganciata.
    const sx = k.touch ? x - w / 2 : x - k.presaX;
    const sy = k.touch ? y - h - 12 : y - k.presaY;
    k.fantasma.style.transform = `translate(${sx}px, ${sy}px) rotate(-4deg) scale(1.06)`;
    const px = k.touch ? sx + w / 2 : x;
    const py = k.touch ? sy + h / 2 : y;
    let meta: Meta | null;
    if (dentro(k.mano, px, py)) meta = k.presa.mete.find((m) => m.el === k.mano) ?? null;
    else if (k.y0 !== null && k.y0 - y < SOLLEVA) meta = null;
    else meta = this.metaIn(px, py);
    if (meta === k.sopra) return;
    if (k.sopra) for (const el of illuminati(k.sopra)) el.classList.remove("meta-sopra");
    k.sopra = meta;
    if (meta) {
      for (const el of illuminati(meta)) el.classList.add("meta-sopra");
      suona("cursore");
    }
    this.o.scrivi(meta ? meta.testo : k.presa.invito);
  }

  /** La meta sotto il punto: la più piccola che lo contiene (una creatura vince sulla sua panchina), o la più vicina entro la tolleranza. */
  private metaIn(x: number, y: number): Meta | null {
    let dentro: { m: Meta; area: number } | null = null;
    let vicina: { m: Meta; d: number } | null = null;
    for (const m of this.corso!.presa.mete) {
      for (const r of m.zone ? m.zone() : [m.el.getBoundingClientRect()]) {
        if (!r.width || !r.height) continue;
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const d = Math.hypot(dx, dy);
        if (d === 0) {
          const area = r.width * r.height;
          if (!dentro || area < dentro.area) dentro = { m, area };
        } else if (d <= TOLLERANZA && (!vicina || d < vicina.d)) vicina = { m, d };
      }
    }
    return dentro?.m ?? vicina?.m ?? null;
  }

  /** La mano segue il dito (le carte hanno `touch-action: none`: il browser non lo fa). */
  private scorri(e: PointerEvent): void {
    const k = this.scorre!;
    k.box.scrollLeft = k.da - (e.clientX - k.x0);
    k.storia.push({ x: e.clientX, t: e.timeStamp });
    if (k.storia.length > 6) k.storia.shift();
  }

  /** Il dito si stacca: la mano continua per inerzia, rallentando, poi si riallinea alle carte. */
  private finisciScorrimento(e: PointerEvent): void {
    const k = this.scorre!;
    this.scorre = null;
    this.o.quandoFinisce();
    const recenti = k.storia.filter((p) => e.timeStamp - p.t < 100);
    const primo = recenti[0];
    const ultimo = recenti[recenti.length - 1];
    let v = primo && ultimo && ultimo.t > primo.t ? (ultimo.x - primo.x) / (ultimo.t - primo.t) : 0;
    if (Math.abs(v) < 0.05 || movimentoRidotto()) {
      k.box.style.scrollSnapType = "";
      return;
    }
    let prima = performance.now();
    const passo = (ora: number) => {
      const dt = Math.min(48, ora - prima);
      prima = ora;
      const pos = k.box.scrollLeft;
      k.box.scrollLeft = pos - v * dt;
      v *= Math.pow(0.94, dt / 16);
      // Si ferma quando rallenta abbastanza o quando sbatte contro un bordo.
      if (Math.abs(v) > 0.02 && k.box.scrollLeft !== pos) this.inerzia = { box: k.box, frame: requestAnimationFrame(passo) };
      else this.fermaInerzia();
    };
    this.inerzia = { box: k.box, frame: requestAnimationFrame(passo) };
  }

  private fermaInerzia(): void {
    if (!this.inerzia) return;
    cancelAnimationFrame(this.inerzia.frame);
    this.inerzia.box.style.scrollSnapType = "";
    this.inerzia = null;
  }

  private su(e: PointerEvent): void {
    if (e.pointerId === this.zitto) {
      this.zitto = null;
      this.o.quandoFinisce();
    }
    if (this.scorre) {
      if (e.pointerId === this.scorre.id) this.finisciScorrimento(e);
      return;
    }
    if (!this.corso) {
      // Solo il suo dito: un secondo dito che tocca e si alza altrove non lo cancella.
      if (e.pointerId === this.candidato?.id) this.candidato = null;
      return;
    }
    if (e.pointerId !== this.candidato?.id) return;
    this.segui(e.clientX, e.clientY);
    this.chiudi(this.corso.sopra);
  }

  private annulla(e: PointerEvent): void {
    if (e.pointerId === this.zitto) this.zitto = null;
    if (this.scorre && e.pointerId === this.scorre.id) {
      this.scorre.box.style.scrollSnapType = "";
      this.scorre = null;
      return;
    }
    if (e.pointerId !== this.candidato?.id) return;
    if (this.corso) this.chiudi(null);
    this.candidato = null;
  }

  /** Fine del gesto: sulla meta la mossa parte, fuori la carta torna dov'era. */
  private chiudi(meta: Meta | null): void {
    const k = this.corso!;
    this.corso = null;
    this.candidato = null;
    const qui = k.fantasma.getBoundingClientRect();
    for (const m of k.presa.mete) for (const el of illuminati(m)) el.classList.remove("meta-ok", "meta-sopra");
    this.o.radice.classList.remove("trascinando");
    this.o.quandoFinisce();
    if (meta) {
      k.fantasma.remove();
      k.sorgente.classList.remove("in-presa");
      suona("conferma");
      meta.fai(qui);
      return;
    }
    this.o.scrivi(null);
    // Una volta sola: la chiamano sia la fine dell'animazione sia `finisci` (carta ripresa al volo).
    let fatto = false;
    const torna = () => {
      if (fatto) return;
      fatto = true;
      if (this.ritorno?.fantasma === k.fantasma) this.ritorno = null;
      k.fantasma.remove();
      k.sorgente.classList.remove("in-presa");
    };
    if (movimentoRidotto() || !k.sorgente.isConnected) {
      torna();
      return;
    }
    const a = k.sorgente.getBoundingClientRect();
    const anim = k.fantasma.animate([{ transform: k.fantasma.style.transform }, { transform: `translate(${a.left}px, ${a.top}px)` }], {
      duration: 180,
      easing: "ease-out",
      fill: "forwards",
    });
    this.ritorno = {
      fantasma: k.fantasma,
      finisci: () => {
        torna();
        anim.cancel();
      },
    };
    anim.finished.then(torna, torna);
  }
}
