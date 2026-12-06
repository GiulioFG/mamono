import { musica, suona } from "../audio/audio.ts";
import { urlAsset } from "../asset/risorse.ts";
import { completezza, nuovaPartita } from "../avventura/partita.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlLogo } from "./carta-vista.ts";
import { ascoltaIndietro, conferma, messaggio } from "./collezione-comune.ts";
import type { Tasto } from "./input.ts";
import { avviso, menu } from "./menu.ts";
import {
  cambiaImpostazioni,
  esportaPartita,
  haPartita,
  impostaPartita,
  impostazioni,
  leggiPartitaDaFile,
  partita,
  ritardoTesto,
  salvataggioVecchio,
  type Impostazioni,
} from "./stato.ts";
import "./titolo.css";

/**
 * La schermata iniziale, la scelta del nome e le opzioni.
 *
 * Lo sfondo è `asset/interfaccia/sfondo-titolo` se c'è; altrimenti un cielo notturno sul mare con
 * un faro, disegnato qui su un canvas a BASSA risoluzione (un terzo dello schermo, ingrandito
 * senza sfumare): costa poco e ha l'aria dei giochi portatili di una volta. Lo stesso disegno, a
 * piena misura, è il «modello» che l'Officina fa scaricare per quello sfondo.
 */

/** Un dado col seme, per avere le stesse stelle a ogni fotogramma. */
function dado(seme: number): () => number {
  let s = seme >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Un fotogramma del cielo: `w`×`h` sono pixel del canvas, `t` i secondi dall'inizio. Il faro sta
 * a sinistra e la luna a destra, così logo e menu al centro non li coprono su uno schermo largo.
 *
 * Su un telefono in verticale il menu prende quasi tutta la larghezza: lì l'orizzonte scende in
 * fondo e il faro si misura sulla larghezza (`s`), così resta sotto il menu invece di finire dietro
 * al logo.
 */
export function disegnaCielo(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const verticale = h > w * 1.2;
  const oriz = Math.round(h * (verticale ? 0.88 : 0.64));
  const s = verticale ? Math.min(h, w * 0.9) : h;
  const cielo = ctx.createLinearGradient(0, 0, 0, oriz);
  cielo.addColorStop(0, "#05061a");
  cielo.addColorStop(0.6, "#151b42");
  cielo.addColorStop(1, "#3a3468");
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, w, oriz);

  // Stelle: ognuna col suo ritmo, più fioche vicino all'orizzonte.
  const r = dado(7);
  const quante = Math.round((w * oriz) / 260);
  for (let i = 0; i < quante; i++) {
    const x = Math.floor(r() * w);
    const y = Math.floor(r() * oriz * 0.92);
    const fase = r() * Math.PI * 2;
    const vel = 0.6 + r() * 2.2;
    const grande = r() < 0.07;
    const alfa = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * vel + fase))) * (1 - (y / oriz) * 0.6);
    ctx.fillStyle = `rgba(255,248,225,${alfa.toFixed(3)})`;
    ctx.fillRect(x, y, 1, 1);
    if (grande) {
      ctx.fillStyle = `rgba(255,248,225,${(alfa * 0.45).toFixed(3)})`;
      ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x, y + 1, 1, 1);
    }
  }

  // Una stella cadente ogni nove secondi, per meno di uno.
  const ciclo = (t % 9) / 9;
  if (ciclo < 0.08) {
    const k = ciclo / 0.08;
    const sx = w * 0.55 + k * w * 0.22;
    const sy = h * 0.06 + k * h * 0.1;
    const coda = ctx.createLinearGradient(sx - w * 0.06, sy - h * 0.027, sx, sy);
    coda.addColorStop(0, "rgba(255,248,225,0)");
    coda.addColorStop(1, `rgba(255,248,225,${(0.9 * (1 - k)).toFixed(3)})`);
    ctx.strokeStyle = coda;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx - w * 0.06, sy - h * 0.027);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  }

  // La luna piena, con l'alone.
  const lx = Math.round(w * 0.8);
  const ly = Math.round(h * 0.17);
  const lr = Math.max(4, Math.round(Math.min(w, h) * 0.055));
  const alone = ctx.createRadialGradient(lx, ly, lr, lx, ly, lr * 4);
  alone.addColorStop(0, "rgba(255,240,200,0.22)");
  alone.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = alone;
  ctx.fillRect(lx - lr * 4, ly - lr * 4, lr * 8, lr * 8);
  ctx.fillStyle = "#f6edd0";
  ctx.beginPath();
  ctx.arc(lx, ly, lr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(190,175,140,0.55)";
  for (const [cx, cy, cr] of [
    [-0.35, -0.2, 0.22],
    [0.25, 0.3, 0.18],
    [0.3, -0.35, 0.12],
  ]) {
    ctx.beginPath();
    ctx.arc(lx + cx * lr, ly + cy * lr, Math.max(1, cr * lr), 0, Math.PI * 2);
    ctx.fill();
  }

  // Isole lontane sull'orizzonte.
  ctx.fillStyle = "#1c1d40";
  for (const [centro, larghezza, altezza] of [
    [0.56, 0.16, 0.035],
    [0.93, 0.13, 0.025],
    [0.42, 0.05, 0.012],
  ]) {
    const x0 = Math.round(w * (centro - larghezza / 2));
    const x1 = Math.round(w * (centro + larghezza / 2));
    for (let x = x0; x < x1; x++) {
      const k = (x - x0) / (x1 - x0);
      const alto = Math.round(s * altezza * Math.sin(k * Math.PI) * (0.85 + 0.15 * Math.sin(k * 17)));
      ctx.fillRect(x, oriz - alto, 1, alto);
    }
  }

  // Il mare.
  const mare = ctx.createLinearGradient(0, oriz, 0, h);
  mare.addColorStop(0, "#1d2350");
  mare.addColorStop(1, "#080a1c");
  ctx.fillStyle = mare;
  ctx.fillRect(0, oriz, w, h - oriz);
  // Il riflesso della luna: trattini che tremano, più larghi verso chi guarda.
  for (let y = oriz + 1; y < h; y += 2) {
    const prof = (y - oriz) / (h - oriz);
    const larg = Math.max(1, Math.round(lr * (0.6 + prof * 2.4) * (0.6 + 0.4 * Math.sin(t * 2 + y * 0.7))));
    const scarto = Math.round(Math.sin(t * 1.3 + y * 0.35) * 2);
    ctx.fillStyle = `rgba(246,237,208,${(0.5 * (1 - prof * 0.75)).toFixed(3)})`;
    ctx.fillRect(Math.round(lx - larg / 2 + scarto), y, larg, 1);
  }
  // Le onde: trattini chiari che scorrono, più veloci e lunghi vicino a chi guarda.
  const ro = dado(99);
  for (let y = oriz + 2; y < h; y += 3) {
    const prof = (y - oriz) / (h - oriz);
    const n = Math.max(2, Math.round(w / 36));
    const vel = 2 + prof * 9;
    ctx.fillStyle = `rgba(120,150,230,${(0.1 + prof * 0.22).toFixed(3)})`;
    for (let i = 0; i < n; i++) {
      const base = ro() * (w + 20);
      const lung = 2 + Math.round(ro() * (3 + prof * 8));
      const x = Math.round((base + t * vel) % (w + 20)) - 10;
      ctx.fillRect(x, y, lung, 1);
    }
  }

  // La scogliera, con un filo di luce lunare sul bordo.
  const scoglio: Array<[number, number]> = [
    [0, h],
    [0, oriz - s * 0.06],
    [w * 0.05, oriz - s * 0.085],
    [w * 0.19, oriz - s * 0.1],
    [w * 0.26, oriz - s * 0.075],
    [w * 0.3, oriz + s * 0.02],
    [w * 0.34, h],
  ];
  ctx.fillStyle = "#0b0d20";
  ctx.beginPath();
  scoglio.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(140,150,220,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  scoglio.slice(1, 6).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();

  // Il faro: torre a fasce (lato destro in ombra), ballatoio, lanterna, tetto.
  const fx = Math.round(w * 0.15);
  const base = Math.round(oriz - s * 0.095);
  const alto = Math.max(12, Math.round(s * 0.2));
  const largBase = Math.max(4, Math.round(s * 0.036));
  const largCima = Math.max(3, Math.round(largBase * 0.68));
  for (let y = base; y > base - alto; y--) {
    const k = (base - y) / alto;
    const larg = Math.round(largBase + (largCima - largBase) * k);
    ctx.fillStyle = Math.floor(k * 5) % 2 === 0 ? "#d9d2bf" : "#b23a34";
    ctx.fillRect(fx - Math.floor(larg / 2), y, larg, 1);
    ctx.fillStyle = "rgba(5,6,26,0.45)";
    ctx.fillRect(fx + Math.ceil(larg / 6), y, Math.floor(larg / 2) - Math.ceil(larg / 6) + 1, 1);
  }
  const cima = base - alto;
  ctx.fillStyle = "#24203a";
  ctx.fillRect(fx - Math.floor(largCima / 2) - 2, cima - 1, largCima + 4, 2);
  const altoLanterna = Math.max(3, Math.round(s * 0.028));
  const lanternaY = cima - 1 - Math.ceil(altoLanterna / 2);
  ctx.fillStyle = "#ffe9a0";
  ctx.fillRect(fx - Math.floor(largCima / 2), cima - 1 - altoLanterna, largCima, altoLanterna);
  ctx.fillStyle = "#6a1c1c";
  ctx.beginPath();
  ctx.moveTo(fx - Math.floor(largCima / 2) - 1, cima - 1 - altoLanterna);
  ctx.lineTo(fx + 0.5, cima - 1 - altoLanterna - Math.max(2, Math.round(altoLanterna * 0.9)));
  ctx.lineTo(fx + Math.ceil(largCima / 2) + 1, cima - 1 - altoLanterna);
  ctx.closePath();
  ctx.fill();

  // Il fascio gira: visto di lato è lungo, quando punta verso di noi diventa un lampo.
  const angolo = t * 0.75;
  const dx = Math.cos(angolo);
  const verso = Math.sin(angolo);
  const forza = 0.25 + 0.75 * Math.max(0, verso);
  const lungh = w * 1.1 * Math.abs(dx) + 4;
  const apertura = s * 0.012 + s * 0.05 * Math.abs(dx);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const fascio = ctx.createLinearGradient(fx, lanternaY, fx + dx * lungh, lanternaY);
  fascio.addColorStop(0, `rgba(255,236,170,${(0.5 * forza).toFixed(3)})`);
  fascio.addColorStop(1, "rgba(255,236,170,0)");
  ctx.fillStyle = fascio;
  ctx.beginPath();
  ctx.moveTo(fx, lanternaY - 1);
  ctx.lineTo(fx + dx * lungh, lanternaY - apertura);
  ctx.lineTo(fx + dx * lungh, lanternaY + apertura * 0.7);
  ctx.lineTo(fx, lanternaY + 1);
  ctx.closePath();
  ctx.fill();
  const lampo = Math.pow(Math.max(0, verso), 6);
  const raggio = 3 + s * 0.012 + s * 0.06 * lampo;
  const luce = ctx.createRadialGradient(fx, lanternaY, 0, fx, lanternaY, raggio);
  luce.addColorStop(0, `rgba(255,240,190,${(0.55 + 0.4 * lampo).toFixed(3)})`);
  luce.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = luce;
  ctx.fillRect(fx - raggio, lanternaY - raggio, raggio * 2, raggio * 2);
  ctx.restore();
}

/**
 * Mette lo sfondo del titolo in fondo a `sezione` (immagine della cartella o cielo animato).
 * Restituisce come fermarlo. Con «riduci movimento» il cielo è un'immagine ferma.
 */
function montaSfondo(sezione: HTMLElement): () => void {
  const url = urlAsset("interfaccia/sfondo-titolo");
  if (url) {
    sezione.prepend(html(`<img class="titolo-sfondo" src="${url}" alt="" draggable="false">`));
    return () => {};
  }
  const canvas = html<HTMLCanvasElement>(`<canvas class="titolo-sfondo pixel" aria-hidden="true"></canvas>`);
  sezione.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inizio = performance.now();
  let raf = 0;
  const giro = (ora: number) => {
    // Un pixel del canvas = 3 pixel dello schermo (2 sui telefoni, dove lo schermo è piccolo).
    const scala = innerWidth < 700 ? 2 : 3;
    const w = Math.max(80, Math.ceil(canvas.clientWidth / scala));
    const h = Math.max(60, Math.ceil(canvas.clientHeight / scala));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    disegnaCielo(ctx, w, h, fermo ? 2.1 : (ora - inizio) / 1000);
    if (!fermo) raf = requestAnimationFrame(giro);
  };
  raf = requestAnimationFrame(giro);
  const ridisegna = () => {
    if (fermo) raf = requestAnimationFrame(giro);
  };
  addEventListener("resize", ridisegna);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", ridisegna);
  };
}

// ── Titolo ─────────────────────────────────────────────────────────────────────────────────

function continua(): void {
  if (partita().posizione.luogo === "mondo") vai("mondo");
  else vai("luogo");
}

const titolo: Schermata = (sezione) => {
  musica("titolo");
  const ferma = montaSfondo(sezione);
  const contenuto = html(`<div class="titolo-contenuto">
      <div class="titolo-logo">${htmlLogo()}</div>
      <nav class="titolo-menu riquadro" aria-label="Menu principale"></nav>
      <p class="titolo-piede">frecce per muoversi · <kbd>Z</kbd>/<kbd>Invio</kbd> conferma · <kbd>X</kbd> indietro</p>
    </div>`);
  sezione.append(contenuto);

  let notaContinua = "nessuna partita salvata";
  if (haPartita()) {
    const p = partita();
    const c = completezza(p);
    notaContinua = `${esc(p.nome)} · ${p.sigilli.length} sigilli · ${c.avute}/${c.totale} carte`;
  }
  let chiudiMenu: () => void = () => {};
  const nuova = async () => {
    if (haPartita()) {
      chiudiMenu();
      const si = await conferma(
        `C'è già la partita di <b>${esc(partita().nome)}</b>. Una nuova la cancella: collezione, mazzi e sigilli spariscono.<br><small>Per tenerla, prima esportala dalle Opzioni.</small>`,
        { si: "Ricomincia da capo", no: "No, tienila", pericolo: true },
      );
      if (!si) {
        apriMenu(1);
        return;
      }
    }
    vai("nome");
  };
  const apriMenu = (scelta: number) => {
    chiudiMenu = menu(
      contenuto.querySelector<HTMLElement>(".titolo-menu")!,
      [
        { testo: "Continua", nota: notaContinua, azione: continua, spenta: !haPartita() },
        { testo: "Nuova partita", azione: () => void nuova() },
        { testo: "Officina degli asset", nota: "immagini e suoni tuoi al posto di quelli del gioco", azione: () => vai("officina", { dopo: { schermo: "titolo" } }) },
        { testo: "Opzioni", azione: () => vai("opzioni", { dopo: { schermo: "titolo" } }) },
        {
          testo: "La Spedizione",
          nota: "il gioco di prima",
          azione: () => {
            location.href = "?modo=spedizione";
          },
        },
      ],
      { scelta, classe: "titolo-voci" },
    );
  };
  apriMenu(haPartita() ? 0 : 1);
  if (salvataggioVecchio()) avviso("La partita salvata era delle regole di prima (energie, mazzi da 40): non si può continuare. Si ricomincia da capo.");
  return () => {
    chiudiMenu();
    ferma();
  };
};

// ── Nome ───────────────────────────────────────────────────────────────────────────────────

/** Nomi da proporre: corti, e diversi da quelli dei personaggi del mondo. */
const NOMI = ["Ale", "Sami", "Noa", "Mel", "Ivo", "Zoe", "Elia", "Nina", "Leo", "Bea", "Tito", "Viola", "Ada", "Pio", "Rita", "Max"];
const NOME_MASSIMO = 12;

function nomeACaso(diverso = ""): string {
  const scelti = NOMI.filter((n) => n !== diverso);
  return scelti[Math.floor(Math.random() * scelti.length)];
}

/** Un seme a 31 bit: lo stesso dado per buste e duelli per tutta la partita. */
function semeNuovo(): number {
  const v = new Uint32Array(1);
  crypto.getRandomValues(v);
  return v[0] & 0x7fffffff;
}

const nome: Schermata = (sezione) => {
  musica("titolo");
  const ferma = montaSfondo(sezione);
  const suggerito = nomeACaso();
  const box = html<HTMLFormElement>(`<form class="nome-box riquadro" autocomplete="off">
      <h2>Come ti chiami?</h2>
      <p class="nome-spiega">Così ti chiameranno la professoressa, il tuo rivale e tutti i duellanti dell'arcipelago.</p>
      <div class="nome-campo">
        <input id="nome-input" type="text" maxlength="${NOME_MASSIMO}" value="${esc(suggerito)}" aria-label="Il tuo nome" spellcheck="false" enterkeyhint="go">
        <button type="button" class="bottone piccolo nome-caso" title="Proponi un altro nome">Un altro</button>
      </div>
      <p class="nome-conta"><span>${suggerito.length}</span>/${NOME_MASSIMO}</p>
      <div class="nome-azioni">
        <button type="button" class="bottone nome-indietro">◀ Indietro</button>
        <button type="submit" class="bottone primario">Comincia ▶</button>
      </div>
    </form>`);
  const centro = html(`<div class="titolo-contenuto titolo-contenuto--centro"></div>`);
  centro.append(box);
  sezione.append(centro);
  const input = box.querySelector<HTMLInputElement>("input")!;
  const conta = box.querySelector<HTMLElement>(".nome-conta span")!;
  input.addEventListener("input", () => (conta.textContent = String(input.value.length)));
  box.querySelector(".nome-caso")!.addEventListener("click", () => {
    suona("cursore");
    input.value = nomeACaso(input.value);
    conta.textContent = String(input.value.length);
    input.focus();
  });
  const indietro = () => {
    suona("annulla");
    vai("titolo");
  };
  box.querySelector(".nome-indietro")!.addEventListener("click", indietro);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") indietro();
  });
  box.addEventListener("submit", (e) => {
    e.preventDefault();
    const scelto = input.value.trim().slice(0, NOME_MASSIMO) || suggerito;
    suona("conferma");
    impostaPartita(nuovaPartita(scelto, semeNuovo()));
    vai("luogo");
  });
  // Quando il campo non ha il fuoco (dopo un tocco altrove) i tasti tornano ai comandi.
  const smetti = ascoltaIndietro(
    () => vai("titolo"),
    (t) => {
      if (t === "a") box.requestSubmit();
    },
  );
  const fuoco = setTimeout(() => {
    input.focus();
    input.select();
  }, 60);
  return () => {
    clearTimeout(fuoco);
    smetti();
    ferma();
  };
};

// ── Opzioni ────────────────────────────────────────────────────────────────────────────────

const TESTO: Array<[Impostazioni["testo"], string]> = [
  ["lento", "Lento"],
  ["normale", "Normale"],
  ["veloce", "Veloce"],
];
const RITMO: Array<[Impostazioni["ritmo"], string]> = [
  ["calmo", "Calmo"],
  ["normale", "Normale"],
  ["svelto", "Svelto"],
];
const FRASE_PROVA = "Così scorrono le parole nei dialoghi.";

const opzioni: Schermata = (sezione, dati) => {
  const dopo: Dopo = dati?.dopo ?? { schermo: "titolo" };
  const ferma = montaSfondo(sezione);
  const i = impostazioni();
  const scelte = (nome: string, voci: Array<[string, string]>, attuale: string) =>
    `<div class="opz-scelte" role="radiogroup" aria-label="${nome}">${voci
      .map(([v, t]) => `<button type="button" role="radio" class="opz-scelta" data-valore="${v}" aria-checked="${v === attuale}">${t}</button>`)
      .join("")}</div>`;
  const box = html(`<div class="opz-box riquadro">
      <h2>Opzioni</h2>
      <div class="opz-riga" data-riga="musica"><label for="opz-musica">Musica</label><input id="opz-musica" type="range" min="0" max="100" step="5" value="${Math.round(i.musica * 100)}"><output>${Math.round(i.musica * 100)}%</output></div>
      <div class="opz-riga" data-riga="effetti"><label for="opz-effetti">Effetti</label><input id="opz-effetti" type="range" min="0" max="100" step="5" value="${Math.round(i.effetti * 100)}"><output>${Math.round(i.effetti * 100)}%</output></div>
      <div class="opz-riga opz-riga--alta" data-riga="testo"><span class="opz-etichetta">Testo</span>${scelte("Velocità del testo", TESTO, i.testo)}<p class="opz-prova" aria-live="polite"></p></div>
      <div class="opz-riga opz-riga--alta" data-riga="ritmo"><span class="opz-etichetta">Avversario</span>${scelte("Ritmo dell'avversario", RITMO, i.ritmo)}<p class="opz-nota">quanto aspetta fra una mossa e l'altra nel duello</p></div>
      <h3>Salvataggio</h3>
      <p class="opz-nota opz-chi"></p>
      <div class="opz-salvataggio">
        <button type="button" class="bottone piccolo opz-riga" data-riga="esporta">Esporta in un file</button>
        <button type="button" class="bottone piccolo opz-riga" data-riga="importa">Carica da un file…</button>
        <button type="button" class="bottone piccolo pericolo opz-riga" data-riga="cancella">Cancella la partita</button>
        <input type="file" accept=".json,application/json" hidden>
      </div>
      <div class="opz-fondo"><button type="button" class="bottone opz-riga" data-riga="indietro">◀ Indietro</button></div>
    </div>`);
  const centro = html(`<div class="titolo-contenuto titolo-contenuto--centro"></div>`);
  centro.append(box);
  sezione.append(centro);

  const righe = [...box.querySelectorAll<HTMLElement>("[data-riga]")];
  let cursore = 0;
  const mostraCursore = () => righe.forEach((r, k) => r.classList.toggle("scelta", k === cursore));

  // I volumi valgono subito; al rilascio degli effetti, un suono di prova.
  for (const chiave of ["musica", "effetti"] as const) {
    const input = box.querySelector<HTMLInputElement>(`#opz-${chiave}`)!;
    const uscita = input.nextElementSibling as HTMLOutputElement;
    input.addEventListener("input", () => {
      uscita.textContent = `${input.value}%`;
      cambiaImpostazioni({ [chiave]: Number(input.value) / 100 });
    });
    input.addEventListener("change", () => {
      if (chiave === "effetti") suona("conferma");
    });
  }

  let battitura = 0;
  const provaTesto = () => {
    clearTimeout(battitura);
    const p = box.querySelector<HTMLElement>(".opz-prova")!;
    let n = 0;
    const passo = () => {
      p.textContent = FRASE_PROVA.slice(0, ++n);
      if (n < FRASE_PROVA.length) battitura = window.setTimeout(passo, ritardoTesto());
    };
    passo();
  };
  const scegli = (gruppo: HTMLElement, valore: string) => {
    gruppo.querySelectorAll<HTMLElement>(".opz-scelta").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.valore === valore)));
    const riga = gruppo.closest<HTMLElement>("[data-riga]")!.dataset.riga!;
    if (riga === "testo") {
      cambiaImpostazioni({ testo: valore as Impostazioni["testo"] });
      provaTesto();
    } else cambiaImpostazioni({ ritmo: valore as Impostazioni["ritmo"] });
  };
  box.querySelectorAll<HTMLElement>(".opz-scelte").forEach((g) =>
    g.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>(".opz-scelta");
      if (!b) return;
      suona("cursore");
      scegli(g, b.dataset.valore!);
    }),
  );
  provaTesto();

  const aggiornaSalvataggio = () => {
    const c = haPartita();
    box.querySelector<HTMLElement>(".opz-chi")!.innerHTML = c
      ? `La partita di <b>${esc(partita().nome)}</b> si salva da sola a ogni passo. Qui puoi farne una copia in un file, o caricarne una.`
      : "Nessuna partita salvata. Puoi caricarne una da un file esportato prima.";
    box.querySelector<HTMLButtonElement>('[data-riga="esporta"]')!.disabled = !c;
    box.querySelector<HTMLButtonElement>('[data-riga="cancella"]')!.disabled = !c;
  };
  aggiornaSalvataggio();

  const file = box.querySelector<HTMLInputElement>('input[type="file"]')!;
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    const p = await leggiPartitaDaFile(f);
    if (!p) {
      await messaggio("Questo file non è un salvataggio dell'avventura, o è rovinato, o è delle regole di prima (con le energie). La partita attuale non è cambiata.");
      return;
    }
    if (haPartita()) {
      const si = await conferma(`Sostituire la partita di <b>${esc(partita().nome)}</b> con quella di <b>${esc(p.nome)}</b> del file?`, {
        si: "Sì, carica",
        no: "No",
        pericolo: true,
      });
      if (!si) return;
    }
    impostaPartita(p);
    aggiornaSalvataggio();
    avviso(`Partita di ${p.nome} caricata.`);
  });

  const indietro = () => {
    // Senza partita (appena cancellata) non c'è un luogo in cui tornare: si va al titolo.
    if (!haPartita() && dopo.schermo !== "titolo" && dopo.schermo !== "officina") vai("titolo");
    else torna(dopo);
  };
  const azioni: Record<string, () => void | Promise<void>> = {
    esporta: () => {
      esportaPartita();
      avviso("Salvataggio esportato nei download.");
    },
    importa: () => file.click(),
    cancella: async () => {
      if (!haPartita()) return;
      const nomeP = esc(partita().nome);
      if (!(await conferma(`Cancellare la partita di <b>${nomeP}</b>? Collezione, mazzi e sigilli spariscono.`, { si: "Cancella", no: "No", pericolo: true }))) return;
      const sicuro = await conferma("Proprio sicuro? Non si torna indietro.<br><small>Se vuoi tenerne una copia, prima «Esporta in un file».</small>", {
        si: "Sì, cancella per sempre",
        no: "No, aspetta",
        pericolo: true,
      });
      if (!sicuro) return;
      impostaPartita(null);
      avviso("Partita cancellata.");
      vai("titolo");
    },
    indietro: () => {
      suona("annulla");
      indietro();
    },
  };
  for (const r of righe) {
    const a = azioni[r.dataset.riga!];
    if (a && r.tagName === "BUTTON") r.addEventListener("click", () => void a());
  }

  // Con la tastiera: su/giù fra le righe, sinistra/destra cambiano il valore, A preme.
  const smetti = ascoltaIndietro(indietro, (t: Tasto) => {
    const riga = righe[cursore];
    if (t === "su" || t === "giu") {
      do cursore = (cursore + (t === "su" ? righe.length - 1 : 1)) % righe.length;
      while ((righe[cursore] as HTMLButtonElement).disabled);
      suona("cursore");
      mostraCursore();
      righe[cursore].scrollIntoView({ block: "nearest" });
    } else if (t === "sinistra" || t === "destra") {
      const d = t === "destra" ? 1 : -1;
      const cursoreVolume = riga.querySelector<HTMLInputElement>('input[type="range"]');
      if (cursoreVolume) {
        cursoreVolume.value = String(Math.max(0, Math.min(100, Number(cursoreVolume.value) + d * 10)));
        cursoreVolume.dispatchEvent(new Event("input"));
        cursoreVolume.dispatchEvent(new Event("change"));
        return;
      }
      const gruppo = riga.querySelector<HTMLElement>(".opz-scelte");
      if (gruppo) {
        const voci = [...gruppo.querySelectorAll<HTMLElement>(".opz-scelta")];
        const k = voci.findIndex((b) => b.getAttribute("aria-checked") === "true");
        const nuovo = Math.max(0, Math.min(voci.length - 1, k + d));
        if (nuovo !== k) {
          suona("cursore");
          scegli(gruppo, voci[nuovo].dataset.valore!);
        }
      }
    } else if (t === "a" && riga.tagName === "BUTTON") {
      suona("conferma");
      void azioni[riga.dataset.riga!]?.();
    }
  });
  mostraCursore();
  return () => {
    smetti();
    clearTimeout(battitura);
    ferma();
  };
};

export const SCHERMATE: Record<string, Schermata> = {
  "titolo": titolo,
  "nome": nome,
  "opzioni": opzioni,
};
