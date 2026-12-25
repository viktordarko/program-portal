import { clsx } from "clsx";
import { useState } from "react";

import { LoggedInUser } from "@/interfaces";

import { NeonContainer } from "../Reused/atoms";
import Loader from "../Reused/Loader";
import NoPrograms from "../UserPrograms/NoPrograms";
import ComboDiv from "./ComboDiv";
import { useUserPrograms } from "./hooks/useUserPrograms";
import styles from "./ProgramDetails.module.css";
import ProgramItem from "./ProgramItem";

const ProgramDetails = ({ loggedInUser }: { loggedInUser: LoggedInUser }) => {
  const [showCurrentPrograms, setshowCurrentPrograms] = useState(true);
  const {
    nonExpiredCombos,
    nonExpiredPrograms,
    lifetimeAccessPrograms,
    expiredPrograms,
    expiredCombos,
    expiredMemberships,
    nonExpiredMemberships,
  } = useUserPrograms(loggedInUser);

  if (!loggedInUser) {
    return <Loader />;
  }

  if (Object.keys(loggedInUser.programs).length === 0) {
    return <NoPrograms />;
  }

  return (
    <NeonContainer wider>
      <div className="g-buttons-container">
        <button
          type="button"
          aria-pressed={showCurrentPrograms}
          onClick={() => setshowCurrentPrograms(true)}
          className={clsx(styles.subtitle, showCurrentPrograms && styles.active)}
        >
          Current
        </button>
        <button
          type="button"
          aria-pressed={!showCurrentPrograms}
          onClick={() => setshowCurrentPrograms(false)}
          className={clsx(styles.subtitle, !showCurrentPrograms && styles.active)}
        >
          Ended
        </button>
      </div>
      {showCurrentPrograms ? (
        <>
          {nonExpiredMemberships.map((membership) => (
            <ComboDiv key={membership._id} combo={membership} renderToggle />
          ))}
          {nonExpiredCombos.map((combo) => (
            <ComboDiv key={combo._id} combo={combo} renderToggle />
          ))}
          {nonExpiredPrograms.map((program) => (
            <ProgramItem key={program._id} program={program} />
          ))}
          {lifetimeAccessPrograms.map((program) => (
            <ProgramItem key={program._id} program={program} />
          ))}
        </>
      ) : (
        <>
          {expiredMemberships.map((membership) => (
            <ComboDiv key={membership._id} combo={membership} renderToggle />
          ))}
          {expiredCombos.map((combo) => (
            <ComboDiv key={combo._id} combo={combo} renderToggle />
          ))}
          {expiredPrograms.map((program) => (
            <ProgramItem key={program._id} program={program} />
          ))}
        </>
      )}
    </NeonContainer>
  );
};

export default ProgramDetails;
