import type { SiteContent, Story } from "../schema";
import { chatforge } from "./chatforge";
import { codelift } from "./codelift";
import { edviron } from "./edviron";
import { futuristicPc } from "./futuristic-pc";
import { mosje } from "./mosje";
import { rolescout } from "./rolescout";
import { tealfeed } from "./tealfeed";
import { ucc } from "./ucc";

/**
 * Starting stories by project id, used until a project's own is saved from the admin. After that
 * the saved one wins, and editing these files changes nothing for that project.
 */
const stories: Record<string, Story> = {
  chatforge,
  codelift,
  rolescout,
  "futuristic-pc": futuristicPc,
  ucc,
  // Edviron's card was added in the admin, so it has a generated id.
  "work-dw9853": edviron,
  tealfeed,
  mosje,
};

export const emptyStory = (): Story => ({ headline: "", year: "", screenshots: "dummy", facts: [], sections: [] });

/** A project's saved story, else the one bundled with the site. */
export function storyFor({ id, story }: { id: string; story?: Story }): Story {
  return story ?? (Object.hasOwn(stories, id) ? stories[id] : emptyStory());
}

/** Content with every story filled in, so the admin can edit them all. */
export function withStories(content: SiteContent): SiteContent {
  return {
    ...content,
    projects: content.projects.map((p) => ({ ...p, story: storyFor(p) })),
    workProjects: content.workProjects.map((w) => ({ ...w, story: storyFor(w) })),
  };
}

/** Everything a reader sees, without ids and settings. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value)
    .filter(([key]) => key !== "id" && key !== "kind" && key !== "screenshots")
    .flatMap(([, v]) => strings(v));
}

/** Minutes at about 200 words a minute. */
export function readMinutes(story: Story) {
  const words = strings(story).join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
