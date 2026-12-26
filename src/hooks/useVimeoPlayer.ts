import Player, { VimeoEmbedParameters } from "@vimeo/player";
import { useCallback, useEffect, useMemo, useRef } from "react";

interface UseVimeoPlayerOptions {
  videoUrl: string;
  /** What a screen reader calls the player. A frame without a name is announced by its address. */
  title: string;
  options?: {
    /** Applied once the player is ready, which is how sound-on autoplay is attempted. */
    initialVolume?: number;
    playerConfig?: Partial<VimeoEmbedParameters>;
  };
  onProgress?: (data: { playedSeconds: number }) => void;
  onEnded?: () => void;
}

/** Muted, chrome-less, looping background video. Callers override what they need. */
const DEFAULT_CONFIG: Partial<VimeoEmbedParameters> = {
  autoplay: true,
  background: true,
  muted: true,
  loop: true,
  controls: false,
  title: false,
  byline: false,
  portrait: false,
  quality: "1080p",
  // No Vimeo cookies or analytics on our visitors.
  dnt: true,
};

/**
 * Accepts a share link, an embed URL, or a bare numeric id. `null` if it is none of those.
 *
 * An unlisted video also has a privacy hash, `vimeo.com/ID/HASH` or `?h=HASH`, without which the
 * player refuses it.
 */
export const parseVimeoUrl = (input: string): { id: string; hash: string | null } | null => {
  const text = input.trim();
  if (/^[1-9]\d*$/u.test(text)) return { id: text, hash: null };

  const url = URL.parse(text.includes("://") ? text : `https://${text}`);
  if (!url || !/(?:^|\.)vimeo\.com$/u.test(url.hostname)) return null;

  const segments = url.pathname.split("/").filter(Boolean);
  const index = segments.findIndex((segment) => /^\d+$/u.test(segment));
  const id = segments[index];
  if (!id) return null;

  const next = segments[index + 1];
  const pathHash = next && /^[\da-f]{6,}$/iu.test(next) ? next : null;
  return { id, hash: url.searchParams.get("h") ?? pathHash };
};

/**
 * Turns the SDK's embed options into query parameters.
 *
 * The SDK only applies these when it builds the embed itself. Attaching to an
 * existing iframe means the URL has to carry them.
 */
const buildEmbedUrl = (videoUrl: string, config: Partial<VimeoEmbedParameters>): string | null => {
  const video = parseVimeoUrl(videoUrl);
  if (!video) return null;

  const params = new URLSearchParams(video.hash ? { h: video.hash } : {});
  for (const [key, value] of Object.entries(config)) {
    if (typeof value === "boolean") params.set(key, value ? "1" : "0");
    else if (typeof value === "string") params.set(key, value);
    else if (typeof value === "number") params.set(key, value.toString());
  }
  return `https://player.vimeo.com/video/${video.id}?${params.toString()}`;
};

/**
 * Mounts a Vimeo player into the returned ref and exposes seeking.
 *
 * Attaches to an iframe this hook creates, rather than handing the SDK an empty
 * `<div>` to fill. The other form makes the SDK fetch embed markup from Vimeo's
 * oEmbed endpoint before anything can render — a round-trip that an ad blocker
 * or a Vimeo hiccup can fail, leaving a perfectly good video showing nothing.
 * That failure mode is why this hook used to carry retry/backoff machinery;
 * attaching to an iframe is synchronous and cannot fail, so none of it is needed.
 *
 * The iframe is created imperatively because `destroy()` removes it from the
 * DOM: React must not own a node something else deletes.
 */
const useVimeoPlayer = ({
  videoUrl,
  title,
  options = {},
  onProgress,
  onEnded,
}: UseVimeoPlayerOptions) => {
  const playerRef = useRef<HTMLDivElement | null>(null);
  const playerInstanceRef = useRef<Player | null>(null);

  const { initialVolume = 0, playerConfig } = options;

  // A string, so a caller re-rendering with an equivalent inline config object
  // produces the same value and does not rebuild a playing video.
  const embedUrl = useMemo(
    () => buildEmbedUrl(videoUrl, { ...DEFAULT_CONFIG, ...playerConfig }),
    [videoUrl, playerConfig],
  );

  // Callbacks and volume are read through a ref so new closures never reach the
  // effect's dependencies — rebuilding the player mid-playback would reset the
  // position. Written in an effect, never during render.
  const latestRef = useRef({ onProgress, onEnded, initialVolume, title });
  useEffect(() => {
    latestRef.current = { onProgress, onEnded, initialVolume, title };
  });

  useEffect(() => {
    const mount = playerRef.current;
    // oxlint-disable-next-line unicorn/no-useless-undefined -- explicit for consistent-return
    if (!mount || !embedUrl) return undefined;

    const iframe = document.createElement("iframe");
    iframe.src = embedUrl;
    iframe.title = latestRef.current.title;
    // `encrypted-media` is what Vimeo's own embed code asks for: it now serves protected
    // streams, and without the permission the browser refuses the key exchange.
    iframe.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.border = "0";
    mount.replaceChildren(iframe);

    const player = new Player(iframe);
    playerInstanceRef.current = player;

    const handleTimeUpdate = ({ seconds }: { seconds: number }) => {
      latestRef.current.onProgress?.({ playedSeconds: seconds });
    };
    const handleEnded = () => {
      latestRef.current.onEnded?.();
    };

    player.on("timeupdate", handleTimeUpdate);
    player.on("ended", handleEnded);

    // Browsers block unmuted autoplay unless the user has engaged with the site,
    // so this is an attempt, not a guarantee. A rejection is not worth surfacing.
    player
      .ready()
      .then(() => player.setVolume(latestRef.current.initialVolume))
      .catch(() => {});

    return () => {
      playerInstanceRef.current = null;
      player.off("timeupdate", handleTimeUpdate);
      player.off("ended", handleEnded);
      // destroy() removes the iframe and the window "message" listener the
      // constructor added - skipping it leaks a live listener per player.
      player.destroy().catch(() => {});
      // destroy() can leave the wrapper behind, so the mount node is emptied
      // here too: a remount must never find two players.
      mount.replaceChildren();
    };
  }, [embedUrl]);

  /** Seek. Rejects when out of range, which is not worth surfacing to a member. */
  const setTimeTo = useCallback((seconds: number) => {
    if (!Number.isFinite(seconds)) return;
    playerInstanceRef.current?.setCurrentTime(seconds).catch(() => {});
  }, []);

  return { playerRef, setTimeTo };
};

export default useVimeoPlayer;
