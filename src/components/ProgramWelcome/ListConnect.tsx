import { toast } from "react-toastify";

import { site } from "@/config/site";
import { BufferPageProgramInfo, Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import styles from "./ListConnect.module.css";

const ClickableText = ({
  link,
  children,
  onClick,
}: {
  link: string;
  children: React.ReactNode;
  onClick: (link: string) => void;
}) => (
  <span
    className={styles.clickableText}
    onClick={() => onClick(link)}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        onClick(link);
      }
    }}
    role="button"
    tabIndex={0}
  >
    {children}
  </span>
);

const handleLinkClick = (link: string) => {
  if (link.startsWith("mailto:")) {
    // Use window.location.assign instead of .href to avoid immutability error
    window.location.assign(link);
  } else if (link.startsWith("copy:")) {
    const textToCopy = link.slice(5);
    // Only claim success once the write actually resolves - clipboard access is
    // denied outside secure contexts and when the user withholds permission.
    navigator.clipboard.writeText(textToCopy).then(
      () => toast.success("Handle copied to clipboard!"),
      () => toast.error("Could not copy to clipboard."),
    );
  } else {
    window.open(link, "_blank", "noopener");
  }
};

const ListConnect = ({ program }: { program: Program & BufferPageProgramInfo }) => {
  return (
    <ol className={styles.list} type="i">
      {program.facebookGroupLink && (
        <li className={styles.listItemRow}>
          Join the Facebook Group
          <Button className={styles.button} theme="ghost" link={program.facebookGroupLink}>
            Join Now
          </Button>
        </li>
      )}
      <li>
        Reach the team
        <p>
          {" "}
          If you have any questions or need support, send an email to{" "}
          <ClickableText link={`mailto:${site.contactEmail}`} onClick={handleLinkClick}>
            {site.contactEmail}
          </ClickableText>
          .
        </p>
      </li>
      <li>
        Stay in touch
        <p>
          Share the {program.imInImgSrc ? "I'm in" : ""} graphic. You can tag{" "}
          <ClickableText link={`copy:${site.social.handle}`} onClick={handleLinkClick}>
            {site.social.handle}
          </ClickableText>{" "}
          or simply follow along and stay connected!
        </p>
      </li>
    </ol>
  );
};

export default ListConnect;
