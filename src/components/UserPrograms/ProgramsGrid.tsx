import React, { useMemo } from "react";

import { Availabilites, Program } from "@/interfaces";

import { Button } from "../Reused/atoms";
import { ProgramsGridProps } from "./interfaces";
import ProgramHOC from "./ProgramHOC";
import styles from "./ProgramsGrid.module.css";

const AVAILABILITIES: Availabilites[] = ["Now Playing", "Coming Soon", "Available"];

const ProgramsGrid = ({ filteredPrograms, resetSearch, optionalId }: ProgramsGridProps) => {
  // Pre-compute programs grouped by availability O(n) once
  const programsByAvailability = useMemo(() => {
    const grouped: Record<Availabilites, Program[]> = {
      "Now Playing": [],
      "Coming Soon": [],
      Available: [],
      Pending: [],
      Unavailable: [],
    };

    Object.values(filteredPrograms).forEach((program) => {
      if (grouped[program.availability]) {
        grouped[program.availability].push(program);
      }
    });

    return grouped;
  }, [filteredPrograms]);

  const getProgramsByAvailability = (availability: Availabilites) => {
    return programsByAvailability[availability] ?? [];
  };

  const renderPrograms = (availability: Availabilites) => {
    const programs = getProgramsByAvailability(availability);
    if (programs.length === 0) return null;

    return (
      <>
        <h3>
          {availability === "Available"
            ? `${optionalId ?? ""} Library:`
            : `${availability}${optionalId ? " on " + optionalId : ""}:`}
        </h3>
        <div className={styles.programsGrid}>
          {programs.map((program) => (
            <ProgramHOC key={program._id} program={program} locked={program.isExpired} />
          ))}
        </div>
      </>
    );
  };

  return (
    <div className={styles.wrapper}>
      {resetSearch && (
        <Button onClick={resetSearch} withTheme theme="light">
          Back To My Programs
        </Button>
      )}
      {AVAILABILITIES.map((availability) => (
        <React.Fragment key={availability}>{renderPrograms(availability)}</React.Fragment>
      ))}
    </div>
  );
};

export default ProgramsGrid;
