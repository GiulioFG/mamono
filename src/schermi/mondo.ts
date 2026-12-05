import { musica, suona } from "../audio/audio.ts";
import { AVVERSARI, LUOGHI, SIGILLI_PER_IL_FARO, luogo as datiLuogo } from "../avventura/avversari.ts";
import { DEL_CIRCOLO, STANZE } from "../avventura/luoghi.ts";
import { sposta, type Direzione, type Partita } from "../avventura/partita.ts";
import { MAPPA_ALTEZZA, MAPPA_LARGHEZZA, POSIZIONI, cammino, canvasIconaLuogo, canvasMappa, luogoVerso } from "../grafica/mappa-mondo.ts";
import { LATO_SPRITE, disegnaPersonaggio } from "../grafica/sprite.ts";
import { TIPI } from "../motore/tipi.ts";
import { esc, vai, type Schermata } from "./app.ts";
import { htmlEnergia, htmlSigillo } from "./carta-vista.ts";
import { chiudiDialoghi, dialogo } from "./dialogo.ts";
import { ascolta, creaPad, premuto, type Tasto } from "./input.ts";
import "./luogo.css";
import "./mondo.css";
import { apriPausa } from "./pausa.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * La mappa dell'arcipelago. Chi gioca sta sempre su un luogo; le frecce lo portano, lungo le
 * strade, al luogo più vicino in quella direzione; A entra. Col dito (o il mouse) si tocca un luogo
 * per andarci, e si ritocca per entrare.
 *
 * La mappa è disegnata a 320×240 pixel e ingrandita di un fattore INTERO dei pixel del
 * dispositivo: è l'unico modo perché i pixel restino quadrati e nitidi su ogni schermo.
 */

/** Velocità sulla mappa, in pixel della mappa al millisecondo (B tenuto: il doppio). */
const VELOCITA = 0.14;
/** Quanto vicino (pixel della mappa) deve cadere un tocco per scegliere un luogo. */
const RAGGIO_TOCCO = 22;

const ORDINE_LUOGHI = LUOGHI.map((l) => l.id).filter((id) => POSIZIONI[id]);

function piuVicino(x: number, y: number): string {
  let meglio = "osservatorio";
  let d = Infinity;
  for (const id of ORDINE_LUOGHI) {
    const p = POSIZIONI[id];
    const q = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (q < d) {
      d = q;
      meglio = id;
    }
  }
  return meglio;
}

/** Da dove si parte: il luogo appena lasciato, o quello salvato, o il più vicino al punto salvato. */
function luogoIniziale(p: Partita, da: unknown): string {
  if (typeof da === "string" && POSIZIONI[da]) return da;
  if (POSIZIONI[p.posizione.luogo]) return p.posizione.luogo;
  return piuVicino(p.posizione.x, p.posizione.y);
}

function faroChiuso(p: Partita): boolean {
  return p.sigilli.length < SIGILLI_PER_IL_FARO;
}

/** Il pannello del luogo scelto: cosa è, chi ci duella, a che punto sei. */
function htmlPannello(id: string, p: Partita): string {
  const l = datiLuogo(id);
  // Nico lascia l'Osservatorio quando il Faro si apre (lo si ritrova in cima): qui non si conta più.
  const duellanti = AVVERSARI.filter((a) => a.luogo === id && !(a.id === "nico" && p.storia["faro-aperto"]));
  const chiuso = id === "faro" && faroChiuso(p);
  const vinti = duellanti.filter((a) => p.vittorie[a.id]).length;
  const tipo = l.tipo;
  const righe = duellanti
    .map((a) => {
      const ok = !!p.vittorie[a.id];
      return `<li class="${ok ? "battuto" : ""}"><span class="mondo-segno" aria-hidden="true">${ok ? "✓" : "·"}</span><span>${esc(a.nome)} <small>${esc(a.titolo)}</small></span></li>`;
    })
    .join("");
  const preso = !!tipo && p.sigilli.includes(tipo);
  const sigillo = tipo
    ? `<p class="mondo-sigillo${preso ? " preso" : ""}">${htmlSigillo(tipo, preso ? "" : "pausa-sigillo--manca")}<span>${
        preso ? "Sigillo conquistato!" : "Sigillo da conquistare: batti chi guida il circolo."
      }</span></p>`
    : "";
  return `<div class="mondo-testa">
      <h2>${esc(l.nome)}</h2>
      ${tipo ? `<p class="mondo-tipo">${htmlEnergia(tipo)} Circolo ${esc(DEL_CIRCOLO[tipo])}</p>` : ""}
    </div>
    <p class="mondo-descrizione">${esc(l.descrizione)}</p>
    ${duellanti.length ? `<p class="mondo-conto">Duellanti battuti: <strong>${vinti} su ${duellanti.length}</strong></p><ul class="mondo-duellanti">${righe}</ul>` : ""}
    ${sigillo}
    ${chiuso ? `<p class="mondo-chiuso">Chiuso: servono ${SIGILLI_PER_IL_FARO} sigilli (ne hai ${p.sigilli.length}).</p>` : ""}
    <div class="mondo-azioni">
      <button type="button" class="bottone primario mondo-entra" ${chiuso ? "disabled" : ""}>Entra</button>
      <button type="button" class="bottone piccolo mondo-menu">Menu</button>
    </div>
    <div class="mondo-miei" title="I tuoi sigilli: ${p.sigilli.length} su 6">${TIPI.map((t) =>
      htmlSigillo(t, p.sigilli.includes(t) ? "" : "pausa-sigillo--manca"),
    ).join("")}</div>
    <p class="mondo-aiuto">Frecce: viaggia · Z/Invio: entra · X: più veloce · Esc: menu</p>`;
}

const schermataMondo: Schermata = (sezione, dati) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  musica("mondo");
  let qui = luogoIniziale(partita(), dati?.da);
  let dir: Direzione = "giu";

  // Sulla mappa la posizione salvata è il punto del luogo, con `luogo: "mondo"`: così «Continua»
  // dal titolo riapre la mappa e non la stanza appena lasciata.
  const salvaQui = () => {
    const pos = POSIZIONI[qui];
    aggiorna((p) => sposta(p, { luogo: "mondo", x: pos.x, y: pos.y, direzione: dir }));
  };

  sezione.innerHTML = `<div class="mondo-corpo">
      <div class="mondo-mappa"><canvas class="mondo-canvas pixel" role="img" aria-label="Mappa dell'arcipelago"></canvas></div>
      <aside class="mondo-pannello riquadro" aria-live="polite"></aside>
    </div>`;
  sezione.append(creaPad());
  const corpo = sezione.querySelector<HTMLElement>(".mondo-corpo")!;
  const contenitore = sezione.querySelector<HTMLElement>(".mondo-mappa")!;
  const canvas = sezione.querySelector<HTMLCanvasElement>(".mondo-canvas")!;
  const pannello = sezione.querySelector<HTMLElement>(".mondo-pannello")!;
  const ctx = canvas.getContext("2d")!;
  const fondo = canvasMappa();

  // ── Misure: fattore intero sui pixel del dispositivo ──
  let scala = 1;
  const largo = matchMedia("(min-width: 900px)");
  const dimensiona = () => {
    const dpr = window.devicePixelRatio || 1;
    // Il bordo della tela (mondo.css: 3px per lato) sta fuori dalla misura: va tolto prima.
    const w = (contenitore.clientWidth - 6) * dpr;
    // Su due colonne la mappa ha tutta l'altezza; su una, al massimo poco più di metà schermo
    // (sotto c'è il pannello, e sotto ancora la pulsantiera).
    const h = ((largo.matches ? contenitore.clientHeight : window.innerHeight * 0.52) - 10) * dpr;
    scala = Math.max(1, Math.floor(Math.min(w / MAPPA_LARGHEZZA, h / MAPPA_ALTEZZA)));
    canvas.width = MAPPA_LARGHEZZA * scala;
    canvas.height = MAPPA_ALTEZZA * scala;
    canvas.style.width = `${(MAPPA_LARGHEZZA * scala) / dpr}px`;
    canvas.style.height = `${(MAPPA_ALTEZZA * scala) / dpr}px`;
  };
  const osserva = new ResizeObserver(dimensiona);
  osserva.observe(corpo);
  dimensiona();

  // ── Stato ──
  let viaggio: { punti: Array<{ x: number; y: number }>; fatti: number; meta: string; ultimo: number } | null = null;
  let entraArrivato = false;
  let occupato = false;
  let smontato = false;
  let chiudiPausa: (() => void) | null = null;
  let posizione = { ...POSIZIONI[qui] };

  const pannelloAggiornato = () => {
    pannello.innerHTML = htmlPannello(viaggio?.meta ?? qui, partita());
    pannello.querySelector(".mondo-entra")?.addEventListener("click", () => entra());
    pannello.querySelector(".mondo-menu")?.addEventListener("click", () => apriMenu());
  };

  salvaQui();
  pannelloAggiornato();

  const vaiA = (meta: string) => {
    if (meta === qui || viaggio) return;
    const punti = cammino(qui, meta) ?? [{ ...POSIZIONI[qui] }, { ...POSIZIONI[meta] }];
    suona("cursore");
    viaggio = { punti, fatti: 0, meta, ultimo: performance.now() };
    pannelloAggiornato();
  };

  const arrivo = (meta: string) => {
    viaggio = null;
    qui = meta;
    posizione = { ...POSIZIONI[qui] };
    salvaQui();
    pannelloAggiornato();
    if (entraArrivato) {
      entraArrivato = false;
      entra();
    }
  };

  /** Fa avanzare il viaggio lungo la spezzata della strada, del tempo passato dall'ultimo giro. */
  const avanza = (t: number) => {
    if (!viaggio) return;
    let resto = Math.max(0, t - viaggio.ultimo) * VELOCITA * (premuto("b") ? 2 : 1);
    viaggio.ultimo = t;
    const pts = viaggio.punti;
    while (resto > 0 && viaggio.fatti < pts.length - 1) {
      const b = pts[viaggio.fatti + 1];
      const dx = b.x - posizione.x;
      const dy = b.y - posizione.y;
      const lungo = Math.hypot(dx, dy);
      if (lungo > 0) dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "destra" : "sinistra") : dy > 0 ? "giu" : "su";
      if (lungo <= resto) {
        posizione = { x: b.x, y: b.y };
        resto -= lungo;
        viaggio.fatti++;
      } else {
        posizione = { x: posizione.x + (dx / lungo) * resto, y: posizione.y + (dy / lungo) * resto };
        resto = 0;
      }
    }
    if (viaggio.fatti >= pts.length - 1) arrivo(viaggio.meta);
  };

  const entra = () => {
    if (occupato || smontato) return;
    if (viaggio) {
      // A durante il viaggio: si entra appena arrivati.
      entraArrivato = true;
      return;
    }
    const p = partita();
    if (qui === "faro" && faroChiuso(p)) {
      suona("urto");
      occupato = true;
      void dialogo(
        ["Il portone del Faro è chiuso. Sopra, sei incavi a forma di sigillo.", `Servono ${SIGILLI_PER_IL_FARO} sigilli per aprirlo: ne hai ${p.sigilli.length}.`],
        { dentro: corpo },
      ).then(() => {
        occupato = false;
      });
      return;
    }
    const st = STANZE[qui];
    if (!st) return;
    smetti();
    suona("porta");
    aggiorna((x) => sposta(x, { luogo: qui, x: st.ingresso.x, y: st.ingresso.y, direzione: st.ingresso.direzione }));
    vai("luogo", { ingresso: qui });
  };

  const apriMenu = () => {
    if (occupato || chiudiPausa || smontato) return;
    suona("conferma");
    occupato = true;
    chiudiPausa = apriPausa({
      dentro: corpo,
      dopo: { schermo: "mondo", dati: { da: qui } },
      primaDiUscire: salvaQui,
      chiusa: () => {
        chiudiPausa = null;
        occupato = false;
      },
    });
  };

  const smettiAscolto = ascolta((t: Tasto, ripetuto: boolean) => {
    if (occupato || smontato || ripetuto) return;
    if (t === "start") return apriMenu();
    if (t === "a") return entra();
    if (t === "b" || viaggio) return;
    const meta = luogoVerso(qui, t);
    if (meta) vaiA(meta);
    else {
      dir = t;
      suona("urto");
    }
  });

  canvas.addEventListener("click", (e) => {
    if (occupato || smontato) return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * MAPPA_LARGHEZZA;
    const y = ((e.clientY - r.top) / r.height) * MAPPA_ALTEZZA;
    let scelto: string | null = null;
    let d = RAGGIO_TOCCO ** 2;
    for (const id of ORDINE_LUOGHI) {
      const p = POSIZIONI[id];
      // Il simbolo sta un po' sopra il punto del luogo: si misura dal suo centro.
      const q = (p.x - x) ** 2 + (p.y - 8 - y) ** 2;
      if (q <= d) {
        d = q;
        scelto = id;
      }
    }
    if (!scelto) return;
    if (scelto === qui && !viaggio) entra();
    else vaiA(scelto);
  });

  // ── Disegno ──
  const disegna = (t: number) => {
    const p = partita();
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(fondo, 0, 0);
    for (const id of ORDINE_LUOGHI) {
      const pos = POSIZIONI[id];
      const chiuso = id === "faro" && faroChiuso(p);
      ctx.globalAlpha = chiuso ? 0.6 : 1;
      ctx.drawImage(canvasIconaLuogo(id), pos.x - 16, pos.y - 24);
      ctx.globalAlpha = 1;
      if (chiuso) lucchetto(ctx, pos.x + 7, pos.y - 10);
      const tipo = datiLuogo(id).tipo;
      if (tipo && p.sigilli.includes(tipo)) stellina(ctx, pos.x + 10, pos.y - 25);
    }
    // Il cursore: angoli dorati attorno al luogo scelto, che «respirano» di un pixel.
    const meta = POSIZIONI[viaggio?.meta ?? qui];
    const b = Math.floor(t / 400) % 2;
    angoli(ctx, meta.x - 19 - b, meta.y - 27 - b, 38 + 2 * b, 38 + 2 * b);
    const passo: 0 | 1 = viaggio && Math.floor(t / 140) % 2 ? 1 : 0;
    // Vicino a un luogo chi gioca scende davanti al simbolo (sennò lo coprirebbe); lungo la
    // strada torna sulla strada. Lo scarto va a zero in 24 pixel di mappa.
    const vicino = Math.min(...ORDINE_LUOGHI.map((id) => Math.hypot(POSIZIONI[id].x - posizione.x, POSIZIONI[id].y - posizione.y)));
    const giu = Math.round(10 * Math.max(0, 1 - vicino / 24));
    const px = Math.round(posizione.x) - 8;
    const py = Math.round(posizione.y) - 6 + giu;
    ctx.fillStyle = "rgba(10, 8, 20, 0.35)";
    ctx.fillRect(px + 4, py + 14, 8, 2);
    disegnaPersonaggio(ctx, "giocatore", dir, passo, px, py, LATO_SPRITE);
  };

  let raf = 0;
  const giro = (t: number) => {
    if (smontato) return;
    avanza(t);
    if (smontato) return;
    disegna(t);
    raf = requestAnimationFrame(giro);
  };
  raf = requestAnimationFrame(giro);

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

/** Un lucchetto di 7×8 pixel sul Faro chiuso. */
function lucchetto(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#1b1626";
  ctx.fillRect(x, y + 3, 7, 5);
  ctx.fillRect(x + 1, y, 5, 1);
  ctx.fillRect(x + 1, y, 1, 4);
  ctx.fillRect(x + 5, y, 1, 4);
  ctx.fillStyle = "#e8c84a";
  ctx.fillRect(x + 1, y + 4, 5, 3);
  ctx.fillStyle = "#8a6a1a";
  ctx.fillRect(x + 3, y + 5, 1, 1);
}

/** Una stellina dorata sopra i circoli di cui hai il sigillo. */
function stellina(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = "#1b1626";
  ctx.fillRect(x - 1, y + 1, 7, 3);
  ctx.fillRect(x + 1, y - 1, 3, 7);
  ctx.fillStyle = "#e8c84a";
  ctx.fillRect(x, y + 2, 5, 1);
  ctx.fillRect(x + 2, y, 1, 5);
  ctx.fillRect(x + 1, y + 1, 3, 3);
  ctx.fillStyle = "#fff4b8";
  ctx.fillRect(x + 2, y + 1, 1, 1);
}

/** Quattro angoli a «L» di 5 pixel (con un'ombra scura sotto): il cursore della mappa. */
function angoli(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const L = 5;
  const segni = (colore: string, o: number) => {
    ctx.fillStyle = colore;
    const xs = [x + o, x + w - L + o];
    const ys = [y + o, y + h - L + o];
    for (const [i, ax] of xs.entries()) {
      for (const [j, ay] of ys.entries()) {
        // Il tratto orizzontale e quello verticale della «L», sul lato giusto dell'angolo.
        ctx.fillRect(ax, j === 0 ? ay : ay + L - 2, L, 2);
        ctx.fillRect(i === 0 ? ax : ax + L - 2, ay, 2, L);
      }
    }
  };
  segni("#1b1626", 1);
  segni("#e8c84a", 0);
}

export const SCHERMATE: Record<string, Schermata> = {
  mondo: schermataMondo,
};
