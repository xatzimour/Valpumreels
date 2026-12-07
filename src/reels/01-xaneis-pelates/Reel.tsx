import { OutroCTA } from "../../components/OutroCTA";
import { makeReel } from "../../lib/ReelVideo";
import { Decision } from "./scenes/Decision";
import { Hook } from "./scenes/Hook";
import { Results } from "./scenes/Results";
import { Search } from "./scenes/Search";
import { Solution } from "./scenes/Solution";
import { script } from "./script";

export const Reel01 = makeReel(script, {
  "01-hook": Hook,
  "02-search": Search,
  "03-results": Results,
  "04-decision": Decision,
  "05-solution": Solution,
  "06-outro": () => <OutroCTA />,
});
