import { Navigate, useParams } from "react-router-dom";

import { MEMBERSHIP_TIERS } from "@/config/membershipTiers";
import { useLoggedInUser } from "@/context/useLoggedInUser";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { filmsWithin } from "@/utilities/catalogueTree";

import FilmPage from "../FilmPage";
import NotFound from "../NotFound";
import { filmAccess } from "../Reused/handlers";
import Loader from "../Reused/Loader";
import useAvailablePrograms from "../UserPrograms/hooks/useAvailablePrograms";

/** `/program/:id`, the permalink of anything in the catalogue. */
const ProgramPage = () => {
  const { _id } = useParams<{ _id: string }>();
  const { allPrograms, isProgramsLoading } = useAllPrograms();
  const loggedInUser = useLoggedInUser();
  const { sortedAllValidProgramInfo, terms } = useAvailablePrograms({ loggedInUser });

  if (isProgramsLoading) return <Loader />;

  const program = _id && allPrograms ? allPrograms[_id] : undefined;
  if (!allPrograms || !program || !_id) return <NotFound />;

  // A pass, a director or a season has no page here. Its shelf does the job for whoever holds it,
  // and the page that presents it for everyone else.
  if (program.programs) {
    const isHeld = Boolean(sortedAllValidProgramInfo?.[_id]);
    return <Navigate to={isHeld ? `/myprograms?combo=${_id}` : (program.details ?? "/")} replace />;
  }

  if (!program.film) return <NotFound />;

  return (
    <FilmPage
      program={program}
      film={program.film}
      access={filmAccess(sortedAllValidProgramInfo?.[_id])}
      term={terms?.[_id]}
      isOnAPass={MEMBERSHIP_TIERS.some(({ id }) => filmsWithin(id, allPrograms).has(_id))}
    />
  );
};

export default ProgramPage;
