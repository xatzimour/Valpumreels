import { makeReel } from "../../lib/ReelVideo";
import { Explain } from "./scenes/Explain";
import { ExplainSite } from "./scenes/ExplainSite";
import { Hook } from "./scenes/Hook";
import { Problem } from "./scenes/Problem";
import { ProblemChange } from "./scenes/ProblemChange";
import { Solution } from "./scenes/Solution";
import { script } from "./script";

export const Reel03 = makeReel(
  script,
  {
    "01-hook": Hook,
    "02-problem": Problem,
    "03-problem-change": ProblemChange,
    "04-explain": Explain,
    "05-explain-site": ExplainSite,
    "06-solution": Solution,
  },
  // Η ερώτηση της αρχής γράφεται ήδη στην οθόνη.
  { noCaptions: ["01-hook"] },
);
