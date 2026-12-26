import type {
  ActionButtonDefinition,
  ButtonsDefinition,
  LandingPageElement,
  StyleObject,
  SwiperItem,
  TextLine,
} from "@viktordarko/fullmode-renderer";

import type { CatalogueId } from "@/catalogue/collections";
import type { Palette } from "@/catalogue/directors";
import { FILM_BY_ID, type FilmId } from "@/catalogue/films";
import { card, still, tall } from "@/catalogue/media";
import { type PictureName, PICTURES, type UprightName } from "@/catalogue/pictures";
import { site } from "@/config/site";
import { formatRuntime } from "@/utilities/film";
import { lineWidth } from "@/utilities/lineWidth";

import type { LandingPageData } from "../types";
import { fitted, woodType } from "./woodType";

/**
 * The parts the landing pages are made of.
 *
 * A landing page is a document the renderer draws: a list of elements and their styles. Written
 * out by hand, twenty of them would repeat the same measurements hundreds of times, so each
 * function here returns the few elements that make one part of a page, and a page is a list of
 * calls. What comes out is still plain data, exactly what a CMS would store.
 *
 * Parts take their colours from the page's palette through four variables, `--ground`, `--ink`,
 * `--accent` and `--accent-ink`; a part that stands on another colour is given its own `Tone`.
 */

type WithoutPosition<Element> = Element extends unknown
  ? Omit<Element, "section" | "partNumber">
  : never;
/** An element before the page gives it its place. */
export type Draft = WithoutPosition<LandingPageElement> & {
  /** What stands here for a visitor who asked their device for less motion. */
  standIn?: WithoutPosition<LandingPageElement>;
};
type OptionsOf<Element> = Element extends unknown ? Omit<Element, "type"> : never;

/** One element of the renderer's, checked against the options of that kind alone. */
export const element = <Type extends LandingPageElement["type"]>(
  type: Type,
  options: OptionsOf<Extract<Draft, { type: Type }>>,
): Draft => {
  const whole: unknown = { type, ...options };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- its two halves were just checked
  return whole as Draft;
};

/** The elements of one part of a page, from top to bottom. */
export type Part = readonly Draft[];

export interface Tone {
  ground: string;
  ink: string;
}

/** What a button does: start a film, open a page here, or open one elsewhere. */
export type Action =
  | { watch: FilmId; label?: string }
  | { to: string; label: string }
  | { elsewhere: string; label: string }
  | { screening: string; label: string };

const GUTTER = "clamp(1.25rem, 5dvw, 6rem)";
const FULL_MEASURE = `calc(100dvw - 2 * ${GUTTER})`;
const SCREEN = "calc(100svh - var(--header-height, 4rem))";
const RHYTHM = "clamp(3rem, 7dvw, 7rem)";
/** The space over a part. `page` closes it when the part above has the same colour and ends in air. */
const ABOVE = `var(--above, ${RHYTHM})`;

const edgeToEdge = (style: StyleObject): StyleObject => ({
  boxSizing: "border-box",
  width: "100dvw",
  textAlign: "left",
  ...style,
});

const toned = (tone?: Tone): StyleObject => ({
  background: tone?.ground ?? "var(--ground)",
  color: tone?.ink ?? "var(--ink)",
  "--color-text": tone?.ink ?? "var(--ink)",
});

// ── Buttons ─────────────────────────────────────────────────────────────────────────────────

const BUTTON: StyleObject = {
  margin: 0,
  padding: "0.8em 1.4em",
  border: "none",
  borderRadius: "2px",
  fontSize: "1.05rem",
  fontWeight: 700,
  lineHeight: 1.2,
  textTransform: "none",
};
const PRIMARY: StyleObject = {
  ...BUTTON,
  background: "var(--accent)",
  color: "var(--accent-ink)",
};
const OUTLINE: StyleObject = { boxShadow: "inset 0 0 0 2px currentColor" };
/** Outlined, because the picture under it may thin out into the very colour it stands on. */
const SECONDARY: StyleObject = {
  ...BUTTON,
  ...OUTLINE,
  background: "var(--ground)",
  color: "var(--ink)",
};

/** On a part with a colour of its own, where the page's accent may be that very colour. */
const inTone = (tone: Tone | undefined, isFirst: boolean): StyleObject => {
  if (!tone) return isFirst ? PRIMARY : SECONDARY;
  return isFirst
    ? { ...BUTTON, background: tone.ink, color: tone.ground }
    : { ...BUTTON, ...OUTLINE, background: tone.ground, color: tone.ink };
};

/** A button's row runs across the page; only the button itself should answer to a click. */
const ROW: StyleObject = {
  boxSizing: "border-box",
  display: "block",
  width: "100dvw",
  textAlign: "left",
  pointerEvents: "none",
};
/** Lays a row over the one after it, so that what is in the two of them shares one line. */
const beside = (height: string): StyleObject => ({
  position: "relative",
  zIndex: 5,
  height: `calc(${height})`,
  marginBottom: `calc(-1 * ${height})`,
  background: "none",
});

const what = (action: Action) => {
  if ("watch" in action) {
    const text = action.label ?? `Watch ${FILM_BY_ID[action.watch]?.title ?? "the film"}`;
    return { text, action: { kind: "appAction", name: "watch", value: action.watch } } as const;
  }
  if ("screening" in action) {
    return {
      text: action.label,
      action: {
        kind: "buildEmail",
        config: {
          recipientEmail: site.contactEmail,
          programTitle: action.screening,
          greeting: "Hello,",
          subjectTemplate: "A screening: {programTitle}",
          bodyTemplate:
            "{greeting}\n\nI would like to show {programTitle}.\n\nSome details:\n\n{questions}\n",
          questions: ["Where and when:", "How many people, roughly:", "Is there an entry fee?"],
        },
      },
    } as const;
  }
  if ("elsewhere" in action) {
    return { text: action.label, link: action.elsewhere, openInNewTab: true };
  }
  return { text: action.label, link: action.to };
};

/** Buttons that stand on a picture, or beside it on a desktop. */
const overlaid = (
  actions: readonly Action[],
  place: StyleObject,
  placeDesktop: StyleObject = place,
  tone?: Tone,
): ButtonsDefinition => {
  const drawn = actions.map((action, index): ActionButtonDefinition => ({
    ...what(action),
    buttonStyle: inTone(tone, index === 0),
    wrapperStyle: { margin: 0 },
  }));
  const row: StyleObject = {
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: "0.75rem",
    margin: 0,
    textTransform: "none",
  };
  return {
    mobileButtons: drawn,
    desktopButtons: drawn,
    buttonsContainerStyle: { ...row, ...place },
    buttonsContainerStyleDesktop: { ...row, ...placeDesktop },
  };
};

const buttons = (
  actions: readonly Action[] = [],
  ...where: [place: StyleObject, placeDesktop?: StyleObject]
): { buttons?: ButtonsDefinition } =>
  actions.length === 0 ? {} : { buttons: overlaid(actions, ...where) };

// ── Pictures ────────────────────────────────────────────────────────────────────────────────

const shape = (name: PictureName) => `${PICTURES[name].width} / ${PICTURES[name].height}`;

const picture = (name: PictureName) => ({
  source: still(name),
  altText: PICTURES[name].alt,
  knownAspectRatio: { default: shape(name) },
});

/** Upright on a phone, whole on a desktop. */
const twoCrops = (name: UprightName) => ({
  source: tall(name),
  desktopSource: still(name),
  altText: PICTURES[name].alt,
  knownAspectRatio: { default: "4 / 5", desktop: shape(name) },
});

const FILL: StyleObject = { width: "100%", objectFit: "cover" };

// ── Words ───────────────────────────────────────────────────────────────────────────────────

const DISPLAY: StyleObject = {
  "--text-font-family": "var(--font-display)",
  fontFamily: "var(--font-display)",
  fontWeight: 900,
  textTransform: "uppercase",
  textWrap: "balance",
};

type HeadingLevel = "h1" | "h2" | "h3";

interface HeadingOptions {
  as?: HeadingLevel;
  tone?: Tone;
  /** A line in small type above the title, part of the same heading. */
  kicker?: string;
  isOnPicture?: boolean;
  /** How wide the title is set, on a phone and on a desktop. */
  measure?: string;
  measureDesktop?: string;
  spacing?: StyleObject;
  spacingDesktop?: StyleObject;
}

/** On a picture the line gets the page's colour behind it: small type cannot rely on what is there. */
const LABEL: StyleObject = {
  width: "fit-content",
  padding: "0.3em 0.6em",
  background: "var(--ground)",
};

const kickerLine = (text: string, isOnPicture = false): TextLine => [
  {
    text: `${text} `,
    style: {
      ...(isOnPicture ? LABEL : {}),
      display: "block",
      fontFamily: "var(--font-main)",
      fontSize: "clamp(1rem, 0.9rem + 0.4dvw, 1.3rem)",
      fontWeight: 600,
      lineHeight: 1.3,
      textTransform: "none",
      marginBottom: "0.9em",
    },
  },
];

const titleElement = (
  lines: readonly string[],
  {
    as = "h2",
    tone,
    kicker,
    isOnPicture,
    measure = FULL_MEASURE,
    measureDesktop = measure,
    spacing = { padding: `${ABOVE} ${GUTTER} 1.5rem` },
    spacingDesktop = spacing,
  }: HeadingOptions,
  containerStyle: StyleObject = toned(tone),
): Draft =>
  element("text", {
    subtype: as,
    fullLength: true,
    containerStyle,
    additionalStyle: edgeToEdge({ "--measure": measure, ...spacing }),
    additionalStyleDesktop: edgeToEdge({ "--measure": measureDesktop, ...spacingDesktop }),
    textStyle: { ...DISPLAY, lineHeight: 0.78, color: "inherit" },
    contentLines: [...(kicker ? [kickerLine(kicker, isOnPicture)] : []), ...woodType(lines)],
  });

/** A title set line by line to the full measure. */
export const title = (lines: readonly string[], options: HeadingOptions = {}): Part => [
  titleElement(lines, options),
];

interface CopyOptions {
  tone?: Tone;
  /** `lead` for the sentence that opens a page or a part, `text` for the rest. */
  size?: "lead" | "text";
  align?: "left" | "center";
  /** Buttons that belong to the text, set right under it. */
  actions?: readonly Action[];
}

const LEAD: StyleObject = {
  fontSize: "clamp(1.3rem, 1.05rem + 1.15dvw, 2.1rem)",
  fontWeight: 500,
  lineHeight: 1.35,
  maxWidth: "36ch",
};
const TEXT: StyleObject = { maxWidth: "62ch", lineHeight: 1.6 };

/** One paragraph for each string. */
export const copy = (
  paragraphs: readonly string[],
  { tone, size = "text", align = "left", actions = [] }: CopyOptions = {},
): Part => [
  ...paragraphs.map((text, index): Draft => {
    const isLast = index === paragraphs.length - 1;
    const below = isLast ? (actions.length > 0 ? "1rem" : RHYTHM) : "0.25rem";
    return element("text", {
      subtype: "body",
      fullLength: true,
      containerStyle: toned(tone),
      additionalStyle: edgeToEdge({
        padding: `${index === 0 ? "1.5rem" : "0"} ${GUTTER} ${below}`,
        textAlign: align,
      }),
      textStyle: {
        color: "inherit",
        margin: align === "center" ? "0.5em auto" : "0.5em 0",
        ...(size === "lead" ? LEAD : TEXT),
      },
      contentLines: [text],
    });
  }),
  ...invitation(actions, tone),
];

/** A bigger thought, in the display face. It leads into what follows unless it stands `alone`. */
export const statement = (
  text: string,
  {
    tone,
    as = "h2",
    align = "left",
    alone = false,
  }: { tone?: Tone; as?: HeadingLevel; align?: "left" | "center"; alone?: boolean } = {},
): Part => [
  element("text", {
    subtype: as,
    fullLength: true,
    containerStyle: toned(tone),
    additionalStyle: edgeToEdge({
      padding: `${ABOVE} ${GUTTER} ${alone ? RHYTHM : "0"}`,
      textAlign: align,
    }),
    textStyle: {
      ...DISPLAY,
      color: "inherit",
      fontSize: "clamp(2.6rem, 1.4rem + 5.4dvw, 7.5rem)",
      lineHeight: 0.92,
      maxWidth: "22ch",
      ...(align === "center" ? { marginInline: "auto" } : {}),
    },
    contentLines: [text],
  }),
];

// ── The top of a page, and other full screens ───────────────────────────────────────────────

interface ScreenOptions {
  as?: HeadingLevel;
  lines: readonly string[];
  kicker?: string;
  picture: UprightName;
  actions?: readonly Action[];
  measureDesktop?: string;
  tone?: Tone;
  /** Which part of the picture stays in view on a desktop, as an `object-position`. */
  keep?: string;
  /** How far up the picture is thinned out, for a title that needs the page's colour behind it. */
  fadeTo?: string;
}

/** The picture thins out towards its foot, where the page takes over. */
const fade = (from: string): StyleObject => ({
  maskImage: `linear-gradient(to top, transparent 0, rgb(0 0 0 / 0.35) 22%, #000 ${from})`,
});

/** The title over the picture, which dissolves into the page's colour underneath it. */
export const over = ({
  as = "h1",
  lines,
  kicker,
  picture: name,
  actions,
  measureDesktop = "56dvw",
  tone,
  keep = "center",
  fadeTo = "60%",
}: ScreenOptions): Part => {
  const height = `min(${SCREEN}, 62dvw)`;
  const tallHeight = `min(${SCREEN}, 165dvw)`;
  return [
    element("imageWithButtons", {
      ...twoCrops(name),
      forceLoad: as === "h1",
      fullLength: true,
      containerStyle: toned(tone),
      additionalStyle: { ...FILL, ...fade(fadeTo), height: tallHeight },
      additionalStyleDesktop: { ...FILL, ...fade(fadeTo), height, objectPosition: keep },
      ...buttons(
        actions,
        { left: GUTTER, right: GUTTER, bottom: "1.5rem" },
        { left: GUTTER, right: GUTTER, bottom: "2.5rem" },
      ),
    }),
    titleElement(
      lines,
      {
        as,
        ...(kicker ? { kicker, isOnPicture: true } : {}),
        measureDesktop: fitted(lines, measureDesktop, `${height} - 13rem`),
        spacing: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          marginTop: `calc(-1 * ${tallHeight})`,
          minHeight: tallHeight,
          padding: `0 ${GUTTER} ${(actions?.length ?? 0) > 1 ? "9.5rem" : "6rem"}`,
        },
        spacingDesktop: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          marginTop: `calc(-1 * ${height})`,
          minHeight: height,
          padding: `0 ${GUTTER} ${actions?.length ? "7.5rem" : "3rem"}`,
        },
      },
      // Lets a click reach the buttons, which are drawn under this block.
      { pointerEvents: "none", color: tone?.ink ?? "var(--ink)" },
    ),
  ];
};

interface SplitOptions extends ScreenOptions {
  intro: string;
}

/** The title on a flat colour beside the picture; one above the other on a phone. */
export const split = ({
  as = "h1",
  lines,
  kicker,
  intro,
  picture: name,
  actions,
  keep = "center",
}: SplitOptions): Part => {
  const height = `clamp(34rem, ${SCREEN}, max(60dvw, 42rem))`;
  // Room for the longest introduction and two rows of buttons in a narrow window.
  const words = `max(0.4 * ${height}, 20rem)`;
  return [
    element("imageWithButtons", {
      ...twoCrops(name),
      forceLoad: as === "h1",
      fullLength: true,
      containerStyle: toned(),
      additionalStyle: { ...FILL, aspectRatio: "4 / 5" },
      additionalStyleDesktop: {
        ...FILL,
        width: "54dvw",
        height,
        margin: "0 0 0 46dvw",
        objectPosition: keep,
      },
      ...buttons(
        actions,
        { left: GUTTER, right: GUTTER, bottom: "1.25rem" },
        { left: GUTTER, right: "56dvw", bottom: "clamp(1.5rem, 3dvw, 3rem)" },
      ),
    }),
    titleElement(
      lines,
      {
        as,
        ...(kicker ? { kicker } : {}),
        measureDesktop: fitted(
          lines,
          `46dvw - ${GUTTER} - clamp(1.5rem, 4dvw, 4rem)`,
          `${height} - ${words} - 6rem`,
        ),
        spacing: { padding: `2.25rem ${GUTTER} 0` },
        spacingDesktop: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          width: "46dvw",
          // Two blocks stand on the space the picture takes. A block pulled up by its own height
          // leaves nothing behind it, so each is pulled up by exactly the part it covers.
          marginTop: `calc(-1 * ${height})`,
          height: `calc(${height} - ${words})`,
          padding: `2rem 0 0 ${GUTTER}`,
        },
      },
      { pointerEvents: "none", color: "var(--ink)" },
    ),
    element("text", {
      subtype: "body",
      fullLength: true,
      containerStyle: { pointerEvents: "none", color: "var(--ink)" },
      additionalStyle: edgeToEdge({ padding: `1.25rem ${GUTTER} ${RHYTHM}` }),
      additionalStyleDesktop: edgeToEdge({
        width: "46dvw",
        marginTop: `calc(-1 * ${words})`,
        minHeight: words,
        padding: `1.25rem clamp(1.5rem, 4dvw, 4rem) 6.5rem ${GUTTER}`,
      }),
      textStyle: {
        ...LEAD,
        color: "inherit",
        fontSize: "clamp(1.15rem, 0.85rem + 0.75dvw, 1.6rem)",
        margin: 0,
        pointerEvents: "auto",
      },
      contentLines: [intro],
    }),
  ];
};

/** A title across the whole page, then the picture. */
export const stacked = ({
  as = "h1",
  lines,
  kicker,
  picture: name,
  actions,
  measureDesktop,
  tone,
  place = "top",
}: ScreenOptions & Pick<BandOptions, "place">): Part => [
  titleElement(lines, {
    as,
    ...(kicker ? { kicker } : {}),
    ...(tone ? { tone } : {}),
    ...(measureDesktop ? { measureDesktop } : {}),
    spacing: { padding: `2rem ${GUTTER} 1.5rem` },
    spacingDesktop: { padding: `clamp(1.5rem, 3dvw, 3rem) ${GUTTER} clamp(1rem, 2dvw, 2rem)` },
  }),
  band(name, { actions, tone, eager: as === "h1", place }),
];

// ── Pictures across the page ────────────────────────────────────────────────────────────────

interface BandOptions {
  actions?: readonly Action[] | undefined;
  tone?: Tone | undefined;
  eager?: boolean;
  /** Where the buttons go: wherever the picture has nobody's face. */
  place?: "top" | "bottom";
  /** The shape of the strip on a desktop, for a picture that would be too tall whole. */
  ratioDesktop?: string;
}

function band(name: UprightName, options: BandOptions = {}): Draft {
  const { actions, tone, eager = false, place = "bottom", ratioDesktop } = options;
  const where = { left: GUTTER, right: GUTTER, [place]: "clamp(1.25rem, 3dvw, 2.5rem)" };
  return element("imageWithButtons", {
    ...twoCrops(name),
    ...(ratioDesktop ? { knownAspectRatio: { default: "4 / 5", desktop: ratioDesktop } } : {}),
    forceLoad: eager,
    fullLength: true,
    containerStyle: toned(tone),
    additionalStyle: FILL,
    additionalStyleDesktop: { ...FILL, maxHeight: SCREEN },
    ...buttons(actions, where),
  });
}

/** One picture from edge to edge. */
export const wide = (name: UprightName, options: BandOptions = {}): Part => [band(name, options)];

/** One picture from edge to edge, never cropped: the only way a no-derivatives still may be shown. */
export const whole = (
  name: PictureName,
  { actions, tone }: Pick<BandOptions, "actions" | "tone"> = {},
): Part => [
  element("imageWithButtons", {
    ...picture(name),
    fullLength: true,
    containerStyle: toned(tone),
    additionalStyle: { width: "100%" },
    ...buttons(actions, { left: GUTTER, right: GUTTER, bottom: "clamp(0.75rem, 3dvw, 2.5rem)" }),
  }),
];

/** A few stills together, whole, in as many columns as fit. */
export const gallery = (names: readonly PictureName[], tone?: Tone): Part => [
  element("imageGallery", {
    fullLength: true,
    additionalStyle: {
      ...toned(tone),
      boxSizing: "border-box",
      padding: `${ABOVE} ${GUTTER} ${RHYTHM}`,
      gap: "1.5rem",
      alignItems: "center",
    },
    items: names.map((name) => ({ image: still(name), altText: PICTURES[name].alt })),
  }),
];

/** Stills to flick through, one on top of the next, like the cards in a cinema's foyer. */
export const lobbyCards = (names: readonly PictureName[], tone?: Tone): Part => [
  element("cards", {
    fullLength: true,
    aspectRatio: "1.78",
    title: "Drag to turn the pile. Double click to look closer.",
    titleMobile: "Swipe to turn the pile. Double tap to look closer.",
    array: names.map((name) => ({ name: PICTURES[name].alt, source: still(name) })),
    additionalStyle: { ...toned(tone), padding: `${ABOVE} 0 2rem` },
  }),
];

/** The entries of a collection on a wheel; the one in front gets a caption and a button. */
export const wheel = (
  items: readonly { id: CatalogueId; name: string; caption: string; to: string }[],
  { tone }: { tone?: Tone } = {},
): Part => {
  const array: SwiperItem[] = items.map(({ id, name, caption, to }) => ({
    name,
    source: card(id),
    subtitle: caption,
    text: name,
    link: to,
  }));
  const [first] = array;
  return [
    element("coverflow", {
      fullLength: true,
      aspectRatio: "1.78",
      title: "Click a picture to bring it forward",
      titleMobile: "Swipe, or tap a picture",
      array,
      // The renderer turns to the third slide first, so the caption starts there too.
      ...(first ? { defaultData: array[2 % array.length] ?? first } : {}),
      additionalStyle: {
        ...toned(tone),
        "--color-secondary": tone?.ink ?? "var(--ink)",
        "--margin": "0",
        padding: `2.5rem 0 ${RHYTHM}`,
      },
    }),
  ];
};

// ── Films ───────────────────────────────────────────────────────────────────────────────────

/** `2010, 15 min`, from the catalogue. */
export const facts = (id: FilmId): string => {
  const film = FILM_BY_ID[id];
  return film ? `${film.year}, ${formatRuntime(film.runtime)}` : "";
};

/** What a film is about, from the catalogue. */
export const synopsis = (id: FilmId): string => FILM_BY_ID[id]?.synopsis ?? "";

interface RowOptions {
  heading: string;
  /** The line above the heading. Defaults to the film's year and running time. */
  note?: string;
  text: string;
  /** An upright still, or the 16:9 card of a catalogue entry when there is no such still. */
  picture: UprightName;
  actions: readonly Action[];
  tone?: Tone;
  /** Puts the picture on the right, on a desktop. */
  flip?: boolean;
  /** The picture is a title card: shown whole and framed, because its lettering runs to the edges. */
  titleCard?: boolean;
}

/** A picture and its words, side by side on a desktop and stacked on a phone. */
export const row = ({
  heading,
  note,
  text,
  picture: name,
  actions,
  tone,
  flip,
  titleCard = false,
}: RowOptions): Part => {
  const height = "max(33dvw, 33rem)";
  const lower = `max(0.55 * ${height}, 20rem)`;
  const words = (style: StyleObject): StyleObject =>
    edgeToEdge({ width: "44dvw", marginLeft: flip ? 0 : "56dvw", ...style });
  const inset = `clamp(1.5rem, 4dvw, 4.5rem)`;
  const sides = flip ? `${inset} 0 ${GUTTER}` : `${GUTTER} 0 ${inset}`;
  const [right, , left] = sides.split(/ (?![^(]*\))/u);
  const colour: StyleObject = { color: tone?.ink ?? "var(--ink)", pointerEvents: "none" };
  // Under the words, so the picture is left alone. On a phone those come after the picture, out of
  // reach of anything placed on it, and the buttons become a part of their own.
  const overlay = overlaid(
    actions,
    { left: flip ? left : `calc(56dvw + ${left})`, right, bottom: "2.5rem" },
    undefined,
    tone,
  );

  return [
    element("imageWithButtons", {
      source: still(name),
      altText: PICTURES[name].alt,
      knownAspectRatio: { default: titleCard ? shape(name) : "16 / 10" },
      fullLength: true,
      containerStyle: toned(tone),
      additionalStyle: titleCard ? { width: FULL_MEASURE, margin: `1.75rem ${GUTTER} 0` } : FILL,
      additionalStyleDesktop: {
        ...FILL,
        ...(titleCard ? { boxSizing: "border-box", objectFit: "contain", padding: GUTTER } : {}),
        width: "56dvw",
        height,
        margin: flip ? "0 0 0 44dvw" : "0 44dvw 0 0",
      },
      buttons: { ...overlay, mobileButtons: [] },
    }),
    element("text", {
      subtype: "h2",
      fullLength: true,
      containerStyle: { ...toned(tone), ...colour, background: "none" },
      additionalStyle: edgeToEdge({
        ...toned(tone),
        padding: `1.75rem ${GUTTER} 0`,
      }),
      additionalStyleDesktop: words({
        marginTop: `calc(-1 * ${height})`,
        height: `calc(${height} - ${lower})`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: `1.5rem ${right} 0 ${left}`,
      }),
      textStyle: {
        ...DISPLAY,
        color: "inherit",
        fontSize: "clamp(2.6rem, 1.5rem + 3.6dvw, 5.6rem)",
        lineHeight: 0.9,
        pointerEvents: "auto",
      },
      contentLines: [...(note ? [kickerLine(note)] : []), heading],
    }),
    element("text", {
      subtype: "body",
      fullLength: true,
      containerStyle: { ...toned(tone), ...colour, background: "none" },
      additionalStyle: edgeToEdge({
        ...toned(tone),
        padding: `0.75rem ${GUTTER} 1rem`,
      }),
      additionalStyleDesktop: words({
        marginTop: `calc(-1 * ${lower})`,
        minHeight: lower,
        padding: `1rem ${right} 6.5rem ${left}`,
      }),
      textStyle: { ...TEXT, maxWidth: "46ch", color: "inherit", margin: 0, pointerEvents: "auto" },
      contentLines: [text],
    }),
    ...invitation(actions, tone).map((drawn) => Object.assign(drawn, { onlyMobile: true })),
  ];
};

/** A film as a row: its year, its running time and its synopsis come from the catalogue. */
export const filmRow = (
  id: FilmId,
  {
    picture: name,
    about,
    text,
    heading,
    note,
    atTheSource = false,
    ...options
  }: Omit<RowOptions, "heading" | "text" | "actions"> & {
    heading?: string;
    text?: string;
    /** The page about this film, when it has one of its own. */
    about?: string;
    /** Sends people to the makers' own page, for a film the portal does not play. */
    atTheSource?: boolean;
  },
): Part => {
  const film = FILM_BY_ID[id];
  if (!film) throw new Error(`No film called "${id}".`);
  return row({
    heading: heading ?? film.title,
    note: note ?? facts(id),
    text: text ?? film.synopsis,
    picture: name,
    actions: [
      film.parts.length > 0 && !atTheSource
        ? { watch: id, label: `Watch ${heading ?? film.title}` }
        : { elsewhere: film.source, label: "See it at Blender Studio" },
      ...(about ? [{ to: about, label: "About the film" }] : []),
    ],
    ...options,
  });
};

const LINK_HEIGHT = "2.8rem";

/** A link in running text, for a page elsewhere. */
const textLink = (
  text: string,
  link: string,
  tone: Tone | undefined,
  wrapperStyle: StyleObject,
  buttonStyle?: StyleObject,
): Draft =>
  element("button", {
    fullLength: true,
    link,
    text,
    openInNewTab: true,
    wrapperStyle: { ...toned(tone), ...ROW, ...wrapperStyle },
    buttonStyle: {
      margin: 0,
      padding: "0.65rem 0",
      pointerEvents: "auto",
      border: "none",
      background: "none",
      color: "inherit",
      fontSize: "1rem",
      fontWeight: 600,
      lineHeight: 1.5,
      textDecoration: "underline",
      textUnderlineOffset: "0.25em",
      ...buttonStyle,
    },
  });

/** The block of small type at the foot of a film poster, set from the film's real credits. */
export const billing = (id: FilmId, tone?: Tone): Part => {
  const film = FILM_BY_ID[id];
  if (!film) throw new Error(`No film called "${id}".`);
  const fontFamily = "var(--font-display)";
  const role: StyleObject = {
    fontFamily,
    fontWeight: 400,
    textTransform: "lowercase",
    opacity: 0.82,
  };
  const name: StyleObject = { fontFamily, fontWeight: 800, textTransform: "uppercase" };
  return [
    element("text", {
      subtype: "body",
      fullLength: true,
      containerStyle: toned(tone),
      additionalStyle: edgeToEdge({ padding: `${ABOVE} ${GUTTER} 1rem`, textAlign: "center" }),
      textStyle: {
        "--text-font-family": "var(--font-display)",
        color: "inherit",
        fontSize: "clamp(1.45rem, 1.1rem + 1.35dvw, 2.6rem)",
        lineHeight: 1.12,
        letterSpacing: "0.01em",
        maxWidth: "44ch",
        margin: "0 auto",
        textWrap: "balance",
      },
      contentLines: [
        [{ text: film.title, style: { ...name, display: "block", marginBottom: "0.35em" } }],
        film.credits.flatMap(({ role: does, names }, index) => [
          { text: `${does} `, style: role },
          { text: `${names}${index === film.credits.length - 1 ? "" : "   "}`, style: name },
        ]),
      ],
    }),
    element("text", {
      subtype: "body",
      fullLength: true,
      containerStyle: toned(tone),
      additionalStyle: edgeToEdge({ padding: `0 ${GUTTER} 0.25rem`, textAlign: "center" }),
      textStyle: {
        color: "inherit",
        fontSize: "1rem",
        lineHeight: 1.5,
        maxWidth: "56ch",
        margin: "0.75rem auto 0",
      },
      contentLines: [
        `${film.attribution}. Shared under ${film.licence.name}.`,
        ...(film.advisory ? [film.advisory] : []),
      ],
    }),
    // A pair on one line, which meets in the middle of the page.
    textLink("Read the licence", film.licence.url, tone, {
      ...beside(LINK_HEIGHT),
      padding: `0 calc(50dvw + 0.75rem) 0 ${GUTTER}`,
      textAlign: "right",
    }),
    textLink(
      "See the original page",
      film.source,
      tone,
      { padding: `0 ${GUTTER} ${RHYTHM}` },
      { marginLeft: `calc(50dvw + 0.75rem - ${GUTTER})` },
    ),
  ];
};

/** The film itself, or its trailer, on the page: a poster until somebody presses play. */
export const screen = (
  vimeo: string,
  { poster: name, label, tone }: { poster: UprightName; label: string; tone?: Tone },
): Part => [
  element("video", {
    source: vimeo,
    autoplay: false,
    controls: true,
    loop: false,
    fullLength: true,
    buttonText: label,
    overlayImage: { imageSrc: still(name), desktopImageSrc: still(name) },
    additionalStyle: { ...toned(tone), aspectRatio: "16 / 9" },
    additionalButtonStyle: {
      ...PRIMARY,
      top: "auto",
      left: GUTTER,
      bottom: "clamp(1.25rem, 3dvw, 2.5rem)",
      transform: "none",
      width: "auto",
      maxWidth: "80%",
      whiteSpace: "nowrap",
    },
  }),
];

/** A film running silently behind its buttons. A still takes its place when motion is unwelcome. */
export const living = (
  vimeo: string,
  { still: name, actions }: { still: UprightName; actions?: readonly Action[] },
): Part => {
  const where = { left: GUTTER, right: GUTTER, bottom: "clamp(0.75rem, 3dvw, 2.5rem)" };
  return [
    element("videoV2", {
      source: vimeo,
      fullLength: true,
      muteToggle: true,
      // The still is there before the player is, and stays if the player never arrives.
      additionalStyle: {
        background: `#000 url("${still(name)}") center / cover`,
        aspectRatio: "16 / 9",
      },
      ...buttons(actions, where),
      standIn: element("imageWithButtons", {
        ...picture(name),
        fullLength: true,
        additionalStyle: FILL,
        ...buttons(actions, where),
      }),
    }),
  ];
};

// ── Lists and moving type ───────────────────────────────────────────────────────────────────

/** Links as large as a poster: what else there is to see from here. */
export const programme = (
  heading: string,
  entries: readonly { name: string; note?: string; to: string }[],
  tone?: Tone,
): Part => [
  element("text", {
    subtype: "h2",
    fullLength: true,
    containerStyle: toned(tone),
    additionalStyle: edgeToEdge({ padding: `${ABOVE} ${GUTTER} 1rem` }),
    textStyle: {
      color: "inherit",
      fontSize: "clamp(1.1rem, 1rem + 0.5dvw, 1.4rem)",
      fontWeight: 600,
      textTransform: "none",
    },
    contentLines: [heading],
  }),
  ...entries.flatMap(({ name, note, to }, index): Draft[] => [
    element("button", {
      fullLength: true,
      link: to,
      text: name,
      wrapperStyle: {
        ...toned(tone),
        boxSizing: "border-box",
        width: "100dvw",
        display: "block",
        padding: `0 ${GUTTER} ${index === entries.length - 1 && !note ? RHYTHM : "0"}`,
        textAlign: "left",
      },
      buttonStyle: {
        margin: 0,
        padding: "0.12em 0 0.06em",
        border: "none",
        color: "inherit",
        fontFamily: "var(--font-display)",
        fontSize: `min(clamp(2.7rem, 1.6rem + 5dvw, 7rem), calc(${FULL_MEASURE} / ${lineWidth(name).toFixed(2)}))`,
        fontWeight: 900,
        lineHeight: 0.92,
        textAlign: "left",
        textTransform: "uppercase",
        transformOrigin: "left center",
      },
    }),
    ...(note
      ? [
          element("text", {
            subtype: "body",
            fullLength: true,
            containerStyle: toned(tone),
            additionalStyle: edgeToEdge({
              padding: `0 ${GUTTER} ${index === entries.length - 1 ? RHYTHM : "1rem"}`,
            }),
            textStyle: { color: "inherit", margin: 0, lineHeight: 1.3 },
            contentLines: [note],
          }),
        ]
      : []),
  ]),
];

/** One line of type that runs on. */
export const ticker = (
  items: readonly string[],
  { tone, size = "clamp(2rem, 1.2rem + 4dvw, 5rem)" }: { tone?: Tone; size?: string } = {},
): Part => [
  element("marquee", {
    fullLength: true,
    items: items.flatMap((text) => [
      { text, style: { fontWeight: 900, textTransform: "uppercase", lineHeight: 1 } },
      { text: "●", style: { fontSize: "0.4em", margin: "0 0.9em", alignSelf: "center" } },
    ]),
    margin: "0.35em",
    overrideFont: "var(--font-display)",
    additionalStyle: {
      backgroundColor: tone?.ground ?? "var(--accent)",
      color: tone?.ink ?? "var(--accent-ink)",
      fontSize: size,
    },
  }),
];

const BUTTON_HEIGHT = "2.94rem";
const PAIR_WIDTH = "18rem";

/**
 * Buttons on their own, where no picture carries them. Each is an element of the document with a row
 * to itself. On a desktop a pair shares one line, at a width that is known, so the second can start
 * where the first ends.
 */
export function invitation(actions: readonly Action[], tone?: Tone): Part {
  const isPair = actions.length === 2;
  return actions.map((action, index): Draft => {
    const isFirst = index === 0;
    const below = index === actions.length - 1 ? RHYTHM : "0";
    const buttonStyle: StyleObject = { ...inTone(tone, isFirst), pointerEvents: "auto" };
    const line: StyleObject = { ...toned(tone), ...ROW, padding: `0.5rem ${GUTTER} ${below}` };
    return element("button", {
      fullLength: true,
      ...what(action),
      buttonStyle,
      wrapperStyle: line,
      ...(isPair
        ? {
            buttonStyleDesktop: {
              ...buttonStyle,
              minWidth: PAIR_WIDTH,
              ...(isFirst ? {} : { marginLeft: `calc(${PAIR_WIDTH} + 0.75rem)` }),
            },
            wrapperStyleDesktop: isFirst
              ? { ...line, ...beside(`(${BUTTON_HEIGHT} + 0.5rem)`) }
              : line,
          }
        : {}),
    });
  });
}

// ── The page ────────────────────────────────────────────────────────────────────────────────

interface PageSource {
  slug: string;
  name: string;
  /** One sentence for search results and link previews. */
  description: string;
  /** The still a shared link shows. */
  banner: PictureName;
  palette: Palette;
  parts: readonly Part[];
}

const groundOf = ({ containerStyle, wrapperStyle, additionalStyle }: Styled): unknown =>
  (containerStyle ?? wrapperStyle ?? additionalStyle)?.["background"];
const endsInAir = ({ wrapperStyle, additionalStyle }: Styled): boolean =>
  String((wrapperStyle ?? additionalStyle)?.["padding"]).endsWith(RHYTHM);

interface Styled {
  containerStyle?: StyleObject;
  wrapperStyle?: StyleObject;
  additionalStyle?: StyleObject;
  additionalStyleDesktop?: StyleObject;
}

/** Between two parts of one colour there is one space, not the end of one plus the start of the next. */
const closeGaps = (parts: readonly Part[]): Part[] =>
  parts.map((elements, index) => {
    const above: Styled | undefined = parts[index - 1]?.at(-1);
    const [first, ...rest] = elements;
    if (!above || !first || !endsInAir(above) || groundOf(above) !== groundOf(first))
      return elements;
    const styled: Styled = first;
    return [
      Object.assign({}, first, {
        additionalStyle: { ...styled.additionalStyle, "--above": "0px" },
        // What ends in air on a phone alone leaves no space to share on a desktop.
        ...("onlyMobile" in above
          ? { additionalStyleDesktop: styled.additionalStyleDesktop ?? styled.additionalStyle }
          : {}),
      }),
      ...rest,
    ];
  });

const place = (parts: readonly (readonly WithoutPosition<LandingPageElement>[])[]) =>
  parts.flatMap((elements, section) =>
    elements.map((drawn, part): LandingPageElement => ({
      ...drawn,
      section: `part-${section + 1}`,
      partNumber: part + 1,
    })),
  );

/**
 * The last line of every page. The licences ask for credit wherever the films are shown, and most
 * pages show several while their billing names one, so each ends with the way to all of them.
 */
const credits = (): Part => [
  element("button", {
    fullLength: true,
    link: "/about",
    text: "Films and pictures are shared under Creative Commons. See all credits and licences",
    wrapperStyle: { ...toned(), ...ROW, padding: `0 ${GUTTER} 1.5rem` },
    buttonStyle: {
      margin: 0,
      padding: "0.65rem 0",
      pointerEvents: "auto",
      border: "none",
      background: "none",
      color: "inherit",
      fontSize: "1rem",
      fontWeight: 500,
      lineHeight: 1.4,
      textAlign: "left",
      textDecoration: "underline",
      textUnderlineOffset: "0.25em",
    },
  }),
];

/** Puts the parts in order and hands the renderer a finished document. */
export const page = ({
  slug,
  name,
  description,
  banner,
  palette,
  parts,
}: PageSource): LandingPageData => {
  const styling: StyleObject = {
    "--ground": palette.ground,
    "--ink": palette.ink,
    "--accent": palette.accent,
    "--accent-ink": palette.accentInk,
    "--background-color": palette.ground,
    "--color-text": palette.ink,
    "--color-text-secondary": palette.ink,
    "--color-secondary": palette.ground,
    "--focus-ring": palette.ink,
  };
  const spaced = closeGaps([...parts, credits()]);
  const moving = spaced.map((elements) => elements.map(({ standIn: _, ...drawn }) => drawn));
  const quiet = spaced.map((elements) => elements.map(({ standIn, ...drawn }) => standIn ?? drawn));
  const hasMotion = parts.some((elements) => elements.some(({ standIn }) => standIn));
  return {
    _id: slug,
    programName: name,
    description,
    bannerImg: still(banner),
    desktopCompatible: true,
    // The pages end on their own colour, so there is nothing to fade into.
    noGradient: true,
    pageStyling: styling,
    structure: place(moving),
    ...(hasMotion ? { quietStructure: place(quiet) } : {}),
  };
};
