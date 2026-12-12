import { CARTELLE, ESTENSIONI, PRECEDENZA, catalogo, chiaveFile, idDaPercorso, misuraDi, nomiDeiFile, piuVicino, type Asset, type NomiDeiFile } from "./catalogo.ts";
import { GARANZIA_CROMATICO, PROBABILITA } from "../avventura/economia.ts";
import { ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, cartaCreatura, nomeTipo } from "../carte/carte.ts";
import { ID_FORME, ID_RISVEGLIATE, RISVEGLIATE, formeDellaLinea, idRisveglio } from "../carte/forme.ts";
import { FORME_SPARITE, ID_FORME_SPARITE, percheSparita } from "../carte/forme-sparite.ts";
import { ID_DI_PRIMA, idDiPrima } from "../carte/id-di-prima.ts";
import type { Ruolo } from "../carte/modello.ts";
import { FILE_NOMI, NOME_LUNGO, righeDeiGruppi, righeMancanti, type GruppoNomi, type ProblemaNome } from "./nomi.ts";
import { FILE_VALORI, leggibile, type EsitoValori } from "./valori.ts";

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

/**
 * Analizza i file trovati in `asset/` (percorsi relativi, con «/»). `nomeDi` dà i nomi scritti in
 * `nomi.txt`: con loro vale anche il file col nome della creatura (`nomiDeiFile`), come nel gioco.
 * Senza, solo l'id: è quello che vedono i test, dove i nomi non si leggono.
 */
export function analizza(percorsi: string[], nomeDi: (id: string) => string | undefined = () => undefined): Esito {
  const voci = catalogo();
  const perId = new Map(voci.map((a) => [a.id, a]));
  const nomiFile = nomiDeiFile(voci, nomeDi);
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
      // Una forma sparita in una cartella che voleva dire carte/ («carta/», «Carte/»): spostarla
      // lì la farebbe solo segnalare di nuovo al giro dopo, con il perché vero. Lo si dice subito,
      // e niente `prova`.
      const sparita = vicina === "carte" ? percheSparita(base.toLowerCase()) : null;
      // E una forma che ha tenuto l'id di prima riceve subito il nome giusto, come nell'Officina
      // (`diagnosi`): con `carte/<lo stesso nome>` andava spostata e poi rinominata al giro dopo, e
      // i due controlli dicevano due cose diverse sullo stesso file.
      const prima = vicina === "carte" ? idDiPrima(base.toLowerCase()) : null;
      if (prima && perId.has(`carte/${prima}`)) {
        problemi.push({
          percorso,
          perche: `la cartella «${parti[0]}» non esiste, e questa forma ha tenuto il nome di prima: il file si chiama «${prima}»`,
          // Senza estensione il controllo delle cartelle viene prima di quello che la chiede.
          prova: `carte/${prima}${estensione ? `.${estensione.toLowerCase()}` : ""}`,
        });
        continue;
      }
      problemi.push({
        percorso,
        perche: sparita ? `la cartella «${parti[0]}» non esiste, ma spostarlo in carte/ non serve: ${sparita}` : `la cartella «${parti[0]}» non esiste`,
        prova: vicina && !sparita ? `${vicina}/${nomeFile}` : undefined,
      });
      continue;
    }
    if (!estensione) {
      problemi.push({ percorso, perche: "manca l'estensione (.png, .mp3…)" });
      continue;
    }
    const trovato = idDaPercorso(percorso);
    const id = trovato ? trovato.id : `${parti[0]}/${base}`;
    const esatto = perId.get(id) ?? perId.get(id.toLowerCase());
    const a = esatto ?? nomiFile.voce(id);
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
      // Una forma sparita con la fase 2 (`carte/forme-sparite.ts`): si dice perché, e NIENTE
      // `prova`. Il più vicino c'è quasi sempre (`cenerino-aggro-2` → `cenerino-aggro-1`), ma è
      // un'altra forma: rinominare il file vorrebbe dire dare il disegno di una a un'altra.
      const sparita = parti[0] === "carte" ? percheSparita(base.toLowerCase()) : null;
      if (sparita) {
        problemi.push({ percorso, perche: sparita });
        continue;
      }
      // Fra i più vicini anche i nomi delle creature («carte/Nerys» → «carte/Neris»), e il nome
      // proposto è quello col nome se la voce ce l'ha: è il caso di un nome cambiato in
      // `nomi.txt` con i file rimasti al nome vecchio.
      const fraGliId = ids.filter((x) => x.startsWith(`${parti[0]}/`));
      const vicino = piuVicino(chiaveFile(id), [...fraGliId, ...nomiFile.colNome.map(chiaveFile)]);
      const voceVicina = vicino ? nomiFile.voce(vicino) : undefined;
      problemi.push({
        percorso,
        perche: "il nome non corrisponde a nessuna voce",
        prova: voceVicina ? `${nomiFile.nome(voceVicina)}.${estensione.toLowerCase()}` : undefined,
      });
      continue;
    }
    if (esatto && (a.id !== id || estensione !== estensione.toLowerCase())) {
      // Vite e il server di sviluppo distinguono maiuscole e minuscole anche su Windows. Col nome
      // della creatura il nome no (si confronta senza maiuscole né accenti), l'estensione sì: è
      // quella che Vite cerca per trovare i file.
      problemi.push({ percorso, perche: "nome ed estensione vanno in minuscolo", prova: `${a.id}.${estensione.toLowerCase()}` });
      continue;
    }
    if (!esatto && estensione !== estensione.toLowerCase()) {
      problemi.push({ percorso, perche: "l'estensione va in minuscolo", prova: `${parti[0]}/${base}.${estensione.toLowerCase()}` });
      continue;
    }
    const rango = PRECEDENZA[a.formato].indexOf(estensione);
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

/**
 * Il nome da dare al file di una voce non ancora sostituita (con l'estensione più comoda): col nome
 * della creatura se `nomiFile` lo conosce (`nomiDeiFile`), se no l'id.
 */
export function nomeSuggerito(a: Asset, nomiFile?: NomiDeiFile): string {
  return `${nomiFile ? nomiFile.nome(a) : a.id}.${ESTENSIONI[a.formato][0]}`;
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
  /** Le righe di forme che non ci sono più (vedi `NomiLetti.sparite`). */
  sparite?: ReadonlySet<string>;
}

/**
 * Il ruolo di una base con le parole del brief del gameplay nuovo (§4.1) e della direzione
 * artistica: chi disegna pensa «umanoide, spirito, bestia», non «due evoluzioni».
 */
const CHI_E: Record<Ruolo, string> = {
  "due-evoluzioni": "umanoide",
  "una-evoluzione": "spirito",
  "solo-base": "bestia",
};

/**
 * La sezione «Le forme che restano e quelle che spariscono» del LEGGIMI (brief del gameplay
 * nuovo, §10.4): base per base, quello che si disegna, e poi quello che NON si disegna più. La
 * seconda lista è il motivo per cui c'è la sezione: senza, chi aveva in mente le 108 forme di
 * prima (o una lista vecchia, o i prompt) poteva disegnare per giorni una forma che il gioco non
 * mostra. I numeri si contano dai dati, come le forme col nome di prima.
 */
function formeCheRestano(): string[] {
  const basi = ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria);
  const prima = ID_FORME.length + ID_FORME_SPARITE.length;
  const codice = (ids: readonly string[]) => ids.map((id) => `\`${id}\``).join(", ");
  const conNome = ID_FORME_SPARITE.filter((id) => Object.values(ID_DI_PRIMA).includes(id));
  const r = [
    "## Le forme che restano e quelle che spariscono",
    "",
    "Dall'08/12/2026 ogni base cresce secondo il suo **ruolo**: l'umanoide ha 3 vie con 2 fasi",
    "(6 forme), lo spirito le 3 fasi 1, la bestia nessuna via ma la sua **forma risvegliata**, che",
    `è lei con più PV, più danno e un'abilità. Le forme evolute sono passate da ${prima} a ${ID_FORME.length}, più`,
    `${ID_RISVEGLIATE.length} risvegliate: oltre alle ${ID_CARTE.length} carte, da disegnare ci sono ${ID_FORME.length + ID_RISVEGLIATE.length} forme.`,
    "",
    `### Restano: ${ID_FORME.length} forme e ${ID_RISVEGLIATE.length} risvegliate`,
    "",
  ];
  for (const id of basi) {
    const c = cartaCreatura(id);
    const risveglio = RISVEGLIATE[idRisveglio(id)] ? [idRisveglio(id)] : [];
    r.push(`- \`${id}\` (${nomeTipo(c.tipo)}, ${c.ruolo ? CHI_E[c.ruolo] : "—"}): ${codice([...formeDellaLinea(id), ...risveglio])}`);
  }
  r.push(
    "",
    `### Non ci sono più: ${ID_FORME_SPARITE.length} forme`,
    "",
    "Queste **non disegnarle**: il gioco non le usa. Sono tutte le forme con una via delle bestie e",
    "le fasi 2 degli spiriti. Se ne hai già un file in `asset/carte/`, resta tuo, ma il gioco non lo",
    "usa, e `npm run asset` te lo segnala più giù, in «Da sistemare» sotto «A che punto sei», senza",
    "proporti un altro nome: non ce n'è uno giusto.",
    "",
    // «col nome di prima» come le 13 della sezione dei nomi: «che hanno un nome» si leggeva come
    // «a cui hai dato un nome in nomi.txt», e due di loro un tuo nome non ce l'hanno (§4.5).
    `Le ${conNome.length} col nome di prima (${codice(conNome)}) sono ancora creature della`,
    "Spedizione: le loro righe in `nomi.txt` restano buone, anche se il disegno non lo usa nessuno.",
    "",
  );
  for (const [linea, ids] of Object.entries(FORME_SPARITE)) r.push(`- di \`${linea}\`: ${codice(ids)}`);
  r.push("");
  return r;
}

/**
 * La sezione «Da ridisegnare» del LEGGIMI: i tuoi disegni salvati prima dell'ultimo cambio dei
 * numeri della loro carta (`EsitoValori.daRidisegnare`, lo stesso elenco di `VALORI.md`). Prima la
 * stampava solo la console di `npm run asset`: chi apriva il LEGGIMI per sapere cosa fare non la
 * trovava.
 *
 * Vuota non vuol dire sempre la stessa cosa, e la frase lo dice: se nella cartella non c'è nessuna
 * carta disegnata (è il caso del LEGGIMI che sta in git, rigenerato in una copia senza i tuoi
 * file), l'elenco non ha guardato niente, e lo si dice invece di promettere che è tutto a posto.
 * Senza elenco (`undefined`) le date non le ha confrontate nessuno: «Nessuno» lì sarebbe una
 * promessa falsa anche con dei disegni nella cartella, quindi si dice che non è controllato.
 */
function daRidisegnare(esito: Esito, elenco: EsitoValori["daRidisegnare"] | undefined): string[] {
  const r = [
    elenco ? `## Da ridisegnare: ${elenco.length}` : "## Da ridisegnare: non controllato",
    "",
    "I numeri sulle carte cambiano quando il gioco si tara, e un disegno salvato prima del cambio ha",
    "quelli vecchi. Dall'08/12/2026 è cambiato quasi tutto: l'attacco non ha più un costo (va tolto",
    "da ogni creatura e da ogni forma), e i ruoli hanno cambiato PV e danni di molte basi e molte",
    `forme. Il giorno e l'ora dell'ultimo cambio di ogni voce stanno in \`asset/${FILE_VALORI}\`.`,
    "",
  ];
  if (!elenco) {
    r.push(
      "Non controllato: questo LEGGIMI è stato scritto senza confrontare le date dei disegni con",
      "quelle dei numeri, quindi non dice se è tutto a posto. Lo fa `npm run asset`: lancialo dove",
      "tieni i tuoi disegni, e qui compaiono quelli coi numeri vecchi, con le date.",
    );
  } else if (elenco.length) {
    for (const d of elenco) r.push(`- \`${d.file}\`: i valori sono cambiati il ${leggibile(d.valori)}, l'immagine è del ${leggibile(d.immagine)}.`);
  } else if ([...esito.usati.keys()].some((id) => id.startsWith("carte/"))) {
    r.push("Nessuno: ogni tuo disegno è stato salvato dopo l'ultimo cambio dei numeri della sua carta.");
  } else {
    r.push(
      "Nessuno, perché in questa cartella non c'è ancora una carta disegnata da te. L'elenco lo fa",
      "`npm run asset` guardando i file di `asset/carte/` della cartella in cui lo lanci: lancialo",
      "dove tieni i tuoi disegni, e qui compaiono quelli coi numeri vecchi, con le date.",
    );
  }
  r.push("");
  return r;
}

/**
 * Le righe di `nomi.txt` a gruppi, nell'ordine dell'album: ogni base seguita dalle sue forme (il
 * brief delle vie, §9, le vuole «raggruppate per creatura»: chi dà un nome a una creatura pensa
 * anche alle sue forme), poi le leggendarie e gli aiuti. Così il file nuovo e le righe da copiare
 * del LEGGIMI hanno la stessa forma. Le forme sono 6, 3 o nessuna, secondo il ruolo (brief del
 * gameplay nuovo, §4.2); la bestia, che di forme con una via non ne ha, è seguita dalla sua forma
 * risvegliata (§4.5: «ha la sua riga, e finché è vuota si chiama come la base»).
 */
export function gruppiDeiNomi(): GruppoNomi[] {
  const leggendarie = ID_CREATURE_CARTE.filter((id) => cartaCreatura(id).leggendaria);
  return [
    ...ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria).map((id) => {
      const risveglio = RISVEGLIATE[idRisveglio(id)] ? [idRisveglio(id)] : [];
      return {
        titolo: `${id} (${nomeTipo(cartaCreatura(id).tipo)}) e ${risveglio.length ? "la sua forma risvegliata" : "le sue forme"}`,
        ids: [id, ...formeDellaLinea(id), ...risveglio],
      };
    }),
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
 * perché chi le cancellasse toglierebbe il nome a una creatura che si gioca ancora. Le righe delle
 * altre forme sparite si nominano a parte anche loro, ma per dire che si possono cancellare.
 *
 * `ridisegnare`: i disegni coi numeri vecchi, da `testoValori` (vedi `daRidisegnare`). `[]` vuol
 * dire controllato e vuoto; senza, la sezione dice «non controllato», anche se la cartella ha dei
 * disegni: con un `[]` di ripiego avrebbe detto che erano tutti a posto senza averli guardati.
 */
export function leggimi(esito: Esito, nomi: StatoNomi = { scritti: new Map(), problemi: [] }, ridisegnare?: EsitoValori["daRidisegnare"]): string {
  const voci = catalogo();
  const conti = riepilogo(esito);
  const tuoi = conti.reduce((n, c) => n + c.tuoi, 0);
  const percento = (x: number) => `${(x * 100).toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`;
  const mancanti = righeMancanti(gruppiDeiNomi(), nomi.righe ?? new Set());
  const quanteMancano = mancanti.reduce((n, g) => n + g.ids.length, 0);
  const scritti = (ids: readonly string[]) => ids.filter((id) => nomi.scritti.has(id)).length;
  const tenuti = Object.values(ID_DI_PRIMA).filter((id) => ID_FORME.includes(id)).length;
  const soloSpedizione = [...(nomi.righe ?? [])].filter((id) => !ID_CARTE.includes(id) && !ID_FORME.includes(id) && !ID_RISVEGLIATE.includes(id));
  const nomiFile = nomiDeiFile(voci, (id) => nomi.scritti.get(id));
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
    "   anche dall'Archivio degli Assets.",
    `2. Scrivi sulla carta i numeri di \`asset/${FILE_VALORI}\` (costo, PV, attacco, debolezza…): sono quelli`,
    "   che il gioco usa davvero. Quando un numero cambia, quel file ti dice quali carte ridisegnare.",
    "3. Salvala in `asset/carte/` col nome che trovi in tabella, in fondo. Se la creatura ha un nome",
    "   in `nomi.txt`, il file si chiama così, seguito dalla coda del suo id: la base `<Nome>.png`, una",
    "   forma `<Nome>-control-1.png`, la risvegliata di una bestia `<Nome>-risveglio.png`. Maiuscole e",
    "   accenti non contano. Finché il nome non c'è si usa l'id (`favillo.png`), che vale sempre. Va",
    "   bene anche .webp o .jpg. La **cromatica**, solo per le creature, ha `-cromatico` in coda",
    "   (`<Nome>-cromatico.png`) ed è facoltativa: finché manca, la cromatica",
    "   è la carta normale coi suoi colori, col bordo arcobaleno e il velo olografico.",
    "",
    "Anche le **forme evolute** si disegnano così: ogni base ne ha 6, 3 o nessuna secondo il ruolo,",
    "e in tabella stanno subito dopo di lei (`asset/carte/fiammardo.png`,",
    "`asset/carte/favillo-control-1.png`). Una forma non",
    "ha costo né rarità: al loro posto, sulla carta, la via e la fase. Finché manca, si gioca con la",
    "provvisoria col segno della via. La sua cromatica è facoltativa: se manca e la base è",
    "cromatica, la forma ha il suo disegno col bordo arcobaleno e il velo olografico.",
    "",
    "Una **bestia** non ha vie: ha la sua **forma risvegliata**, che si disegna allo stesso modo",
    "(`asset/carte/tizzone-risveglio.png`) e in tabella sta subito dopo la bestia. È la bestia con",
    "più PV e più danno: stesso tipo, stessa debolezza e resistenza, stesso attacco, e in più",
    "un'abilità, che sulla carta va in una riga sotto l'attacco. Niente costo né rarità (una forma",
    "non si evoca): al loro posto il segno del Risveglio, l'occhio che si apre. Finché il disegno",
    "manca, il gioco mette quello della bestia dentro la carta provvisoria della risvegliata, coi",
    "numeri giusti e la cornice ambra del Risveglio; quando c'è, usa il tuo, intero, e sul campo ne",
    "ritaglia l'illustrazione. La cromatica (`tizzone-risveglio-cromatico.png`) è facoltativa.",
    "",
    "Nel duello il gioco aggiunge alla tua immagine solo i danni, le condizioni e la luce sulle",
    "carte che puoi pagare, fuori dal margine di sicurezza. Sul campo,",
    "dove lo spazio è poco, si vede la zona dell'illustrazione suggerita dalle guide.",
    "",
    ...formeCheRestano(),
    "## I nomi: `asset/nomi.txt`",
    "",
    "Una riga per carta e una per forma, evoluta o risvegliata, che partono vuote: `favillo =`,",
    "`favillo-control-1 =`. Scrivi il nome **dopo** l'uguale e salva: il gioco lo usa nei messaggi",
    "del duello, nell'album e nei mazzi, quindi conviene che sia quello scritto sulla carta. Finché",
    "una riga è vuota il gioco usa l'identificativo; una forma con l'id nuovo (`favillo-control-1`),",
    "accanto al segno della via, mostra invece il nome della sua base, perché via e fase le dice il",
    "segno. Quello **prima** dell'uguale non si tocca: è il nome interno, quello che c'è nei",
    `salvataggi. Meglio nomi fino a ${NOME_LUNGO} lettere.`,
    "",
    "Il nome della base dà il nome anche ai **file** dei disegni (vedi «Le carte»). Se lo cambi,",
    "rinomina anche i suoi file: col nome vecchio il gioco non li trova più, e `npm run asset` ti",
    "propone quello nuovo.",
    "",
    `Le ${tenuti} forme che hanno tenuto il nome di prima (\`fiammardo\`, \`macigno\`…) si scrivono con`,
    "quello. Se scrivi `ciottolo-aggro-1 =`, la riga vale lo stesso per `macigno` e qui sotto te",
    "lo ricordo; se ci sono tutte e due e dicono nomi diversi, vale quella con l'id vero.",
    "",
    "La riga di una forma risvegliata (`tizzone-risveglio =`) può restare vuota: finché lo è, la",
    "risvegliata si chiama come la sua bestia. Se vuoi darle un nome suo, scrivilo lì.",
    "",
    `Nomi scritti: **${scritti(ID_CARTE)}** su ${ID_CARTE.length} carte, **${scritti(ID_FORME)}** su ${ID_FORME.length} forme evolute e **${scritti(ID_RISVEGLIATE)}** su ${ID_RISVEGLIATE.length} forme risvegliate.`,
    "",
  );
  if (soloSpedizione.length) {
    r.push(
      "Queste righe vanno bene così, anche se non sono più carte dell'avventura: sono creature della",
      `Spedizione, che prende il nome da qui. Lasciale come sono: ${soloSpedizione.map((id) => `\`${id}\``).join(", ")}.`,
      "",
    );
  }
  const sparite = [...(nomi.sparite ?? [])];
  if (sparite.length) {
    r.push(
      "Queste righe sono di forme che non ci sono più (vedi «Le forme che restano e quelle che",
      "spariscono»): il gioco non le usa e il nome scritto lì non va a nessuno. Puoi cancellarle, o",
      `lasciarle: non danno fastidio. ${sparite.map((id) => `\`${id}\``).join(", ")}.`,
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
    "Per **provare** un file prima di copiarlo: nel gioco avviato con `npm run dev`, entra nella",
    "Modalità Sviluppatore dal titolo e dal suo pannello apri l'**Archivio degli Assets** (dal",
    "12/12/2026 non è più una voce del menu iniziale), scegli la voce e «Prova un file». Vale",
    "finché non chiudi la pagina. Dall'Archivio",
    "puoi anche **scaricare il modello** di una voce (la carta vuota, un ritratto, una mappa) e",
    "ridisegnarci sopra.",
    "",
    "### Le regole dei nomi",
    "",
    "- Col nome della creatura maiuscole e accenti non contano (`Varkhan.png` è il file di Varkhân).",
    "  Con l'id, nome ed estensione **in minuscolo**, esattamente come in tabella (`favillo.png`,",
    "  non `Favillo.PNG`). L'estensione va sempre in minuscolo.",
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

  // Dopo «Da sistemare», che è un sottotitolo di «A che punto sei»: messo prima, ci sarebbe finito
  // sotto, come se i file col nome sbagliato fossero disegni da rifare.
  r.push(...daRidisegnare(esito, ridisegnare));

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
      const file = `\`${usato ?? nomeSuggerito(a, nomiFile)}\``;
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
