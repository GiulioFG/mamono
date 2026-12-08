// Genera docs/prompt-creature.md: un prompt per ChatGPT e uno per Midjourney per ognuno degli 81
// disegni, nella resa «dipinto anime» scelta l'08/12/2026.
//
// Le creature vengono da docs/arte-creature.md (versione 3): se cambia una scheda lì, si cambia
// la voce qui e si rilancia
//     node docs/arte/prompt-creature.mjs
// I pezzi fissi (stile, inquadratura, gradini, vie, colori dei tipi) sono scritti una volta sola
// di proposito: è questo che tiene uguali 81 immagini generate in giorni diversi. Un pezzo
// ricopiato a mano in ogni prompt diverge al terzo ritocco. Per la stessa ragione il gradino e le
// immagini da allegare non si scrivono: si ricavano dal ruolo della forma.
//
// Tre regole di scrittura, imparate da una revisione indipendente del primo pacchetto:
// - nel testo per Midjourney niente negazioni: «not a flame» gli fa disegnare una fiamma, perché
//   legge la parola e non il «not». Quello che non si vuole sta solo nel --no;
// - niente similitudini con un nome dentro («come un faro», «i fuochi dei villaggi»): il nome si
//   disegna. Si scrive cosa si vede;
// - le parti di vetro si chiedono «dall'aspetto di vetro, dipinte piene»: una parte davvero
//   trasparente si porta dietro il fondo, e quando lo script toglie il fondo diventa un buco.
//
// I prompt sono in inglese perché i generatori lo seguono meglio; le istruzioni sono in italiano.
// Se un controllo in fondo non torna, lo script si ferma senza scrivere niente.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USCITA = join(dirname(fileURLToPath(import.meta.url)), "..", "prompt-creature.md");

/** I sei tipi: l'elemento come lo legge il generatore, l'effetto con cui il tipo «si accende»
 *  e la tavolozza a parole (arte-creature.md, §3). L'effetto è per tipo perché «un bagliore del
 *  suo elemento» su una creatura di pietra fa pugni incandescenti, cioè lava, cioè Brace. I codici
 *  esadecimali i generatori li ignorano o li disegnano come scritte. Gli effetti sono tutti cose
 *  che si contano («puffs of dust», non «dust»), perché entrano in «a few …» e «an aura of …».
 *  Gli elementi evitano di proposito i nomi dei tipi dei mostri tascabili famosi (Plant e non
 *  Grass, Stone e non Rock). */
const TIPI = {
  brace: {
    titolo: "Brace", elemento: "Fire", effetto: "embers and sparks",
    colori: "ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents",
  },
  germoglio: {
    titolo: "Germoglio", elemento: "Plant", effetto: "drifting spores and petals",
    colori: "moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents",
  },
  pietra: {
    titolo: "Pietra", elemento: "Stone", effetto: "stone chips and puffs of dust",
    colori: "warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone",
  },
  tuono: {
    titolo: "Tuono", elemento: "Lightning", effetto: "static sparks",
    colori: "electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green",
  },
  marea: {
    titolo: "Marea", elemento: "Water", effetto: "droplets and flecks of spray",
    colori: "deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque",
  },
  ombra: {
    titolo: "Ombra", elemento: "Shadow", effetto: "wisps of shadow",
    colori: "violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents",
  },
};

/** Il fondo è una tinta unita scelta per staccare dalla creatura, perché poi lo toglie uno script:
 *  antracite per le creature chiare o luminose, grigio chiaro per quelle scure. Niente fondo
 *  trasparente: in ChatGPT spesso esce una scacchiera disegnata, peggio di un fondo pieno. */
const FONDI = { scuro: "dark charcoal grey", chiaro: "light grey" };

/** Le creature lunghe e basse (quasi tutte le bestie) in orizzontale: in un quadrato i generatori
 *  le raggomitolano, e la sagoma bassa e larga è proprio quello che le fa leggere. */
const FORMATI = {
  quadrato: { chatgpt: "square image", mj: "1:1" },
  largo: { chatgpt: "landscape image (3:2)", mj: "3:2" },
};

const STILE = {
  gpt: "Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.",
  mj: "Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges.",
};

/** Come sta nell'immagine (§6): tutte girate verso il bordo sinistro, con la luce da quel lato,
 *  così una che esce girata al contrario si specchia e resta giusta. Le bestie e le leggendarie si
 *  chiedono di tre quarti DAVANTI, la testa verso chi guarda e il corpo che va indietro: è il modo
 *  di tenere la testa vicino al centro, dove la vogliono i tagli quadrati del gioco. Dirlo e basta
 *  («head near the centre») non bastava: una bestia lunga girata a sinistra ha la testa
 *  all'estremità sinistra. Grevo fa eccezione, perché visto davanti diventa una cupola con la testa
 *  che sbuca (la trappola del §9): lui si gira di lato col corpo piegato a C. Una linea o una forma
 *  può avere la sua (`vista`, o `centro` da aggiungere a quella comune). */
const VISTA = {
  gpt: "Three-quarter view, turned toward the left side of the image, lit from that side.",
  mj: "three-quarter view turned toward the left, lit from the left",
};
const VISTA_FRONTALE = {
  gpt: "Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it.",
  mj: "front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left",
};

/** I gradini della scala della potenza (arte-creature.md, §4). La misura vera la mette lo script
 *  di composizione; qui si chiedono proporzioni, sagoma, effetto, colori, espressione e camera.
 *  Ogni testo prende l'espressione da fuori, perché dove la scheda ne dice una sua vince quella:
 *  un «curioso e giocoso» sopra un Nebbiolo «calmo» darebbe una via di mezzo che non è nessuno
 *  dei due. Gli effetti stanno «vicino al corpo»: le particelle sparse sul fondo diventano
 *  puntini da ritagliare, e quelle dell'ambiente le disegna già il codice (§10.3).
 *  Ogni gradino ha due stesure: per ChatGPT in frasi, per Midjourney in parole chiave, perché
 *  Midjourney segue meglio i prompt corti. Stanno una accanto all'altra di proposito. */
const GRADINI = {
  baseUmanoide: {
    gpt: (e, fx) => `Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny ${fx} close to the body, two or three soft colours; ${e}; seen at eye level.`,
    mj: (e) => `young and small, chibi proportions, head as big as the body, soft round shapes, ${e}, eye-level view`,
  },
  baseSpirito: {
    gpt: (e, fx) => `Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny ${fx} close to it, two or three soft colours; ${e}; seen at eye level.`,
    mj: (e) => `young and small, a tiny simple shape, two or three soft colours, ${e}, eye-level view`,
  },
  baseBestia: {
    gpt: () => "Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.",
    mj: () => "fully grown adult animal, big and strong, seen slightly from below",
  },
  fase1Umanoide: {
    gpt: (e, fx) => `Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few ${fx} around its hands or its gear; three or four colours and one accent; ${e}; seen slightly from below.`,
    mj: (e, fx) => `older and stronger, head a quarter of its height, first handmade gear, a few ${fx} around its hands, ${e}, seen slightly from below`,
  },
  fase1Spirito: {
    gpt: (e, fx) => `Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with ${fx} gathering close around it; full palette, high contrast; a strong, dramatic silhouette; ${e}; seen from below.`,
    mj: (e, fx) => `the most powerful, fully developed version of this creature, bigger and more complex, ${fx} gathering close around it, dramatic silhouette, high contrast, ${e}, seen from below`,
  },
  fase2: {
    gpt: (e, fx) => `Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of ${fx} close to the body; full palette, high contrast; ${e}; seen from below, in a heroic pose.`,
    mj: (e, fx) => `strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of ${fx} close to the body, high contrast, ${e}, heroic pose seen from below`,
  },
  risveglio: {
    gpt: (e) => `Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; ${e}; seen from below.`,
    mj: (e) => `the same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, ${e}, seen from below`,
  },
  leggendaria: {
    gpt: (e) => `Age and power: ancient and colossal: monumental, with a solemn symmetry, details in antique gold; ${e}; seen from very low, the whole creature inside the image, head included.`,
    mj: (e) => `ancient and colossal, monumental, solemn symmetry, antique gold details, ${e}, seen from very low, head included`,
  },
};

/** L'espressione del terzo gradino dipende dalla via (§4); al secondo è «decisa» per tutti. */
const ESPRESSIONE_VIA = {
  aggro: "a fierce expression",
  control: "a firm, steady expression",
  utility: "a sly or focused expression",
};

/** Le tre vie (arte-creature.md, §5): si riconoscono dalla forma, non dal colore. Gli spiriti
 *  hanno una versione senza oggetti in mano: «scudi rettangolari» sopra una quercia o un blocco di
 *  cenere farebbe comparire uno scudo vero. «Braced» e non «planted», perché Felcina non tocca mai
 *  terra; per l'Aggro «quello che lancia va in avanti» e non «niente in orbita», perché gli anelli
 *  di Volticchio sono il suo corpo e le scintille del gradino gli stanno intorno. Niente «mist» per
 *  l'Utility: una velatura non si ritaglia. Due stesure, come per i gradini. */
const VIE = {
  aggro: {
    gpt: "Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.",
    mj: "attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light",
  },
  control: {
    gpt: "Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.",
    mj: "defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady",
  },
  utility: {
    gpt: "Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.",
    mj: "trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it",
  },
};
const VIE_SPIRITI = {
  aggro: {
    gpt: "Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.",
    mj: "attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light",
  },
  control: {
    gpt: "Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.",
    mj: "defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady",
  },
  utility: {
    gpt: "Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.",
    mj: "trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it",
  },
};
const NOMI_VIA = { aggro: "Aggro", control: "Control", utility: "Utility" };
const FAMIGLIE = {
  umanoide: "umanoide, due evoluzioni",
  spirito: "spirito, una evoluzione",
  bestia: "bestia, solo base col Risveglio",
};

/** Le 18 linee, nell'ordine di arte-creature.md, §7; la base è sempre la prima forma.
 *  - `chi`: la creatura in poche parole, per Midjourney («The same moss sloth, recognisable by
 *    …»): una forma evoluta che comincia con «Its hide…» non dice di chi parla, e l'immagine
 *    allegata da sola non basta a dirlo;
 *  - `segni`: i segni che restano (§7), detti a ogni forma che ha immagini allegate; una forma
 *    che cambia proprio uno di quei segni (il ciuffo che diventa corona) dice i suoi, perché a
 *    Midjourney «riconoscibile dal ciuffo» e «una corona al posto del ciuffo» arrivano come due
 *    ordini opposti;
 *  - `natura` con `nonUmano`: per i corpi di materiale scuro, che senza «not a human» escono come
 *    un ragazzino (§10.4); a ChatGPT si dice in chiaro, a Midjourney va nel --no;
 *  - `evita`: le trappole del §9 e quelle della singola creatura; una forma può sostituirle
 *    (`evita`) o aggiungerne (`evitaAnche`) quando la sua scheda cambia proprio quel tratto: un
 *    --no che tocca il tratto da tenere lo indebolisce;
 *  - `evitaGpt`: trappole che si dicono solo a ChatGPT, che capisce «avoid»; a Midjourney il --no
 *    toglierebbe anche il tratto che il prompt chiede («a star-shaped creature» contro i capelli a
 *    cinque punte di Scattino, «a child made of coal» contro la crosta di carbone di Favillo);
 *  - `colori`, `effetto`: sostituiscono quelli del tipo dove la scheda vuole altro (§3);
 *  - `vista`, `centro`: un'inquadratura diversa da quella comune, dove quella comune rompe l'idea
 *    (Fosco è una marionetta piatta, Tempestra un anello visto da sotto, Grevo visto davanti una
 *    cupola);
 *  - i tratti asimmetrici si dicono «dal lato di chi guarda», mai destra e sinistra (§6), perché
 *    un'immagine specchiata deve restare giusta. */
const LINEE = [
  // ---------------------------------------------------------------- Brace
  {
    nome: "Favillo", chi: "smouldering-moss elemental", tipo: "brace", famiglia: "umanoide", fondo: "chiaro", iniziale: true,
    segni: "the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes",
    natura: "An elemental creature made of smouldering moss", nonUmano: true,
    evita: "horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey",
    forme: [
      { id: "favillo",
        soggetto: "A tiny elemental sprite made of smouldering dry moss: a rust-orange tuft of tinder shaped like a small two-legged creature, its edges glowing with embers. On top of its head a tuft of dry moss whose tips glow like embers. Big amber eyes, tiny hands with ember claws. Caught mid-hop, with two or three sparks trailing behind." },
      { id: "fiammardo", via: "aggro", fase: 1, attacco: "Rogo ardente",
        soggetto: "A young swordsman of smouldering moss, slimmer and taller. It wields an iron fire poker like a rapier, the tip red-hot, and wears scorched leather bracers. The moss tuft is swept back into a crest. Low lunge, leaning forward, sparks flying forward." },
      { id: "fiammagno", via: "aggro", fase: 2, attacco: "Corona ardente",
        segni: "the rust-orange smouldering moss body and the big amber eyes",
        evita: "horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey",
        soggetto: "The king of flames: the smouldering moss body now burns with full flames under plates of blackened forge iron with rivets, and jagged pointed iron pauldrons. On its brow a crown of five separate glowing embers. A huge iron fire-hook halberd, red-hot along the edge. Ember shards raining forward. Wide attacking stance." },
      { id: "favillo-control-1", via: "control", fase: 1, attacco: "Scorza di brace",
        evita: "horns, a tail, a flame on the head, blades growing from the arms, lizard, fox, monkey",
        evitaGpt: "a child made entirely of coal",
        soggetto: "Square plates of hardened charcoal crust cover the rust-orange moss body like armour, with glowing seams between them; the moss still shows at the joints and on the head. It holds a rectangular shield of charcoal. Legs wide apart." },
      { id: "favillo-control-2", via: "control", fase: 2, attacco: "Mantello di fiamme",
        evita: "horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey",
        evitaGpt: "a flame on the head",
        soggetto: "Tall and squared-off: a mantle of still, standing flames held closed in front of the body as a flat barrier; the tongues of flame point outward, sharp-tipped. Symmetric and immovable." },
      { id: "favillo-utility-1", via: "utility", fase: 1, attacco: "Fumo negli occhi",
        espressione: "a sly, mischievous look",
        soggetto: "A prankster carrying a forge bellows under one arm: it puffs rings of smoke that spin in the air." },
      { id: "favillo-utility-2", via: "utility", fase: 2, attacco: "Fiamma che guida",
        soggetto: "The guide: a slender figure of smouldering moss holding a tall staff topped by an iron-and-glass lantern with a still white flame inside; the tips of its moss tuft glow white and still. Floating slightly, lit by its lantern." },
    ],
  },
  {
    nome: "Tizzone", chi: "smouldering log beast", tipo: "brace", famiglia: "bestia", fondo: "chiaro", formato: "largo",
    segni: "the tree rings, the ember-red bark with blackened tips, the glowing hearth inside its mouth and the wisp of smoke",
    evita: "a wolf, a dog, a fox, flames on the head, a furnace in the chest",
    forme: [
      { id: "tizzone", evitaAnche: "flames",
        soggetto: "A low, heavy beast, long and squat, made of a thick log that smoulders with a deep red glow: ember-red bark with blackened tips, the tree rings visible on its rump, short legs like pruned branches with root claws. Its open mouth reveals a glowing hearth inside. A thin wisp of smoke rises from its back. Head low and stubborn." },
      { id: "tizzone-risveglio", risveglio: "Focolare",
        segni: "the tree rings, the ember-red bark with blackened tips and the glowing hearth inside its mouth",
        evita: "a wolf, a dog, a fox, a furnace in the chest",
        soggetto: "The walking bonfire: on its back a stack of logs burns with tall flames; the bark has split along the rings, with white-yellow heat glowing inside; the wisp of smoke has become a short, thick plume. A ring of warm embers lies around its paws." },
    ],
  },
  {
    nome: "Cenerino", chi: "ash-and-smoke spirit", tipo: "brace", famiglia: "spirito", fondo: "scuro",
    colori: "muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows",
    segni: "the three embers in a triangle, the two little ember eyes and the warm ash-grey colour",
    evita: "fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie",
    forme: [
      { id: "cenerino",
        soggetto: "A small spirit made of a curl of smoke and ash rising vertically, warm grey, its lower end tapering to a soft point. In its middle three embers arranged in a triangle, which light up when it laughs; two little ember eyes. The tip of the curl crumbles into a trail of ash." },
      { id: "cenerino-aggro-1", via: "aggro", fase: 1, attacco: "Pioggia di scintille",
        soggetto: "A tall, sharp column of ash bent forward like a flame in the wind: the smoke curl has opened into two arms of smoke that hurl handfuls of sparks forward." },
      { id: "cenerino-control-1", via: "control", fase: 1, attacco: "Coltre di cenere",
        soggetto: "A squat, square-sided block of packed pale ash with a hard grey crust on top; the eyes in a narrow slit, and the three embers glowing inside through cracks. Heavy and motionless." },
      { id: "ceneraccio", via: "utility", fase: 1, attacco: "Nube di cenere",
        espressione: "a drowsy, half-asleep expression",
        evita: "fuzzy black soot balls, a ghost in a sheet, a genie",
        soggetto: "A sleepy cloud of ash floating in the air, heavy eyelids, a ring of smoke spinning around its middle; the three embers dimmed to a faint glow." },
    ],
  },
  // ---------------------------------------------------------------- Germoglio
  {
    nome: "Muschietto", chi: "moss sloth", tipo: "germoglio", famiglia: "bestia", fondo: "scuro", iniziale: true,
    segni: "the fan of mimosa leaflets behind its shoulders, the dark eye mask, the three curved claws, the moss fur and the seated pose",
    evita: "a leaf hat, an umbrella, a tree, lying down, brown fur, an ape",
    forme: [
      { id: "muschietto",
        soggetto: "A big, heavy adult sloth sitting upright, its fur made of thick green moss with tiny ferns and lichens growing in it. A dark mask around sleepy half-closed eyes, very long arms with three curved claws on each hand, a vine for a tail. A fan of small mimosa leaflets rises from its back above its shoulders, behind its head, spread open. Slow and calm, impossible to move." },
      { id: "muschietto-risveglio", risveglio: "Fotosintesi",
        espressione: "a calm, confident expression",
        evitaAnche: "standing up, raised arms",
        soggetto: "The moss sloth, still sitting upright, now wide awake: bright green eyes inside the dark mask. The mimosa fan behind its shoulders is fully open, as wide as its body. Its fur is blooming with small white flowers and pink pom-pom flowers, small sprouts grow from its fur, and flakes of green light rise from the fan. Calm and huge." },
    ],
  },
  {
    nome: "Felcina", chi: "fern fairy", tipo: "germoglio", famiglia: "umanoide", fondo: "scuro",
    segni: "the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down",
    evita: "wings, a flower crown, insect features",
    forme: [
      { id: "felcina",
        soggetto: "A little fairy carried by the wind: her hair is a fern frond that ends in a spiral curl, like a fiddlehead unrolling; a skirt of leaves; freckles of spores on her cheeks; she holds a small puff of spores. She hovers, toes pointed down, a few spores drifting beneath her feet." },
      { id: "felcina-aggro-1", via: "aggro", fase: 1, attacco: "Foglia lama",
        soggetto: "A young fencer with a rapier shaped like a long leaf, her fronds swept back, pauldrons made of leaves; a quick lunge forward." },
      { id: "felcina-aggro-2", via: "aggro", fase: 2, attacco: "Fronda tagliente",
        soggetto: "A blade master with a large serrated frond scythe with a heavy, jagged edge, layered armour of fronds, fern fringes; caught mid-slash, in full motion." },
      { id: "felcina-control-1", via: "control", fase: 1, attacco: "Scudo di felce",
        soggetto: "A shield-bearer with a large rectangular shield of woven fronds, a spiral carved in its centre; hovering, toes pointed down, in a steady, braced stance." },
      { id: "felcina-control-2", via: "control", fase: 2, attacco: "Rugiada del mattino",
        soggetto: "Behind a rectangular pavise as tall as herself, made of woven fronds and covered in healing dew drops; hovering, toes pointed down, in a wide, braced stance." },
      { id: "frondosa", via: "utility", fase: 1, attacco: "Spore soporifere",
        espressione: "dreamy eyes",
        soggetto: "A herbalist with lush frond hair, swinging a wicker censer that spreads sleepy spores." },
      { id: "felcina-utility-2", via: "utility", fase: 2, attacco: "Polline urticante",
        espressione: "a mischievous smile",
        evita: "wings, insect features",
        soggetto: "The pollen witch: a wide-brimmed hat made of a flower and a frond; she holds a huge brush whose bristles are flower stamens and flicks clouds of stinging yellow-green pollen into the air." },
    ],
  },
  {
    nome: "Ghiandino", chi: "acorn-studded wood creature", tipo: "germoglio", famiglia: "spirito", fondo: "chiaro",
    colori: "mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows",
    segni: "the holes with an acorn wedged in each, the glowing green eyes in a knot of the wood and the sprout on top",
    evita: "a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit",
    forme: [
      { id: "ghiandino",
        soggetto: "A small living stump, squat and riddled with small round holes, each plugged with an acorn. Two glowing green eyes in a knot of the wood, twig arms, a sprout on top. It holds an acorn it has just pulled out of its body." },
      { id: "ghiandino-aggro-1", via: "aggro", fase: 1, attacco: "Ghianda rabbiosa",
        segni: "the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood",
        soggetto: "Grown and furious: it tears out a huge acorn and swings it like a club; the sprout has become a crest of jagged leaves." },
      { id: "quercione", via: "control", fase: 1, attacco: "Radici profonde",
        segni: "the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood",
        soggetto: "A squat, wide oak trunk for a body, thick roots splayed as feet and fully visible, a low, flat crown of leaves on top; the acorns in the holes look like studs." },
      { id: "ghiandino-utility-1", via: "utility", fase: 1, attacco: "Ritorno al seme",
        soggetto: "It holds up a wreath of branches spinning backwards; inside the wreath, leaves turn back into buds and buds into seeds." },
    ],
  },
  // ---------------------------------------------------------------- Pietra
  {
    nome: "Grevo", chi: "stone pill bug", tipo: "pietra", famiglia: "bestia", fondo: "scuro", formato: "largo",
    segni: "the seven arched sandstone bands, the short antennae tipped with pebbles and the head sticking out in front of the bands",
    evita: "a dome shell with eyes peeking from under it, a turtle, a crab, an armadillo",
    vista: {
      gpt: "Three-quarter view, turned toward the left side of the image and lit from that side; its body curves in a gentle C, so that its head, sticking out in front above the first band, sits near the horizontal centre of the image.",
      mj: "three-quarter view turned toward the left, lit from the left, body curved in a gentle C, head near the centre of the image",
    },
    forme: [
      { id: "grevo",
        soggetto: "A big stone pill bug: an arched back made of seven bands of sand-coloured sandstone, edged with slate and marked by chisel strokes; the head sticks out in front, above the first band, with two short antennae tipped with pebbles; many short legs underneath. Slow and unstoppable." },
      { id: "grevo-risveglio", risveglio: "Roccia madre",
        evitaAnche: "a giant insect with many eyes, glowing blue eyes",
        soggetto: "The stone pill bug, huge: the seven bands have become rock strata with quartz veins and moss in the cracks, and its back arches high, leaving a sheltered hollow underneath where little living pebbles take shelter. Legs like pillars, dust settling." },
    ],
  },
  {
    nome: "Basaltino", chi: "basalt-column spirit", tipo: "pietra", famiglia: "spirito", fondo: "chiaro",
    colori: "blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows",
    segni: "the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer",
    evita: "a lava golem on fire, bright orange lava everywhere, flames",
    forme: [
      { id: "basaltino",
        soggetto: "A small spirit made of a few stacked hexagonal basalt columns, blue-black; in the middle of its chest a crack through which a faint, warm amber glow seeps; the eyes in a darker slit; the shoulder nearer the viewer is bigger than the other. The glow stays faint: the crust is in charge." },
      { id: "basaltino-aggro-1", via: "aggro", fase: 1, attacco: "Colata improvvisa",
        evita: "a golem on fire, glowing cracks all over the body, flames",
        soggetto: "Taller and leaning forward: a row of tall columns of rising height stands on its back, the shoulder columns open and thin rivulets of amber lava pour from them. Charging." },
      { id: "basaltino-control-1", via: "control", fase: 1, attacco: "Lastra di basalto",
        soggetto: "Low and very wide, carrying an enormous basalt slab on its back like a shield; its legs are short, thick columns packed tight together." },
      { id: "basaltone", via: "utility", fase: 1, attacco: "Magnete di lava",
        soggetto: "Basalt shards orbit around it, held by ochre lines of a magnetic field; its arms stretched out, attracting them." },
    ],
  },
  {
    nome: "Ciottolo", chi: "river-stone elemental", tipo: "pietra", famiglia: "umanoide", fondo: "scuro",
    segni: "the white quartz vein across the face, the glossy mottled pebble skin and the reed sash",
    natura: "An elemental creature made of river stone", nonUmano: true,
    evita: "a costume, a caveman, a heap of rocks with a face",
    forme: [
      { id: "ciottolo",
        soggetto: "A child made of river stone: smooth, glossy skin as if wet, sand-coloured with darker mottled patches, a vein of white quartz crossing the face, a reed sash around the waist. In one hand a flat stone, ready to throw." },
      { id: "macigno", via: "aggro", fase: 1, attacco: "Rabbia di roccia",
        espressione: "an angry face",
        soggetto: "A massive wrestler made of round boulders welded together, huge fists, wrists wrapped in braided reed; the quartz vein is cracking." },
      { id: "ciottolo-aggro-2", via: "aggro", fase: 2, attacco: "Valanga furiosa",
        soggetto: "A colossal berserker hurling boulders forward with both hands, cracks of fury all over its body." },
      { id: "ciottolo-control-1", via: "control", fase: 1, attacco: "Pelle di selce",
        soggetto: "Armour of square, tightly fitted plates of chipped grey flint; arms crossed in guard; a few sparks only where it is struck." },
      { id: "ciottolo-control-2", via: "control", fase: 2, attacco: "Scorza di fiume",
        soggetto: "Heavy, squared-off armour of polished river pebbles fused together, water running over it, reeds at the waist." },
      { id: "ciottolo-utility-1", via: "utility", fase: 1, attacco: "Rimbalzo",
        soggetto: "A slim acrobat caught mid-leap in a springy, tumbling pose, a flat skipping stone in each hand, water dripping from its feet." },
      { id: "ciottolo-utility-2", via: "utility", fase: 2, attacco: "Pietre del guado",
        soggetto: "Tall and focused, it makes a row of flat stones float in front of it, slowly spinning." },
    ],
  },
  // ---------------------------------------------------------------- Tuono
  {
    nome: "Scattino", chi: "storm apprentice", tipo: "tuono", famiglia: "umanoide", fondo: "scuro",
    segni: "the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif",
    evita: "a yellow rodent, a tail",
    evitaGpt: "a star-shaped creature, a lightning-bolt tail",
    forme: [
      { id: "scattino",
        soggetto: "A young apprentice inventor: white-cyan hair standing up with static electricity in five star points, a cyan tunic with a zigzag hem, big goggles with copper rims pushed up on the forehead, oversized insulating gloves, a spark between the fingers." },
      { id: "saettone", via: "aggro", fase: 1, attacco: "Lampo a zig-zag",
        segni: "the white-cyan static hair, the copper-rimmed goggles and the zigzag motif",
        soggetto: "A young lancer running with a lightning-rod lance tipped with copper, zigzag trails behind him, his hair like a crest of lightning." },
      { id: "scattino-aggro-2", via: "aggro", fase: 2, attacco: "Saetta che trapassa",
        segni: "the white-cyan static hair, the copper-rimmed goggles and the zigzag motif",
        soggetto: "The storm champion: verdigris armour with copper coils at the wrists, a very long white-hot lance in a full lunge, the hair now a lightning-rod crest, a trail of storm cloud behind his shoulders." },
      { id: "scattino-control-1", via: "control", fase: 1, attacco: "Scarica che spegne",
        soggetto: "A grounding engineer behind a large rectangular shield made of stacked insulator discs that look like pale green glass, painted opaque with white glints." },
      { id: "scattino-control-2", via: "control", fase: 2, attacco: "Campo statico",
        soggetto: "The living generator: armour of coils, coil-shaped pauldrons, boots set wide; a square cage of crackling static arcs strung between the coils of his pauldrons and his boots." },
      { id: "scattino-utility-1", via: "utility", fase: 1, attacco: "Scossa stordente",
        espressione: "a prankster's grin",
        soggetto: "A prankster with a hand-crank dynamo on his back and a wand spitting sparks, goggles pulled down over his eyes." },
      { id: "scattino-utility-2", via: "utility", fase: 2, attacco: "Fulmine e via",
        soggetto: "The storm courier: winged boots, a satchel full of blank sealed envelopes, running so fast that a streak of light trails behind him." },
    ],
  },
  {
    nome: "Volticchio", chi: "living armillary sphere", tipo: "tuono", famiglia: "spirito", fondo: "scuro",
    segni: "the spinning rings, the round glowing core with two eyes and the lines of rotation",
    evita: "a magnet, a single big eye, a robot, gears",
    forme: [
      { id: "volticchio",
        soggetto: "A living armillary sphere: a round core of cyan light with two eyes, wrapped in two thin rings that spin, with copper only on the pivots." },
      { id: "volticchio-aggro-1", via: "aggro", fase: 1, attacco: "Anello elettrico",
        soggetto: "Three rings now, turned into serrated, electrified halos like saw blades, tilted forward and spinning around its core; sparks shot forward." },
      { id: "volticchio-control-1", via: "control", fase: 1, attacco: "Assorbi corrente",
        soggetto: "A living capacitor: three thick rings of insulator that look like pale green glass, painted opaque with white glints, wound with copper coils; short arcs of lightning curl into its core." },
      { id: "anellampo", via: "utility", fase: 1, attacco: "Luce per i viandanti",
        soggetto: "An elegant armillary sphere with three rings engraved with blank tick marks, casting a short cone of light forward from its core." },
    ],
  },
  {
    nome: "Nembino", chi: "storm zebu", tipo: "tuono", famiglia: "bestia", fondo: "scuro", formato: "largo",
    colori: "muted white and light cloud grey as the main colour, slate-grey shadows, electric cyan sparks, copper only on the horn tips",
    segni: "the cloud hump that grumbles and rains, the long copper-tipped horns, the frown and the smooth cloud-coloured hide",
    evita: "wool, a sheep or a lamb, a fluffy coat, a shaggy bison",
    forme: [
      { id: "nembino",
        soggetto: "An adult storm zebu, heavy: smooth short hide, white with soft grey cloud shading; a long muzzle; on its back a round hump that is a little cloud grumbling and raining; long horns with copper tips; dark hooves; frowning brows. Touchy." },
      { id: "nembino-risveglio", risveglio: "Piove su di te",
        segni: "the cloud on its back, the long copper-tipped horns and the frown",
        espressione: "a stormy frown",
        colori: "storm-slate grey as the main colour with pale silver highlights, white-hot and electric cyan lightning, copper horn tips",
        soggetto: "The storm zebu's hide has turned storm-slate grey and its horns crackle with sparks. The hump is now a tall, flat-topped thundercloud, and a small storm cloud hangs just ahead of its horns, joined to the hump by a trail of cloud, pouring a short column of rain and one bolt of lightning down to the level of its hooves." },
    ],
  },
  // ---------------------------------------------------------------- Marea
  {
    nome: "Ondina", chi: "wave spirit with the pearl", tipo: "marea", famiglia: "spirito", fondo: "scuro", iniziale: true,
    segni: "the glowing pearl, the two round eyes, the glass-like foam crest painted opaque in pale aqua and the small puddle with ripples beneath it",
    evita: "a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth",
    forme: [
      { id: "ondina",
        soggetto: "A small wave curling over itself: a comma-shaped silhouette with a solid deep-blue body; only the foam crest looks like glass, painted opaque in pale aqua with white glints. Inside the curl a glowing pearl, two round eyes, and always a small puddle with ripples beneath it." },
      { id: "ondalta", via: "aggro", fase: 1, attacco: "Alta marea", evitaAnche: "a horse",
        soggetto: "A tall wave surging forward, its long foam crest streaming back, the pearl bigger and brighter; splashes and shells flung ahead." },
      { id: "ondina-control-1", via: "control", fase: 1, attacco: "Acqua che ristora",
        segni: "the glowing pearl, the two round eyes and the glass-like foam crest painted opaque in pale aqua",
        soggetto: "A living rock pool, wide and squared-off, with rocky rims: inside, glowing water that heals; the wave rests in it, the pearl in its middle." },
      { id: "ondina-utility-1", via: "utility", fase: 1, attacco: "Risacca",
        soggetto: "A whirlpool standing upright: the wave curls into a spinning ring of water that pulls spray backwards into it, the pearl spinning at its centre." },
    ],
  },
  {
    nome: "Corallina", chi: "coral-reef manatee", tipo: "marea", famiglia: "bestia", fondo: "chiaro", formato: "largo",
    segni: "the coral branches on its back, the tiny fish always swimming around it and the round whiskered muzzle",
    evita: "a seal, a whale, a turtle, a walrus",
    evitaGpt: "a school of fish shaped like a big fish",
    forme: [
      { id: "corallina",
        soggetto: "An adult manatee, blue, massive and gentle: soft eyes, whiskers; on its back branches of coral like a miniature reef, and three tiny fish swimming around it. It blows a bubble. Slow and very heavy." },
      { id: "corallina-risveglio", risveglio: "Pesciolini pulitori",
        espressione: "a gentle, confident expression",
        soggetto: "On the manatee's back a real coral reef, with anemones and sea fans; a school of little cleaner fish circles close around it in a ring. Bubbles rise around it." },
    ],
  },
  {
    nome: "Medusella", chi: "man o' war girl", tipo: "marea", famiglia: "umanoide", fondo: "scuro",
    segni: "the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger",
    natura: "A sea creature shaped like a little girl", nonUmano: true,
    evita: "a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast",
    forme: [
      { id: "medusella",
        soggetto: "A little girl of the Portuguese man o' war: on her head the float crest, a tall sail that looks like glass, painted opaque in pale aqua with white glints and a soft inner glow; her body is solid deep blue; ribbon tentacles in blue and coral as a skirt; a coral-coloured stinger as thin as a pin." },
      { id: "medusella-aggro-1", via: "aggro", fase: 1, attacco: "Tentacolo fulmineo",
        soggetto: "A fencer with a guard of white shell on her arm, lashing one tentacle like a whip-sword, very fast." },
      { id: "medusella-aggro-2", via: "aggro", fase: 2, attacco: "Pioggia di filamenti",
        soggetto: "Her sail crest has grown huge, taller than she is; from it she hurls a rain of stinging filaments forward." },
      { id: "medusella-control-1", via: "control", fase: 1, attacco: "Pelle urticante",
        soggetto: "Her sail crest has thickened into a tall, flat, upright fin-shaped helmet-shield, fringed with stinging threads only along its lower edge; a closed, guarded stance." },
      { id: "medusella-control-2", via: "control", fase: 2, attacco: "Abbraccio di tentacoli",
        soggetto: "In a wide stance, with her sail crest raised high and spread flat, and her tentacles stretched out and crossed into a broad lattice." },
      { id: "medusalta", via: "utility", fase: 1, attacco: "Veleno lento",
        soggetto: "The man o' war alchemist: the crest worn like a hat, tentacles like robes, holding a wide, shallow bowl of frosted glass full of swirling coral-coloured poison." },
      { id: "medusella-utility-2", via: "utility", fase: 2, attacco: "Abbraccio urticante",
        soggetto: "She holds a spinning ring of stinging tentacles high above her head." },
    ],
  },
  // ---------------------------------------------------------------- Ombra
  {
    nome: "Fosco", chi: "shadow-puppet lizard", tipo: "ombra", famiglia: "bestia", fondo: "chiaro", formato: "largo",
    colori: "violet, ink-coloured paper as the main colour, near-black indigo shadows, silver pins, warm candle-light yellow in the eyes",
    segni: "the silver pivot pins at the joints, the crescent eye-holes filled with candle-yellow light, the curled tail and the flat paper look",
    evita: "a shapeless black blob, a ghost, a dragon, control rods",
    vista: {
      gpt: "Seen from the side, facing the left side of the image and lit from that side, as flat as a paper cut-out; its head raised over the horizontal centre of the image, its curled tail arching up behind.",
      mj: "flat side view facing left, as flat as a paper cut-out, lit from the left, head raised over the centre of the image, curled tail arching behind",
    },
    forme: [
      { id: "fosco",
        soggetto: "A long, sinuous shadow-puppet lizard: a flat silhouette of violet, ink-coloured paper, cut out, with silver pivot pins at the joints like a shadow-theatre puppet; crests of torn paper along the back; the eyes are two crescent-shaped eye-holes filled with candle-yellow light; a curled tail. Crouched, ready to pounce." },
      { id: "fosco-risveglio", risveglio: "Ombra qualsiasi", formato: "quadrato", ombraPortata: true,
        soggetto: "The puppet has grown and its joints have multiplied. Behind it, joined to its feet, rises a huge flat dark silhouette made of many beasts overlapping into one mass, horns, wings and tails tangled together, impossible to tell apart." },
    ],
  },
  {
    nome: "Nebbiolo", chi: "fog spirit", tipo: "ombra", famiglia: "spirito", fondo: "scuro", formato: "largo",
    centro: { gpt: "Its eyes sit near the horizontal centre of the image.", mj: "eyes near the centre of the image" },
    colori: "soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows",
    effetto: "frost crystals and wisps of mist",
    segni: "the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours",
    evita: "a standing ghost, an ice woman, a crown, a hooded figure, a human figure",
    forme: [
      { id: "nebbiolo",
        espressione: "calm and gentle",
        soggetto: "A low, horizontal veil of dense fog painted as one solid, opaque shape, pale lilac fading into dawn pink, two calm crescent eyes, frost crystals on its edges; it glides close to the ground." },
      { id: "nebbiolo-aggro-1", via: "aggro", fase: 1, attacco: "Brina rabbiosa",
        soggetto: "The veil congeals into ice spikes pointing forward, surging low to the ground in a rush of frost; angry eyes, frost claws." },
      { id: "nebbiolo-control-1", via: "control", fase: 1, attacco: "Foschia gelida", formato: "quadrato",
        evitaAnche: "shoulders",
        soggetto: "The fog thickens into a squared slab of frost, as wide as it is tall, with the calm crescent eyes in the middle." },
      { id: "caligine", via: "utility", fase: 1, attacco: "Foschia", formato: "quadrato",
        soggetto: "Long, solid ribbons of fog swirling in wide circles around two crescent eyes, with glints of frost inside them." },
    ],
  },
  {
    nome: "Penombra", chi: "candle-lit shadow figure", tipo: "ombra", famiglia: "umanoide", fondo: "chiaro",
    segni: "the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side",
    evita: "a white mask, a hood, a horned helmet",
    forme: [
      { id: "penombra",
        soggetto: "A small figure with an uncovered face, half lit and half in shadow: on the shoulder nearer the viewer it carries a burning candle stub, whose light falls on the near half of its face in a thin crescent. Its near hand is normal; the far hand is bigger and made of shadow. Clothes half warm candle-yellow and half dark violet." },
      { id: "penombra-aggro-1", via: "aggro", fase: 1, attacco: "Buio improvviso",
        soggetto: "It blows on its candle: the flame bends forward and darkness bursts out like a blot of ink, forming a crescent-shaped blade." },
      { id: "penombra-aggro-2", via: "aggro", fase: 2, attacco: "Eclissi",
        soggetto: "Behind its shoulders a black sun ringed with light; it wields a double-crescent scythe; dramatic backlight." },
      { id: "tenebrone", via: "control", fase: 1, attacco: "Notte fonda",
        segni: "the crescent of candle light and the big shadow hand on the far side",
        soggetto: "A tall knight in dark, heavy, squared-off armour; candle light shines out of the crescent-shaped slit of the helmet; on its far arm an enormous gauntlet made of shadow." },
      { id: "penombra-control-2", via: "control", fase: 2, attacco: "Catene d'ombra",
        soggetto: "The jailer: shackles of shadow and a large ring of keys at the belt; on the shoulder nearer the viewer the candle stub has become a tall, straight wax candle, thick as an arm, with wax dripping down over the armour." },
      { id: "penombra-utility-1", via: "utility", fase: 1, attacco: "Tempo all'indietro",
        soggetto: "A chronomancer holding an astrolabe with a plain dotted dial, with two long clock hands sweeping backwards in a circle around it." },
      { id: "penombra-utility-2", via: "utility", fase: 2, attacco: "Stelle vicine",
        soggetto: "An astronomer: a dark silver spyglass under one arm, a rolled star chart at its belt, a few small glowing stars gathered close around its free hand." },
    ],
  },
];

/** Le tre leggendarie (arte-creature.md, §8): nascono in cima alla scala, niente da allegare.
 *  «Ancient guardian» e non «legendary»: è la parola dei mostri tascabili famosi. */
const LEGGENDARIE = [
  { id: "vorago", nome: "Vorago", tipo: "ombra", attacco: "Voragine", fondo: "chiaro", formato: "largo",
    evita: "runes, chains, a werewolf, a three-headed dog, a bucket, a roof",
    soggetto: "An ancient guardian creature: the wolf that swallows the light. Enormous, curled up in a huge round heap; its fur is a slow vortex of night, in a spiral; short streams of stolen light, tiny stars and specks of warm firelight, curl around its muzzle into its jaws; its eyes are deep and dark, each ringed with pale light. Around its neck, as a collar, the round stone rim of a well, inlaid with antique gold." },
  { id: "fornace", nome: "Fornace", tipo: "brace", attacco: "Eruzione", fondo: "chiaro",
    evita: "a tortoise, a volcano on the back, a demon with horns",
    soggetto: "An ancient guardian creature: the titan of the forge, seated, colossal and heavy. A body of volcanic rock; its chest is a furnace with an iron grate behind which a molten heart pulses; two smoking chimneys on its shoulders; a beard of slow lava; huge anvil-shaped hands. When it breathes the grate flares and its ribs widen. Bands of antique gold engraved with geometric patterns." },
  { id: "tempestra", nome: "Tempestra", tipo: "tuono", attacco: "Tempesta perfetta", fondo: "chiaro", formato: "largo",
    evita: "a bird, a thunderbird, a manta ray, a dragon",
    vista: {
      gpt: "Seen from below, nearly symmetric, gliding toward the left side of the image and lit from that side, the whole ring-shaped body centred in the image.",
      mj: "seen from below, nearly symmetric, gliding toward the left, lit from the left, centred in the image",
    },
    soggetto: "An ancient guardian creature: a storm being, gliding. A thick, ring-shaped body of dark slate storm cloud, painted as solid, opaque shapes, around a round central opening filled with a flat, solid disc of clear pale blue; at its front a small head with a crest of storm cloud; four sickle-shaped wings; veins of cyan lightning always lit; a jagged tail of lightning ending in a fork. Along its outer rim, verdigris plates filigreed with antique gold, pointed like old lightning rods." },
];
/** Le leggendarie passano dalle stesse funzioni delle linee, con questa al posto della linea. */
const LINEA_LEGGENDARIA = { famiglia: "leggendaria", forme: [] };

// ------------------------------------------------------------------ ricavati dal ruolo

const campo = (forma, linea, nome, predefinito) => forma[nome] ?? linea[nome] ?? predefinito;
const tipoDi = (forma, linea) => TIPI[campo(forma, linea, "tipo")];
const coloriDi = (forma, linea) => campo(forma, linea, "colori", tipoDi(forma, linea).colori);
const effettoDi = (forma, linea) => campo(forma, linea, "effetto", tipoDi(forma, linea).effetto);
const formatoDi = (forma, linea) => campo(forma, linea, "formato", "quadrato");
const fondoDi = (forma, linea) => FONDI[campo(forma, linea, "fondo")];
const segniDi = (forma, linea) => campo(forma, linea, "segni");
const testaAlCentro = (forma, linea) => linea.famiglia === "bestia" || linea.famiglia === "leggendaria";
const eBaseDiBestia = (forma, linea) => linea.famiglia === "bestia" && !forma.risveglio;

/** Cosa non si vuole. Oltre alle voci della linea: l'oro, che è solo delle leggendarie (§3) e
 *  sennò spunta da solo su armature e corone; il cucciolo per le bestie, che sono adulte già da
 *  base; per le forme risvegliate i segni delle megaevoluzioni (§9); e, a ChatGPT soltanto, le
 *  voci di `evitaGpt`. `stesura` è "gpt" o "mj". */
function evitaDi(forma, linea, stesura) {
  return [
    campo(forma, linea, "evita"),
    forma.evitaAnche,
    stesura === "gpt" ? campo(forma, linea, "evitaGpt") : "",
    linea.nonUmano ? "a human" : "",
    eBaseDiBestia(forma, linea) ? "a cub, baby proportions" : "",
    forma.risveglio ? "a floating symbol, a rainbow aura, a cocoon" : "",
    linea.famiglia === "leggendaria" ? "" : "gold ornaments",
  ].filter(Boolean).join(", ");
}

/** Il gradino della scala (§4) si ricava dal ruolo: primo gradino le basi di umanoidi e spiriti,
 *  secondo le fasi 1 e le basi delle bestie, terzo le fasi 2 e le forme risvegliate; la fase 1 di
 *  uno spirito è la sua forma finale, e deve sembrarlo. `stesura` è "gpt" o "mj". */
function gradino(forma, linea, stesura) {
  const e = forma.espressione;
  const fx = effettoDi(forma, linea);
  const g = (nome, espressione) => GRADINI[nome][stesura](espressione, fx);
  if (linea.famiglia === "leggendaria") return g("leggendaria", e ?? "impassive");
  if (forma.risveglio) return g("risveglio", e ?? "a confident expression");
  if (!forma.via) {
    if (linea.famiglia === "bestia") return g("baseBestia");
    if (linea.famiglia === "spirito") return g("baseSpirito", e ?? "curious and playful");
    return g("baseUmanoide", e ?? "curious and playful");
  }
  if (linea.famiglia === "spirito") return g("fase1Spirito", e ?? ESPRESSIONE_VIA[forma.via]);
  if (forma.fase === 1) return g("fase1Umanoide", e ?? "a determined expression");
  return g("fase2", e ?? ESPRESSIONE_VIA[forma.via]);
}

const viaDi = (forma, linea, stesura) =>
  forma.via ? (linea.famiglia === "spirito" ? VIE_SPIRITI : VIE)[forma.via][stesura] : "";

/** L'inquadratura: quella della forma o della linea se ne hanno una; sennò di tre quarti girata
 *  a sinistra, e per bestie e leggendarie di tre quarti davanti. */
function vista(forma, linea, stesura) {
  const propria = campo(forma, linea, "vista");
  if (propria) return propria[stesura];
  const centro = campo(forma, linea, "centro");
  if (centro) return [VISTA[stesura], centro[stesura]].join(stesura === "gpt" ? " " : ", ");
  return (testaAlCentro(forma, linea) ? VISTA_FRONTALE : VISTA)[stesura];
}

/** Cosa allegare (§10.3): la fase 1 e la forma risvegliata vogliono la base; la fase 2 vuole la
 *  base e la fase 1 della stessa via. Le immagini sono le versioni già approvate. */
function allegaDi(forma, linea) {
  if (linea.famiglia === "leggendaria" || (!forma.via && !forma.risveglio)) return [];
  const base = linea.forme[0].id;
  if (forma.risveglio || forma.fase === 1) return [base];
  return [base, linea.forme.find((f) => f.via === forma.via && f.fase === 1).id];
}

/** Midjourney mescola le immagini allegate: con la base chibi accanto, una fase 2 torna verso le
 *  proporzioni da piccolo. Gli si allega solo la fase 1; ChatGPT invece le capisce come «prima». */
function allegaMj(forma, linea) {
  const tutte = allegaDi(forma, linea);
  return tutte.length > 1 ? tutte.slice(1) : tutte;
}

// ------------------------------------------------------------------ prompt

const maiuscola = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** La frase che accompagna le immagini allegate. Dice «la stessa creatura» e quali tratti tenere,
 *  sennò il generatore ne inventa una nuova che le somiglia soltanto. «Salvo dove la descrizione
 *  li cambia» serve alle forme che trasformano proprio un segno: il ciuffo che diventa corona o
 *  fiammella, la pelle di Nembino che si fa ardesia. Mai «evolve» né «awakened» (§10.4). */
function frasePerAllegati(forma, linea) {
  const allega = allegaDi(forma, linea);
  if (!allega.length) return "";
  const tieni = `Keep its colours and these traits, except where the description below changes them: ${segniDi(forma, linea)}.`;
  if (forma.risveglio) {
    return `The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. ${tieni}`;
  }
  const immagini = allega.length > 1 ? "images show" : "image shows";
  return `The attached ${immagini} this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. ${tieni}`;
}

/** Corpo intero, vista e fondo. Fumo, nebbia, nuvole e luce si chiedono come forme piene: una
 *  velatura semitrasparente mescola il fondo alla creatura, e lo script non sa più dove tagliare. */
function inquadratura(forma, linea) {
  const ombra = forma.ombraPortata ? "" : "no cast shadow, ";
  return [
    `Framing: ${FORMATI[formatoDi(forma, linea)].chatgpt}, full body, the whole creature inside with empty space around it, nothing cut off.`,
    vista(forma, linea, "gpt"),
    `Plain, flat, uniform ${fondoDi(forma, linea)} background, with no gradient and no vignette, and nothing else: no scenery, no floor, ${ombra}no text, no letters, no logo, no frame.`,
    "Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.",
  ].join(" ");
}

function promptChatGPT(forma, linea) {
  return [
    frasePerAllegati(forma, linea),
    [`${tipoDi(forma, linea).elemento} element.`, forma.soggetto, linea.natura ? `${linea.natura}, not a human.` : ""]
      .filter(Boolean).join(" "),
    gradino(forma, linea, "gpt"),
    viaDi(forma, linea, "gpt"),
    `Colours: ${coloriDi(forma, linea)}.`,
    STILE.gpt,
    inquadratura(forma, linea),
    `Avoid: ${evitaDi(forma, linea, "gpt")}.`,
  ].filter(Boolean).join("\n");
}

/** Midjourney (Niji 7) vuole una riga sola, i parametri in fondo e quello che non si vuole solo
 *  nel --no. Pesa di più quello che viene prima: quindi il soggetto, e subito dopo corpo intero e
 *  fondo, che in coda rischiavano di contare poco; poi gradino, via e stile in parole chiave.
 *  «Coloured in» e non «Colour palette»: la parola «palette» può far disegnare una tavolozza. Le
 *  immagini da allegare non stanno nel testo: si trascinano nella barra. L'ombra a terra si toglie
 *  a tutti tranne che alle creature d'Ombra, dove «shadow» è il loro corpo. Nel --no niente parole
 *  che il testo usa in un altro senso: «frame» contro «in frame», «motion blur» contro l'Aggro
 *  «in motion», «background glow» contro il fondo; il controllo in fondo le elenca. */
function promptMidjourney(forma, linea) {
  const testo = [
    `${tipoDi(forma, linea).elemento} element.`,
    forma.soggetto,
    linea.natura ? `${linea.natura}.` : "",
    `Full body, the whole creature visible with a clear margin around it, isolated on a plain flat ${fondoDi(forma, linea)} background.`,
    allegaMj(forma, linea).length ? `The same ${linea.chi}, recognisable by ${segniDi(forma, linea)}.` : "",
    maiuscola(`${[gradino(forma, linea, "mj"), viaDi(forma, linea, "mj")].filter(Boolean).join(", ")}.`),
    `Coloured in ${coloriDi(forma, linea)}.`,
    `${maiuscola(vista(forma, linea, "mj"))}.`,
    STILE.mj,
  ].filter(Boolean).join(" ");
  const ombre = campo(forma, linea, "tipo") === "ombra" ? "" : "cast shadow, drop shadow, ";
  const no = `${evitaDi(forma, linea, "mj")}, ${ombre}lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor`;
  return `${testo} --niji 7 --ar ${FORMATI[formatoDi(forma, linea)].mj} --no ${no}`;
}

// ------------------------------------------------------------------ controlli

// Un id doppio, una linea storta o una parola vietata fermano tutto: un file di prompt con un
// buco lo si scopre a metà serie, quando le immagini sono già pagate.
const coppie = [
  ...LINEE.flatMap((linea) => linea.forme.map((forma) => ({ forma, linea }))),
  ...LEGGENDARIE.map((forma) => ({ forma, linea: LINEA_LEGGENDARIA })),
];
const errori = [];
const ids = coppie.map(({ forma }) => forma.id);
if (new Set(ids).size !== ids.length) errori.push("un id è ripetuto");

/** Le forme che ogni famiglia deve avere, oltre alla base (§4 e brief del gameplay). */
const ATTESE = {
  umanoide: ["aggro-1", "aggro-2", "control-1", "control-2", "utility-1", "utility-2"],
  spirito: ["aggro-1", "control-1", "utility-1"],
  bestia: ["risveglio"],
};
for (const linea of LINEE) {
  const [base, ...altre] = linea.forme;
  if (base.via || base.risveglio) errori.push(`${linea.nome}: la prima forma non è la base`);
  const trovate = altre.map((f) => (f.risveglio ? "risveglio" : `${f.via}-${f.fase}`)).sort().join(" ");
  if (trovate !== [...ATTESE[linea.famiglia]].sort().join(" ")) {
    errori.push(`${linea.nome}: forme ${trovate}, ne servono ${ATTESE[linea.famiglia].join(" ")}`);
  }
  if (!TIPI[linea.tipo] || !FONDI[linea.fondo]) errori.push(`${linea.nome}: tipo o fondo sconosciuto`);
  if (linea.forme.some((f) => f.fondo)) errori.push(`${linea.nome}: un fondo per forma (il fondo è della linea)`);
}
for (const tipo of Object.keys(TIPI)) {
  const famiglie = LINEE.filter((l) => l.tipo === tipo).map((l) => l.famiglia).sort().join(" ");
  if (famiglie !== "bestia spirito umanoide") errori.push(`${tipo}: famiglie ${famiglie}`);
}
if (coppie.length !== 81) errori.push(`${coppie.length} disegni invece di 81`);

// Le parole che i generatori prendono alla lettera (§10.4), i nomi di altri giochi (§9) e, nel
// testo per Midjourney, le negazioni.
const VIETATE = /\b(evolv\w*|evolution\w*|awaken\w*|mega|ultimate|final forms?|legendary|cards?|imps?|triangles|blocks|blocky|phase|stage|two heads|pok[eé]mon\w*)\b/i;
const FONTI = /pikachu|digimon|ghibli|totoro|zelda|korok|deku|kirito|hollow knight|kingdom hearts|heartless|final fantasy|god of war|dragon quest|zapdos|mareep|wooloo|kabuto|froslass|shiva|charcadet|ceruledge|nihilego|lusamine|slakoth|torterra|wishiwashi|mantine|celaray|fenrir|flintstone|nausica|ohmu/i;
const NEGAZIONI = /\b(not|no|never|without|none|nobody|nothing|nor)\b/i;
/** Parole troppo generiche per dire qualcosa quando stanno sia nel testo sia nel --no. */
const NEUTRE = new Set(["with", "from", "into", "made", "that", "this", "only", "like", "around", "over", "under"]);
const sovrapposte = [];
for (const { forma, linea } of coppie) {
  const gpt = promptChatGPT(forma, linea);
  const mj = promptMidjourney(forma, linea);
  for (const [nome, testo] of [["ChatGPT", gpt], ["Midjourney", mj]]) {
    const parola = testo.match(VIETATE) ?? testo.match(FONTI);
    if (parola) errori.push(`${forma.id} (${nome}): contiene «${parola[0]}»`);
    if (/#[0-9a-f]{3,6}\b|%/i.test(testo)) errori.push(`${forma.id} (${nome}): un codice colore o una percentuale`);
    if (testo.includes("undefined")) errori.push(`${forma.id} (${nome}): un campo mancante`);
  }
  const [positivoMj, noMj] = mj.split(" --no ");
  const negazione = positivoMj.match(NEGAZIONI);
  if (negazione) errori.push(`${forma.id} (Midjourney): negazione «${negazione[0]}» nel testo, va nel --no`);
  // «letters» è ammesso solo dove si dice di NON disegnarle.
  const positivoGpt = gpt.split("\n").filter((r) => !/^(Framing|Avoid):/.test(r)).join("\n");
  for (const testo of [positivoGpt, positivoMj]) {
    if (/\bletters?\b/i.test(testo)) errori.push(`${forma.id}: «letters» fuori da un divieto (si scrive «envelopes»)`);
  }
  // Una parola del --no che compare anche nel testo: non ferma niente, ma va guardata, perché
  // il --no la toglie anche dove serve (il ventaglio di foglie di Muschietto, la corona di brace).
  const parole = (s) => new Set(s.toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const nelTesto = parole(positivoMj);
  const comuni = [...parole(noMj)].filter((p) => nelTesto.has(p) && !NEUTRE.has(p));
  if (comuni.length) sovrapposte.push(`${forma.id}: ${comuni.join(", ")}`);
}
if (errori.length) {
  console.error(errori.join("\n"));
  process.exit(1);
}

// ------------------------------------------------------------------ documento

const RECINTO = "```";
const cod = (s) => "`" + s + "`";
const ancora = (id) => `<a id="${id}"></a>`;
const link = (id, testo = id) => `[${testo}](#${id})`;
const file = (ids) => ids.map((id) => cod(`${id}.png`)).join(" e ");

function etichetta(forma, linea) {
  if (linea.famiglia === "leggendaria") return `Leggendaria · *${forma.attacco}*`;
  if (forma.risveglio) return `Risvegliata · abilità *${forma.risveglio}*`;
  if (forma.via) return `${NOMI_VIA[forma.via]}, fase ${forma.fase} · *${forma.attacco}*`;
  return "Base";
}

function rigaAllega(forma, linea) {
  const gpt = allegaDi(forma, linea);
  const mj = allegaMj(forma, linea);
  if (!gpt.length) return "**Allega:** niente";
  if (gpt.length === mj.length) return `**Allega:** ${file(gpt)} (la versione approvata)`;
  return `**Allega:** ${file(gpt)} per ChatGPT, solo ${file(mj)} per Midjourney (le versioni approvate)`;
}

function scheda(forma, linea) {
  return [
    ancora(forma.id),
    `#### ${cod(forma.id)} — ${etichetta(forma, linea)}`,
    "",
    rigaAllega(forma, linea),
    "",
    "ChatGPT:",
    "",
    `${RECINTO}text`,
    promptChatGPT(forma, linea),
    RECINTO,
    "",
    "Midjourney:",
    "",
    `${RECINTO}text`,
    promptMidjourney(forma, linea),
    RECINTO,
    "",
  ].join("\n");
}

const perTipo = Object.keys(TIPI);
const lineaDi = (tipo, famiglia) => LINEE.find((l) => l.tipo === tipo && l.famiglia === famiglia);
const coppiaDi = (id) => coppie.find(({ forma }) => forma.id === id);
/** Le linee coi colori loro (§3): per loro la tavola allegata farebbe più male che bene. */
const COLORI_PROPRI = LINEE.filter((l) => l.colori || l.forme.some((f) => f.colori)).map((l) => l.nome);
const elenco = (voci) => (voci.length > 1 ? `${voci.slice(0, -1).join(", ")} e ${voci.at(-1)}` : voci[0]);
/** La prova: le tre iniziali, un eroe che cresce due volte e prende anche un'altra via, una bestia
 *  col suo Risveglio. Dentro ci sono le cose più difficili da tenere uguali e da far uscire giuste:
 *  la stessa creatura che cresce, la cresta di vetro di Ondina, le piastre di carbone di Favillo
 *  che non devono diventare il bambino di carbone del §9. */
const PROVA = ["favillo", "fiammardo", "fiammagno", "favillo-control-1", "muschietto", "muschietto-risveglio", "ondina"];

const testa = `# I prompt delle creature — dipinto anime

*Generato da ${cod("docs/arte/prompt-creature.mjs")} a partire dalle schede di
[${cod("arte-creature.md")}](arte-creature.md) (versione 3). Per cambiare un prompt si cambia lo
script e lo si rilancia: ${cod("node docs/arte/prompt-creature.mjs")}.*

81 disegni: 18 basi, 54 forme delle vie, 6 forme risvegliate e 3 leggendarie. Per ognuno c'è un
prompt per ChatGPT e uno per Midjourney: stesso contenuto, scritto come lo vuole ciascuno.

## Come si usano

1. **Prima la prova, poi la serie.** Fai i sette disegni della ${link("prova", "prova")} con
   ChatGPT **e** con Midjourney, e passameli: scegliamo lo strumento guardandoli. Da lì in poi
   **solo quello**, per tutte le 81 immagini: due strumenti nella stessa serie si riconoscono a
   occhio.
2. **Una linea alla volta, la base per prima.** Ogni forma evoluta vuole allegate le immagini già
   approvate della sua linea: la riga **Allega** dice quali, e per una fase 2 non sono le stesse
   nei due strumenti. È questo che la fa riconoscere come la stessa creatura.
3. **ChatGPT.** Una chat nuova per ogni forma, così una via non si porta dietro gli oggetti di
   quella prima: incolla il prompt e allega i file. Se i colori escono sbagliati, allega anche
   [${cod("arte/tavolozze.png")}](arte/tavolozze.png) e aggiungi in fondo al prompt *Use only the
   colours of the "Brace" row of the attached palette; do not draw the palette or any text.*, con il
   nome del tipo come è scritto nella tavola (Brace, Germoglio, Pietra, Tuono, Marea, Ombra). Non
   per ${elenco([...COLORI_PROPRI, "le leggendarie"])}: hanno colori loro di proposito, e la tavola
   li cancellerebbe.
4. **Midjourney** (modello Niji 7, quello per l'anime). Incolla il prompt e trascina nella barra le
   immagini da allegare come **Image Prompt**. La prima immagine approvata di **ogni tipo**
   mettila come **Style Reference** nelle altre dello stesso tipo: tiene lo stile uguale senza
   portare i colori di un tipo negli altri (una sola per tutte farebbe arancioni anche le Marea).
   Ne escono quattro: scegline una e ingrandiscila (Upscale) prima di salvarla. Parti senza
   ${cod("--iw")}; se un'evoluzione perde i segni della sua linea aggiungi ${cod("--iw 1.5")} in
   fondo, se invece resta con le proporzioni da piccola ${cod("--iw 0.5")}. Midjourney ha cambiato
   più volte i riferimenti nel 2026: se un parametro viene rifiutato, dimmelo e adeguo i prompt.
5. **Il fondo è una tinta unita** (grigio chiaro o antracite, scelto per staccare dalla creatura):
   lo tolgo io, e misura, linea di terra, ombra e sfondo li metto io (${cod("arte-creature.md")},
   §10.3). Non chiedere lo sfondo trasparente: ChatGPT spesso disegna una finta scacchiera.
6. **Girata dalla parte sbagliata? Tienila**: la specchio io (§6). Si rigenera invece per la
   sagoma, per un segno che manca, per una trappola (§9) e per quello che il ritaglio non regge: un
   fondo che sfuma o non è tutto dello stesso grigio, un'ombra a terra, un pavimento, acqua o
   cielo (non la pozzanghera di Ondina e delle sue forme: è un suo segno, e la tengo), una parte
   tagliata dal bordo, effetti staccati e lontani dal corpo, parti trasparenti.
7. **Se un'immagine somiglia a una creatura famosa, si butta e si rigenera**: non si ritocca, perché
   il ritocco tiene la sagoma, ed è la sagoma che somiglia (§9).
8. **Salva col nome dell'id** (${cod("fiammardo.png")}) in una cartella fuori dal gioco e passamele:
   le controllo una per una (sagoma, gradino, via, segni che restano) prima che tu vada avanti con
   la forma dopo.

${ancora("prova")}
## La prova

Sette immagini, le stesse con i due strumenti: le tre creature iniziali, Favillo che cresce due
volte e prende anche la via Control, Muschietto col suo Risveglio. Ci sono le cose più difficili da
tenere uguali (la stessa creatura che cresce) e da far uscire giuste (la cresta di vetro di Ondina,
le piastre di carbone di Favillo che non devono diventare un bambino di carbone). Per le forme
evolute allega le immagini uscite nella prova con lo stesso strumento.

| | Id | Allega |
|---|---|---|
${PROVA.map((id, i) => {
  const { forma, linea } = coppiaDi(id);
  const gpt = allegaDi(forma, linea);
  const mj = allegaMj(forma, linea);
  const allega = !gpt.length ? "—" : gpt.length === mj.length ? file(gpt) : `${file(gpt)} (Midjourney: solo ${file(mj)})`;
  return `| ${i + 1} | ${link(id)} | ${allega} |`;
}).join("\n")}

## Tutte le creature

| Tipo | Bestia · solo base, col Risveglio | Spirito · una evoluzione | Umanoide · due evoluzioni |
|---|---|---|---|
${perTipo
  .map((t) => {
    const cella = (famiglia) => {
      const l = lineaDi(t, famiglia);
      return l.forme.map((f, i) => link(f.id, i === 0 ? `**${l.nome}**` : f.id)).join(" · ");
    };
    return `| ${TIPI[t].titolo} | ${cella("bestia")} | ${cella("spirito")} | ${cella("umanoide")} |`;
  })
  .join("\n")}
| Leggendarie | ${LEGGENDARIE.map((f) => link(f.id, `**${f.nome}**`)).join(" · ")} | | |
`;

const corpo = perTipo
  .map((t) =>
    [
      `## ${TIPI[t].titolo}`,
      "",
      ...LINEE.filter((l) => l.tipo === t).map((l) =>
        [
          `### ${l.nome} — ${FAMIGLIE[l.famiglia]}${l.iniziale ? ", iniziale" : ""}`,
          "",
          ...l.forme.map((f) => scheda(f, l)),
        ].join("\n"),
      ),
    ].join("\n"),
  )
  .join("\n");

const leggendarie = ["## Leggendarie", "", ...LEGGENDARIE.map((f) => scheda(f, LINEA_LEGGENDARIA))].join("\n");

writeFileSync(USCITA, `${testa}\n${corpo}\n${leggendarie}`, "utf8");
console.log(`scritto ${USCITA}: ${coppie.length} disegni, ${coppie.length * 2} prompt`);
if (sovrapposte.length) console.log(`\nparole sia nel testo sia nel --no (da guardare):\n${sovrapposte.join("\n")}`);
