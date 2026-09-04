import { clsx } from "clsx";

import { site } from "@/config/site";

import { useSubmitForm } from "../hooks/useSubmitForm";
import generalStyles from "../styles/SignUpPage.module.css";
import type {
  FormFieldConfig,
  ImageAsset,
  SignUpFormValues,
  SignUpPageData,
  SignUpSubmissionData,
} from "../types";
import Form from "./Form";
import styles from "./MainForm.module.css";

interface MainFormProps {
  callBackFunc: (data: SignUpSubmissionData) => void;
  filtered?: boolean;
  image?: ImageAsset;
  signUpData: SignUpPageData;
}

const MainForm = ({ callBackFunc, image, filtered, signUpData }: MainFormProps) => {
  const {
    tagsToApply: tags,
    name,
    buttonText,
    introParagraphs,
    introClasses,
    themeVariant,
  } = signUpData;
  const { submitForm, isPending } = useSubmitForm({ callBackFunc });

  const onSubmit = (data: SignUpFormValues) => {
    // The same address as last time skips the request and goes straight to the confirmation,
    // so a double submit cannot create a second signup.
    if (sessionStorage.getItem("submittedEmail") === data.email) {
      callBackFunc(data);
      return;
    }
    submitForm({ ...data, tags });
  };

  const fields: readonly FormFieldConfig[] = [
    { id: "given_name", label: "First Name", validation: { required: true } },
    { id: "family_name", label: "Last Name", validation: { required: true } },
    {
      id: "email",
      label: "Email",
      validation: {
        pattern: {
          message: "Invalid email address",
          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/iu,
        },
        required: true,
      },
    },
    {
      helperText: `I consent to ${site.legalName} sending me email about ${name}. This is a portfolio demo: the address is kept in this browser and nothing is ever sent.`,
      id: "emailConsent",
      label: "Email consent",
      type: "checkbox",
      validation: { required: "You must consent to receive emails" },
    },
  ];

  const paragraphs = introParagraphs ?? [
    `Leave your details and you will hear about ${name} the next time it opens.`,
    "Nothing here is sent anywhere. The form posts to a mock API running in your browser.",
  ];

  return (
    <div
      className={clsx(
        styles.formWrapper,
        filtered && styles.filtered,
        themeVariant === "light" && styles.lightTheme,
      )}
    >
      <div
        className={clsx(
          introClasses ? "g-flex-column-centered" : generalStyles.borderlessContainer,
        )}
      >
        {paragraphs.map((paragraph) => (
          <p className={clsx(generalStyles.introParagraphs, introClasses)} key={paragraph}>
            {paragraph}
          </p>
        ))}
      </div>
      {image && <img className={styles.image} src={image.url} alt={image.alt} />}
      <Form formFields={fields} onSubmit={onSubmit} themeVariant={themeVariant}>
        <button className={styles.styledButton} name="submit" type="submit" disabled={isPending}>
          {buttonText ?? "SUBSCRIBE"}
        </button>
      </Form>
    </div>
  );
};

export default MainForm;
