import { createContext, Dispatch, SetStateAction } from "react";

interface TimeStampContextType {
  timeStamp: string;
  setTimeStamp: Dispatch<SetStateAction<string>>;
  setTimeTo: (seconds: number) => void;
  setTimeFunction: (fn: (seconds: number) => void) => void;
}

// Provide a default value to avoid null checks
const defaultContextValue: TimeStampContextType = {
  timeStamp: "00:00:00",
  setTimeStamp: () => {},
  setTimeTo: () => {},
  setTimeFunction: () => {},
};

export const TimeStampContext = createContext<TimeStampContextType>(defaultContextValue);
