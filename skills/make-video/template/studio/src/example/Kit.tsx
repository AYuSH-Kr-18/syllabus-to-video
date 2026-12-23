import facts from "../../public/example/facts.json";
import { Chapter, storyKit } from "../story/Kit";

/** Short name (under 20 letters) and question of each chapter, for the map between chapters. */
export const CHAPTERS: Chapter[] = [
  ["The strange solid", "Why does ice float at all?"],
  ["Glad fish", "What does it do for a lake?"],
];
export const { STOPS, Path, chapter, scenes } = storyKit("example", facts, CHAPTERS);
