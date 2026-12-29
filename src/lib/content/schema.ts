import { z } from "zod";

const text = (max = 400) => z.string().trim().max(max);
const required = (max = 400) => text(max).min(1, "Required");
const url = z.union([z.literal(""), z.url("Must be a full URL (https://…)")]);
const list = (max = 60) => z.array(required(600)).max(max);

export const linkSchema = z.object({
  id: required(60),
  label: required(60),
  href: z.url("Must be a full URL (https://…)"),
});

export const jobSchema = z.object({
  id: required(60),
  company: required(80),
  url,
  role: required(120),
  period: required(60),
  note: text(160),
  /** One or two sentences. When set, it replaces the points on the site. */
  summary: text(300).optional(),
  /** Projects done in this job, linked to their pages in this order. */
  projectIds: z.array(required(60)).max(12).optional(),
  points: list(12),
  stack: list(20),
});

export const projectImageSchema = z.object({
  id: required(60),
  url: z.url("Must be a full URL (https://…)"),
  alt: required(160),
  caption: text(120),
  /** Short label shown as a chip, e.g. "admin". */
  tag: text(24).default(""),
});

/** Longer text. A blank line starts a new paragraph. */
const prose = required(5000);
const sectionBase = {
  id: required(60),
  /** Short name in the page's "On this page" list. */
  label: required(40),
  title: required(160),
};
const some = "Add at least one";

/**
 * One block of a project's page. Projects differ in which blocks they use and in what order;
 * the kind decides how a block looks.
 */
export const storySectionSchema = z.discriminatedUnion("kind", [
  z.object({ ...sectionBase, kind: z.literal("text"), body: prose }),
  z.object({
    ...sectionBase,
    kind: z.literal("parts"),
    intro: text(1200),
    items: z.array(z.object({ id: required(60), title: required(160), body: prose })).min(1, some).max(12),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal("decisions"),
    items: z
      .array(z.object({ id: required(60), title: required(160), body: prose, cost: text(1200) }))
      .min(1, some)
      .max(12),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal("points"),
    items: z.array(z.object({ id: required(60), title: required(160), body: prose })).min(1, some).max(12),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal("stats"),
    items: z.array(z.object({ id: required(60), value: required(24), label: required(120) })).min(1, some).max(8),
    note: text(400),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal("stack"),
    lead: text(1200),
    /** Empty: the page shows the project's own tech list, ungrouped. */
    groups: z.array(z.object({ id: required(60), label: required(40), items: list(20) })).max(8),
  }),
]);

export const storySchema = z.object({
  /** Empty: the page uses the project's title. */
  headline: text(160).default(""),
  year: text(20).default(""),
  /** What the screenshots show, noted on the card and the page. */
  screenshots: z.enum(["dummy", "public", "none"]).default("dummy"),
  facts: z.array(z.object({ id: required(60), label: required(40), value: required(120) })).max(8).default([]),
  sections: z.array(storySectionSchema).max(16).default([]),
});

export const projectSchema = z.object({
  id: required(60),
  title: required(80),
  kicker: required(120),
  badge: text(120),
  summary: required(600),
  points: list(10),
  stack: list(20),
  images: z.array(projectImageSchema).max(8).default([]),
  links: z.array(linkSchema).max(4),
  /** The project's page. Missing until first saved from the admin; see `stories/`. */
  story: storySchema.optional(),
});

export const workProjectSchema = z.object({
  id: required(60),
  title: required(80),
  kicker: required(120),
  summary: required(600),
  stack: list(12),
  href: url,
  images: z.array(projectImageSchema).max(8).default([]),
  story: storySchema.optional(),
});

export const skillGroupSchema = z.object({
  id: required(60),
  label: required(40),
  items: list(30),
});

/** HTTPS URL to Cloudinary (or null to use the bundled default file). */
export const mediaRefSchema = z.object({
  url: z.url().nullable(),
});

/** Brand accent — default for trail + grid flow. */
export const DEFAULT_THEME_COLOR = "#5b4cf0";
/** @deprecated Use DEFAULT_THEME_COLOR */
export const DEFAULT_TRAIL_COLOR = DEFAULT_THEME_COLOR;

export const themeColorPresets = [
  { id: "brand", label: "Brand", value: DEFAULT_THEME_COLOR },
  { id: "violet", label: "Violet", value: "#7c3aed" },
  { id: "teal", label: "Teal", value: "#0d9488" },
  { id: "rose", label: "Rose", value: "#e11d48" },
  { id: "amber", label: "Amber", value: "#d97706" },
  { id: "ink", label: "Ink", value: "#0f1222" },
] as const;

/** @deprecated Use themeColorPresets */
export const trailColorPresets = themeColorPresets;

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Use a hex color like #5b4cf0")
  .default(DEFAULT_THEME_COLOR);

const themeDefaults = {
  trailEnabled: true,
  gridFlowEnabled: true,
  trailColor: DEFAULT_THEME_COLOR,
  gridFlowColor: DEFAULT_THEME_COLOR,
} as const;

export const siteContentSchema = z.object({
  seo: z.object({
    title: required(120),
    description: required(300),
    keywords: list(30),
  }),
  theme: z
    .object({
      trailEnabled: z.boolean().default(true),
      gridFlowEnabled: z.boolean().default(true),
      trailColor: hexColor,
      gridFlowColor: hexColor,
    })
    .default(themeDefaults),
  profile: z.object({
    name: required(80),
    shortName: required(40),
    role: required(80),
    headline: required(120),
    pitch: required(400),
    location: required(120),
    careerStart: z.iso.date("Use YYYY-MM-DD"),
    email: z.email(),
    social: z.object({ github: url, linkedin: url, x: url }),
    education: z.object({ degree: text(120), school: text(160), year: text(10) }),
    photo: mediaRefSchema.extend({ alt: required(160) }),
    resume: mediaRefSchema.extend({ filename: required(120) }),
  }),
  sections: z.object({
    about: required(60),
    experience: required(60),
    projects: required(60),
    workProjects: required(80),
    skills: required(60),
  }),
  about: z.object({
    paragraphs: z.array(required(1200)).min(1).max(8),
    recentTitle: required(120),
    recentTech: list(16),
  }),
  experience: z.array(jobSchema).max(20),
  projects: z.array(projectSchema).max(12),
  workProjects: z.array(workProjectSchema).max(12),
  skills: z.array(skillGroupSchema).max(12),
  contact: z.object({
    kicker: required(60),
    title: required(120),
    body: required(600),
  }),
  footer: z.object({ text: required(200) }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Project = z.infer<typeof projectSchema>;
export type WorkProject = z.infer<typeof workProjectSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type ProjectImage = z.infer<typeof projectImageSchema>;
export type Story = z.infer<typeof storySchema>;
export type StorySection = z.infer<typeof storySectionSchema>;
