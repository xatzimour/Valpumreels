import { makeReel } from "../../lib/ReelVideo";
import { Explain } from "./scenes/Explain";
import { Hook } from "./scenes/Hook";
import { Result } from "./scenes/Result";
import { Results } from "./scenes/Results";
import { Search } from "./scenes/Search";
import { Solution } from "./scenes/Solution";
import { Visit } from "./scenes/Visit";
import { script } from "./script";

export const Reel01 = makeReel(
  script,
  {
    "01-hook": Hook,
    "02-search": Search,
    "03-results": Results,
    "04-explain": Explain,
    "05-visit": Visit,
    "06-solution": Solution,
    "07-result": Result,
  },
  // Η ερώτηση της αρχής γράφεται ήδη στην οθόνη.
  { noCaptions: ["01-hook"] },
);
