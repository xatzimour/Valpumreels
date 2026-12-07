import { makeReel } from "../../lib/ReelVideo";
import { Explain } from "./scenes/Explain";
import { ExplainGoogle } from "./scenes/ExplainGoogle";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { ProblemLeave } from "./scenes/ProblemLeave";
import { Solution } from "./scenes/Solution";
import { script } from "./script";

export const Reel02 = makeReel(
  script,
  {
    "01-hook": Hook,
    "02-problem": Problem,
    "03-problem-leave": ProblemLeave,
    "04-explain": Explain,
    "05-explain-google": ExplainGoogle,
    "06-solution": Solution,
  },
  // Η ερώτηση της αρχής γράφεται ήδη στην οθόνη.
  { noCaptions: ["01-hook"] },
);
