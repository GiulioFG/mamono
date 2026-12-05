import { CARTELLE, ESTENSIONI, catalogo, idDaPercorso, misuraDi, piuVicino, type Asset } from "./catalogo.ts";
import { temi } from "../carte/aspetti.ts";
import { GARANZIA_CROMATICO, PROBABILITA } from "../avventura/economia.ts";
import { FILE_NOMI, NOME_LUNGO, type ProblemaNome } from "./nomi.ts";
import { FILE_CSS, MANOPOLE } from "./stile-carte-modello.ts";
import { FILE_ASPETTI } from "./temi.ts";

/**
 * Il controllo della cartella `asset/`: quali voci hai sostituito, quali file il gioco non userà
 * (e perché), e il testo di `asset/LEGGIMI.md`.
 *
 * Puro: riceve l'elenco dei percorsi e restituisce testo. L'I/O lo fa `scripts/asset.ts`, così
 * questa parte si prova nei test senza toccare il disco. Le regole sono le stesse del gioco
 * (`risorse.ts`): se il controllo dice «lo usa», il gioco lo usa.
 */

export interface Problema {
  percorso: string;
  perche: string;
  /** Il percorso giusto, quando si può indovinare. */
  prova?: string;
}

export interface Esito {
  /** id → il file che il gioco userà (percorso dentro `asset/`). */
  usati: Map<string, string>;
  /** Più file per la stessa voce: il gioco ne usa uno solo. */
  doppioni: Array<{ id: string; usato: string; ignorati: string[] }>;
  problemi: Problema[];
}

/** File che stanno in `asset/` ma non sono asset: non vanno segnalati. */
const DI_SERVIZIO = new Set(["LEGGIMI.md", "CREDITI.md", FILE_NOMI, FILE_ASPETTI, FILE_CSS, ".gitkeep"]);

export function eDiServizio(percorso: string): boolean {
  const nome = percorso.split("/").pop() ?? percorso;
  return DI_SERVIZIO.has(nome) || nome.startsWith(".");
}

/** Analizza i file trovati in `asset/` (percorsi relativi, con «/»). */
export function analizza(percorsi: string[]): Esito {
  const voci = catalogo();
  const perId = new Map(voci.map((a) => [a.id, a]));
  const ids = voci.map((a) => a.id);
  const cartelle = CARTELLE.map((c) => c.id);
  const candidati = new Map<string, Array<{ percorso: string; rango: number }>>();
  const problemi: Problema[] = [];

  for (const percorso of [...percorsi].sort()) {
    if (eDiServizio(percorso)) continue;
    const parti = percorso.split("/");
    const nomeFile = parti[parti.length - 1];
    const punto = nomeFile.lastIndexOf(".");
    const base = punto > 0 ? nomeFile.slice(0, punto) : nomeFile;
    const estensione = punto > 0 ? nomeFile.slice(punto + 1) : "";

    if (parti.length === 1) {
      const stesso = voci.filter((a) => a.nome === base.toLowerCase());
      problemi.push({
        percorso,
        perche: "sta fuori dalle cartelle: ogni file va nella cartella del suo tipo",
        prova: stesso.length === 1 ? `${stesso[0].id}.${estensione}` : undefined,
      });
      continue;
    }
    if (parti.length > 2) {
      problemi.push({ percorso, perche: "è in una sottocartella: il gioco guarda solo un livello (asset/<cartella>/<file>)" });
      continue;
    }
    if (!cartelle.includes(parti[0])) {
      const vicina = piuVicino(parti[0].toLowerCase(), cartelle);
      problemi.push({
        percorso,
        perche: `la cartella «${parti[0]}» non esiste`,
        prova: vicina ? `${vicina}/${nomeFile}` : undefined,
      });
      continue;
    }
    if (!estensione) {
      problemi.push({ percorso, perche: "manca l'estensione (.png, .mp3…)" });
      continue;
    }
    const trovato = idDaPercorso(percorso);
    const id = trovato ? trovato.id : `${parti[0]}/${base}`;
    const a = perId.get(id) ?? perId.get(id.toLowerCase());
    if (!a) {
      const vicino = piuVicino(id.toLowerCase(), ids.filter((x) => x.startsWith(`${parti[0]}/`)));
      problemi.push({
        percorso,
        perche: "il nome non corrisponde a nessuna voce",
        prova: vicino ? `${vicino}.${estensione.toLowerCase()}` : undefined,
      });
      continue;
    }
    if (a.id !== id || estensione !== estensione.toLowerCase()) {
      // Vite e il server di sviluppo distinguono maiuscole e minuscole anche su Windows.
      problemi.push({ percorso, perche: "nome ed estensione vanno in minuscolo", prova: `${a.id}.${estensione.toLowerCase()}` });
      continue;
    }
    const rango = ESTENSIONI[a.formato].indexOf(estensione);
    if (rango < 0) {
      problemi.push({ percorso, perche: `per questa voce vanno bene solo: ${ESTENSIONI[a.formato].map((e) => `.${e}`).join(" ")}` });
      continue;
    }
    const lista = candidati.get(a.id) ?? [];
    lista.push({ percorso, rango });
    candidati.set(a.id, lista);
  }

  const usati = new Map<string, string>();
  const doppioni: Esito["doppioni"] = [];
  for (const [id, lista] of candidati) {
    lista.sort((x, y) => x.rango - y.rango);
    usati.set(id, lista[0].percorso);
    if (lista.length > 1) doppioni.push({ id, usato: lista[0].percorso, ignorati: lista.slice(1).map((x) => x.percorso) });
  }
  return { usati, doppioni, problemi };
}

export interface Conteggio {
  cartella: string;
  titolo: string;
  tuoi: number;
  totale: number;
}

export function riepilogo(esito: Esito): Conteggio[] {
  const voci = catalogo();
  return CARTELLE.map((c) => {
    const qui = voci.filter((a) => a.cartella === c.id);
    return { cartella: c.id, titolo: c.titolo, tuoi: qui.filter((a) => esito.usati.has(a.id)).length, totale: qui.length };
  });
}

/** Il nome da dare al file di una voce non ancora sostituita (con l'estensione più comoda). */
export function nomeSuggerito(a: Asset): string {
  return `${a.id}.${ESTENSIONI[a.formato][0]}`;
}

const MISURE_PER_VOCE = new Set(["interfaccia", "mondo"]);

/** Com'è messo `asset/nomi.txt`: i nomi davvero cambiati (id → nome nuovo) e le righe da sistemare. */
export interface StatoNomi {
  cambiati: Map<string, string>;
  problemi: ProblemaNome[];
}

/** Il testo di `asset/LEGGIMI.md`. */
export function leggimi(esito: Esito, nomi: StatoNomi = { cambiati: new Map(), problemi: [] }): string {
  const voci = catalogo();
  const conti = riepilogo(esito);
  const tuoi = conti.reduce((n, c) => n + c.tuoi, 0);
  const r: string[] = [];

  r.push(
    "# Gli asset del gioco",
    "",
    "> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.",
    "",
    "Tutto quello che vedi e senti nel gioco ha già una versione **fatta dal codice**: le creature",
    "disegnate, la pixel art del mondo, i suoni sintetizzati, le musiche a 8 bit. Questa cartella",
    "serve a **sostituirla**, una voce alla volta, con file tuoi. Quello che non sostituisci resta",
    "com'è: puoi cambiare una creatura sola e lasciare tutto il resto.",
    "",
    "## Come si sostituisce una cosa",
    "",
    "1. Cerca la voce nelle tabelle qui sotto, per esempio `creature/favillo`.",
    "2. Salva il tuo file **con quel nome**, dentro **quella cartella**: `asset/creature/favillo.png`.",
    "   L'estensione puoi sceglierla fra quelle ammesse per la cartella.",
    "3. Se il gioco è aperto con `npm run dev`, si ricarica da solo e la tua immagine è già lì.",
    "4. Lancia `npm run asset`: controlla i nomi (ti dice se un file non verrà usato, e come",
    "   rinominarlo) e aggiorna le spunte qui sotto.",
    "",
    "Per **tornare** alla versione del codice basta cancellare il file.",
    "",
    "Per **provare** un'immagine prima di copiarla: nel gioco, dal titolo, apri **Officina degli",
    "asset**, scegli la voce e «Prova un file». Vale finché non chiudi la pagina. Dall'Officina puoi",
    "anche **scaricare il modello** di uno sprite o di una tessera, per ridisegnarci sopra.",
    "",
    "### Le regole dei nomi",
    "",
    "- Nome ed estensione **in minuscolo**, esattamente come in tabella (`favillo.png`, non `Favillo.PNG`).",
    "- Un livello solo: `asset/<cartella>/<file>`. Le sottocartelle non vengono lette.",
    "- Due file per la stessa voce (`favillo.png` e `favillo.webp`)? Il gioco ne usa uno: quello",
    "  con l'estensione che viene prima nell'elenco della cartella. `npm run asset` ti dice quale.",
    "",
    "### Immagini e suoni presi da internet",
    "",
    "- **CC0 / pubblico dominio**: si usano e basta.",
    "- **CC-BY** e simili: si possono usare, ma vanno **citati**. Annota autore, fonte e licenza in",
    "  `asset/CREDITI.md` (lo script lo crea vuoto se manca, e non lo tocca più).",
    "- Un'immagine gratuita non rende gratuito il **personaggio** che raffigura: niente creature,",
    "  personaggi o loghi di altri giochi, anche se il disegno lo è.",
    "",
    "## I nomi delle creature: `asset/nomi.txt`",
    "",
    "Una riga per creatura: `favillo = Favillo`. Cambia il nome **dopo** l'uguale e salva: il gioco",
    "lo usa dappertutto (carte, album, duelli, Spedizione). Quello **prima** dell'uguale non si",
    "tocca: è il nome del file dell'immagine (`asset/creature/favillo.png`) e quello che c'è nei",
    `salvataggi. Meglio nomi fino a ${NOME_LUNGO} lettere: più lunghi, sulle carte piccole si vedono tagliati.`,
    "Per tornare al nome di prima basta cancellare la riga.",
    "",
    `Nomi cambiati: **${nomi.cambiati.size}**.${nomi.cambiati.size ? " Nella tabella delle creature qui sotto c'è il nome nuovo." : ""}`,
    "",
  );
  if (nomi.problemi.length) {
    r.push("Da sistemare in `nomi.txt`:", "");
    for (const p of nomi.problemi) r.push(`- riga ${p.riga}: ${p.perche}.`);
    r.push("");
  }

  const percento = (x: number) => `${(x * 100).toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`;
  r.push(
    "## Gli aspetti speciali: `asset/aspetti.txt` e `asset/aspetti/`",
    "",
    "Nelle buste ogni creatura può uscire, raramente, con un **aspetto speciale**: un tema (per",
    "esempio Notturno) oppure **cromatica**, o tutte e due insieme. Le regole non cambiano: nell'album",
    "scegli con quale aspetto mostrare ogni creatura, e tutte le sue copie (mazzi e duelli) si",
    "vestono così.",
    "",
    `- Per ogni creatura che esce da una busta: tema **${percento(PROBABILITA.alternativo)}**, cromatica **${percento(PROBABILITA.cromatico)}**.`,
    `  Dopo ${GARANZIA_CROMATICO} buste di fila senza cromatiche, la successiva ne ha una di sicuro.`,
    "- I temi stanno in `asset/aspetti.txt`, uno per riga: `notturno = Notturno`. Una riga nuova",
    "  aggiunge un tema a tutte le creature; `favillo/estate = Estate` lo aggiunge solo a Favillo.",
    "  Cancellando una riga il tema sparisce: chi l'aveva trovato lo ritrova se la riga torna.",
    "- Le immagini vanno in `asset/aspetti/`: `favillo-notturno.png` (il Notturno),",
    "  `favillo-cromatico.png` (la cromatica), `favillo-notturno-cromatico.png` (tutte e due).",
    "  Finché un'immagine manca, il gioco ricolora quella normale con un filtro.",
    "",
    `Temi in uso: ${temi().length ? temi().map((t) => `**${t.nome}** (\`${t.id}\`${t.solo ? `, solo ${t.solo.join(", ")}` : ""})`).join(", ") : "nessuno (solo le cromatiche)"}.`,
    "",
    "## Bordi e impaginazione delle carte: `asset/cornici/` e `asset/carte.css`",
    "",
    "Due modi, che si possono usare insieme:",
    "",
    "- **Cornici disegnate**: un'immagine 5:7 col centro trasparente in `asset/cornici/`, stesa",
    "  sopra la carta (l'elenco è più sotto, e l'Officina ha un modello da scaricare). `carta.png`",
    "  vale per tutte; le altre solo per alcune carte, e vince la più precisa: cromatica, poi rara,",
    "  poi quella del tipo, degli aiuti o delle energie.",
    "- **Regole CSS** in `asset/carte.css` (lo crea `npm run asset`, tutto commentato, e poi è tuo):",
    "  colori, spessore del bordo, angoli, forma del riquadro dell'illustrazione e, se conosci un",
    "  po' di CSS, l'impaginazione intera. Un errore lì dentro non rompe il gioco: il browser salta",
    "  la regola sbagliata. Le manopole principali:",
    "",
    "| Manopola | Cosa cambia |",
    "|---|---|",
    ...MANOPOLE.map(([nome, cosa]) => `| \`${nome}\` | ${cosa} |`),
    "",
  );

  r.push(`## A che punto sei: ${tuoi} su ${voci.length}`, "", "| Cartella | Sostituiti |", "|---|---|");
  for (const c of conti) r.push(`| ${c.titolo} (\`${c.cartella}/\`) | ${c.tuoi} / ${c.totale} |`);
  r.push("");

  if (esito.problemi.length || esito.doppioni.length) {
    r.push("### Da sistemare", "");
    for (const p of esito.problemi) {
      r.push(`- \`${p.percorso}\`: ${p.perche}.${p.prova ? ` Forse volevi \`${p.prova}\`.` : ""}`);
    }
    for (const d of esito.doppioni) {
      r.push(`- \`${d.id}\` ha più file: il gioco usa \`${d.usato}\` e ignora ${d.ignorati.map((x) => `\`${x}\``).join(", ")}.`);
    }
    r.push("");
  }

  r.push("## Tutte le voci", "");
  for (const c of CARTELLE) {
    const qui = voci.filter((a) => a.cartella === c.id);
    const conMisura = MISURE_PER_VOCE.has(c.id);
    r.push(
      `### ${c.titolo} — \`asset/${c.id}/\``,
      "",
      `${c.descrizione}`,
      "",
      `- **Misura:** ${c.misura}`,
      `- **Formati:** ${ESTENSIONI[c.formato].map((e) => `.${e}`).join(" ")}`,
      `- **Consiglio:** ${c.consiglio}`,
      "",
      conMisura ? "| File | Cosa | Misura | Stato |" : "| File | Cosa | Stato |",
      conMisura ? "|---|---|---|---|" : "|---|---|---|",
    );
    for (const a of qui) {
      const usato = esito.usati.get(a.id);
      const file = `\`${usato ?? nomeSuggerito(a)}\``;
      const stato = usato ? "✅ tuo" : "· dal codice";
      const nuovo = a.cartella === "creature" ? nomi.cambiati.get(a.nome) : undefined;
      const cosa = nuovo ? `**${nuovo}** (era ${a.etichetta})` : a.etichetta;
      r.push(conMisura ? `| ${file} | ${cosa} | ${misuraDi(a)} | ${stato} |` : `| ${file} | ${cosa} | ${stato} |`);
    }
    r.push("");
  }
  return r.join("\n");
}

export const CREDITI_VUOTO = [
  "# Crediti degli asset",
  "",
  "Chi ha fatto i file che hai messo in `asset/`, da dove vengono e con che licenza.",
  "Serve per quelli CC-BY (vanno citati); per i CC0 è comunque comodo sapere da dove arrivano.",
  "`npm run asset` crea questo file se manca e poi non lo tocca più: è tuo.",
  "",
  "| File | Autore | Fonte (link) | Licenza |",
  "|---|---|---|---|",
  "",
].join("\n");
