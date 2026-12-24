// Every group of the plugin's own components. Add a group here (and its CSS to styles.css) to ship it.
import { designGroup } from "./design";
import { devtoolsGroup } from "./devtools";
import { everydayGroup } from "./everyday";
import { expressiveGroup } from "./expressive";
import { filesGroup } from "./files";
import { graphsGroup } from "./graphs";
import { inputsGroup } from "./inputs";
import { looksGroup } from "./looks";
import { buildGroup } from "./build";
import { numbersGroup } from "./numbers";
import { planningGroup } from "./planning";
import { projectGroup } from "./project";
import { reportsGroup } from "./reports";
import { structureGroup } from "./structure";
import type { ExtraGroup } from "./types";
import { webGroup } from "./web";

export const EXTRA_GROUPS: ExtraGroup[] = [
  numbersGroup,
  inputsGroup,
  planningGroup,
  structureGroup,
  filesGroup,
  reportsGroup,
  projectGroup,
  webGroup,
  devtoolsGroup,
  everydayGroup,
  graphsGroup,
  designGroup,
  expressiveGroup,
  looksGroup,
  buildGroup,
];
