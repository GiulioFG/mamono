import "./duello.css";
import "./traversata.css";
import { lasciaImmagini, precaricaImmagini, preparaForme } from "../asset/risorse.ts";
import { musica, suona } from "../audio/audio.ts";
import { FINALE, avversario as cercaAvversario, importante, type Avversario } from "../avventura/avversari.ts";
import type { Premio } from "../avventura/economia.ts";
import { esitoDuello, mazzoInUso, semeDuello } from "../avventura/partita.ts";
import { spriteDi } from "../avventura/personaggi.ts";
import { valutaSfida, vinciSfida, type Sfida } from "../avventura/sfide.ts";
import { NOME_TRAVERSATA, esitoTraversata, sfidanteTraversata, traversataAperta } from "../avventura/traversata.ts";
import { carta, eBase, nomeAbilita, nomeTipo } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import { mossaIA, preparaIA } from "../duello/ia.ts";
import {
  basiInMano,
  costoRitirata,
  esegui,
  nuovoDuello,
  PANCHINA_GRATIS,
  possibili,
  prepara,
  PREMI,
  type Azione,
  type InGioco,
  type Lato,
  type Posto,
  type StatoDuello,
  type Voce,
} from "../duello/regole.ts";
import { coloreDi } from "../grafica/icone.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { esc, vai, type Dopo, type Schermata } from "./app.ts";
import { aspettoDelLato, htmlBusta, htmlCarta, htmlDorso, htmlSegniScalata, htmlSigillo, htmlSigilloArgento, urlCarta, type SegniCarta } from "./carta-vista.ts";
import {
  ZONE,
  creaTavolo,
  disegnaCampo,
  disegnaMano,
  elementoCreatura,
  elementoMano,
  htmlSegnoEvento,
  ultimoPremio,
  type Disegno,
  type Tavolo,
  type Zona,
} from "./duello-campo.ts";
import { FogliDuello, type Modo, type ScalataNelDuello } from "./duello-fogli.ts";
import { Trascinamento, type Meta, type Presa } from "./duello-trascina.ts";
import { DURATE, annuncio, bagliore, cartaInMostra, coriandoli, entra, gira, moneta, numero, pop, scintille, scossa, slancio, striscione, svanisci, vola } from "./duello-effetti.ts";
import {
  PANCHINA_PIENA,
  doveSta,
  indiciPosati,
  invitoPreparazione,
  motivoNonBase,
  rilasciPreparazione,
  sposta,
  toccaBase,
  type Posate,
  type PostoPrep,
} from "./duello-preparazione.ts";
import {
  DURATA_ABILITA,
  INTRO,
  durataAlRitmo,
  abilitaDellaVoce,
  abilitaNelColpo,
  applicaVoce,
  brancoNelColpo,
  durataVoce,
  esitoPerTe,
  formeRaggiungibili,
  motivoBloccata,
  nomeCondizione,
  opzioneRitirata,
  passoDelColpo,
  portatori,
  primaDelleVoci,
  rilasciMano,
  rilasciPanchina,
  scrittaEvento,
  scrittaTramonto,
  suonoDi,
  tipoArena,
  type AbilitaNelColpo,
  type BrancoNelColpo,
  type Mossa,
  type Rilascio,
} from "./duello-vista.ts";
import { ascolta, tastoDi, type Tasto } from "./input.ts";
import { avviso, menu } from "./menu.ts";
import { conferma } from "./collezione-comune.ts";
import {
  abbandonaConRiepilogo,
  anteprimaAbbandono,
  chiudiDuelloDellaRun,
  conDuelloSalvato,
  duelloDellaRun,
  messaggioGuasto,
  regoleInParole,
  runDelPosto,
  segniCarta,
  spiegaSegni,
  type DuelloDellaRun,
  type EsitoDellaRun,
  type Posto as PostoDellaScalata,
} from "./scalata-calcoli.ts";
import { ninnolo } from "../scalata/ninnoli.ts";
import { htmlConchiglie, htmlPremio } from "./premi-vista.ts";
import { aggiorna, haPartita, inSviluppo, partita, ritardoMosse, scalaRitmo } from "./stato.ts";

/**
 * La schermata del DUELLO: `vai("duello", { avversario, dopo?, sfida? })`. Con `sfida` (una sfida
 * del giorno, vedi `avventura/sfide.ts`) il duello è lo stesso; alla fine si guarda anche se la
 * regola della sfida è stata rispettata, e se sì arriva il suo premio.
 *
 * Il flusso, dall'alto: presentazione e moneta → preparazione del campo (l'attiva e una base in
 * panchina, `PANCHINA_GRATIS`, coperte, girate insieme a quelle dell'avversario) → turni (i tuoi aspettano
 * una scelta; quelli dell'avversario chiamano `mossaIA` una mossa alla volta) → promozioni dopo un
 * KO → fine, con l'esito registrato nella partita e il passaggio alle buste o alla regione (dopo la
 * prima vittoria su Nico in cima al Faro, prima i titoli di coda).
 *
 * Le regole non stanno qui: ogni scelta offerta viene da `possibili` (attraverso i menu di
 * `duello-vista.ts`) e ogni mossa passa da `esegui`. Quello che `esegui` restituisce si MOSTRA
 * una voce del registro alla volta (`riproduci`), con testo, suono e animazione; solo alla fine il
 * tavolo si riallinea allo stato vero. Il duello dell'avventura non si salva a metà: uscire non
 * registra niente.
 *
 * Con `{ scalata: true }` è il duello della run della Scalata (`partita().scalata`; con
 * `posto: "giorno"` quella della Scalata del giorno): lo sfidante e lo stato vengono dalla run
 * (`duelloDellaRun`), e lo stato si salva nella partita dopo ogni azione (`conDuelloSalvato`), tua
 * o dello sfidante. Riaprendo si riparte dallo stesso punto, senza
 * presentazione; alla fine `chiudiDuelloDellaRun` e di nuovo la Scalata. Le tue carte portano i
 * segni della run (stelle e potenziamenti), la pausa mostra i ninnoli e al posto della resa ha
 * «Esci» e «Abbandona la run», e un guasto (una mossa o un salvataggio che lancia) lo dice e offre
 * di riprovare o di abbandonare.
 *
 * Con `{ traversata: true }` è un duello della Seconda traversata (fase 7, `avventura/traversata.ts`):
 * lo sfidante è quello della traversata (stesso nome, mazzo nuovo, livello 3), la presentazione e
 * l'intestazione lo dicono, e la fine registra l'esito nella traversata (`esitoTraversata`): sigillo
 * d'argento, cornice, Monetine della traversata. Niente titoli di coda battendo Nico la prima volta:
 * quelli sono della prima traversata. La musica è quella della prima (maestri, campioni e Nico).
 *
 * Gli altri pezzi: `duello-campo.ts` disegna il tavolo, `duello-effetti.ts` le animazioni,
 * `duello-fogli.ts` i menu e i riquadri che si aprono sopra, `duello-vista.ts` i calcoli puri
 * (cosa si vede a metà di una mossa, quali voci offrire nei menu).
 *
 * Comandi: tocco e mouse su tutto; con la tastiera le frecce spostano il fuoco fra le file del
 * tavolo (panchina e attiva avversarie, la tua attiva, la tua panchina, la mano, i comandi), A
 * sceglie, B torna indietro, START apre la pausa. Durante le mosse dell'avversario A o un tocco
 * fanno andare avanti più svelti. Tenere premuto (o il tasto destro) mostra una carta in grande.
 * Le carte si possono anche TRASCINARE dove vanno (`duello-trascina.ts`): dalla mano a una
 * creatura, in panchina o sul tavolo; una creatura dalla panchina al posto dell'attiva (ritirata
 * o promozione); in preparazione, una base dalla mano a un posto coperto, da un posto all'altro o
 * di nuovo in mano. Un tocco resta un tocco: apre il menu come prima (in preparazione posa la base,
 * o la riprende).
 */

interface DatiDuello {
  avversario?: string;
  dopo?: Dopo;
  sfida?: Sfida;
  /** Il duello in corso della run della Scalata (gli altri campi non servono). */
  scalata?: boolean;
  /** Un duello della Seconda traversata (fase 7): lo sfidante e l'esito sono quelli di `traversata.ts`. */
  traversata?: boolean;
  /** Quale Scalata, con `scalata`: la normale (se manca) o quella del giorno. */
  posto?: PostoDellaScalata;
}

/** Come finisce l'attesa di una tua scelta: una mossa, la resa, o la schermata che se ne va. */
type Decisione = Azione | "resa" | "via";

/** Millisecondi di pressione per aprire il dettaglio di una carta. */
const PRESSIONE_LUNGA = 380;
/** ms dopo l'inizio della tua scelta in cui la A si ignora (vedi `sceltaDa`). */
const ATTESA_DOPO_RIPRODUZIONE = 350;
/** ms dopo un trascinamento (o uno scorrimento della mano) in cui un clic non conta (vedi `quandoFinisce`). */
const IGNORA_CLIC_DOPO_GESTO = 400;

class SchermoDuello {
  private readonly t: Tavolo;
  private readonly fogli: FogliDuello;
  private readonly a: Avversario;
  private s: StatoDuello;
  /** Lo stato che si VEDE: resta indietro rispetto a `s` mentre le voci nuove vengono mostrate. */
  private vista: StatoDuello;
  private modo: Modo = "intro";
  private vivo = true;
  private resa = false;
  private readonly pulizie: Array<() => void> = [];
  /**
   * Le creature accese d'ambra dalla voce che si sta mostrando (`annunciaAbilita`). Si spengono
   * quando la voce finisce davvero, cioè quando comincia la prossima o la riproduzione si chiude:
   * così restano accese anche in pausa, che si ferma fra una voce e l'altra.
   */
  private accese: HTMLElement[] = [];

  private risolviScelta: ((d: Decisione) => void) | null = null;
  private finePreparazione: (() => void) | null = null;
  /** In preparazione: le carte della mano che hai posato, e dove (vedi `duello-preparazione.ts`). */
  private prep: Posate = { attiva: null, panchina: [] };
  /**
   * I lati le cui creature si vedono di dorso: dopo «Pronto», finché la voce «scoperta» non le
   * gira. Lo legge `disegna`, così anche un ridisegno di mezzo le lascia coperte.
   */
  private coperte: Lato[] = [];

  /** Chiude l'attesa in corso (un tocco o A durante le mosse fanno andare avanti). */
  private salta: (() => void) | null = null;
  private saltato = false;
  /**
   * La scritta grande in scena (Tramonto, evento): saltare l'attesa la chiude, sennò restava sopra
   * al «Tocca a te» della voce dopo (revisione del passo C della fase 3).
   */
  private scritta: Animation | null = null;
  /**
   * Lo schermo ha mostrato la voce dell'arrivo dell'evento. Mentre la rigioca la vista è ancora al
   * turno 4, e da sola direbbe «annunciato» (`segnoEvento`): lo leggono il segno, a ogni ridisegno,
   * e il foglio che si apre toccandolo. Uno schermo è un duello solo, quindi non si spegne mai.
   */
  private arrivoMostrato = false;
  /**
   * Chi ha appena attaccato, fra la voce «attacco» e quella del colpo: il primo danno sull'attiva
   * dell'altro è il colpo vero (dopo vengono contraccolpo, veleno, pioggia), e solo lì si cercano le
   * abilità che l'hanno cambiato (`abilitaNelColpo`).
   */
  private colpoDi: Lato | null = null;
  /** Finché c'è qualcosa aperto sopra al tavolo (pausa, dettaglio) le mosse aspettano. */

  private fuoco: HTMLElement | null = null;
  /**
   * Quando è cominciata la tua scelta (ms, `performance.now()`). Chi tiene premuto A per far
   * scorrere il turno dell'avversario non deve ritrovarsi a giocare una carta (o a finire il
   * turno) con l'ultimo colpo: per `ATTESA_DOPO_RIPRODUZIONE` ms la A si ignora.
   */
  private sceltaDa = 0;
  private fuocoDove: { zona: Zona; i: number } | null = null;
  private ignoraClic = false;
  /** Fino a quando (ms, la scala di `performance.now()` e di `event.timeStamp`) un clic vero si ignora. */
  private clicFinoA = 0;
  private trascina: Trascinamento | null = null;
  /** Dove hai lasciato la carta trascinata: la mossa la fa volare da lì, non dalla mano. */
  private daTrascinamento: DOMRect | null = null;
  /** L'ultimo invito: torna nella barra quando una carta trascinata si lascia fuori. */
  private ultimoInvito = "";
  /**
   * Le immagini delle carte dei due mazzi, scaricate e decodificate mentre scorre la presentazione:
   * il tavolo si scopre solo quando sono pronte (o dopo 2,5 s), così nessuna carta arriva a lampi.
   */
  private readonly pronte: Promise<void>;
  /** Smette di aspettare `pronte`: chi si arrende o esce non deve restare lì fino a 2,5 s. */
  private smettiDiAspettare: (() => void) | null = null;
  /** I segni della Scalata delle tue carte (stelle, potenziamenti): solo nel duello della run. */
  private readonly segni: ((id: string) => SegniCarta | undefined) | undefined;

  constructor(
    sezione: HTMLElement,
    private readonly id: string,
    private readonly dopo: Dopo | undefined,
    /** Il mazzo con cui giochi. */
    mazzo: string[],
    private readonly sfida: Sfida | undefined,
    /** Il duello della run della Scalata, già cominciato o a metà: lo stato è suo, il seme pure. */
    private readonly run?: DuelloDellaRun,
    /** Un duello della Seconda traversata: sfidante, esito e premi da `avventura/traversata.ts`. */
    private readonly traversata = false,
  ) {
    if (run) {
      this.a = run.avversario;
      this.s = run.stato;
      const r = runDelPosto(partita(), run.posto)!;
      this.segni = (c) => segniCarta(r, c);
    } else {
      this.a = traversata ? sfidanteTraversata(id) : cercaAvversario(id);
      let seme = 0;
      aggiorna((p0) => {
        const r = semeDuello(p0);
        seme = r.seme;
        return r.partita;
      });
      // Chi gioca non ha un nome (non si scrive più): i messaggi gli parlano in seconda persona, e
      // «Tu» si legge solo nella presentazione.
      this.s = nuovoDuello({ seme, mazzi: [mazzo, this.a.mazzo], nomi: ["Tu", this.a.nome] });
    }
    this.vista = structuredClone(this.s);
    const urls = [...mazzo.map((c) => urlCarta(c, aspettoDelLato(0))), ...this.a.mazzo.map((c) => urlCarta(c, aspettoDelLato(1)))];
    this.pronte = precaricaImmagini(urls.filter((u): u is string => !!u));

    const giro = traversata ? ` · ${esc(NOME_TRAVERSATA)}` : "";
    const intestazione = `<span class="du-ritratto">${htmlRitrattoPersonaggio(spriteDi(id), "du-ritratto-img")}</span><span class="du-chi"><b>${esc(this.a.nome)}</b><small>${esc(this.a.titolo)}${giro}</small></span>`;
    this.t = creaTavolo(sezione, intestazione);
    // Il colore dell'arena (duello.css): la palestra o la regione dello sfidante. Nella Scalata lo
    // sfidante non ha un luogo suo, e resta il viola della notte.
    const arena = run ? null : tipoArena(this.a);
    if (arena) this.t.radice.style.setProperty("--arena", coloreDi(arena));
    this.fogli = new FogliDuello({
      t: this.t,
      stato: () => this.s,
      vista: () => this.vista,
      arrivoMostrato: () => this.arrivoMostrato,
      fuoco: () => {
        this.ripristinaFuoco();
        return this.fuoco;
      },
      modo: () => this.modo,
      decidi: (az) => this.decidi(az),
      // La resa può arrivare in qualunque momento in cui la pausa si apre: durante una tua scelta,
      // ma anche nella presentazione o mentre prepari il campo. Lì non c'è una scelta in attesa
      // da risolvere, quindi va sbloccata anche la preparazione (e `gioca` non la comincia).
      arrenditi: () => {
        this.resa = true;
        this.saltaAttesa();
        this.risolviScelta?.("resa");
        this.finePreparazione?.();
        this.smettiDiAspettare?.();
      },
      scalata: run ? this.contestoScalata() : undefined,
      decreta: inSviluppo() ? (v) => this.decreta(v) : undefined,
    });
    this.collegaComandi();
    // Nella traversata giocano tutti al livello 3, che per `importante` vorrebbe dire tutti maestri:
    // la musica la decide lo sfidante della prima, come le Monetine (`conchiglieTraversata`).
    musica(importante(traversata ? cercaAvversario(id) : this.a) ? "duello-maestro" : "duello");
    void this.gioca().catch((e: unknown) => this.guasto(e));
  }

  smonta(): void {
    this.vivo = false;
    this.salta?.();
    this.fogli.smonta();
    this.risolviScelta?.("via");
    this.smettiDiAspettare?.();
    lasciaImmagini();
    for (const f of this.pulizie.splice(0)) f();
  }

  // ───────────────────────────────────────────────────────────────────────────────────────────
  // Il filo del duello
  // ───────────────────────────────────────────────────────────────────────────────────────────

  private async gioca(): Promise<void> {
    // Un duello della Scalata riaperto dopo la preparazione riparte da dove era: la presentazione
    // e la moneta ci sono già state. Riaperto prima, ricomincia uguale (stesso stato, stesso seme).
    if (this.run && this.s.fase !== "preparazione") await this.riprendi();
    else {
      await this.intro();
      if (!this.vivo) return;
      if (!this.resa) await this.preparazione();
    }
    while (this.vivo && !this.resa && this.s.fase !== "fine") {
      const s = this.s;
      if (s.fase === "promozione") {
        if (s.daPromuovere.includes(0)) await this.promozione();
        else await this.mossaAvversario();
      } else if (s.fase === "scarto") {
        // La Nebbia: chi deve scartare sceglie, anche se il turno è dell'altro.
        if (s.daScartare?.lato === 0) await this.scarto();
        else await this.mossaAvversario();
      } else if (s.diTurno === 0) {
        const d = await this.scegli();
        if (d === "resa" || d === "via") break;
        await this.fai(0, d);
      } else await this.mossaAvversario();
    }
    if (this.vivo) await this.fine();
  }

  private guasto(e: unknown): void {
    console.error(e);
    if (!this.vivo) return;
    this.modo = "fine";
    if (this.run) {
      this.guastoScalata(e);
      return;
    }
    this.t.sopra.innerHTML = `<div class="du-modale"><div class="du-velo"></div><div class="du-modale-box riquadro"><p>Qualcosa si è inceppato nel duello: questo duello non conta.</p><button type="button" class="bottone primario">Torna indietro</button></div></div>`;
    this.t.sopra.querySelector("button")!.addEventListener("click", () => vai(this.dopo?.schermo ?? "regione", this.dopo?.dati));
  }

  // ── La Scalata ──

  /** Quello che i fogli sanno della run: i segni, i ninnoli, le due uscite della pausa. */
  private contestoScalata(): ScalataNelDuello {
    const posto = this.run!.posto;
    const r = runDelPosto(partita(), posto)!;
    return {
      segni: (id) => segniCarta(r, id),
      spiegaSegni: (id) => spiegaSegni(r, id),
      ninnoli: r.ninnoli.map((id) => ninnolo(id)),
      quota: r.quota ? { numero: r.quota, regole: regoleInParole(r.quota) } : undefined,
      abbandono: anteprimaAbbandono(r).testo,
      delGiorno: posto === "giorno",
      esci: () => vai("scalata"),
      abbandona: () => this.abbandonaRun(),
    };
  }

  /**
   * Modalità sviluppatore: il duello finisce qui con `vincitore`, come se l'ultimo colpo fosse
   * appena arrivato, e la fine è quella vera. Solo durante una tua scelta: il filo aspetta
   * `risolviScelta`, che con «via» esce dal giro dei turni, e nessuna mossa è a metà (una mossa
   * dell'avversario in corso riscriverebbe `this.s` dopo). Nella Scalata lo stato finito si salva
   * prima nella run, perché la fine lo rilegge da lì (`chiudiDuelloDellaRun`).
   */
  private decreta(vincitore: Lato): void {
    if (this.modo !== "scelta" || !this.risolviScelta) return;
    this.s = { ...this.s, fase: "fine", vincitore };
    this.vista = structuredClone(this.s);
    try {
      this.salvaRun();
    } catch (e) {
      this.guasto(e);
      return;
    }
    this.risolviScelta("via");
  }

  /** Salva lo stato del duello nella run e la run nella partita (nella Scalata; fuori non fa niente). Lancia `SalvataggioRotto`. */
  private salvaRun(): void {
    const run = this.run;
    if (run) aggiorna((p) => conDuelloSalvato(p, this.s, run.posto));
  }

  /**
   * Il duello della Scalata riaperto a metà: il registro rifatto dalle voci salvate, il tavolo
   * com'era, e una frase che lo dice. Il segno dell'evento è già arrivato se il registro lo dice.
   */
  private async riprendi(): Promise<void> {
    this.modo = "riproduzione";
    for (const v of this.s.registro) this.registra(v);
    this.arrivoMostrato = this.s.registro.some((v) => v.v === "evento" && v.momento === "arrivo");
    this.vista = structuredClone(this.s);
    this.disegna();
    this.disegnaComandi();
    this.mostraTesto(`Il duello con ${this.a.nome} riprende da dove l'avevi lasciato.`, null);
    await Promise.race([this.pronte, new Promise<void>((r) => (this.smettiDiAspettare = r))]);
    this.smettiDiAspettare = null;
    this.saltato = false;
    await this.aspetta(ritardoMosse() * 1.6);
  }

  /** Le righe in più della presentazione nella Scalata: il pareggio da rigiocare e i tuoi ninnoli. */
  private introScalata(): string {
    const r = this.run ? runDelPosto(partita(), this.run.posto) : null;
    const pari = this.run?.pareggi ? "<b>Pareggio: il duello si rigioca, con un seme nuovo.</b>" : "";
    const ninnoli = r?.ninnoli.length ? `I tuoi ninnoli: ${r.ninnoli.map((id) => esc(ninnolo(id).nome)).join(", ")}.` : "Nessun ninnolo, per ora.";
    return `<p class="du-intro-scalata">${pari}<span>${esc(this.a.titolo)}. ${ninnoli}</span></p>`;
  }

  /**
   * La fine del duello della Scalata: la run lo chiude (`chiudiDuelloDellaRun`) e si salva SUBITO,
   * come l'esito dell'avventura. Poi il riquadro: le perle e le stelle della vittoria, il pareggio
   * che si rigioca, la sconfitta che chiude la run. «Continua» torna alla Scalata, che sa dove.
   */
  private async fineScalata(): Promise<void> {
    this.modo = "fine";
    this.fogli.chiudiFoglio();
    this.disegnaComandi();
    this.t.radice.dataset.modo = this.modo;
    const posto = this.run!.posto;
    let e: EsitoDellaRun;
    try {
      e = chiudiDuelloDellaRun(partita(), posto);
      aggiorna(() => e.partita);
    } catch (err) {
      this.guasto(err);
      return;
    }
    suona(e.esito === "vinto" ? "vittoria" : "sconfitta");
    musica(e.esito === "vinto" ? "vittoria" : "sconfitta");
    const titolo = e.esito === "vinto" ? "Vittoria!" : e.esito === "perso" ? "Sconfitta" : "Pareggio";
    let righe: string;
    if (e.esito === "vinto") {
      const stelle = e.stelle.length
        ? `<p class="du-esito-stelle">${e.stelle.map((x) => `${htmlSegniScalata({ stelle: x.n, potenziata: false }, "du-esito-stella")} ${esc(carta(x.id).nome)}`).join(" · ")}</p>`
        : "";
      righe = `<p class="du-esito-perle">+${e.perle} ${e.perle === 1 ? "Monetina" : "Monetine"} della run</p>${stelle}<p>${e.finita ? (posto === "giorno" ? "Hai battuto il boss del giorno!" : "Hai battuto il terzo boss!") : "Adesso scegli un premio."}</p>`;
    } else if (e.esito === "pareggio") righe = "<p>Pari: il duello si rigioca con lo stesso sfidante e un seme nuovo.</p>";
    else righe = posto === "giorno" ? "<p>Il tentativo finisce qui.</p>" : "<p>La run finisce qui.</p>";
    const box = document.createElement("div");
    box.className = `du-esito du-esito--${e.esito}`;
    box.innerHTML = `<div class="du-velo"></div><div class="du-esito-box riquadro" role="dialog" aria-label="${titolo}">
        <h2>${titolo}</h2><p>${esc(this.s.motivo ?? "")}</p>${righe}
        <button type="button" class="bottone primario du-continua">Continua</button></div>`;
    this.t.sopra.append(box);
    if (e.esito === "vinto") coriandoli(box.querySelector<HTMLElement>(".du-velo")!);
    const pulsante = box.querySelector<HTMLButtonElement>(".du-continua")!;
    this.fuoco?.classList.remove("fuoco");
    pulsante.focus({ preventScroll: true });
    await new Promise<void>((r) => {
      const smetti = ascolta((t) => {
        if (t === "a" || t === "start") via();
      });
      const via = () => {
        smetti();
        r();
      };
      this.pulizie.push(smetti);
      pulsante.addEventListener("click", via);
    });
    if (this.vivo) vai("scalata", { posto });
  }

  /**
   * Un guasto nel duello della Scalata: mai una schermata bianca. Il messaggio dice cosa è successo
   * (`messaggioGuasto`) e le tre strade: riprovare dall'ultima mossa salvata, abbandonare la run
   * (con la conferma, che dice cosa prendi), o tornare alla scelta della regione.
   */
  private guastoScalata(e: unknown): void {
    this.fogli.chiudiFoglio();
    const posto = this.run!.posto;
    const lascia = posto === "giorno" ? "Lascia il tentativo" : "Abbandona la run";
    this.t.sopra.innerHTML = `<div class="du-modale du-guasto"><div class="du-velo"></div><div class="du-modale-box riquadro du-pausa" role="alertdialog" aria-labelledby="du-guasto-titolo">
        <h2 id="du-guasto-titolo">Il duello si è inceppato</h2><p>${esc(messaggioGuasto(e))}</p><div class="du-pausa-menu"></div></div></div>`;
    const smetti = menu(this.t.sopra.querySelector<HTMLElement>(".du-pausa-menu")!, [
      { testo: "Riprova", nota: "riapre il duello dall'ultima mossa salvata", azione: () => vai("scalata", { posto }) },
      {
        testo: lascia,
        azione: () => {
          const r = runDelPosto(partita(), posto);
          if (!r) return vai("scalata", { posto });
          void conferma(esc(anteprimaAbbandono(r).testo), { si: lascia, no: "No", pericolo: true }).then((si) => {
            if (si) this.abbandonaRun();
          });
        },
      },
      { testo: "Torna alla scelta della regione", azione: () => vai("regioni") },
    ]);
    this.pulizie.push(smetti);
  }

  /**
   * Abbandona la run (`abbandonaConRiepilogo`: le Monetine dei duelli vinti, niente busta; nella
   * Scalata del giorno un tentativo che conta) e mostra il riepilogo.
   */
  private abbandonaRun(): void {
    const posto = this.run!.posto;
    if (!runDelPosto(partita(), posto)) {
      vai("scalata", { posto });
      return;
    }
    try {
      const r = abbandonaConRiepilogo(partita(), posto);
      aggiorna(() => r.partita);
      vai("scalata", { riepilogo: r.riepilogo });
    } catch (e) {
      console.error(e);
      avviso("La run non si è potuta abbandonare: riprova dalla Scalata.");
    }
  }

  private async intro(): Promise<void> {
    this.modo = "intro";
    this.disegnaComandi();
    const premi = Array.from({ length: PREMI }, () => htmlDorso("du-premio")).join("");
    const box = document.createElement("div");
    box.className = "du-intro";
    box.innerHTML = `
      <i class="du-intro-lampo" aria-hidden="true"></i>
      <div class="du-vs">
        <div class="du-vs-lato du-vs-tu">${htmlRitrattoPersonaggio("giocatore", "du-vs-ritratto")}<b>${esc(this.s.giocatori[0].nome)}</b></div>
        <div class="du-vs-x" aria-hidden="true">VS</div>
        <div class="du-vs-lato du-vs-loro">${htmlRitrattoPersonaggio(spriteDi(this.id), "du-vs-ritratto")}<b>${esc(this.a.nome)}</b><small>${esc(this.a.titolo)}</small></div>
      </div>
      <div class="du-vs-premi"><span class="du-premi-carte">${premi}</span><span>${PREMI} premi a testa: uno per ogni KO</span></div>
      ${this.run ? this.introScalata() : ""}
      ${this.traversata ? `<p class="du-intro-traversata">${esc(NOME_TRAVERSATA)}: ${esc(this.a.nome)} gioca al massimo, con un mazzo nuovo.</p>` : ""}
      <p class="du-intro-testo">${esc(this.a.nome)} accetta la sfida!</p>
      <div class="du-intro-moneta"></div>
      <p class="du-intro-tocca">tocca per andare avanti</p>`;
    this.t.sopra.append(box);
    const testo = box.querySelector<HTMLElement>(".du-intro-testo")!;
    const R = scalaRitmo();
    this.saltato = false;
    // Le durate della presentazione al ritmo di riferimento: col normale la metà. Fino al 13/12/2026
    // erano 1900 / 1300 / 1300 a ritmo pieno, circa 4,5 s prima di vedere il tavolo.
    await this.aspetta(INTRO.attesa * R);
    if (!this.vivo) return;

    const [lancio, ...altre] = this.s.registro;
    // Arreso durante la presentazione: niente moneta e niente frasi, si va dritti all'esito.
    if (this.resa) altre.length = 0;
    testo.textContent = "Una moneta decide chi comincia…";
    this.saltato = false;
    if (lancio?.v === "moneta" && !this.resa) {
      suona("moneta");
      await moneta(box.querySelector<HTMLElement>(".du-intro-moneta")!, lancio.testa, INTRO.moneta * R);
      testo.textContent = lancio.testo;
      this.registra(lancio);
      this.saltato = false;
      if (!this.resa) await this.aspetta(INTRO.frase * R);
    }
    for (const v of altre) {
      if (!this.vivo) return;
      if (this.resa) break;
      testo.textContent = v.testo;
      this.registra(v);
      this.saltato = false;
      await this.aspetta(INTRO.frase * R);
    }
    // Un tocco qui non salta l'attesa (le carte arriverebbero a lampi), la resa e l'uscita sì.
    if (!this.resa) await Promise.race([this.pronte, new Promise<void>((r) => (this.smettiDiAspettare = r))]);
    this.smettiDiAspettare = null;
    if (!this.vivo) return;
    box.classList.add("via");
    // Quanto durano le lastre che escono (`.du-intro.via`, duello.css).
    await new Promise((r) => setTimeout(r, 160));
    box.remove();
  }

  // ── Preparazione ──

  private preparazione(): Promise<void> {
    this.modo = "preparazione";
    this.prep = { attiva: null, panchina: [] };
    this.disegnaPreparazione();
    const basi = basiInMano(this.s.giocatori[0]);
    this.mettiFuoco(elementoMano(this.t, basi[0] ?? 0), false);
    return new Promise<void>((r) => (this.finePreparazione = r));
  }

  /**
   * Il tavolo della preparazione. Le carte posate stanno nei tuoi posti come creature finte (id
   * negativo, `-(indice nella mano + 1)`) col segno «coperta»; in mano restano le altre. Il lato
   * dell'avversario resta vuoto: le sue carte arrivano, coperte, solo dopo «Pronto».
   */
  private disegnaPreparazione(): Disegno {
    const s = this.s;
    const g = s.giocatori[0];
    const finta = (i: number): InGioco => ({ id: -(i + 1), carta: g.mano[i], danni: 0, veleno: false, stato: null, entrataAlTurno: 0 });
    const vista = structuredClone(s);
    vista.giocatori[0].attiva = this.prep.attiva === null ? null : finta(this.prep.attiva);
    vista.giocatori[0].panchina = this.prep.panchina.map(finta);
    this.vista = vista;
    const d = disegnaCampo(this.t, vista, { vuotaAttiva: ["Attiva", "tocca una base"], posate: true, tettoPanchina: PANCHINA_GRATIS, segni: this.segni });
    const basi = basiInMano(g);
    disegnaMano(this.t, g.mano, { giocabili: new Set(basi), nascoste: new Set(indiciPosati(this.prep)), segni: this.segni });
    this.disegnaComandi();
    this.t.radice.dataset.modo = this.modo;
    this.invito(invitoPreparazione(this.prep, basi, this.a.nome));
    this.ripristinaFuoco();
    return d;
  }

  /**
   * Un tocco (o A) in preparazione sulla carta `i` della mano, posata o no: la posa o la riprende.
   * Dopo «Pronto» non fa niente: `this.s` è già lo stato dopo `prepara`, la mano ha perso le carte
   * posate e `i` sarebbe un'altra carta. Una carta ripresa porta con sé il fuoco: il ridisegno lo
   * lascerebbe alla stessa posizione della fila da cui è partita, su un'altra cosa o su niente
   * (dall'attiva finiva sul mazzo, dove A non fa niente; dalla panchina restava in panchina o si
   * perdeva).
   */
  private toccaPreparazione(i: number): void {
    if (this.modo !== "preparazione") return;
    const id = this.s.giocatori[0].mano[i];
    if (id === undefined) return;
    if (!eBase(id)) {
      avviso(motivoNonBase(id));
      return;
    }
    const p = toccaBase(this.prep, i);
    if (!p) {
      avviso(PANCHINA_PIENA);
      return;
    }
    suona("conferma");
    // Dalla mano la carta vola al suo posto: va misurata prima, il ridisegno la toglie dalla mano.
    const da = doveSta(this.prep, i) === "mano" ? elementoMano(this.t, i)?.getBoundingClientRect() : undefined;
    this.prep = p;
    const el = this.disegnaPreparazione().nuove[0];
    if (el) void this.posaInCampo(el, id, da);
    if (doveSta(p, i) === "mano") this.mettiFuoco(elementoMano(this.t, i), false);
  }

  /**
   * Il trascinamento in preparazione: la carta `i` lasciata su `verso`. Arriva già dove l'hai lasciata.
   * Il rilascio può arrivare dopo «Pronto» (il dito trascina, il mouse o la penna premono il tasto):
   * allora non si ridisegna niente, perché lo si farebbe con la mano di dopo `prepara`, dove `i`
   * è un'altra carta (si vedevano per qualche secondo creature sbagliate e quelle dell'avversario
   * scoperte). `clic` già ignora «Pronto» mentre trascini; questa è la seconda serratura.
   */
  private posaPreparazione(i: number, verso: PostoPrep): void {
    if (this.modo !== "preparazione") return;
    this.prep = sposta(this.prep, i, verso);
    for (const el of this.disegnaPreparazione().nuove) void entra(el);
  }

  /**
   * Una carta appena posata col tocco: vola dalla mano (`da`) al suo posto, poi arriva. Il volo dura
   * `DURATE.evoca`: se intanto hai premuto «Pronto» la carta si sta già girando con le altre
   * (`confermaPreparazione` l'ha rimessa in vista), e un `entra` adesso si sovrapporrebbe al giro.
   */
  private async posaInCampo(el: HTMLElement, id: string, da: DOMRect | undefined): Promise<void> {
    if (da) {
      el.style.visibility = "hidden";
      await vola(this.t.strato, htmlCarta(id, { piccola: true, aspetto: aspettoDelLato(0) }), da, el.getBoundingClientRect(), DURATE.evoca, "du-volo-carta");
      el.style.visibility = "";
    }
    if (this.modo !== "preparazione") return;
    void entra(el);
  }

  /**
   * «Pronto»: le tue carte si coprono; quelle dell'avversario arrivano coperte nei suoi posti (le
   * ha già scelte, senza guardare le tue: vedi `preparaIA`; arrivano dopo solo per lo spettacolo);
   * un attimo per vederle tutte di dorso; poi la voce «scoperta» le gira insieme (`mostraVoce`) e
   * il registro va avanti come sempre: la carta in più di chi gioca per secondo, il primo turno.
   * Dopo ogni attesa si guarda se hai lasciato il duello: la resa lo chiude, e qui non si riapre.
   * Una base toccata appena prima di «Pronto» sta ancora volando dalla mano, nascosta nel suo
   * posto (`posaInCampo`): si rimette in vista prima del giro, sennò farebbe il primo mezzo giro
   * invisibile e a fine volo comparirebbe da sola, a faccia in su, mentre le altre si girano. E il
   * suo volo finisce subito: la copia, a faccia in su, volerebbe ancora sopra la carta che si gira.
   */
  private async confermaPreparazione(): Promise<void> {
    const { attiva, panchina } = this.prep;
    if (attiva === null || this.modo !== "preparazione") return;
    let s = prepara(this.s, 0, attiva, panchina);
    const prima = s.registro.length;
    s = preparaIA(s, 1, this.a.livello);
    const voci = s.registro.slice(prima);
    // Le creature finte della preparazione prendono l'id vero: così restano dove sono, senza
    // rientrare. Le regole le numerano nell'ordine in cui le hai posate (`scopri`).
    const g0 = s.giocatori[0];
    const vere = [g0.attiva!, ...g0.panchina];
    const mie: HTMLElement[] = [];
    [attiva, ...panchina].forEach((i, k) => {
      const el = this.t.radice.querySelector<HTMLElement>(`.cr[data-ig="${-(i + 1)}"]`);
      if (!el) return;
      el.dataset.ig = String(vere[k].id);
      el.style.visibility = "";
      mie.push(el);
    });
    // `finish` e non `remove`: `vola` toglie la copia da sé appena l'animazione finisce, e
    // `posaInCampo` riparte subito (trova il modo cambiato e non fa `entra`). In preparazione le
    // sole `.du-volo-carta` sono quelle di `posaInCampo`.
    for (const v of this.t.strato.querySelectorAll<HTMLElement>(".du-volo-carta")) for (const a of v.getAnimations()) a.finish();

    this.s = s;
    try {
      this.salvaRun();
    } catch (e) {
      this.guasto(e);
      return;
    }
    this.modo = "riproduzione";
    this.disegnaComandi();
    const R = scalaRitmo();
    const girata = primaDelleVoci(s, voci);
    const loro = girata.giocatori[1];
    const carteLoro = [loro.attiva!, ...loro.panchina].map((ig) => ig.carta);

    // Le tue si coprono. Di là non è arrivato ancora niente: le carte dell'avversario sono in mano sua.
    const soloTue = structuredClone(girata);
    soloTue.giocatori[1].attiva = null;
    soloTue.giocatori[1].panchina = [];
    soloTue.giocatori[1].mano.push(...carteLoro);
    this.vista = soloTue;
    suona("carta");
    this.mostraTesto("Pronto! Le tue carte si coprono.", 0);
    await gira(mie, () => {
      this.coperte = [0];
      this.disegna();
    });
    this.saltato = false;
    await this.aspetta(350 * R);
    if (!this.vivo || this.resa) return;

    // Quelle dell'avversario escono dalla sua mano e arrivano, coperte, nei suoi posti.
    this.vista = girata;
    this.coperte = [0, 1];
    const { nuove } = this.disegna();
    nuove.forEach((el, k) => void entra(el, k * DURATE.entraFra));
    suona("carta");
    const n = carteLoro.length;
    this.mostraTesto(`${this.a.nome} mette giù ${n === 1 ? "una carta coperta" : `${n} carte coperte`}.`, 1);
    this.saltato = false;
    await this.aspetta((900 + nuove.length * DURATE.entraFra) * R);
    if (!this.vivo || this.resa) return;
    await this.riproduci(voci, null, s);
    this.finePreparazione?.();
    this.finePreparazione = null;
  }

  // ── Turni ──

  /** Aspetta la tua prossima mossa. */
  private scegli(): Promise<Decisione> {
    this.modo = "scelta";
    this.vista = structuredClone(this.s);
    this.disegna();
    this.disegnaComandi();
    const attacchi = possibili(this.s, 0).some((m) => m.a === "attacca");
    this.invito(attacchi ? "Tocca a te: la tua attiva può attaccare. Tocca una carta o una creatura." : "Tocca a te: tocca una carta della mano o una tua creatura.");
    // Il fuoco non resta mai sui comandi: lì, durante la riproduzione, c'era «Avanti», e al suo
    // posto adesso c'è «Fine turno» (una A di troppo finirebbe il turno senza volerlo).
    if (!this.fuoco?.isConnected || this.fuoco.dataset.zona === "comandi") this.mettiFuoco(this.primoFuoco(), false);
    this.sceltaDa = performance.now();
    return this.attendiDecisione();
  }

  private attendiDecisione(): Promise<Decisione> {
    return new Promise<Decisione>((r) => {
      this.risolviScelta = (d) => {
        this.risolviScelta = null;
        r(d);
      };
    });
  }

  private decidi(az: Azione): void {
    this.fogli.chiudiFoglio();
    this.risolviScelta?.(az);
  }

  private async promozione(): Promise<void> {
    this.modo = "promozione";
    this.vista = structuredClone(this.s);
    this.disegna();
    this.disegnaComandi();
    this.invito("La tua attiva è fuori: scegli chi entra in campo dalla panchina.");
    const attesa = this.attendiDecisione();
    this.fogli.apriPromozione();
    const d = await attesa;
    if (d !== "resa" && d !== "via") await this.fai(0, d);
  }

  /**
   * La Nebbia avversaria: scegli tu le carte da scartare, una alla volta (dopo la prima il foglio
   * si riapre finché ne resta da scartare). Come la promozione, il tavolo resta da guardare.
   */
  private async scarto(): Promise<void> {
    this.modo = "scarto";
    this.vista = structuredClone(this.s);
    this.disegna();
    this.disegnaComandi();
    const quante = this.s.daScartare?.quante ?? 1;
    this.invito(quante === 1 ? "Scegli una carta della mano da scartare." : `Scegli ${quante} carte della mano da scartare, una alla volta.`);
    const attesa = this.attendiDecisione();
    this.fogli.apriScarto();
    const d = await attesa;
    if (d !== "resa" && d !== "via") await this.fai(0, d);
  }

  private async mossaAvversario(): Promise<void> {
    this.modo = "riproduzione";
    this.disegnaComandi();
    this.saltato = false;
    await this.aspetta(ritardoMosse());
    if (!this.vivo || this.resa) return;
    let az: Azione;
    try {
      az = mossaIA(this.s, 1, this.a.livello, this.a.piano);
    } catch (e) {
      console.error(e);
      az = possibili(this.s, 1).find((m) => m.a === "passa" || m.a === "promuovi" || m.a === "scarta") ?? { a: "passa" };
    }
    await this.fai(1, az);
  }

  private async fai(lato: Lato, az: Azione): Promise<void> {
    const s0 = this.s;
    let s1: StatoDuello;
    try {
      s1 = esegui(s0, lato, az);
    } catch (e) {
      // Non dovrebbe succedere: le mosse vengono tutte da `possibili`.
      console.error(e);
      if (lato === 0) {
        this.daTrascinamento = null;
        avviso("Questa mossa adesso non si può fare.");
        return;
      }
      s1 = esegui(s0, 1, possibili(s0, 1).find((m) => m.a === "passa" || m.a === "promuovi")!);
    }
    this.s = s1;
    // Nella Scalata la mossa si salva prima di mostrarla: chi chiude a metà animazione la ritrova
    // fatta. Se il salvataggio lancia, il filo del duello si ferma sul guasto (`gioca`).
    this.salvaRun();
    try {
      await this.riproduci(s1.registro.slice(s0.registro.length), { lato, az }, s1);
    } finally {
      this.daTrascinamento = null;
    }
  }

  private async fine(): Promise<void> {
    if (this.run) return this.fineScalata();
    this.modo = "fine";
    this.fogli.chiudiFoglio();
    this.disegnaComandi();
    this.t.radice.dataset.modo = this.modo;
    const esito = this.resa ? "perso" : esitoPerTe(this.s);
    // Si registra SUBITO: se chi gioca chiude la scheda sul riquadro finale, il risultato conta.
    // Col registro, perché le tue evoluzioni contano per gli obiettivi sulle vie.
    const e = this.traversata ? esitoTraversata(partita(), this.id, esito, this.s.registro, this.resa) : { ...esitoDuello(partita(), this.id, esito, this.s.registro, this.resa), cornice: null };
    aggiorna(() => e.partita);
    // La sfida del giorno: si valuta sullo stato FINALE (con la resa non c'è un vincitore, quindi
    // non riesce) e si paga subito, per la stessa ragione dell'esito qui sopra.
    let sfida = "";
    if (this.sfida) {
      const v = valutaSfida(this.sfida, this.s);
      let premio: Premio | null = null;
      if (v.riuscita) {
        const r = vinciSfida(partita(), this.sfida);
        if (r.premio) aggiorna(() => r.partita);
        premio = r.premio;
      }
      const coda = premio ? `<br>${htmlPremio(premio)}` : v.riuscita ? "<br>Nel frattempo però le sfide sono cambiate: questa non dà più premi." : "";
      sfida = `<p class="du-esito-sfida du-esito-sfida--${v.riuscita ? "riuscita" : "fallita"}"><b>${v.riuscita ? "Sfida riuscita!" : "Sfida non riuscita."}</b> ${esc(v.perche)}${coda}</p>`;
    }
    suona(esito === "vinto" ? "vittoria" : "sconfitta");
    musica(esito === "vinto" ? "vittoria" : "sconfitta");

    const titolo = esito === "vinto" ? "Vittoria!" : esito === "perso" ? "Sconfitta" : "Pareggio";
    const motivo = this.resa ? "Ti sei arreso." : (this.s.motivo ?? "");
    const buste = e.buste.length
      ? `<div class="du-esito-premi"><span class="du-esito-buste">${e.buste.map((b) => htmlBusta(b, "du-busta")).join("")}</span><span>${e.buste.length === 1 ? "Una busta da aprire" : `${e.buste.length} buste da aprire`}</span></div>`
      : "";
    const sigillo = !e.sigillo
      ? ""
      : this.traversata
        ? `<div class="du-esito-premi">${htmlSigilloArgento(e.sigillo, "du-esito-sigillo")}<span>Sigillo d'argento ${nomeTipo(e.sigillo)}!</span></div>`
        : `<div class="du-esito-premi">${htmlSigillo(e.sigillo, "du-esito-sigillo")}<span>Sigillo ${nomeTipo(e.sigillo)}!</span></div>`;
    const c = e.cornice;
    const cornice = c ? `<p class="du-esito-cornice"><b>◈ ${esc(c.nome)}</b>: d'ora in poi ${c.carte.length > 1 ? "la portano" : "la porta"} ${esc(c.chiLaPorta)} nell'album.</p>` : "";
    const box = document.createElement("div");
    box.className = `du-esito du-esito--${esito}`;
    box.innerHTML = `<div class="du-velo"></div><div class="du-esito-box riquadro" role="dialog" aria-label="${titolo}">
        <h2>${titolo}</h2><p>${esc(motivo)}</p>${sigillo}${cornice}${buste}
        ${e.conchiglie ? `<p class="du-esito-conchiglie">+${htmlConchiglie(e.conchiglie)}</p>` : ""}${sfida}
        <button type="button" class="bottone primario du-continua">Continua</button></div>`;
    this.t.sopra.append(box);
    // La vittoria si festeggia: i coriandoli cadono dentro il velo, sotto il riquadro.
    if (esito === "vinto") coriandoli(box.querySelector<HTMLElement>(".du-velo")!);
    const pulsante = box.querySelector<HTMLButtonElement>(".du-continua")!;
    // La cornice esce di scena col tavolo: con la tastiera accesa restava d'oro sulla carta dietro
    // l'esito, e i contorni erano due (ricontrollo di 60eb536, F4). Basta togliere la classe: la
    // rimetterebbe `ripristinaFuoco`, che però gira coi ridisegni, e dopo `fine` non ce ne sono.
    this.fuoco?.classList.remove("fuoco");
    pulsante.focus({ preventScroll: true });
    await new Promise<void>((r) => {
      const smetti = ascolta((t) => {
        if (t === "a" || t === "start") via();
      });
      const via = () => {
        smetti();
        r();
      };
      this.pulizie.push(smetti);
      pulsante.addEventListener("click", via);
    });
    if (!this.vivo) return;
    const prima = this.dopo?.dati && typeof this.dopo.dati === "object" ? (this.dopo.dati as Record<string, unknown>) : {};
    let meta: Dopo = { schermo: this.dopo?.schermo ?? "regione", dati: { ...prima, dopoDuello: { avversario: this.id, esito } } };
    // La prima vittoria su Nico in cima al Faro: dopo le buste, i titoli di coda; poi si torna qui.
    // Solo nella prima traversata: nella Seconda, Nico dà la cornice del Faro e basta.
    if (e.primaVittoria && this.id === FINALE && !this.traversata) meta = { schermo: "finale", dati: { dopo: meta } };
    if (e.buste.length) vai("buste", { buste: e.buste, sigillo: e.sigillo, ...(this.traversata ? { argento: true } : {}), dopo: meta });
    else vai(meta.schermo, meta.dati);
  }

  // ───────────────────────────────────────────────────────────────────────────────────────────
  // Mostrare quello che succede
  // ───────────────────────────────────────────────────────────────────────────────────────────

  private async riproduci(voci: Voce[], mossa: Mossa | null, finale: StatoDuello): Promise<void> {
    this.modo = "riproduzione";
    this.colpoDi = null;
    this.fogli.chiudiFoglio();
    this.disegnaComandi();
    this.disegna();
    for (const v of voci) {
      if (!this.vivo || this.resa) return;
      await this.attendiPausa();
      await this.mostraVoce(v, mossa);
    }
    this.spegniAbilita();
    this.vista = structuredClone(finale);
    this.disegna();
  }

  /** Un rettangolo grande come una carta piccola (5:7), centrato su `r` (per far partire un volo). */
  private rettangoloCarta(r: DOMRect, w = 52): DOMRect {
    return new DOMRect(r.left + r.width / 2 - w / 2, r.top + r.height / 2 - w * 0.7, w, w * 1.4);
  }

  /** Da dove parte una carta giocata da `lato`: la carta in mano (tua) o i dorsi dell'avversario. */
  private origine(lato: Lato, mossa: Mossa | null): DOMRect {
    if (lato === 0 && mossa && "mano" in mossa.az) {
      if (this.daTrascinamento) return this.daTrascinamento;
      const el = elementoMano(this.t, mossa.az.mano);
      if (el) return el.getBoundingClientRect();
    }
    return this.rettangoloCarta(this.t.lati[lato].mano.getBoundingClientRect());
  }

  /** Dove arriva una carta pescata: in fondo alla tua mano, o fra i dorsi dell'avversario. */
  private arrivoInMano(lato: Lato): DOMRect {
    if (lato === 1) return this.rettangoloCarta(this.t.lati[1].mano.getBoundingClientRect(), 30);
    const carte = this.t.mano.querySelectorAll<HTMLElement>(".du-carta-mano");
    const ultima = carte[carte.length - 1];
    const box = this.t.mano.getBoundingClientRect();
    if (!ultima) return this.rettangoloCarta(box, 60);
    const r = ultima.getBoundingClientRect();
    return new DOMRect(Math.min(r.right + 6, box.right - r.width), r.top, r.width, r.height);
  }

  private async mostraVoce(v: Voce, mossa: Mossa | null): Promise<void> {
    this.saltato = false;
    this.spegniAbilita();
    // Le abilità e il Branco che hanno cambiato il colpo si cercano sulla vista di PRIMA del colpo,
    // cioè adesso. Il Branco si dice per primo: è l'attacco di chi colpisce.
    const { abilita: spiegate, branco } = this.colpoSpiegato(v);
    const frasi = [branco?.frase ?? "", ...spiegate.map((x) => x.frase)].filter(Boolean).join(" ");
    const R = scalaRitmo();
    const durata = durataAlRitmo(v, frasi ? Math.max(DURATA_ABILITA, durataVoce(v, false)) : durataVoce(v, v.lato === 0 && mossa?.lato === 0), R);
    const inizio = performance.now();
    const t = this.t;
    this.registra(v, frasi);
    this.mostraTesto(frasi ? `${v.testo} ${frasi}` : v.testo, v.lato);
    const suono = suonoDi(v);
    if (suono) suona(suono);
    const applica = (nuoveDa?: number): Disegno => {
      applicaVoce(this.vista, v, mossa);
      return this.disegna(nuoveDa);
    };
    const lato = v.lato;

    switch (v.v) {
      case "scoperta": {
        // Le carte coperte di tutti e due si girano insieme (brief del gameplay nuovo, §2). La vista
        // ha già il campo girato (`primaDelleVoci` la lascia così): a metà giro si toglie il dorso.
        const coperte = [...t.radice.querySelectorAll<HTMLElement>(".cr.cr--coperta")];
        await gira(coperte, () => {
          this.coperte = [];
          applica();
        });
        break;
      }
      case "turno":
        applica();
        striscione(t.strato, lato === 0 ? "Tocca a te" : `Tocca a ${this.a.nome}`, lato === 0 ? "mio" : "suo", Math.max(700, durata), lato === 0 ? 1 : -1);
        break;
      case "pesca": {
        if (lato === null) break;
        const da = t.lati[lato].mazzo.getBoundingClientRect();
        const prima = this.vista.giocatori[lato].mano.length;
        const voli: Promise<void>[] = [];
        for (let k = 0; k < Math.min(v.quante, 4); k++) {
          voli.push(new Promise((r) => setTimeout(r, k * DURATE.pescaFra)).then(() => vola(t.strato, htmlDorso("", lato), da, this.arrivoInMano(lato), DURATE.pesca)));
        }
        await Promise.all(voli);
        applica(prima);
        break;
      }
      case "in-campo": {
        if (lato === null) break;
        const daMano = mossa?.az.a === "panchina" && mossa.lato === lato;
        const da = daMano ? this.origine(lato, mossa) : this.rettangoloCarta(t.lati[lato].mazzo.getBoundingClientRect());
        const { nuove } = applica();
        const el = nuove[0];
        if (el) {
          el.style.visibility = "hidden";
          await vola(t.strato, htmlCarta(v.carta, { piccola: true, aspetto: aspettoDelLato(lato) }), this.rettangoloCarta(da, Math.min(da.width, 70)), el.getBoundingClientRect(), DURATE.evoca, "du-volo-carta");
          el.style.visibility = "";
          void entra(el);
        }
        break;
      }
      case "evolve":
      case "regressione": {
        // Si evolve dal campo, non dalla mano: la tua creatura cambia sul posto (la forma l'hai
        // appena scelta nel foglio). Quella dell'avversario prima si mostra in grande, perché si
        // legga quale via ha preso, poi la carta vola sulla creatura e la creatura diventa lei.
        if (lato === null) break;
        const el = elementoCreatura(t, lato, v.posto);
        if (lato === 1 && v.v === "evolve" && el) {
          const html = htmlCarta(v.carta, { aspetto: aspettoDelLato(lato), ritirata: costoRitirata(this.vista, lato) });
          const mostra = Math.max(800, durata * 0.6);
          const grande = cartaInMostra(t.strato, html, mostra);
          await this.aspetta(mostra * 0.8);
          const da = grande.getBoundingClientRect();
          grande.remove();
          // Ripreso dopo l'attesa: nel frattempo lo schermo può aver cambiato misura.
          const arrivo = (elementoCreatura(t, lato, v.posto) ?? el).getBoundingClientRect();
          await vola(t.strato, html, da, arrivo, DURATE.evolve, "du-volo-carta");
        }
        applica();
        bagliore(t.strato, elementoCreatura(t, lato, v.posto));
        // Le scintille solo per chi cresce (una regressione non si festeggia); ambra per il Risveglio.
        if (v.v === "evolve") scintille(t.strato, elementoCreatura(t, lato, v.posto), abilitaDellaVoce(v) ? "risveglio" : "");
        if (lato === 1 && v.v === "regressione") cartaInMostra(t.strato, htmlCarta(v.carta, { aspetto: aspettoDelLato(lato), ritirata: costoRitirata(this.vista, lato) }), Math.max(900, durata * 0.95));
        // Il Risveglio porta in campo un'abilità: il suo nome sale dalla creatura appena cambiata.
        const nuova = abilitaDellaVoce(v);
        if (nuova) this.annunciaAbilita([{ abilita: nuova, lato, breve: nomeAbilita(nuova), posti: [v.posto] }]);
        break;
      }
      case "aiuto":
        cartaInMostra(t.strato, htmlCarta(v.carta), Math.max(900, durata * 0.95));
        applica();
        break;
      case "attacco": {
        if (lato === null) break;
        const el = elementoCreatura(t, lato, "attiva");
        if (el) numero(t.strato, el, v.attacco, "nome-attacco");
        await slancio(el, lato === 0 ? -1 : 1);
        applica();
        break;
      }
      case "tramonto": {
        // Una volta sola: la scritta grande con quanto vale. Da lì il bonus resta scritto nel giro,
        // accanto alla barra dei messaggi, che si fa notare mentre la scritta se ne va.
        const sc = scrittaTramonto(v.bonus);
        this.scritta = annuncio(t.strato, sc.titolo, sc.sotto, "du-annuncio--tramonto", Math.max(1400, durata));
        applica();
        pop(t.giro);
        break;
      }
      case "evento": {
        // L'annuncio (fine del turno 2) e l'arrivo (fine del turno 4), una volta sola ciascuno: la
        // scritta grande col segno, e il segno accanto al giro che compare o si accende mentre la
        // scritta è su. La scritta si ferma con la pausa (`fermaConLaPausa`): un riquadro aperto
        // la coprirebbe, e chiudendolo non ci sarebbe più.
        const sc = scrittaEvento(v);
        const anim = annuncio(t.strato, sc.titolo, sc.sotto, `du-annuncio--evento du-annuncio--${v.evento}`, Math.max(1400, durata), htmlSegnoEvento(v.evento, "du-annuncio-segno", ""));
        this.scritta = anim;
        this.fermaConLaPausa(anim);
        if (v.momento === "arrivo") this.arrivoMostrato = true;
        applica();
        pop(t.evento);
        break;
      }
      case "danno": {
        if (lato === null) break;
        applica();
        const el = elementoCreatura(t, lato, v.posto);
        if (el) {
          numero(t.strato, el, `−${v.quanto}`, `danno ${v.effetto ?? ""}`);
          scossa(el, v.effetto === "debolezza", t.strato);
          if (v.effetto) setTimeout(() => numero(t.strato, el, v.effetto === "debolezza" ? "Punto debole!" : "Resiste", "nota-effetto"), 220);
        }
        if (branco) this.annunciaBranco(branco);
        if (spiegate.length) this.annunciaAbilita(spiegate);
        break;
      }
      case "cura": {
        if (lato === null) break;
        applica();
        const el = elementoCreatura(t, lato, v.posto);
        if (el) numero(t.strato, el, `+${v.quanto}`, "cura");
        break;
      }
      case "condizione": {
        if (lato === null) break;
        applica();
        const el = elementoCreatura(t, lato, "attiva");
        if (el) {
          numero(t.strato, el, v.condizione === "guarita" ? "Sta bene" : nomeCondizione(v.condizione) + "!", `cond cond-${v.condizione}`);
          if (v.condizione !== "guarita") pop(el.querySelector(`.cr-stato--${v.condizione}`));
        }
        break;
      }
      case "ko": {
        if (lato === null) break;
        const el = elementoCreatura(t, lato, v.posto);
        if (el) {
          numero(t.strato, el, "KO!", "ko");
          await svanisci(el, t.strato);
        }
        applica();
        break;
      }
      case "premio": {
        if (lato === null) break;
        // Come una carta pescata, ma dal posto del premio: il dorso lascia il suo posto vuoto e vola
        // in mano, dalla misura di una carta del mazzo (dalla sua, piccola, crescerebbe anche il bordo).
        const dorso = ultimoPremio(t, lato);
        const prima = this.vista.giocatori[lato].mano.length;
        if (dorso) {
          const da = this.rettangoloCarta(dorso.getBoundingClientRect(), t.lati[lato].mazzo.getBoundingClientRect().width);
          dorso.style.visibility = "hidden";
          await vola(t.strato, htmlDorso("", lato), da, this.arrivoInMano(lato), DURATE.pesca);
        }
        applica(lato === 0 ? prima : undefined);
        break;
      }
      case "mana": {
        if (lato === null) break;
        applica();
        pop(t.lati[lato].punteggio.querySelector(".du-mana"));
        break;
      }
      default: {
        applica();
        // Fotosintesi, Piove su di te e Pesciolini pulitori le racconta un messaggio delle regole:
        // la frase è già nella barra, qui si accende chi porta l'abilità.
        const a = abilitaDellaVoce(v);
        if (a && lato !== null) this.annunciaAbilita([{ abilita: a, lato, breve: nomeAbilita(a) }]);
        break;
      }
    }
    await this.aspetta(Math.max(0, durata - (performance.now() - inizio)));
  }

  /**
   * Cosa ha cambiato il colpo di questa voce (vedi `colpoDi` e `passoDelColpo`): le abilità e il
   * Branco, o niente. Va chiamata una volta per voce, in ordine: segue il filo del colpo.
   */
  private colpoSpiegato(v: Voce): { abilita: AbilitaNelColpo[]; branco: BrancoNelColpo | null } {
    const passo = passoDelColpo(v, this.colpoDi);
    this.colpoDi = passo.chi;
    if (passo.colpo === null || v.v !== "danno") return { abilita: [], branco: null };
    return { abilita: abilitaNelColpo(this.vista, passo.colpo, v.quanto) ?? [], branco: brancoNelColpo(this.vista, passo.colpo, v.quanto) };
  }

  /**
   * Il Branco che ha cambiato un colpo: chi attacca e le compagne che l'hanno fatto si accendono
   * del colore del loro tipo (`cr--branco`; non d'ambra, che dice un'abilità del Risveglio, e il
   * Branco è l'effetto dell'attacco), e da chi attacca sale «Branco +10». Come per le abilità la
   * luce è ferma (si vede anche con «riduci movimento») e la spegne `spegniAbilita`.
   */
  private annunciaBranco(b: BrancoNelColpo): void {
    const t = this.t;
    const att = elementoCreatura(t, b.lato, "attiva");
    const els = [att, ...b.compagne.map((k) => elementoCreatura(t, b.lato, k))].filter((x): x is HTMLElement => !!x);
    for (const el of els) el.classList.add("cr--branco");
    this.accese.push(...els);
    if (att) window.setTimeout(() => numero(t.strato, att, b.breve, "abilita branco"), 300);
  }

  /**
   * Ferma una scritta che va letta (l'evento) finché la pausa dura: la pausa, il registro o un
   * dettaglio aprono un riquadro sopra al tavolo, e senza questo la scritta finiva sotto il
   * riquadro e chiudendolo non c'era più. Si guarda a ogni fotogramma finché la scritta è in scena.
   */
  private fermaConLaPausa(anim: Animation): void {
    const guarda = async () => {
      while (this.vivo && anim.playState !== "finished" && anim.playState !== "idle") {
        if (this.fogli.inPausa) {
          anim.pause();
          await this.attendiPausa();
          if (!this.vivo) return;
          // Una resa dal menu della pausa salta l'attesa e chiude la scritta (`saltaAttesa`) prima
          // che qui si riparta: `play` su una scritta finita la ricomincerebbe da capo.
          if (anim.playState === "paused") anim.play();
        }
        await new Promise((r) => requestAnimationFrame(r));
      }
    };
    void guarda();
  }

  /**
   * Un'abilità che scatta, sul tavolo: chi la porta si accende d'ambra (`cr--abilita`, una luce
   * ferma, quindi anche con «riduci movimento») finché dura la voce (vedi `accese`), e dal primo
   * sale il nome (con quanto ha fatto, se si conta). La frase intera sta nella barra dei messaggi e
   * nel registro. La scritta parte un attimo dopo il numero del danno, e più in alto, così non ci
   * finisce sopra; da una creatura in panchina parte più in basso (`abilita--panchina`), sennò
   * salendo coprirebbe l'attiva che le sta accanto.
   */
  private annunciaAbilita(lista: Array<Pick<AbilitaNelColpo, "abilita" | "lato" | "breve"> & { posti?: Posto[] }>): void {
    const t = this.t;
    for (const x of lista) {
      const els = (x.posti ?? portatori(this.vista, x.lato, x.abilita)).flatMap((p) => elementoCreatura(t, x.lato, p) ?? []);
      for (const el of els) el.classList.add("cr--abilita");
      this.accese.push(...els);
      const primo = els[0];
      const classe = primo?.closest(".du-posto-attiva") ? "abilita" : "abilita abilita--panchina";
      if (primo) window.setTimeout(() => numero(t.strato, primo, x.breve, classe), 300);
    }
  }

  /** Spegne le luci accese da `annunciaAbilita` e `annunciaBranco`: la voce che le aveva accese è finita. */
  private spegniAbilita(): void {
    for (const el of this.accese.splice(0)) el.classList.remove("cr--abilita", "cr--branco");
  }

  /** Ridisegna il tavolo da `vista` (mano compresa) e rimette il fuoco dov'era. */
  private disegna(nuoveDa?: number): Disegno {
    // Le forme che chi è in campo può prendere: pronte prima dell'evoluzione, non durante (vedi
    // `preparaForme`). Dallo stato vero e non dalla vista, che durante le animazioni resta indietro.
    preparaForme(formeRaggiungibili(this.s).flatMap(({ id, lato }) => urlCarta(id, aspettoDelLato(lato)) ?? []));
    const promozione = this.modo === "promozione" || (this.vista.fase === "promozione" && this.vista.daPromuovere.includes(0));
    // Il registro VERO, per la gemma delle Stelle: quello della vista resta alla mossa di prima.
    const d = disegnaCampo(this.t, this.vista, {
      ...(promozione ? { vuotaAttiva: ["Chi entra?", "scegli dalla panchina"] as [string, string] } : { coperte: this.coperte }),
      registro: this.s.registro,
      eventoArrivato: this.arrivoMostrato,
      segni: this.segni,
    });
    const mano = this.vista.giocatori[0].mano;
    if (this.modo === "scelta") {
      const giocabili = new Set(mano.map((_, i) => i).filter((i) => motivoBloccata(this.s, 0, i) === null));
      disegnaMano(this.t, mano, { giocabili, nuoveDa, segni: this.segni });
    } else disegnaMano(this.t, mano, { nuoveDa, segni: this.segni });
    const attiva = elementoCreatura(this.t, 0, "attiva");
    attiva?.classList.toggle("pronta", this.modo === "scelta" && possibili(this.s, 0).some((m) => m.a === "attacca"));
    // Solo le creature che adesso si possono portare all'attiva prendono il dito (`touch-action`
    // nel CSS): sulle altre uno scorrimento fa scorrere il tavolo, come prima.
    if (this.modo === "scelta" || this.modo === "promozione") {
      this.s.giocatori[0].panchina.forEach((_, k) => {
        if (rilasciPanchina(this.s, 0, k).length) elementoCreatura(this.t, 0, k)?.classList.add("trascinabile");
      });
    }
    this.t.radice.dataset.modo = this.modo;
    this.ripristinaFuoco();
    return d;
  }

  private mostraTesto(testo: string, lato: Lato | null): void {
    const m = this.t.messaggio;
    m.classList.remove("invito", "nuovo");
    m.dataset.lato = lato === null ? "" : String(lato);
    this.t.testo.textContent = testo;
    void m.offsetWidth;
    m.classList.add("nuovo");
  }

  /** Un invito a fare qualcosa (non va nel registro). */
  private invito(testo: string): void {
    this.ultimoInvito = testo;
    this.suggerisci(testo);
  }

  /** Come `invito`, ma non resta: è la frase di un momento (mentre trascini una carta). */
  private suggerisci(testo: string): void {
    this.mostraTesto(testo, 0);
    this.t.messaggio.classList.add("invito");
  }

  /** Una riga del registro; `poi` è quello che le abilità hanno cambiato nel colpo (`abilitaDelColpo`). */
  private registra(v: Voce, poi = ""): void {
    const li = document.createElement("li");
    if (v.v === "turno") {
      li.className = "du-reg-turno";
      li.textContent = `Turno ${v.turno} · ${v.lato === 0 ? "tu" : this.a.nome}`;
    } else {
      li.className = `du-reg du-reg--${v.lato ?? "x"}`;
      li.textContent = poi ? `${v.testo} ${poi}` : v.testo;
    }
    const r = this.t.registro;
    r.append(li);
    while (r.children.length > 400) r.firstElementChild!.remove();
    r.parentElement!.scrollTop = r.parentElement!.scrollHeight;
  }

  // ───────────────────────────────────────────────────────────────────────────────────────────
  // Attese, pausa, comandi
  // ───────────────────────────────────────────────────────────────────────────────────────────

  /** Aspetta `ms` (o meno, se chi gioca tocca o preme A), poi l'eventuale pausa. */
  private async aspetta(ms: number): Promise<void> {
    await new Promise<void>((risolvi) => {
      if (!this.vivo || this.saltato || ms <= 0) {
        risolvi();
        return;
      }
      const fatto = () => {
        clearTimeout(timer);
        if (this.salta === fatto) this.salta = null;
        risolvi();
      };
      const timer = window.setTimeout(fatto, ms);
      this.salta = fatto;
    });
    await this.attendiPausa();
  }

  private async attendiPausa(): Promise<void> {
    while (this.fogli.inPausa && this.vivo) await this.fogli.inPausa;
  }

  private saltaAttesa(): void {
    this.saltato = true;
    this.salta?.();
    // `finish` e non `cancel`: `annuncio` toglie l'elemento quando l'animazione finisce.
    this.scritta?.finish();
    this.scritta = null;
  }

  private disegnaComandi(): void {
    const m = this.modo;
    const b = (comando: string, testo: string, classi = "", spento = false, etichetta = "") =>
      `<button type="button" class="bottone ${classi}" data-comando="${comando}" data-zona="comandi" ${spento ? "disabled" : ""} ${etichetta ? `aria-label="${etichetta}"` : ""}>${testo}</button>`;
    let principale: string;
    if (m === "preparazione") principale = b("pronto", "Pronto!", "primario", this.prep.attiva === null);
    else if (m === "scelta") principale = b("fine-turno", "Fine turno", "primario");
    else if (m === "riproduzione" || m === "intro") principale = b("avanti", "Avanti ▸▸");
    else principale = b("fine-turno", "Fine turno", "primario", true);
    // Nella Scalata i ninnoli restano a portata di dito: il loro numero, e un tocco li elenca.
    const n = this.run ? (runDelPosto(partita(), this.run.posto)?.ninnoli.length ?? 0) : 0;
    const ninnoli = this.run ? b("ninnoli", `◆ ${n}`, "du-ninnoli-bottone", m === "fine", `I tuoi ninnoli: ${n}`) : "";
    this.t.comandi.innerHTML = `${b("menu", "☰", "du-menu-bottone", m === "fine", "Menu")}${ninnoli}${b("registro", "Registro", "du-solo-stretto", m === "fine")}${principale}`;
    this.ripristinaFuoco();
  }

  private collegaComandi(): void {
    const r = this.t.radice;
    const clic = (e: MouseEvent) => this.clic(e);
    r.addEventListener("click", clic);
    this.pulizie.push(() => r.removeEventListener("click", clic));

    // Pressione lunga = dettaglio. Il clic che segue il rilascio viene ignorato.
    let timer = 0;
    let partenza: { x: number; y: number } | null = null;
    const annulla = () => {
      clearTimeout(timer);
      partenza = null;
    };
    // Una carta coperta non si guarda da vicino: di quelle dell'avversario si vedrebbe la faccia.
    const quale = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>(".du-tavolo .cr[data-ig]:not(.cr--coperta), .du-tavolo .du-carta-mano");
    // Ogni pressione nuova spegne `ignoraClic`: il clic del rilascio della pressione lunga arriva
    // sempre prima del pointerdown dopo. Spesso quel clic non arriva a consumarlo: chiude il
    // dettaglio (il velo è sotto il dito), si toglie dal documento e `clic` esce prima; o non c'è
    // proprio (il sistema annulla il tocco). Acceso, il flag si mangiava il tocco successivo.
    const giu = (e: PointerEvent) => {
      this.ignoraClic = false;
      if (e.pointerType !== "mouse") r.classList.remove("tastiera");
      const el = quale(e);
      if (!el || e.button !== 0) return;
      partenza = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(() => {
        this.ignoraClic = true;
        this.fogli.dettaglioDi(el);
      }, PRESSIONE_LUNGA);
    };
    const muovi = (e: PointerEvent) => {
      if (partenza && Math.hypot(e.clientX - partenza.x, e.clientY - partenza.y) > 10) annulla();
    };
    const menuContesto = (e: MouseEvent) => {
      // A metà trascinamento (tasto destro, o un dito che si ferma) il dettaglio non si apre.
      if (this.trascina?.attivo) {
        e.preventDefault();
        return;
      }
      const el = quale(e);
      if (!el) return;
      e.preventDefault();
      annulla();
      this.fogli.dettaglioDi(el);
    };
    const mouse = () => r.classList.remove("tastiera");
    // Il modo tastiera lo accende ogni comando e il Tab, a chiunque vadano: in cattura sulla
    // finestra, quindi prima della pila di `ascolta` (il suo ascoltatore è in bolla) e prima che un
    // riquadro chiuso con B rimetta il fuoco sulla cornice. Bastava `tasto`, che però riceve solo i
    // tasti del tavolo: il Tab come primo tasto lasciava l'anello sottile del browser sulle carte e
    // niente sui comandi, e B dopo un clic nella pausa o in un foglio la cornice spenta (ricontrollo
    // di 60eb536, F1).
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Tab" || tastoDi(e)) r.classList.add("tastiera");
    };
    window.addEventListener("keydown", tasti, true);
    // Il Tab sposta il fuoco del documento su un altro elemento del tavolo: la cornice lo segue,
    // così il fuoco resta uno (il verso opposto lo fa `mettiFuoco`).
    const entra = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".du-tavolo [data-zona]");
      if (el && el !== this.fuoco) this.mettiFuoco(el, false);
    };
    r.addEventListener("focusin", entra);
    r.addEventListener("pointerdown", giu);
    r.addEventListener("pointermove", muovi);
    r.addEventListener("pointerup", annulla);
    r.addEventListener("pointercancel", annulla);
    r.addEventListener("contextmenu", menuContesto);
    r.addEventListener("mousedown", mouse);
    this.trascina = new Trascinamento({
      radice: r,
      strato: this.t.strato,
      selettore: ".du-tavolo .du-carta-mano, .du-tavolo .du-lato--0 .cr[data-ig]",
      scorrevole: ".du-mano",
      prendi: (el) => this.presa(el),
      scrivi: (testo) => this.suggerisci(testo ?? this.ultimoInvito),
      quandoParte: () => {
        annulla();
        r.classList.remove("tastiera");
      },
      quandoFinisce: () => {
        // Il clic che il browser manda dopo il rilascio non deve aprire il menu della carta (né
        // riprenderla in preparazione, né saltare l'animazione della mossa appena fatta). Un tempo
        // e non un «prossimo clic»: dopo un gesto breve sul touch il clic può arrivare più tardi,
        // e dopo uno lungo non arriva proprio.
        this.clicFinoA = performance.now() + IGNORA_CLIC_DOPO_GESTO;
      },
    });
    this.pulizie.push(() => this.trascina?.smonta());
    this.pulizie.push(() => {
      annulla();
      r.removeEventListener("pointerdown", giu);
      r.removeEventListener("pointermove", muovi);
      r.removeEventListener("pointerup", annulla);
      r.removeEventListener("pointercancel", annulla);
      r.removeEventListener("contextmenu", menuContesto);
      r.removeEventListener("mousedown", mouse);
      r.removeEventListener("focusin", entra);
      window.removeEventListener("keydown", tasti, true);
    });

    this.pulizie.push(ascolta((tasto) => this.tasto(tasto)));
  }

  private tasto(t: Tasto): void {
    this.t.radice.classList.add("tastiera");
    const m = this.modo;
    if (m === "fine" || this.trascina?.attivo) return;
    if (t === "start") {
      this.fogli.menuPausa();
      return;
    }
    if (m === "intro" || m === "riproduzione") {
      if (t === "a") this.saltaAttesa();
      return;
    }
    if (t === "a") {
      if (m === "scelta" && performance.now() - this.sceltaDa < ATTESA_DOPO_RIPRODUZIONE) return;
      const f = this.fuoco?.isConnected ? this.fuoco : null;
      if (f) f.click();
      else this.mettiFuoco(this.primoFuoco());
    } else if (t !== "b") this.muovi(t);
  }

  /**
   * Ogni clic sul duello passa di qui (tocchi, mouse, e la A da tastiera con `click()`).
   * - Mentre trascini non conta, come la A in `tasto`: un dito può tenere una carta mentre il
   *   mouse (o la penna) preme «Pronto», e il suo rilascio arriverebbe dopo `prepara`.
   * - Un clic dentro un foglio non conta, e nemmeno uno su un elemento che non c'è più: il
   *   gestore di un bottone del foglio («Riprendi», una voce di menu) lo toglie dal documento
   *   prima che il clic risalga fin qui, e `sopra.contains` lo dava per un tocco sul tavolo, cioè
   *   per `saltaAttesa` della riproduzione appena ripartita (la scoperta durava 167 ms invece di 1,3 s).
   * - `ignoraClic` (il rilascio di una pressione lunga) si consuma solo dopo questi controlli: il
   *   clic che chiude il dettaglio esce prima e lo lascia acceso. Lo spegne il pointerdown dopo
   *   (`giu` in `collegaComandi`), sennò il tocco successivo andava perso.
   */
  private clic(e: MouseEvent): void {
    if (this.trascina?.attivo) return;
    const bersaglio = e.target as HTMLElement;
    if (!bersaglio.isConnected || this.t.sopra.contains(bersaglio)) return;
    if (this.ignoraClic) {
      this.ignoraClic = false;
      return;
    }
    // `detail > 0`: solo i clic veri; il tasto A da tastiera fa un `click()` con detail 0.
    if (e.detail > 0 && e.timeStamp < this.clicFinoA) return;
    const el = bersaglio.closest<HTMLElement>("[data-comando], .cr[data-ig], .du-carta-mano, .du-pila, .du-messaggio");
    // Un clic vero (non un A da tastiera) sposta lì anche il fuoco.
    if (el?.dataset.zona && e.detail > 0) this.mettiFuoco(el, false);
    const comando = el?.dataset.comando;
    if (this.modo === "intro" || this.modo === "riproduzione") {
      // Il segno dell'evento si legge anche mentre l'avversario gioca: come il registro, apre un
      // riquadro che ferma la riproduzione.
      if (comando === "menu") this.fogli.menuPausa();
      else if (comando === "ninnoli") this.fogli.elencoNinnoli();
      else if (comando === "registro") this.fogli.apriRegistro();
      else if (comando === "evento") this.fogli.spiegaEvento();
      else this.saltaAttesa();
      return;
    }
    if (!el || this.modo === "fine") return;
    if (comando) {
      this.comando(comando);
      return;
    }
    if (el.classList.contains("cr")) {
      const lato = Number(el.dataset.lato) as Lato;
      const posto: Posto = el.dataset.posto === "attiva" ? "attiva" : Number(el.dataset.posto);
      this.toccaCreatura(lato, posto, el);
    } else if (el.classList.contains("du-carta-mano")) {
      const i = Number(el.dataset.i);
      if (this.modo === "preparazione") this.toccaPreparazione(i);
      else if (this.modo === "scelta") this.fogli.apriMenuMano(i);
      else if (this.modo === "scarto") this.fogli.apriScarto(i);
      else this.fogli.dettaglioCarta(this.vista.giocatori[0].mano[i]);
    } else if (el.dataset.pila === "scarti") this.fogli.elencoScarti(Number(el.dataset.lato) as Lato);
  }

  /**
   * I bottoni della barra dei comandi. «Pronto» fa partire una sequenza asincrona fuori da `gioca`:
   * un suo errore passa da `guasto` come quelli di `gioca`, sennò il duello resterebbe fermo a
   * metà scoperta senza dire niente.
   */
  private comando(c: string): void {
    if (c === "menu") this.fogli.menuPausa();
    else if (c === "ninnoli") this.fogli.elencoNinnoli();
    else if (c === "registro") this.fogli.apriRegistro();
    else if (c === "evento") this.fogli.spiegaEvento();
    else if (c === "pronto") void this.confermaPreparazione().catch((e: unknown) => this.guasto(e));
    else if (c === "fine-turno") this.fogli.chiediFineTurno();
    else if (c === "avanti") this.saltaAttesa();
  }

  private toccaCreatura(lato: Lato, posto: Posto, el: HTMLElement): void {
    if (this.modo === "preparazione") {
      const finto = Number(el.dataset.ig);
      if (lato === 0 && finto < 0) this.toccaPreparazione(-finto - 1);
      return;
    }
    if (lato === 1) this.fogli.dettaglioCreatura(1, posto);
    else if (this.modo === "scelta") this.fogli.apriMenuCreatura(posto);
    else if (this.modo === "promozione" && posto !== "attiva") this.fogli.apriPromozione(posto);
    else this.fogli.dettaglioCreatura(0, posto);
  }

  // ── Trascinamento ──

  /** Cosa succede prendendo `el` (vedi `Trascinamento`): dove può andare, o perché no. */
  private presa(el: HTMLElement): Presa | string | null {
    // Con un foglio o un riquadro aperto il tavolo è coperto: niente da prendere.
    if (this.t.sopra.children.length) return null;
    if (this.modo === "preparazione") return this.presaPreparazione(el);
    const g = this.s.giocatori[0];
    if (el.classList.contains("du-carta-mano")) {
      if (this.modo !== "scelta") return null;
      const i = Number(el.dataset.i);
      const id = g.mano[i];
      if (id === undefined) return null;
      const rilasci = rilasciMano(this.s, 0, i);
      if (!rilasci.length) return motivoBloccata(this.s, 0, i);
      return { fantasma: htmlCarta(id, { piccola: true }), invito: `${carta(id).nome}: lasciala dove si illumina. Fuori dalle luci torna in mano.`, mete: this.mete(rilasci, id) };
    }
    // Una tua creatura: solo dalla panchina al posto dell'attiva.
    if (this.modo !== "scelta" && this.modo !== "promozione") return null;
    const posto = el.dataset.posto;
    if (posto === undefined || posto === "attiva") return null;
    const ig = g.panchina[Number(posto)];
    if (!ig) return null;
    const rilasci = rilasciPanchina(this.s, 0, Number(posto));
    if (!rilasci.length) return this.modo === "scelta" ? (opzioneRitirata(this.s, 0)?.motivo ?? null) : null;
    return { fantasma: fantasmaCreatura(el), invito: `${forma(ig.carta).nome}: portala al posto dell'attiva.`, mete: this.mete(rilasci, ig.carta) };
  }

  /** Le mete sul tavolo per i rilasci di una carta (`id`, per gli aiuti che poi chiedono una scelta). */
  private mete(rilasci: Rilascio[], id: string): Meta[] {
    const fuori: Meta[] = [];
    for (const r of rilasci) {
      const a = r.approdo;
      let el: HTMLElement | null;
      let zone: Meta["zone"];
      let luci: HTMLElement[] | undefined;
      if (a.su === "creatura") el = elementoCreatura(this.t, a.lato, a.posto);
      else if (a.su === "attiva") el = this.t.lati[0].attiva;
      else if (a.su === "panchina") el = this.t.lati[0].panchina;
      else {
        // Un aiuto senza bersaglio sul campo: va bene in qualunque punto del campo (sopra la mano),
        // e il campo intero si illumina: quello che si accende è dove la carta va.
        el = this.t.messaggio;
        luci = [this.t.lati[1].radice, this.t.lati[0].radice];
        zone = () => [this.t.lati[1].radice, this.t.messaggio, this.t.lati[0].radice].map((x) => x.getBoundingClientRect());
      }
      if (!el) continue;
      fuori.push({
        el,
        luci,
        zone,
        testo: r.testo,
        fai: (da) => {
          if (r.azione) {
            this.daTrascinamento = da;
            this.decidi(r.azione);
          } else if (r.bersagli) this.fogli.scegliBersaglio(id, r.bersagli, () => this.suggerisci(this.ultimoInvito));
        },
      });
    }
    return fuori;
  }

  /**
   * In preparazione: una base dalla mano a un posto coperto, o una già posata a un altro posto (si
   * scambiano) o di nuovo in mano. I posti li calcola `rilasciPreparazione`; qui si trova cosa
   * illuminare: l'attiva, la creatura su cui lasciarla, la panchina intera per il primo posto libero.
   */
  private presaPreparazione(el: HTMLElement): Presa | string | null {
    const g = this.s.giocatori[0];
    const sulCampo = el.classList.contains("cr");
    const i = sulCampo ? -Number(el.dataset.ig) - 1 : Number(el.dataset.i);
    const id = g.mano[i];
    if (id === undefined) return null;
    if (!eBase(id)) return motivoNonBase(id);
    const mete: Meta[] = [];
    for (const r of rilasciPreparazione(this.prep, i, (k) => carta(g.mano[k]).nome)) {
      const v = r.verso;
      const meta = v === "mano" ? this.t.mano : v === "attiva" ? this.t.lati[0].attiva : v < this.prep.panchina.length ? elementoCreatura(this.t, 0, v) : this.t.lati[0].panchina;
      if (meta) mete.push({ el: meta, testo: r.testo, fai: () => this.posaPreparazione(i, v) });
    }
    if (!mete.length) return null;
    const nome = carta(id).nome;
    return {
      fantasma: sulCampo ? fantasmaCreatura(el) : htmlCarta(id, { piccola: true }),
      invito: sulCampo ? `${nome}: portala su un altro posto, o sulla mano per riprenderla.` : `${nome}: lasciala dove si illumina. Fuori dalle luci torna in mano.`,
      mete,
    };
  }

  // ── Fuoco da tastiera ──

  private elementiZona(z: Zona): HTMLElement[] {
    return [...this.t.radice.querySelectorAll<HTMLElement>(`.du-tavolo [data-zona="${z}"]`)]
      .filter((el) => !(el as HTMLButtonElement).disabled && el.getClientRects().length > 0)
      .sort((x, y) => x.getBoundingClientRect().left - y.getBoundingClientRect().left);
  }

  private primoFuoco(): HTMLElement | null {
    if (this.modo === "scelta") {
      const giocabile = this.t.mano.querySelector<HTMLElement>(".du-carta-mano.giocabile");
      return giocabile ?? elementoCreatura(this.t, 0, "attiva") ?? this.elementiZona("comandi").pop() ?? null;
    }
    for (const z of ["mano", "mia-panchina", "comandi"] as Zona[]) {
      const v = this.elementiZona(z);
      if (v.length) return v[0];
    }
    return null;
  }

  /**
   * La cornice del fuoco (quello delle frecce) su `el`, e con lei il fuoco del documento: con due
   * fuochi diversi il browser disegnava il suo anello su un elemento e la cornice d'oro su un
   * altro, e i lettori di schermo leggevano quello sbagliato (ricontrollo del passo C, R3). Non
   * quando il fuoco del documento sta in un foglio o in un riquadro: lì comandano loro, e lo
   * rimettono a posto chiudendo. Il contrario (il Tab che sposta il fuoco del documento) lo fa
   * `focusin` in `collegaComandi`.
   */
  private mettiFuoco(el: HTMLElement | null, suono = true): void {
    if (this.fuoco === el) return;
    this.fuoco?.classList.remove("fuoco");
    this.fuoco = el;
    if (!el) return;
    el.classList.add("fuoco");
    const zona = el.dataset.zona as Zona | undefined;
    if (zona) this.fuocoDove = { zona, i: this.elementiZona(zona).indexOf(el) };
    if (this.t.radice.classList.contains("tastiera")) el.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (!this.t.sopra.contains(document.activeElement)) el.focus({ preventScroll: true });
    if (suono) suona("cursore");
  }

  /**
   * Dopo un ridisegno l'elemento col fuoco può essere sparito (la mano si riscrive): lo si ritrova.
   * Se il fuoco del documento è finito sul corpo della pagina (era sull'elemento riscritto, o in
   * un foglio appena chiuso) torna sulla cornice; se è altrove, cioè in un foglio aperto o nel
   * riquadro della fine, resta lì.
   */
  private ripristinaFuoco(): void {
    if (!this.fuoco?.isConnected) {
      this.fuoco = null;
      if (!this.fuocoDove) return;
      const v = this.elementiZona(this.fuocoDove.zona);
      this.fuoco = v[Math.min(this.fuocoDove.i, v.length - 1)] ?? null;
      if (!this.fuoco) return;
    }
    this.fuoco.classList.add("fuoco");
    if (document.activeElement === document.body) this.fuoco.focus({ preventScroll: true });
  }

  private muovi(t: Tasto): void {
    const attuale = this.fuoco?.isConnected ? this.fuoco : null;
    if (!attuale) {
      this.mettiFuoco(this.primoFuoco());
      return;
    }
    const zona = attuale.dataset.zona as Zona;
    if (t === "sinistra" || t === "destra") {
      const v = this.elementiZona(zona);
      const i = v.indexOf(attuale);
      const j = Math.max(0, Math.min(v.length - 1, i + (t === "destra" ? 1 : -1)));
      this.mettiFuoco(v[j] ?? attuale);
      return;
    }
    const verso = t === "su" ? -1 : 1;
    const r = attuale.getBoundingClientRect();
    const x = r.left + r.width / 2;
    for (let k = ZONE.indexOf(zona) + verso; k >= 0 && k < ZONE.length; k += verso) {
      const v = this.elementiZona(ZONE[k]);
      if (!v.length) continue;
      const distanza = (el: HTMLElement) => {
        const q = el.getBoundingClientRect();
        return Math.abs(q.left + q.width / 2 - x);
      };
      this.mettiFuoco(v.reduce((m, el) => (distanza(el) < distanza(m) ? el : m)));
      return;
    }
  }
}

/**
 * Una copia di una creatura sul tavolo, da far seguire al puntatore. Senza `data-ig` e
 * `data-posto`: il tavolo cerca le sue creature con quelli, e la copia non deve risultare.
 */
function fantasmaCreatura(el: HTMLElement): string {
  const copia = el.cloneNode(true) as HTMLElement;
  copia.classList.remove("fuoco", "mirino", "pronta", "in-presa", "meta-ok", "meta-sopra");
  for (const k of ["ig", "posto", "zona", "lato"]) delete copia.dataset[k];
  copia.removeAttribute("aria-label");
  return copia.outerHTML;
}

/** Il riquadro di quando il duello non può cominciare (niente partita, niente mazzo valido…). */
function nonSiPuo(sezione: HTMLElement, testo: string, dopo: Dopo | undefined): void {
  sezione.innerHTML = `<div class="du-nonsipuo"><div class="riquadro"><p>${esc(testo)}</p><button type="button" class="bottone primario">Torna indietro</button></div></div>`;
  sezione.querySelector("button")!.addEventListener("click", () => vai(dopo?.schermo ?? (haPartita() ? "regione" : "titolo"), dopo?.dati));
}

const duello: Schermata = (sezione, dati: DatiDuello | undefined) => {
  const id = dati?.avversario ?? "";
  const dopo = dati?.dopo;
  if (!haPartita()) return nonSiPuo(sezione, "Non c'è una partita in corso.", dopo);
  if (dati?.scalata) {
    const posto = dati.posto ?? "normale";
    const d = duelloDellaRun(partita(), posto);
    // La run non è (più) in un duello: la Scalata sa dove mandarti. Mai `vai` dentro il montaggio.
    if (!d) {
      setTimeout(() => vai("scalata", { posto }));
      return;
    }
    const sd = new SchermoDuello(sezione, d.sfidante.id, { schermo: "scalata", dati: { posto } }, [...runDelPosto(partita(), posto)!.mazzo], undefined, d);
    return () => sd.smonta();
  }
  try {
    if (dati?.traversata) sfidanteTraversata(id);
    else cercaAvversario(id);
  } catch {
    return nonSiPuo(sezione, "Questo sfidante non esiste.", dopo);
  }
  const aperta = traversataAperta(partita());
  if (dati?.traversata && !aperta.si) return nonSiPuo(sezione, aperta.perche, dopo);
  const mazzo = mazzoInUso(partita());
  if (!mazzo) return nonSiPuo(sezione, "Ti serve un mazzo valido per duellare: sistemalo in «Mazzi».", dopo);
  // Una sfida vale solo contro il suo sfidante: dati sbagliati non devono pagare un premio.
  const sfida = dati?.sfida && dati.sfida.avversario === id ? dati.sfida : undefined;
  const d = new SchermoDuello(sezione, id, dopo, mazzo, sfida, undefined, !!dati?.traversata);
  return () => d.smonta();
};

export const SCHERMATE: Record<string, Schermata> = { duello };
