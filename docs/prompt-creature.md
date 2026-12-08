# I prompt delle creature — dipinto anime

*Generato da `docs/arte/prompt-creature.mjs` a partire dalle schede di
[`arte-creature.md`](arte-creature.md) (versione 3). Per cambiare un prompt si cambia lo
script e lo si rilancia: `node docs/arte/prompt-creature.mjs`.*

81 disegni: 18 basi, 54 forme delle vie, 6 forme risvegliate e 3 leggendarie. Per ognuno c'è un
prompt per ChatGPT e uno per Midjourney: stesso contenuto, scritto come lo vuole ciascuno.

## Come si usano

1. **Prima la prova, poi la serie.** Fai i sette disegni della [prova](#prova) con
   ChatGPT **e** con Midjourney, e passameli: scegliamo lo strumento guardandoli. Da lì in poi
   **solo quello**, per tutte le 81 immagini: due strumenti nella stessa serie si riconoscono a
   occhio.
2. **Una linea alla volta, la base per prima.** Ogni forma evoluta vuole allegate le immagini già
   approvate della sua linea: la riga **Allega** dice quali, e per una fase 2 non sono le stesse
   nei due strumenti. È questo che la fa riconoscere come la stessa creatura.
3. **ChatGPT.** Una chat nuova per ogni forma, così una via non si porta dietro gli oggetti di
   quella prima: incolla il prompt e allega i file. Se i colori escono sbagliati, allega anche
   [`arte/tavolozze.png`](arte/tavolozze.png) e aggiungi in fondo al prompt *Use only the
   colours of the "Brace" row of the attached palette; do not draw the palette or any text.*, con il
   nome del tipo come è scritto nella tavola (Brace, Germoglio, Pietra, Tuono, Marea, Ombra). Non
   per Cenerino, Ghiandino, Basaltino, Nembino, Fosco, Nebbiolo e le leggendarie: hanno colori loro di proposito, e la tavola
   li cancellerebbe.
4. **Midjourney** (modello Niji 7, quello per l'anime). Incolla il prompt e trascina nella barra le
   immagini da allegare come **Image Prompt**. La prima immagine approvata di **ogni tipo**
   mettila come **Style Reference** nelle altre dello stesso tipo: tiene lo stile uguale senza
   portare i colori di un tipo negli altri (una sola per tutte farebbe arancioni anche le Marea).
   Ne escono quattro: scegline una e ingrandiscila (Upscale) prima di salvarla. Parti senza
   `--iw`; se un'evoluzione perde i segni della sua linea aggiungi `--iw 1.5` in
   fondo, se invece resta con le proporzioni da piccola `--iw 0.5`. Midjourney ha cambiato
   più volte i riferimenti nel 2026: se un parametro viene rifiutato, dimmelo e adeguo i prompt.
5. **Il fondo è una tinta unita** (grigio chiaro o antracite, scelto per staccare dalla creatura):
   lo tolgo io, e misura, linea di terra, ombra e sfondo li metto io (`arte-creature.md`,
   §10.3). Non chiedere lo sfondo trasparente: ChatGPT spesso disegna una finta scacchiera.
6. **Girata dalla parte sbagliata? Tienila**: la specchio io (§6). Si rigenera invece per la
   sagoma, per un segno che manca, per una trappola (§9) e per quello che il ritaglio non regge: un
   fondo che sfuma o non è tutto dello stesso grigio, un'ombra a terra, un pavimento, acqua o
   cielo (non la pozzanghera di Ondina e delle sue forme: è un suo segno, e la tengo), una parte
   tagliata dal bordo, effetti staccati e lontani dal corpo, parti trasparenti.
7. **Se un'immagine somiglia a una creatura famosa, si butta e si rigenera**: non si ritocca, perché
   il ritocco tiene la sagoma, ed è la sagoma che somiglia (§9).
8. **Salva col nome dell'id** (`fiammardo.png`) in una cartella fuori dal gioco e passamele:
   le controllo una per una (sagoma, gradino, via, segni che restano) prima che tu vada avanti con
   la forma dopo.

<a id="prova"></a>
## La prova

Sette immagini, le stesse con i due strumenti: le tre creature iniziali, Favillo che cresce due
volte e prende anche la via Control, Muschietto col suo Risveglio. Ci sono le cose più difficili da
tenere uguali (la stessa creatura che cresce) e da far uscire giuste (la cresta di vetro di Ondina,
le piastre di carbone di Favillo che non devono diventare un bambino di carbone). Per le forme
evolute allega le immagini uscite nella prova con lo stesso strumento.

| | Id | Allega |
|---|---|---|
| 1 | [favillo](#favillo) | — |
| 2 | [fiammardo](#fiammardo) | `favillo.png` |
| 3 | [fiammagno](#fiammagno) | `favillo.png` e `fiammardo.png` (Midjourney: solo `fiammardo.png`) |
| 4 | [favillo-control-1](#favillo-control-1) | `favillo.png` |
| 5 | [muschietto](#muschietto) | — |
| 6 | [muschietto-risveglio](#muschietto-risveglio) | `muschietto.png` |
| 7 | [ondina](#ondina) | — |

## Tutte le creature

| Tipo | Bestia · solo base, col Risveglio | Spirito · una evoluzione | Umanoide · due evoluzioni |
|---|---|---|---|
| Brace | [**Tizzone**](#tizzone) · [tizzone-risveglio](#tizzone-risveglio) | [**Cenerino**](#cenerino) · [cenerino-aggro-1](#cenerino-aggro-1) · [cenerino-control-1](#cenerino-control-1) · [ceneraccio](#ceneraccio) | [**Favillo**](#favillo) · [fiammardo](#fiammardo) · [fiammagno](#fiammagno) · [favillo-control-1](#favillo-control-1) · [favillo-control-2](#favillo-control-2) · [favillo-utility-1](#favillo-utility-1) · [favillo-utility-2](#favillo-utility-2) |
| Germoglio | [**Muschietto**](#muschietto) · [muschietto-risveglio](#muschietto-risveglio) | [**Ghiandino**](#ghiandino) · [ghiandino-aggro-1](#ghiandino-aggro-1) · [quercione](#quercione) · [ghiandino-utility-1](#ghiandino-utility-1) | [**Felcina**](#felcina) · [felcina-aggro-1](#felcina-aggro-1) · [felcina-aggro-2](#felcina-aggro-2) · [felcina-control-1](#felcina-control-1) · [felcina-control-2](#felcina-control-2) · [frondosa](#frondosa) · [felcina-utility-2](#felcina-utility-2) |
| Pietra | [**Grevo**](#grevo) · [grevo-risveglio](#grevo-risveglio) | [**Basaltino**](#basaltino) · [basaltino-aggro-1](#basaltino-aggro-1) · [basaltino-control-1](#basaltino-control-1) · [basaltone](#basaltone) | [**Ciottolo**](#ciottolo) · [macigno](#macigno) · [ciottolo-aggro-2](#ciottolo-aggro-2) · [ciottolo-control-1](#ciottolo-control-1) · [ciottolo-control-2](#ciottolo-control-2) · [ciottolo-utility-1](#ciottolo-utility-1) · [ciottolo-utility-2](#ciottolo-utility-2) |
| Tuono | [**Nembino**](#nembino) · [nembino-risveglio](#nembino-risveglio) | [**Volticchio**](#volticchio) · [volticchio-aggro-1](#volticchio-aggro-1) · [volticchio-control-1](#volticchio-control-1) · [anellampo](#anellampo) | [**Scattino**](#scattino) · [saettone](#saettone) · [scattino-aggro-2](#scattino-aggro-2) · [scattino-control-1](#scattino-control-1) · [scattino-control-2](#scattino-control-2) · [scattino-utility-1](#scattino-utility-1) · [scattino-utility-2](#scattino-utility-2) |
| Marea | [**Corallina**](#corallina) · [corallina-risveglio](#corallina-risveglio) | [**Ondina**](#ondina) · [ondalta](#ondalta) · [ondina-control-1](#ondina-control-1) · [ondina-utility-1](#ondina-utility-1) | [**Medusella**](#medusella) · [medusella-aggro-1](#medusella-aggro-1) · [medusella-aggro-2](#medusella-aggro-2) · [medusella-control-1](#medusella-control-1) · [medusella-control-2](#medusella-control-2) · [medusalta](#medusalta) · [medusella-utility-2](#medusella-utility-2) |
| Ombra | [**Fosco**](#fosco) · [fosco-risveglio](#fosco-risveglio) | [**Nebbiolo**](#nebbiolo) · [nebbiolo-aggro-1](#nebbiolo-aggro-1) · [nebbiolo-control-1](#nebbiolo-control-1) · [caligine](#caligine) | [**Penombra**](#penombra) · [penombra-aggro-1](#penombra-aggro-1) · [penombra-aggro-2](#penombra-aggro-2) · [tenebrone](#tenebrone) · [penombra-control-2](#penombra-control-2) · [penombra-utility-1](#penombra-utility-1) · [penombra-utility-2](#penombra-utility-2) |
| Leggendarie | [**Vorago**](#vorago) · [**Fornace**](#fornace) · [**Tempestra**](#tempestra) | | |

## Brace

### Favillo — umanoide, due evoluzioni, iniziale

<a id="favillo"></a>
#### `favillo` — Base

**Allega:** niente

ChatGPT:

```text
Fire element. A tiny elemental sprite made of smouldering dry moss: a rust-orange tuft of tinder shaped like a small two-legged creature, its edges glowing with embers. On top of its head a tuft of dry moss whose tips glow like embers. Big amber eyes, tiny hands with ember claws. Caught mid-hop, with two or three sparks trailing behind. An elemental creature made of smouldering moss, not a human.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny embers and sparks close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments.
```

Midjourney:

```text
Fire element. A tiny elemental sprite made of smouldering dry moss: a rust-orange tuft of tinder shaped like a small two-legged creature, its edges glowing with embers. On top of its head a tuft of dry moss whose tips glow like embers. Big amber eyes, tiny hands with ember claws. Caught mid-hop, with two or three sparks trailing behind. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="fiammardo"></a>
#### `fiammardo` — Aggro, fase 1 · *Rogo ardente*

**Allega:** `favillo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes.
Fire element. A young swordsman of smouldering moss, slimmer and taller. It wields an iron fire poker like a rapier, the tip red-hot, and wears scorched leather bracers. The moss tuft is swept back into a crest. Low lunge, leaning forward, sparks flying forward. An elemental creature made of smouldering moss, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few embers and sparks around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments.
```

Midjourney:

```text
Fire element. A young swordsman of smouldering moss, slimmer and taller. It wields an iron fire poker like a rapier, the tip red-hot, and wears scorched leather bracers. The moss tuft is swept back into a crest. Low lunge, leaning forward, sparks flying forward. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes. Older and stronger, head a quarter of its height, first handmade gear, a few embers and sparks around its hands, a determined expression, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="fiammagno"></a>
#### `fiammagno` — Aggro, fase 2 · *Corona ardente*

**Allega:** `favillo.png` e `fiammardo.png` per ChatGPT, solo `fiammardo.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body and the big amber eyes.
Fire element. The king of flames: the smouldering moss body now burns with full flames under plates of blackened forge iron with rivets, and jagged pointed iron pauldrons. On its brow a crown of five separate glowing embers. A huge iron fire-hook halberd, red-hot along the edge. Ember shards raining forward. Wide attacking stance. An elemental creature made of smouldering moss, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of embers and sparks close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments.
```

Midjourney:

```text
Fire element. The king of flames: the smouldering moss body now burns with full flames under plates of blackened forge iron with rivets, and jagged pointed iron pauldrons. On its brow a crown of five separate glowing embers. A huge iron fire-hook halberd, red-hot along the edge. Ember shards raining forward. Wide attacking stance. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body and the big amber eyes. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of embers and sparks close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="favillo-control-1"></a>
#### `favillo-control-1` — Control, fase 1 · *Scorza di brace*

**Allega:** `favillo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes.
Fire element. Square plates of hardened charcoal crust cover the rust-orange moss body like armour, with glowing seams between them; the moss still shows at the joints and on the head. It holds a rectangular shield of charcoal. Legs wide apart. An elemental creature made of smouldering moss, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few embers and sparks around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a flame on the head, blades growing from the arms, lizard, fox, monkey, a child made entirely of coal, a human, gold ornaments.
```

Midjourney:

```text
Fire element. Square plates of hardened charcoal crust cover the rust-orange moss body like armour, with glowing seams between them; the moss still shows at the joints and on the head. It holds a rectangular shield of charcoal. Legs wide apart. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes. Older and stronger, head a quarter of its height, first handmade gear, a few embers and sparks around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a flame on the head, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="favillo-control-2"></a>
#### `favillo-control-2` — Control, fase 2 · *Mantello di fiamme*

**Allega:** `favillo.png` e `favillo-control-1.png` per ChatGPT, solo `favillo-control-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes.
Fire element. Tall and squared-off: a mantle of still, standing flames held closed in front of the body as a flat barrier; the tongues of flame point outward, sharp-tipped. Symmetric and immovable. An elemental creature made of smouldering moss, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of embers and sparks close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey, a flame on the head, a human, gold ornaments.
```

Midjourney:

```text
Fire element. Tall and squared-off: a mantle of still, standing flames held closed in front of the body as a flat barrier; the tongues of flame point outward, sharp-tipped. Symmetric and immovable. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of embers and sparks close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="favillo-utility-1"></a>
#### `favillo-utility-1` — Utility, fase 1 · *Fumo negli occhi*

**Allega:** `favillo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes.
Fire element. A prankster carrying a forge bellows under one arm: it puffs rings of smoke that spin in the air. An elemental creature made of smouldering moss, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few embers and sparks around its hands or its gear; three or four colours and one accent; a sly, mischievous look; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments.
```

Midjourney:

```text
Fire element. A prankster carrying a forge bellows under one arm: it puffs rings of smoke that spin in the air. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes. Older and stronger, head a quarter of its height, first handmade gear, a few embers and sparks around its hands, a sly, mischievous look, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="favillo-utility-2"></a>
#### `favillo-utility-2` — Utility, fase 2 · *Fiamma che guida*

**Allega:** `favillo.png` e `favillo-utility-1.png` per ChatGPT, solo `favillo-utility-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes.
Fire element. The guide: a slender figure of smouldering moss holding a tall staff topped by an iron-and-glass lantern with a still white flame inside; the tips of its moss tuft glow white and still. Floating slightly, lit by its lantern. An elemental creature made of smouldering moss, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of embers and sparks close to the body; full palette, high contrast; a sly or focused expression; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments.
```

Midjourney:

```text
Fire element. The guide: a slender figure of smouldering moss holding a tall staff topped by an iron-and-glass lantern with a still white flame inside; the tips of its moss tuft glow white and still. Floating slightly, lit by its lantern. An elemental creature made of smouldering moss. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering-moss elemental, recognisable by the rust-orange smouldering moss body, the moss tuft with glowing tips on its head and the big amber eyes. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of embers and sparks close to the body, high contrast, a sly or focused expression, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no horns, a tail, a flame on the head, a child made of coal, blades growing from the arms, lizard, fox, monkey, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Tizzone — bestia, solo base col Risveglio

<a id="tizzone"></a>
#### `tizzone` — Base

**Allega:** niente

ChatGPT:

```text
Fire element. A low, heavy beast, long and squat, made of a thick log that smoulders with a deep red glow: ember-red bark with blackened tips, the tree rings visible on its rump, short legs like pruned branches with root claws. Its open mouth reveals a glowing hearth inside. A thin wisp of smoke rises from its back. Head low and stubborn.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a wolf, a dog, a fox, flames on the head, a furnace in the chest, flames, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Fire element. A low, heavy beast, long and squat, made of a thick log that smoulders with a deep red glow: ember-red bark with blackened tips, the tree rings visible on its rump, short legs like pruned branches with root claws. Its open mouth reveals a glowing hearth inside. A thin wisp of smoke rises from its back. Head low and stubborn. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a wolf, a dog, a fox, flames on the head, a furnace in the chest, flames, a cub, baby proportions, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="tizzone-risveglio"></a>
#### `tizzone-risveglio` — Risvegliata · abilità *Focolare*

**Allega:** `tizzone.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the tree rings, the ember-red bark with blackened tips and the glowing hearth inside its mouth.
Fire element. The walking bonfire: on its back a stack of logs burns with tall flames; the bark has split along the rings, with white-yellow heat glowing inside; the wisp of smoke has become a short, thick plume. A ring of warm embers lies around its paws.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a confident expression; seen from below.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a wolf, a dog, a fox, a furnace in the chest, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Fire element. The walking bonfire: on its back a stack of logs burns with tall flames; the bark has split along the rings, with white-yellow heat glowing inside; the wisp of smoke has become a short, thick plume. A ring of warm embers lies around its paws. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same smouldering log beast, recognisable by the tree rings, the ember-red bark with blackened tips and the glowing hearth inside its mouth. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a confident expression, seen from below. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a wolf, a dog, a fox, a furnace in the chest, a floating symbol, a rainbow aura, a cocoon, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Cenerino — spirito, una evoluzione

<a id="cenerino"></a>
#### `cenerino` — Base

**Allega:** niente

ChatGPT:

```text
Fire element. A small spirit made of a curl of smoke and ash rising vertically, warm grey, its lower end tapering to a soft point. In its middle three embers arranged in a triangle, which light up when it laughs; two little ember eyes. The tip of the curl crumbles into a trail of ash.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny embers and sparks close to it, two or three soft colours; curious and playful; seen at eye level.
Colours: muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments.
```

Midjourney:

```text
Fire element. A small spirit made of a curl of smoke and ash rising vertically, warm grey, its lower end tapering to a soft point. In its middle three embers arranged in a triangle, which light up when it laughs; two little ember eyes. The tip of the curl crumbles into a trail of ash. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, a tiny simple shape, two or three soft colours, curious and playful, eye-level view. Coloured in muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="cenerino-aggro-1"></a>
#### `cenerino-aggro-1` — Aggro, fase 1 · *Pioggia di scintille*

**Allega:** `cenerino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the three embers in a triangle, the two little ember eyes and the warm ash-grey colour.
Fire element. A tall, sharp column of ash bent forward like a flame in the wind: the smoke curl has opened into two arms of smoke that hurl handfuls of sparks forward.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with embers and sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments.
```

Midjourney:

```text
Fire element. A tall, sharp column of ash bent forward like a flame in the wind: the smoke curl has opened into two arms of smoke that hurl handfuls of sparks forward. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same ash-and-smoke spirit, recognisable by the three embers in a triangle, the two little ember eyes and the warm ash-grey colour. The most powerful, fully developed version of this creature, bigger and more complex, embers and sparks gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="cenerino-control-1"></a>
#### `cenerino-control-1` — Control, fase 1 · *Coltre di cenere*

**Allega:** `cenerino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the three embers in a triangle, the two little ember eyes and the warm ash-grey colour.
Fire element. A squat, square-sided block of packed pale ash with a hard grey crust on top; the eyes in a narrow slit, and the three embers glowing inside through cracks. Heavy and motionless.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with embers and sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments.
```

Midjourney:

```text
Fire element. A squat, square-sided block of packed pale ash with a hard grey crust on top; the eyes in a narrow slit, and the three embers glowing inside through cracks. Heavy and motionless. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same ash-and-smoke spirit, recognisable by the three embers in a triangle, the two little ember eyes and the warm ash-grey colour. The most powerful, fully developed version of this creature, bigger and more complex, embers and sparks gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no fuzzy black soot balls, a cloud with a face, a ghost in a sheet, a genie, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ceneraccio"></a>
#### `ceneraccio` — Utility, fase 1 · *Nube di cenere*

**Allega:** `cenerino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the three embers in a triangle, the two little ember eyes and the warm ash-grey colour.
Fire element. A sleepy cloud of ash floating in the air, heavy eyelids, a ring of smoke spinning around its middle; the three embers dimmed to a faint glow.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with embers and sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a drowsy, half-asleep expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: fuzzy black soot balls, a ghost in a sheet, a genie, gold ornaments.
```

Midjourney:

```text
Fire element. A sleepy cloud of ash floating in the air, heavy eyelids, a ring of smoke spinning around its middle; the three embers dimmed to a faint glow. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same ash-and-smoke spirit, recognisable by the three embers in a triangle, the two little ember eyes and the warm ash-grey colour. The most powerful, fully developed version of this creature, bigger and more complex, embers and sparks gathering close around it, dramatic silhouette, high contrast, a drowsy, half-asleep expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in muted warm ash grey as the main colour, ember orange and flame red only on the embers and sparks, deep maroon shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no fuzzy black soot balls, a ghost in a sheet, a genie, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Germoglio

### Muschietto — bestia, solo base col Risveglio, iniziale

<a id="muschietto"></a>
#### `muschietto` — Base

**Allega:** niente

ChatGPT:

```text
Plant element. A big, heavy adult sloth sitting upright, its fur made of thick green moss with tiny ferns and lichens growing in it. A dark mask around sleepy half-closed eyes, very long arms with three curved claws on each hand, a vine for a tail. A fan of small mimosa leaflets rises from its back above its shoulders, behind its head, spread open. Slow and calm, impossible to move.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a leaf hat, an umbrella, a tree, lying down, brown fur, an ape, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Plant element. A big, heavy adult sloth sitting upright, its fur made of thick green moss with tiny ferns and lichens growing in it. A dark mask around sleepy half-closed eyes, very long arms with three curved claws on each hand, a vine for a tail. A fan of small mimosa leaflets rises from its back above its shoulders, behind its head, spread open. Slow and calm, impossible to move. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a leaf hat, an umbrella, a tree, lying down, brown fur, an ape, a cub, baby proportions, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="muschietto-risveglio"></a>
#### `muschietto-risveglio` — Risvegliata · abilità *Fotosintesi*

**Allega:** `muschietto.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the fan of mimosa leaflets behind its shoulders, the dark eye mask, the three curved claws, the moss fur and the seated pose.
Plant element. The moss sloth, still sitting upright, now wide awake: bright green eyes inside the dark mask. The mimosa fan behind its shoulders is fully open, as wide as its body. Its fur is blooming with small white flowers and pink pom-pom flowers, small sprouts grow from its fur, and flakes of green light rise from the fan. Calm and huge.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a calm, confident expression; seen from below.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a leaf hat, an umbrella, a tree, lying down, brown fur, an ape, standing up, raised arms, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Plant element. The moss sloth, still sitting upright, now wide awake: bright green eyes inside the dark mask. The mimosa fan behind its shoulders is fully open, as wide as its body. Its fur is blooming with small white flowers and pink pom-pom flowers, small sprouts grow from its fur, and flakes of green light rise from the fan. Calm and huge. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same moss sloth, recognisable by the fan of mimosa leaflets behind its shoulders, the dark eye mask, the three curved claws, the moss fur and the seated pose. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a calm, confident expression, seen from below. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a leaf hat, an umbrella, a tree, lying down, brown fur, an ape, standing up, raised arms, a floating symbol, a rainbow aura, a cocoon, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Felcina — umanoide, due evoluzioni

<a id="felcina"></a>
#### `felcina` — Base

**Allega:** niente

ChatGPT:

```text
Plant element. A little fairy carried by the wind: her hair is a fern frond that ends in a spiral curl, like a fiddlehead unrolling; a skirt of leaves; freckles of spores on her cheeks; she holds a small puff of spores. She hovers, toes pointed down, a few spores drifting beneath her feet.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny drifting spores and petals close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. A little fairy carried by the wind: her hair is a fern frond that ends in a spiral curl, like a fiddlehead unrolling; a skirt of leaves; freckles of spores on her cheeks; she holds a small puff of spores. She hovers, toes pointed down, a few spores drifting beneath her feet. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="felcina-aggro-1"></a>
#### `felcina-aggro-1` — Aggro, fase 1 · *Foglia lama*

**Allega:** `felcina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. A young fencer with a rapier shaped like a long leaf, her fronds swept back, pauldrons made of leaves; a quick lunge forward.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few drifting spores and petals around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. A young fencer with a rapier shaped like a long leaf, her fronds swept back, pauldrons made of leaves; a quick lunge forward. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Older and stronger, head a quarter of its height, first handmade gear, a few drifting spores and petals around its hands, a determined expression, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="felcina-aggro-2"></a>
#### `felcina-aggro-2` — Aggro, fase 2 · *Fronda tagliente*

**Allega:** `felcina.png` e `felcina-aggro-1.png` per ChatGPT, solo `felcina-aggro-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. A blade master with a large serrated frond scythe with a heavy, jagged edge, layered armour of fronds, fern fringes; caught mid-slash, in full motion.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of drifting spores and petals close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. A blade master with a large serrated frond scythe with a heavy, jagged edge, layered armour of fronds, fern fringes; caught mid-slash, in full motion. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of drifting spores and petals close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="felcina-control-1"></a>
#### `felcina-control-1` — Control, fase 1 · *Scudo di felce*

**Allega:** `felcina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. A shield-bearer with a large rectangular shield of woven fronds, a spiral carved in its centre; hovering, toes pointed down, in a steady, braced stance.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few drifting spores and petals around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. A shield-bearer with a large rectangular shield of woven fronds, a spiral carved in its centre; hovering, toes pointed down, in a steady, braced stance. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Older and stronger, head a quarter of its height, first handmade gear, a few drifting spores and petals around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="felcina-control-2"></a>
#### `felcina-control-2` — Control, fase 2 · *Rugiada del mattino*

**Allega:** `felcina.png` e `felcina-control-1.png` per ChatGPT, solo `felcina-control-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. Behind a rectangular pavise as tall as herself, made of woven fronds and covered in healing dew drops; hovering, toes pointed down, in a wide, braced stance.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of drifting spores and petals close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. Behind a rectangular pavise as tall as herself, made of woven fronds and covered in healing dew drops; hovering, toes pointed down, in a wide, braced stance. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of drifting spores and petals close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="frondosa"></a>
#### `frondosa` — Utility, fase 1 · *Spore soporifere*

**Allega:** `felcina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. A herbalist with lush frond hair, swinging a wicker censer that spreads sleepy spores.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few drifting spores and petals around its hands or its gear; three or four colours and one accent; dreamy eyes; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, a flower crown, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. A herbalist with lush frond hair, swinging a wicker censer that spreads sleepy spores. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Older and stronger, head a quarter of its height, first handmade gear, a few drifting spores and petals around its hands, dreamy eyes, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, a flower crown, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="felcina-utility-2"></a>
#### `felcina-utility-2` — Utility, fase 2 · *Polline urticante*

**Allega:** `felcina.png` e `frondosa.png` per ChatGPT, solo `frondosa.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down.
Plant element. The pollen witch: a wide-brimmed hat made of a flower and a frond; she holds a huge brush whose bristles are flower stamens and flicks clouds of stinging yellow-green pollen into the air.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of drifting spores and petals close to the body; full palette, high contrast; a mischievous smile; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wings, insect features, gold ornaments.
```

Midjourney:

```text
Plant element. The pollen witch: a wide-brimmed hat made of a flower and a frond; she holds a huge brush whose bristles are flower stamens and flicks clouds of stinging yellow-green pollen into the air. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fern fairy, recognisable by the spiral curl of an unrolling fern, the fern fronds as hair, the spore freckles and her hovering pose with toes pointed down. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of drifting spores and petals close to the body, high contrast, a mischievous smile, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in moss green and leaf green, pale spring-green highlights, deep forest-green shadows, bark-brown and soft pink accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no wings, insect features, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Ghiandino — spirito, una evoluzione

<a id="ghiandino"></a>
#### `ghiandino` — Base

**Allega:** niente

ChatGPT:

```text
Plant element. A small living stump, squat and riddled with small round holes, each plugged with an acorn. Two glowing green eyes in a knot of the wood, twig arms, a sprout on top. It holds an acorn it has just pulled out of its body.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny drifting spores and petals close to it, two or three soft colours; curious and playful; seen at eye level.
Colours: mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments.
```

Midjourney:

```text
Plant element. A small living stump, squat and riddled with small round holes, each plugged with an acorn. Two glowing green eyes in a knot of the wood, twig arms, a sprout on top. It holds an acorn it has just pulled out of its body. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Young and small, a tiny simple shape, two or three soft colours, curious and playful, eye-level view. Coloured in mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ghiandino-aggro-1"></a>
#### `ghiandino-aggro-1` — Aggro, fase 1 · *Ghianda rabbiosa*

**Allega:** `ghiandino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood.
Plant element. Grown and furious: it tears out a huge acorn and swings it like a club; the sprout has become a crest of jagged leaves.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with drifting spores and petals gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments.
```

Midjourney:

```text
Plant element. Grown and furious: it tears out a huge acorn and swings it like a club; the sprout has become a crest of jagged leaves. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same acorn-studded wood creature, recognisable by the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood. The most powerful, fully developed version of this creature, bigger and more complex, drifting spores and petals gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="quercione"></a>
#### `quercione` — Control, fase 1 · *Radici profonde*

**Allega:** `ghiandino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood.
Plant element. A squat, wide oak trunk for a body, thick roots splayed as feet and fully visible, a low, flat crown of leaves on top; the acorns in the holes look like studs.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with drifting spores and petals gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments.
```

Midjourney:

```text
Plant element. A squat, wide oak trunk for a body, thick roots splayed as feet and fully visible, a low, flat crown of leaves on top; the acorns in the holes look like studs. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same acorn-studded wood creature, recognisable by the holes with an acorn wedged in each and the glowing green eyes in a knot of the wood. The most powerful, fully developed version of this creature, bigger and more complex, drifting spores and petals gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ghiandino-utility-1"></a>
#### `ghiandino-utility-1` — Utility, fase 1 · *Ritorno al seme*

**Allega:** `ghiandino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the holes with an acorn wedged in each, the glowing green eyes in a knot of the wood and the sprout on top.
Plant element. It holds up a wreath of branches spinning backwards; inside the wreath, leaves turn back into buds and buds into seeds.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with drifting spores and petals gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a sly or focused expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments.
```

Midjourney:

```text
Plant element. It holds up a wreath of branches spinning backwards; inside the wreath, leaves turn back into buds and buds into seeds. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same acorn-studded wood creature, recognisable by the holes with an acorn wedged in each, the glowing green eyes in a knot of the wood and the sprout on top. The most powerful, fully developed version of this creature, bigger and more complex, drifting spores and petals gathering close around it, dramatic silhouette, high contrast, a sly or focused expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in mossy green-brown wood with patches of bright moss, a leaf-green sprout and glowing green eyes, acorns in warm brown, deep forest-green shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a sack or a bag, a big bundle on the back, a moss beard, a leaf mask, a round fluffy forest spirit, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Pietra

### Grevo — bestia, solo base col Risveglio

<a id="grevo"></a>
#### `grevo` — Base

**Allega:** niente

ChatGPT:

```text
Stone element. A big stone pill bug: an arched back made of seven bands of sand-coloured sandstone, edged with slate and marked by chisel strokes; the head sticks out in front, above the first band, with two short antennae tipped with pebbles; many short legs underneath. Slow and unstoppable.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image and lit from that side; its body curves in a gentle C, so that its head, sticking out in front above the first band, sits near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a dome shell with eyes peeking from under it, a turtle, a crab, an armadillo, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Stone element. A big stone pill bug: an arched back made of seven bands of sand-coloured sandstone, edged with slate and marked by chisel strokes; the head sticks out in front, above the first band, with two short antennae tipped with pebbles; many short legs underneath. Slow and unstoppable. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left, body curved in a gentle C, head near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a dome shell with eyes peeking from under it, a turtle, a crab, an armadillo, a cub, baby proportions, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="grevo-risveglio"></a>
#### `grevo-risveglio` — Risvegliata · abilità *Roccia madre*

**Allega:** `grevo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the seven arched sandstone bands, the short antennae tipped with pebbles and the head sticking out in front of the bands.
Stone element. The stone pill bug, huge: the seven bands have become rock strata with quartz veins and moss in the cracks, and its back arches high, leaving a sheltered hollow underneath where little living pebbles take shelter. Legs like pillars, dust settling.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a confident expression; seen from below.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image and lit from that side; its body curves in a gentle C, so that its head, sticking out in front above the first band, sits near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a dome shell with eyes peeking from under it, a turtle, a crab, an armadillo, a giant insect with many eyes, glowing blue eyes, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Stone element. The stone pill bug, huge: the seven bands have become rock strata with quartz veins and moss in the cracks, and its back arches high, leaving a sheltered hollow underneath where little living pebbles take shelter. Legs like pillars, dust settling. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same stone pill bug, recognisable by the seven arched sandstone bands, the short antennae tipped with pebbles and the head sticking out in front of the bands. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a confident expression, seen from below. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left, body curved in a gentle C, head near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a dome shell with eyes peeking from under it, a turtle, a crab, an armadillo, a giant insect with many eyes, glowing blue eyes, a floating symbol, a rainbow aura, a cocoon, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Basaltino — spirito, una evoluzione

<a id="basaltino"></a>
#### `basaltino` — Base

**Allega:** niente

ChatGPT:

```text
Stone element. A small spirit made of a few stacked hexagonal basalt columns, blue-black; in the middle of its chest a crack through which a faint, warm amber glow seeps; the eyes in a darker slit; the shoulder nearer the viewer is bigger than the other. The glow stays faint: the crust is in charge.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny stone chips and puffs of dust close to it, two or three soft colours; curious and playful; seen at eye level.
Colours: blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a lava golem on fire, bright orange lava everywhere, flames, gold ornaments.
```

Midjourney:

```text
Stone element. A small spirit made of a few stacked hexagonal basalt columns, blue-black; in the middle of its chest a crack through which a faint, warm amber glow seeps; the eyes in a darker slit; the shoulder nearer the viewer is bigger than the other. The glow stays faint: the crust is in charge. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Young and small, a tiny simple shape, two or three soft colours, curious and playful, eye-level view. Coloured in blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a lava golem on fire, bright orange lava everywhere, flames, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="basaltino-aggro-1"></a>
#### `basaltino-aggro-1` — Aggro, fase 1 · *Colata improvvisa*

**Allega:** `basaltino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer.
Stone element. Taller and leaning forward: a row of tall columns of rising height stands on its back, the shoulder columns open and thin rivulets of amber lava pour from them. Charging.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with stone chips and puffs of dust gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a golem on fire, glowing cracks all over the body, flames, gold ornaments.
```

Midjourney:

```text
Stone element. Taller and leaning forward: a row of tall columns of rising height stands on its back, the shoulder columns open and thin rivulets of amber lava pour from them. Charging. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same basalt-column spirit, recognisable by the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer. The most powerful, fully developed version of this creature, bigger and more complex, stone chips and puffs of dust gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a golem on fire, glowing cracks all over the body, flames, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="basaltino-control-1"></a>
#### `basaltino-control-1` — Control, fase 1 · *Lastra di basalto*

**Allega:** `basaltino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer.
Stone element. Low and very wide, carrying an enormous basalt slab on its back like a shield; its legs are short, thick columns packed tight together.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with stone chips and puffs of dust gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a lava golem on fire, bright orange lava everywhere, flames, gold ornaments.
```

Midjourney:

```text
Stone element. Low and very wide, carrying an enormous basalt slab on its back like a shield; its legs are short, thick columns packed tight together. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same basalt-column spirit, recognisable by the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer. The most powerful, fully developed version of this creature, bigger and more complex, stone chips and puffs of dust gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a lava golem on fire, bright orange lava everywhere, flames, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="basaltone"></a>
#### `basaltone` — Utility, fase 1 · *Magnete di lava*

**Allega:** `basaltino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer.
Stone element. Basalt shards orbit around it, held by ochre lines of a magnetic field; its arms stretched out, attracting them.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with stone chips and puffs of dust gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a sly or focused expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a lava golem on fire, bright orange lava everywhere, flames, gold ornaments.
```

Midjourney:

```text
Stone element. Basalt shards orbit around it, held by ochre lines of a magnetic field; its arms stretched out, attracting them. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same basalt-column spirit, recognisable by the hexagonal basalt columns, the faint warm amber glow in the crack of its chest and the bigger shoulder on the side nearer the viewer. The most powerful, fully developed version of this creature, bigger and more complex, stone chips and puffs of dust gathering close around it, dramatic silhouette, high contrast, a sly or focused expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in blue-black basalt as the main colour, sandstone-beige dust, a faint warm amber glow, dark umber shadows. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a lava golem on fire, bright orange lava everywhere, flames, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Ciottolo — umanoide, due evoluzioni

<a id="ciottolo"></a>
#### `ciottolo` — Base

**Allega:** niente

ChatGPT:

```text
Stone element. A child made of river stone: smooth, glossy skin as if wet, sand-coloured with darker mottled patches, a vein of white quartz crossing the face, a reed sash around the waist. In one hand a flat stone, ready to throw. An elemental creature made of river stone, not a human.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny stone chips and puffs of dust close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. A child made of river stone: smooth, glossy skin as if wet, sand-coloured with darker mottled patches, a vein of white quartz crossing the face, a reed sash around the waist. In one hand a flat stone, ready to throw. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="macigno"></a>
#### `macigno` — Aggro, fase 1 · *Rabbia di roccia*

**Allega:** `ciottolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. A massive wrestler made of round boulders welded together, huge fists, wrists wrapped in braided reed; the quartz vein is cracking. An elemental creature made of river stone, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few stone chips and puffs of dust around its hands or its gear; three or four colours and one accent; an angry face; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. A massive wrestler made of round boulders welded together, huge fists, wrists wrapped in braided reed; the quartz vein is cracking. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Older and stronger, head a quarter of its height, first handmade gear, a few stone chips and puffs of dust around its hands, an angry face, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ciottolo-aggro-2"></a>
#### `ciottolo-aggro-2` — Aggro, fase 2 · *Valanga furiosa*

**Allega:** `ciottolo.png` e `macigno.png` per ChatGPT, solo `macigno.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. A colossal berserker hurling boulders forward with both hands, cracks of fury all over its body. An elemental creature made of river stone, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of stone chips and puffs of dust close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. A colossal berserker hurling boulders forward with both hands, cracks of fury all over its body. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of stone chips and puffs of dust close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ciottolo-control-1"></a>
#### `ciottolo-control-1` — Control, fase 1 · *Pelle di selce*

**Allega:** `ciottolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. Armour of square, tightly fitted plates of chipped grey flint; arms crossed in guard; a few sparks only where it is struck. An elemental creature made of river stone, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few stone chips and puffs of dust around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. Armour of square, tightly fitted plates of chipped grey flint; arms crossed in guard; a few sparks only where it is struck. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Older and stronger, head a quarter of its height, first handmade gear, a few stone chips and puffs of dust around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ciottolo-control-2"></a>
#### `ciottolo-control-2` — Control, fase 2 · *Scorza di fiume*

**Allega:** `ciottolo.png` e `ciottolo-control-1.png` per ChatGPT, solo `ciottolo-control-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. Heavy, squared-off armour of polished river pebbles fused together, water running over it, reeds at the waist. An elemental creature made of river stone, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of stone chips and puffs of dust close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. Heavy, squared-off armour of polished river pebbles fused together, water running over it, reeds at the waist. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of stone chips and puffs of dust close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ciottolo-utility-1"></a>
#### `ciottolo-utility-1` — Utility, fase 1 · *Rimbalzo*

**Allega:** `ciottolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. A slim acrobat caught mid-leap in a springy, tumbling pose, a flat skipping stone in each hand, water dripping from its feet. An elemental creature made of river stone, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few stone chips and puffs of dust around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. A slim acrobat caught mid-leap in a springy, tumbling pose, a flat skipping stone in each hand, water dripping from its feet. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Older and stronger, head a quarter of its height, first handmade gear, a few stone chips and puffs of dust around its hands, a determined expression, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ciottolo-utility-2"></a>
#### `ciottolo-utility-2` — Utility, fase 2 · *Pietre del guado*

**Allega:** `ciottolo.png` e `ciottolo-utility-1.png` per ChatGPT, solo `ciottolo-utility-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white quartz vein across the face, the glossy mottled pebble skin and the reed sash.
Stone element. Tall and focused, it makes a row of flat stones float in front of it, slowly spinning. An elemental creature made of river stone, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of stone chips and puffs of dust close to the body; full palette, high contrast; a sly or focused expression; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a costume, a caveman, a heap of rocks with a face, a human, gold ornaments.
```

Midjourney:

```text
Stone element. Tall and focused, it makes a row of flat stones float in front of it, slowly spinning. An elemental creature made of river stone. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same river-stone elemental, recognisable by the white quartz vein across the face, the glossy mottled pebble skin and the reed sash. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of stone chips and puffs of dust close to the body, high contrast, a sly or focused expression, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in warm sandstone beige and tan, cream highlights, dark umber shadows, blue-black basalt and rust-ochre accents; matte, unlit stone. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a costume, a caveman, a heap of rocks with a face, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Tuono

### Scattino — umanoide, due evoluzioni

<a id="scattino"></a>
#### `scattino` — Base

**Allega:** niente

ChatGPT:

```text
Lightning element. A young apprentice inventor: white-cyan hair standing up with static electricity in five star points, a cyan tunic with a zigzag hem, big goggles with copper rims pushed up on the forehead, oversized insulating gloves, a spark between the fingers.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny static sparks close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. A young apprentice inventor: white-cyan hair standing up with static electricity in five star points, a cyan tunic with a zigzag hem, big goggles with copper rims pushed up on the forehead, oversized insulating gloves, a spark between the fingers. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="saettone"></a>
#### `saettone` — Aggro, fase 1 · *Lampo a zig-zag*

**Allega:** `scattino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair, the copper-rimmed goggles and the zigzag motif.
Lightning element. A young lancer running with a lightning-rod lance tipped with copper, zigzag trails behind him, his hair like a crest of lightning.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few static sparks around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. A young lancer running with a lightning-rod lance tipped with copper, zigzag trails behind him, his hair like a crest of lightning. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair, the copper-rimmed goggles and the zigzag motif. Older and stronger, head a quarter of its height, first handmade gear, a few static sparks around its hands, a determined expression, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="scattino-aggro-2"></a>
#### `scattino-aggro-2` — Aggro, fase 2 · *Saetta che trapassa*

**Allega:** `scattino.png` e `saettone.png` per ChatGPT, solo `saettone.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair, the copper-rimmed goggles and the zigzag motif.
Lightning element. The storm champion: verdigris armour with copper coils at the wrists, a very long white-hot lance in a full lunge, the hair now a lightning-rod crest, a trail of storm cloud behind his shoulders.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of static sparks close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. The storm champion: verdigris armour with copper coils at the wrists, a very long white-hot lance in a full lunge, the hair now a lightning-rod crest, a trail of storm cloud behind his shoulders. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair, the copper-rimmed goggles and the zigzag motif. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of static sparks close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="scattino-control-1"></a>
#### `scattino-control-1` — Control, fase 1 · *Scarica che spegne*

**Allega:** `scattino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif.
Lightning element. A grounding engineer behind a large rectangular shield made of stacked insulator discs that look like pale green glass, painted opaque with white glints.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few static sparks around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. A grounding engineer behind a large rectangular shield made of stacked insulator discs that look like pale green glass, painted opaque with white glints. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif. Older and stronger, head a quarter of its height, first handmade gear, a few static sparks around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="scattino-control-2"></a>
#### `scattino-control-2` — Control, fase 2 · *Campo statico*

**Allega:** `scattino.png` e `scattino-control-1.png` per ChatGPT, solo `scattino-control-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif.
Lightning element. The living generator: armour of coils, coil-shaped pauldrons, boots set wide; a square cage of crackling static arcs strung between the coils of his pauldrons and his boots.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of static sparks close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. The living generator: armour of coils, coil-shaped pauldrons, boots set wide; a square cage of crackling static arcs strung between the coils of his pauldrons and his boots. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of static sparks close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="scattino-utility-1"></a>
#### `scattino-utility-1` — Utility, fase 1 · *Scossa stordente*

**Allega:** `scattino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif.
Lightning element. A prankster with a hand-crank dynamo on his back and a wand spitting sparks, goggles pulled down over his eyes.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few static sparks around its hands or its gear; three or four colours and one accent; a prankster's grin; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. A prankster with a hand-crank dynamo on his back and a wand spitting sparks, goggles pulled down over his eyes. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif. Older and stronger, head a quarter of its height, first handmade gear, a few static sparks around its hands, a prankster's grin, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="scattino-utility-2"></a>
#### `scattino-utility-2` — Utility, fase 2 · *Fulmine e via*

**Allega:** `scattino.png` e `scattino-utility-1.png` per ChatGPT, solo `scattino-utility-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif.
Lightning element. The storm courier: winged boots, a satchel full of blank sealed envelopes, running so fast that a streak of light trails behind him.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of static sparks close to the body; full palette, high contrast; a sly or focused expression; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a yellow rodent, a tail, a star-shaped creature, a lightning-bolt tail, gold ornaments.
```

Midjourney:

```text
Lightning element. The storm courier: winged boots, a satchel full of blank sealed envelopes, running so fast that a streak of light trails behind him. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm apprentice, recognisable by the white-cyan static hair in five star points, the copper-rimmed goggles and the zigzag motif. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of static sparks close to the body, high contrast, a sly or focused expression, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a yellow rodent, a tail, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Volticchio — spirito, una evoluzione

<a id="volticchio"></a>
#### `volticchio` — Base

**Allega:** niente

ChatGPT:

```text
Lightning element. A living armillary sphere: a round core of cyan light with two eyes, wrapped in two thin rings that spin, with copper only on the pivots.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny static sparks close to it, two or three soft colours; curious and playful; seen at eye level.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a magnet, a single big eye, a robot, gears, gold ornaments.
```

Midjourney:

```text
Lightning element. A living armillary sphere: a round core of cyan light with two eyes, wrapped in two thin rings that spin, with copper only on the pivots. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, a tiny simple shape, two or three soft colours, curious and playful, eye-level view. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a magnet, a single big eye, a robot, gears, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="volticchio-aggro-1"></a>
#### `volticchio-aggro-1` — Aggro, fase 1 · *Anello elettrico*

**Allega:** `volticchio.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spinning rings, the round glowing core with two eyes and the lines of rotation.
Lightning element. Three rings now, turned into serrated, electrified halos like saw blades, tilted forward and spinning around its core; sparks shot forward.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with static sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a magnet, a single big eye, a robot, gears, gold ornaments.
```

Midjourney:

```text
Lightning element. Three rings now, turned into serrated, electrified halos like saw blades, tilted forward and spinning around its core; sparks shot forward. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same living armillary sphere, recognisable by the spinning rings, the round glowing core with two eyes and the lines of rotation. The most powerful, fully developed version of this creature, bigger and more complex, static sparks gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a magnet, a single big eye, a robot, gears, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="volticchio-control-1"></a>
#### `volticchio-control-1` — Control, fase 1 · *Assorbi corrente*

**Allega:** `volticchio.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spinning rings, the round glowing core with two eyes and the lines of rotation.
Lightning element. A living capacitor: three thick rings of insulator that look like pale green glass, painted opaque with white glints, wound with copper coils; short arcs of lightning curl into its core.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with static sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a magnet, a single big eye, a robot, gears, gold ornaments.
```

Midjourney:

```text
Lightning element. A living capacitor: three thick rings of insulator that look like pale green glass, painted opaque with white glints, wound with copper coils; short arcs of lightning curl into its core. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same living armillary sphere, recognisable by the spinning rings, the round glowing core with two eyes and the lines of rotation. The most powerful, fully developed version of this creature, bigger and more complex, static sparks gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a magnet, a single big eye, a robot, gears, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="anellampo"></a>
#### `anellampo` — Utility, fase 1 · *Luce per i viandanti*

**Allega:** `volticchio.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the spinning rings, the round glowing core with two eyes and the lines of rotation.
Lightning element. An elegant armillary sphere with three rings engraved with blank tick marks, casting a short cone of light forward from its core.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with static sparks gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a sly or focused expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a magnet, a single big eye, a robot, gears, gold ornaments.
```

Midjourney:

```text
Lightning element. An elegant armillary sphere with three rings engraved with blank tick marks, casting a short cone of light forward from its core. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same living armillary sphere, recognisable by the spinning rings, the round glowing core with two eyes and the lines of rotation. The most powerful, fully developed version of this creature, bigger and more complex, static sparks gathering close around it, dramatic silhouette, high contrast, a sly or focused expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a magnet, a single big eye, a robot, gears, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Nembino — bestia, solo base col Risveglio

<a id="nembino"></a>
#### `nembino` — Base

**Allega:** niente

ChatGPT:

```text
Lightning element. An adult storm zebu, heavy: smooth short hide, white with soft grey cloud shading; a long muzzle; on its back a round hump that is a little cloud grumbling and raining; long horns with copper tips; dark hooves; frowning brows. Touchy.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: muted white and light cloud grey as the main colour, slate-grey shadows, electric cyan sparks, copper only on the horn tips.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wool, a sheep or a lamb, a fluffy coat, a shaggy bison, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Lightning element. An adult storm zebu, heavy: smooth short hide, white with soft grey cloud shading; a long muzzle; on its back a round hump that is a little cloud grumbling and raining; long horns with copper tips; dark hooves; frowning brows. Touchy. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in muted white and light cloud grey as the main colour, slate-grey shadows, electric cyan sparks, copper only on the horn tips. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no wool, a sheep or a lamb, a fluffy coat, a shaggy bison, a cub, baby proportions, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="nembino-risveglio"></a>
#### `nembino-risveglio` — Risvegliata · abilità *Piove su di te*

**Allega:** `nembino.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the cloud on its back, the long copper-tipped horns and the frown.
Lightning element. The storm zebu's hide has turned storm-slate grey and its horns crackle with sparks. The hump is now a tall, flat-topped thundercloud, and a small storm cloud hangs just ahead of its horns, joined to the hump by a trail of cloud, pouring a short column of rain and one bolt of lightning down to the level of its hooves.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a stormy frown; seen from below.
Colours: storm-slate grey as the main colour with pale silver highlights, white-hot and electric cyan lightning, copper horn tips.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: wool, a sheep or a lamb, a fluffy coat, a shaggy bison, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Lightning element. The storm zebu's hide has turned storm-slate grey and its horns crackle with sparks. The hump is now a tall, flat-topped thundercloud, and a small storm cloud hangs just ahead of its horns, joined to the hump by a trail of cloud, pouring a short column of rain and one bolt of lightning down to the level of its hooves. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same storm zebu, recognisable by the cloud on its back, the long copper-tipped horns and the frown. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a stormy frown, seen from below. Coloured in storm-slate grey as the main colour with pale silver highlights, white-hot and electric cyan lightning, copper horn tips. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no wool, a sheep or a lamb, a fluffy coat, a shaggy bison, a floating symbol, a rainbow aura, a cocoon, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Marea

### Ondina — spirito, una evoluzione, iniziale

<a id="ondina"></a>
#### `ondina` — Base

**Allega:** niente

ChatGPT:

```text
Water element. A small wave curling over itself: a comma-shaped silhouette with a solid deep-blue body; only the foam crest looks like glass, painted opaque in pale aqua with white glints. Inside the curl a glowing pearl, two round eyes, and always a small puddle with ripples beneath it.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny droplets and flecks of spray close to it, two or three soft colours; curious and playful; seen at eye level.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments.
```

Midjourney:

```text
Water element. A small wave curling over itself: a comma-shaped silhouette with a solid deep-blue body; only the foam crest looks like glass, painted opaque in pale aqua with white glints. Inside the curl a glowing pearl, two round eyes, and always a small puddle with ripples beneath it. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, a tiny simple shape, two or three soft colours, curious and playful, eye-level view. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ondalta"></a>
#### `ondalta` — Aggro, fase 1 · *Alta marea*

**Allega:** `ondina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glowing pearl, the two round eyes, the glass-like foam crest painted opaque in pale aqua and the small puddle with ripples beneath it.
Water element. A tall wave surging forward, its long foam crest streaming back, the pearl bigger and brighter; splashes and shells flung ahead.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with droplets and flecks of spray gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, a horse, gold ornaments.
```

Midjourney:

```text
Water element. A tall wave surging forward, its long foam crest streaming back, the pearl bigger and brighter; splashes and shells flung ahead. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same wave spirit with the pearl, recognisable by the glowing pearl, the two round eyes, the glass-like foam crest painted opaque in pale aqua and the small puddle with ripples beneath it. The most powerful, fully developed version of this creature, bigger and more complex, droplets and flecks of spray gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, a horse, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ondina-control-1"></a>
#### `ondina-control-1` — Control, fase 1 · *Acqua che ristora*

**Allega:** `ondina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glowing pearl, the two round eyes and the glass-like foam crest painted opaque in pale aqua.
Water element. A living rock pool, wide and squared-off, with rocky rims: inside, glowing water that heals; the wave rests in it, the pearl in its middle.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with droplets and flecks of spray gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments.
```

Midjourney:

```text
Water element. A living rock pool, wide and squared-off, with rocky rims: inside, glowing water that heals; the wave rests in it, the pearl in its middle. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same wave spirit with the pearl, recognisable by the glowing pearl, the two round eyes and the glass-like foam crest painted opaque in pale aqua. The most powerful, fully developed version of this creature, bigger and more complex, droplets and flecks of spray gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="ondina-utility-1"></a>
#### `ondina-utility-1` — Utility, fase 1 · *Risacca*

**Allega:** `ondina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glowing pearl, the two round eyes, the glass-like foam crest painted opaque in pale aqua and the small puddle with ripples beneath it.
Water element. A whirlpool standing upright: the wave curls into a spinning ring of water that pulls spray backwards into it, the pearl spinning at its centre.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with droplets and flecks of spray gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a sly or focused expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments.
```

Midjourney:

```text
Water element. A whirlpool standing upright: the wave curls into a spinning ring of water that pulls spray backwards into it, the pearl spinning at its centre. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same wave spirit with the pearl, recognisable by the glowing pearl, the two round eyes, the glass-like foam crest painted opaque in pale aqua and the small puddle with ripples beneath it. The most powerful, fully developed version of this creature, bigger and more complex, droplets and flecks of spray gathering close around it, dramatic silhouette, high contrast, a sly or focused expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a blue droplet with a pointed tip, a slime, a girl, a mermaid, a mouth, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Corallina — bestia, solo base col Risveglio

<a id="corallina"></a>
#### `corallina` — Base

**Allega:** niente

ChatGPT:

```text
Water element. An adult manatee, blue, massive and gentle: soft eyes, whiskers; on its back branches of coral like a miniature reef, and three tiny fish swimming around it. It blows a bubble. Slow and very heavy.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a seal, a whale, a turtle, a walrus, a school of fish shaped like a big fish, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Water element. An adult manatee, blue, massive and gentle: soft eyes, whiskers; on its back branches of coral like a miniature reef, and three tiny fish swimming around it. It blows a bubble. Slow and very heavy. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a seal, a whale, a turtle, a walrus, a cub, baby proportions, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="corallina-risveglio"></a>
#### `corallina-risveglio` — Risvegliata · abilità *Pesciolini pulitori*

**Allega:** `corallina.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the coral branches on its back, the tiny fish always swimming around it and the round whiskered muzzle.
Water element. On the manatee's back a real coral reef, with anemones and sea fans; a school of little cleaner fish circles close around it in a ring. Bubbles rise around it.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a gentle, confident expression; seen from below.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a seal, a whale, a turtle, a walrus, a school of fish shaped like a big fish, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Water element. On the manatee's back a real coral reef, with anemones and sea fans; a school of little cleaner fish circles close around it in a ring. Bubbles rise around it. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same coral-reef manatee, recognisable by the coral branches on its back, the tiny fish always swimming around it and the round whiskered muzzle. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a gentle, confident expression, seen from below. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a seal, a whale, a turtle, a walrus, a floating symbol, a rainbow aura, a cocoon, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Medusella — umanoide, due evoluzioni

<a id="medusella"></a>
#### `medusella` — Base

**Allega:** niente

ChatGPT:

```text
Water element. A little girl of the Portuguese man o' war: on her head the float crest, a tall sail that looks like glass, painted opaque in pale aqua with white glints and a soft inner glow; her body is solid deep blue; ribbon tentacles in blue and coral as a skirt; a coral-coloured stinger as thin as a pin. A sea creature shaped like a little girl, not a human.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny droplets and flecks of spray close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. A little girl of the Portuguese man o' war: on her head the float crest, a tall sail that looks like glass, painted opaque in pale aqua with white glints and a soft inner glow; her body is solid deep blue; ribbon tentacles in blue and coral as a skirt; a coral-coloured stinger as thin as a pin. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusella-aggro-1"></a>
#### `medusella-aggro-1` — Aggro, fase 1 · *Tentacolo fulmineo*

**Allega:** `medusella.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. A fencer with a guard of white shell on her arm, lashing one tentacle like a whip-sword, very fast. A sea creature shaped like a little girl, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few droplets and flecks of spray around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. A fencer with a guard of white shell on her arm, lashing one tentacle like a whip-sword, very fast. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Older and stronger, head a quarter of its height, first handmade gear, a few droplets and flecks of spray around its hands, a determined expression, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusella-aggro-2"></a>
#### `medusella-aggro-2` — Aggro, fase 2 · *Pioggia di filamenti*

**Allega:** `medusella.png` e `medusella-aggro-1.png` per ChatGPT, solo `medusella-aggro-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. Her sail crest has grown huge, taller than she is; from it she hurls a rain of stinging filaments forward. A sea creature shaped like a little girl, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of droplets and flecks of spray close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. Her sail crest has grown huge, taller than she is; from it she hurls a rain of stinging filaments forward. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of droplets and flecks of spray close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusella-control-1"></a>
#### `medusella-control-1` — Control, fase 1 · *Pelle urticante*

**Allega:** `medusella.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. Her sail crest has thickened into a tall, flat, upright fin-shaped helmet-shield, fringed with stinging threads only along its lower edge; a closed, guarded stance. A sea creature shaped like a little girl, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few droplets and flecks of spray around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. Her sail crest has thickened into a tall, flat, upright fin-shaped helmet-shield, fringed with stinging threads only along its lower edge; a closed, guarded stance. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Older and stronger, head a quarter of its height, first handmade gear, a few droplets and flecks of spray around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusella-control-2"></a>
#### `medusella-control-2` — Control, fase 2 · *Abbraccio di tentacoli*

**Allega:** `medusella.png` e `medusella-control-1.png` per ChatGPT, solo `medusella-control-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. In a wide stance, with her sail crest raised high and spread flat, and her tentacles stretched out and crossed into a broad lattice. A sea creature shaped like a little girl, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of droplets and flecks of spray close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. In a wide stance, with her sail crest raised high and spread flat, and her tentacles stretched out and crossed into a broad lattice. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of droplets and flecks of spray close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusalta"></a>
#### `medusalta` — Utility, fase 1 · *Veleno lento*

**Allega:** `medusella.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. The man o' war alchemist: the crest worn like a hat, tentacles like robes, holding a wide, shallow bowl of frosted glass full of swirling coral-coloured poison. A sea creature shaped like a little girl, not a human.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few droplets and flecks of spray around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. The man o' war alchemist: the crest worn like a hat, tentacles like robes, holding a wide, shallow bowl of frosted glass full of swirling coral-coloured poison. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Older and stronger, head a quarter of its height, first handmade gear, a few droplets and flecks of spray around its hands, a determined expression, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="medusella-utility-2"></a>
#### `medusella-utility-2` — Utility, fase 2 · *Abbraccio urticante*

**Allega:** `medusella.png` e `medusalta.png` per ChatGPT, solo `medusalta.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger.
Water element. She holds a spinning ring of stinging tentacles high above her head. A sea creature shaped like a little girl, not a human.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of droplets and flecks of spray close to the body; full palette, high contrast; a sly or focused expression; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments.
```

Midjourney:

```text
Water element. She holds a spinning ring of stinging tentacles high above her head. A sea creature shaped like a little girl. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same man o' war girl, recognisable by the glass-like pale-aqua sail-shaped crest painted opaque, the blue and coral ribbon tentacles and the pin-thin coral stinger. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of droplets and flecks of spray close to the body, high contrast, a sly or focused expression, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in deep, saturated ocean blue, light sky-blue highlights, navy shadows, coral-red and pearl-white accents; the body is solid and opaque. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a see-through body, a jellyfish bell on the head, a ghost, a crown, a costume, a ship, a mast, a human, gold ornaments, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Ombra

### Fosco — bestia, solo base col Risveglio

<a id="fosco"></a>
#### `fosco` — Base

**Allega:** niente

ChatGPT:

```text
Shadow element. A long, sinuous shadow-puppet lizard: a flat silhouette of violet, ink-coloured paper, cut out, with silver pivot pins at the joints like a shadow-theatre puppet; crests of torn paper along the back; the eyes are two crescent-shaped eye-holes filled with candle-yellow light; a curled tail. Crouched, ready to pounce.
Age and power: a fully grown adult animal, not a baby or a cub: big and strong from the start; three or four colours and one accent; seen slightly from below.
Colours: violet, ink-coloured paper as the main colour, near-black indigo shadows, silver pins, warm candle-light yellow in the eyes.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Seen from the side, facing the left side of the image and lit from that side, as flat as a paper cut-out; its head raised over the horizontal centre of the image, its curled tail arching up behind. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a shapeless black blob, a ghost, a dragon, control rods, a cub, baby proportions, gold ornaments.
```

Midjourney:

```text
Shadow element. A long, sinuous shadow-puppet lizard: a flat silhouette of violet, ink-coloured paper, cut out, with silver pivot pins at the joints like a shadow-theatre puppet; crests of torn paper along the back; the eyes are two crescent-shaped eye-holes filled with candle-yellow light; a curled tail. Crouched, ready to pounce. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Fully grown adult animal, big and strong, seen slightly from below. Coloured in violet, ink-coloured paper as the main colour, near-black indigo shadows, silver pins, warm candle-light yellow in the eyes. Flat side view facing left, as flat as a paper cut-out, lit from the left, head raised over the centre of the image, curled tail arching behind. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a shapeless black blob, a ghost, a dragon, control rods, a cub, baby proportions, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="fosco-risveglio"></a>
#### `fosco-risveglio` — Risvegliata · abilità *Ombra qualsiasi*

**Allega:** `fosco.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature. Draw the same individual, fully grown and at full power, not a new species: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the silver pivot pins at the joints, the crescent eye-holes filled with candle-yellow light, the curled tail and the flat paper look.
Shadow element. The puppet has grown and its joints have multiplied. Behind it, joined to its feet, rises a huge flat dark silhouette made of many beasts overlapping into one mass, horns, wings and tails tangled together, impossible to tell apart.
Age and power: the same animal, fully grown and at full power: about twice the bulk, its body transformed by its power and its ability clearly visible; full palette, high contrast; a confident expression; seen from below.
Colours: violet, ink-coloured paper as the main colour, near-black indigo shadows, silver pins, warm candle-light yellow in the eyes.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Seen from the side, facing the left side of the image and lit from that side, as flat as a paper cut-out; its head raised over the horizontal centre of the image, its curled tail arching up behind. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a shapeless black blob, a ghost, a dragon, control rods, a floating symbol, a rainbow aura, a cocoon, gold ornaments.
```

Midjourney:

```text
Shadow element. The puppet has grown and its joints have multiplied. Behind it, joined to its feet, rises a huge flat dark silhouette made of many beasts overlapping into one mass, horns, wings and tails tangled together, impossible to tell apart. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same shadow-puppet lizard, recognisable by the silver pivot pins at the joints, the crescent eye-holes filled with candle-yellow light, the curled tail and the flat paper look. The same animal fully grown and at full power, twice the bulk, its ability clearly visible, high contrast, a confident expression, seen from below. Coloured in violet, ink-coloured paper as the main colour, near-black indigo shadows, silver pins, warm candle-light yellow in the eyes. Flat side view facing left, as flat as a paper cut-out, lit from the left, head raised over the centre of the image, curled tail arching behind. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a shapeless black blob, a ghost, a dragon, control rods, a floating symbol, a rainbow aura, a cocoon, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Nebbiolo — spirito, una evoluzione

<a id="nebbiolo"></a>
#### `nebbiolo` — Base

**Allega:** niente

ChatGPT:

```text
Shadow element. A low, horizontal veil of dense fog painted as one solid, opaque shape, pale lilac fading into dawn pink, two calm crescent eyes, frost crystals on its edges; it glides close to the ground.
Age and power: young and small: a tiny, simple shape with one or two small details, a few tiny frost crystals and wisps of mist close to it, two or three soft colours; calm and gentle; seen at eye level.
Colours: soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Its eyes sit near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments.
```

Midjourney:

```text
Shadow element. A low, horizontal veil of dense fog painted as one solid, opaque shape, pale lilac fading into dawn pink, two calm crescent eyes, frost crystals on its edges; it glides close to the ground. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. Young and small, a tiny simple shape, two or three soft colours, calm and gentle, eye-level view. Coloured in soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows. Three-quarter view turned toward the left, lit from the left, eyes near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="nebbiolo-aggro-1"></a>
#### `nebbiolo-aggro-1` — Aggro, fase 1 · *Brina rabbiosa*

**Allega:** `nebbiolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours.
Shadow element. The veil congeals into ice spikes pointing forward, surging low to the ground in a rush of frost; angry eyes, frost claws.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with frost crystals and wisps of mist gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a fierce expression; seen from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Its eyes sit near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments.
```

Midjourney:

```text
Shadow element. The veil congeals into ice spikes pointing forward, surging low to the ground in a rush of frost; angry eyes, frost claws. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fog spirit, recognisable by the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours. The most powerful, fully developed version of this creature, bigger and more complex, frost crystals and wisps of mist gathering close around it, dramatic silhouette, high contrast, a fierce expression, seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, shards flying forward to the left, hard raking side light. Coloured in soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows. Three-quarter view turned toward the left, lit from the left, eyes near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="nebbiolo-control-1"></a>
#### `nebbiolo-control-1` — Control, fase 1 · *Foschia gelida*

**Allega:** `nebbiolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours.
Shadow element. The fog thickens into a squared slab of frost, as wide as it is tall, with the calm crescent eyes in the middle.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with frost crystals and wisps of mist gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a firm, steady expression; seen from below.
Fighting style: defender: a squared-off, sturdy silhouette, wide and symmetric, braced like a wall; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening.
Colours: soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Its eyes sit near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a standing ghost, an ice woman, a crown, a hooded figure, a human figure, shoulders, gold ornaments.
```

Midjourney:

```text
Shadow element. The fog thickens into a squared slab of frost, as wide as it is tall, with the calm crescent eyes in the middle. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fog spirit, recognisable by the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours. The most powerful, fully developed version of this creature, bigger and more complex, frost crystals and wisps of mist gathering close around it, dramatic silhouette, high contrast, a firm, steady expression, seen from below, defender, squared-off sturdy silhouette, wide and symmetric, braced, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows. Three-quarter view turned toward the left, lit from the left, eyes near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a standing ghost, an ice woman, a crown, a hooded figure, a human figure, shoulders, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="caligine"></a>
#### `caligine` — Utility, fase 1 · *Foschia*

**Allega:** `nebbiolo.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours.
Shadow element. Long, solid ribbons of fog swirling in wide circles around two crescent eyes, with glints of frost inside them.
Age and power: the most powerful, fully developed version of this creature: bigger and more complex than before, with frost crystals and wisps of mist gathering close around it; full palette, high contrast; a strong, dramatic silhouette; a sly or focused expression; seen from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float, always with a ring or a circle; a light, lifted pose; orbits or threads of light around it.
Colours: soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Its eyes sit near the horizontal centre of the image. Plain, flat, uniform dark charcoal grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments.
```

Midjourney:

```text
Shadow element. Long, solid ribbons of fog swirling in wide circles around two crescent eyes, with glints of frost inside them. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat dark charcoal grey background. The same fog spirit, recognisable by the frost crystals on its edges, the crescent eyes and the lilac-to-dawn-pink colours. The most powerful, fully developed version of this creature, bigger and more complex, frost crystals and wisps of mist gathering close around it, dramatic silhouette, high contrast, a sly or focused expression, seen from below, trickster and support, rounded silhouette with spinning or floating parts, a ring or a circle, threads of light around it. Coloured in soft pastel lilac fading into dawn pink as the main colours, frosty white crystals, soft violet shadows. Three-quarter view turned toward the left, lit from the left, eyes near the centre of the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a standing ghost, an ice woman, a crown, a hooded figure, a human figure, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

### Penombra — umanoide, due evoluzioni

<a id="penombra"></a>
#### `penombra` — Base

**Allega:** niente

ChatGPT:

```text
Shadow element. A small figure with an uncovered face, half lit and half in shadow: on the shoulder nearer the viewer it carries a burning candle stub, whose light falls on the near half of its face in a thin crescent. Its near hand is normal; the far hand is bigger and made of shadow. Clothes half warm candle-yellow and half dark violet.
Age and power: young and small: chibi proportions, head as big as the body, soft round shapes, one or two small protrusions, a few tiny wisps of shadow close to the body, two or three soft colours; curious and playful; seen at eye level.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. A small figure with an uncovered face, half lit and half in shadow: on the shoulder nearer the viewer it carries a burning candle stub, whose light falls on the near half of its face in a thin crescent. Its near hand is normal; the far hand is bigger and made of shadow. Clothes half warm candle-yellow and half dark violet. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Young and small, chibi proportions, head as big as the body, soft round shapes, curious and playful, eye-level view. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="penombra-aggro-1"></a>
#### `penombra-aggro-1` — Aggro, fase 1 · *Buio improvviso*

**Allega:** `penombra.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side.
Shadow element. It blows on its candle: the flame bends forward and darkness bursts out like a blot of ink, forming a crescent-shaped blade.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few wisps of shadow around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. It blows on its candle: the flame bends forward and darkness bursts out like a blot of ink, forming a crescent-shaped blade. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side. Older and stronger, head a quarter of its height, first handmade gear, a few wisps of shadow around its hands, a determined expression, seen slightly from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="penombra-aggro-2"></a>
#### `penombra-aggro-2` — Aggro, fase 2 · *Eclissi*

**Allega:** `penombra.png` e `penombra-aggro-1.png` per ChatGPT, solo `penombra-aggro-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side.
Shadow element. Behind its shoulders a black sun ringed with light; it wields a double-crescent scythe; dramatic backlight.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of wisps of shadow close to the body; full palette, high contrast; a fierce expression; seen from below, in a heroic pose.
Fighting style: attacker: an angular, pointed silhouette, leaning forward, asymmetric and in motion; its weapon or its attack has sharp points or edges; trails and shards fly forward, toward the left; hard, raking side light; never calm: whatever it throws flies forward.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. Behind its shoulders a black sun ringed with light; it wields a double-crescent scythe; dramatic backlight. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of wisps of shadow close to the body, high contrast, a fierce expression, heroic pose seen from below, attacker, angular pointed silhouette leaning forward, asymmetric, in motion, sharp points and edges, shards flying forward to the left, hard raking side light. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="tenebrone"></a>
#### `tenebrone` — Control, fase 1 · *Notte fonda*

**Allega:** `penombra.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the crescent of candle light and the big shadow hand on the far side.
Shadow element. A tall knight in dark, heavy, squared-off armour; candle light shines out of the crescent-shaped slit of the helmet; on its far arm an enormous gauntlet made of shadow.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few wisps of shadow around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. A tall knight in dark, heavy, squared-off armour; candle light shines out of the crescent-shaped slit of the helmet; on its far arm an enormous gauntlet made of shadow. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the crescent of candle light and the big shadow hand on the far side. Older and stronger, head a quarter of its height, first handmade gear, a few wisps of shadow around its hands, a determined expression, seen slightly from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="penombra-control-2"></a>
#### `penombra-control-2` — Control, fase 2 · *Catene d'ombra*

**Allega:** `penombra.png` e `tenebrone.png` per ChatGPT, solo `tenebrone.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side.
Shadow element. The jailer: shackles of shadow and a large ring of keys at the belt; on the shoulder nearer the viewer the candle stub has become a tall, straight wax candle, thick as an arm, with wax dripping down over the armour.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of wisps of shadow close to the body; full palette, high contrast; a firm, steady expression; seen from below, in a heroic pose.
Fighting style: defender: a squared-off, sturdy silhouette in a wide, symmetric, braced stance; its defences are broad, flat and rectangular; particles settling slowly downward rather than flying; full, even light from the front-left; never threatening: any spikes stay on its defences.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. The jailer: shackles of shadow and a large ring of keys at the belt; on the shoulder nearer the viewer the candle stub has become a tall, straight wax candle, thick as an arm, with wax dripping down over the armour. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of wisps of shadow close to the body, high contrast, a firm, steady expression, heroic pose seen from below, defender, squared-off sturdy silhouette, wide symmetric braced stance, broad flat rectangular defences, particles settling slowly downward, even light from the front-left, calm and steady. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="penombra-utility-1"></a>
#### `penombra-utility-1` — Utility, fase 1 · *Tempo all'indietro*

**Allega:** `penombra.png` (la versione approvata)

ChatGPT:

```text
The attached image shows this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side.
Shadow element. A chronomancer holding an astrolabe with a plain dotted dial, with two long clock hands sweeping backwards in a circle around it.
Age and power: older and stronger: head about a quarter of its height, a firmer, more defined outline with three or four protrusions, its first handmade gear (a weapon, a tool or a piece of armour: only what the description gives it), a few wisps of shadow around its hands or its gear; three or four colours and one accent; a determined expression; seen slightly from below.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. A chronomancer holding an astrolabe with a plain dotted dial, with two long clock hands sweeping backwards in a circle around it. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side. Older and stronger, head a quarter of its height, first handmade gear, a few wisps of shadow around its hands, a determined expression, seen slightly from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="penombra-utility-2"></a>
#### `penombra-utility-2` — Utility, fase 2 · *Stelle vicine*

**Allega:** `penombra.png` e `penombra-utility-1.png` per ChatGPT, solo `penombra-utility-1.png` per Midjourney (le versioni approvate)

ChatGPT:

```text
The attached images show this same creature when it was younger and weaker. Draw the same individual, older and stronger: only the new version, alone. Keep its colours and these traits, except where the description below changes them: the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side.
Shadow element. An astronomer: a dark silver spyglass under one arm, a rolled star chart at its belt, a few small glowing stars gathered close around its free hand.
Age and power: the strongest, fully grown version: heroic proportions, small head; the shape of its fighting style dominates the silhouette, with five or more protrusions; full equipment, edged with metal; an aura of wisps of shadow close to the body; full palette, high contrast; a sly or focused expression; seen from below, in a heroic pose.
Fighting style: trickster and support: a rounded silhouette with parts that spin or float; a light, lifted pose with a throwing gesture; it always holds a tool or a ring; rings, orbits or threads of light around it, with extra light coming from its own tool.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Three-quarter view, turned toward the left side of the image, lit from that side. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a white mask, a hood, a horned helmet, gold ornaments.
```

Midjourney:

```text
Shadow element. An astronomer: a dark silver spyglass under one arm, a rolled star chart at its belt, a few small glowing stars gathered close around its free hand. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. The same candle-lit shadow figure, recognisable by the face split by candle light into a lit crescent, the candle on the shoulder nearer the viewer and the big shadow hand on the far side. Strongest fully grown version, heroic proportions, small head, full equipment edged with metal, an aura of wisps of shadow close to the body, high contrast, a sly or focused expression, heroic pose seen from below, trickster and support, rounded silhouette, light lifted pose, holding a tool or a ring, spinning rings and threads of light around it. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Three-quarter view turned toward the left, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a white mask, a hood, a horned helmet, gold ornaments, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

## Leggendarie

<a id="vorago"></a>
#### `vorago` — Leggendaria · *Voragine*

**Allega:** niente

ChatGPT:

```text
Shadow element. An ancient guardian creature: the wolf that swallows the light. Enormous, curled up in a huge round heap; its fur is a slow vortex of night, in a spiral; short streams of stolen light, tiny stars and specks of warm firelight, curl around its muzzle into its jaws; its eyes are deep and dark, each ringed with pale light. Around its neck, as a collar, the round stone rim of a well, inlaid with antique gold.
Age and power: ancient and colossal: monumental, with a solemn symmetry, details in antique gold; impassive; seen from very low, the whole creature inside the image, head included.
Colours: violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: runes, chains, a werewolf, a three-headed dog, a bucket, a roof.
```

Midjourney:

```text
Shadow element. An ancient guardian creature: the wolf that swallows the light. Enormous, curled up in a huge round heap; its fur is a slow vortex of night, in a spiral; short streams of stolen light, tiny stars and specks of warm firelight, curl around its muzzle into its jaws; its eyes are deep and dark, each ringed with pale light. Around its neck, as a collar, the round stone rim of a well, inlaid with antique gold. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Ancient and colossal, monumental, solemn symmetry, antique gold details, impassive, seen from very low, head included. Coloured in violet and ink purple, pale lilac highlights, near-black indigo shadows, warm candle-light yellow and silver accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no runes, chains, a werewolf, a three-headed dog, a bucket, a roof, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="fornace"></a>
#### `fornace` — Leggendaria · *Eruzione*

**Allega:** niente

ChatGPT:

```text
Fire element. An ancient guardian creature: the titan of the forge, seated, colossal and heavy. A body of volcanic rock; its chest is a furnace with an iron grate behind which a molten heart pulses; two smoking chimneys on its shoulders; a beard of slow lava; huge anvil-shaped hands. When it breathes the grate flares and its ribs widen. Bands of antique gold engraved with geometric patterns.
Age and power: ancient and colossal: monumental, with a solemn symmetry, details in antique gold; impassive; seen from very low, the whole creature inside the image, head included.
Colours: ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: square image, full body, the whole creature inside with empty space around it, nothing cut off. Front three-quarter view: it faces toward the viewer and slightly toward the left side of the image, lit from that side; its head is near the horizontal centre of the image, with the body receding behind it. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a tortoise, a volcano on the back, a demon with horns.
```

Midjourney:

```text
Fire element. An ancient guardian creature: the titan of the forge, seated, colossal and heavy. A body of volcanic rock; its chest is a furnace with an iron grate behind which a molten heart pulses; two smoking chimneys on its shoulders; a beard of slow lava; huge anvil-shaped hands. When it breathes the grate flares and its ribs widen. Bands of antique gold engraved with geometric patterns. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Ancient and colossal, monumental, solemn symmetry, antique gold details, impassive, seen from very low, head included. Coloured in ember orange and flame red, warm yellow-white highlights, deep maroon shadows, obsidian-black and dark forge-iron accents. Front three-quarter view facing slightly left, head toward the viewer near the centre of the image, body receding behind it, lit from the left. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 1:1 --no a tortoise, a volcano on the back, a demon with horns, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```

<a id="tempestra"></a>
#### `tempestra` — Leggendaria · *Tempesta perfetta*

**Allega:** niente

ChatGPT:

```text
Lightning element. An ancient guardian creature: a storm being, gliding. A thick, ring-shaped body of dark slate storm cloud, painted as solid, opaque shapes, around a round central opening filled with a flat, solid disc of clear pale blue; at its front a small head with a crest of storm cloud; four sickle-shaped wings; veins of cyan lightning always lit; a jagged tail of lightning ending in a fork. Along its outer rim, verdigris plates filigreed with antique gold, pointed like old lightning rods.
Age and power: ancient and colossal: monumental, with a solemn symmetry, details in antique gold; impassive; seen from very low, the whole creature inside the image, head included.
Colours: electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green.
Style: painted anime fantasy JRPG unit art: clean line art with coloured outlines (never pure black), cel shading with soft painterly gradients, rich colours, a clean rim light, a crisp silhouette that reads even when tiny.
Framing: landscape image (3:2), full body, the whole creature inside with empty space around it, nothing cut off. Seen from below, nearly symmetric, gliding toward the left side of the image and lit from that side, the whole ring-shaped body centred in the image. Plain, flat, uniform light grey background, with no gradient and no vignette, and nothing else: no scenery, no floor, no cast shadow, no text, no letters, no logo, no frame. Every part, smoke, fog, cloud, light and particles included, is painted as solid, opaque shapes with clean edges: no haze, no glow spilling onto the background, no motion blur.
Avoid: a bird, a thunderbird, a manta ray, a dragon.
```

Midjourney:

```text
Lightning element. An ancient guardian creature: a storm being, gliding. A thick, ring-shaped body of dark slate storm cloud, painted as solid, opaque shapes, around a round central opening filled with a flat, solid disc of clear pale blue; at its front a small head with a crest of storm cloud; four sickle-shaped wings; veins of cyan lightning always lit; a jagged tail of lightning ending in a fork. Along its outer rim, verdigris plates filigreed with antique gold, pointed like old lightning rods. Full body, the whole creature visible with a clear margin around it, isolated on a plain flat light grey background. Ancient and colossal, monumental, solemn symmetry, antique gold details, impassive, seen from very low, head included. Coloured in electric cyan and teal, white-hot highlights, slate-grey storm-cloud shadows, small copper accents only on tips and coils, verdigris green. Seen from below, nearly symmetric, gliding toward the left, lit from the left, centred in the image. Painted anime fantasy JRPG unit art, clean coloured line art, cel shading with soft painterly gradients, a clean rim light, crisp silhouette, every part painted as solid, opaque shapes with clean edges. --niji 7 --ar 3:2 --no a bird, a thunderbird, a manta ray, a dragon, cast shadow, drop shadow, lens flare, blur, glare, text, letters, logo, frame, border, scenery, landscape, floor
```
