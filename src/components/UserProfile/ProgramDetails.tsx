import { clsx } from "clsx";
import { useState } from "react";

import { LoggedInUser } from "@/interfaces";
import { pressable } from "@/utilities/pressable";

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
        <h3
          onClick={() => setshowCurrentPrograms(true)}
          className={clsx(styles.subtitle, showCurrentPrograms && styles.active)}
          {...pressable(() => setshowCurrentPrograms(true), { pressed: showCurrentPrograms })}
        >
          CURRENT PROGRAMS
        </h3>
        <h3
          onClick={() => setshowCurrentPrograms(false)}
          className={clsx(styles.subtitle, !showCurrentPrograms && styles.active)}
          {...pressable(() => setshowCurrentPrograms(false), { pressed: !showCurrentPrograms })}
        >
          PAST PROGRAMS
        </h3>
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
            <ProgramItem key={program._id} program={program} mainClass="lifetime" />
          ))}
          {lifetimeAccessPrograms.map((program) => (
            <ProgramItem key={program._id} program={program} mainClass="lifetimeChild" />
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
            <ProgramItem key={program._id} program={program} mainClass="expired" />
          ))}
        </>
      )}
    </NeonContainer>
  );
};

export default ProgramDetails;
