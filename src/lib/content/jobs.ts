import type { Job } from "./schema";

type Overview = Required<Pick<Job, "summary" | "projectIds">>;

/** Starting overviews by job id, used until a job's own is saved from the admin. */
const overviews: Record<string, Overview> = {
  prodios: {
    summary:
      "I build full-stack features for government services, data dashboards, booking software and AI products, from the database to the screen.",
    projectIds: ["ucc", "mosje", "codelift", "chatforge", "tealfeed"],
  },
  "futuristic-pc": {
    summary: "I built the online store and I keep it running, from the PC Builder and checkout to deployment and monitoring.",
    projectIds: ["futuristic-pc"],
  },
  edviron: {
    summary:
      "I worked on school payments. I connected five payment gateways, made retries safe and raised unit test coverage from 0.5% to 80%.",
    projectIds: ["work-dw9853"],
  },
  "coding-ninjas": {
    summary:
      "I help learners with full-stack projects, Java, and data structures and algorithms. So far I’ve resolved more than 4,000 of their questions.",
    projectIds: [],
  },
};

/** A job's saved overview, else the one bundled with the site. */
export function withOverview(job: Job): Job & Overview {
  const bundled = Object.hasOwn(overviews, job.id) ? overviews[job.id] : { summary: "", projectIds: [] };
  return { ...job, summary: job.summary ?? bundled.summary, projectIds: job.projectIds ?? bundled.projectIds };
}
