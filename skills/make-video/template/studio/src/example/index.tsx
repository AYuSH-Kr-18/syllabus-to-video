import { registerRoot } from "remotion";
import { chapters } from "../story/Kit";
import { L1 } from "./L1";
import { L2 } from "./L2";

/** Made by tools/new_video.py from the chapter files that exist. */
registerRoot(chapters({ ch1: L1, ch2: L2 }));
