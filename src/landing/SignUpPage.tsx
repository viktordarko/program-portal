import { useQuery } from "@tanstack/react-query";
import { clsx } from "clsx";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import Loader from "@/components/Reused/Loader";
import { cssVars } from "@/utilities/cssVars";

import { loadSignUpData } from "./data";
import ProgramMeta from "./ProgramMeta";
import styles from "./styles/SignUpPage.module.css";
import type { SignUpPageData, SignUpSubmissionData } from "./types";
import MainForm from "./ui/MainForm";
import Success from "./ui/Success";

const SignUpPage = () => {
  const [searchParams] = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const id = searchParams.get("id");

  const { data, isLoading } = useQuery<SignUpPageData>({
    queryKey: ["signUpData", id],
    queryFn: () => loadSignUpData(id),
    staleTime: Infinity,
  });

  const onSuccessfulSubmit = (values: SignUpSubmissionData) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSubmitted(true);
    // Remembered so returning to the form with the same address shows the confirmation again
    // instead of signing the person up twice.
    sessionStorage.setItem("submittedEmail", values.email);
  };

  if (isLoading || !data) return <Loader />;

  const { images, successParagraphs, backgroundColor, themeVariant } = data;
  const desktop = submitted
    ? (images.backgroundImage?.submittedDesktop ?? images.backgroundImage?.desktop)
    : images.backgroundImage?.desktop;
  const mobile = submitted
    ? (images.backgroundImage?.submittedMobile ?? images.backgroundImage?.mobile)
    : images.backgroundImage?.mobile;

  return (
    <div
      className={clsx(
        styles.backgroundImage,
        images.backgroundImage?.filterOnSubmit && submitted && styles.filtered,
      )}
      style={{
        ...cssVars({
          "--backgroundDesktop": desktop ? `url(${desktop})` : undefined,
          "--backgroundMobile": mobile ? `url(${mobile})` : undefined,
        }),
        backgroundColor,
      }}
    >
      <ProgramMeta programName={data.name} programImage={desktop} />
      {submitted ? (
        <Success
          image={images.sharableGraphic ?? images.formImage}
          successParagraphs={successParagraphs}
          themeVariant={themeVariant}
        />
      ) : (
        <MainForm
          callBackFunc={onSuccessfulSubmit}
          image={images.formImage}
          filtered={images.backgroundImage?.filtered}
          signUpData={data}
        />
      )}
    </div>
  );
};

export default SignUpPage;
