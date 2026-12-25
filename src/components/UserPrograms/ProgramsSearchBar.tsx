import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Program } from "@/interfaces";
import MuiThemed from "@/styles/MuiThemed";
import { describeProgram } from "@/utilities/film";
import { matchesSearch } from "@/utilities/search";

import type { ProgramsSearchBarProps } from "./interfaces";
import { programLink } from "./programLink";
import styles from "./ProgramsSearchBar.module.css";

type Option = { kind: "title"; program: Program } | { kind: "all"; count: number; search: string };

const firstLetter = (name: string): string => name.replace(/^the /iu, "").charAt(0).toUpperCase();

/**
 * Finds a title the member has, or had. Picking one opens it; anything else becomes `?q=`, so the
 * results have an address and the back button leaves them.
 */
const ProgramsSearchBar = ({ programs, catalogue, search }: ProgramsSearchBarProps) => {
  const navigate = useNavigate();
  const [typed, setTyped] = useState(search);
  const [shown, setShown] = useState(search);
  // The address can change without this box, with the back button for one. A `key` would do it too,
  // but takes the focus from somebody who cleared the box to type something else.
  if (shown !== search) {
    setShown(search);
    setTyped(search);
  }
  const term = typed.trim();

  const titles = useMemo(
    () =>
      Object.values(programs).filter(
        (program) => program.availability !== "Unavailable" && matchesSearch(program, term),
      ),
    [programs, term],
  );
  const options = useMemo((): Option[] => {
    const found = titles.map((program): Option => ({ kind: "title", program }));
    return term && found.length > 1
      ? [{ kind: "all", count: found.length, search: term }, ...found]
      : found;
  }, [titles, term]);

  const showResults = (words: string) => {
    void navigate(`/myprograms?${new URLSearchParams({ q: words }).toString()}`);
  };

  const go = (choice: Option | string | null) => {
    // Enter hands over the words as typed, even with a suggestion highlighted. When they can only
    // mean one title, a page of results with one card on it would be a detour.
    const [only, another] = titles;
    if (typeof choice === "string") {
      if (term && only && !another) void navigate(programLink(only));
      else if (term) showResults(term);
    } else if (choice?.kind === "all") {
      showResults(choice.search);
    } else if (choice) {
      void navigate(programLink(choice.program));
    } else if (search) {
      void navigate("/myprograms");
    }
  };

  return (
    <MuiThemed>
      <Autocomplete
        id="search-bar"
        autoHighlight
        clearOnEscape
        forcePopupIcon
        freeSolo
        size="small"
        options={options}
        // Matched above: the built-in filter knows neither directors nor accents.
        filterOptions={(all) => all}
        groupBy={(option) => (option.kind === "all" ? "" : firstLetter(option.program.name))}
        getOptionLabel={(option) =>
          typeof option === "string"
            ? option
            : option.kind === "all"
              ? option.search
              : option.program.name
        }
        getOptionKey={(option) =>
          typeof option === "string"
            ? option
            : option.kind === "all"
              ? "all-matches"
              : option.program._id
        }
        value={search || null}
        inputValue={typed}
        onChange={(_, choice) => go(choice)}
        onInputChange={(_, value) => setTyped(value)}
        renderOption={({ key, ...props }, option) => (
          <li key={key} {...props}>
            {option.kind === "all" ? (
              `Show all ${option.count} titles matching “${option.search}”`
            ) : (
              <span className={styles.option}>
                {option.program.name}
                <span className={styles.kind}>{describeProgram(option.program, catalogue)}</span>
              </span>
            )}
          </li>
        )}
        renderInput={(params) => (
          <TextField {...params} label="Find a film, a director or a series" />
        )}
      />
    </MuiThemed>
  );
};

export default ProgramsSearchBar;
