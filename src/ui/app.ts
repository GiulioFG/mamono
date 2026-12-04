import { carta, descrivi, type Carta } from "../dati/carte.ts";
import { INIZIALI, creatura } from "../dati/creature.ts";
import { PIANO_BOSS, nodo } from "../motore/mappa.ts";
import {
  CURA_RIPOSO,
  aggiornaScontro,
  concludiScontro,
  decidiSquadraPiena,
  entra,
  nuovaRun,
  pianoAttuale,
  raggiungibili,
  riposa,
  scegliRicompensa,
  type StatoRun,
} from "../motore/run.ts";
import {
  ENERGIA_PER_TURNO,
  SOGLIA_CATTURA,
  catturabile,
  dannoPrevisto,
  fineTurno,
  giocaCarta,
  inCampo,
  intenzioneNemico,
  puoGiocare,
  type Combattente,
  type MembroSquadra,
  type StatoScontro,
} from "../motore/scontro.ts";
import { COLORE, ritratto } from "./ritratto.ts";
import { cancella, carica, salva } from "./salvataggio.ts";

/**
 * L'interfaccia. Una schermata per ogni fase della run, ridisegnata per intero a ogni cambio di
 * stato: per un gioco a turni è abbastanza veloce e toglie un'intera classe di errori (pezzi di
 * schermo rimasti indietro rispetto allo stato).
 *
 * Le regole stanno TUTTE in `motore/`: qui si leggono e si chiede di applicarle, mai si calcola un
 * danno a mano. Dopo ogni azione la run si salva (`salvataggio.ts`).
 *
 * `innerHTML` è sicuro finché tutto il testo arriva da `dati/` (scritto da noi). Il giorno in cui
 * entra testo scritto dal giocatore (per esempio un soprannome alla creatura) va fatto l'escape.
 */
export function avvia(radice: HTMLElement): void {
  let run: StatoRun | null = null;
  /** Lo scontro prima dell'ultima azione: serve a far «sussultare» chi ha appena perso PV. */
  let precedente: StatoScontro | null = null;
  let avviso: string | null = null;

  const disegna = () => {
    radice.innerHTML = run === null ? htmlInizio(carica()) : htmlRun(run, precedente, avviso);
    if (run?.fase.tipo === "mappa") {
      radice.querySelector(".nodo.raggiungibile")?.scrollIntoView({ block: "center" });
    }
  };

  /** Ogni cambio della run passa da qui: salva, azzera l'avviso e ridisegna. */
  const imposta = (nuova: StatoRun) => {
    precedente = run?.fase.tipo === "scontro" && nuova.fase.tipo === "scontro" ? run.fase.scontro : null;
    run = nuova;
    avviso = null;
    salva(run);
    disegna();
  };

  const gioca = (indice: number) => {
    if (run?.fase.tipo !== "scontro") return;
    const sc = run.fase.scontro;
    const verifica = puoGiocare(sc, indice);
    if (verifica.ok) imposta(aggiornaScontro(run, giocaCarta(sc, indice)));
    else if (sc.mano[indice] !== undefined) {
      precedente = sc; // nessun sussulto: lo stato non è cambiato
      avviso = verifica.motivo;
      disegna();
    }
  };

  const passa = () => {
    if (run?.fase.tipo === "scontro" && run.fase.scontro.esito === "in-corso") {
      imposta(aggiornaScontro(run, fineTurno(run.fase.scontro)));
    }
  };

  const continua = () => {
    if (run?.fase.tipo === "scontro" && run.fase.scontro.esito !== "in-corso") imposta(concludiScontro(run));
  };

  radice.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-azione]");
    if (!el) return;
    const d = el.dataset;
    switch (d.azione) {
      case "scegli": {
        if (carica() && !confirm("C'è una partita in corso: vuoi abbandonarla e ricominciare?")) return;
        // L'unico punto in cui si usa Math.random: il seme della run. Da qui in poi tutto il caso
        // passa dal seme dentro lo stato.
        imposta(nuovaRun(Math.floor(Math.random() * 2 ** 31), d.id!));
        break;
      }
      case "riprendi": {
        const salvata = carica();
        if (salvata) {
          precedente = null;
          run = salvata;
          disegna();
        }
        break;
      }
      case "entra":
        if (run) imposta(entra(run, d.id!));
        break;
      case "gioca":
        gioca(Number(d.i));
        break;
      case "fine-turno":
        passa();
        break;
      case "continua":
        continua();
        break;
      case "prendi":
        if (run) imposta(scegliRicompensa(run, d.id!));
        break;
      case "salta":
        if (run) imposta(scegliRicompensa(run, null));
        break;
      case "libera":
        if (run) imposta(decidiSquadraPiena(run, Number(d.i)));
        break;
      case "lascia":
        if (run) imposta(decidiSquadraPiena(run, null));
        break;
      case "riposa":
        if (run) imposta(riposa(run));
        break;
      case "nuova-partita":
        cancella();
        run = null;
        disegna();
        break;
    }
  });

  // Da computer: 1-9 giocano la carta in quella posizione, E (o spazio) chiude il turno,
  // Invio a scontro finito va avanti.
  document.addEventListener("keydown", (e) => {
    if (run?.fase.tipo !== "scontro" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (run.fase.scontro.esito !== "in-corso") {
      if (e.key === "Enter") continua();
      return;
    }
    if (/^[1-9]$/.test(e.key)) gioca(Number(e.key) - 1);
    else if (e.key === "e" || e.key === "E" || e.key === " ") {
      e.preventDefault();
      passa();
    }
  });

  disegna();
}

// ─────────────────────────── inizio ───────────────────────────

function htmlInizio(salvata: StatoRun | null): string {
  const riprendi = salvata
    ? `<section class="riprendi">
        <div>
          <h2>Partita in corso</h2>
          <p>${salvata.squadra.map((m) => creatura(m.creatura).nome).join(", ")} · piano ${Math.max(0, pianoAttuale(salvata)) + 1} di ${PIANO_BOSS + 1}</p>
        </div>
        <button class="primario" data-azione="riprendi">Continua</button>
      </section>`
    : "";

  const schede = INIZIALI.map((id) => {
    const c = creatura(id);
    const carte = c.carte
      .map((cid) => {
        const k = carta(cid);
        return `<li><b>${k.nome}</b> <span class="costo-mini">${k.costo}</span> ${descrivi(k)}</li>`;
      })
      .join("");
    return `<article class="iniziale" style="--tipo:${COLORE[c.tipo]}">
      <div class="ritratto">${ritratto(c)}</div>
      <h2>${c.nome}</h2>
      <p class="sotto"><span class="chip">${c.tipo}</span> ${c.pv} PV</p>
      <ul>${carte}</ul>
      <button class="${salvata ? "" : "primario"}" data-azione="scegli" data-id="${c.id}">Parti con ${c.nome}</button>
    </article>`;
  }).join("");

  return `<div class="pagina">
    <header class="titolo">
      <h1>Creature</h1>
      <p>Attraversa la valle, cattura creature, sconfiggi chi la custodisce.</p>
    </header>
    ${riprendi}
    <h2 class="sezione">${salvata ? "Oppure ricomincia" : "Scegli la creatura con cui partire"}</h2>
    <div class="iniziali">${schede}</div>
    <details class="regole">
      <summary>Come si gioca</summary>
      <ul>
        <li>Sulla <b>mappa</b> sali di piano in piano scegliendo la strada: ogni nodo mostra già chi incontrerai, o un riposo. In cima c'è il boss.</li>
        <li>In scontro hai <b>${ENERGIA_PER_TURNO} di energia</b> a turno e peschi 5 carte. Ogni carta costa l'energia scritta nel cerchio.</li>
        <li>La creatura selvatica ti mostra <b>in anticipo</b> la sua prossima mossa: decidi se attaccare o difenderti. Il <b>blocco</b> para i danni fino al tuo turno successivo.</li>
        <li>I tipi girano in cerchio: brace → germoglio → pietra → tuono → marea → ombra → brace. Chi batte il successivo fa ×1,5, al contrario ×0,5.</li>
        <li>Porta la selvatica al <b>25% dei PV</b> o meno (la tacca sulla barra) e gioca <b>Cattura</b>: entra in squadra (al massimo 3) e porta le sue carte nel mazzo.</li>
        <li>Combatte una creatura alla volta: se va KO entra la successiva. I PV restano da uno scontro all'altro; il <b>riposo</b> cura il ${Math.round(CURA_RIPOSO * 100)}% e rialza chi è KO.</li>
        <li>Dopo ogni scontro vinto scegli una carta da aggiungere al mazzo.</li>
        <li>Da computer: tasti <kbd>1</kbd>–<kbd>9</kbd> per le carte, <kbd>E</kbd> per finire il turno, <kbd>Invio</kbd> per andare avanti.</li>
      </ul>
    </details>
  </div>`;
}

// ─────────────────────────── la run ───────────────────────────

function htmlRun(run: StatoRun, precedente: StatoScontro | null, avviso: string | null): string {
  const f = run.fase;
  switch (f.tipo) {
    case "mappa":
      return htmlMappa(run);
    case "scontro":
      return htmlScontro(run, f.scontro, precedente, avviso);
    case "ricompensa":
      return pagina(
        run,
        `${f.messaggio ? `<p class="evento">${f.messaggio}</p>` : ""}
        <h2 class="sezione">Scegli una carta da aggiungere al mazzo</h2>
        <div class="offerta">${f.carte.map((id) => htmlFaccia(carta(id), { azione: "prendi", id })).join("")}</div>
        <p class="centro"><button data-azione="salta">Salta: non prendo niente</button></p>`,
      );
    case "squadra-piena": {
      const nuova = creatura(f.nuova);
      const membri = run.squadra
        .map(
          (m, i) => `<article class="scheda-membro" style="--tipo:${COLORE[creatura(m.creatura).tipo]}">
            ${htmlMembro(m)}
            <p class="carte-membro">${creatura(m.creatura).carte.map((c) => carta(c).nome).join(" · ")}</p>
            <button data-azione="libera" data-i="${i}">Libera ${creatura(m.creatura).nome}</button>
          </article>`,
        )
        .join("");
      return pagina(
        run,
        `<p class="evento">Hai catturato <b>${nuova.nome}</b>, ma la squadra è al completo.</p>
        <article class="scheda-membro nuova" style="--tipo:${COLORE[nuova.tipo]}">
          ${htmlMembro({ creatura: nuova.id, pv: Math.ceil(nuova.pv / 2), pvMax: nuova.pv })}
          <p class="carte-membro">${nuova.carte.map((c) => carta(c).nome).join(" · ")}</p>
        </article>
        <h2 class="sezione">Chi liberi per farle posto? Con lei se ne vanno anche le sue carte.</h2>
        <div class="membri">${membri}</div>
        <p class="centro"><button data-azione="lascia">Lascia andare ${nuova.nome}</button></p>`,
      );
    }
    case "riposo": {
      const righe = run.squadra
        .map((m) => {
          const dopo = Math.min(m.pvMax, m.pv + Math.ceil(m.pvMax * CURA_RIPOSO));
          return `<li>${creatura(m.creatura).nome}: ${m.pv} → <b>${dopo}</b> PV${m.pv === 0 ? " (si rialza)" : ""}</li>`;
        })
        .join("");
      return pagina(
        run,
        `<div class="riposo">
          <div class="fuoco" aria-hidden="true">☾</div>
          <h2>Un posto tranquillo</h2>
          <p>La squadra recupera il ${Math.round(CURA_RIPOSO * 100)}% dei PV, e chi era fuori combattimento si rialza.</p>
          <ul>${righe}</ul>
          <button class="primario" data-azione="riposa">Riposa</button>
        </div>`,
      );
    }
    case "fine": {
      const vinta = f.esito === "vinta";
      return pagina(
        run,
        `<div class="fine-run ${vinta ? "vinta" : "persa"}">
          <h2>${vinta ? "Hai attraversato la valle!" : "La run finisce qui"}</h2>
          <p>${vinta ? "Il custode è stato sconfitto." : `Sei arrivato al piano ${pianoAttuale(run) + 1} di ${PIANO_BOSS + 1}.`}</p>
          <dl>
            <div><dt>Scontri vinti</dt><dd>${run.statistiche.vittorie}</dd></div>
            <div><dt>Catture</dt><dd>${run.statistiche.catture}</dd></div>
            <div><dt>Carte nel mazzo</dt><dd>${run.mazzo.length}</dd></div>
          </dl>
          <button class="primario" data-azione="nuova-partita">Nuova partita</button>
        </div>`,
      );
    }
  }
}

/** Le schermate fra uno scontro e l'altro: la squadra e il mazzo in alto, il contenuto sotto. */
function pagina(run: StatoRun, contenuto: string): string {
  return `<div class="pagina">${htmlTestata(run)}${contenuto}</div>`;
}

function htmlTestata(run: StatoRun): string {
  const conteggio = new Map<string, number>();
  for (const id of run.mazzo) conteggio.set(id, (conteggio.get(id) ?? 0) + 1);
  const elenco = [...conteggio]
    .sort((a, b) => carta(a[0]).nome.localeCompare(carta(b[0]).nome, "it"))
    .map(([id, n]) => {
      const c = carta(id);
      return `<li style="--tipo:${COLORE[c.elemento]}"><span class="costo-mini">${c.costo}</span> <b>${n}× ${c.nome}</b> — ${descrivi(c)}</li>`;
    })
    .join("");
  const piano = pianoAttuale(run);
  return `<header class="testata">
    <div class="squadra">${run.squadra.map((m) => htmlMembro(m)).join("")}</div>
    <div class="info-run">
      <span>${piano < 0 ? "Ai piedi della valle" : `Piano ${piano + 1} di ${PIANO_BOSS + 1}`}</span>
      <details class="mazzo"><summary>Mazzo: ${run.mazzo.length} carte</summary><ul>${elenco}</ul></details>
    </div>
  </header>`;
}

function htmlMembro(m: MembroSquadra): string {
  const c = creatura(m.creatura);
  const pct = Math.round((m.pv / m.pvMax) * 100);
  return `<div class="membro ${m.pv === 0 ? "ko" : ""}" style="--tipo:${COLORE[c.tipo]}" title="${c.nome}: ${m.pv}/${m.pvMax} PV">
    <div class="ritratto">${ritratto(c)}</div>
    <div>
      <b>${c.nome}</b>
      <div class="barra mini"><div class="riempimento" style="width:${pct}%"></div></div>
      <small>${m.pv === 0 ? "KO" : `${m.pv}/${m.pvMax} PV`}</small>
    </div>
  </div>`;
}

// ─────────────────────────── mappa ───────────────────────────

/** Distanza verticale fra un piano e l'altro, in pixel. */
const PASSO = 92;

function htmlMappa(run: StatoRun): string {
  const aperti = new Set(raggiungibili(run));
  const fatti = new Set(run.percorso);
  const ultimo = run.percorso.at(-1);
  const altezza = (PIANO_BOSS + 1) * PASSO;
  const y = (piano: number) => (PIANO_BOSS - piano) * PASSO + PASSO / 2;

  // Un tratto è «percorso» se l'hai fatto davvero (due nodi consecutivi del percorso).
  const tratti = new Set(run.percorso.slice(1).map((id, i) => `${run.percorso[i]}>${id}`));
  const linee = run.mappa.nodi
    .flatMap((a) =>
      a.verso.map((v) => {
        const b = nodo(run.mappa, v);
        const classe = tratti.has(`${a.id}>${b.id}`) ? "fatta" : a.id === ultimo && aperti.has(b.id) ? "aperta" : "";
        return `<line class="${classe}" x1="${a.x * 100}%" y1="${y(a.piano)}" x2="${b.x * 100}%" y2="${y(b.piano)}"/>`;
      }),
    )
    .join("");

  const nodi = run.mappa.nodi
    .map((n) => {
      const stato = aperti.has(n.id) ? "raggiungibile" : n.id === ultimo ? "corrente" : fatti.has(n.id) ? "visitato" : "";
      const cr = n.creatura ? creatura(n.creatura) : null;
      const dentro =
        n.tipo === "riposo"
          ? `<span class="icona-riposo">☾</span><span class="etichetta">Riposo</span>`
          : `<span class="ritratto">${ritratto(cr!)}</span><span class="etichetta">${n.tipo === "boss" ? `Boss · ${cr!.nome}` : cr!.nome}</span>`;
      return `<button class="nodo tipo-${n.tipo} ${stato}" style="left:${n.x * 100}%;top:${y(n.piano)}px;--tipo:${cr ? COLORE[cr.tipo] : "var(--testo-2)"}"
          data-azione="entra" data-id="${n.id}" ${aperti.has(n.id) ? "" : "disabled"}
          aria-label="${n.tipo === "riposo" ? "Riposo" : cr!.nome}, piano ${n.piano + 1}">${dentro}</button>`;
    })
    .join("");

  return pagina(
    run,
    `<p class="suggerimento">${run.percorso.length === 0 ? "Scegli da dove cominciare." : "Scegli la prossima tappa."}</p>
    <div class="mappa" style="height:${altezza}px">
      <svg class="linee" width="100%" height="${altezza}" aria-hidden="true">${linee}</svg>
      ${nodi}
    </div>`,
  );
}

// ─────────────────────────── scontro ───────────────────────────

function htmlScontro(run: StatoRun, s: StatoScontro, p: StatoScontro | null, avviso: string | null): string {
  const attivo = inCampo(s);
  const primaAttivo = p ? p.squadra[s.attivo] : null;
  const tuo = htmlCombattente(s, attivo, "giocatore", primaAttivo !== null && attivo.pv < primaAttivo.pv);
  const suo = htmlCombattente(s, s.nemico, "nemico", p !== null && s.nemico.pv < p.nemico.pv);

  const energia = Array.from({ length: ENERGIA_PER_TURNO }, (_, i) => `<i class="${i < s.energia ? "piena" : ""}"></i>`).join("");
  const mano = s.mano.map((id, i) => htmlCartaInMano(s, id, i)).join("");
  const registro = s.registro
    .slice(-7)
    .map((r) => `<li>${r}</li>`)
    .join("");

  return `<div class="scontro">
    ${suo}
    ${tuo}
    <ol class="registro" aria-live="polite">${registro}</ol>
    <div class="comandi">
      <div class="energia" title="Energia: ${s.energia} su ${ENERGIA_PER_TURNO}"><span>${s.energia}</span>${energia}</div>
      <div class="pile">Piano ${pianoAttuale(run) + 1} · Turno ${s.turno} · Mazzo ${s.mazzo.length} · Scarti ${s.scarti.length}</div>
      <button class="primario" data-azione="fine-turno">Fine turno <kbd>E</kbd></button>
    </div>
    <div class="mano">${mano || '<p class="vuota">Nessuna carta in mano.</p>'}</div>
    ${avviso ? `<div class="avviso" role="alert">${avviso}</div>` : ""}
    ${s.esito !== "in-corso" ? htmlFineScontro(s) : ""}
  </div>`;
}

function htmlCombattente(s: StatoScontro, c: Combattente, lato: "giocatore" | "nemico", colpito: boolean): string {
  const cr = creatura(c.creatura);
  const percentuale = Math.round((c.pv / c.pvMax) * 100);
  const blocco = c.blocco > 0 ? `<span class="scudo" title="Blocco">🛡 ${c.blocco}</span>` : "";

  let extra = "";
  if (lato === "nemico" && s.esito === "in-corso") {
    const int = intenzioneNemico(s);
    const pezzi = [
      int.danno !== null ? `<span class="att">⚔ ${int.danno}</span>` : "",
      int.blocco !== null ? `<span class="dif">🛡 ${int.blocco}</span>` : "",
    ].join(" ");
    extra = `<p class="intenzione">Prossima mossa: <b>${int.mossa.nome}</b> ${pezzi}</p>`;
    if (catturabile(s)) extra += `<p class="catturabile">Catturabile!</p>`;
  }
  if (lato === "giocatore" && s.squadra.length > 1) {
    // La panchina: le altre creature della squadra, in attesa del loro turno.
    extra = `<div class="panchina">${s.squadra
      .filter((_, i) => i !== s.attivo)
      .map((m) => {
        const x = creatura(m.creatura);
        return `<span class="riserva ${m.pv === 0 ? "ko" : ""}" title="${x.nome}: ${m.pv}/${m.pvMax} PV">
          <span class="ritratto">${ritratto(x)}</span>${m.pv === 0 ? "KO" : m.pv}</span>`;
      })
      .join("")}</div>`;
  }

  const etichetta =
    lato === "nemico" ? `<span class="selvatica">${cr.ruolo === "boss" ? "boss" : "selvatica"}</span>` : "";
  // Sulla barra della selvatica, una tacca al 25%: è la soglia della cattura (il boss non ce l'ha).
  const tacca =
    lato === "nemico" && cr.ruolo !== "boss" ? `<i class="soglia" style="left:${SOGLIA_CATTURA * 100}%"></i>` : "";
  const forza =
    lato === "nemico" && s.nemico.forza > 0
      ? `<span class="forza" title="Danni in più su ogni colpo">+${s.nemico.forza} forza</span>`
      : "";

  return `<section class="lato ${lato} ${colpito ? "colpito" : ""} ${cr.ruolo === "boss" ? "boss" : ""}" style="--tipo:${COLORE[cr.tipo]}">
    <div class="ritratto">${ritratto(cr)}</div>
    <div class="info">
      <h2>${cr.nome} <span class="chip">${cr.tipo}</span> ${etichetta} ${forza}</h2>
      <div class="barra" role="meter" aria-valuemin="0" aria-valuemax="${c.pvMax}" aria-valuenow="${c.pv}" aria-label="PV">
        <div class="riempimento" style="width:${percentuale}%"></div>${tacca}
        <span>${c.pv} / ${c.pvMax} PV</span>
      </div>
      ${blocco}
      ${extra}
    </div>
  </section>`;
}

function htmlCartaInMano(s: StatoScontro, id: string, i: number): string {
  const c = carta(id);
  const verifica = puoGiocare(s, i);
  const previsto = dannoPrevisto(s, c);
  const base = c.effetti.reduce((t, e) => (e.tipo === "danno" ? t + e.valore : t), 0);
  // Se il tipo cambia il danno, la carta lo dice: il giocatore non deve fare i conti a mente.
  const nota =
    previsto !== null && previsto !== base
      ? `<span class="nota ${previsto > base ? "su" : "giu"}">Ora: ${previsto} danni</span>`
      : "";
  return htmlFaccia(c, {
    azione: "gioca",
    i,
    spenta: !verifica.ok,
    titolo: verifica.ok ? null : verifica.motivo,
    nota,
    tasto: i < 9 ? i + 1 : null,
  });
}

/** La faccia di una carta. Si usa in mano (giocabile) e fra le ricompense (da scegliere). */
function htmlFaccia(
  c: Carta,
  o: { azione: string; i?: number; id?: string; spenta?: boolean; titolo?: string | null; nota?: string; tasto?: number | null },
): string {
  return `<button class="carta ${o.spenta ? "spenta" : ""}" style="--tipo:${COLORE[c.elemento]}"
      data-azione="${o.azione}" ${o.i !== undefined ? `data-i="${o.i}"` : ""} ${o.id ? `data-id="${o.id}"` : ""}
      ${o.titolo ? `title="${o.titolo}"` : ""}>
    <span class="costo">${c.costo}</span>
    <span class="nome">${c.nome}</span>
    <span class="elemento">${c.elemento}</span>
    <span class="testo">${descrivi(c)}</span>
    ${o.nota ?? ""}
    ${o.tasto ? `<kbd class="tasto">${o.tasto}</kbd>` : ""}
  </button>`;
}

function htmlFineScontro(s: StatoScontro): string {
  const suo = creatura(s.nemico.creatura).nome;
  const testi = {
    vittoria: ["Vittoria", `${suo} è fuori combattimento.`],
    catturata: ["Catturata!", `${suo} vuole unirsi alla tua squadra.`],
    sconfitta: ["Sconfitta", "Nessuna creatura della squadra può più combattere."],
  } as const;
  const [titolo, testo] = testi[s.esito as keyof typeof testi];
  return `<div class="velo">
    <div class="finestra ${s.esito}">
      <h2>${titolo}</h2>
      <p>${testo}</p>
      <div class="bottoni"><button class="primario" data-azione="continua">Continua <kbd>Invio</kbd></button></div>
    </div>
  </div>`;
}
