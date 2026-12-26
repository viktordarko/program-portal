/**
 * Every still the site can show: what to tell somebody who cannot see it, and its size, so the page
 * keeps its place while it loads. The names are the files `scripts/assets/stills.mjs` builds, where
 * each one's source and licence are recorded; `tests/catalogue/pictures.test.ts` keeps the two in step.
 */
interface Picture {
  alt: string;
  width: number;
  height: number;
  /** A no-derivatives still: it has no upright crop, and no page may crop it either. */
  whole?: true;
}

export const PICTURES = {
  "koro-road": {
    alt: "Koro the llama stands at the edge of an empty road",
    width: 1920,
    height: 1080,
  },
  "koro-hoof": { alt: "A shaggy hoof hangs over the asphalt", width: 1920, height: 1080 },
  "koro-clouds": { alt: "Koro stands tall in front of glowing clouds", width: 1920, height: 1080 },
  "koro-fallen": {
    alt: "Koro lies upside down in the dust, legs in the air",
    width: 1920,
    height: 1080,
  },
  "koro-fence": {
    alt: "Koro looks over a wire fence, with snowy mountains behind",
    width: 1920,
    height: 1080,
  },
  "koro-stare": { alt: "Koro narrows both eyes at the fence", width: 1920, height: 1080 },
  "koro-wires": { alt: "Koro seen through the wires of the fence", width: 1920, height: 1080 },
  "koro-shock": {
    alt: "An electric fence lights up blue with Koro inside the spark",
    width: 1920,
    height: 1080,
  },
  "koro-ice": {
    alt: "Koro spreads all four legs to stay upright on the ice",
    width: 1920,
    height: 1080,
  },
  "koro-oti": {
    alt: "Koro and Oti the penguin face each other in the snow",
    width: 1920,
    height: 1080,
  },
  "koro-worry": { alt: "Koro looks up, worried", width: 1920, height: 1080 },
  "koro-berry": { alt: "Koro stares at one red berry", width: 1920, height: 1080 },
  "koro-mine": { alt: "Koro rides a mine cart through a blue cavern", width: 1920, height: 1080 },
  "koro-snow": {
    alt: "Koro lies flat out in the snow under the mountains",
    width: 1920,
    height: 1080,
  },
  "koro-night": { alt: "Koro sits on a rock under a night sky", width: 1920, height: 1080 },
  "koro-penguins": {
    alt: "Koro shares a pile of berries with a crowd of penguins",
    width: 1920,
    height: 1080,
  },
  "koro-lighthouse": {
    alt: "A lighthouse throws its beam across a stormy sky",
    width: 1920,
    height: 1080,
  },
  "gran-dillama-poster": {
    alt: "Poster for Gran Dillama: Koro beside an electric fence",
    width: 729,
    height: 1080,
  },
  "coffee-neon": {
    alt: "A woman runs past a cafe under a pink neon sign that says Coffee Run",
    width: 1920,
    height: 917,
  },
  "coffee-date": {
    alt: "A couple sit at a small table on a purple terrace",
    width: 1920,
    height: 804,
  },
  "coffee-proposal": {
    alt: "A cafe full of people, seen from the street like a doll's house",
    width: 1920,
    height: 804,
  },
  "coffee-night": {
    alt: "A dark apartment block with one lit window and a white cat",
    width: 1920,
    height: 804,
  },
  "coffee-park": {
    alt: "A pale green park with a pond, drawn in flat shapes",
    width: 1920,
    height: 730,
  },
  "dweebs-dixey": {
    alt: "Dixey, a pink long-necked pet, stands over a bowl of kibble",
    width: 1920,
    height: 1080,
  },
  "dweebs-boxes": {
    alt: "Two boxes of Lucky Barks pet food next to a full bowl",
    width: 1605,
    height: 1080,
  },
  "dweebs-trike": { alt: "A red tricycle left on a lawn", width: 1198, height: 1080 },
  "dweebs-poster": { alt: "Poster for The Daily Dweebs", width: 765, height: 1080 },
  "agent-cabinets": {
    alt: "Agent 327 stands beside a wall of old cabinets, looking worried",
    width: 1920,
    height: 804,
    whole: true,
  },
  "agent-chair": {
    alt: "Agent 327 is held down in a barber's chair while a razor comes close",
    width: 1920,
    height: 804,
    whole: true,
  },
  "agent-red": {
    alt: "Agent 327 in a grey suit, arms folded, against a red wall",
    width: 1920,
    height: 1067,
    whole: true,
  },
  "sprite-teens": {
    alt: "Five teenagers stand in a row in the forest, beside a red mushroom",
    width: 1920,
    height: 802,
  },
  "sprite-log": {
    alt: "The teenagers cross a fallen log between two trees",
    width: 1920,
    height: 804,
  },
  "sprite-picnic": {
    alt: "A girl dances with headphones on in a forest clearing",
    width: 1920,
    height: 1080,
  },
  "sprite-bird": { alt: "Ellie holds a small yellow bird", width: 676, height: 663 },
  "sprite-mushrooms": { alt: "A ring of pink mushrooms on a mossy bank", width: 1920, height: 804 },
  "sprite-clearing": { alt: "An empty clearing in a sunlit forest", width: 1920, height: 804 },
  "sprite-night": { alt: "The same forest at night, blue and tangled", width: 1920, height: 804 },
  "sprite-sunset": {
    alt: "The teenagers walk across a log in silhouette at sunset",
    width: 1920,
    height: 803,
  },
  "sprite-poster": { alt: "Poster for Sprite Fright", width: 597, height: 845 },
  "spring-ridge": {
    alt: "A shepherd girl and her dog stand on a ridge above a sea of clouds",
    width: 1920,
    height: 785,
  },
  "spring-spirit": {
    alt: "A huge spirit looks down at the girl through blue fog",
    width: 1920,
    height: 782,
  },
  "spring-dog": { alt: "A small black dog sits in the snow", width: 1920, height: 1200 },
  "spring-girl": {
    alt: "The girl from Spring, with blue hair and a red scarf",
    width: 1024,
    height: 1024,
  },
  "spring-house": {
    alt: "A painting of a stone house below snowy mountains",
    width: 1920,
    height: 963,
  },
  "spring-poster": {
    alt: "Poster for Spring: the girl in front of a glowing spirit",
    width: 1920,
    height: 2710,
  },
  "spring-pillar-poster": {
    alt: "Poster for Spring: a stone pillar in a moonlit valley",
    width: 1920,
    height: 2715,
  },
  "sintel-fire": { alt: "Sintel looks into a fire", width: 1920, height: 818 },
  "sintel-hut": {
    alt: "Sintel and a shaman sit by the fire inside a round hut",
    width: 1920,
    height: 818,
  },
  "sintel-scales": { alt: "A small dragon opens its mouth to cry out", width: 1920, height: 818 },
  "sintel-alley": { alt: "A narrow alley between old wooden houses", width: 1920, height: 818 },
  "sintel-snow": {
    alt: "A lone figure crosses a mountain in a snowstorm",
    width: 1920,
    height: 818,
  },
  "sintel-dragon": {
    alt: "A painting of Sintel facing a fully grown dragon",
    width: 1920,
    height: 1200,
  },
  "sintel-poster": { alt: "Poster for Sintel", width: 905, height: 1280 },
  "elephants-quarrel": { alt: "Emo and Proog argue in a blur of light", width: 1920, height: 1080 },
  "elephants-proog": { alt: "Proog's face in half shadow", width: 1920, height: 1080 },
  "elephants-wires": {
    alt: "Two figures climb a staircase through a forest of wires",
    width: 1920,
    height: 1080,
  },
  "elephants-red": {
    alt: "Emo stands in a dark hall with a red carpet of light",
    width: 1920,
    height: 1080,
  },
  "elephants-green": {
    alt: "A figure balances in a green concrete room full of cables",
    width: 1920,
    height: 1080,
  },
  "elephants-cables": {
    alt: "Proog raises both hands as cables close in",
    width: 1920,
    height: 1080,
  },
  "elephants-poster": { alt: "Poster for Elephants Dream", width: 764, height: 1080 },
  "bunny-meadow": {
    alt: "Big Buck Bunny stands in a green meadow beside a butterfly",
    width: 1920,
    height: 1080,
  },
  "bunny-bow": { alt: "A close look at a paw drawing a wooden bow", width: 1920, height: 1080 },
  "bunny-frank": {
    alt: "Frank the flying squirrel grins at a pink butterfly",
    width: 1920,
    height: 1080,
  },
  "bunny-forest": {
    alt: "The rabbit stands over a very small, very worried rodent",
    width: 1920,
    height: 1080,
  },
  "bunny-rodents": {
    alt: "Three rodents hide behind a tree, up to no good",
    width: 1920,
    height: 1080,
  },
  "bunny-poster": { alt: "Poster for Big Buck Bunny", width: 1200, height: 1810 },
  "glass-critics": {
    alt: "Two art critics, each trapped inside their own painting",
    width: 1920,
    height: 1080,
  },
  "glass-battle": {
    alt: "The two critics argue in front of a painted battlefield",
    width: 1280,
    height: 675,
  },
  "hero-city": {
    alt: "A pilot and two mechanics look out over a pink city",
    width: 1920,
    height: 804,
  },
  "hero-pilot": {
    alt: "A pilot hangs in the straps of a heavy flying suit",
    width: 1920,
    height: 804,
  },
  "hero-sky": {
    alt: "A pilot falls through a lilac sky among the birds",
    width: 1920,
    height: 804,
  },
  "hero-rain": { alt: "A figure stands on a wing in the rain", width: 1920, height: 804 },
  "hero-poster": { alt: "Poster for Hero", width: 796, height: 1080 },
  "charge-wreck": {
    alt: "A tiny figure with a torch faces an enormous wrecked machine",
    width: 1920,
    height: 850,
  },
  "singularity-space": {
    alt: "Pale watercolour shapes gather in deep blue space",
    width: 1920,
    height: 804,
  },
  "singularity-gold": {
    alt: "A small creature floats beside a river of gold light",
    width: 1920,
    height: 1080,
  },
  "moon-dusk": {
    alt: "Two people stand looking out to sea under a red dusk",
    width: 1920,
    height: 1080,
  },
  "moon-palenque": {
    alt: "Son Palenque play on the sea wall, drums in a row",
    width: 1920,
    height: 1080,
  },
  "moon-pampei": { alt: "Pampei plays under the trees", width: 1920, height: 1080 },
  "moon-mezzo": {
    alt: "Title card of Mezzo Morra, over hands throwing numbers",
    width: 1920,
    height: 1080,
  },
  "moon-morra": {
    alt: "Two hands thrown out in a game of morra, one of them showing two fingers",
    width: 960,
    height: 556,
  },
  "moon-angeli": {
    alt: "Paolo Angeli bows a guitar in a field at dusk",
    width: 1920,
    height: 1080,
  },
  "moon-putzu": {
    alt: "A musician plays a reed pipe in the dark, close up",
    width: 1920,
    height: 1080,
  },
  "moon-pisu": {
    alt: "Launeddas players shoulder to shoulder, close up",
    width: 1920,
    height: 1080,
  },
  "muirhead-qr": {
    alt: "Knitted scarves patterned with a QR code and a world map",
    width: 1920,
    height: 1080,
  },
  "muirhead-knit": {
    alt: "Title card over a knitting machine: Machine Knitting with FBZ, part II",
    width: 1920,
    height: 1080,
  },
  "muirhead-printer": {
    alt: "A 3D printer at work, watched by the people who built it",
    width: 1920,
    height: 1080,
  },
  "muirhead-class": {
    alt: "A room full of people learning to code at long tables",
    width: 1920,
    height: 1080,
  },
  "muirhead-data": {
    alt: "School of Data title over a Berlin shop front",
    width: 1920,
    height: 1080,
  },
} as const satisfies Record<string, Picture>;

export type PictureName = keyof typeof PICTURES;
/** The stills that also exist cropped upright, for phones. */
export type UprightName = {
  [Name in PictureName]: (typeof PICTURES)[Name] extends { whole: true } ? never : Name;
}[PictureName];
