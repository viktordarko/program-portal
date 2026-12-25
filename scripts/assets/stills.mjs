/**
 * Every picture on the site, where it came from and what it becomes.
 *
 * All of them are frames, posters or production art from the films in the catalogue, published by
 * their makers under an open licence, so each one keeps its source here: that is what a licence
 * check, or a takedown request, starts from. `build.mjs` turns this list into `assets-to-upload/`.
 *
 * A still is `{ from, at?, by, licence, part?, trim?, focus?, whole? }`:
 * - `from` is the public address of the picture, or of the film when `at` gives a second in it.
 * - `part` cuts a piece out first, as shares of the width and height; `trim` cuts off a letterbox.
 * - `focus` is where the subject is, from 0 (left) to 1 (right), for the upright crops.
 * - `whole` marks a no-derivatives still. It is resized and never cropped.
 */

const studio = (path) => `https://studio.blender.org/files/public/thumbnail/${path}_o.webp`;
const vimeo = (id) => `https://i.vimeocdn.com/video/${id}-d_1920x1080`;
const orange = (name) =>
  `https://orange.blender.org/wp-content/themes/orange/images/media/gallery/${name}.jpg`;
const peach = (name) => `https://peach.blender.org/wp-content/uploads/${name}`;
const durian = (path) => `https://durian.blender.org/wp-content/uploads/${path}.jpg`;
const archive = (path) => `https://archive.org/download/${path}`;

const LLAMA_DRAMA = archive("Caminandes1LlamaDrama/01_llama_drama_1080p.mp4");
const GRAN_DILLAMA = archive("Caminandes2GranDillama/02_gran_dillama_1080p.mp4");
const LLAMIGOS = archive("CaminandesLlamigos/Caminandes_%20Llamigos-1080p.mp4");

const blender = (licence) => ({ by: "Blender Foundation", licence });
const by4 = blender("CC BY 4.0");
const by3 = blender("CC BY 3.0");
const by25 = blender("CC BY 2.5");
const noDerivatives = { ...blender("CC BY-ND 4.0"), whole: true };
const moon = { by: "Vincent Moon / Petites Planètes", licence: "CC BY-NC-SA 3.0" };
const muirhead = { by: "Sam Muirhead", licence: "CC BY-SA 3.0" };

export const STILLS = {
  "koro-road": { from: LLAMA_DRAMA, at: 46, ...by3, focus: 0.54 },
  "koro-hoof": { from: LLAMA_DRAMA, at: 31, ...by3, focus: 0.5 },
  "koro-clouds": { from: LLAMA_DRAMA, at: 73, ...by3, focus: 0.5 },
  "koro-fallen": { from: LLAMA_DRAMA, at: 55, ...by3, focus: 0.45 },
  "koro-fence": { from: GRAN_DILLAMA, at: 49, ...by3, focus: 0.4 },
  "koro-stare": { from: GRAN_DILLAMA, at: 29, ...by3, focus: 0.42 },
  "koro-wires": { from: GRAN_DILLAMA, at: 54, ...by3, focus: 0.4 },
  "koro-shock": { from: GRAN_DILLAMA, at: 94, ...by3, focus: 0.4 },
  "koro-ice": { from: LLAMIGOS, at: 10, ...by4, focus: 0.5 },
  "koro-oti": { from: LLAMIGOS, at: 25, ...by4, focus: 0.35 },
  "koro-worry": { from: LLAMIGOS, at: 40, ...by4, focus: 0.46 },
  "koro-berry": { from: LLAMIGOS, at: 50, ...by4, focus: 0.45 },
  "koro-mine": { from: LLAMIGOS, at: 65, ...by4, focus: 0.4 },
  "koro-snow": { from: LLAMIGOS, at: 100, ...by4, focus: 0.5 },
  "koro-night": { from: LLAMIGOS, at: 115, ...by4, focus: 0.56 },
  "koro-penguins": { from: LLAMIGOS, at: 130, ...by4, focus: 0.4 },
  "koro-lighthouse": { from: LLAMIGOS, at: 135, ...by4, focus: 0.7 },
  "gran-dillama-poster": { from: studio("e5/83/e58372aa0af5e669325a4913a46b12561e7d60a8"), ...by4 },

  "coffee-neon": {
    from: studio("39/c1/39c1eaeda437476997998a220fbd6c07"),
    ...by4,
    focus: 0.61,
  },
  "coffee-date": { from: studio("54/d8/54d81d3d833b4d33987e7e20579a24b9"), ...by4, focus: 0.45 },
  "coffee-proposal": {
    from: studio("9c/00/9c006cd67ad249bfabb028a112f2aed8"),
    ...by4,
    focus: 0.42,
  },
  "coffee-night": { from: studio("15/c7/15c727d9be364c9f86a264bd31844cfa"), ...by4, focus: 0.4 },
  "coffee-park": { from: studio("3f/50/3f501517fbd248f0aeb3305a27b0f6d5"), ...by4, focus: 0.3 },

  "dweebs-dixey": { from: studio("7b/0d/7b0d4b8073ec4b249b50a827fdc68e5d"), ...by4, focus: 0.5 },
  "dweebs-boxes": { from: studio("ef/6c/ef6cfaa747dc46a1bfc218086986ccc8"), ...by4, focus: 0.4 },
  "dweebs-trike": { from: studio("a0/97/a0974802471d482bb6b3c439d057e06e"), ...by4, focus: 0.5 },
  "dweebs-poster": { from: studio("06/d0/06d08d8272af48e7b62e669ab39e4e70"), ...by4 },

  "agent-cabinets": {
    from: studio("39/e9/39e9c2c5136b423e9c476e16e6633bca"),
    ...noDerivatives,
  },
  "agent-chair": { from: studio("78/51/7851ed3cdd214934acaac9b76aee967a"), ...noDerivatives },
  "agent-red": { from: studio("f5/41/f541f457fc4e4232944671714d40553f"), ...noDerivatives },

  "sprite-teens": { from: studio("c3/e8/c3e8eb2f49121efc584a093432831a22"), ...by4, focus: 0.5 },
  "sprite-log": { from: studio("77/2f/772fa8c5f703765e2ae8bc8e90592f0a"), ...by4, focus: 0.5 },
  "sprite-picnic": { from: studio("ab/e7/abe7b03bdbe7085e692fbc66e6001560"), ...by4, focus: 0.6 },
  "sprite-bird": { from: studio("2a/75/2a7570dec4504f8be363806cfa6ed2d3"), ...by4, focus: 0.5 },
  "sprite-mushrooms": {
    from: studio("ea/1a/ea1a0238da9521d0b5412da4645d76b4"),
    ...by4,
    focus: 0.5,
  },
  "sprite-clearing": {
    from: studio("5d/79/5d79a519bd5af72540b70f6a1a11bbae"),
    ...by4,
    focus: 0.55,
  },
  "sprite-night": { from: studio("da/8d/da8d4f537cca5c851b5e7c4e7122700a"), ...by4, focus: 0.5 },
  "sprite-sunset": { from: studio("dc/c4/dcc47faf5231164c600cdb51971f4152"), ...by4, focus: 0.5 },
  "sprite-poster": { from: studio("59/27/5927dc487d457a39f4439d0423675c7c"), ...by4 },

  "spring-ridge": {
    from: "https://upload.wikimedia.org/wikipedia/commons/7/7c/SpringOpenMovie-desend.jpg",
    ...blender("CC BY-SA 4.0"),
    trim: 0.03,
    focus: 0.42,
  },
  "spring-spirit": {
    from: "https://upload.wikimedia.org/wikipedia/commons/9/94/SpringOpenMovie-aplha.jpg",
    ...blender("CC BY-SA 4.0"),
    trim: 0.02,
    focus: 0.62,
  },
  "spring-dog": {
    from: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Spring-concept_art-Autumn_02.png",
    ...by4,
    focus: 0.5,
  },
  "spring-girl": { from: studio("fa/b2/fab2eb04e7c94ac5a94b499489aaa938"), ...by4, focus: 0.5 },
  "spring-house": { from: studio("a0/84/a08458537d8944da9eb2084acb7825a0"), ...by4, focus: 0.5 },
  "spring-poster": {
    from: "https://upload.wikimedia.org/wikipedia/commons/2/25/Spring2019AlphaPosterBlender.jpg",
    ...by4,
  },
  "spring-pillar-poster": {
    from: "https://upload.wikimedia.org/wikipedia/commons/0/05/Spring2019PillarPosterBlender.jpg",
    ...by4,
  },

  "sintel-fire": { from: durian("2010/06/02.d_comp_000411"), ...by3, focus: 0.62 },
  "sintel-hut": { from: durian("2010/06/02.g_comp_000106"), ...by3, focus: 0.5 },
  "sintel-scales": { from: durian("2010/06/03.2a_comp_000017"), ...by3, focus: 0.55 },
  "sintel-alley": { from: durian("2010/06/03.1a_comp_000083"), ...by3, focus: 0.5 },
  "sintel-snow": { from: durian("2010/06/01a_comp_000559"), ...by3, focus: 0.6 },
  "sintel-dragon": { from: durian("2009/10/sintel-wallpaper-dragon"), ...by3, focus: 0.45 },
  "sintel-poster": { from: durian("2010/09/sintel_poster"), ...by3 },

  "elephants-quarrel": { from: orange("s6_both"), ...by25, focus: 0.45 },
  "elephants-proog": { from: orange("s1_proog"), ...by25, focus: 0.45 },
  "elephants-wires": { from: orange("s3_both"), ...by25, focus: 0.5 },
  "elephants-red": { from: orange("s3_telephone"), ...by25, focus: 0.5 },
  "elephants-green": { from: orange("s8_emo"), ...by25, focus: 0.45 },
  "elephants-cables": { from: orange("s8_proog"), ...by25, focus: 0.5 },
  "elephants-poster": { from: studio("f6/d6/f6d66663d511c54caa25595e189768f77ebab3a9"), ...by4 },

  "bunny-meadow": { from: peach("bbb-splash.png"), ...by3, focus: 0.45 },
  "bunny-bow": { from: peach("bunny-bow.png"), ...by3, focus: 0.5 },
  "bunny-frank": { from: peach("evil-frank.png"), ...by3, focus: 0.35 },
  "bunny-forest": { from: peach("its-a-trap.png"), ...by3, focus: 0.45 },
  "bunny-rodents": { from: peach("rodents.png"), ...by3, focus: 0.5 },
  "bunny-poster": { from: peach("poster_bunny_big.jpg"), ...by3 },

  "glass-critics": {
    from: studio("c6/3d/c63ddc47dd56cf369557e969f15e2cb644aa421a"),
    ...by4,
    focus: 0.82,
  },
  "glass-battle": {
    from: studio("d3/d5/d3d5ab2e2ba543277039f813b7a16299bf5239f2"),
    ...by4,
    focus: 0.5,
  },

  "hero-city": { from: studio("b1/7d/b17d4ba01f2547348e7a61517b88fcf3"), ...by4, focus: 0.62 },
  "hero-pilot": { from: studio("fc/81/fc81b09d11dd445bba0a43d6cfdfb67d"), ...by4, focus: 0.45 },
  "hero-sky": { from: studio("87/8c/878c41690cbf4c109df1d6fc06e17f9c"), ...by4, focus: 0.5 },
  "hero-rain": { from: studio("d7/17/d71747fc81e34c16bce453a63defed3b"), ...by4, focus: 0.52 },
  "hero-poster": { from: studio("0c/81/0c81bc9c367f4520bad3930d0de08539"), ...by4 },

  "charge-wreck": {
    from: "https://studio.blender.org/files/public/header/project/f6/76/f67601c6f69b2d7f65a5e5d97e73c4d7.png",
    ...by4,
    focus: 0.68,
  },
  "singularity-space": {
    from: "https://studio.blender.org/files/public/header/project/77/d2/77d22fd704cf7ee46e009032d2d906a6.webp",
    ...by4,
    focus: 0.72,
  },
  "singularity-gold": {
    from: "https://studio.blender.org/static/common/images/project-detail/singularity/singularity-look-dev-dance_sequence.3c19937a5daf.webp",
    ...by4,
    focus: 0.6,
  },

  "moon-dusk": {
    from: vimeo("359827206-f2d1460fdbd8d45fad68cc0f08186cc15f2c2f7267dc9b05313f7bdb21e70a2f"),
    ...moon,
    focus: 0.46,
  },
  "moon-palenque": {
    from: vimeo("309407971-15c68cd907c6031cc547b33ebd9c2bb32dec38c2643957282f8a68ccef52f707"),
    ...moon,
    focus: 0.5,
  },
  "moon-pampei": {
    from: vimeo("336945281-8b47889c6e276ebccc2da3d45690027eb28ccac0668896038abc2e02efbd4acd"),
    ...moon,
    focus: 0.42,
  },
  "moon-mezzo": {
    from: vimeo("346210018-761519e69b2eedd5e43ae800082ec12a6adcc465359e67d4c2dc8090b8d34649"),
    ...moon,
  },
  "moon-morra": {
    from: vimeo("346210018-761519e69b2eedd5e43ae800082ec12a6adcc465359e67d4c2dc8090b8d34649"),
    ...moon,
    part: { left: 0.24, top: 0, width: 0.5, height: 0.515 },
    focus: 0.5,
  },
  "moon-angeli": {
    from: vimeo("522543799-b82bd4b1c50c8bede018c7d7d932bc4f7b68390b3dcb56a43f7f71665b0ee22d"),
    ...moon,
    focus: 0.45,
  },
  "moon-putzu": {
    from: vimeo("194664686-d7be19c9e39a6d64f87a7707c4fd5997a63d9ff7e0ec127d52649abc6e1fe240"),
    ...moon,
    focus: 0.45,
  },
  "moon-pisu": {
    from: vimeo("194663216-86ebf09d9e9ed3b644b3483e20dba4d47b7b8f4f75f5eaa6c00d34eca42721ab"),
    ...moon,
    focus: 0.45,
  },

  "muirhead-qr": {
    from: vimeo("369591076-bb8b78a7d60d796f80ac5d4583cbf740dd98b9494666cfbd02d8810900886cd5"),
    ...muirhead,
    focus: 0.22,
  },
  "muirhead-knit": {
    from: vimeo("434540926-58b7f9a42e7da314930842286b4696ccf1f9fd941dedbf5b325f08b0188489c7"),
    ...muirhead,
  },
  "muirhead-printer": {
    from: vimeo("431535133-355724312622b7187cc92b53d033356dcba1e41c03ace5720289e90e9fd7c238"),
    ...muirhead,
    // On the man at the machine: an upright crop from the middle cuts both faces in half.
    focus: 0.66,
  },
  "muirhead-class": {
    from: vimeo("396818061-0a1e5209329aa0ddd96def30a4f89f0de2babd24e4c71a843830def1210872cc"),
    ...muirhead,
    focus: 0.55,
  },
  "muirhead-data": {
    from: vimeo("433522979-2d0dfedf56de89b27c39c92c1ab8c5b333ef957be860b89a88fb231e111627ee"),
    by: "Sam Muirhead / Open Knowledge Foundation",
    licence: "CC BY-SA 3.0",
  },
};

/** The 16:9 card of every entry in the catalogue, by program id. */
export const CARDS = {
  "festival-pass": "sprite-sunset",
  "weekend-pass": "bunny-meadow",
  "matinee-pass": "koro-snow",
  "documentary-pass": "moon-pisu",

  "pablo-vazquez": "koro-night",
  "hjalti-hjalmarsson": "coffee-date",
  "colin-levy": "sintel-dragon",
  "andy-goralczyk": "spring-spirit",
  "vincent-moon": "moon-angeli",
  "sam-muirhead": "muirhead-printer",

  caminandes: "koro-oti",
  "solo-shorts": "dweebs-boxes",
  "co-directed": "sprite-teens",
  colombia: "moon-pampei",
  sardinia: "moon-putzu",
  "knitting-machines": "muirhead-qr",
  "open-workshops": "muirhead-class",

  "first-open-movies": "bunny-frank",
  "two-dimensions": "hero-pilot",

  "llama-drama": "koro-road",
  "gran-dillama": "koro-fence",
  llamigos: "koro-penguins",
  "coffee-run": "coffee-neon",
  "daily-dweebs": "dweebs-dixey",
  "agent-327": "agent-cabinets",
  "sprite-fright": "sprite-log",
  spring: "spring-ridge",
  "lighting-spring": "spring-dog",
  sintel: "sintel-fire",
  "elephants-dream": "elephants-quarrel",
  "big-buck-bunny": "bunny-forest",
  "glass-half": "glass-critics",
  hero: "hero-city",
  charge: "charge-wreck",
  singularity: "singularity-space",
  "esperando-el-tsunami": "moon-dusk",
  "son-palenque": "moon-palenque",
  pampei: "moon-pampei",
  "mezzo-morra": "moon-mezzo",
  "paolo-angeli": "moon-angeli",
  "andrea-pisu": "moon-pisu",
  "hacked-knitting": "muirhead-qr",
  "in-deep-knit": "muirhead-knit",
  reprap: "muirhead-printer",
  opentechschool: "muirhead-class",
  "school-of-data": "muirhead-data",
};

/**
 * The 2:3 poster of every film. `ground` places the whole picture on a flat colour instead of
 * cropping it: for title cards, whose lettering a crop would cut, and for no-derivatives stills.
 */
export const POSTERS = {
  "llama-drama": { still: "koro-road" },
  "gran-dillama": { still: "gran-dillama-poster" },
  llamigos: { still: "koro-night" },
  // The whole neon sign, which is wider than a poster: the edges are mirrored to make up the height.
  "coffee-run": {
    still: "coffee-neon",
    part: { left: 0.434, top: 0, width: 0.35, height: 1 },
    mirror: true,
  },
  "daily-dweebs": { still: "dweebs-poster" },
  "agent-327": { still: "agent-red", ground: "#2c0406" },
  "sprite-fright": { still: "sprite-poster" },
  spring: { still: "spring-poster" },
  "lighting-spring": { still: "spring-pillar-poster" },
  sintel: { still: "sintel-poster" },
  "elephants-dream": { still: "elephants-poster" },
  "big-buck-bunny": { still: "bunny-poster" },
  "glass-half": { still: "glass-critics" },
  hero: { still: "hero-poster" },
  charge: { still: "charge-wreck" },
  singularity: { still: "singularity-space" },
  "esperando-el-tsunami": { still: "moon-dusk" },
  "son-palenque": { still: "moon-palenque" },
  pampei: { still: "moon-pampei" },
  "mezzo-morra": { still: "moon-mezzo", ground: "#1a1310" },
  "paolo-angeli": { still: "moon-angeli" },
  "andrea-pisu": { still: "moon-pisu" },
  "hacked-knitting": { still: "muirhead-qr" },
  "in-deep-knit": { still: "muirhead-knit", ground: "#2b3350" },
  reprap: { still: "muirhead-printer" },
  opentechschool: { still: "muirhead-class" },
  "school-of-data": { still: "muirhead-data", ground: "#14323b" },
};
