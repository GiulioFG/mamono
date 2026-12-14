import { carta, nomeAbilita, scrittaDanno, testoAbilita } from "../carte/carte.ts";
import { eRisvegliata, forma, NOMI_VIA } from "../carte/forme.ts";
import {
  BRANCO,
  COLPO_MINIMO,
  COSTO_EVOCARE,
  COSTO_EVOLUZIONE,
  COSTO_LEGGENDARIA,
  COSTO_RISVEGLIO,
  DANNO_VELENO,
  MANA_PRIMO_TURNO_SECONDO,
  PESO,
  RISVEGLIO,
  RISVEGLIO_DAL_TURNO,
  TETTO_BRANCO,
  TETTO_RIDUZIONI,
  TRAMONTO_DAL_GIRO,
  TRAMONTO_PER_GIRO,
  TURNO_ANNUNCIO_EVENTO,
  TURNO_ARRIVO_EVENTO,
} from "../carte/numeri.ts";
import {
  COSTO_RITIRATA,
  EVENTI,
  MANA_MASSIMO,
  MANA_RETE,
  POSTI_PANCHINA,
  PANCHINA_GRATIS,
  PREMI,
  SCONTO_RESISTENZA,
  costoRitirata,
  giroDi,
  nomeEvento,
  possibili,
  prendi,
  pvMassimi,
  pvRimasti,
  testoEvento,
  type Azione,
  type Lato,
  type Posto,
  type StatoDuello,
} from "../duello/regole.ts";
import { esc } from "./app.ts";
import {
  aspettoDelLato,
  cartaDisegnata,
  coloreCarta,
  htmlArte,
  htmlCarta,
  htmlCosaFannoLeVie,
  htmlMana,
  htmlRegole,
  htmlSegnoRisveglio,
  htmlSegnoVia,
  htmlTesseraForma,
  nomeInTesta,
  type OpzioniCarta,
  type OpzioniRegole,
  type QualeAspetto,
  type SegniCarta,
} from "./carta-vista.ts";
import { elementoCreatura, htmlCondizione, htmlSegnoEvento, type Tavolo } from "./duello-campo.ts";
import {
  condizioni,
  debolezzaResistenza,
  difese,
  dove,
  notaArsura,
  opzioneEvolvi,
  opzioneRitirata,
  perCheNonEvolve,
  opzioniAttacco,
  scelteMano,
  scelteSuCreatura,
  segnoEvento,
  spiegaCondizione,
  spiegaEvento,
  type FormaEvolvi,
  type Mira,
  type SceltaBersaglio,
} from "./duello-vista.ts";
import { ascolta } from "./input.ts";
import { menu, type Voce as VoceMenu } from "./menu.ts";

/**
 * I FOGLI e i RIQUADRI che si aprono sopra al tavolo del duello: i menu delle carte (dal basso,
 * con l'anteprima della carta), i dettagli, gli scarti, il registro, la pausa e le conferme.
 *
 * Sta fuori da `duello.ts` perché non decide niente: legge lo stato attraverso `ContestoFogli` e
 * restituisce la scelta con `decidi`. Le voci dei menu vengono tutte da `duello-vista.ts`, che le
 * ricava da `possibili`: qui c'è solo come si mostrano.
 *
 * Due cose che il resto del duello deve sapere:
 * - mentre un RIQUADRO (`modale`) è aperto la riproduzione si ferma: `inPausa` è la promessa
 *   da aspettare. I FOGLI invece non fermano niente: si aprono solo quando tocca a te.
 * - `smonta()` chiude tutto e sblocca chi aspetta, anche a metà di una mossa dell'avversario.
 */

/** In che fase è la schermata del duello. */
export type Modo = "intro" | "preparazione" | "scelta" | "riproduzione" | "promozione" | "scarto" | "fine";

/** Quello che i fogli chiedono alla schermata del duello. */
export interface ContestoFogli {
  readonly t: Tavolo;
  /** Lo stato vero (le scelte si calcolano su questo). */
  stato(): StatoDuello;
  /** Lo stato che si vede (i dettagli mostrano questo: durante la riproduzione resta indietro). */
  vista(): StatoDuello;
  /** Se la voce dell'arrivo dell'evento è già stata mostrata: la vista può essere ancora al turno 4. */
  arrivoMostrato(): boolean;
  /**
   * L'elemento con la cornice del fuoco, ritrovato se un ridisegno l'ha sostituito (null se non
   * c'è). Chi chiude un riquadro aperto dal corpo della pagina rimette lì il fuoco del documento.
   */
  fuoco(): HTMLElement | null;
  modo(): Modo;
  /** La tua mossa: chiude il foglio e la passa al filo del duello. */
  decidi(az: Azione): void;
  arrenditi(): void;
  /**
   * Solo in modalità sviluppatore: finisce il duello con quel vincitore («Vinci subito» e «Perdi
   * subito» nella pausa). Senza, la pausa è quella di sempre.
   */
  decreta?(vincitore: 0 | 1): void;
  /** Solo nel duello della Scalata (vedi `ScalataNelDuello`): senza, i fogli sono quelli dell'avventura. */
  readonly scalata?: ScalataNelDuello;
}

/**
 * Quello che i fogli sanno della run della Scalata: i segni delle tue carte, i ninnoli da poter
 * rileggere durante il duello, e le due uscite della pausa al posto della resa (nella Scalata
 * arrendersi è perdere la run: si dice col suo nome, «Abbandona la run», e si dice cosa si prende).
 */
export interface ScalataNelDuello {
  segni(id: string): SegniCarta | undefined;
  /** Una riga che spiega i segni di una tua carta, sotto la carta in grande ("" se non ne ha). */
  spiegaSegni(id: string): string;
  ninnoli: ReadonlyArray<{ nome: string; testo: string }>;
  /** La Quota della run e le sue regole in più, sotto i ninnoli; assente alla Quota 0. */
  quota?: { numero: number; regole: readonly string[] };
  /** La frase della conferma dell'abbandono: cosa prendi, cosa perdi. */
  abbandono: string;
  /** La run è un tentativo della Scalata del giorno: l'abbandono si chiama «Lascia il tentativo». */
  delGiorno?: boolean;
  /** Esce dal duello: resta salvato com'è, e si riprende dalla Scalata. */
  esci(): void;
  abbandona(): void;
}

const REGOLE = `
  <h2>Regole in breve</h2>
  <ul class="du-regole">
    <li><b>Come si vince.</b> All'inizio ognuno mette da parte ${PREMI} carte del suo mazzo, coperte: sono i premi (i dorsi sotto il mana). Ogni creatura avversaria che va KO te ne fa prendere uno in mano: vince chi prende l'ultimo. Si vince anche lasciando l'avversario senza creature in campo o senza carte da pescare.</li>
    <li><b>Prima del duello.</b> Fra le basi in mano scegli l'attiva e ${PANCHINA_GRATIS === 1 ? "una creatura" : `fino a ${PANCHINA_GRATIS} creature`} per la panchina: è gratis e coperto, e le carte si girano insieme a quelle dell'avversario. Solo dopo si pescano le carte in più: una per chi gioca per secondo, e una per ogni volta che l'altro ha rimescolato la mano.</li>
    <li><b>Il mana.</b> Al tuo primo turno ne hai 1, poi uno in più a ogni turno, fino a ${MANA_MASSIMO}. Chi gioca per secondo, al suo primo turno, ne ha ${MANA_PRIMO_TURNO_SECONDO} invece di 1: una volta sola. Paga evocare, evolvere, gli aiuti e la ritirata; quello che non spendi si perde.</li>
    <li><b>Evocare.</b> Il costo, nell'angolo della carta, lo decide il ruolo della base: con 2 evoluzioni ${COSTO_EVOCARE["due-evoluzioni"]}, con 1 evoluzione ${COSTO_EVOCARE["una-evoluzione"]}, col Risveglio ${COSTO_EVOCARE["solo-base"]}. Una leggendaria costa ${COSTO_LEGGENDARIA}, e non si evolve né si risveglia.</li>
    <li><b>Il tuo turno.</b> Peschi una carta, poi nell'ordine che vuoi e finché hai mana: evochi basi in panchina (al massimo ${POSTI_PANCHINA}), evolvi, giochi aiuti, al massimo una ritirata. Il turno finisce quando attacchi o quando premi «Fine turno». Chi comincia non attacca nel suo primo turno.</li>
    <li><b>Evolvere.</b> Tocca una tua creatura in campo e scegli la forma. Con 2 evoluzioni ci sono tre vie (Aggro, Control, Utility) e due fasi ciascuna; con 1 evoluzione le tre vie e una fase sola. Dalla base alla fase 1 costa ${COSTO_EVOLUZIONE.fase1} mana, dalla fase 1 alla fase 2 ${COSTO_EVOLUZIONE.fase2}, dalla base dritta alla fase 2 ${COSTO_EVOLUZIONE.salto}. Si può anche appena entrata; i danni restano, le condizioni se ne vanno. Il mana della Rete non paga le evoluzioni; col Peso dell'avversario ognuna costa ${PESO} in più.</li>
    <li><b>Il Risveglio</b> (il segno dell'occhio che si apre). Le basi col Risveglio non hanno vie: da «Evolvi» si risvegliano, una volta sola, per ${COSTO_RISVEGLIO} mana, dal tuo ${RISVEGLIO_DAL_TURNO}° turno (il giro ${RISVEGLIO_DAL_TURNO}). Restano loro, con lo stesso attacco: +${RISVEGLIO.pv} PV, +${RISVEGLIO.danno} danni e un'abilità che vale finché sono in campo, anche in panchina. Quando un'abilità cambia qualcosa, chi la porta si accende d'ambra e la barra dei messaggi dice cosa ha fatto. Per Carica, Peso e Rete il Risveglio è un'evoluzione come le altre.</li>
    <li><b>Attacchi.</b> Gratis: uno per turno, con l'attiva, e chiude il turno. Sul punto debole i danni raddoppiano; resistenza (−${SCONTO_RESISTENZA}), Corazza e Scudo insieme non tolgono più di ${TETTO_RIDUZIONI}; un colpo fa sempre almeno ${COLPO_MINIMO}.</li>
    <li><b>Il Tramonto.</b> Dal giro ${TRAMONTO_DAL_GIRO} ogni attacco fa ${TRAMONTO_PER_GIRO} danni in più, e ${TRAMONTO_PER_GIRO} in più a ogni giro dopo. Il giro, e dal Tramonto il bonus, si leggono accanto alla barra dei messaggi.</li>
    <li><b>Gli eventi.</b> In ogni duello ne arriva uno, a sorte fra quattro, e vale per tutti e due. Si annuncia alla fine del giro ${giroDi(TURNO_ANNUNCIO_EVENTO)}, arriva alla fine del giro ${giroDi(TURNO_ARRIVO_EVENTO)} e da lì vale fino alla fine; dal giro ${TRAMONTO_DAL_GIRO} si somma al Tramonto. Dall'annuncio il suo segno sta accanto al giro, tratteggiato finché non arriva: toccalo e dice cosa fa. ${EVENTI.map((e) => `<i>${nomeEvento(e)}</i>: ${testoEvento(e)}.`).join(" ")}</li>
    <li><b>Ritirata.</b> Costa ${COSTO_RITIRATA} mana (gratis con la Burrasca) e scambia l'attiva con una della panchina.</li>
    <li><b>Il Branco.</b> Alcune forme Aggro hanno il Branco: il loro attacco fa ${BRANCO} danni in più per ogni altra tua creatura in campo dello stesso tipo, fino a ${TETTO_BRANCO}. Quando cambia il colpo, chi attacca e le compagne si accendono e la barra dei messaggi dice quanto ha aggiunto.</li>
    <li><b>KO.</b> Ogni KO fa prendere un premio all'avversario; chi ha perso la creatura sceglie una nuova attiva dalla panchina.</li>
    <li><b>Condizioni</b> (solo sull'attiva; tornare in panchina o evolvere le toglie; niente monete): <i>Veleno</i> ${DANNO_VELENO} danni a ogni fine turno · <i>Sonno</i> salta il suo prossimo turno (niente attacchi né ritirate), poi si sveglia e per un giro non si riaddormenta · <i>Confuso</i> il suo prossimo attacco fa metà danni.</li>
    <li><b>Aiuti.</b> Una cura sola per turno. La Rete dà ${MANA_RETE} mana, ma non per evolvere.</li>
  </ul>`;

/**
 * L'ordine in cui la Lente rimette le prime carte del mazzo (`Bersaglio.ordine`), se il bersaglio
 * è uno della Lente; undefined per tutti gli altri. Sono le permutazioni di `bersagliAiuto`:
 * `ordine[j] = k` vuol dire che al posto j va quella che adesso è la k-esima del mazzo.
 */
function ordineLente(b: SceltaBersaglio): number[] | undefined {
  return b.azione.a === "aiuto" ? b.azione.bersaglio?.ordine : undefined;
}

export class FogliDuello {
  /** Quanti titoli di riquadro hanno già preso un id (`modale`): uno nuovo a ogni riquadro, mai due uguali nella pagina. */
  private static titoli = 0;
  private chiudiFoglioAperto: (() => void) | null = null;
  /** Riquadri aperti adesso: la pausa dura finché ce n'è almeno uno. */
  private aperti = 0;
  private pausa: Promise<void> | null = null;
  private riprendi: (() => void) | null = null;
  private readonly pulizie: Array<() => void> = [];

  constructor(private readonly c: ContestoFogli) {}

  /** La promessa da aspettare prima di mostrare la prossima voce (null = nessun riquadro aperto). */
  get inPausa(): Promise<void> | null {
    return this.pausa;
  }

  smonta(): void {
    this.riprendi?.();
    this.chiudiFoglio();
    for (const f of this.pulizie.splice(0)) f();
  }

  /**
   * Chiude il foglio aperto, se c'è (lo chiamano anche la riproduzione e la fine, a vuoto). Se ce
   * n'era uno e il fuoco del documento è sul corpo della pagina, lo rimette sulla cornice: un tocco
   * sul velo, che non prende il fuoco, ce lo porta, e fino al ridisegno dopo un Tab ripartiva
   * dall'inizio della pagina e un lettore di schermo perdeva il punto (ricontrollo di 60eb536, F2).
   * A vuoto non lo fa: la riproduzione e la fine lo chiamano così e ridisegnano subito dopo, e il
   * ridisegno (`ripristinaFuoco`) fa già lo stesso.
   */
  chiudiFoglio(): void {
    const aperto = this.chiudiFoglioAperto !== null;
    this.chiudiFoglioAperto?.();
    this.chiudiFoglioAperto = null;
    this.mira(null);
    if (aperto && document.activeElement === document.body) this.c.fuoco()?.focus({ preventScroll: true });
  }

  /**
   * Una carta come la disegna `htmlCarta`, ma con la ritirata di ADESSO: con la Burrasca le carte
   * del duello dicono 0 (vedi `OpzioniCarta.ritirata`). Dalla vista, cioè quello che si vede: nel
   * tuo turno è lo stato vero. `lato` è di chi è la carta, perché nella Scalata la ritirata può
   * essere gratis per uno solo dei due; se non si sa, la tua (i fogli sono quasi sempre le tue carte).
   */
  private carta(id: string, o: OpzioniCarta = {}, lato: Lato = 0): string {
    return htmlCarta(id, { ritirata: costoRitirata(this.c.vista(), lato), segni: lato === 0 ? this.c.scalata?.segni(id) : undefined, ...o });
  }

  /**
   * Le regole di una carta (`htmlRegole`) se si vede col disegno, "" se è la provvisoria, che le
   * ha scritte sopra. Coi segni della Scalata e la ritirata di adesso, come `carta` qui sopra.
   */
  private regole(id: string, lato: Lato, aspetto: QualeAspetto, o: OpzioniRegole = {}): string {
    if (!cartaDisegnata(id, aspetto)) return "";
    return htmlRegole(id, { ritirata: costoRitirata(this.c.vista(), lato), segni: lato === 0 ? this.c.scalata?.segni(id) : undefined, ...o });
  }

  /** La riga coi segni della Scalata di una tua carta, sotto la carta in grande ("" altrimenti). */
  private rigaSegni(id: string, lato: Lato): string {
    const testo = lato === 0 ? this.c.scalata?.spiegaSegni(id) : "";
    return testo ? `<p class="du-dettaglio-scalata">${esc(testo)}</p>` : "";
  }

  /**
   * Un foglio dal basso con un'anteprima (una carta) e un menu. Il menu prende i tasti finché è
   * aperto; B, un tocco fuori o la voce «Chiudi» lo chiudono. `nota`: una riga sotto il titolo
   * (HTML già protetto), per quello che chi sceglie deve sapere prima delle voci. `regole`: quello
   * che fa la carta (`regole`), sotto la nota, quando la carta in anteprima è disegnata e non lo dice.
   */
  private apriFoglio(o: {
    titolo: string;
    nota?: string;
    regole?: string;
    anteprima?: string;
    voci: VoceMenu[];
    indietro: () => void;
    quandoScegli?: (i: number) => void;
    scelta?: number;
    classe?: string;
  }): void {
    this.chiudiFoglio();
    const box = document.createElement("div");
    box.className = `du-foglio-scena ${o.classe ?? ""}`;
    box.innerHTML = `<div class="du-velo"></div><div class="du-foglio riquadro" role="dialog" aria-label="${esc(o.titolo.replace(/<[^>]+>/g, ""))}">
        <h2 class="du-foglio-titolo">${o.titolo}</h2>${o.nota ? `<p class="du-foglio-nota">${o.nota}</p>` : ""}${o.regole ? `<div class="du-foglio-regole">${o.regole}</div>` : ""}
        <div class="du-foglio-corpo">${o.anteprima !== undefined ? `<div class="du-foglio-anteprima">${o.anteprima}</div>` : ""}<div class="du-foglio-menu"></div></div>
      </div>`;
    this.c.t.sopra.append(box);
    box.querySelector(".du-velo")!.addEventListener("click", () => o.indietro());
    const chiudiMenu = menu(box.querySelector<HTMLElement>(".du-foglio-menu")!, o.voci, { indietro: o.indietro, quandoScegli: o.quandoScegli, scelta: o.scelta });
    this.chiudiFoglioAperto = () => {
      chiudiMenu();
      box.remove();
    };
  }

  /** Cambia la carta in anteprima nel foglio aperto (`lato`: di chi è, per l'aspetto). */
  private anteprima(id: string, lato?: Lato): void {
    const box = this.c.t.sopra.querySelector(".du-foglio-anteprima");
    if (box && (box.firstElementChild as HTMLElement | null)?.dataset.carta !== id) box.innerHTML = this.carta(id, { aspetto: aspettoDelLato(lato) }, lato);
  }

  /** Illumina una creatura sul tavolo (quella di cui parla la voce scelta nel menu). */
  private mira(m: Mira | null | undefined): void {
    this.c.t.radice.querySelectorAll(".cr.mirino").forEach((el) => el.classList.remove("mirino"));
    if (m) elementoCreatura(this.c.t, m.lato, m.posto)?.classList.add("mirino");
  }

  /**
   * Una voce di menu con la miniatura della carta davanti al nome (`testo` va già protetto). `id`
   * può essere una forma (la panchina nella promozione e nella ritirata, i bersagli degli aiuti):
   * per questo il colore passa da `coloreCarta`, che le forme le conosce.
   */
  private conMini(id: string, testo: string): string {
    return `<span class="du-con-mini"><span class="du-mini" style="--tipo:${coloreCarta(id)}">${htmlArte(id)}</span><span>${testo}</span></span>`;
  }

  apriMenuMano(i: number): void {
    const g = this.c.stato().giocatori[0];
    const id = g.mano[i];
    if (id === undefined) return;
    const scelte = scelteMano(this.c.stato(), 0, i);
    const voci: VoceMenu[] = scelte.map((c) => ({
      testo: esc(c.testo),
      nota: c.nota ? esc(c.nota) : undefined,
      spenta: c.spenta,
      azione: () => {
        if (c.azione) this.c.decidi(c.azione);
        else if (c.bersagli) this.apriBersagliAiuto(id, c.bersagli, () => this.apriMenuMano(i));
      },
    }));
    voci.push({ testo: "Chiudi", azione: () => this.chiudiFoglio() });
    this.apriFoglio({
      titolo: esc(carta(id).nome),
      regole: this.regole(id, 0, undefined, { testa: false, piede: false }),
      anteprima: this.carta(id),
      voci,
      indietro: () => this.chiudiFoglio(),
      quandoScegli: (k) => this.mira(scelte[k]?.mira),
    });
  }

  /**
   * Dopo aver trascinato un aiuto sul tavolo: quale carta prendere. Indietro (anche B o un tocco
   * fuori) = la carta torna in mano, e `tornaIndietro` rimette il messaggio di prima.
   */
  scegliBersaglio(aiuto: string, bersagli: SceltaBersaglio[], tornaIndietro: () => void): void {
    this.apriBersagliAiuto(aiuto, bersagli, () => {
      this.chiudiFoglio();
      tornaIndietro();
    });
  }

  /** I bersagli dell'aiuto `id`, dal menu della mano o dal trascinamento: la Lente ha il foglio suo. */
  private apriBersagliAiuto(id: string, bersagli: SceltaBersaglio[], indietro: () => void): void {
    if (bersagli.length > 0 && bersagli.every((b) => ordineLente(b))) this.apriLente(id, bersagli, indietro);
    else this.apriBersagli(`${esc(carta(id).nome)}: su cosa?`, bersagli, indietro);
  }

  /**
   * Un elenco di scelte (bersagli di un aiuto o di un attacco). `titolo` va già protetto.
   * «Guarda il tavolo» chiude il foglio e lo lascia riaprire com'era (`guardaTavolo`): per il Seme,
   * che cerca una base nel mazzo, si sceglie meglio sapendo cosa c'è in campo, e il foglio lo copriva.
   */
  private apriBersagli(titolo: string, bersagli: SceltaBersaglio[], indietro: () => void): void {
    const voci: VoceMenu[] = bersagli.map((b) => ({
      testo: this.conMini(b.carta, esc(b.testo)),
      nota: b.nota ? esc(b.nota) : undefined,
      azione: () => this.c.decidi(b.azione),
    }));
    voci.push({ testo: "Guarda il tavolo", azione: () => this.guardaTavolo(() => this.apriBersagli(titolo, bersagli, indietro)) });
    voci.push({ testo: "Indietro", azione: indietro });
    this.apriFoglio({
      titolo,
      anteprima: this.carta(bersagli[0].carta, { aspetto: aspettoDelLato(bersagli[0].mira?.lato) }, bersagli[0].mira?.lato),
      voci,
      indietro,
      quandoScegli: (k) => {
        const b = bersagli[k];
        this.mira(b?.mira);
        if (b) this.anteprima(b.carta, b.mira?.lato);
      },
    });
  }

  /**
   * La LENTE (richiesta di Giulio del 12/12): le prime carte del mazzo scoperte una accanto
   * all'altra, ognuna con quello che fa, da numerare col clic nell'ordine in cui le vuoi pescare
   * (1 = la prossima). Toccarne una già numerata le toglie il numero e le altre scalano. Prima era
   * un elenco di tutti gli ordini possibili, per nome («Neris, poi Viren, poi Cinerio» e altre
   * cinque righe): per scegliere bisognava ricordarsi cosa fa ogni carta.
   *
   * Le regole non cambiano: le scelte restano le permutazioni di `bersagliAiuto`, e qui si cerca
   * quella coi numeri dati; «Lasciale come sono» è quella che non sposta niente. Indietro (anche B
   * o un tocco fuori) non gioca la carta, come prima: le carte le avevi viste anche nell'elenco.
   * Il foglio non si ridisegna a ogni tocco (ripartirebbe l'animazione d'entrata): cambiano solo i
   * numeri e la voce che conferma, che `menu` legge da `spenta` a ogni tasto.
   *
   * `scelti`: gli indici delle carte (0 = la prima del mazzo) nell'ordine dei numeri. È proprio
   * l'`ordine` della Lente, e serve a riaprire il foglio com'era dopo «Guarda il tavolo».
   */
  private apriLente(id: string, bersagli: SceltaBersaglio[], indietro: () => void, scelti: number[] = []): void {
    const n = ordineLente(bersagli[0])!.length;
    const ids = this.c.stato().giocatori[0].mazzo.slice(0, n);
    const decidi = (ordine: number[]) => {
      const b = bersagli.find((x) => ordineLente(x)!.join() === ordine.join());
      if (b) this.c.decidi(b.azione);
    };
    const mancano = () => n - scelti.length;
    const notaConferma = () =>
      mancano() === 0
        ? scelti.map((k) => carta(ids[k]).nome).join(", poi ")
        : mancano() === 1
          ? "manca un numero"
          : `mancano ${mancano()} numeri`;
    const conferma: VoceMenu = { testo: "Rimettile in quest'ordine", nota: esc(notaConferma()), spenta: mancano() > 0, azione: () => decidi(scelti) };
    const voci: VoceMenu[] = ids.map((cid, k) => ({
      testo: `<span class="du-lente-carta"><span class="du-lente-numero"></span>${this.carta(cid)}${this.regole(cid, 0, undefined, { classe: "du-lente-regole" })}</span>`,
      azione: () => {
        const j = scelti.indexOf(k);
        if (j >= 0) scelti.splice(j, 1);
        else scelti.push(k);
        aggiorna();
      },
    }));
    voci.push(
      conferma,
      { testo: "Lasciale come sono", nota: "la prima resta la prossima", azione: () => decidi(ids.map((_, k) => k)) },
      { testo: "Guarda il tavolo", azione: () => this.guardaTavolo(() => this.apriLente(id, bersagli, indietro, scelti)) },
      { testo: "Indietro", azione: indietro },
    );
    this.apriFoglio({
      titolo: `${esc(carta(id).nome)}: in che ordine?`,
      nota: "Tocca le carte nell'ordine in cui vuoi pescarle: la 1 è la prossima. Toccala di nuovo per toglierle il numero.",
      voci,
      indietro,
      classe: "du-foglio--lente",
    });
    const foglio = this.c.t.sopra.querySelector<HTMLElement>(".du-foglio--lente")!;
    foglio.style.setProperty("--n", String(n));
    const bottoni = [...foglio.querySelectorAll<HTMLButtonElement>(".voce-menu")];
    const aggiorna = () => {
      ids.forEach((_, k) => {
        const j = scelti.indexOf(k);
        bottoni[k].classList.toggle("du-lente--numerata", j >= 0);
        bottoni[k].querySelector(".du-lente-numero")!.textContent = j >= 0 ? String(j + 1) : "";
      });
      conferma.spenta = mancano() > 0;
      const b = bottoni[n];
      b.disabled = conferma.spenta;
      b.querySelector(".voce-nota")!.textContent = notaConferma();
      if (!conferma.spenta) b.scrollIntoView({ block: "nearest" });
    };
    aggiorna();
  }

  /**
   * «Guarda il tavolo» in un foglio di scelta: il foglio si chiude, e in basso resta un tasto che
   * lo riapre com'era (`torna`; anche A o B). Il tasto fa da foglio aperto: un'altra mossa, un
   * altro foglio o la riproduzione lo tolgono come toglierebbero il foglio, così non resta mai a
   * riaprire scelte di uno stato che non c'è più. Finché c'è, i tasti vanno a lui: il tavolo si
   * guarda (col mouse anche le anteprime), non si gioca.
   *
   * Il tasto copre la barra dei messaggi, misurata qui e a ogni cambio di misura della finestra:
   * in fondo allo schermo, sul telefono, copriva «Registro» e «Fine turno», e lì in mezzo c'è
   * l'unico posto che in quel momento non serve (il messaggio direbbe di nuovo «tocca a te»).
   */
  private guardaTavolo(torna: () => void): void {
    this.chiudiFoglio();
    const tasto = document.createElement("button");
    tasto.type = "button";
    tasto.className = "bottone primario du-torna";
    tasto.textContent = "Torna alla scelta";
    const metti = () => {
      const r = this.c.t.messaggio.getBoundingClientRect();
      Object.assign(tasto.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    };
    metti();
    this.c.t.sopra.append(tasto);
    tasto.addEventListener("click", () => torna());
    window.addEventListener("resize", metti);
    const smetti = ascolta((t, ripetuto) => {
      if (!ripetuto && (t === "a" || t === "b" || t === "start")) torna();
    });
    this.chiudiFoglioAperto = () => {
      smetti();
      window.removeEventListener("resize", metti);
      tasto.remove();
    };
    tasto.focus({ preventScroll: true });
  }

  apriMenuCreatura(posto: Posto): void {
    const g = this.c.stato().giocatori[0];
    const ig = prendi(g, posto);
    if (!ig) return;
    const c = forma(ig.carta);
    const voci: VoceMenu[] = [];
    if (posto === "attiva") {
      for (const o of opzioniAttacco(this.c.stato(), 0)) {
        const a = o.attacco;
        const parti: string[] = [];
        if (o.testo) parti.push(esc(o.testo));
        if (o.previsto > 0) {
          const extra = o.effetto === "debolezza" ? " · <b class='du-debole'>×2 punto debole</b>" : o.effetto === "resistenza" ? ` · −${SCONTO_RESISTENZA} resistenza` : "";
          parti.push(`danno previsto <b>${o.previsto}</b>${extra}`);
        }
        const si = !!(o.azione || o.bersagli);
        if (!si) parti.push(esc(s0(o.motivo)));
        voci.push({
          testo: `<span class="du-att"><span class="du-att-nome">${esc(a.nome)}</span><span class="du-att-danno">${scrittaDanno(a)}</span></span>`,
          nota: parti.join("<br>"),
          spenta: !si,
          azione: () => {
            if (o.azione) this.c.decidi(o.azione);
            else if (o.bersagli) this.apriBersagli(`${esc(a.nome)}: su chi?`, o.bersagli, () => this.apriMenuCreatura(posto));
          },
        });
      }
      const r = opzioneRitirata(this.c.stato(), 0);
      if (r) {
        voci.push({
          testo: `<span class="du-att">${htmlMana(r.costo, "costo")}<span class="du-att-nome">Ritirata</span></span>`,
          nota: r.motivo ? esc(r.motivo) : "scambia l'attiva con una della panchina",
          spenta: !r.mosse.length,
          azione: () => this.apriRitirata(),
        });
      }
    }
    const ev = opzioneEvolvi(this.c.stato(), 0, posto);
    if (ev) {
      // Sempre accesa, anche senza il mana: il foglio fa vedere le forme spente e quanto manca. Il
      // Risveglio passa da qui come le evoluzioni (brief del gameplay nuovo, §4.4), col suo segno
      // accanto: la nota dice cosa dà (`opzioneEvolvi`).
      const segno = eRisvegliata(ev.forme[0].forma) ? htmlSegnoRisveglio() : "";
      voci.push({
        testo: `<span class="du-att">${segno}<span class="du-att-nome">Evolvi…</span></span>`,
        nota: ev.si ? esc(ev.nota) : `<span class="du-mancano">${esc(ev.nota)}</span>`,
        azione: () => this.apriEvolvi(posto),
      });
    } else {
      // Chi non cresce più ha la voce spenta, col perché: una bestia appena risvegliata, o una
      // leggendaria, senza «Evolvi» sembrerebbe un guasto. `du-att--perche` la fa leggere a pieno
      // (duello.css): la voce esiste solo per quella frase, e la velatura delle voci spente la
      // portava sotto il contrasto che si legge.
      const no = perCheNonEvolve(this.c.stato(), 0, posto);
      if (no) voci.push({ testo: `<span class="du-att du-att--perche"><span class="du-att-nome">Evolvi…</span></span>`, nota: esc(no), spenta: true, azione: () => undefined });
    }
    for (const sc of scelteSuCreatura(this.c.stato(), 0, posto)) {
      voci.push({
        testo: esc(sc.testo),
        nota: sc.nota ? esc(sc.nota) : undefined,
        azione: () => {
          if (sc.azione) this.c.decidi(sc.azione);
        },
      });
    }
    voci.push({ testo: "Dettagli", azione: () => this.dettaglioCreatura(0, posto) });
    voci.push({ testo: "Chiudi", azione: () => this.chiudiFoglio() });
    // Le condizioni si spiegano qui, al tocco: in campo c'è posto solo per il segno.
    const conds = condizioni(ig);
    this.apriFoglio({
      titolo: `${c.via ? `${htmlSegnoVia(c.via, c.fase)} ` : c.abilita ? `${htmlSegnoRisveglio()} ` : ""}${esc(nomeInTesta(ig.carta, c.nome))} <small>${dove(posto)} · PV ${pvRimasti(ig)}/${pvMassimi(ig)}</small>`,
      nota: conds.length ? conds.map((k) => `${htmlCondizione(k)} ${esc(spiegaCondizione(k))}`).join("<br>") : undefined,
      anteprima: this.carta(ig.carta),
      voci,
      indietro: () => this.chiudiFoglio(),
      classe: posto === "attiva" ? "du-foglio--attacchi" : "",
    });
    this.mira({ lato: 0, posto });
  }

  /**
   * Il foglio «Evolvi» (brief delle vie, §3): le forme di una tua creatura, ognuna come una carta
   * con PV, attacco e costo; quelle che adesso non si pagano spente, col motivo. Un tocco (o A) su
   * una forma la sceglie; B, Esc, un tocco fuori o «Chiudi» chiudono il foglio. Le forme sono le
   * voci di un menu qualunque (`menu.ts`), così frecce, A e B fanno quello che fanno altrove; il
   * CSS le mette in fila sul telefono e in griglia (una colonna per via) sugli schermi larghi.
   */
  apriEvolvi(posto: Posto): void {
    const s = this.c.stato();
    const g = s.giocatori[0];
    const ig = prendi(g, posto);
    const o = opzioneEvolvi(s, 0, posto);
    if (!ig || !o) return;
    const c = forma(ig.carta);
    const risveglio = eRisvegliata(o.forme[0].forma);
    const voci: VoceMenu[] = o.forme.map((f) => ({
      testo: tesseraForma(f),
      spenta: !f.azione,
      azione: () => {
        if (f.azione) this.c.decidi(f.azione);
      },
    }));
    voci.push({ testo: "Chiudi", azione: () => this.chiudiFoglio() });
    const per = g.mana - g.manaRete;
    const quanto = `hai ${per === 1 ? "un mana" : `${per} mana`} per evolvere${g.manaRete ? " (la Rete non paga)" : ""}`;
    // La bestia non sceglie una via (brief del gameplay nuovo, §4.4): la nota dice che la scelta è
    // una sola, quanto costa (Peso compreso: è il costo della forma), da che turno si fa (prima,
    // la forma resta spenta col giro da cui si apre) e cosa dà, coi numeri letti dalle due forme.
    // Lo spirito sceglie fra le vie come l'umanoide, e dalla sua fase 1 il foglio non si apre
    // (`opzioneEvolvi` è null), quindi il resto non cambia.
    const r = forma(o.forme[0].forma);
    const spiega =
      c.fase !== 0
        ? `La fase 2 resta nella via ${NOMI_VIA[c.via!]}.`
        : risveglio
          ? `<b>Una scelta sola, senza vie: il Risveglio, per ${o.forme[0].costo} mana, dal tuo ${RISVEGLIO_DAL_TURNO}° turno.</b> ${esc(c.nome)} resta sé stessa, con lo stesso attacco: <b>+${r.pv - c.pv} PV</b>, <b>+${r.attacco.danno - c.attacco.danno} danni</b> e l'abilità <b>${esc(nomeAbilita(r.abilita!))}</b>, che vale anche dalla panchina. Il Risveglio è uno: dopo non cresce più.`
          : htmlCosaFannoLeVie();
    const resta = `${ig.danni ? ` I suoi ${ig.danni} danni restano` : " I danni restano"}${condizioni(ig).length ? ", le condizioni se ne vanno." : "."}`;
    // Nel titolo «Risveglia» è già scritto: il segno accanto è solo un disegno, e il lettore di
    // schermo non lo ripete.
    this.apriFoglio({
      titolo: `${risveglio ? `${htmlSegnoRisveglio("", "")} Risveglia` : "Evolvi"} ${esc(c.nome)} <small>${dove(posto)} · ${quanto}</small>`,
      nota: spiega + resta,
      voci,
      indietro: () => this.chiudiFoglio(),
      classe: `du-foglio--evolvi${o.forme.length === 1 ? " du-foglio--una" : ""}`,
    });
    this.mira({ lato: 0, posto });
  }

  private apriRitirata(): void {
    const r = opzioneRitirata(this.c.stato(), 0);
    if (!r?.mosse.length) return;
    const voci: VoceMenu[] = r.mosse.map((m) => ({
      testo: this.conMini(m.carta, esc(m.testo)),
      nota: esc(m.nota),
      azione: () => this.c.decidi(m.azione),
    }));
    const indietro = () => this.apriMenuCreatura("attiva");
    voci.push({ testo: "Indietro", azione: indietro });
    this.apriFoglio({
      titolo: "Ritirata: chi entra?",
      anteprima: this.carta(r.mosse[0].carta),
      voci,
      indietro,
      quandoScegli: (k) => {
        const m = r.mosse[k];
        this.mira(m?.mira);
        if (m) this.anteprima(m.carta);
      },
    });
  }

  apriPromozione(posto?: number): void {
    const mosse = possibili(this.c.stato(), 0).filter((m): m is Extract<Azione, { a: "promuovi" }> => m.a === "promuovi");
    if (!mosse.length) return;
    const g = this.c.stato().giocatori[0];
    const voci: VoceMenu[] = mosse.map((m) => {
      const ig = g.panchina[m.panchina];
      const c = forma(ig.carta);
      return {
        testo: this.conMini(ig.carta, esc(c.nome)),
        nota: `PV ${pvRimasti(ig)}/${pvMassimi(ig)}`,
        azione: () => this.c.decidi(m),
      };
    });
    voci.push({ testo: "Guarda il tavolo", azione: () => this.chiudiFoglio() });
    const iniziale = Math.max(0, mosse.findIndex((m) => m.panchina === posto));
    this.apriFoglio({
      titolo: "Chi entra in campo?",
      anteprima: this.carta(g.panchina[mosse[iniziale].panchina].carta),
      voci,
      indietro: () => this.chiudiFoglio(),
      scelta: iniziale,
      quandoScegli: (k) => {
        const m = mosse[k];
        this.mira(m ? { lato: 0, posto: m.panchina } : null);
        if (m) this.anteprima(g.panchina[m.panchina].carta);
      },
    });
  }

  /**
   * La Nebbia: quale carta della mano scartare (una per volta; il filo del duello riapre il foglio
   * se ne resta un'altra). `mano`: la carta toccata, per partire da lei.
   */
  apriScarto(mano?: number): void {
    const mosse = possibili(this.c.stato(), 0).filter((m): m is Extract<Azione, { a: "scarta" }> => m.a === "scarta");
    if (!mosse.length) return;
    const g = this.c.stato().giocatori[0];
    const voci: VoceMenu[] = mosse.map((m) => ({
      testo: this.conMini(g.mano[m.mano], esc(carta(g.mano[m.mano]).nome)),
      nota: "scartala",
      azione: () => this.c.decidi(m),
    }));
    voci.push({ testo: "Guarda il tavolo", azione: () => this.chiudiFoglio() });
    const iniziale = Math.max(0, mosse.findIndex((m) => m.mano === mano));
    const quante = this.c.stato().daScartare?.quante ?? 1;
    this.apriFoglio({
      titolo: quante === 1 ? "Quale carta scarti?" : `Quali carte scarti? Ne mancano ${quante}`,
      anteprima: this.carta(g.mano[mosse[iniziale].mano]),
      voci,
      indietro: () => this.chiudiFoglio(),
      scelta: iniziale,
      quandoScegli: (k) => {
        const m = mosse[k];
        if (m) this.anteprima(g.mano[m.mano]);
      },
    });
  }

  chiediFineTurno(): void {
    if (this.c.modo() !== "scelta") return;
    const attiva = this.c.stato().giocatori[0].attiva;
    if (!possibili(this.c.stato(), 0).some((m) => m.a === "attacca") || !attiva) {
      this.c.decidi({ a: "passa" });
      return;
    }
    this.apriFoglio({
      titolo: "Finire il turno senza attaccare?",
      voci: [
        { testo: "Sì, finisci il turno", azione: () => this.c.decidi({ a: "passa" }) },
        { testo: "No, torna al tavolo", azione: () => this.chiudiFoglio() },
      ],
      indietro: () => this.chiudiFoglio(),
      classe: "du-foglio--domanda",
    });
    const nota = document.createElement("p");
    nota.className = "du-foglio-nota";
    nota.textContent = `${forma(attiva.carta).nome} potrebbe ancora attaccare.`;
    this.c.t.sopra.querySelector(".du-foglio-titolo")?.after(nota);
  }

  /**
   * Un riquadro sopra a tutto (dettaglio, registro, pausa). Mentre è aperto le mosse
   * dell'avversario aspettano. Si chiude con un tocco fuori e, se `tasti`, con A, B o START.
   *
   * Il nome per i lettori di schermo è il primo titolo del contenuto (`aria-labelledby`): il ruolo
   * di dialogo sta sul contenitore comune, e un `aria-label` messo dentro, su un div senza ruolo, i
   * lettori lo ignorano (revisione del passo C della fase 3). Il dettaglio di una carta un titolo
   * non ce l'ha: il nome lo passa chi lo apre (`nome`), e va sul contenitore.
   *
   * Il fuoco del documento, chiudendo, torna dov'era all'apertura: una carta della griglia degli
   * scarti, la creatura toccata, l'elemento del tavolo sotto la pausa (il menu della pausa ha un
   * fuoco suo e quello del documento non lo prende). Se lì non c'è più niente, va sulla cornice
   * del fuoco (`fuoco` del contesto). Senza, finiva sul corpo della pagina; e il segno
   * dell'evento, che se lo riprendeva da sé, teneva l'anello del browser mentre le frecce
   * spostavano la cornice altrove (ricontrollo del passo C, R3 e R7).
   */
  private modale(contenuto: string, o: { classe?: string; tasti?: boolean; nome?: string; quandoChiudi?: () => void } = {}): { box: HTMLElement; chiudi: () => void } {
    const prima = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const box = document.createElement("div");
    box.className = `du-modale ${o.classe ?? ""}`;
    box.innerHTML = `<div class="du-velo"></div><div class="du-modale-box" role="dialog">${contenuto}</div>`;
    const dialogo = box.querySelector<HTMLElement>(".du-modale-box")!;
    const titolo = box.querySelector("h2");
    if (titolo) {
      titolo.id ||= `du-modale-titolo-${++FogliDuello.titoli}`;
      dialogo.setAttribute("aria-labelledby", titolo.id);
    } else if (o.nome) dialogo.setAttribute("aria-label", o.nome);
    this.c.t.sopra.append(box);
    if (this.aperti++ === 0) this.pausa = new Promise((r) => (this.riprendi = r));
    let smetti: (() => void) | null = null;
    let chiuso = false;
    const chiudi = () => {
      if (chiuso) return;
      chiuso = true;
      smetti?.();
      box.remove();
      o.quandoChiudi?.();
      (prima?.isConnected ? prima : this.c.fuoco())?.focus({ preventScroll: true });
      if (--this.aperti === 0) {
        this.pausa = null;
        this.riprendi?.();
        this.riprendi = null;
      }
    };
    box.querySelector(".du-velo")!.addEventListener("click", chiudi);
    if (o.tasti !== false) {
      smetti = ascolta((t) => {
        if (t === "a" || t === "b" || t === "start") chiudi();
      });
    }
    this.pulizie.push(chiudi);
    return { box, chiudi };
  }

  /** Un riquadro con un menu dentro (pausa, conferme): chiuderlo chiude anche il menu. */
  private modaleConMenu(titolo: string, testo: string, voci: (chiudi: () => void) => VoceMenu[]): () => void {
    let chiudiMenu: () => void = () => {};
    const { box, chiudi } = this.modale(`<div class="riquadro du-pausa"><h2>${titolo}</h2>${testo ? `<p>${testo}</p>` : ""}<div class="du-pausa-menu"></div></div>`, {
      tasti: false,
      classe: "du-modale--pausa",
      quandoChiudi: () => chiudiMenu(),
    });
    chiudiMenu = menu(box.querySelector<HTMLElement>(".du-pausa-menu")!, voci(chiudi), { indietro: chiudi });
    return chiudi;
  }

  dettaglioDi(el: HTMLElement): void {
    if (el.classList.contains("cr")) {
      const lato = Number(el.dataset.lato) as Lato;
      const posto: Posto = el.dataset.posto === "attiva" ? "attiva" : Number(el.dataset.posto);
      if (Number(el.dataset.ig) < 0) this.dettaglioCarta(el.dataset.carta, undefined, lato);
      else this.dettaglioCreatura(lato, posto);
    } else this.dettaglioCarta(this.c.vista().giocatori[0].mano[Number(el.dataset.i)]);
  }

  dettaglioCarta(id: string | undefined, aspetto?: QualeAspetto, lato: Lato = 0): void {
    if (!id) return;
    const segni = this.rigaSegni(id, lato);
    // Accanto alla carta col disegno le sue regole: di quelle dell'avversario, toccandole, si deve
    // sapere cosa fanno (sulla provvisoria sono già scritte).
    const regole = this.regole(id, lato, aspetto ?? aspettoDelLato(lato), { classe: "riquadro du-dettaglio-regole" });
    const lato2 = regole || segni ? `<div class="du-dettaglio-lato">${regole}${segni ? `<div class="du-dettaglio-stato riquadro">${segni}</div>` : ""}</div>` : "";
    const { box, chiudi } = this.modale(`<div class="du-dettaglio">${this.carta(id, { aspetto }, lato)}${lato2}</div>`, {
      classe: "du-modale--carta",
      nome: carta(id).nome,
    });
    box.querySelector(".du-dettaglio")!.addEventListener("click", chiudi);
  }

  dettaglioCreatura(lato: Lato, posto: Posto): void {
    const g = this.c.vista().giocatori[lato];
    const ig = prendi(g, posto);
    if (!ig) return;
    const c = forma(ig.carta);
    const conds = condizioni(ig);
    // Sulla carta col disegno l'attacco non è scritto: va nel riquadro, subito sotto i PV. Senza
    // testa e piede: i PV veri e debolezza e resistenza di adesso il riquadro li dice già, e
    // l'abilità della risvegliata sta lì dentro, quindi la sua riga a parte non serve.
    const regole = this.regole(ig.carta, lato, aspettoDelLato(lato), { testa: false, piede: false, classe: "du-dettaglio-attacco" });
    const righe = [
      `<p><b>PV ${pvRimasti(ig)}/${pvMassimi(ig)}</b>${ig.danni ? ` · ${ig.danni} danni addosso` : ""}</p>`,
      regole,
      this.rigaSegni(ig.carta, lato),
      ...conds.map((k) => `<p>${htmlCondizione(k)} ${esc(spiegaCondizione(k))}</p>`),
      ...difese(ig, this.c.vista().turno).map(([nome, spiega]) => `<p><span class="cr-stato cr-stato--protetta">${nome}</span> ${esc(spiega)}, fino al prossimo turno.</p>`),
      c.via ? `<p>${htmlSegnoVia(c.via, c.fase)} <b>${NOMI_VIA[c.via]}, fase ${c.fase}</b>: si è evoluta da ${esc(carta(c.linea).nome)}.</p>` : "",
      c.abilita && !regole ? `<p>${htmlSegnoRisveglio()} <b>${esc(nomeAbilita(c.abilita))}</b>: ${esc(testoAbilita(c.abilita))}</p>` : "",
      // Con l'Arsura il Rigenera e la Fotosintesi non curano: la carta stampata lo prometterebbe.
      notaArsura(this.c.vista(), ig.carta) ? `<p>${htmlSegnoEvento("arsura")} ${esc(notaArsura(this.c.vista(), ig.carta)!)}</p>` : "",
      `<p class="du-dettaglio-piccolo">${lato === 0 ? "Tua" : `Di ${esc(g.nome)}`}, ${dove(posto)} · ${debolezzaResistenza(this.c.vista(), lato, ig.carta)}</p>`,
    ];
    const { box, chiudi } = this.modale(`<div class="du-dettaglio">${this.carta(ig.carta, { aspetto: aspettoDelLato(lato) }, lato)}<div class="du-dettaglio-stato riquadro">${righe.join("")}</div></div>`, {
      classe: "du-modale--carta",
      nome: nomeInTesta(ig.carta, c.nome),
    });
    box.querySelector(".du-dettaglio")!.addEventListener("click", chiudi);
  }

  elencoScarti(lato: Lato): void {
    const g = this.c.vista().giocatori[lato];
    const chi = lato === 0 ? "I tuoi scarti" : `Gli scarti di ${esc(g.nome)}`;
    const carte = [...g.scarti].reverse();
    const elenco = carte.length
      ? `<div class="du-griglia">${carte.map((id) => `<button type="button" class="du-griglia-carta" data-carta="${id}">${this.carta(id, { piccola: true, aspetto: aspettoDelLato(lato) }, lato)}</button>`).join("")}</div>`
      : `<p>La pila è vuota.</p>`;
    const { box } = this.modale(`<div class="riquadro du-elenco"><h2>${chi} <small>(${carte.length}, l'ultima per prima)</small></h2>${elenco}</div>`, { classe: "du-modale--elenco" });
    box.querySelectorAll<HTMLElement>(".du-griglia-carta").forEach((b) => b.addEventListener("click", () => this.dettaglioCarta(b.dataset.carta, aspettoDelLato(lato), lato)));
  }

  /**
   * Il riquadro del segno dell'evento (brief §5, «il segno, se lo tocchi, spiega cosa fa»): il
   * segno, il nome e le righe di `spiegaEvento`. Si chiude come gli altri riquadri (tocco fuori, A,
   * B, START, «Ho capito») e, come loro, ferma la riproduzione finché è aperto. Senza un evento
   * annunciato non si apre: il segno è nascosto, ma un clic in coda non deve aprire un riquadro vuoto.
   */
  spiegaEvento(): void {
    const s = this.c.vista();
    const sp = spiegaEvento(s, this.c.arrivoMostrato());
    const segno = segnoEvento(s, this.c.arrivoMostrato());
    if (!sp || !segno || this.c.t.sopra.querySelector(".du-evento-foglio")) return;
    // Il fuoco va su «Ho capito»; chiudendo torna dov'era (sul segno, se l'hai toccato), come in ogni riquadro.
    const r = this.modale(
      `<div class="riquadro du-evento-foglio du-evento-foglio--${segno.evento}"><h2>${htmlSegnoEvento(segno.evento, "du-evento-foglio-segno", "")} ${esc(sp.titolo)} <small>${sp.stato}</small></h2>${sp.righe.map((x) => `<p>${esc(x)}</p>`).join("")}<button type="button" class="bottone">Ho capito</button></div>`,
      { classe: "du-modale--evento" },
    );
    const bottone = r.box.querySelector<HTMLButtonElement>("button")!;
    bottone.addEventListener("click", r.chiudi);
    bottone.focus({ preventScroll: true });
  }

  apriRegistro(): void {
    const voci = this.c.t.registro.innerHTML;
    const { box } = this.modale(`<div class="riquadro-scuro du-elenco du-registro-modale"><h2>Registro</h2><ol class="du-registro-voci">${voci}</ol></div>`, {
      classe: "du-modale--elenco",
    });
    const ol = box.querySelector(".du-elenco")!;
    ol.scrollTop = ol.scrollHeight;
  }

  menuPausa(): void {
    if (this.c.modo() === "fine" || this.c.t.sopra.querySelector(".du-pausa")) return;
    this.chiudiFoglio();
    const sc = this.c.scalata;
    const regole: VoceMenu = {
      testo: "Regole in breve",
      azione: () => {
        const r = this.modale(`<div class="riquadro du-elenco">${REGOLE}<button type="button" class="bottone">Ho capito</button></div>`, { classe: "du-modale--elenco" });
        r.box.querySelector("button")!.addEventListener("click", r.chiudi);
      },
    };
    if (!sc) {
      this.modaleConMenu("Pausa", "", (chiudi) => [
        { testo: "Riprendi", azione: chiudi },
        regole,
        { testo: "Arrenditi", nota: "conta come una sconfitta, senza Monetine", azione: () => this.confermaResa(chiudi) },
        ...this.vociSviluppo(chiudi),
      ]);
      return;
    }
    this.modaleConMenu("Pausa", "", (chiudi) => [
      { testo: "Riprendi", azione: chiudi },
      {
        testo: sc.quota ? `I tuoi ninnoli e la Quota ${sc.quota.numero}` : "I tuoi ninnoli",
        nota: sc.ninnoli.length ? `${sc.ninnoli.length} in questa run` : "non ne hai ancora",
        azione: () => this.elencoNinnoli(),
      },
      regole,
      { testo: "Esci", nota: "il duello resta salvato: lo riprendi dalla Scalata", azione: () => sc.esci() },
      sc.delGiorno
        ? { testo: "Lascia il tentativo", nota: "conta come tentativo, col record dei duelli vinti", azione: () => this.confermaAbbandono(sc) }
        : { testo: "Abbandona la run", nota: "finisce qui, con le Monetine dei duelli vinti", azione: () => this.confermaAbbandono(sc) },
      ...this.vociSviluppo(chiudi),
    ]);
  }

  /**
   * Le voci della modalità sviluppatore in fondo alla pausa: il duello finisce subito, vinto o
   * perso, con la fine vera (esito, premi, buste). Spente fuori da una tua scelta: è l'unico
   * momento in cui nessuna mossa è a metà (vedi `decreta` in `duello.ts`).
   */
  private vociSviluppo(chiudi: () => void): VoceMenu[] {
    const decreta = this.c.decreta;
    if (!decreta) return [];
    const spenta = this.c.modo() !== "scelta";
    const nota = spenta ? "solo quando tocca a te scegliere" : "modalità sviluppatore";
    return [
      { testo: "Vinci subito", nota, spenta, azione: () => (chiudi(), decreta(0)) },
      { testo: "Perdi subito", nota, spenta, azione: () => (chiudi(), decreta(1)) },
    ];
  }

  /** I ninnoli della run, ognuno col suo testo: si rileggono durante il duello. Sotto, la Quota se non è la 0. */
  elencoNinnoli(): void {
    const ninnoli = this.c.scalata?.ninnoli ?? [];
    const quota = this.c.scalata?.quota;
    const righe = ninnoli.length
      ? `<ul class="du-ninnoli">${ninnoli.map((n) => `<li><b>${esc(n.nome)}</b> ${esc(n.testo)}</li>`).join("")}</ul>`
      : "<p>Non hai ancora ninnoli: arrivano dal miniboss, dal boss, dal mercante e dalle sorprese.</p>";
    const regole = quota ? `<h2>Quota ${quota.numero} <small>le regole in più</small></h2><ol class="du-ninnoli du-quota">${quota.regole.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : "";
    const r = this.modale(`<div class="riquadro du-elenco"><h2>I tuoi ninnoli</h2>${righe}${regole}<button type="button" class="bottone">Ho capito</button></div>`, { classe: "du-modale--elenco" });
    const b = r.box.querySelector<HTMLButtonElement>("button")!;
    b.addEventListener("click", r.chiudi);
    b.focus({ preventScroll: true });
  }

  private confermaAbbandono(sc: ScalataNelDuello): void {
    this.modaleConMenu(sc.delGiorno ? "Lasciare il tentativo?" : "Abbandonare la run?", esc(sc.abbandono), (chiudi) => [
      { testo: "No, continuo il duello", azione: chiudi },
      { testo: sc.delGiorno ? "Sì, lascio il tentativo" : "Sì, abbandono la run", azione: () => sc.abbandona() },
    ]);
  }

  private confermaResa(chiudiPausa: () => void): void {
    this.modaleConMenu("Arrendersi?", "Il duello finisce qui e conta come una sconfitta. Chi si arrende non prende Monetine.", (chiudi) => [
      {
        testo: "Sì, mi arrendo",
        azione: () => {
          chiudi();
          chiudiPausa();
          this.c.arrenditi();
        },
      },
      { testo: "No, continuo", azione: chiudi },
    ]);
  }}

/**
 * Una forma nel foglio «Evolvi»: la tessera di `htmlTesseraForma` (la stessa delle forme
 * nell'album), con in fondo il costo dell'evoluzione o perché adesso no. La carta è col tuo
 * aspetto: è la tua creatura che cambia forma.
 */
function tesseraForma(f: FormaEvolvi): string {
  // Sulla risvegliata il verbo è il suo: è la stessa scelta, ma non porta in una via.
  const costo = f.azione
    ? `<span class="du-evo-costo">${eRisvegliata(f.forma) ? "Risveglia" : "Evolvi"} · ${htmlMana(f.costo)}</span>`
    : `<span class="du-evo-costo du-evo-costo--no">${htmlMana(f.costo)} ${esc(f.motivo ?? "")}</span>`;
  return htmlTesseraForma(f.forma, costo, aspettoDelLato(0));
}

/** Una stringa facoltativa, vuota se manca. */
function s0(x: string | undefined): string {
  return x ?? "";
}
