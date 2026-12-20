import { createContext, useContext } from "react";

/** Opens the puzzle with a sed command turned into blocks; provided by Grid, whose modal the puzzle is. */
export const OpenPuzzleContext = createContext<(command: string) => void>(() => {});

/** The function that opens the puzzle with a command (guide examples, the debugger's run). */
export const useOpenPuzzle = () => useContext(OpenPuzzleContext);
