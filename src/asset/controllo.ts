import { CARTELLE, ESTENSIONI, catalogo, idDaPercorso, misuraDi, piuVicino, type Asset } from "./catalogo.ts";
import { GARANZIA_CROMATICO, PROBABILITA } from "../avventura/economia.ts";
import { ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, cartaCreatura, nomeTipo } from "../carte/carte.ts";
import { ID_FORME, formeDellaLinea } from "../carte/forme.ts";
import { ID_DI_PRIMA, idDiPrima } from "../carte/id-di-prima.ts";
import { FILE_NOMI, NOME_LUNGO, righeDeiGruppi, righeMancanti, type GruppoNomi, type ProblemaNome } from "./nomi.ts";
import { FILE_VALORI } from "./valori.ts";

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
const DI_SERVIZIO = new Set(["LEGGIMI.md", "CREDITI.md", FILE_NOMI, FILE_VALORI, ".gitkeep"]);

/** La cartella dei modelli (carta vuota e guide): la scrive il gioco, non è una voce da sostituire. */
export const CARTELLA_MODELLI = "modelli";

/**
 * Le cartelle che c'erano prima delle carte immagine (fase 3 del brief delle partite veloci, 06/12/2026):
 * il gioco non le legge più. I file che ci sono restano lì (sono tuoi): il controllo lo dice una
 * volta per cartella, non una volta per file.
 */
export const CARTELLE_DI_PRIMA: Record<string, string> = {
  creature: "le illustrazioni delle creature",
  aspetti: "gli aspetti speciali",
  aiuti: "le illustrazioni degli aiuti",
  energie: "i simboli dei tipi",
  cornici: "le cornici",
};
const FILE_DI_PRIMA = new Set(["aspetti.txt", "carte.css"]);

export function eDiServizio(percorso: string): boolean {
  const nome = percorso.split("/").pop() ?? percorso;
  return DI_SERVIZIO.has(nome) || nome.startsWith(".") || percorso.startsWith(`${CARTELLA_MODELLI}/`);
}

/** Analizza i file trovati in `asset/` (percorsi relativi, con «/»). */
export function analizza(percorsi: string[]): Esito {
  const voci = catalogo();
  const perId = new Map(voci.map((a) => [a.id, a]));
  const ids = voci.map((a) => a.id);
  const cartelle = CARTELLE.map((c) => c.id);
  const candidati = new Map<string, Array<{ percorso: string; rango: number }>>();
  const problemi: Problema[] = [];
  const diPrima = new Map<string, number>();

  for (const percorso of [...percorsi].sort()) {
    if (eDiServizio(percorso)) continue;
    const parti = percorso.split("/");
    // `hasOwn` e non `CARTELLE_DI_PRIMA[...]`: una cartella `constructor/` troverebbe quella dell'oggetto.
    if (parti.length > 1 && Object.hasOwn(CARTELLE_DI_PRIMA, parti[0])) {
      diPrima.set(parti[0], (diPrima.get(parti[0]) ?? 0) + 1);
      continue;
    }
    if (parti.length === 1 && FILE_DI_PRIMA.has(percorso)) {
      problemi.push({ percorso, perche: "non serve più: le carte adesso sono immagini intere, in carte/. Il gioco non lo legge, puoi cancellarlo" });
      continue;
    }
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
      // Una forma che ha tenuto l'id di prima, scritta a schema: il più vicino sbaglierebbe forma
      // («ciottolo-aggro-1» → «ciottolo-aggro-2»), quindi si dice il nome giusto e perché. Il file
      // NON si usa con questo nome: il gioco trova le immagini per nome esatto in più posti
      // (cartella, Officina, VALORI.md), e due nomi per la stessa forma vorrebbero dire due file
      // che si contendono la stessa carta. Si rinomina una volta e basta. Solo se l'id vero è
      // ancora una voce: 8 di quelle forme sono sparite con la fase 2 del brief del gameplay nuovo
      // (§4.5), e mandare il file a «tizzonante» vorrebbe dire mandarlo a un altro nome sbagliato.
      const prima = parti[0] === "carte" ? idDiPrima(base.toLowerCase()) : null;
      if (prima && perId.has(`carte/${prima}`)) {
        problemi.push({
          percorso,
          perche: `questa forma ha tenuto il nome di prima: il file si chiama «${prima}»`,
          prova: `carte/${prima}.${estensione.toLowerCase()}`,
        });
        continue;
      }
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

  for (const [cartella, n] of diPrima) {
    problemi.push({
      percorso: `${cartella}/`,
      perche: `${n === 1 ? "c'è un file" : `ci sono ${n} file`}, ma la cartella non si usa più (c'erano ${CARTELLE_DI_PRIMA[cartella]}): adesso ogni carta è un'immagine intera in carte/, 750×1050. I file restano lì finché non li sposti tu`,
    });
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

const MISURE_PER_VOCE = new Set(["interfaccia"]);

/**
 * Com'è messo `asset/nomi.txt`: i nomi scritti (id → nome, carte e forme), le righe da sistemare
 * e gli id che una riga ce l'hanno già (vedi `NomiLetti.righe`). Senza `righe` è come un file
 * senza righe: mancano tutte.
 */
export interface StatoNomi {
  scritti: ReadonlyMap<string, string>;
  problemi: ProblemaNome[];
  righe?: ReadonlySet<string>;
}

/**
 * Le righe di `nomi.txt` a gruppi, nell'ordine dell'album: ogni base seguita dalle sue forme (il
 * brief delle vie, §9, le vuole «raggruppate per creatura»: chi dà un nome a una creatura pensa
 * anche alle sue forme), poi le leggendarie e gli aiuti. Così il file nuovo e le righe da copiare
 * del LEGGIMI hanno la stessa forma. Le forme sono 6, 3 o nessuna, secondo il ruolo (brief del
 * gameplay nuovo, §4.2): una base senza forme ha un gruppo di una riga sola.
 */
export function gruppiDeiNomi(): GruppoNomi[] {
  const leggendarie = ID_CREATURE_CARTE.filter((id) => cartaCreatura(id).leggendaria);
  return [
    ...ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria).map((id) => ({
      titolo: `${id} (${nomeTipo(cartaCreatura(id).tipo)}) e le sue forme`,
      ids: [id, ...formeDellaLinea(id)],
    })),
    { titolo: "Leggendarie", ids: leggendarie },
    { titolo: "Aiuti", ids: ID_AIUTI },
  ];
}

/**
 * Il testo di `asset/LEGGIMI.md`. Le forme col nome di prima si contano dai dati: erano 21 e con la
 * fase 2 del brief del gameplay nuovo (§4.5) ne restano 13, e un numero scritto a mano era già
 * rimasto indietro una volta. L'esempio (`ciottolo-aggro-1`, `macigno`) è una di quelle che restano.
 *
 * Le 8 che non sono più carte (tizzonante…) restano creature della Spedizione, che legge i nomi
 * dallo stesso file: le loro righe, se ci sono, si nominano a parte e NON fra quelle da sistemare,
 * perché chi le cancellasse toglierebbe il nome a una creatura che si gioca ancora.
 */
export function leggimi(esito: Esito, nomi: StatoNomi = { scritti: new Map(), problemi: [] }): string {
  const voci = catalogo();
  const conti = riepilogo(esito);
  const tuoi = conti.reduce((n, c) => n + c.tuoi, 0);
  const percento = (x: number) => `${(x * 100).toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`;
  const mancanti = righeMancanti(gruppiDeiNomi(), nomi.righe ?? new Set());
  const quanteMancano = mancanti.reduce((n, g) => n + g.ids.length, 0);
  const scritti = (ids: readonly string[]) => ids.filter((id) => nomi.scritti.has(id)).length;
  const tenuti = Object.values(ID_DI_PRIMA).filter((id) => ID_FORME.includes(id)).length;
  const soloSpedizione = [...(nomi.righe ?? [])].filter((id) => !ID_CARTE.includes(id) && !ID_FORME.includes(id));
  const r: string[] = [];

  r.push(
    "# Gli asset del gioco",
    "",
    "> Questo file lo riscrive `npm run asset` ogni volta che lo lanci: le modifiche a mano si perdono.",
    "",
    "Le **carte** le disegni tu: ognuna è un'immagine intera (illustrazione, nome, numeri) in",
    "`asset/carte/`. Finché una carta manca si gioca con la **carta provvisoria**: la carta vuota con",
    "sopra i numeri. Tutto il resto (ritratti, mappe, suoni, musiche) ha già una versione **fatta",
    "dal codice**, e questa cartella serve a sostituirla, una voce alla volta.",
    "",
    "## Le carte: `asset/carte/`",
    "",
    "1. Parti da `asset/modelli/carta-vuota.png`: 750×1050, cioè 5:7, il formato delle carte",
    "   collezionabili (63×88 mm a 300 dpi). `asset/modelli/carta-vuota-guide.png` è la stessa con il",
    "   **margine di sicurezza** a 36 px dal bordo e le zone suggerite. Dentro il margine la carta è",
    "   tua e il gioco non ci copre niente; nella fascia fuori, durante il duello, mette i suoi segni.",
    "   Le zone sono un consiglio: dentro il margine impagini come vuoi. Tutte e due si scaricano",
    "   anche dall'Officina degli asset.",
    `2. Scrivi sulla carta i numeri di \`asset/${FILE_VALORI}\` (costo, PV, attacco, debolezza…): sono quelli`,
    "   che il gioco usa davvero. Quando un numero cambia, quel file ti dice quali carte ridisegnare.",
    "3. Salvala come `asset/carte/<id>.png` (va bene anche .webp o .jpg). La **cromatica**, solo per",
    "   le creature, è `asset/carte/<id>-cromatico.png`: finché manca, il gioco ricolora la carta",
    "   normale e ci mette il riflesso.",
    "",
    "Anche le **forme evolute** si disegnano così: ogni base ne ha 6, 3 o nessuna secondo il ruolo,",
    "e in tabella stanno subito dopo di lei (`asset/carte/fiammardo.png`,",
    "`asset/carte/favillo-control-1.png`). Una forma non",
    "ha costo né rarità: al loro posto, sulla carta, la via e la fase. Finché manca, si gioca con la",
    "provvisoria col segno della via. La sua cromatica è facoltativa: se manca e la base è",
    "cromatica, il gioco ricolora il disegno della forma.",
    "",
    "Nel duello il gioco aggiunge alla tua immagine solo i danni, le condizioni e la luce sulle",
    "carte che puoi pagare, fuori dal margine di sicurezza. Sul campo,",
    "dove lo spazio è poco, si vede la zona dell'illustrazione suggerita dalle guide.",
    "",
    "## I nomi: `asset/nomi.txt`",
    "",
    "Una riga per carta e una per forma evoluta, che partono vuote: `favillo =`,",
    "`favillo-control-1 =`. Scrivi il nome **dopo** l'uguale e salva: il gioco lo usa nei messaggi",
    "del duello, nell'album e nei mazzi, quindi conviene che sia quello scritto sulla carta. Finché",
    "una riga è vuota il gioco usa l'identificativo; una forma con l'id nuovo (`favillo-control-1`),",
    "accanto al segno della via, mostra invece il nome della sua base, perché via e fase le dice il",
    "segno. Quello **prima** dell'uguale non si tocca: è il nome del file e quello che c'è nei",
    `salvataggi. Meglio nomi fino a ${NOME_LUNGO} lettere.`,
    "",
    `Le ${tenuti} forme che hanno tenuto il nome di prima (\`fiammardo\`, \`macigno\`…) si scrivono con`,
    "quello. Se scrivi `ciottolo-aggro-1 =`, la riga vale lo stesso per `macigno` e qui sotto te",
    "lo ricordo; se ci sono tutte e due e dicono nomi diversi, vale quella con l'id vero.",
    "",
    `Nomi scritti: **${scritti(ID_CARTE)}** su ${ID_CARTE.length} carte e **${scritti(ID_FORME)}** su ${ID_FORME.length} forme evolute.`,
    "",
  );
  if (soloSpedizione.length) {
    r.push(
      "Queste righe vanno bene così, anche se non sono più carte dell'avventura: sono creature della",
      `Spedizione, che prende il nome da qui. Lasciale come sono: ${soloSpedizione.map((id) => `\`${id}\``).join(", ")}.`,
      "",
    );
  }
  if (nomi.problemi.length) {
    r.push(`Da sistemare in \`${FILE_NOMI}\`:`, "");
    for (const p of nomi.problemi) r.push(`- riga ${p.riga}: ${p.perche}.`);
    r.push("");
  }
  // Le righe che il file non ha ancora (le forme delle vie, gli aiuti nuovi): il gioco non scrive
  // dentro `nomi.txt`, che è di chi gioca, quindi gliele prepara qui da copiare.
  r.push(`### Le righe da aggiungere: ${quanteMancano}`, "");
  if (quanteMancano) {
    r.push(
      `Queste righe in \`${FILE_NOMI}\` non ci sono ancora. Il gioco non scrive nel tuo file: copiale tu,`,
      "dove vuoi (anche tutte in fondo), e scrivi il nome dopo l'uguale quando l'hai deciso. Sono a",
      "gruppi, ogni creatura con le sue forme; quelle che hai già, anche vuote, qui non compaiono.",
      "",
      "```text",
      ...righeDeiGruppi(mancanti).slice(1),
      "```",
      "",
    );
  } else {
    r.push(`Nessuna: in \`${FILE_NOMI}\` c'è già una riga per ogni carta e ogni forma.`, "");
  }

  r.push(
    "## La cromatica",
    "",
    `- Ogni creatura che esce da una busta ha il **${percento(PROBABILITA.cromatico)}** di essere cromatica.`,
    `  Dopo ${GARANZIA_CROMATICO - 1} buste di fila senza cromatiche, la successiva ne ha una di sicuro.`,
    "- Nell'album, sulle creature di cui hai la cromatica, scegli quale versione usare: nei mazzi e",
    "  nei duelli la carta si vede così. Gli aiuti non hanno la cromatica.",
    "",
    "## Come si sostituisce il resto",
    "",
    "1. Cerca la voce nelle tabelle qui sotto, per esempio `ritratti/rocco`.",
    "2. Salva il tuo file **con quel nome**, dentro **quella cartella**: `asset/ritratti/rocco.png`.",
    "   L'estensione puoi sceglierla fra quelle ammesse per la cartella.",
    "3. Se il gioco è aperto con `npm run dev`, si ricarica da solo e il tuo file è già lì.",
    "4. Lancia `npm run asset`: controlla i nomi (ti dice se un file non verrà usato, e come",
    "   rinominarlo) e aggiorna le spunte qui sotto.",
    "",
    "Per **tornare** alla versione del codice basta cancellare il file.",
    "",
    "Per **provare** un file prima di copiarlo: nel gioco, dal titolo, apri **Officina degli",
    "asset**, scegli la voce e «Prova un file». Vale finché non chiudi la pagina. Dall'Officina puoi",
    "anche **scaricare il modello** di una voce (la carta vuota, un ritratto, una mappa) e",
    "ridisegnarci sopra.",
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
      const stato = usato ? "✅ tua" : c.id === "carte" ? "· provvisoria" : "· dal codice";
      const nome = c.id === "carte" ? nomi.scritti.get(a.nome.replace(/-cromatico$/, "")) : undefined;
      const cosa = nome ? `**${nome}** · ${a.etichetta}` : a.etichetta;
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
