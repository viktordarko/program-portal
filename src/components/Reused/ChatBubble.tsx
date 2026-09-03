import { MessageBubbleIcon } from "@/utilities/icons";

import styles from "./ChatBubble.module.css";

const ChatBubble = () => {
  return (
    <a
      className={styles.wrapper}
      href="https://m.me/example"
      rel="noreferrer"
      target="_blank"
      aria-label="Chat with us on Messenger"
    >
      <MessageBubbleIcon className={styles.icon} />
    </a>
  );
};

export default ChatBubble;
