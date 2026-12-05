import { CARTELLE, ESTENSIONI, misuraDi, type Asset } from "../asset/catalogo.ts";
import { annullaProva, conteggioPersonalizzati, fileSconosciuti, origine, provaFile, quandoCambia, tuttoIlCatalogo, urlAsset } from "../asset/risorse.ts";
import { musica, suona } from "../audio/audio.ts";
import type { IdMusica, IdSuono } from "../audio/elenco.ts";
import { aspettiDi, eBase, idAssetAspetto, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { ID_AIUTI, ID_CREATURE_CARTE, carta, energiaDi } from "../carte/carte.ts";
import type { Requisito } from "../carte/modello.ts";
import { creatura } from "../dati/creature.ts";
import { svgAiuto, svgEnergia, svgSigillo } from "../grafica/icone.ts";
import { POSIZIONI, canvasIconaLuogo, canvasMappa } from "../grafica/mappa-mondo.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { foglioPersonaggio } from "../grafica/sprite.ts";
import { canvasTile } from "../grafica/tile.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { ritratto } from "../ui/ritratto.ts";
import { esc, torna, type Dopo, type Schermata } from "./app.ts";
import { htmlArte, htmlBusta, htmlCarta, htmlDorso, htmlEnergia, htmlLogo, htmlSigillo } from "./carta-vista.ts";
import { corrisponde, diagnosi, estensioneAccettata, percorsoAsset, proporzioniGiuste } from "./collezione-calcoli.ts";
import { ascoltaIndietro, copiaTesto } from "./collezione-comune.ts";
import { avviso } from "./menu.ts";
import { impostazioni } from "./stato.ts";
import { disegnaCielo } from "./titolo.ts";
import "./officina.css";

/**
 * L'OFFICINA DEGLI ASSET: dove si vede ogni immagine, suono e musica sostituibile, da dove viene
 * (cartella, prova o disegno del gioco), come va chiamato il file e di che misura. Da qui si può
 * PROVARE un file senza copiarlo (fino alla chiusura della pagina) e SCARICARE il «modello»:
 * l'immagine predefinita alla misura consigliata e già col nome giusto, da ridisegnare e rimettere
 * nella cartella.
 *
 * Ogni anteprima e ogni modello passa da un `try`: le figure di ripiego le disegnano altri moduli
 * (sprite, tessere, mappa), e un errore in una di quelle deve rompere una voce, non l'Officina.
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

/** Ingrandisce senza sfumare (pixel art): ogni pixel diventa un quadrato `k`×`k`. */
function ingrandisci(sorgente: HTMLCanvasElement, k: number): HTMLCanvasElement {
  const c = tela(sorgente.width * k, sorgente.height * k);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sorgente, 0, 0, c.width, c.height);
  return c;
}

/** Il logo scritto, come lo mostra il gioco senza immagine, su fondo trasparente. */
function modelloLogo(): HTMLCanvasElement {
  const c = tela(480, 160);
  const ctx = c.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = 'bold 74px ui-monospace, "Cascadia Mono", Consolas, monospace';
  const scritta = "CREATURE";
  for (const [dy, colore] of [
    [8, "#0a0b16"],
    [4, "#8a6a1a"],
    [0, "#e8c84a"],
  ] as const) {
    ctx.fillStyle = colore;
    ctx.fillText(scritta, 240, 96 + dy);
  }
  ctx.font = '18px ui-monospace, "Cascadia Mono", Consolas, monospace';
  ctx.fillStyle = "#e6dbbd";
  ctx.fillText("il gioco di carte dell'arcipelago", 240, 140);
  return c;
}

/** Lo sfondo del titolo: il cielo col faro, disegnato a un terzo e ingrandito come nel gioco. */
function modelloSfondoTitolo(): HTMLCanvasElement {
  const piccola = tela(427, 240);
  disegnaCielo(piccola.getContext("2d")!, 427, 240, 2.1);
  const c = tela(1280, 720);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(piccola, 0, 0, 1281, 720);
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

/**
 * Il modello di una CORNICE: il bordo scuro del gioco con un filo d'oro, e il centro trasparente.
 * Chi la ridisegna vede subito quanto spazio ha (lo spessore è quello di --carta-spessore).
 */
function modelloCornice(): HTMLCanvasElement {
  const c = tela(500, 700);
  const ctx = c.getContext("2d")!;
  ctx.lineWidth = 16;
  ctx.strokeStyle = "#1d1b26";
  ctx.beginPath();
  ctx.roundRect(8, 8, 484, 684, 34);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#e8c84a";
  ctx.beginPath();
  ctx.roundRect(18, 18, 464, 664, 24);
  ctx.stroke();
  return c;
}

/** L'aspetto di una voce di `aspetti/` («favillo-notturno» → Favillo nel tema Notturno). */
function aspettoDiVoce(nome: string): Aspetto | null {
  for (const id of ID_CREATURE_CARTE) {
    for (const a of aspettiDi(id)) if (!eBase(a) && idAssetAspetto(a) === `aspetti/${nome}`) return a;
  }
  return null;
}

/** Su che carta si prova una cornice: una che la usa davvero (la cromatica, su un Favillo cromatico). */
function esempioCornice(nome: string): { id: string; aspetto: Aspetto | null } {
  const creatura = (f: (id: string) => boolean) => ID_CREATURE_CARTE.find(f) ?? ID_CREATURE_CARTE[0];
  const c = (id: string) => carta(id);
  if (nome === "aiuto") return { id: ID_AIUTI[0], aspetto: null };
  if (nome === "energia") return { id: energiaDi("brace"), aspetto: null };
  if (nome === "rara") return { id: creatura((id) => c(id).rarita === "rara"), aspetto: null };
  if (nome === "cromatica") {
    const id = ID_CREATURE_CARTE[0];
    return { id, aspetto: { carta: id, tema: null, cromatico: true } };
  }
  if ((TIPI as readonly string[]).includes(nome)) return { id: creatura((id) => {
      const k = c(id);
      return k.genere === "creatura" && k.rarita !== "rara" && k.tipo === nome;
    }), aspetto: null };
  return { id: creatura((id) => c(id).rarita === "comune"), aspetto: null };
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

/** La mappa con i luoghi segnati: la base su cui ridisegnare isole e coste. */
function mappaConLuoghi(): HTMLCanvasElement {
  const c = ingrandisci(canvasMappa(), 2);
  const ctx = c.getContext("2d")!;
  ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
  ctx.textAlign = "center";
  for (const [id, { x, y }] of Object.entries(POSIZIONI)) {
    ctx.fillStyle = "#d8433c";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x * 2, y * 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.strokeText(id, x * 2, y * 2 - 10);
    ctx.fillStyle = "#fff";
    ctx.fillText(id, x * 2, y * 2 - 10);
  }
  return c;
}

/**
 * Il modello di un ritratto: il ripiego di `htmlRitrattoPersonaggio` se è un'immagine o un SVG;
 * altrimenti lo sprite di fronte ingrandito (è quello che il gioco usa al posto del ritratto).
 */
async function modelloRitratto(id: string): Promise<HTMLCanvasElement> {
  if (origine(`ritratti/${id}`) === "ripiego") {
    const box = document.createElement("div");
    box.innerHTML = htmlRitrattoPersonaggio(id);
    const svg = box.querySelector("svg");
    if (svg) return svgInCanvas(svg.outerHTML, 128, 128);
    const img = box.querySelector("img");
    if (img?.getAttribute("src")) {
      const i = await caricaImmagine(img.getAttribute("src")!);
      const c = tela(128, 128);
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(i, 0, 0, 128, 128);
      return c;
    }
  }
  const foglio = foglioPersonaggio(id);
  const lato = Math.floor(foglio.width / 2);
  const c = tela(128, 128);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(foglio, 0, 0, lato, lato, 0, 0, 128, 128);
  return c;
}

interface Modello {
  etichetta: string;
  /** Una riga d'aiuto sul pulsante (misura in pixel). */
  titolo: string;
  disegna: () => HTMLCanvasElement | Promise<HTMLCanvasElement>;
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
    case "creature":
      return [uno(256, 256, () => svgInCanvas(ritratto(creatura(n)), 256, 256))];
    case "aspetti": {
      // Il punto di partenza è la creatura normale: l'aspetto si ridisegna sopra di lei.
      const a = aspettoDiVoce(n);
      return a ? [uno(256, 256, () => svgInCanvas(ritratto(creatura(a.carta)), 256, 256), "Scarica la creatura normale")] : [];
    }
    case "cornici":
      return [uno(500, 700, modelloCornice)];
    case "aiuti":
      return [uno(256, 256, () => svgInCanvas(svgAiuto(n), 256, 256))];
    case "energie":
      return [uno(64, 64, () => svgInCanvas(svgEnergia(n as Requisito), 64, 64))];
    case "personaggi":
      return [
        uno(128, 256, () => ingrandisci(foglioPersonaggio(n), 4), "Modello ×4"),
        uno(32, 64, () => foglioPersonaggio(n), "Modello 1×"),
      ];
    case "ritratti":
      return [uno(128, 128, () => modelloRitratto(n))];
    case "tile":
      return [uno(64, 64, () => ingrandisci(canvasTile(n, 16), 4), "Modello ×4"), uno(16, 16, () => canvasTile(n, 16), "Modello 1×")];
    case "mondo":
      return n === "mappa"
        ? [uno(320, 240, () => canvasMappa()), uno(640, 480, mappaConLuoghi, "Con i luoghi segnati")]
        : [uno(128, 128, () => ingrandisci(canvasIconaLuogo(n), 4), "Modello ×4"), uno(32, 32, () => canvasIconaLuogo(n), "Modello 1×")];
    case "interfaccia":
      if (n === "titolo") return [uno(480, 160, modelloLogo)];
      if (n === "sfondo-titolo") return [uno(1280, 720, modelloSfondoTitolo)];
      if (n === "sfondo-duello") return [uno(1280, 720, modelloTela, "Scarica una tela")];
      if (n === "dorso") return [uno(250, 350, modelloDorso)];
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

function immagineFile(url: string, a: Asset, classe = ""): string {
  const pixelata = a.formato === "foglio" || a.cartella === "tile" || (a.cartella === "mondo" && a.nome !== "mappa");
  return `<img src="${url}" alt="" class="off-img ${pixelata ? "pixel" : ""} ${classe}" draggable="false">`;
}

/** Riempie `box` con l'anteprima ATTUALE della voce (il file se c'è, il disegno del gioco se no). */
function anteprima(box: HTMLElement, a: Asset): void {
  box.replaceChildren();
  const url = urlAsset(a.id);
  const n = a.nome;
  switch (a.cartella) {
    case "creature":
    case "aiuti":
      // `null`: qui si vede la creatura com'è, non l'aspetto che hai scelto nell'album.
      box.innerHTML = `<div class="off-arte">${htmlArte(n, null)}</div>`;
      return;
    case "aspetti": {
      // Sono più di duecento: ognuna si disegna quando arriva sullo schermo, non tutte all'apertura.
      const a = aspettoDiVoce(n);
      if (!a) return;
      const disegna = () => {
        box.innerHTML = `<div class="off-arte">${htmlArte(a.carta, a)}</div>`;
      };
      if (typeof IntersectionObserver === "undefined") disegna();
      else {
        const guarda = new IntersectionObserver(
          (v) => {
            if (!v.some((x) => x.isIntersecting)) return;
            guarda.disconnect();
            disegna();
          },
          { rootMargin: "400px" },
        );
        guarda.observe(box);
      }
      return;
    }
    case "cornici": {
      // La carta d'esempio con QUESTA cornice, anche se ce n'è una più precisa che la batterebbe.
      const e = esempioCornice(n);
      box.innerHTML = htmlCarta(e.id, { piccola: true, aspetto: e.aspetto });
      const el = box.firstElementChild as HTMLElement | null;
      if (el && url) {
        el.classList.add("con-cornice");
        el.style.setProperty("--cornice", `url('${url}')`);
      }
      return;
    }
    case "energie":
      box.innerHTML = htmlEnergia(n as Requisito, "off-energia");
      return;
    case "personaggi":
      if (url) box.innerHTML = immagineFile(url, a, "off-foglio");
      else box.append(pixel(foglioPersonaggio(n), "off-foglio"));
      return;
    case "ritratti":
      box.innerHTML = htmlRitrattoPersonaggio(n, "off-ritratto");
      return;
    case "tile": {
      const sorgente = url ?? canvasTile(n, 16).toDataURL();
      box.innerHTML = `<img src="${sorgente}" alt="" class="off-img pixel off-tessera" draggable="false"><div class="off-mosaico pixel" style="background-image:url(${sorgente})" title="Affiancata 3×3: i bordi combaciano?"></div>`;
      return;
    }
    case "mondo":
      if (n === "mappa") {
        if (url) box.innerHTML = immagineFile(url, a, "off-mappa");
        else box.append(pixel(canvasMappa(), "off-mappa"));
        const segni = Object.entries(POSIZIONI)
          .map(([id, p]) => `<span class="off-luogo" style="left:${(p.x / 320) * 100}%;top:${(p.y / 240) * 100}%" title="${esc(id)}"></span>`)
          .join("");
        if (segni) box.insertAdjacentHTML("beforeend", `<div class="off-luoghi">${segni}</div>`);
      } else if (url) box.innerHTML = immagineFile(url, a, "off-icona-luogo");
      else box.append(pixel(canvasIconaLuogo(n), "off-icona-luogo"));
      return;
    case "interfaccia":
      if (n === "titolo") box.innerHTML = `<div class="off-logo">${htmlLogo()}</div>`;
      else if (n === "sfondo-titolo" || n === "sfondo-duello") {
        if (url) box.innerHTML = immagineFile(url, a, "off-sfondo");
        else if (n === "sfondo-titolo") {
          const c = tela(160, 90);
          disegnaCielo(c.getContext("2d")!, 160, 90, 2.1);
          box.append(pixel(c, "off-sfondo"));
        } else box.innerHTML = `<div class="off-sfondo off-tela">il tavolo disegnato dal gioco</div>`;
      } else if (n === "dorso") box.innerHTML = htmlDorso("off-dorso");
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
      <h1 class="col-titolo">Officina degli asset</h1>
      <div class="col-testata-destra"><span class="off-totale"></span></div>
    </header>
    <div class="off-scorri"><div class="off-corpo">
      <details class="off-intro riquadro" open>
        <summary>Metti i tuoi file in <code>asset/&lt;cartella&gt;/</code>, col nome scritto sotto ogni voce. <span class="off-intro-apri">Come funziona</span></summary>
        <p>Qui puoi sostituire <b>ogni immagine, suono e musica</b> del gioco con file tuoi: disegni, foto, o risorse libere da diritti (per esempio con licenza CC0). Come si fa:</p>
        <ol>
          <li>Metti il file nella cartella <code>asset/&lt;cartella&gt;/</code> del progetto, <b>col nome indicato</b> sotto ogni voce (per esempio <code>asset/creature/favillo.png</code>).</li>
          <li>Con <code>npm run dev</code> acceso il gioco lo vede da solo: la pagina si ricarica e il file è già al suo posto.</li>
          <li><code>npm run asset</code> controlla che i nomi siano giusti; l'elenco completo, con misure e consigli, è in <code>asset/LEGGIMI.md</code>.</li>
        </ol>
        <p>Per tornare al disegno del gioco basta cancellare il file. Chi ha fatto un file e con che licenza, scrivilo in <code>asset/CREDITI.md</code> (per le licenze CC-BY è obbligatorio citare l'autore).</p>
        <p class="off-intro-nota"><b>Prova un file…</b> lo mostra subito nel gioco senza copiarlo, ma <b>solo finché non chiudi la pagina</b>: per tenerlo, copialo nella cartella. <b>Scarica il modello</b> ti dà l'immagine attuale alla misura giusta e già col nome giusto: ridisegnaci sopra e rimettila nella cartella.</p>
      </details>
      <section class="off-sconosciuti riquadro" hidden></section>
      <div class="off-barra">
        <input type="search" class="off-cerca" placeholder="Cerca: favillo, muro, duello…" aria-label="Cerca fra gli asset" spellcheck="false">
        <div class="off-mostra" role="group" aria-label="Quali mostrare">
          <button type="button" class="col-chip" data-mostra="tutte" aria-pressed="true">Tutte</button>
          <button type="button" class="col-chip" data-mostra="personalizzate" aria-pressed="false">Personalizzate</button>
          <button type="button" class="col-chip" data-mostra="da-fare" aria-pressed="false">Da fare</button>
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
        <div class="off-voci">${dentro
          .map(
            (a) => `<article class="off-voce off-voce--${a.formato}" data-id="${a.id}">
              <div class="off-anteprima off-anteprima--${a.cartella}"></div>
              <div class="off-dati">
                <h3 class="off-etichetta"><span>${esc(a.etichetta)}</span> <span class="off-origine"></span></h3>
                <div class="off-percorso"><code>${esc(percorsoAsset(a)).replaceAll("/", "/<wbr>")}</code><button type="button" class="off-copia" title="Copia il percorso">copia</button></div>
                <p class="off-misura">${esc(misuraDi(a))}</p>
                <p class="off-file" aria-live="polite"></p>
                <div class="off-azioni"></div>
              </div>
            </article>`,
          )
          .join("")}</div>
      </section>`;
  }).join("");
  sezioni.querySelectorAll<HTMLElement>(".off-voce").forEach((el) => elementi.set(el.dataset.id!, el));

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
    if (url && (a.formato === "immagine" || a.formato === "foglio")) {
      const img = new Image();
      img.onload = () => {
        if (urlAsset(a.id) !== url) return;
        const giuste = proporzioniGiuste(a, img.naturalWidth, img.naturalHeight);
        const misura = `Il tuo file: ${img.naturalWidth}×${img.naturalHeight}.`;
        const nota = giuste
          ? ""
          : a.formato === "foglio"
            ? " Non è alto il doppio di quanto è largo: vale come figura ferma, uguale in tutte le direzioni."
            : ` Le proporzioni non sono quelle consigliate (${misuraDi(a)}): il gioco la adatta, ma potrebbe venire tagliata o stretta.`;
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
      if (span) span.textContent = `${v.fatti}/${v.totale} personalizzati`;
    }
    sezione.querySelector(".off-totale")!.innerHTML = `<b>${fatti}</b>/${totale} <span class="off-totale-parola">personalizzati</span>`;
  };

  const filtra = () => {
    let visibili = 0;
    for (const el of sezioni.querySelectorAll<HTMLElement>(".off-cartella")) {
      const cartella = el.dataset.cartella!;
      let qui = 0;
      for (const v of el.querySelectorAll<HTMLElement>(".off-voce")) {
        const a = perId.get(v.dataset.id!)!;
        const o = origine(a.id);
        const ok =
          (cartellaScelta === "tutte" || cartellaScelta === cartella) &&
          corrisponde(a, ricerca) &&
          (mostra === "tutte" || (mostra === "personalizzate" ? o !== "ripiego" : o === "ripiego"));
        v.hidden = !ok;
        if (ok) qui++;
      }
      el.hidden = qui === 0;
      visibili += qui;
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
          const d = diagnosi(f, voci);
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
  sezioni.addEventListener("click", async (e) => {
    const t = e.target as HTMLElement;
    const el = t.closest<HTMLElement>(".off-voce");
    if (!el) return;
    const a = perId.get(el.dataset.id!)!;
    if (t.closest(".off-copia")) {
      const ok = await copiaTesto(percorsoAsset(a));
      avviso(ok ? `Copiato: ${percorsoAsset(a)}` : "Non sono riuscito a copiare: selezionalo a mano.");
    } else if (t.closest(".off-ascolta")) ascoltaVoce(a);
    else if (t.closest(".off-prova")) el.querySelector<HTMLInputElement>(".off-input")!.click();
    else if (t.closest(".off-annulla")) {
      if (suonaOra === a.id) fermaSuono();
      daRidisegnare.add(a.id);
      annullaProva(a.id);
      avviso("Prova annullata: torna il disegno del gioco (o il file della cartella).");
    } else if (t.closest(".off-scarica")) {
      const m = modelli(a)[Number(t.closest<HTMLElement>(".off-scarica")!.dataset.modello)];
      try {
        await scaricaCanvas(await m.disegna(), a.nome);
        avviso(`Scaricato ${a.nome}.png: mettilo in asset/${a.cartella}/ quando è pronto.`);
      } catch (err) {
        console.error(err);
        avviso("Non sono riuscito a preparare il modello di questa voce.");
      }
    }
  });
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
    daRidisegnare.add(a.id);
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
  const smetti = ascoltaIndietro(indietro);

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
