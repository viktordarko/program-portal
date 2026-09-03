import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Dispatch, SetStateAction, useMemo, useState } from "react";

import { Program } from "@/interfaces";
import MuiThemed from "@/styles/MuiThemed";
import { orDefault } from "@/utilities/orDefault";

interface SearchBarProps {
  allPrograms: Record<string, Program>;
  setSelection:
    | Dispatch<SetStateAction<Record<string, Program>>>
    | ((programs: Record<string, Program>) => void);
  defaultInitialValue: Record<string, Program>;
  selectFirstOption?: boolean;
  resetFunction?: () => void;
}

type SearchOption = {
  key: string;
  label: string;
  isSummary?: boolean;
  searchTerm?: string;
};

const SearchBar = ({
  allPrograms,
  setSelection,
  defaultInitialValue,
  selectFirstOption,
  resetFunction,
}: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState<string>("");

  // Prefix to identify the summary option
  const SUMMARY_OPTION_PREFIX = "🔍 Show all";

  // Cache programs as array once since we need to iterate
  const programsArray = useMemo(() => Object.values(allPrograms), [allPrograms]);

  // Dynamically compute options based on input value
  const options = useMemo(() => {
    const searchTerm = inputValue.trim().toLowerCase();
    const matchingPrograms = searchTerm
      ? programsArray.filter((program) => program.name.toLowerCase().includes(searchTerm))
      : programsArray;

    const programOptions: SearchOption[] = matchingPrograms.map((program) => ({
      key: program._id,
      label: program.name,
    }));

    // Only add summary option if there are 2 or more matches
    if (searchTerm && programOptions.length >= 2) {
      const summaryOption: SearchOption = {
        key: `summary:${searchTerm}`,
        label: `${SUMMARY_OPTION_PREFIX} ${programOptions.length} programs matching '${inputValue}'`,
        isSummary: true,
        searchTerm: inputValue,
      };
      return [summaryOption, ...programOptions];
    }

    return programOptions;
  }, [inputValue, programsArray, SUMMARY_OPTION_PREFIX]);

  // Memoize groupBy logic to avoid recalculation on every keystroke
  const groupByFirstLetter = useMemo(
    () => (option: SearchOption) => {
      const name = option.label.toLowerCase();
      if (name.startsWith("the ")) {
        return name.charAt(4).toUpperCase();
      }
      return option.label.charAt(0).toUpperCase();
    },
    [],
  );

  const resetSelection = () => {
    if (resetFunction) {
      resetFunction();
    } else {
      setSelection(defaultInitialValue);
    }
  };

  const handleSearchChange = (newValue: SearchOption | string | null) => {
    if (newValue) {
      const isSummaryOption = typeof newValue !== "string" && newValue.isSummary;
      const searchTerm =
        typeof newValue === "string"
          ? newValue
          : isSummaryOption
            ? orDefault(newValue.searchTerm, inputValue)
            : newValue.label;

      const filtered = programsArray.filter((program) =>
        program.name.toLowerCase().includes(searchTerm.toLowerCase()),
      );

      if (filtered.length > 0) {
        // For summary option, show just the search term in the input for cleaner UX
        // For direct program selection, show the full program name
        setSearchQuery(searchTerm);

        // For summary option, show all filtered programs
        // For direct selection with selectFirstOption, show only first program
        // For direct selection without selectFirstOption, show all matching programs
        const selectedPrograms = (
          isSummaryOption ? filtered : selectFirstOption ? filtered.slice(0, 1) : filtered
        ).reduce(
          (acc, p) => {
            acc[p._id] = p;
            return acc;
          },
          {} as Record<string, Program>,
        );
        setSelection(selectedPrograms);
      } else {
        setSearchQuery(null);
        resetSelection();
      }
    } else {
      setSearchQuery(null);
      resetSelection();
    }
  };

  return (
    <MuiThemed>
      <Autocomplete
        id="search-bar"
        autoComplete
        autoHighlight
        clearOnEscape
        forcePopupIcon
        freeSolo
        size="small"
        options={options}
        groupBy={(option) => (option.isSummary ? "" : groupByFirstLetter(option))}
        getOptionLabel={(option) => (typeof option === "string" ? option : option.label)}
        value={searchQuery}
        inputValue={inputValue}
        onChange={(_, newValue) => handleSearchChange(newValue)}
        onInputChange={(_, newInputValue) => setInputValue(newInputValue)}
        renderOption={(props, option) => (
          <li {...props} key={option.key}>
            {option.label}
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Search Program"
            placeholder="Type to search or select from dropdown"
          />
        )}
      />
    </MuiThemed>
  );
};

export default SearchBar;
