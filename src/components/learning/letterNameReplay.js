import { createContext } from "react";

// Only a letter-pair activity supplies a replay. Keep it beside whichever
// model is on screen as the child moves from play to guided teaching.
export const LetterNameReplay = createContext(null);
