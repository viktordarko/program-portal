import { Navigate, useParams, useSearchParams } from "react-router-dom";

import { useLoggedInUser } from "@/context/useLoggedInUser";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { useWelcomeProgramFields } from "@/hooks/useWelcomeProgramFields";
import { orDefault } from "@/utilities/orDefault";

import Loader from "../Reused/Loader";
import ShareAndSocials from "./ShareAndSocials";
import WelcomeAnimation from "./WelcomeAnimation";
import WelcomeBanners from "./WelcomeBanners";

const ProgramWelcome = () => {
  const { _id } = useParams<{ _id: string }>();
  const { allPrograms, isProgramsLoading } = useAllPrograms();
  const loggedInUser = useLoggedInUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = orDefault(searchParams.get("page"), "welcome");
  const program = _id && allPrograms ? allPrograms[_id] : undefined;

  const { welcomeProgramFields, isWelcomePending } = useWelcomeProgramFields(
    _id,
    !!program?.newDesign,
  );

  const switchPage = (nextPage: string) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const currentParams = Object.fromEntries(searchParams.entries());
    setSearchParams({ ...currentParams, page: nextPage });
  };

  if (isProgramsLoading || isWelcomePending) {
    return <Loader />;
  }

  if (!program || !_id) {
    return <Navigate to="/404" />;
  }

  const mergedProgram = {
    ...program,
    ...welcomeProgramFields,
  };

  return (
    <>
      {page === "welcome" && (
        <>
          <WelcomeBanners program={mergedProgram} />
          <WelcomeAnimation loggedInUser={loggedInUser} program={program} switchPage={switchPage} />
        </>
      )}
      {page === "share" && <ShareAndSocials program={mergedProgram} />}
    </>
  );
};

export default ProgramWelcome;
