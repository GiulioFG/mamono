import { aspettiDi, eBase, idAssetAspetto, nomeAspetto } from "../carte/aspetti.ts";
import { ID_AIUTI, ID_CREATURE_CARTE, carta } from "../carte/carte.ts";
import { BUSTE } from "../carte/buste.ts";
import { LUOGHI } from "../avventura/avversari.ts";
import { PERSONAGGI } from "../avventura/personaggi.ts";
import { MUSICHE, SUONI } from "../audio/elenco.ts";
import { TILE } from "../grafica/tile-elenco.ts";
import { TIPI } from "../motore/tipi.ts";

/**
 * IL CATALOGO DEGLI ASSET: ogni immagine, suono, musica e carattere che il gioco sa usare.
 *
 * Il gioco ha una grafica di ripiego per tutto (disegnata dal codice: ritratti SVG, pixel art,
 * suoni sintetizzati), quindi la cartella `asset/` può restare vuota. Per sostituire una cosa
 * basta mettere un file con il nome giusto nella cartella giusta:
 *
 *     asset/creature/favillo.png      → l'illustrazione di Favillo su carte, album e duelli
 *     asset/personaggi/giocatore.png  → il tuo personaggio nel mondo
 *     asset/musica/duello.mp3         → la musica dei duelli
 *
 * L'estensione è libera fra quelle elencate in ESTENSIONI. L'elenco completo, con misure e
 * consigli, è in `asset/LEGGIMI.md` (lo rigenera `npm run asset`, che controlla anche i nomi
 * sbagliati), e dentro il gioco nell'«Officina degli asset».
 *
 * Questo file è PURO (niente browser): lo legge anche lo script `scripts/asset.ts` da Node.
 */

export type Formato = "immagine" | "foglio" | "suono" | "musica" | "carattere";

export interface Asset {
  /** «cartella/nome»: è anche il percorso dentro `asset/`, senza estensione. */
  id: string;
  cartella: string;
  nome: string;
  /** Il nome leggibile («Favillo», «Pavimento di legno»). */
  etichetta: string;
  formato: Formato;
}

export interface Cartella {
  id: string;
  titolo: string;
  /** Cosa sono e dove si vedono. */
  descrizione: string;
  formato: Formato;
  /** Misura consigliata (il gioco scala comunque, ma così viene nitido). */
  misura: string;
  consiglio: string;
}

export const ESTENSIONI: Record<Formato, string[]> = {
  immagine: ["png", "webp", "gif", "jpg", "jpeg", "svg", "avif"],
  foglio: ["png", "webp", "gif"],
  suono: ["wav", "mp3", "ogg", "m4a"],
  musica: ["mp3", "ogg", "m4a", "wav"],
  carattere: ["woff2", "woff", "ttf", "otf"],
};

export const CARTELLE: Cartella[] = [
  {
    id: "creature",
    titolo: "Creature",
    descrizione: "L'illustrazione di ogni creatura: sulle carte, nell'album, sul tavolo del duello.",
    formato: "immagine",
    misura: "256×256, quadrata",
    consiglio: "Sfondo trasparente (PNG o WebP): dietro il gioco mette il colore del tipo. La creatura al centro, con un po' di margine.",
  },
  {
    id: "aspetti",
    titolo: "Aspetti speciali delle creature",
    descrizione:
      "Gli aspetti alternativi (un tema: Notturno, Cristallo, Antico… quelli di asset/aspetti.txt) e i cromatici, che si trovano raramente nelle buste. Finché manca il file, il gioco ricolora l'illustrazione normale.",
    formato: "immagine",
    misura: "256×256, quadrata",
    consiglio:
      "Stesse regole delle creature. «favillo-cromatico» è il Favillo cromatico; «favillo-notturno» il Notturno; «favillo-notturno-cromatico» il Notturno cromatico (se manca, il gioco ricolora il Notturno).",
  },
  {
    id: "aiuti",
    titolo: "Aiuti",
    descrizione: "L'illustrazione delle carte Aiuto (Borraccia, Bussola…).",
    formato: "immagine",
    misura: "256×256, quadrata",
    consiglio: "Un oggetto solo, al centro, sfondo trasparente.",
  },
  {
    id: "energie",
    titolo: "Simboli delle energie",
    descrizione: "Il simbolo di ogni tipo: sui costi degli attacchi, sulle carte Energia, sulle creature in campo.",
    formato: "immagine",
    misura: "64×64, quadrata",
    consiglio: "Si vede anche piccolissimo (16 px): forme semplici e contorno marcato. «incolore» è il simbolo dell'energia qualsiasi.",
  },
  {
    id: "cornici",
    titolo: "Cornici delle carte",
    descrizione:
      "Il bordo delle carte, disegnato da te e steso sopra la carta. Vince la più precisa: cromatica, poi rara, poi quella del tipo (o aiuto, energia), poi «carta», che vale per tutte.",
    formato: "immagine",
    misura: "500×700 (5:7), PNG col centro trasparente",
    consiglio:
      "Lascia trasparente tutto quello che non è bordo, o coprirai la carta. Se il tuo bordo è più spesso di quello del gioco, allarga --carta-spessore in asset/carte.css. Le carte piccole sono un po' più basse (5:6): la cornice si adatta.",
  },
  {
    id: "personaggi",
    titolo: "Personaggi (sprite)",
    descrizione: "Chi cammina nel mondo: tu, la professoressa, i duellanti, gli abitanti.",
    formato: "foglio",
    misura: "foglio 32×64: 2 colonne × 4 righe di riquadri 16×16",
    consiglio:
      "Righe dall'alto: guarda giù, su, sinistra, destra. Colonne: passo 1, passo 2. Va bene qualunque misura dei riquadri, purché il foglio sia alto il doppio di quanto è largo. Un'immagine con altre proporzioni vale come figura ferma, uguale in tutte le direzioni. Dall'Officina puoi scaricare il modello attuale e ridisegnarci sopra.",
  },
  {
    id: "ritratti",
    titolo: "Ritratti",
    descrizione: "Il volto accanto ai dialoghi e nella presentazione dei duelli. Senza ritratto si usa lo sprite ingrandito.",
    formato: "immagine",
    misura: "128×128, quadrata",
    consiglio: "Mezzo busto, sfondo trasparente o pieno.",
  },
  {
    id: "tile",
    titolo: "Tessere del mondo (tile)",
    descrizione: "I pezzi con cui sono costruiti gli interni: pavimenti, muri, mobili, acqua…",
    formato: "immagine",
    misura: "16×16, quadrata",
    consiglio: "Le tessere si affiancano: i bordi di pavimenti, erba e acqua devono combaciare con se stessi. Le tessere «solide» (muri, mobili) vanno disegnate piene, senza trasparenza.",
  },
  {
    id: "mondo",
    titolo: "Mappa dell'arcipelago",
    descrizione: "«mappa» è lo sfondo della mappa del mondo; gli altri sono i simboli dei luoghi sopra la mappa.",
    formato: "immagine",
    misura: "mappa 320×240 (4:3); simboli dei luoghi 32×32",
    consiglio: "I luoghi stanno sempre negli stessi punti (vedi «Officina degli asset» → Mappa): disegna isole e coste attorno a quelle posizioni.",
  },
  {
    id: "interfaccia",
    titolo: "Interfaccia",
    descrizione: "Logo, retro delle carte, buste, sigilli, sfondi.",
    formato: "immagine",
    misura: "vedi la tabella",
    consiglio: "Il retro delle carte e le buste in verticale (5:7); i sigilli quadrati; gli sfondi 16:9 o più grandi.",
  },
  {
    id: "suoni",
    titolo: "Effetti sonori",
    descrizione: "I suoni brevi: menu, carte, colpi, monete…",
    formato: "suono",
    misura: "meno di un secondo (la vittoria qualcosa di più)",
    consiglio: "WAV o OGG partono senza ritardo; MP3 va bene ma alcuni browser aggiungono un attimo di silenzio all'inizio.",
  },
  {
    id: "musica",
    titolo: "Musica",
    descrizione: "I brani di sottofondo, che ripartono da capo quando finiscono (tranne vittoria e sconfitta, che suonano una volta).",
    formato: "musica",
    misura: "1–3 minuti, pensati per ripetersi",
    consiglio: "MP3 o OGG. Se il brano ha un'introduzione, il gioco la ripete comunque: meglio un brano che chiude dove riparte.",
  },
  {
    id: "font",
    titolo: "Carattere",
    descrizione: "«testo» è il carattere di tutto il gioco (un font pixel ci sta benissimo).",
    formato: "carattere",
    misura: "—",
    consiglio: "WOFF2 è il più leggero. Controlla che abbia le lettere accentate (à è é ì ò ù).",
  },
];

/** Misure particolari, quando la voce non segue quella della cartella. */
const MISURA: Record<string, string> = {
  "interfaccia/titolo": "480×160 (logo, sfondo trasparente)",
  "interfaccia/dorso": "250×350 (5:7)",
  "interfaccia/sfondo-titolo": "1280×720 o più",
  "interfaccia/sfondo-duello": "1280×720 o più",
  "mondo/mappa": "320×240 (4:3)",
};

export function misuraDi(a: Asset): string {
  if (MISURA[a.id]) return MISURA[a.id];
  if (a.cartella === "mondo") return "32×32 (simbolo sulla mappa)";
  if (a.id.startsWith("interfaccia/busta-")) return "250×350 (5:7)";
  if (a.id.startsWith("interfaccia/sigillo-")) return "256×256 (nella consegna si vede grande)";
  return CARTELLE.find((c) => c.id === a.cartella)?.misura ?? "";
}

const NOMI_TIPO: Record<string, string> = {
  brace: "Brace",
  germoglio: "Germoglio",
  pietra: "Pietra",
  tuono: "Tuono",
  marea: "Marea",
  ombra: "Ombra",
};

function voce(cartella: string, nome: string, etichetta: string): Asset {
  const formato = CARTELLE.find((c) => c.id === cartella)!.formato;
  return { id: `${cartella}/${nome}`, cartella, nome, etichetta, formato };
}

/** Tutti gli asset sostituibili, nell'ordine delle cartelle. */
export function catalogo(): Asset[] {
  const personaggi = PERSONAGGI.map((p) => voce("personaggi", p.id, p.nome));
  // Gli aspetti dipendono dai temi di `asset/aspetti.txt`: chi chiama il catalogo li ha già letti
  // (nel gioco `dati/temi-tuoi.ts`, nello script `scripts/asset.ts`).
  const aspetti = ID_CREATURE_CARTE.flatMap((id) =>
    aspettiDi(id)
      .filter((a) => !eBase(a))
      .map((a) => voce("aspetti", idAssetAspetto(a).slice("aspetti/".length), `${carta(id).nome} · ${nomeAspetto(a)}`)),
  );
  return [
    ...ID_CREATURE_CARTE.map((id) => voce("creature", id, carta(id).nome)),
    ...aspetti,
    ...ID_AIUTI.map((id) => voce("aiuti", id, carta(id).nome)),
    ...TIPI.map((t) => voce("energie", t, NOMI_TIPO[t])),
    voce("energie", "incolore", "Incolore (energia qualsiasi)"),
    voce("cornici", "carta", "Per tutte le carte"),
    ...TIPI.map((t) => voce("cornici", t, `Creature ${NOMI_TIPO[t]}`)),
    voce("cornici", "aiuto", "Aiuti"),
    voce("cornici", "energia", "Energie"),
    voce("cornici", "rara", "Rare (vince su tipo, aiuto ed energia)"),
    voce("cornici", "cromatica", "Cromatiche (vince su tutte)"),
    ...personaggi,
    ...PERSONAGGI.map((p) => voce("ritratti", p.id, p.nome)),
    ...TILE.map((t) => voce("tile", t.id, t.nome)),
    voce("mondo", "mappa", "Mappa dell'arcipelago"),
    ...LUOGHI.map((l) => voce("mondo", l.id, l.nome)),
    voce("interfaccia", "titolo", "Logo del titolo"),
    voce("interfaccia", "sfondo-titolo", "Sfondo della schermata iniziale"),
    voce("interfaccia", "sfondo-duello", "Sfondo del tavolo da duello"),
    voce("interfaccia", "dorso", "Retro delle carte"),
    ...Object.values(BUSTE).map((b) => voce("interfaccia", `busta-${b.id}`, b.nome)),
    ...TIPI.map((t) => voce("interfaccia", `sigillo-${t}`, `Sigillo ${NOMI_TIPO[t]}`)),
    ...Object.keys(SUONI).map((id) => voce("suoni", id, SUONI[id as keyof typeof SUONI])),
    ...Object.keys(MUSICHE).map((id) => voce("musica", id, MUSICHE[id as keyof typeof MUSICHE])),
    voce("font", "testo", "Carattere del testo"),
  ];
}

/** Da un percorso dentro `asset/` («creature/favillo.png») all'id («creature/favillo»), o null. */
export function idDaPercorso(percorso: string): { id: string; estensione: string } | null {
  const pulito = percorso.replace(/\\/g, "/").replace(/^\/?asset\//, "");
  const m = /^([^/]+)\/([^/]+)\.([a-z0-9]+)$/i.exec(pulito);
  if (!m) return null;
  return { id: `${m[1]}/${m[2]}`, estensione: m[3].toLowerCase() };
}

// `piuVicino` sta in vicino.ts (lo usano anche i nomi delle creature, che il catalogo lo importano
// a loro volta): qui si riesporta perché chi lo prendeva da qui continui a trovarlo.
export { piuVicino } from "./vicino.ts";
