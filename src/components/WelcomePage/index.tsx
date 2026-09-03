import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import { useAuth } from "@/context/useAuth";
import { useUserQuery } from "@/context/useUserQuery";
import { cssVars } from "@/utilities/cssVars";
import { selectedProgram } from "@/utilities/programdata";

import NotAuthorized from "../NotAuthorized";
import Loader from "../Reused/Loader";
import AuthorizedUser from "./AuthorizedUser";
import EmailVerificationIntro from "./EmailVerificationIntro";
import styles from "./index.module.css";
import MainFrame from "./MainFrame";

// Lazy on purpose. WelcomePage is the eager index route, and ModalForm is the only thing
// on it that reaches MUI (via Form). Importing it statically kept MUI in the initial
// bundle for every visitor, including the ones who never see this modal.
const ModalForm = lazy(() => import("./ModalForm"));

const WelcomePage = () => {
  const { user, isLoading: userLoading } = useUserQuery();
  const { logIn, auth0User, auth0Loading } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const hasInitialized = useRef(false);

  const isLoading = auth0Loading || userLoading;
  const { requirement, images, gradientColor } = selectedProgram;
  const isAuthorized = user?.userLevel.isAuthorized;

  useEffect(() => {
    if (!isLoading && (auth0User || user) && !hasInitialized.current) {
      hasInitialized.current = true;
      if (auth0User && !auth0User.email_verified) {
        toast.info("Please verify your email", {
          autoClose: 2000,
          onClose: () => {
            document.querySelector("#email-verification")?.scrollIntoView({ behavior: "smooth" });
          },
        });
        return;
      }
      if (user) {
        if (!user.confirmed) {
          document.body.scrollTop = 0;
          document.documentElement.scrollTop = 0;
          setTimeout(() => setOpenModal(true), 0);
          return;
        }
        if (isAuthorized) {
          setTimeout(() => {
            document.querySelector("#authorized")?.scrollIntoView({ behavior: "smooth" });
          }, 500);
        } else {
          toast.info(`We couldn't find an active ${requirement.name} membership`, {
            autoClose: 3000,
            onClose: () => {
              document.querySelector("#not-authorized")?.scrollIntoView({ behavior: "smooth" });
            },
          });
        }
      }
    }
  }, [isLoading, auth0User, user, isAuthorized, requirement]);

  const closeModalFunc = () => {
    setOpenModal(false);
  };

  return isLoading ? (
    <Loader />
  ) : (
    <div className={styles.wrapper}>
      {openModal && (
        <Suspense fallback={<Loader />}>
          <ModalForm closeModalFunc={closeModalFunc} user={user} />
        </Suspense>
      )}
      <MainFrame logIn={logIn} user={auth0User} />
      <div className={styles.gradient} style={cssVars({ "--gradient-color": gradientColor })} />
      {auth0User &&
        !openModal &&
        (auth0User.email_verified ? (
          user && isAuthorized ? (
            <AuthorizedUser requirement={requirement} images={images} />
          ) : (
            <NotAuthorized />
          )
        ) : (
          <EmailVerificationIntro name={requirement.name} imageSrc={images.bannerImgSrc} />
        ))}
    </div>
  );
};

export default WelcomePage;
