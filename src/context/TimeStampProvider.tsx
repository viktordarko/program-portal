import { useRef, useState } from "react";

import { TimeStampContext } from "./TimeStampContext";

export const TimeStampProvider = ({ children }: { children: React.ReactNode }) => {
  const [timeStamp, setTimeStamp] = useState("00:00:00");
  const setTimeToRef = useRef<(seconds: number) => void>(() => {});

  const setTimeFunction = (fn: (seconds: number) => void) => {
    setTimeToRef.current = fn;
  };

  const setTimeTo = (seconds: number) => {
    setTimeToRef.current(seconds);
  };

  return (
    <TimeStampContext value={{ timeStamp, setTimeStamp, setTimeTo, setTimeFunction }}>
      {children}
    </TimeStampContext>
  );
};
