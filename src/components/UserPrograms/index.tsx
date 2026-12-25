import { useSearchParams } from "react-router-dom";

import { MEMBERSHIPS_CONFIG } from "@/config/membershipTiers";
import { site } from "@/config/site";
import { useLoggedInUser } from "@/context/useLoggedInUser";
import { useAllPrograms } from "@/hooks/useAllPrograms";
import { matchesSearch } from "@/utilities/search";

import { handleFilterAndSortValidPrograms } from "../Reused/handlers";
import Loader from "../Reused/Loader";
import Breadcrumb from "./Breadcrumb";
import ChooseMembership from "./ChooseMembership";
import useAvailablePrograms from "./hooks/useAvailablePrograms";
import styles from "./index.module.css";
import NoPrograms from "./NoPrograms";
import ProgramsGrid from "./ProgramsGrid";
import ProgramsSearchBar from "./ProgramsSearchBar";

/**
 * My films: every shelf, one collection (`?combo=`) or the answer to a search (`?q=`). The address
 * holds the state, so all three can be shared, reloaded and left with the back button.
 */
const UserPrograms = () => {
  const loggedInUser = useLoggedInUser();
  const { allPrograms: catalogue } = useAllPrograms();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";

  const { sortedParentPrograms, sortedAllValidProgramInfo, terms } = useAvailablePrograms({
    loggedInUser,
  });

  if (!catalogue || !sortedAllValidProgramInfo || !sortedParentPrograms || !terms) {
    return <Loader />;
  }

  const collection = sortedAllValidProgramInfo[searchParams.get("combo") ?? ""];
  const context = { catalogue, terms };

  const renderPage = () => {
    if (search) {
      const found = Object.values(sortedAllValidProgramInfo).filter((program) =>
        matchesSearch(program, search),
      );
      return (
        <>
          <header className={styles.heading}>
            <Breadcrumb trail={[]} current="Search" />
            <h1>Results for “{search}”</h1>
          </header>
          {found.some(({ availability }) => availability !== "Unavailable") ? (
            <ProgramsGrid programs={found} {...context} />
          ) : (
            <p className={styles.summary}>No film, director or series matches “{search}”.</p>
          )}
        </>
      );
    }

    if (collection) {
      // Nearest first, and it ends with the pass, which the shelves already show as a ticket.
      const trail = (collection.isIncludedOnCombo ?? [])
        .filter((id) => !MEMBERSHIPS_CONFIG[id])
        .toReversed()
        .flatMap((id) => catalogue[id] ?? []);
      const contents = handleFilterAndSortValidPrograms(
        sortedAllValidProgramInfo,
        collection.programs ?? [],
      );
      return (
        <>
          <header className={styles.heading}>
            <Breadcrumb trail={trail} current={collection.name} />
            <h1>{collection.name}</h1>
            {collection.summary && <p className={styles.summary}>{collection.summary}</p>}
          </header>
          <ProgramsGrid programs={Object.values(contents)} {...context} />
        </>
      );
    }

    return (
      <>
        <h1>My films</h1>
        <ChooseMembership
          sortedParentPrograms={sortedParentPrograms}
          sortedAllValidProgramInfo={sortedAllValidProgramInfo}
          {...context}
        />
      </>
    );
  };

  const title = search ? `Results for “${search}”` : (collection?.name ?? "My films");

  return (
    <div className={styles.wrapper}>
      <title>{`${title} | ${site.name}`}</title>
      {Object.keys(sortedParentPrograms).length === 0 ? (
        <>
          <h1>My films</h1>
          <NoPrograms />
        </>
      ) : (
        <>
          <ProgramsSearchBar
            programs={sortedAllValidProgramInfo}
            catalogue={catalogue}
            search={search}
          />
          {renderPage()}
        </>
      )}
    </div>
  );
};

export default UserPrograms;
