import { HashLink } from "react-router-hash-link";

import { site } from "@/config/site";
import { ContactPageInfo } from "@/interfaces";
import { cssVars } from "@/utilities/cssVars";
import { CONTACT_INFORMATION } from "@/utilities/data";
import { pressable } from "@/utilities/pressable";

import styles from "./index.module.css";

const sendEmail = (contactInfo: string) => {
  const body = encodeURIComponent(`Hi ${site.author},\n\nI have a question about ${site.name}...`);
  const mailToLink = `mailto:${contactInfo}?subject=[email from website]&body=${body}`;
  // Create a hidden <a> element
  const link = document.createElement("a");
  link.href = mailToLink;
  link.style.display = "none"; // Hide the element

  // Append the <a> element to the DOM, click it and remove it
  document.body.append(link);
  link.click();
  link.remove();
};

const handleHashLinkClick = () => {
  // Find the social media div by its ID
  const socialMediaDiv = document.querySelector("#social-media");
  if (socialMediaDiv) {
    socialMediaDiv.classList.add("scaledUp"); // Add the class
    setTimeout(() => {
      socialMediaDiv.classList.remove("scaledUp"); // Remove the class after 5 seconds
    }, 5000);
  }
};

const Contact = () => {
  const handleClick = (contact: ContactPageInfo) => {
    switch (contact.id) {
      case "email":
        sendEmail(contact.contactInfo);
        break;
      default:
        window.open(contact.contactInfo, "_blank", "noopener");
    }
  };

  return (
    <section className={styles.container}>
      <h2>Reach me through these links:</h2>
      <div className={styles.contactDiv}>
        {CONTACT_INFORMATION.map((contact) => (
          <div
            key={contact.id}
            onClick={() => handleClick(contact)}
            {...pressable(() => handleClick(contact), { label: contact.label })}
            className={styles.contactCardDiv}
            style={cssVars({
              "--color": contact.color,
              "--thickness": contact.thickness,
            })}
          >
            <div>
              <contact.icon />
            </div>
            <p>{contact.label}</p>
          </div>
        ))}
      </div>
      <h4>
        More links live in the footer, down{" "}
        <HashLink className={styles.bold} smooth to="#social-media" onClick={handleHashLinkClick}>
          here!
        </HashLink>
      </h4>
    </section>
  );
};

export default Contact;
