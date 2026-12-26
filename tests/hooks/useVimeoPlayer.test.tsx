// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Pins the player's lifecycle contract: one player per video, torn down on
 * unmount, and never rebuilt just because the caller re-rendered.
 *
 * The rebuild case is the one that matters and the one that is invisible in the
 * browser until it bites — a player rebuilt mid-playback drops the member back
 * to 0:00. It stayed latent only because every call site happens to pass a
 * module-level constant; the first caller to inline an options object would
 * have rebuilt the iframe on every render.
 */

const instances: MockPlayer[] = [];

class MockPlayer {
  handlers = new Map<string, (data: unknown) => void>();
  destroyed = false;
  volume: number | null = null;
  currentTime: number | null = null;
  element: unknown;

  constructor(element: unknown, _options?: unknown) {
    this.element = element;
    instances.push(this);
  }
  on(event: string, handler: (data: unknown) => void) {
    this.handlers.set(event, handler);
  }
  off(event: string) {
    this.handlers.delete(event);
  }
  ready() {
    return Promise.resolve();
  }
  destroy() {
    this.destroyed = true;
    return Promise.resolve();
  }
  setVolume(value: number) {
    this.volume = value;
    return Promise.resolve(value);
  }
  setCurrentTime(seconds: number) {
    this.currentTime = seconds;
    return Promise.resolve(seconds);
  }
  getPaused() {
    return Promise.resolve(false);
  }
  play() {
    return Promise.resolve();
  }
  pause() {
    return Promise.resolve();
  }
  emit(event: string, data: unknown) {
    this.handlers.get(event)?.(data);
  }
}

vi.mock("@vimeo/player", () => ({ default: MockPlayer }));

const { default: useVimeoPlayer } = await import("@/hooks/useVimeoPlayer");

const VIDEO = "https://vimeo.com/123456789";
const OTHER_VIDEO = "https://vimeo.com/987654321";

// A module-level constant, as every real call site uses.
const STABLE_OPTIONS = { initialVolume: 1, playerConfig: { muted: false } };

interface HarnessProps {
  videoUrl?: string;
  options?: Parameters<typeof useVimeoPlayer>[0]["options"];
  onProgress?: (data: { playedSeconds: number }) => void;
  onEnded?: () => void;
}

/** A fresh options object each call, as a careless caller would write inline. */
const inlineOptionsHarness = () => (
  <Harness options={{ initialVolume: 1, playerConfig: { muted: false } }} />
);

const Harness = ({ videoUrl = VIDEO, options = STABLE_OPTIONS, ...rest }: HarnessProps) => {
  const { playerRef } = useVimeoPlayer({ videoUrl, title: "A film", options, ...rest });
  return <div ref={playerRef} data-testid="mount" />;
};

/** Lets the hook's mount timeout and any queued microtasks run. */
const settle = async () => {
  await vi.advanceTimersByTimeAsync(200);
};

beforeEach(() => {
  instances.length = 0;
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// the hook's own effect runs first, so the player exists by the time this fires
const Seeker = ({ seconds }: { seconds: number }) => {
  const { playerRef, setTimeTo } = useVimeoPlayer({
    videoUrl: VIDEO,
    title: "A film",
    options: STABLE_OPTIONS,
  });
  useEffect(() => {
    setTimeTo(seconds);
  }, [setTimeTo, seconds]);
  return <div ref={playerRef} />;
};

describe("useVimeoPlayer", () => {
  it("creates exactly one player for a video", async () => {
    render(<Harness />);
    await settle();
    expect(instances).toHaveLength(1);
  });

  it("does not rebuild the player when the caller re-renders with identical props", async () => {
    const { rerender } = render(<Harness />);
    await settle();
    rerender(<Harness />);
    rerender(<Harness />);
    await settle();
    expect(instances, "a re-render must not tear down a playing video").toHaveLength(1);
  });

  it("does not rebuild the player when the caller passes a fresh callback each render", async () => {
    const { rerender } = render(<Harness onProgress={() => {}} />);
    await settle();
    rerender(<Harness onProgress={() => {}} />);
    rerender(<Harness onProgress={() => {}} />);
    await settle();
    expect(
      instances,
      "callbacks are held in a ref precisely so new closures cannot recreate the player",
    ).toHaveLength(1);
  });

  it("does not rebuild the player when the caller inlines a fresh options object", async () => {
    const { rerender } = render(inlineOptionsHarness());
    await settle();
    rerender(inlineOptionsHarness());
    rerender(inlineOptionsHarness());
    await settle();
    expect(
      instances,
      "an inline options object is a new reference every render; it must not rebuild the player",
    ).toHaveLength(1);
  });

  it("builds a new player when the video changes", async () => {
    const { rerender } = render(<Harness videoUrl={VIDEO} />);
    await settle();
    rerender(<Harness videoUrl={OTHER_VIDEO} />);
    await settle();
    expect(instances.length).toBeGreaterThanOrEqual(2);
    expect(instances[0]?.destroyed, "the previous player must be destroyed").toBe(true);
  });

  it("destroys the player on unmount so no message listener is left behind", async () => {
    const { unmount } = render(<Harness />);
    await settle();
    unmount();
    await settle();
    expect(instances[0]?.destroyed).toBe(true);
  });

  it("empties the mount node on unmount so a remount cannot find two players", async () => {
    const { getByTestId, unmount } = render(<Harness />);
    await settle();
    const mount = getByTestId("mount");
    unmount();
    await settle();
    expect(mount.childNodes).toHaveLength(0);
  });

  it("forwards timeupdate to onProgress as playedSeconds", async () => {
    const onProgress = vi.fn();
    render(<Harness onProgress={onProgress} />);
    await settle();
    instances[0]?.emit("timeupdate", { seconds: 42, duration: 100 });
    expect(onProgress).toHaveBeenCalledWith({ playedSeconds: 42 });
  });

  it("forwards the ended event to onEnded", async () => {
    const onEnded = vi.fn();
    render(<Harness onEnded={onEnded} />);
    await settle();
    instances[0]?.emit("ended", {});
    expect(onEnded).toHaveBeenCalledOnce();
  });

  it("applies the requested volume, which is how sound-on autoplay is attempted", async () => {
    render(<Harness options={STABLE_OPTIONS} />);
    await settle();
    expect(instances[0]?.volume).toBe(1);
  });

  it("seeks through setTimeTo once the player exists", async () => {
    render(<Seeker seconds={90} />);
    await settle();
    expect(instances[0]?.currentTime).toBe(90);
  });
});

/** The iframe the hook mounts carries every player parameter in its src. */
const srcFor = async (
  videoUrl: string,
  options?: Parameters<typeof useVimeoPlayer>[0]["options"],
) => {
  const { container } = render(<Harness videoUrl={videoUrl} options={options} />);
  await settle();
  return container.querySelector("iframe")?.getAttribute("src") ?? null;
};

describe("embed URL", () => {
  it.each([
    ["a share link", "https://vimeo.com/123456789"],
    ["a player embed URL", "https://player.vimeo.com/video/123456789"],
    ["an unlisted share link with a hash segment", "https://vimeo.com/123456789/abcdef"],
    ["a bare numeric id", "123456789"],
  ])("resolves %s to the same video", async (_label, input) => {
    expect(await srcFor(input)).toContain("player.vimeo.com/video/123456789");
  });

  it.each([
    "https://vimeo.com/123456789/abcdef12",
    "https://player.vimeo.com/video/123456789?h=abcdef12",
  ])(
    "keeps the privacy hash of %s, without which Vimeo refuses an unlisted video",
    async (input) => {
      expect(await srcFor(input)).toContain("h=abcdef12");
    },
  );

  it("does not read a channel or a look-alike domain as a video", async () => {
    expect(await srcFor("https://vimeo.com/channels/staffpicks")).toBeNull();
    expect(await srcFor("https://notvimeo.com/123456789")).toBeNull();
  });

  it("names the frame after the film", async () => {
    const { container } = render(<Harness videoUrl={VIDEO} />);
    await settle();
    expect(container.querySelector("iframe")?.title).toBe("A film");
  });

  it("mounts nothing for an unparseable video reference", async () => {
    const { container } = render(<Harness videoUrl="not-a-video" />);
    await settle();
    expect(container.querySelector("iframe"), "no iframe for a bad id").toBeNull();
    expect(instances, "and no player either").toHaveLength(0);
  });

  it("defaults to a muted, chrome-less, looping background video", async () => {
    const src = await srcFor(VIDEO, {});
    expect(src).toContain("muted=1");
    expect(src).toContain("background=1");
    expect(src).toContain("loop=1");
    expect(src).toContain("controls=0");
  });

  it("lets a content player override those defaults", async () => {
    const src = await srcFor(VIDEO, {
      playerConfig: { background: false, muted: false, loop: false, controls: true },
    });
    expect(src).toContain("muted=0");
    expect(src).toContain("background=0");
    expect(src).toContain("loop=0");
    expect(src).toContain("controls=1");
  });

  it("grants the iframe the permissions Vimeo's protected streams need", async () => {
    const { container } = render(<Harness videoUrl={VIDEO} />);
    await settle();
    expect(container.querySelector("iframe")?.allow).toContain("encrypted-media");
    expect(container.querySelector("iframe")?.allow).toContain("fullscreen");
  });

  it("always autoplays", async () => {
    expect(await srcFor(VIDEO, {})).toContain("autoplay=1");
  });
});
