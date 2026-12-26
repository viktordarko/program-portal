import type { FilmDetails } from "@/interfaces";

import { CC_BY_3, CC_BY_4, CC_BY_25, CC_BY_NC_SA_3, CC_BY_ND_2, CC_BY_SA_3 } from "./licences";

/**
 * The films, and everything the site says about them.
 *
 * Every one is openly licensed and may be embedded from Vimeo, and every fact here was read from
 * the film's own page or credit roll (`source`). `tests/catalogue/films.test.ts` holds the line:
 * a film without a licence, a credit or a playable video does not ship.
 */

interface FilmPart {
  name: string;
  /** The number in the Vimeo address. */
  vimeo: string;
}

export interface Film extends FilmDetails {
  title: string;
  /** What there is to play, in order. Empty for a film that is announced but not on Vimeo yet. */
  parts: FilmPart[];
}

const studioPage = (project: string) => `https://studio.blender.org/projects/${project}/`;
const vimeoPage = (id: string) => `https://vimeo.com/${id}`;

const BLENDER_STUDIO = "(CC) Blender Foundation | studio.blender.org";

export const FILMS = {
  // ── Pablo Vazquez ──────────────────────────────────────────────────────────────────
  "llama-drama": {
    title: "Caminandes: Llama Drama",
    directors: ["Pablo Vazquez"],
    year: 2013,
    runtime: 90,
    synopsis:
      "Koro the llama wants to cross an empty road in Patagonia. The road has other ideas, and none of them are kind to llamas.",
    credits: [
      { role: "Directed by", names: "Pablo Vazquez" },
      { role: "Graphics", names: "Pablo Vazquez, Beorn Leonard, Francesco Siddi" },
      { role: "Sound and music", names: "Jan Morgenstern" },
    ],
    licence: CC_BY_3,
    attribution: "Caminandes: Llama Drama, by Pablo Vazquez, Beorn Leonard and Francesco Siddi",
    source: vimeoPage("59356856"),
    parts: [{ name: "The film", vimeo: "59356856" }],
  },
  "gran-dillama": {
    title: "Caminandes: Gran Dillama",
    directors: ["Pablo Vazquez"],
    year: 2013,
    runtime: 146,
    synopsis:
      "The food is better on the other side of the fence. Koro is certain of it, and the fence is electric.",
    credits: [
      { role: "Directed by", names: "Pablo Vazquez" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Written by", names: "Beorn Leonard" },
      { role: "Animation", names: "Hjalti Hjálmarsson" },
      { role: "Lighting and rendering", names: "Andy Goralczyk" },
      { role: "Rigging", names: "Juan Pablo Bouza" },
      { role: "Technical direction", names: "Sergey Sharybin" },
      { role: "Music and sound", names: "Jan Morgenstern" },
    ],
    licence: CC_BY_3,
    attribution: "(CC) Blender Foundation | caminandes.com",
    source: studioPage("caminandes-2"),
    parts: [{ name: "The film", vimeo: "80945086" }],
  },
  llamigos: {
    title: "Caminandes: Llamigos",
    directors: ["Pablo Vazquez"],
    year: 2016,
    runtime: 150,
    synopsis:
      "Winter in Patagonia, and one berry left. Koro saw it first. Oti, a very small penguin, disagrees.",
    credits: [
      { role: "Directed by", names: "Pablo Vazquez" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Animation director", names: "Hjalti Hjálmarsson" },
      { role: "Design, shading and effects", names: "Andy Goralczyk" },
      { role: "Animation and character modelling", names: "Sarah Feldlaufer" },
      { role: "Story artist", names: "Matias Mendiola" },
      { role: "Rigging", names: "Juan Pablo Bouza" },
      { role: "Music", names: "Torin Borrowdale" },
      { role: "Sound", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: "(CC) Blender Foundation | caminandes.com",
    source: studioPage("caminandes-3"),
    parts: [
      { name: "The film", vimeo: "153570469" },
      { name: "Trailer", vimeo: "149148896" },
    ],
  },

  // ── Hjalti Hjálmarsson ─────────────────────────────────────────────────────────────
  "coffee-run": {
    title: "Coffee Run",
    directors: ["Hjalti Hjálmarsson"],
    year: 2020,
    runtime: 185,
    synopsis:
      "Fuelled by caffeine, a woman sprints through the memories of a relationship that is over. She runs left to right, like a game that will not let her go back.",
    credits: [
      { role: "Directed by", names: "Hjalti Hjálmarsson" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Shading and lighting", names: "Andy Goralczyk" },
      { role: "Modelling", names: "Julien Kaspar" },
      { role: "Concept art", names: "Vivien Lulkowski" },
      { role: "Animation", names: "Pablo Fournier Herrera, Hjalti Hjálmarsson" },
      { role: "Rigging", names: "Demeter Dzadik" },
      { role: "Music", names: "Hrafn Thoroddsen" },
      { role: "Sound design", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("coffee-run"),
    parts: [{ name: "The film", vimeo: "423808888" }],
  },
  "daily-dweebs": {
    title: "The Daily Dweebs",
    directors: ["Hjalti Hjálmarsson"],
    year: 2017,
    runtime: 60,
    synopsis:
      "Dixey is a long-necked pet in 1950s suburbia, and dinner has just been served. Every feeling there is, in one minute.",
    credits: [
      { role: "Directed and animated by", names: "Hjalti Hjálmarsson" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Art director", names: "Andy Goralczyk" },
      { role: "Voices", names: "Devin Compton, Hjalti Hjálmarsson" },
      { role: "Music", names: "Bjarni Biering Margeirsson" },
      { role: "Sound", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("dailydweebs"),
    parts: [{ name: "The film", vimeo: "238843230" }],
  },
  "agent-327": {
    title: "Agent 327: Operation Barbershop",
    directors: ["Colin Levy", "Hjalti Hjálmarsson"],
    year: 2017,
    runtime: 231,
    synopsis:
      "A Dutch secret agent walks into a barbershop looking for a secret, and sits down for a shave with his arch enemy.",
    credits: [
      { role: "Directed by", names: "Colin Levy and Hjalti Hjálmarsson" },
      { role: "Based on the comics by", names: "Martin Lodewijk" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Production design", names: "Andy Goralczyk" },
      { role: "Lead character animation", names: "Hjalti Hjálmarsson, Nathan Dillow" },
      { role: "Voice", names: "Thom Hoffman" },
      { role: "Music", names: "Vidjay Beerepoot" },
      { role: "Sound", names: "Sander Houtman" },
    ],
    licence: CC_BY_ND_2,
    attribution: "(CC) Blender Institute, based on original characters (C) by Martin Lodewijk",
    source: studioPage("agent-327"),
    advisory: "Comic violence, with razors.",
    parts: [{ name: "The film", vimeo: "217499569" }],
  },
  "sprite-fright": {
    title: "Sprite Fright",
    directors: ["Matthew Luhn", "Hjalti Hjálmarsson"],
    year: 2021,
    runtime: 630,
    synopsis:
      "Five loud teenagers hike into a quiet British forest and leave their litter behind. The mushrooms have been peaceful for a very long time.",
    credits: [
      { role: "Written and directed by", names: "Matthew Luhn" },
      { role: "Co-directed by", names: "Hjalti Hjálmarsson" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Art director", names: "Andy Goralczyk" },
      { role: "Production design", names: "Ricky Nierva" },
      { role: "Lead animator", names: "Rik Schutte" },
      { role: "Character rigging", names: "Demeter Dzadik" },
      { role: "Score", names: "Ben J. Lee" },
      { role: "Songs", names: "David Drury and Phil Peterson" },
      { role: "Sound design", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("sprite-fright"),
    advisory: "Rated PG-13 by its makers: comic horror and peril.",
    parts: [{ name: "The film", vimeo: "640499893" }],
  },
  charge: {
    title: "Charge",
    directors: ["Hjalti Hjálmarsson"],
    year: 2022,
    runtime: 263,
    synopsis:
      "Energy has run short. An old man with nothing left breaks into a battery factory, and meets the droid that guards it.",
    credits: [
      { role: "Written and directed by", names: "Hjalti Hjálmarsson" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Art director", names: "Andy Goralczyk" },
      { role: "Lead animator", names: "Rik Schutte" },
      { role: "Music", names: "Torin Borrowdale" },
      { role: "Sound design", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("charge"),
    parts: [],
  },

  // ── Colin Levy ─────────────────────────────────────────────────────────────────────
  sintel: {
    title: "Sintel",
    directors: ["Colin Levy"],
    year: 2010,
    runtime: 888,
    synopsis:
      "A girl named Sintel finds a wounded baby dragon and nurses it back to health. When it is taken from her, she walks to the end of the world to bring it home.",
    credits: [
      { role: "Directed by", names: "Colin Levy" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Screenplay", names: "Esther Wouda" },
      { role: "Art direction", names: "David Revoy" },
      { role: "Sintel", names: "Halina Reijn" },
      { role: "The shaman", names: "Thom Hoffman" },
      { role: "Character modelling", names: "Angela Guenette" },
      { role: "Character rigging", names: "Nathan Vegdahl" },
      {
        role: "Character animation",
        names: "Lee Salvemini, Beorn Leonard, William Reynish, Jeremy Davidson",
      },
      { role: "Music and sound", names: "Jan Morgenstern" },
    ],
    licence: CC_BY_3,
    attribution: "© copyright Blender Foundation | www.sintel.org",
    source: studioPage("sintel"),
    advisory: "Fantasy violence and a sad ending.",
    parts: [{ name: "The film", vimeo: "59785024" }],
  },

  // ── Andy Goralczyk ─────────────────────────────────────────────────────────────────
  spring: {
    title: "Spring",
    directors: ["Andy Goralczyk"],
    year: 2019,
    runtime: 464,
    synopsis:
      "Spring is late this year. A shepherd girl and her dog climb above a sea of clouds to face the ancient spirits who keep the seasons turning.",
    credits: [
      { role: "Written and directed by", names: "Andy Goralczyk" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Concept art", names: "David Revoy" },
      { role: "Animation director", names: "Hjalti Hjálmarsson" },
      { role: "Modelling and shading", names: "Julien Kaspar" },
      { role: "Animation", names: "Ignacio Conesa, Nathan Dillow, Pablo Fournier Herrera" },
      { role: "Lighting and effects", names: "Pablo Vazquez, Sam Van Hulle" },
      { role: "Music", names: "Torin Borrowdale" },
      { role: "Sound", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: "© Blender Foundation | cloud.blender.org/spring",
    source: studioPage("spring"),
    parts: [{ name: "The film", vimeo: "325910798" }],
  },
  "lighting-spring": {
    title: "Spring: Lighting Reel",
    directors: ["Pablo Vazquez"],
    year: 2019,
    runtime: 54,
    synopsis:
      "Pablo Vazquez worked on the light in Spring: the cold valley, the blue dusk, the fire. Here is that work, shot by shot, in under a minute.",
    credits: [
      { role: "Lighting by", names: "Pablo Vazquez" },
      { role: "From the film by", names: "Andy Goralczyk" },
    ],
    licence: CC_BY_4,
    attribution: "Spring: Lighting Reel, by Pablo Vazquez, CC-BY cloud.blender.org",
    source: vimeoPage("409552503"),
    parts: [{ name: "The reel", vimeo: "409552503" }],
  },
  singularity: {
    title: "Singularity",
    directors: ["Andy Goralczyk"],
    year: 2026,
    runtime: 391,
    synopsis:
      "Something vast swallows the icy home of a small space creature. It looks for shelter among luminous strangers, in a film painted in watercolour strokes.",
    credits: [
      { role: "Written and directed by", names: "Andy Goralczyk" },
      { role: "Produced by", names: "Fiona Cohen" },
      { role: "Art director", names: "Vivien Lulkowski" },
      { role: "Music", names: "Dario Vero" },
      { role: "Sound design", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("singularity"),
    parts: [],
  },

  // ── One film each ──────────────────────────────────────────────────────────────────
  "elephants-dream": {
    title: "Elephants Dream",
    directors: ["Bassam Kurdali"],
    year: 2006,
    runtime: 654,
    synopsis:
      "Proog leads young Emo through a vast machine he claims to understand. Emo is beginning to see something else. This was the first open movie: the film and everything used to make it were given away.",
    credits: [
      { role: "Directed by", names: "Bassam Kurdali" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Art director", names: "Andy Goralczyk" },
      { role: "Lead artists", names: "Matt Ebb, Bastian Salmela, Lee Salvemini" },
      { role: "Technical director", names: "Toni Alatalo" },
      { role: "Proog", names: "Tygo Gernandt" },
      { role: "Emo", names: "Cas Jansen" },
      { role: "Music and sound", names: "Jan Morgenstern" },
    ],
    licence: CC_BY_25,
    attribution:
      "(c) copyright 2006, Blender Foundation / Netherlands Media Art Institute / www.elephantsdream.org",
    source: studioPage("elephants-dream"),
    parts: [{ name: "The film", vimeo: "1132937" }],
  },
  "big-buck-bunny": {
    title: "Big Buck Bunny",
    directors: ["Sacha Goedegebure"],
    year: 2008,
    runtime: 597,
    synopsis:
      "Three rodents spend a sunny morning tormenting a very large, very gentle rabbit. By the afternoon he has a plan.",
    credits: [
      { role: "Directed by", names: "Sacha Goedegebure" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Art director", names: "Andy Goralczyk" },
      { role: "Lead artist", names: "Enrico Valenza" },
      { role: "Character rigging", names: "Nathan Vegdahl" },
      { role: "Character animation", names: "William Reynish" },
      { role: "Technical director", names: "Campbell Barton" },
      { role: "Music and sound", names: "Jan Morgenstern" },
    ],
    licence: CC_BY_3,
    attribution: "(c) copyright 2008, Blender Foundation / www.bigbuckbunny.org",
    source: studioPage("big-buck-bunny"),
    parts: [
      { name: "The film", vimeo: "1084537" },
      { name: "Trailer", vimeo: "798022" },
    ],
  },
  "glass-half": {
    title: "Glass Half",
    directors: ["Beorn Leonard"],
    year: 2015,
    runtime: 193,
    synopsis:
      "Two amateur critics argue their way around a gallery, seeing opposite things in every painting, until one work stops them both.",
    credits: [
      { role: "Written and directed by", names: "Beorn Leonard" },
      { role: "Produced by", names: "Ton Roosendaal" },
      { role: "Art direction and character design", names: "Sarah Laufer" },
      { role: "Motion graphics and lighting", names: "Andy Goralczyk" },
      { role: "Lead animation", names: "Hjalti Hjálmarsson" },
      { role: "Voices", names: "Ryan Millar, Trista Mrema" },
      { role: "Music", names: "Bjarni Biering Margeirsson" },
    ],
    licence: CC_BY_3,
    attribution: BLENDER_STUDIO,
    source: studioPage("glass-half"),
    parts: [{ name: "The film", vimeo: "144376840" }],
  },
  hero: {
    title: "Hero",
    directors: ["Daniel Martínez Lara"],
    year: 2018,
    runtime: 237,
    synopsis:
      "Pilots, storms and a long way down. Drawn by hand inside a 3D scene, to show what Blender's Grease Pencil could do.",
    credits: [
      { role: "Directed by", names: "Daniel Martínez Lara" },
      { role: "Written by", names: "Daniel Martínez Lara, Javier Salvador" },
      { role: "Produced by", names: "Francesco Siddi" },
      { role: "Design", names: "Javier Salvador" },
      { role: "Animation", names: "Javier Salvador, Sergi Miranda, Rafa Cano" },
      { role: "Music", names: "Oscar Araujo" },
      { role: "Sound", names: "Sander Houtman" },
    ],
    licence: CC_BY_4,
    attribution: BLENDER_STUDIO,
    source: studioPage("hero"),
    parts: [{ name: "The film", vimeo: "265010648" }],
  },

  // ── Vincent Moon ───────────────────────────────────────────────────────────────────
  "esperando-el-tsunami": {
    title: "Esperando el Tsunami",
    directors: ["Vincent Moon"],
    year: 2011,
    runtime: 4334,
    synopsis:
      "Vincent Moon and the duo Lulacruza cross Colombia looking for its sounds and the people who make them. Film and music were both improvised on the road.",
    credits: [
      { role: "A film by", names: "Vincent Moon" },
      { role: "An album by", names: "Lulacruza" },
      { role: "Produced by", names: "Petites Planètes" },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Esperando el Tsunami, by Vincent Moon and Lulacruza, Petites Planètes",
    source: vimeoPage("31656836"),
    parts: [
      { name: "The film", vimeo: "31656836" },
      { name: "Trailer", vimeo: "51521657" },
    ],
  },
  "son-palenque": {
    title: "Son Palenque",
    directors: ["Vincent Moon"],
    year: 2012,
    runtime: 958,
    synopsis:
      "Seven musicians set up by the sea wall. Son Palenque carry the drums and the Creole of San Basilio de Palenque, a village founded by people who escaped slavery.",
    credits: [
      { role: "Images and edit by", names: "Vincent Moon" },
      { role: "Sound and mix", names: "Andres Velasquez" },
      { role: "Produced by", names: "Vincent Moon and Lulacruza" },
      {
        role: "With",
        names:
          "Justo Valdez, Panfilo Valdez, Enrique Tejedor, Lucio Torres, Tomas Valdez, Gustavo Alvarez, Alfredo Olmos",
      },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Son Palenque, an outtake from Esperando el Tsunami, by Vincent Moon",
    source: vimeoPage("42713794"),
    parts: [{ name: "The session", vimeo: "42713794" }],
  },
  pampei: {
    title: "Pampei",
    directors: ["Vincent Moon"],
    year: 2012,
    runtime: 596,
    synopsis:
      "Songs by Pampei, played outdoors under the trees. A session recorded on the road through Colombia.",
    credits: [
      { role: "Images and edit by", names: "Vincent Moon" },
      { role: "Sound", names: "Andres Velasquez" },
      { role: "Mix", names: "Christian Castagno" },
      { role: "Produced by", names: "Vincent Moon and Lulacruza" },
      { role: "With", names: "Pampei" },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Pampei, an outtake from Esperando el Tsunami, by Vincent Moon",
    source: vimeoPage("48840255"),
    parts: [{ name: "The session", vimeo: "48840255" }],
  },
  "mezzo-morra": {
    title: "Mezzo Morra",
    directors: ["Vincent Moon"],
    year: 2012,
    runtime: 2020,
    synopsis:
      "Half an hour inside the sounds of Sardinia: reed pipes, a prepared guitar, voices in the street and a shouted game of numbers.",
    credits: [
      { role: "A film by", names: "Vincent Moon" },
      { role: "Edited by", names: "Christian Giuffrida and Vincent Moon" },
      { role: "Mix", names: "Sylvain Prevost" },
      { role: "Produced by", names: "Vincent Moon and Cristina Caon" },
      { role: "With", names: "Paolo Angeli, Antonio Putzu, Andrea Pisu" },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Mezzo Morra, a film by Vincent Moon, Petites Planètes",
    source: vimeoPage("50224308"),
    parts: [{ name: "The film", vimeo: "50224308" }],
  },
  "paolo-angeli": {
    title: "Paolo Angeli",
    directors: ["Vincent Moon"],
    year: 2012,
    runtime: 574,
    synopsis:
      "Paolo Angeli bows a prepared guitar in an open field as the light goes. A long extract from Mezzo Morra.",
    credits: [
      { role: "Images and sound by", names: "Vincent Moon" },
      { role: "Edited by", names: "Christian Giuffrida and Vincent Moon" },
      { role: "Mix", names: "Sylvain Prevost" },
      { role: "With", names: "Paolo Angeli" },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Paolo Angeli, live in Sardinia, by Vincent Moon, Petites Planètes",
    source: vimeoPage("53323565"),
    parts: [{ name: "The session", vimeo: "53323565" }],
  },
  "andrea-pisu": {
    title: "Andrea Pisu",
    directors: ["Vincent Moon"],
    year: 2011,
    runtime: 240,
    synopsis:
      "Masters of the launeddas, Sardinia's triple reed pipe, play shoulder to shoulder in the dark.",
    credits: [
      { role: "Images and sound by", names: "Vincent Moon" },
      {
        role: "With",
        names: "Salvatore Trebini, Antonio Trebini, Seu Giancarlo, Andrea Pisu",
      },
    ],
    licence: CC_BY_NC_SA_3,
    attribution: "Andrea Pisu, extract from Mezzo Morra, by Vincent Moon, Petites Planètes",
    source: vimeoPage("29083632"),
    parts: [{ name: "The session", vimeo: "29083632" }],
  },

  // ── Sam Muirhead ───────────────────────────────────────────────────────────────────
  "hacked-knitting": {
    title: "Fabienne's Hacked Knitting Machine Creations",
    directors: ["Sam Muirhead"],
    year: 2012,
    runtime: 453,
    synopsis:
      "Fabienne rewired an old knitting machine so that it takes orders from a laptop. Sam Muirhead goes to see what it makes.",
    credits: [
      { role: "A film by", names: "Sam Muirhead" },
      { role: "With", names: "Fabienne (FBZ)" },
      { role: "Made with", names: "Kdenlive, Audacity and Ubuntu" },
    ],
    licence: CC_BY_SA_3,
    attribution: "Fabienne's Hacked Knitting Machine Creations, by Sam Muirhead",
    source: vimeoPage("53502895"),
    parts: [{ name: "The film", vimeo: "53502895" }],
  },
  "in-deep-knit": {
    title: "In Deep Knit",
    directors: ["Sam Muirhead"],
    year: 2013,
    runtime: 357,
    synopsis:
      "Back to Fabienne's workshop with a new pattern: a public domain snowflake, on its way to becoming a hat.",
    credits: [
      { role: "A film by", names: "Sam Muirhead" },
      { role: "With", names: "Fabienne (FBZ)" },
      { role: "Made with", names: "Kdenlive and Ubuntu" },
      { role: "Music", names: "Broke For Free, Airtone" },
    ],
    licence: CC_BY_SA_3,
    attribution: "Machine Knitting with FBZ, Part II: In Deep Knit, by Sam Muirhead",
    source: vimeoPage("64035446"),
    parts: [{ name: "The film", vimeo: "64035446" }],
  },
  reprap: {
    title: "Six 3D Printers in Two Days",
    directors: ["Sam Muirhead"],
    year: 2013,
    runtime: 457,
    synopsis:
      "A Berlin workshop, still under construction, holds its first class. The class builds six 3D printers from open plans, in two days.",
    credits: [
      { role: "A film by", names: "Sam Muirhead" },
      { role: "With", names: "Bram and Morris of Open 3D Engineering" },
      { role: "At", names: "Fab Lab Berlin" },
      { role: "Made with", names: "Kdenlive, Audacity and Ubuntu" },
    ],
    licence: CC_BY_SA_3,
    attribution: "Building the RepRap Prusa i3, by Sam Muirhead",
    source: vimeoPage("62055033"),
    parts: [{ name: "The film", vimeo: "62055033" }],
  },
  opentechschool: {
    title: "Learn to Code with OpenTechSchool",
    directors: ["Sam Muirhead"],
    year: 2013,
    runtime: 379,
    synopsis:
      "A room full of beginners, free course notes and somebody patient at every table. Sam Muirhead joins the class.",
    credits: [
      { role: "A film by", names: "Sam Muirhead" },
      { role: "With", names: "OpenTechSchool Berlin" },
      { role: "Hosted by", names: "co.up, Kreuzberg" },
      { role: "Made with", names: "Kdenlive, Audacity, GIMP and Ubuntu" },
    ],
    licence: CC_BY_SA_3,
    attribution: "Open Tech School, by Sam Muirhead",
    source: vimeoPage("57260119"),
    parts: [{ name: "The film", vimeo: "57260119" }],
  },
  "school-of-data": {
    title: "Wrangling for Watchdogs",
    directors: ["Sam Muirhead"],
    year: 2013,
    runtime: 455,
    synopsis:
      "Two days at Supermarkt in Berlin, where people who keep an eye on power learn to make public data talk.",
    credits: [
      { role: "A film by", names: "Sam Muirhead" },
      { role: "With", names: "School of Data" },
      { role: "At", names: "Supermarkt, Berlin" },
      { role: "Made with", names: "Kdenlive, Audacity, GIMP and Ubuntu" },
    ],
    licence: CC_BY_SA_3,
    attribution: "Wrangling for Watchdogs, by Sam Muirhead, CC-BY-SA Open Knowledge Foundation",
    source: vimeoPage("63307404"),
    parts: [
      { name: "The film", vimeo: "63307404" },
      { name: "Short version", vimeo: "63509565" },
    ],
  },
} as const satisfies Record<string, Film>;

export type FilmId = keyof typeof FILMS;

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the keys of the object above
export const FILM_IDS = Object.keys(FILMS) as FilmId[];

/** The same record without the literal types, for code that looks a film up by any string. */
export const FILM_BY_ID: Readonly<Record<string, Film>> = FILMS;
