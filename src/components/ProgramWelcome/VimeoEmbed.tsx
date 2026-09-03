import useVimeoPlayer from "@/hooks/useVimeoPlayer";

import styles from "./VimeoEmbed.module.css";

interface VimeoEmbedProps {
  programAnimation: string;
}

/** Silent background animation - the hook's defaults already cover the rest. */
const defaultOptions = { initialVolume: 0 };

const VimeoEmbed = ({ programAnimation }: VimeoEmbedProps) => {
  const { playerRef } = useVimeoPlayer({
    videoUrl: programAnimation,
    options: defaultOptions,
  });

  return (
    <div className={styles.wrapper}>
      <div ref={playerRef} className={styles.baseVideo} />
    </div>
  );
};

export default VimeoEmbed;
