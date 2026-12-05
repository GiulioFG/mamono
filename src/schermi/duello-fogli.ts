import { carta, cartaCreatura, scrittaDanno, tipoEnergia } from "../carte/carte.ts";
import { POSTI_PANCHINA, possibili, prendi, pvRimasti, type Azione, type Lato, type Posto, type StatoDuello } from "../duello/regole.ts";
import { coloreDi } from "../grafica/icone.ts";
import { esc } from "./app.ts";
import { aspettoDelLato, htmlArte, htmlCarta, htmlCosto, htmlEnergia, type QualeAspetto } from "./carta-vista.ts";
import { elementoCreatura, type Tavolo } from "./duello-campo.ts";
import {
  condizioni,
  debolezzaResistenza,
  dove,
  nomeCondizione,
  opzioneRitirata,
  opzioniAttacco,
  scelteMano,
  scelteSuCreatura,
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
export type Modo = "intro" | "preparazione" | "scelta" | "riproduzione" | "promozione" | "fine";

/** Quello che i fogli chiedono alla schermata del duello. */
export interface ContestoFogli {
  readonly t: Tavolo;
  /** Lo stato vero (le scelte si calcolano su questo). */
  stato(): StatoDuello;
  /** Lo stato che si vede (i dettagli mostrano questo: durante la riproduzione resta indietro). */
  vista(): StatoDuello;
  modo(): Modo;
  /** La tua mossa: chiude il foglio e la passa al filo del duello. */
  decidi(az: Azione): void;
  arrenditi(): void;
}

const REGOLE = `
  <h2>Regole in breve</h2>
  <ul class="du-regole">
    <li><b>Come si vince.</b> Prendi l'ultimo premio, oppure lascia l'avversario senza creature in campo o senza carte da pescare.</li>
    <li><b>Il tuo turno.</b> Peschi una carta, poi nell'ordine che vuoi: metti creature Base in panchina (al massimo ${POSTI_PANCHINA}), evolvi, dai <i>una</i> energia, giochi gli aiuti che vuoi, al massimo una ritirata. Il turno finisce quando attacchi o quando premi «Fine turno».</li>
    <li><b>Evoluzioni.</b> Si giocano sopra la creatura giusta, ma non nel primo turno di nessuno dei due e non su chi è entrato in campo nello stesso turno.</li>
    <li><b>Attacchi.</b> Si pagano con le energie attaccate (la stella vale qualsiasi energia). Sul punto debole i danni raddoppiano; la resistenza ne toglie 20.</li>
    <li><b>Ritirata.</b> Scarta tante energie quante ne chiede la carta e scambia l'attiva con una della panchina.</li>
    <li><b>KO.</b> Chi manda KO una creatura prende un premio; chi l'ha persa sceglie una nuova attiva dalla panchina.</li>
    <li><b>Condizioni</b> (solo sull'attiva; tornare in panchina o evolvere le toglie): <i>Veleno</i> 10 danni a ogni fine turno · <i>Sonno</i> niente attacchi né ritirate, a fine turno una moneta può svegliarla · <i>Paralisi</i> ferma per un turno · <i>Confuso</i> quando attacca lancia una moneta: con croce si fa 20 danni e l'attacco salta.</li>
  </ul>`;

export class FogliDuello {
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

  chiudiFoglio(): void {
    this.chiudiFoglioAperto?.();
    this.chiudiFoglioAperto = null;
    this.mira(null);
  }

  /**
   * Un foglio dal basso con un'anteprima (una carta) e un menu. Il menu prende i tasti finché è
   * aperto; B, un tocco fuori o la voce «Chiudi» lo chiudono.
   */
  private apriFoglio(o: {
    titolo: string;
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
        <h2 class="du-foglio-titolo">${o.titolo}</h2>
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
    if (box && (box.firstElementChild as HTMLElement | null)?.dataset.carta !== id) box.innerHTML = htmlCarta(id, { aspetto: aspettoDelLato(lato) });
  }

  /** Illumina una creatura sul tavolo (quella di cui parla la voce scelta nel menu). */
  private mira(m: Mira | null | undefined): void {
    this.c.t.radice.querySelectorAll(".cr.mirino").forEach((el) => el.classList.remove("mirino"));
    if (m) elementoCreatura(this.c.t, m.lato, m.posto)?.classList.add("mirino");
  }

  /** Una voce di menu con la miniatura della carta davanti al nome (`testo` va già protetto). */
  private conMini(id: string, testo: string): string {
    const c = carta(id);
    return `<span class="du-con-mini"><span class="du-mini" style="--tipo:${c.genere === "aiuto" ? "#c9b48a" : coloreDi(c.tipo)}">${htmlArte(id)}</span><span>${testo}</span></span>`;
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
        else if (c.bersagli) this.apriBersagli(id, c.bersagli, () => this.apriMenuMano(i));
      },
    }));
    voci.push({ testo: "Chiudi", azione: () => this.chiudiFoglio() });
    this.apriFoglio({
      titolo: esc(carta(id).nome),
      anteprima: htmlCarta(id),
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
    this.apriBersagli(aiuto, bersagli, () => {
      this.chiudiFoglio();
      tornaIndietro();
    });
  }

  private apriBersagli(aiuto: string, bersagli: SceltaBersaglio[], indietro: () => void): void {
    const voci: VoceMenu[] = bersagli.map((b) => ({
      testo: this.conMini(b.carta, esc(b.testo)),
      nota: b.nota ? esc(b.nota) : undefined,
      azione: () => this.c.decidi(b.azione),
    }));
    voci.push({ testo: "Indietro", azione: indietro });
    this.apriFoglio({
      titolo: `${esc(carta(aiuto).nome)}: su cosa?`,
      anteprima: htmlCarta(bersagli[0].carta, { aspetto: aspettoDelLato(bersagli[0].mira?.lato) }),
      voci,
      indietro,
      quandoScegli: (k) => {
        const b = bersagli[k];
        this.mira(b?.mira);
        if (b) this.anteprima(b.carta, b.mira?.lato);
      },
    });
  }

  apriMenuCreatura(posto: Posto): void {
    const g = this.c.stato().giocatori[0];
    const ig = prendi(g, posto);
    if (!ig) return;
    const c = cartaCreatura(ig.carta);
    const voci: VoceMenu[] = [];
    if (posto === "attiva") {
      for (const o of opzioniAttacco(this.c.stato(), 0)) {
        const a = o.attacco;
        const parti: string[] = [];
        if (o.testo) parti.push(esc(o.testo));
        if (o.effetto === "protetta") parti.push("<b>Il difensore è al riparo: niente danni.</b>");
        else if (o.previsto > 0) {
          const extra = o.effetto === "debolezza" ? " · <b class='du-debole'>×2 punto debole</b>" : o.effetto === "resistenza" ? " · −20 resistenza" : "";
          parti.push(`danno previsto <b>${o.previsto}</b>${extra}`);
        }
        if (!o.azione) {
          parti.push(o.mancano.length && s0(o.motivo).startsWith("Manc") ? `<span class="du-mancano">mancano ${o.mancano.map((r) => htmlEnergia(r)).join("")}</span>` : esc(s0(o.motivo)));
        }
        voci.push({
          testo: `<span class="du-att">${htmlCosto(a.costo)}<span class="du-att-nome">${esc(a.nome)}</span><span class="du-att-danno">${scrittaDanno(a)}</span></span>`,
          nota: parti.join("<br>"),
          spenta: !o.azione,
          azione: () => {
            if (o.azione) this.c.decidi(o.azione);
          },
        });
      }
      const r = opzioneRitirata(this.c.stato(), 0);
      if (r) {
        const costo = r.costo ? `<span class="costo">${Array.from({ length: r.costo }, () => htmlEnergia("incolore")).join("")}</span>` : "";
        voci.push({
          testo: `<span class="du-att">${costo}<span class="du-att-nome">Ritirata</span></span>`,
          nota: r.motivo ? esc(r.motivo) : r.costo ? `scarta ${r.costo === 1 ? "un'energia" : `${r.costo} energie`} e scambia con la panchina` : "gratis: scambia con la panchina",
          spenta: !r.mosse.length,
          azione: () => this.apriRitirata(),
        });
      }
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
    this.apriFoglio({
      titolo: `${esc(c.nome)} <small>${dove(posto)} · PV ${pvRimasti(ig)}/${c.pv}</small>`,
      anteprima: htmlCarta(ig.carta),
      voci,
      indietro: () => this.chiudiFoglio(),
      classe: posto === "attiva" ? "du-foglio--attacchi" : "",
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
      anteprima: htmlCarta(r.mosse[0].carta),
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
      const c = cartaCreatura(ig.carta);
      return {
        testo: this.conMini(ig.carta, esc(c.nome)),
        nota: `PV ${pvRimasti(ig)}/${c.pv} · ${ig.energie.length === 1 ? "1 energia" : `${ig.energie.length} energie`}`,
        azione: () => this.c.decidi(m),
      };
    });
    voci.push({ testo: "Guarda il tavolo", azione: () => this.chiudiFoglio() });
    const iniziale = Math.max(0, mosse.findIndex((m) => m.panchina === posto));
    this.apriFoglio({
      titolo: "Chi entra in campo?",
      anteprima: htmlCarta(g.panchina[mosse[iniziale].panchina].carta),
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
    nota.textContent = `${carta(attiva.carta).nome} potrebbe ancora attaccare.`;
    this.c.t.sopra.querySelector(".du-foglio-titolo")?.after(nota);
  }

  /**
   * Un riquadro sopra a tutto (dettaglio, registro, pausa). Mentre è aperto le mosse
   * dell'avversario aspettano. Si chiude con un tocco fuori e, se `tasti`, con A, B o START.
   */
  private modale(contenuto: string, o: { classe?: string; tasti?: boolean; quandoChiudi?: () => void } = {}): { box: HTMLElement; chiudi: () => void } {
    const box = document.createElement("div");
    box.className = `du-modale ${o.classe ?? ""}`;
    box.innerHTML = `<div class="du-velo"></div><div class="du-modale-box" role="dialog">${contenuto}</div>`;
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
      if (Number(el.dataset.ig) < 0) this.dettaglioCarta(el.dataset.carta);
      else this.dettaglioCreatura(lato, posto);
    } else this.dettaglioCarta(this.c.vista().giocatori[0].mano[Number(el.dataset.i)]);
  }

  dettaglioCarta(id: string | undefined, aspetto?: QualeAspetto): void {
    if (!id) return;
    const { box, chiudi } = this.modale(`<div class="du-dettaglio">${htmlCarta(id, { aspetto })}</div>`, { classe: "du-modale--carta" });
    box.querySelector(".du-dettaglio")!.addEventListener("click", chiudi);
  }

  dettaglioCreatura(lato: Lato, posto: Posto): void {
    const g = this.c.vista().giocatori[lato];
    const ig = prendi(g, posto);
    if (!ig) return;
    const c = cartaCreatura(ig.carta);
    const conds = condizioni(ig);
    const protetta = (ig.protettaFinoAlTurno ?? -1) >= this.c.vista().turno;
    const righe = [
      `<p><b>PV ${pvRimasti(ig)}/${c.pv}</b>${ig.danni ? ` · ${ig.danni} danni addosso` : ""}</p>`,
      `<p>Energie: ${ig.energie.length ? ig.energie.map((e) => htmlEnergia(tipoEnergia(e))).join("") : "nessuna"}</p>`,
      conds.length ? `<p>Condizioni: ${conds.map((k) => `<span class="cr-stato cr-stato--${k}">${nomeCondizione(k)}</span>`).join(" ")}</p>` : "",
      protetta ? `<p><span class="cr-stato cr-stato--protetta">Riparo</span> non subisce attacchi fino alla fine del prossimo turno avversario.</p>` : "",
      ig.sotto.length ? `<p>Si è evoluta da ${ig.sotto.map((x) => esc(carta(x).nome)).join(", ")}.</p>` : "",
      `<p class="du-dettaglio-piccolo">${lato === 0 ? "Tua" : `Di ${esc(g.nome)}`}, ${dove(posto)} · ${debolezzaResistenza(ig.carta)} · ritirata ${c.ritirata}</p>`,
    ];
    const { box, chiudi } = this.modale(`<div class="du-dettaglio">${htmlCarta(ig.carta, { aspetto: aspettoDelLato(lato) })}<div class="du-dettaglio-stato riquadro">${righe.join("")}</div></div>`, {
      classe: "du-modale--carta",
    });
    box.querySelector(".du-dettaglio")!.addEventListener("click", chiudi);
  }

  elencoScarti(lato: Lato): void {
    const g = this.c.vista().giocatori[lato];
    const chi = lato === 0 ? "I tuoi scarti" : `Gli scarti di ${esc(g.nome)}`;
    const carte = [...g.scarti].reverse();
    const elenco = carte.length
      ? `<div class="du-griglia">${carte.map((id) => `<button type="button" class="du-griglia-carta" data-carta="${id}">${htmlCarta(id, { piccola: true, aspetto: aspettoDelLato(lato) })}</button>`).join("")}</div>`
      : `<p>La pila è vuota.</p>`;
    const { box } = this.modale(`<div class="riquadro du-elenco"><h2>${chi} <small>(${carte.length}, l'ultima per prima)</small></h2>${elenco}</div>`, { classe: "du-modale--elenco" });
    box.querySelectorAll<HTMLElement>(".du-griglia-carta").forEach((b) => b.addEventListener("click", () => this.dettaglioCarta(b.dataset.carta, aspettoDelLato(lato))));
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
    this.modaleConMenu("Pausa", "", (chiudi) => [
      { testo: "Riprendi", azione: chiudi },
      {
        testo: "Regole in breve",
        azione: () => {
          const r = this.modale(`<div class="riquadro du-elenco">${REGOLE}<button type="button" class="bottone">Ho capito</button></div>`, { classe: "du-modale--elenco" });
          r.box.querySelector("button")!.addEventListener("click", r.chiudi);
        },
      },
      { testo: "Arrenditi", nota: "conta come una sconfitta", azione: () => this.confermaResa(chiudi) },
    ]);
  }

  private confermaResa(chiudiPausa: () => void): void {
    this.modaleConMenu("Arrendersi?", "Il duello finisce qui e conta come una sconfitta.", (chiudi) => [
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

/** Una stringa facoltativa, vuota se manca. */
function s0(x: string | undefined): string {
  return x ?? "";
}
