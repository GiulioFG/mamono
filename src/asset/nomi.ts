import { ID_FORME_SPARITE } from "../carte/forme-sparite.ts";
import { ID_DI_PRIMA } from "../carte/id-di-prima.ts";
import { piuVicino } from "./vicino.ts";

const SPARITE = new Set(ID_FORME_SPARITE);

/**
 * I NOMI DELLE CARTE scelti da te: il file `asset/nomi.txt`, una riga per carta e una per forma
 * evoluta (brief delle vie, §9) o risvegliata (brief del gameplay nuovo, §4.5).
 *
 *     favillo = Brucio
 *     favillo-control-1 = Brucione
 *
 * Prima dell'uguale l'id, che non cambia mai (è anche il nome del file dell'immagine,
 * `asset/carte/favillo.png`, e quello che c'è nei salvataggi); dopo, il nome che si vede nel gioco.
 * Il file PARTE VUOTO (`favillo =`): finché una riga è vuota, l'avventura usa l'id, e la Spedizione
 * il nome del codice. Le righe vuote e quelle che cominciano con `#` non contano.
 *
 * Il file lo crea `npm run asset` la prima volta e poi non lo riscrive MAI: è tuo. Quando il gioco
 * ha carte o forme che il file non elenca (le 87 forme nuove delle vie, i 9 aiuti nuovi, le 6
 * risvegliate), le righe che mancano le elenca `LEGGIMI.md`, pronte da copiare (`righeMancanti`).
 *
 * Un file di testo e non un JSON di proposito: lo modifica chi non programma, e un JSON si rompe
 * per una virgola o una virgoletta (e allora non vale più niente). Qui una riga sbagliata si
 * ignora da sola e le altre restano buone.
 *
 * Puro: riceve il testo e restituisce i nomi. Il file lo leggono `dati/nomi-tuoi.ts` (nel
 * gioco, attraverso Vite) e `scripts/asset.ts` (che lo crea e lo controlla).
 */

export const FILE_NOMI = "nomi.txt";

/** Oltre queste lettere il nome, sulle carte piccole (mano e panchina), si vede tagliato. */
export const NOME_LUNGO = 12;

/** I segni che un nome non può contenere (vedi `leggiNomi`). L'apostrofo invece va bene. */
export const VIETATI = /[<>"&{}]/g;

export interface ProblemaNome {
  /** Numero della riga, da 1. */
  riga: number;
  perche: string;
}

export interface NomiLetti {
  /** id → nome scelto (solo le righe valide; può essere uguale al nome del codice). */
  nomi: Map<string, string>;
  /**
   * Gli id che hanno una riga nel file, col nome o vuota (`favillo =`), anche se il nome è da
   * sistemare: chi ha già la riga la completa lì, e non deve vedersela fra quelle da aggiungere.
   */
  righe: Set<string>;
  /**
   * Le righe di forme che non ci sono più (`carte/forme-sparite.ts`), per id: non sono errori da
   * correggere né righe da tenere, e non ricevono suggerimenti (vedi `leggiNomi`). Il nome scritto
   * lì non vale per nessuno. Solo col controllo (`ids`): il gioco legge e basta.
   */
  sparite: Set<string>;
  problemi: ProblemaNome[];
}

/** Un gruppo di righe di `nomi.txt`: il titolo (in un commento) e gli id, uno per riga. */
export interface GruppoNomi {
  titolo: string;
  ids: readonly string[];
}

/**
 * Legge il testo di `nomi.txt`. Con `ids` (le carte che esistono) controlla anche gli id
 * sbagliati e due carte che finirebbero per chiamarsi allo stesso modo; senza, legge e basta (lo
 * fa il gioco, che il controllo lo lascia a `npm run asset`). Nei `nomi` ci sono solo le righe
 * col nome scritto: quelle vuote sono il punto di partenza, non un errore.
 *
 * `spedizione` sono gli id delle creature della Spedizione (`dati/creature.ts`), che prende i nomi
 * dallo stesso file. Una riga con uno di quegli id è buona anche se non è una carta: senza, le 8
 * evolute di prima che l'avventura ha perso con la fase 2 del brief del gameplay nuovo (§4.5) e la
 * Spedizione no (tizzonante, grevone…) risultavano «da sistemare», con un «forse «grevo»?» che
 * avrebbe dato il nome di Grevone alla base, nella Spedizione e nell'avventura.
 *
 * Una delle forme che hanno tenuto l'id di prima, scritta a schema (`ciottolo-aggro-1 = Nome`),
 * vale per l'id vero (`macigno`), nel gioco come nel controllo, con un avviso che lo dice: chi
 * scrive le righe delle forme le costruisce dalla regola, e prima la riga spariva in silenzio. Se
 * ci sono tutte e due le righe e dicono nomi diversi, vince quella con l'id vero, dovunque stia:
 * è l'id che resta (nei salvataggi, nel nome del file), l'altra è una comodità.
 *
 * Dalla fase 2 del brief del gameplay nuovo (§4.5) 8 di quelle 21 forme non sono più carte. La loro
 * riga a schema (`tizzone-aggro-1`) vale per l'id vero se la Spedizione lo ha ancora, come già fa il
 * gioco, che legge senza `ids`, e senza avviso: il LEGGIMI elenca a parte le righe che valgono solo
 * per la Spedizione, e non sono da sistemare. Se l'id vero non c'è da nessuna parte, la riga resta
 * un id sconosciuto.
 *
 * Le altre forme sparite con la fase 2 (`tizzone-control-1`…, 46 senza un nome e senza la
 * Spedizione) hanno righe in `nomi.txt` se chi gioca aveva copiato quelle che il LEGGIMI gli
 * preparava. Fino al 10/12/2026 erano «né una carta né una forma: forse «cenerino-aggro-1»?», un
 * consiglio che dava il nome di una forma a un'altra. Ora vanno in `sparite`: niente problema,
 * niente suggerimento, e il LEGGIMI dice che si possono cancellare. Solo l'id scritto per intero:
 * la riga a schema di una delle otto col nome (`tizzone-aggro-1`) va alla Spedizione come sopra.
 *
 * Una forma risvegliata (`<base>-risveglio`) col nome della sua base non è un doppione: finché la
 * sua riga è vuota si chiama proprio così (`carte/forme.ts`), e scriverlo è la stessa scelta.
 * Con `lineaDi` (id → la base della sua linea) lo stesso vale per tutte le forme di una creatura:
 * Giulio chiama Cinerio la base e ogni sua forma, perché è sempre lui, e la via la dice il segno
 * sulla carta. Senza `lineaDi` (il gioco, che i nomi li legge prima delle carte) questo controllo
 * non c'è comunque: lo fa `npm run asset`, che le forme le conosce.
 */
export function leggiNomi(testo: string, ids?: readonly string[], spedizione: readonly string[] = [], lineaDi?: (id: string) => string): NomiLetti {
  const nomi = new Map<string, string>();
  const righe = new Set<string>();
  const sparite = new Set<string>();
  const rigaDi = new Map<string, number>();
  // Gli id il cui nome viene da una riga scritta a schema (vedi sopra): una riga con l'id vero li scavalca.
  const daSchema = new Set<string>();
  const problemi: ProblemaNome[] = [];
  const esistono = ids ? new Set(ids) : null;
  const diSpedizione = new Set(spedizione);
  const buono = (id: string) => !esistono || esistono.has(id) || diSpedizione.has(id);
  testo
    .replace(/^﻿/, "")
    .split(/\r?\n/)
    .forEach((grezza, k) => {
      const riga = k + 1;
      const r = grezza.trim();
      if (!r || r.startsWith("#")) return;
      const uguale = r.indexOf("=");
      if (uguale < 0) {
        problemi.push({ riga, perche: `manca «=»: si scrive «id = Nome», per esempio «favillo = Brucio»` });
        return;
      }
      const scritto = r.slice(0, uguale).trim().toLowerCase();
      const schema = Object.hasOwn(ID_DI_PRIMA, scritto) && buono(ID_DI_PRIMA[scritto]);
      const id = schema ? ID_DI_PRIMA[scritto] : scritto;
      const nome = r.slice(uguale + 1).trim();
      if (!buono(id) && SPARITE.has(id)) {
        sparite.add(id);
        return;
      }
      if (!buono(id)) {
        const forse = piuVicino(id, ids!);
        problemi.push({ riga, perche: `«${id}» non è né una carta né una forma${forse ? `: forse «${forse}»?` : ""} (la parte prima di «=» non si cambia)` });
        return;
      }
      righe.add(id);
      if (schema && (!esistono || esistono.has(id))) {
        problemi.push({ riga, perche: `«${scritto}» va bene, ma questa forma ha tenuto il nome di prima: l'id vero è «${id}», e il nome vale per lei` });
      }
      if (!nome) return;
      // I nomi finiscono dentro l'HTML (titoli, `aria-label="…"`) e nelle battute, dove `{nome}`
      // diventa il nome di chi gioca: questi segni romperebbero la pagina o la frase.
      const vietati = [...new Set(nome.match(VIETATI) ?? [])];
      if (vietati.length) {
        problemi.push({ riga, perche: `«${nome}» contiene ${vietati.map((c) => `«${c}»`).join(" ")}, che nei nomi non si possono usare: resta «${id}»` });
        return;
      }
      const prima = nomi.get(id);
      if (prima !== undefined && schema && !daSchema.has(id)) {
        // Una riga a schema dopo quella con l'id vero: non conta.
        if (prima !== nome) problemi.push({ riga, perche: `«${id}» ha già il nome «${prima}» alla riga ${rigaDi.get(id)}: vale quello, perché è scritto con l'id vero` });
        return;
      }
      if (prima !== undefined && !schema && daSchema.has(id)) {
        if (prima !== nome) problemi.push({ riga, perche: `alla riga ${rigaDi.get(id)} la stessa forma, scritta a schema, si chiama «${prima}»: vale questa, perché è scritta con l'id vero` });
      } else if (prima !== undefined) problemi.push({ riga, perche: `«${scritto}» compare anche alla riga ${rigaDi.get(id)}: vale questa` });
      if (schema) daSchema.add(id);
      else daSchema.delete(id);
      if (nome.length > NOME_LUNGO) {
        problemi.push({ riga, perche: `«${nome}» ha ${nome.length} lettere: sulle carte piccole si vedrà tagliato (meglio fino a ${NOME_LUNGO})` });
      }
      nomi.set(id, nome);
      rigaDi.set(id, riga);
    });

  // Due carte con lo stesso nome (contando l'id di quelle senza): nel duello non si capirebbe più chi è chi.
  if (ids) {
    const chi = new Map<string, string>();
    for (const id of ids) {
      const nome = (nomi.get(id) ?? id).toLowerCase();
      const altro = chi.get(nome);
      // L'id della risvegliata lo costruisce `idRisveglio` in `carte/forme.ts`, che da qui non si
      // importa (le carte importano i nomi): la regola è la stessa, `<base>-risveglio`.
      if (altro !== undefined && id === `${altro}-risveglio`) continue;
      if (altro !== undefined && lineaDi && lineaDi(id) === lineaDi(altro)) continue;
      if (altro !== undefined) {
        const qui = rigaDi.get(id) ?? rigaDi.get(altro) ?? 0;
        problemi.push({ riga: qui, perche: `«${altro}» e «${id}» si chiamerebbero tutti e due «${nomi.get(id) ?? id}»` });
      } else chi.set(nome, id);
    }
  }
  problemi.sort((a, b) => a.riga - b.riga);
  return { nomi, righe, sparite, problemi };
}

/**
 * I gruppi come righe di `nomi.txt`: il titolo in un commento, poi una riga vuota per id. Ogni
 * gruppo comincia con una riga bianca, così nel file si vedono staccati.
 */
export function righeDeiGruppi(gruppi: readonly GruppoNomi[]): string[] {
  const r: string[] = [];
  for (const g of gruppi) {
    r.push("", `# ── ${g.titolo} ──`);
    for (const id of g.ids) r.push(`${id} =`);
  }
  return r;
}

/**
 * Le righe che mancano in `nomi.txt`, negli stessi gruppi del file nuovo: solo gli id senza
 * NESSUNA riga (vedi `NomiLetti.righe`). Un nome già scritto, o una riga lasciata vuota, non si
 * ripropone. I gruppi rimasti senza righe spariscono.
 */
export function righeMancanti(gruppi: readonly GruppoNomi[], righe: ReadonlySet<string>): GruppoNomi[] {
  return gruppi.map((g) => ({ titolo: g.titolo, ids: g.ids.filter((id) => !righe.has(id)) })).filter((g) => g.ids.length > 0);
}

/** Il file come lo crea `npm run asset` la prima volta: una riga vuota per carta e per forma, a gruppi. */
export function modelloNomi(gruppi: readonly GruppoNomi[]): string {
  const r = [
    "# I NOMI DELLE CARTE E DELLE FORME",
    "#",
    "# Scrivi il nome DOPO l'uguale e salva: il gioco lo usa nei messaggi del duello, nell'album e",
    "# nei mazzi. Conviene che sia lo stesso che hai scritto sulla carta. Con «npm run dev» acceso la",
    "# pagina si ricarica da sola. Finché una riga resta vuota, il gioco usa l'identificativo.",
    "#",
    "# Quello PRIMA dell'uguale non si tocca: è il nome interno, quello dei salvataggi. Il disegno",
    "# in asset/carte/ può chiamarsi così (favillo.png) o col nome che scrivi qui (Cinerio.png,",
    "# Cinerio-control-1.png): se cambi un nome, rinomina anche i suoi file.",
    "#",
    "# Ogni creatura è seguita dalle sue forme evolute: favillo-control-1 è la fase 1 della via",
    "# Control di favillo. Le evolute di prima (fiammardo…) hanno tenuto il loro nome. Una bestia",
    "# è seguita dalla sua forma risvegliata (tizzone-risveglio): finché la riga è vuota, si chiama",
    "# come la sua base.",
    "#",
    `# Meglio nomi fino a ${NOME_LUNGO} lettere: più lunghi, sulle carte piccole si vedono tagliati.`,
    "# Lettere, spazi e apostrofi vanno bene; < > \" & { } no.",
    "# Le righe che cominciano con # non contano. «npm run asset» controlla che sia tutto a posto.",
    "# Questo file è tuo: il gioco non lo riscrive. Se un giorno arrivano carte o forme nuove,",
    "# le righe da aggiungere qui le trovi in asset/LEGGIMI.md, pronte da copiare.",
  ];
  r.push(...righeDeiGruppi(gruppi));
  return r.join("\n") + "\n";
}
