import { CARTELLE, ESTENSIONI, misuraDi, type Asset } from "../asset/catalogo.ts";
import { annullaProva, conteggioPersonalizzati, fileSconosciuti, nomiDeiFileDelGioco, origine, provaFile, quandoCambia, tuttoIlCatalogo, urlAsset } from "../asset/risorse.ts";
import { musica, suona } from "../audio/audio.ts";
import type { IdMusica, IdSuono } from "../audio/elenco.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { carta } from "../carte/carte.ts";
import { avversario, palestra } from "../avventura/avversari.ts";
import { DORSO_DI_SERIE } from "../avventura/dorsi.ts";
import { MISURA_MAPPA, regione, type Regione } from "../avventura/regioni.ts";
import { CARTA, disegnaCartaVuota } from "../grafica/carta-vuota.ts";
import { svgSigillo } from "../grafica/icone.ts";
import { ISTANTE_FERMO as ISOLE_FERME, disegnaFotogramma as fotogrammaIsole, disegnaMare, nuovaScena } from "../grafica/isole.ts";
import { canvasVolto, htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { ALTEZZA, LARGHEZZA, disegnaScena } from "../grafica/sfondo-titolo.ts";
import type { Tipo } from "../motore/tipi.ts";
import { esc, torna, type Dopo, type Schermata } from "./app.ts";
import { htmlBusta, htmlCarta, htmlDorso, htmlLogo, htmlSigillo } from "./carta-vista.ts";
import {
  cartaDiVoce,
  corrisponde,
  diagnosi,
  eCromatica,
  estensioneAccettata,
  gruppiApertiDaSoli,
  gruppoDelRisveglio,
  passaIlFiltro,
  percorsoAsset,
  proporzioniGiuste,
  titoloGruppo,
  vociDaRidisegnare,
  vociInGruppi,
  type GruppoForme,
} from "./collezione-calcoli.ts";
import { ascoltaIndietro, copiaTesto } from "./collezione-comune.ts";
import { PALCHI, disposizione } from "./isole-calcoli.ts";
import { avviso } from "./menu.ts";
import { impostazioni } from "./stato.ts";
import "./officina.css";

/**
 * L'OFFICINA DEGLI ASSET (a video, dall'11/12/2026, «Archivio degli Assets», come la voce del
 * titolo che la apre; nel codice resta `officina`): dove si vede ogni immagine, suono e musica sostituibile, da dove viene
 * (cartella, prova o disegno del gioco), come va chiamato il file e di che misura. Da qui si può
 * PROVARE un file senza copiarlo (fino alla chiusura della pagina) e SCARICARE il «modello»:
 * l'immagine predefinita alla misura consigliata e già col nome giusto, da ridisegnare e rimettere
 * nella cartella.
 *
 * Ogni anteprima e ogni modello passa da un `try`: le figure di ripiego le disegnano altri moduli
 * (ritratti, sfondi delle regioni, scena del titolo), e un errore in una di quelle deve rompere una voce, non l'Officina.
 */

// ── Disegnare i modelli ─────────────────────────────────────────────────────────────────────

function tela(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function caricaImmagine(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ko(new Error("immagine illeggibile"));
    img.src = url;
  });
}

/**
 * Un SVG (stringa) su un canvas `w`×`h`. Le figure del gioco non hanno `xmlns` né misure (le
 * prende dal CSS): come immagine a sé servono entrambi. Le animazioni CSS non arrivano: il
 * modello è fermo, com'è giusto.
 */
async function svgInCanvas(svg: string, w: number, h: number): Promise<HTMLCanvasElement> {
  let s = svg.trim();
  if (!/^<svg[^>]*\sxmlns=/.test(s)) s = s.replace(/^<svg\b/, '<svg xmlns="http://www.w3.org/2000/svg"');
  s = s.replace(/^<svg\b([^>]*)>/, (_m, attributi: string) => `<svg${attributi.replace(/\s(?:width|height)="[^"]*"/g, "")} width="${w}" height="${h}">`);
  const url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
  try {
    const img = await caricaImmagine(url);
    const c = tela(w, h);
    c.getContext("2d")!.drawImage(img, 0, 0, w, h);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Il logo scritto, come lo mostra il gioco senza immagine (kanji, MAMONO, motto, coi colori e le
 * ombre del titolo), su fondo trasparente. Il blocco del titolo è alto 180 pixel e il modello 160:
 * si disegna tutto a `k` della misura vera. I caratteri si aspettano, sennò il modello verrebbe
 * scritto nel carattere di ripiego.
 */
async function modelloLogo(): Promise<HTMLCanvasElement> {
  await Promise.all([document.fonts.load('700 96px "Pixelify Sans"'), document.fonts.load('28px "DotGothic16"', "魔物spiriti delle maree")]);
  const c = tela(480, 160);
  const ctx = c.getContext("2d")!;
  const k = 0.8;
  /**
   * Una riga centrata, lettera per lettera per avere la spaziatura del titolo. `ombre` sono
   * [dx, dy, sfocatura, colore], dalla più bassa: ogni ombra è una passata su tutta la riga,
   * così come nel CSS stanno tutte sotto le lettere e non sopra quella accanto.
   */
  const riga = (testo: string, font: string, px: number, spazio: number, y: number, colore: string, ombre: Array<[number, number, number, string]>) => {
    ctx.font = font.replace("PX", String(px * k));
    ctx.textBaseline = "alphabetic";
    const lettere = [...testo];
    const passo = lettere.map((l) => ctx.measureText(l).width + spazio * px * k);
    // Lo spazio dopo l'ultima lettera non conta, come nel titolo (dove lo compensa un margine a sinistra).
    const inizio = 240 - (passo.reduce((a, b) => a + b, 0) - spazio * px * k) / 2;
    for (const [dx, dy, sfocatura, tinta] of [...ombre, [0, 0, 0, "transparent"] as [number, number, number, string]]) {
      ctx.save();
      ctx.shadowColor = tinta;
      ctx.shadowBlur = sfocatura * k;
      ctx.shadowOffsetX = dx * k;
      ctx.shadowOffsetY = dy * k;
      ctx.fillStyle = colore;
      let x = inizio;
      for (const [i, l] of lettere.entries()) {
        ctx.fillText(l, x, y);
        x += passo[i];
      }
      ctx.restore();
    }
  };
  riga("魔物", 'PXpx "DotGothic16", sans-serif', 28, 0.4, 30, "#ffd1e0", [[3, 3, 0, "#3a1f5c"]]);
  riga("MAMONO", '700 PXpx "Pixelify Sans", sans-serif', 96, 0.08, 112, "#ffe4ee", [
    [0, 0, 32, "rgba(255,140,180,0.55)"],
    [6, 6, 0, "#3a1f5c"],
  ]);
  riga("spiriti delle maree", 'PXpx "DotGothic16", sans-serif', 22, 0, 148, "#f2e6ff", [[2, 2, 0, "#2a1648"]]);
  return c;
}

/** Lo sfondo del titolo: la scena delle maree, ferma, disegnata a 320×180 e ingrandita 4 volte come nel gioco. */
function modelloSfondoTitolo(): HTMLCanvasElement {
  const piccola = tela(LARGHEZZA, ALTEZZA);
  disegnaScena(piccola.getContext("2d")!);
  const c = tela(1280, 720);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(piccola, 0, 0, 1280, 720);
  return c;
}

/** Il tavolo del duello non ha un disegno da esportare: una tela neutra della misura giusta. */
function modelloTela(): HTMLCanvasElement {
  const c = tela(1280, 720);
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, "#1c2040");
  g.addColorStop(1, "#121428");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  for (let x = 0; x <= 1280; x += 64) ctx.strokeRect(x, 0, 0, 720);
  for (let y = 0; y <= 720; y += 64) ctx.strokeRect(0, y, 1280, 0);
  ctx.strokeStyle = "rgba(232,200,74,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(1280, 360);
  ctx.stroke();
  return c;
}

function cornice(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.lineWidth = 12;
  ctx.strokeStyle = "#1d1b26";
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 18);
  ctx.stroke();
}

/** Il retro delle carte come lo disegna il CSS di `gioco.css`. */
function modelloDorso(): HTMLCanvasElement {
  const c = tela(250, 350);
  const ctx = c.getContext("2d")!;
  ctx.beginPath();
  ctx.roundRect(0, 0, 250, 350, 22);
  ctx.clip();
  const g = ctx.createRadialGradient(125, 175, 0, 125, 175, 210);
  g.addColorStop(0, "#3a54b0");
  g.addColorStop(1, "#1a2460");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 250, 350);
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 8;
  for (let k = -350; k < 600; k += 17) {
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k + 350, 350);
    ctx.stroke();
  }
  cornice(ctx, 250, 350);
  ctx.fillStyle = "#e8c84a";
  ctx.shadowColor = "rgba(232,200,74,0.6)";
  ctx.shadowBlur = 18;
  ctx.font = "90px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦", 125, 180);
  return c;
}

const COLORI_BUSTA: Record<SerieBusta, [string, string]> = {
  sorgente: ["#5cc46b", "#2f7a8a"],
  abisso: ["#3f5ab0", "#2a1a50"],
  corona: ["#e8c84a", "#b0402a"],
};

function modelloBusta(serie: SerieBusta): HTMLCanvasElement {
  const c = tela(250, 350);
  const ctx = c.getContext("2d")!;
  ctx.beginPath();
  ctx.roundRect(0, 0, 250, 350, 18);
  ctx.clip();
  const g = ctx.createLinearGradient(40, 0, 210, 350);
  g.addColorStop(0, COLORI_BUSTA[serie][0]);
  g.addColorStop(1, COLORI_BUSTA[serie][1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 250, 350);
  cornice(ctx, 250, 350);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'bold 28px ui-monospace, "Cascadia Mono", Consolas, monospace';
  const nome = BUSTE[serie].nome.replace("Busta ", "").toUpperCase();
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillText(nome, 125, 152);
  ctx.fillStyle = "#fff8e6";
  ctx.fillText(nome, 125, 148);
  ctx.font = "64px serif";
  ctx.fillText("✦", 125, 215);
  return c;
}

/**
 * Dove stanno le etichette sulla mappa di `r`, in percentuale, coi nomi che ci compaiono: il
 * centro di ognuna, che comincia sotto la sua isola ed è alta una trentina di pixel del palco.
 */
function postiDi(r: Regione): Array<{ x: number; y: number; nome: string }> {
  const { larghezza: w, altezza: h } = PALCHI.orizzontale;
  return disposizione(r, "orizzontale", false).posti.map((p) => ({
    x: (p.etichetta.x / w) * 100,
    y: ((p.etichetta.y + 28) / h) * 100,
    nome: p.chi === "campione" ? avversario(r.campione).nome : palestra(p.chi).nome,
  }));
}

/**
 * La regione come la disegna il gioco, ferma e senza freccia: 320×180, un pixel per pixel della
 * tela, il campione aperto. La schermata la anima; qui serve l'istantanea da ridisegnare.
 */
function tavolaRegione(r: Regione): HTMLCanvasElement {
  const misura = { larghezza: 320, altezza: 180, ox: 0, oy: 0 };
  const mare = tela(misura.larghezza, misura.altezza);
  disegnaMare(mare.getContext("2d")!, misura, misura.larghezza);
  const c = tela(misura.larghezza, misura.altezza);
  fotogrammaIsole(c.getContext("2d")!, mare, nuovaScena(), disposizione(r, "orizzontale", false).mappa, misura, ISOLE_FERME, -1);
  return c;
}

const TAVOLE = new Map<string, string>();

/** L'anteprima della mappa disegnata dal gioco, piccola: si ingrandisce a pixel col CSS. */
function urlTavola(r: Regione): string {
  const nota = TAVOLE.get(r.id);
  if (nota) return nota;
  const url = tavolaRegione(r).toDataURL("image/png");
  TAVOLE.set(r.id, url);
  return url;
}

/**
 * La mappa di una regione alla misura consigliata: le isole che il gioco disegna, ingrandite a
 * pixel, e se `segnata` anche dove cadono le etichette. È la base da ridisegnare: chi la usa sa
 * dove mettere le isole e dove non mettere i dettagli, perché lì sopra ci va un'etichetta.
 */
function modelloRegione(id: string, segnata: boolean): HTMLCanvasElement {
  const r = regione(id);
  const { larghezza: w, altezza: h } = MISURA_MAPPA;
  const c = tela(w, h);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tavolaRegione(r), 0, 0, w, h);
  if (!segnata) return c;
  ctx.font = 'bold 24px ui-monospace, "Cascadia Mono", Consolas, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const p of postiDi(r)) {
    const x = (p.x / 100) * w;
    const y = (p.y / 100) * h;
    ctx.setLineDash([14, 8]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(x - 150, y - 30, 300, 60);
    ctx.setLineDash([]);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.strokeText(p.nome, x, y);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(p.nome, x, y);
  }
  return c;
}

/** Il modello di un ritratto: il mezzo busto a pixel che il gioco disegna quando il file non c'è. */
function modelloRitratto(id: string): HTMLCanvasElement {
  return canvasVolto(id, 128) ?? tela(128, 128);
}

interface Modello {
  etichetta: string;
  /** Una riga d'aiuto sul pulsante (misura in pixel). */
  titolo: string;
  disegna: () => HTMLCanvasElement | Promise<HTMLCanvasElement>;
  /**
   * Solo per un foglio d'aiuto che NON va nella cartella (la carta con le guide): il nome del file
   * scaricato e cosa dirne. Senza, il file prende il nome della voce, pronto da rimettere al suo posto.
   */
  aiuto?: { file: string; avviso: string };
}

/** I modelli scaricabili di una voce (nessuno per suoni, musiche e carattere). */
function modelli(a: Asset): Modello[] {
  const n = a.nome;
  const uno = (w: number, h: number, disegna: Modello["disegna"], etichetta = "Scarica il modello"): Modello => ({
    etichetta,
    titolo: `${w}×${h} pixel, già col nome ${n}.png`,
    disegna,
  });
  switch (a.cartella) {
    case "carte": {
      // La stessa carta vuota per tutte (è anche in asset/modelli/): i numeri sono in asset/VALORI.md.
      const { larghezza: w, altezza: h } = CARTA;
      const guide: Modello = {
        etichetta: "Con le guide",
        titolo: `${w}×${h} pixel: margine di sicurezza e zone, da tenere come livello sopra la carta`,
        disegna: () => disegnaCartaVuota(true),
        aiuto: { file: "carta-vuota-guide", avviso: "Scaricato carta-vuota-guide.png: tienilo come livello sopra il tuo disegno e spegnilo prima di salvare la carta." },
      };
      return [uno(w, h, () => disegnaCartaVuota(false), "Scarica la carta vuota"), guide];
    }
    case "ritratti":
      return [uno(128, 128, () => modelloRitratto(n))];
    case "regioni": {
      const { larghezza: w, altezza: h } = MISURA_MAPPA;
      return [uno(w, h, () => modelloRegione(n, false)), uno(w, h, () => modelloRegione(n, true), "Con i pulsanti segnati")];
    }
    case "interfaccia":
      if (n === "titolo") return [uno(480, 160, modelloLogo)];
      if (n === "sfondo-titolo") return [uno(1280, 720, modelloSfondoTitolo)];
      if (n === "sfondo-duello") return [uno(1280, 720, modelloTela, "Scarica una tela")];
      if (n === "dorso" || n.startsWith("dorso-")) return [uno(250, 350, modelloDorso)];
      if (n.startsWith("busta-")) return [uno(250, 350, () => modelloBusta(n.slice(6) as SerieBusta))];
      if (n.startsWith("sigillo-")) return [uno(64, 64, () => svgInCanvas(svgSigillo(n.slice(8) as Tipo), 64, 64))];
      return [];
    default:
      return [];
  }
}

function scaricaCanvas(c: HTMLCanvasElement, nome: string): Promise<void> {
  return new Promise((ok, ko) =>
    c.toBlob((blob) => {
      if (!blob) {
        ko(new Error("Il browser non è riuscito a creare il PNG."));
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${nome}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      ok();
    }, "image/png"),
  );
}

// ── Anteprime ───────────────────────────────────────────────────────────────────────────────

function pixel(c: HTMLCanvasElement, classe = ""): HTMLCanvasElement {
  c.classList.add("pixel");
  if (classe) c.classList.add(classe);
  return c;
}

function immagineFile(url: string, classe = ""): string {
  return `<img src="${url}" alt="" class="off-img ${classe}" draggable="false">`;
}

/** Riempie `box` con l'anteprima ATTUALE della voce (il file se c'è, il disegno del gioco se no). */
function anteprima(box: HTMLElement, a: Asset): void {
  box.replaceChildren();
  const url = urlAsset(a.id);
  const n = a.nome;
  switch (a.cartella) {
    case "carte": {
      // La carta com'è adesso: la tua immagine, o la provvisoria. `aspetto` esplicito: qui si vede
      // la voce, non quello che hai scelto nell'album. La risvegliata senza disegno suo si vede
      // come nel duello: la sua provvisoria, col ritaglio della bestia. Con le forme e le
      // risvegliate le voci delle carte sono 182: ognuna si disegna
      // quando arriva sullo schermo, non tutte all'apertura. Quelle dentro un gruppo chiuso non
      // hanno misura, quindi non arrivano sullo schermo finché il gruppo non si apre.
      const v = cartaDiVoce(n);
      const disegna = () => {
        box.innerHTML = htmlCarta(v.id, { aspetto: v.aspetto, classe: "off-carta" });
      };
      if (typeof IntersectionObserver === "undefined") disegna();
      else {
        const guarda = new IntersectionObserver(
          (x) => {
            if (!x.some((y) => y.isIntersecting)) return;
            guarda.disconnect();
            disegna();
          },
          { rootMargin: "400px" },
        );
        guarda.observe(box);
      }
      return;
    }
    case "ritratti":
      box.innerHTML = htmlRitrattoPersonaggio(n, "off-ritratto");
      return;
    case "regioni": {
      // I pallini sono i centri delle etichette: sulla mappa vera lì sopra ci va un'etichetta, non un dettaglio.
      const r = regione(n);
      const segni = postiDi(r)
        .map((p) => `<span class="off-luogo" style="left:${p.x}%;top:${p.y}%" title="${esc(p.nome)}"></span>`)
        .join("");
      box.innerHTML = `${url ? immagineFile(url, "off-mappa") : immagineFile(urlTavola(r), "off-mappa pixel")}<div class="off-luoghi">${segni}</div>`;
      return;
    }
    case "interfaccia":
      if (n === "titolo") box.innerHTML = `<div class="off-logo">${htmlLogo()}</div>`;
      else if (n === "sfondo-titolo" || n === "sfondo-duello") {
        if (url) box.innerHTML = immagineFile(url, "off-sfondo");
        else if (n === "sfondo-titolo") {
          const c = tela(LARGHEZZA, ALTEZZA);
          disegnaScena(c.getContext("2d")!);
          box.append(pixel(c, "off-sfondo"));
        } else box.innerHTML = `<div class="off-sfondo off-tela">il tavolo disegnato dal gioco</div>`;
      } else if (n === "dorso") box.innerHTML = htmlDorso("off-dorso", DORSO_DI_SERIE);
      else if (n.startsWith("dorso-")) box.innerHTML = htmlDorso("off-dorso", n.slice(6));
      else if (n.startsWith("busta-")) box.innerHTML = htmlBusta(n.slice(6) as SerieBusta, "off-busta");
      else if (n.startsWith("sigillo-")) box.innerHTML = htmlSigillo(n.slice(8) as Tipo, "off-sigillo");
      return;
    case "font":
      box.innerHTML = `<p class="off-carattere">Aa Bb Cc<br>à è é ì ò ù<br>0123 ★ ✦</p>`;
      return;
    default:
      box.innerHTML = `<span class="off-nota-suono">${a.formato === "musica" ? "♪" : "♫"}</span>`;
  }
}

// ── La schermata ────────────────────────────────────────────────────────────────────────────

const ORIGINE: Record<ReturnType<typeof origine>, [string, string]> = {
  cartella: ["dalla cartella", "Il file è nella cartella asset/: il gioco usa quello."],
  prova: ["in prova", "Scelto adesso dal computer: vale finché non chiudi la pagina."],
  ripiego: ["predefinito", "Nessun file: il gioco usa il suo disegno (o suono)."],
};

type Mostra = "tutte" | "personalizzate" | "da-fare";

const officina: Schermata = (sezione, dati) => {
  const dopo: Dopo = dati?.dopo ?? { schermo: "titolo" };
  const voci = tuttoIlCatalogo();
  const perId = new Map(voci.map((a) => [a.id, a]));
  // Il nome da dare ai file: col nome della creatura quando ce l'ha (`nomiDeiFile`).
  const nomiFile = nomiDeiFileDelGioco();
  const percorso = (a: Asset) => percorsoAsset(a, nomiFile.nome(a));
  let cartellaScelta = "tutte";
  let ricerca = "";
  let mostra: Mostra = "tutte";

  // Il suono che sta suonando ora (file o ripiego), per fermarlo quando ne parte un altro.
  let audio: HTMLAudioElement | null = null;
  let suonaOra: string | null = null;
  let musicaToccata = false;

  sezione.innerHTML = `
    <header class="col-testata off-testata">
      <button type="button" class="bottone piccolo col-indietro" aria-label="Indietro (B)">◀ <span>Indietro</span></button>
      <h1 class="col-titolo">Archivio degli Assets</h1>
      <div class="col-testata-destra"><span class="off-totale"></span></div>
    </header>
    <div class="off-scorri"><div class="off-corpo">
      <details class="off-intro riquadro" open>
        <summary>Metti i tuoi file in <code>asset/&lt;cartella&gt;/</code>, col nome scritto sotto ogni voce. <span class="off-intro-apri">Come funziona</span></summary>
        <p>Qui puoi sostituire <b>ogni immagine, suono e musica</b> del gioco con file tuoi: disegni, foto, o risorse libere da diritti (per esempio con licenza CC0). Come si fa:</p>
        <ol>
          <li>Metti il file nella cartella <code>asset/&lt;cartella&gt;/</code> del progetto, <b>col nome indicato</b> sotto ogni voce (per esempio <code>asset/carte/favillo.png</code>).</li>
          <li>Con <code>npm run dev</code> acceso il gioco lo vede da solo: la pagina si ricarica e il file è già al suo posto.</li>
          <li><code>npm run asset</code> controlla che i nomi siano giusti; l'elenco completo, con misure e consigli, è in <code>asset/LEGGIMI.md</code>.</li>
        </ol>
        <p>Per tornare al disegno del gioco basta cancellare il file. Chi ha fatto un file e con che licenza, scrivilo in <code>asset/CREDITI.md</code> (per le licenze CC-BY è obbligatorio citare l'autore).</p>
        <p class="off-intro-nota"><b>Prova un file…</b> lo mostra subito nel gioco senza copiarlo, ma <b>solo finché non chiudi la pagina</b>: per tenerlo, copialo nella cartella. <b>Scarica il modello</b> ti dà l'immagine attuale alla misura giusta e già col nome giusto: ridisegnaci sopra e rimettila nella cartella.</p>
      </details>
      <section class="off-sconosciuti riquadro" hidden></section>
      <div class="off-barra">
        <input type="search" class="off-cerca" placeholder="Cerca: favillo, ardenti, duello…" aria-label="Cerca fra gli asset" spellcheck="false">
        <div class="off-mostra" role="group" aria-label="Quali mostrare">
          <button type="button" class="col-chip" data-mostra="tutte" aria-pressed="true">Tutte</button>
          <button type="button" class="col-chip" data-mostra="personalizzate" aria-pressed="false">Personalizzate</button>
          <button type="button" class="col-chip" data-mostra="da-fare" aria-pressed="false" title="Le voci ancora col disegno o il suono del gioco. Le cromatiche no: sono facoltative (se mancano, è la carta normale col bordo arcobaleno e il velo olografico).">Da fare</button>
        </div>
        <div class="off-cartelle" role="group" aria-label="Cartella">
          <button type="button" class="col-chip" data-cartella="tutte" aria-pressed="true">Tutte</button>
          ${CARTELLE.map((c) => `<button type="button" class="col-chip" data-cartella="${c.id}" aria-pressed="false">${esc(c.titolo)}</button>`).join("")}
        </div>
      </div>
      <div class="off-sezioni"></div>
      <p class="off-niente" hidden>Nessuna voce corrisponde alla ricerca.</p>
    </div></div>`;

  const sezioni = sezione.querySelector<HTMLElement>(".off-sezioni")!;
  // Sul telefono le istruzioni intere riempirebbero la prima schermata: lì restano chiuse, con la
  // frase che conta già scritta nel titolo.
  if (matchMedia("(max-width: 700px)").matches) sezione.querySelector<HTMLDetailsElement>(".off-intro")!.open = false;
  const elementi = new Map<string, HTMLElement>();

  const htmlVoce = (a: Asset) => `<article class="off-voce off-voce--${a.formato}" data-id="${a.id}">
      <div class="off-anteprima off-anteprima--${a.cartella}"></div>
      <div class="off-dati">
        <h3 class="off-etichetta"><span>${esc(a.etichetta)}</span> <span class="off-origine"></span></h3>
        <div class="off-percorso"><code>${esc(percorso(a)).replaceAll("/", "/<wbr>")}</code><button type="button" class="off-copia" title="Copia il percorso">copia</button></div>
        <p class="off-misura">${esc(misuraDi(a))}</p>
        <p class="off-file" aria-live="polite"></p>
        <div class="off-azioni"></div>
      </div>
    </article>`;
  // Le forme evolute di una base: un gruppo chiuso che occupa tutta la riga, subito dopo la base e
  // la sua cromatica. Dentro, le voci sono quelle di sempre (anteprima, «Prova un file», modelli).
  // La bestia ha nel gruppo la sua sola risvegliata: il titolo lo dice, e il bordo è ambra.
  const htmlGruppo = (g: GruppoForme) => `<details class="off-forme${gruppoDelRisveglio(g) ? " off-forme--risveglio" : ""}" data-linea="${g.linea}">
      <summary class="off-forme-testa"><span class="off-forme-titolo">${titoloGruppo(g, `<b>${esc(carta(g.linea).nome)}</b>`)}</span><span class="off-conto"></span></summary>
      <div class="off-voci">${g.voci.map(htmlVoce).join("")}</div>
    </details>`;

  sezioni.innerHTML = CARTELLE.map((c) => {
    const dentro = voci.filter((a) => a.cartella === c.id);
    return `<section class="off-cartella" data-cartella="${c.id}">
        <header class="off-cartella-testa">
          <h2>${esc(c.titolo)} <span class="off-conto" data-conto="${c.id}"></span></h2>
          <p>${esc(c.descrizione)}</p>
          <dl class="off-regole">
            <div><dt>Cartella</dt><dd><code>asset/${c.id}/</code></dd></div>
            <div><dt>Misura</dt><dd>${esc(c.misura)}</dd></div>
            <div><dt>Formati</dt><dd>${ESTENSIONI[c.formato].join(", ")}</dd></div>
          </dl>
          <p class="off-consiglio">${esc(c.consiglio)}</p>
        </header>
        <div class="off-voci">${vociInGruppi(dentro)
          .map((x) => ("linea" in x ? htmlGruppo(x) : htmlVoce(x)))
          .join("")}</div>
      </section>`;
  }).join("");
  sezioni.querySelectorAll<HTMLElement>(".off-voce").forEach((el) => elementi.set(el.dataset.id!, el));
  const gruppi = [...sezioni.querySelectorAll<HTMLDetailsElement>(".off-forme")];
  // I gruppi che hai aperto tu: quando la ricerca li apre da sola (`gruppiApertiDaSoli`), finita la
  // ricerca tornano come li avevi lasciati.
  const apertiDaTe = new Set<string>();

  // ── Una voce ──
  const disegnaVoce = (a: Asset) => {
    const el = elementi.get(a.id);
    if (!el) return;
    const box = el.querySelector<HTMLElement>(".off-anteprima")!;
    try {
      anteprima(box, a);
    } catch (e) {
      console.error(e);
      box.innerHTML = `<span class="off-errore">anteprima non disponibile</span>`;
    }
    const o = origine(a.id);
    const badge = el.querySelector<HTMLElement>(".off-origine")!;
    badge.className = `off-origine off-origine--${o}`;
    badge.textContent = ORIGINE[o][0];
    badge.title = ORIGINE[o][1];
    el.classList.toggle("personalizzata", o !== "ripiego");

    const file = el.querySelector<HTMLElement>(".off-file")!;
    file.textContent = o === "prova" ? "In prova: sparisce alla chiusura della pagina. Per tenerlo copia il file nella cartella, con questo nome." : "";
    file.classList.toggle("avviso-prova", o === "prova");
    // Per le immagini personalizzate: la misura vera, e un avviso se le proporzioni non tornano.
    const url = urlAsset(a.id);
    if (url && a.formato === "immagine") {
      const img = new Image();
      img.onload = () => {
        if (urlAsset(a.id) !== url) return;
        const giuste = proporzioniGiuste(a, img.naturalWidth, img.naturalHeight);
        const misura = `Il tuo file: ${img.naturalWidth}×${img.naturalHeight}.`;
        const nota = giuste ? "" : ` Le proporzioni non sono quelle consigliate (${misuraDi(a)}): il gioco la adatta, ma potrebbe venire tagliata o stretta.`;
        file.textContent = `${o === "prova" ? file.textContent + " " : ""}${misura}${nota}`;
        file.classList.toggle("storto", !giuste);
      };
      img.src = url;
    }

    const azioni = el.querySelector<HTMLElement>(".off-azioni")!;
    const suono = a.formato === "suono" || a.formato === "musica";
    const accetta = ESTENSIONI[a.formato].map((x) => `.${x}`).join(",");
    azioni.innerHTML = `
      ${suono ? `<button type="button" class="bottone piccolo primario off-ascolta">${suonaOra === a.id ? "■ Ferma" : "▶ Ascolta"}</button>` : ""}
      <button type="button" class="bottone piccolo off-prova">Prova un file…</button>
      <input type="file" class="off-input" accept="${accetta}" hidden>
      ${o === "prova" ? `<button type="button" class="bottone piccolo off-annulla">Annulla prova</button>` : ""}
      ${modelli(a)
        .map((m, i) => `<button type="button" class="bottone piccolo off-scarica" data-modello="${i}" title="${esc(m.titolo)}">${esc(m.etichetta)}</button>`)
        .join("")}`;
  };

  const aggiornaConti = () => {
    const conti = conteggioPersonalizzati();
    let fatti = 0;
    let totale = 0;
    for (const [id, v] of conti) {
      fatti += v.fatti;
      totale += v.totale;
      const span = sezione.querySelector(`[data-conto="${id}"]`);
      // Nelle carte le cromatiche, facoltative, si contano anche a parte: sono quasi metà delle voci.
      const crom = voci.filter((a) => a.cartella === id && eCromatica(a));
      const dentro = crom.length ? `, di cui ${crom.filter((a) => origine(a.id) !== "ripiego").length}/${crom.length} cromatiche (facoltative)` : "";
      if (span) span.textContent = `${v.fatti}/${v.totale} personalizzati${dentro}`;
    }
    const tot = sezione.querySelector<HTMLElement>(".off-totale")!;
    tot.innerHTML = `<b>${fatti}</b>/${totale} <span class="off-totale-parola">personalizzati</span>`;
    tot.title = "Le voci con un file tuo, su tutte quelle che puoi sostituire: cromatiche comprese, che sono facoltative.";
    // Il conto di ogni gruppo di forme: si legge chiuso, senza aprirlo per sapere se c'è qualcosa.
    for (const g of gruppi) {
      const dentro = [...g.querySelectorAll<HTMLElement>(".off-voce")];
      const fatte = dentro.filter((v) => origine(v.dataset.id!) !== "ripiego").length;
      g.querySelector(".off-forme-testa .off-conto")!.textContent = `${fatte}/${dentro.length} personalizzati`;
    }
  };

  const filtra = () => {
    let visibili = 0;
    for (const el of sezioni.querySelectorAll<HTMLElement>(".off-cartella")) {
      const cartella = el.dataset.cartella!;
      let qui = 0;
      for (const v of el.querySelectorAll<HTMLElement>(".off-voce")) {
        const a = perId.get(v.dataset.id!)!;
        const ok = (cartellaScelta === "tutte" || cartellaScelta === cartella) && corrisponde(a, ricerca) && passaIlFiltro(a, origine(a.id) !== "ripiego", mostra);
        v.hidden = !ok;
        if (ok) qui++;
      }
      el.hidden = qui === 0;
      visibili += qui;
    }
    // Un gruppo senza voci da mostrare sparisce; uno con qualcosa dentro si apre da solo quando si
    // cerca (sennò la voce trovata resterebbe nascosta dietro un titolo chiuso), e torna com'era
    // quando la ricerca finisce.
    const daSoli = gruppiApertiDaSoli(ricerca, mostra);
    for (const g of gruppi) {
      g.hidden = !g.querySelector(".off-voce:not([hidden])");
      g.open = daSoli || apertiDaTe.has(g.dataset.linea!);
    }
    sezione.querySelector<HTMLElement>(".off-niente")!.hidden = visibili > 0;
  };

  const sconosciuti = () => {
    const box = sezione.querySelector<HTMLElement>(".off-sconosciuti")!;
    const file = fileSconosciuti();
    box.hidden = file.length === 0;
    if (!file.length) return;
    box.innerHTML = `<h2>File che il gioco non riconosce (${file.length})</h2>
      <p>Sono nella cartella <code>asset/</code> ma non corrispondono a nessuna voce, quindi non vengono usati.</p>
      <ul>${file
        .map((f) => {
          const d = diagnosi(f, voci, nomiFile);
          return `<li><code>asset/${esc(f)}</code>: ${esc(d.problema)}.${
            d.suggerimento ? ` Forse intendevi <code>${esc(d.suggerimento)}</code> <button type="button" class="off-copia" data-copia="${esc(d.suggerimento)}">copia</button>` : ""
          }</li>`;
        })
        .join("")}</ul>`;
  };

  // ── Suoni ──
  const fermaSuono = () => {
    if (audio) {
      audio.pause();
      audio = null;
    }
    const prima = suonaOra;
    suonaOra = null;
    if (prima) {
      const a = perId.get(prima);
      if (a?.formato === "musica" && !urlAsset(prima)) musica(null);
      if (a) disegnaVoce(a);
    }
  };
  const ascoltaVoce = (a: Asset) => {
    if (suonaOra === a.id) {
      fermaSuono();
      return;
    }
    fermaSuono();
    const url = urlAsset(a.id);
    if (a.formato === "musica") {
      // La musica di sottofondo si ferma: due brani insieme non si giudicano.
      musica(null);
      musicaToccata = true;
    }
    if (url) {
      const el = new Audio(url);
      el.volume = a.formato === "musica" ? impostazioni().musica : impostazioni().effetti;
      el.addEventListener("ended", () => {
        if (audio === el) fermaSuono();
      });
      el.play().catch(() => avviso("Il browser non riesce a leggere questo file: prova un altro formato (WAV, OGG, MP3)."));
      audio = el;
      suonaOra = a.id;
    } else if (a.formato === "suono") {
      suona(a.nome as IdSuono);
      return;
    } else {
      musica(a.nome as IdMusica);
      suonaOra = a.id;
    }
    disegnaVoce(a);
  };

  // ── Clic ──
  const daRidisegnare = new Set<string>();
  // Non solo la voce toccata: anche quelle che ne mostrano il disegno (`vociDaRidisegnare`).
  const segnaDaRidisegnare = (a: Asset) => {
    for (const id of vociDaRidisegnare(a, perId)) daRidisegnare.add(id);
  };
  sezioni.addEventListener("click", async (e) => {
    const t = e.target as HTMLElement;
    const el = t.closest<HTMLElement>(".off-voce");
    if (!el) return;
    const a = perId.get(el.dataset.id!)!;
    if (t.closest(".off-copia")) {
      const ok = await copiaTesto(percorso(a));
      avviso(ok ? `Copiato: ${percorso(a)}` : "Non sono riuscito a copiare: selezionalo a mano.");
    } else if (t.closest(".off-ascolta")) ascoltaVoce(a);
    else if (t.closest(".off-prova")) el.querySelector<HTMLInputElement>(".off-input")!.click();
    else if (t.closest(".off-annulla")) {
      if (suonaOra === a.id) fermaSuono();
      segnaDaRidisegnare(a);
      annullaProva(a.id);
      avviso("Prova annullata: torna il disegno del gioco (o il file della cartella).");
    } else if (t.closest(".off-scarica")) {
      const m = modelli(a)[Number(t.closest<HTMLElement>(".off-scarica")!.dataset.modello)];
      try {
        // Il modello esce già col nome giusto, quello col nome della creatura se ce l'ha.
        const nome = nomiFile.nome(a).slice(a.cartella.length + 1);
        await scaricaCanvas(await m.disegna(), m.aiuto?.file ?? nome);
        avviso(m.aiuto?.avviso ?? `Scaricato ${nome}.png: mettilo in asset/${a.cartella}/ quando è pronto.`);
      } catch (err) {
        console.error(err);
        avviso("Non sono riuscito a preparare il modello di questa voce.");
      }
    }
  });
  // Un gruppo di forme si apre o si chiude: col clic sul titolo, con Invio o Spazio, o perché la
  // ricerca del browser (Ctrl+F) lo apre da sé per mostrare la parola trovata. Anche `filtra` lo
  // apre e lo chiude: quando lo stato è quello che `filtra` gli darebbe, il gesto non è tuo e non
  // si ricorda. «toggle» non risale, quindi lo si prende all'andata (`true`).
  sezioni.addEventListener(
    "toggle",
    (e) => {
      const g = e.target;
      if (!(g instanceof HTMLDetailsElement) || !g.classList.contains("off-forme")) return;
      const linea = g.dataset.linea!;
      if (g.open === (gruppiApertiDaSoli(ricerca, mostra) || apertiDaTe.has(linea))) return;
      if (g.open) apertiDaTe.add(linea);
      else apertiDaTe.delete(linea);
    },
    true,
  );
  sezioni.addEventListener("change", (e) => {
    const input = e.target as HTMLInputElement;
    if (!input.classList.contains("off-input")) return;
    const a = perId.get(input.closest<HTMLElement>(".off-voce")!.dataset.id!)!;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!estensioneAccettata(file.name, a.formato)) {
      suona("annulla");
      avviso(`Per questa voce servono file ${ESTENSIONI[a.formato].map((x) => "." + x).join(" ")}.`);
      return;
    }
    if (suonaOra === a.id) fermaSuono();
    segnaDaRidisegnare(a);
    provaFile(a.id, file);
    suona("conferma");
    avviso("In prova fino alla chiusura della pagina. Per tenerlo, copialo nella cartella.");
  });
  sezione.querySelector(".off-sconosciuti")!.addEventListener("click", async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-copia]");
    if (!b) return;
    const ok = await copiaTesto(b.dataset.copia!);
    avviso(ok ? `Copiato: ${b.dataset.copia}` : "Non sono riuscito a copiare.");
  });

  // ── Barra: ricerca e filtri ──
  const cerca = sezione.querySelector<HTMLInputElement>(".off-cerca")!;
  cerca.addEventListener("input", () => {
    ricerca = cerca.value;
    filtra();
  });
  cerca.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (cerca.value) {
        cerca.value = "";
        ricerca = "";
        filtra();
      } else cerca.blur();
    }
  });
  sezione.querySelector(".off-barra")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>(".col-chip");
    if (!b) return;
    suona("cursore");
    if (b.dataset.cartella) {
      cartellaScelta = b.dataset.cartella;
      sezione.querySelectorAll<HTMLElement>("[data-cartella].col-chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    } else if (b.dataset.mostra) {
      mostra = b.dataset.mostra as Mostra;
      sezione.querySelectorAll<HTMLElement>("[data-mostra]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }
    filtra();
    // Se l'inizio delle sezioni è già passato sotto la barra, si torna su fino a lì. Si fa scorrere
    // solo «.off-scorri» e a mano: scrollIntoView farebbe scorrere anche i contenitori di sopra.
    const barra = sezione.querySelector<HTMLElement>(".off-barra")!;
    const scorri = sezione.querySelector<HTMLElement>(".off-scorri")!;
    const sotto = sezioni.getBoundingClientRect().top - barra.getBoundingClientRect().bottom - 8;
    if (sotto < 0) scorri.scrollTop += sotto;
  });

  // ── Quando una prova cambia: si ridisegna la voce toccata (o tutte, se non si sa quale) ──
  const smettiCambi = quandoCambia(() => {
    if (daRidisegnare.size) for (const id of daRidisegnare) disegnaVoce(perId.get(id)!);
    else voci.forEach(disegnaVoce);
    daRidisegnare.clear();
    aggiornaConti();
    filtra();
  });

  const indietro = () => torna(dopo);
  sezione.querySelector(".col-indietro")!.addEventListener("click", () => {
    suona("annulla");
    indietro();
  });
  // Invio e Spazio sono il tasto A del gioco (`input.ts`), che ferma il resto: senza questo, da
  // tastiera nessun titolo a scomparsa si apriva e nessun tasto dell'Officina si premeva. Qui A
  // preme quello che ha il fuoco; le altre schermate non cambiano.
  const smetti = ascoltaIndietro(indietro, (t, ripetuto) => {
    if (t !== "a" || ripetuto) return;
    const f = document.activeElement;
    if (f instanceof HTMLElement && sezione.contains(f) && f.matches("summary, button")) f.click();
  });

  voci.forEach(disegnaVoce);
  aggiornaConti();
  sconosciuti();
  filtra();

  return () => {
    smetti();
    smettiCambi();
    if (audio) audio.pause();
    if (musicaToccata) musica(null);
  };
};

export const SCHERMATE: Record<string, Schermata> = {
  "officina": officina,
};
